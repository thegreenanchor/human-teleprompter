(() => {
  const form = document.getElementById('brand-form');
  const result = document.getElementById('result');
  let pendingReads = 0;
  let assetError = '';
  let logo = '';
  let photos = [];
  const field = name => form.elements.namedItem(name).value.trim();
  function luminosity(hex) {
    const values = hex.slice(1).match(/../g).map(v => parseInt(v,16)/255).map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
    return values[0]*.2126 + values[1]*.7152 + values[2]*.0722;
  }
  function update() {
    ['background','surface','text','accent'].forEach(key => document.documentElement.style.setProperty('--'+key, field(key)));
    const fonts = {system:'system-ui,sans-serif',serif:'Georgia,serif',mono:'ui-monospace,monospace'};
    document.documentElement.style.setProperty('--brand-font',fonts[field('font')]);
    document.getElementById('preview-name').textContent = field('speaker') || 'Your name';
    document.getElementById('preview-line').textContent = field('intro') || 'Your introduction will appear here.';
    const a = luminosity(field('text')), b = luminosity(field('background'));
    const ratio = (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    document.getElementById('contrast').textContent = `Text/background contrast: ${ratio.toFixed(1)}:1. `+(ratio < 4.5 ? 'Increase the contrast before presenting.' : 'Good for ordinary reading text.');
  }
  async function read(file) {
    if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 4000000) throw Error('Choose PNG, JPEG or WebP files smaller than 4 MB.');
    return new Promise((resolve,reject) => { const r=new FileReader(); r.onload=()=>resolve(r.result); r.onerror=()=>reject(Error('Could not read the image.')); r.readAsDataURL(file); });
  }
  function preview() {
    const area = document.getElementById('asset-preview');
    area.replaceChildren();
    [logo,...photos].filter(Boolean).forEach((src,i) => { const img=document.createElement('img'); img.src=src; img.alt='Selected image '+(i+1); area.append(img); });
  }
  document.getElementById('logo-file').addEventListener('change',async e=>{
    pendingReads++; assetError='';
    try { logo=e.target.files[0] ? await read(e.target.files[0]) : ''; preview(); result.textContent=''; }
    catch(err){ logo=''; assetError=err.message; result.textContent=assetError; }
    finally { pendingReads--; }
  });
  document.getElementById('photo-files').addEventListener('change',async e=>{
    pendingReads++; assetError='';
    try { if(e.target.files.length>6) throw Error('Choose at most six photos.'); photos=await Promise.all([...e.target.files].map(read)); preview(); result.textContent=''; }
    catch(err){ photos=[]; assetError=err.message; result.textContent=assetError; }
    finally { pendingReads--; }
  });
  form.addEventListener('input',update);
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(pendingReads){result.textContent='Wait for the images to finish loading, then download.'; return;}
    if(assetError){result.textContent=assetError;return;}
    const captions=field('captions').split('\n');
    const p = value => value ? [value] : [];
    const config={speaker:field('speaker'),business:field('business'),title:field('title'),minutes:Number(field('minutes')),intro:field('intro'),icebreaker:field('icebreaker'),brand:{background:field('background'),surface:field('surface'),text:field('text'),accent:field('accent'),font:field('font'),logo},photos:photos.map((src,i)=>({src,alt:captions[i]||'Personal photo supplied by the speaker',caption:captions[i]||''})),brief:{audience:field('audience'),voice:field('voice'),avoid:field('avoid'),visual_notes:field('visual_notes')},sections:[{title:'Hello and a little about me',paragraphs:[field('intro'),...p(field('connection'))],client_copy:field('connection')},{title:'Work I can show you',paragraphs:p(field('proof')),client_copy:field('proof')},{title:'What matters to your team?',paragraphs:[{cue:'Ask and listen. Leave room for the answer.'},...p(field('discovery'))]},{title:'What you get to keep',paragraphs:p(field('deliverables')),client_copy:field('deliverables')},{title:'The offer',paragraphs:p(field('offer')),client_copy:field('offer')},{title:'My commitment and next steps',paragraphs:[...p(field('promise')),...p(field('close'))],client_copy:field('promise')}]};
    const link=document.createElement('a'); const url=URL.createObjectURL(new Blob([JSON.stringify(config,null,2)],{type:'application/json'}));
    link.href=url;link.download='my-teleprompter-workbook.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    result.textContent='Downloaded. Give the workbook to your agent to refine the words and build the pages.';
  });
  update();
})();
