#!/usr/bin/env python3
"""Build a static client page and private speaking guide. Python 3.10+, no packages."""
import argparse, base64, html, json, mimetypes, pathlib, re, shutil
ROOT = pathlib.Path(__file__).resolve().parents[1]
ESC = lambda v: html.escape(str(v), quote=True)
FONTS = {'system': 'system-ui, sans-serif', 'serif': 'Georgia, serif', 'mono': 'ui-monospace, monospace'}

def image_uri(value, base):
    if not value: return ''
    if value.startswith('data:'):
        match = re.fullmatch(r'data:image/(png|jpeg|webp);base64,([A-Za-z0-9+/=\r\n]+)', value)
        if not match: raise ValueError('Images must be PNG, JPEG or WebP data URLs.')
        data = base64.b64decode(match[2], validate=True)
        mime = 'image/' + match[1]
    else:
        path = (base / value).resolve()
        if not path.is_relative_to(base.resolve()): raise ValueError('Keep image files beside the config or in its subfolders.')
        mime = mimetypes.guess_type(str(path))[0]
        if mime not in ('image/png', 'image/jpeg', 'image/webp'): raise ValueError('Images must be PNG, JPEG or WebP.')
        data = path.read_bytes()
    if len(data) > 10_000_000: raise ValueError('Use images smaller than 10 MB.')
    return 'data:' + mime + ';base64,' + base64.b64encode(data).decode()

def make(config, base, out):
    if not isinstance(config.get('sections'), list) or not config['sections']: raise ValueError('At least one section is required.')
    minutes = int(config.get('minutes', 45))
    if not 1 <= minutes <= 240: raise ValueError('Meeting minutes must be from 1 to 240.')
    brand = config.get('brand', {})
    colors = {'background': '#10151b', 'surface': '#1b2530', 'text': '#f5f7fa', 'accent': '#78dfcf'}
    for key in colors:
        value = brand.get(key, colors[key])
        if not re.fullmatch(r'#[0-9a-fA-F]{6}', value): raise ValueError('Brand colors must be six-digit hex colors.')
        colors[key] = value
    font = FONTS.get(brand.get('font', 'system'), FONTS['system'])
    theme = ':root{' + ''.join('--'+k+':'+v+';' for k,v in colors.items()) + '--brand-font:'+font+';}'
    out.mkdir(parents=True, exist_ok=True)
    for name in ('guide.js', 'timer.js', 'style.css'): shutil.copyfile(ROOT/'assets'/name, out/name)
    (out/'theme.css').write_text(theme)
    title = ESC(config.get('title', 'My conversation'))
    speaker = ESC(config.get('speaker', 'Your name'))
    business = ESC(config.get('business', ''))
    logo = image_uri(brand.get('logo', ''), base)
    logo_html = f'<img class="logo" src="{logo}" alt="{business} logo">' if logo else ''
    photos = []
    for photo in config.get('photos', []):
        uri = image_uri(photo['src'], base)
        photos.append(f'<figure><img src="{uri}" alt="{ESC(photo.get("alt", "Personal photo"))}"><figcaption>{ESC(photo.get("caption", ""))}</figcaption></figure>')
    gallery = '<div class="gallery">'+''.join(photos)+'</div>' if photos else ''
    intro = ESC(config.get('intro', ''))
    joke = ESC(config.get('icebreaker', 'Why did the calendar look so relaxed? It had a date with success.'))
    sections = []
    public = []
    for i, section in enumerate(config['sections']):
        heading = ESC(section['title'])
        paragraphs = []
        for p in section.get('paragraphs', []):
            if isinstance(p, str): paragraphs.append('<p>'+ESC(p)+'</p>')
            else: paragraphs.append('<p class="cue">'+ESC(p['cue'])+'</p>')
        if i == 0:
            paragraphs.insert(0, '<p class="cue">Smile. Start with the icebreaker, pause for a response, then introduce yourself. Start the meeting timer separately.</p><p>'+joke+'</p>')
            paragraphs.append(gallery)
        sections.append(f'<section class="segment" data-title="{heading}"'+(' hidden' if i else '')+f'><h1>{heading}</h1>'+''.join(paragraphs)+'</section>')
        copy = section.get('client_copy', '')
        if copy: public.append(f'<section><h2>{heading}</h2><p>{ESC(copy)}</p></section>')
    head = f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><meta http-equiv="Cache-Control" content="no-store"><title>{title}</title><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="theme.css"></head>'
    controls = f'''<header class="toolbar"><div class="topline">{logo_html}<span>{title}</span><span id="status" role="status">Paused</span></div>
<div class="controls"><select id="section-picker" aria-label="Jump to a call section"></select><button id="play" aria-pressed="false">Start</button><label>Text <input id="size" type="range" min="26" max="60" step="2" value="38"><output id="size-value">38</output></label><label>Speed <input id="speed" type="range" min="5" max="60" value="18"><output id="speed-value">18</output></label></div>
<div class="timer-bar" role="group" aria-label="Meeting countdown"><label for="timer-minutes">Minutes</label><input id="timer-minutes" type="number" min="1" max="240" value="{minutes}"><output id="countdown" aria-label="Time remaining" aria-live="off">{minutes}:00</output><button id="timer-toggle" aria-pressed="false">Start timer</button><button id="timer-reset">Reset timer</button><span id="timer-note" role="status">Timer paused</span></div></header>'''
    foot = '<footer class="footer"><div class="footer-inner"><button id="back">Back</button><span id="position"></span><button id="next">Next section →</button></div><p class="hint">Touch the script to pause scrolling. The meeting timer keeps running. Do not share this tab.</p></footer>'
    (out/'guide.html').write_text(head+'<body><div class="shell">'+controls+'<main id="reader" class="reader" tabindex="0" aria-label="Speaking guide">'+''.join(sections)+'</main>'+foot+'</div><script src="guide.js" defer></script><script src="timer.js" defer></script></body></html>')
    (out/'index.html').write_text(head+'<body><main class="presentation">'+logo_html+f'<p>{business}</p><h1>{speaker}</h1><p class="lead">{intro}</p>'+gallery+''.join(public)+'</main></body></html>')
    print(f'Built {out}/index.html and guide.html. Review locally before publishing. The guide is separate, not access-protected.')

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--config', type=pathlib.Path, required=True)
    parser.add_argument('--out', type=pathlib.Path, required=True)
    args=parser.parse_args()
    try: make(json.loads(args.config.read_text()), args.config.parent, args.out)
    except (ValueError, KeyError, OSError, TypeError) as exc: parser.exit(1, f'Build failed: {exc}\n')
