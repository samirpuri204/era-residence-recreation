import puppeteer from 'puppeteer-core';
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--hide-scrollbars']});
const p=await b.newPage();
await p.setViewport({width:1440,height:900});
await p.evaluateOnNewDocument(()=>{try{sessionStorage.setItem('hasVisited','true');localStorage.setItem('cookies','accepted')}catch{}});
await p.goto('http://127.0.0.1:4321/',{waitUntil:'load'});
await new Promise(r=>setTimeout(r,7000));
const read=()=>p.evaluate(()=>{
  const e=[...document.querySelectorAll('.header-logo_bg')].find(x=>getComputedStyle(x).display!=='none');
  return e?getComputedStyle(e).transform:null;
});
const a=await read();
await new Promise(r=>setTimeout(r,1200));
const c=await read();
console.log('t1',a); console.log('t2',c); console.log('rotating', a!==c);
await b.close();
