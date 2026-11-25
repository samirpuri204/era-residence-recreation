import puppeteer from 'puppeteer-core';
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--hide-scrollbars']});
const p=await b.newPage();
await p.setViewport({width:1440,height:900});
await p.evaluateOnNewDocument(()=>{try{sessionStorage.setItem('hasVisited','true');localStorage.setItem('cookies','accepted')}catch{}});
await p.goto('http://127.0.0.1:4321/',{waitUntil:'load'});
await new Promise(r=>setTimeout(r,7000));
const info=await p.evaluate(()=>{
  const out=[];
  document.querySelectorAll('.sp-made').forEach((e,i)=>{
    const r=e.getBoundingClientRect(); const cs=getComputedStyle(e);
    out.push({i, text:e.textContent.trim(), top:Math.round(r.top+scrollY), h:Math.round(r.height), w:Math.round(r.width), display:cs.display, opacity:cs.opacity, vis:cs.visibility, parent:e.parentElement.className.slice(0,40)});
  });
  const wm=document.querySelector('.sp-wm');
  const wr=wm?wm.getBoundingClientRect():null;
  return {items:out, wm: wr?{x:Math.round(wr.x),y:Math.round(wr.y),w:Math.round(wr.width),h:Math.round(wr.height)}:null};
});
console.log(JSON.stringify(info,null,1));
await b.close();
