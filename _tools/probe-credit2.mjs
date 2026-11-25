import puppeteer from 'puppeteer-core';
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--hide-scrollbars']});
const p=await b.newPage();
await p.setViewport({width:1440,height:900});
await p.evaluateOnNewDocument(()=>{try{sessionStorage.setItem('hasVisited','true');localStorage.setItem('cookies','accepted')}catch{}});
await p.goto('http://127.0.0.1:4321/',{waitUntil:'load'});
await new Promise(r=>setTimeout(r,7000));
console.log(JSON.stringify(await p.evaluate(()=>{
  const pick=(sel)=>{const e=document.querySelector(sel); if(!e) return null; const c=getComputedStyle(e); const r=e.getBoundingClientRect();
    return {sel, fs:c.fontSize, ff:c.fontFamily.slice(0,40), lh:c.lineHeight, ls:c.letterSpacing, color:c.color, w:Math.round(r.width), h:Math.round(r.height), top:Math.round(r.top+scrollY)};};
  return [pick('.credits .l1.reg'), pick('.sp-made .l1'), pick('.sp-made')];
}),null,1));
await b.close();
