# Human Teleprompter

A reusable agent skill for the human part of a meeting: your story, personal photos, proof of work, a little humor, good questions, and a clear offer.

It builds two pages: a client-facing presentation and a separate iPad speaking guide with large text, section navigation, adjustable auto-scroll, and an independent meeting countdown. The meeting clock continues while you stop to talk. No account, tracking, AI API, or runtime dependency is required to use the generated pages.

## Teach your agent

Download the skill ZIP from [Releases](https://github.com/thegreenanchor/human-teleprompter/releases), or clone this repository:

```sh
git clone https://github.com/thegreenanchor/human-teleprompter.git
cd human-teleprompter
python3 install.py codex
# Or: antigravity, claude, gemini, hermes, openclaw, cursor, copilot, agents
```

The installer copies reviewed local files and refuses to overwrite existing installations. Read [platform-specific instructions](skills/human-teleprompter/references/installation.md) for Claude, ChatGPT, Antigravity, Gemini, Hermes, OpenClaw, Cursor, Copilot and other agents. Web apps have their own upload flows; installing a CLI skill does not install it into a web account.

Then tell your agent:

> Use Human Teleprompter. Grill me about my brand, speaking style, logo, audience, and personal story. Ask a few questions at a time. Use my photos and real work. Start with a dad joke. Build my client page and iPad guide with a 45-minute countdown.

## Make it yours

Open [the branding workbook](https://p.thegreenanchor.cloud/tools/human-teleprompter/brand-workbook.html) or the local `skills/human-teleprompter/assets/brand-workbook.html` in a browser. Add your colors, logo, personal/family photos, speaking style, audience, proof and offer. It previews the look and downloads a JSON workbook. It sends nothing to a server. Give that JSON to your agent to refine the words, or build from it directly.

Use only photos you intend to include. The downloaded JSON and resulting pages embed the selected images. Keep personal configs and client material in your own private project, outside this public skill repository.

## Build a guide yourself

Requires Python 3.10+. No third-party Python packages.

```sh
python3 skills/human-teleprompter/scripts/build.py \
  --config skills/human-teleprompter/assets/example.json \
  --out output
```

Replace the config path with your private workbook. Open `output/index.html` for the client view and `output/guide.html` for your notes. The included example is fictional. Copy the entire output folder to a permanent host if using a separate iPad. Don't share your speaker tab; separate pages and `noindex` do not provide access control.

## During the meeting

- Set meeting minutes and tap **Start timer** when the call begins.
- Tap **Start** to scroll, or read manually. Touching the script pauses scrolling.
- Use Back, Next or the section menu when the conversation changes direction.
- Pause the clock explicitly if needed. Scrolling and clock controls are independent.
- At zero, the guide shows “Time's up” and pauses scrolling. Reset to start a fresh clock.
- Within the same tab, the timer restores after a refresh when session storage is available. It continues to account for time while the tab is in the background.

## Included

`skills/human-teleprompter/` contains the portable `SKILL.md`, a branding interview, current installation references, browser workbook, static builder, and templates. `install.py` installs it locally. `tests/` checks countdown behavior, escaping, asset boundaries and install behavior.

```sh
python3 -m unittest discover -s tests
node --test tests/timer.test.cjs
```

MIT licensed. Built by [The Green Anchor](https://thegreenanchor.com). No personal photographs, client data, or private pricing information are included in this public package.
