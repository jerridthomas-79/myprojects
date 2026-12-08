// Screenshot every slide of a deck at desktop and phone size, and report page errors.
// Usage: node check_deck.js <deck.html> <out-dir> [--slides 1,3,5]
// Needs Playwright with Chromium. Network requests other than file:// are blocked, so web fonts fall back to system fonts.
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{
 const deck=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]||'.');fs.mkdirSync(out,{recursive:true});
 const pick=(process.argv.find(a=>a.startsWith('--slides='))||'').split('=')[1];
 const b=await chromium.launch(),errs=[];
 for(const[w,h,tag]of[[1440,860,'desktop'],[390,844,'phone']]){
  const pg=await b.newPage({viewport:{width:w,height:h}});
  pg.on('pageerror',e=>errs.push(`[${tag}] ${e.message}`));
  pg.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|net::/.test(m.text()))errs.push(`[${tag}] ${m.text()}`)});
  await pg.route('**/*',r=>r.request().url().startsWith('file:')||r.request().url().startsWith('data:')?r.continue():r.abort());
  await pg.goto('file://'+deck);await pg.waitForTimeout(600);
  const n=await pg.evaluate(()=>document.querySelectorAll('.slide').length);
  const list=pick?pick.split(',').map(Number):[...Array(n).keys()].map(i=>i+1);
  for(const i of list){await pg.evaluate(i=>{location.hash='#'+i},i);await pg.reload();await pg.waitForTimeout(2200);
   const over=await pg.evaluate(()=>{const s=document.querySelector('.slide.on');return s.scrollHeight>s.clientHeight+4});
   await pg.screenshot({path:`${out}/${tag}-${String(i).padStart(2,'0')}.png`});
   if(over&&tag==='desktop')errs.push(`[${tag}] slide ${i}: text overflows and needs scrolling on desktop (trim it)`)}
  await pg.close()}
 await b.close();
 console.log(errs.length?'ISSUES:\n'+errs.join('\n'):'OK: no page errors, no overflowing slides');
})();
