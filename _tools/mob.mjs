import puppeteer from 'puppeteer-core';
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--hide-scrollbars']});
const p=await b.newPage();
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
await p.evaluateOnNewDocument(()=>{try{sessionStorage.setItem('hasVisited','true');localStorage.setItem('cookies','accepted')}catch{}});
await p.goto('http://127.0.0.1:4321/',{waitUntil:'load'});
await new Promise(r=>setTimeout(r,7000));
await p.screenshot({path:'_tools/mob-top.png'});
console.log(JSON.stringify(await p.evaluate(()=>{
  const pick=(sel)=>{const e=document.querySelector(sel); if(!e) return null; const c=getComputedStyle(e); const r=e.getBoundingClientRect();
    return {sel, d:c.display, bg:c.backgroundColor, color:c.color, w:Math.round(r.width), h:Math.round(r.height), x:Math.round(r.x), y:Math.round(r.y), op:c.opacity, z:c.zIndex};};
  return ['.header-logo','.logo_symbol.header','.header-logo_bg.b-desk','.header-logo_bg.b-mob','.logo.w-embed'].map(pick);
}),null,1));
await b.close();
