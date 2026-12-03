const {chromium}=require('playwright');const SP=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,tag] of [[1440,860,'d'],[390,844,'m']]){
 const pg=await b.newPage({viewport:{width:w,height:h}});pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 await pg.goto('file:///home/user/contactsonar/deck.html');
 for(const i of (tag==='d'?[1,4,6,8,13,15,16,17,19]:[1,8,17])){await pg.evaluate(i=>{location.hash='#'+i},i);await pg.reload();await pg.waitForTimeout(400);
  if(i>1){await pg.keyboard.press('ArrowLeft');await pg.waitForTimeout(100);await pg.keyboard.press('ArrowRight');}
  await pg.waitForTimeout(2500);await pg.screenshot({path:`${SP}/deck-${tag}${i}.png`})}
 await pg.close()}
console.log('ERRS',errs);await b.close()})();
