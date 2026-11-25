import puppeteer from 'puppeteer-core';
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--hide-scrollbars']});
const p=await b.newPage();
await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2});
await p.evaluateOnNewDocument(()=>{try{sessionStorage.setItem('hasVisited','true');localStorage.setItem('cookies','accepted')}catch{}});
await p.goto('http://127.0.0.1:4321/',{waitUntil:'load'});
await new Promise(r=>setTimeout(r,6500));
console.log(JSON.stringify(await p.evaluate(()=>{
  return [...document.querySelectorAll('video')].slice(0,4).map(v=>{
    const r=v.getBoundingClientRect(), pr=v.parentElement.getBoundingClientRect(), cs=getComputedStyle(v);
    return {vw:Math.round(r.width),vh:Math.round(r.height),pw:Math.round(pr.width),ph:Math.round(pr.height),
            fit:cs.objectFit, w:cs.width, h:cs.height, cls:v.className.slice(0,40), src:(v.currentSrc||'').split('/').pop()};
  });
}),null,1));
await b.close();
