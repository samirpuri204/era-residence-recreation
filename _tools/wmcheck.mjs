import puppeteer from 'puppeteer-core';
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--hide-scrollbars']});
for (const w of [1440,390]) {
  const p=await b.newPage();
  await p.setViewport({width:w,height:w===390?844:900});
  await p.evaluateOnNewDocument(()=>{try{sessionStorage.setItem('hasVisited','true');localStorage.setItem('cookies','accepted')}catch{}});
  await p.goto('http://127.0.0.1:4321/',{waitUntil:'load'});
  await new Promise(r=>setTimeout(r,6500));
  const before=await p.evaluate(()=>{
    const s=document.querySelector('.sp-wm_roll span');
    const wm=document.querySelector('.sp-wm_link').getBoundingClientRect();
    return {t:getComputedStyle(s).transform, rect:{x:Math.round(wm.x),y:Math.round(wm.y),w:Math.round(wm.width),h:Math.round(wm.height)}, vw:innerWidth};
  });
  await p.hover('.sp-wm_link');
  await new Promise(r=>setTimeout(r,900));
  const after=await p.evaluate(()=>getComputedStyle(document.querySelector('.sp-wm_roll span')).transform);
  console.log(w, JSON.stringify(before), 'hover->', after);
  if (w===390) await p.screenshot({path:'_tools/wm-390.png'});
  await p.close();
}
await b.close();
