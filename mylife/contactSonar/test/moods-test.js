const {chromium}=require('playwright');const fs=require('fs');
const SP=process.argv[2],R='/home/user/contactsonar/';
const coords={'100 Main St':[39.7990,-89.6440],'200 Oak Ave':[39.7392,-104.9903],'5 Beach Blvd':[25.79,-80.13],'12 Lake Dr':[43.0731,-89.4012]};
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await b.newPage({viewport:{width:900,height:800}});
 const errs=[];let tq=[];pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await pg.route('**/*',async r=>{const u=r.request().url();
  if(u.startsWith('http://t.local/')){const f=R+(u.slice(15).split(/[?#]/)[0]||'index.html');let body=/\.(png|webp)$/.test(f)?fs.readFileSync(f):fs.readFileSync(f,'utf8');if(f.endsWith('app.js'))body=body.replace('let ready=false;','let ready=false;window.__m=map;').replace('// ---------- name tags','window.__x={get pins(){return pins},moods,store,fly:p=>fly(p),moodOf:p=>moodOf(p)};\n// ---------- name tags');return r.fulfill({body,contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.webp')?'image/webp':f.endsWith('.png')?'image/png':'text/html'})}
  if(u.includes('maplibre-gl.js'))return r.fulfill({body:fs.readFileSync(SP+'/ml/package/dist/maplibre-gl.js'),contentType:'text/javascript'});
  if(u.includes('maplibre-gl.css'))return r.fulfill({body:fs.readFileSync(SP+'/ml/package/dist/maplibre-gl.css'),contentType:'text/css'});
  const H={'access-control-allow-origin':'*'};
  if(u.includes('nominatim')){const st=new URL(u).searchParams.get('street')||'';const c=coords[st];
   return r.fulfill({body:JSON.stringify(c?[{lat:''+c[0],lon:''+c[1],place_rank:'30'}]:[]),contentType:'application/json',headers:H})}
  if(u.includes('open-meteo')){const q=new URL(u).searchParams;const la=q.get('latitude').split(',');tq.push(u);
   const out=la.map(l=>{const t=100-1.1*l;return{daily:{temperature_2m_mean:[t-10,t+10,t,null]}}});return r.fulfill({body:JSON.stringify(out.length==1?out[0]:out),contentType:'application/json',headers:H})}
  if(u.endsWith('openfreemap.org/planet'))return r.fulfill({body:JSON.stringify({tilejson:'2.0.0',tiles:['http://x.local/tiles/{z}/{x}/{y}.pbf'],minzoom:0,maxzoom:14}),contentType:'application/json',headers:H});
  if(u.includes('/tiles/')||u.includes('/fonts/'))return r.fulfill({status:204,body:''});
  return r.abort()});
 await pg.goto('http://t.local/');await pg.waitForTimeout(2500);
 await pg.setInputFiles('#file',SP+'/test.vcf');
 await pg.waitForFunction(()=>/Done/.test(document.getElementById('msg').textContent),null,{timeout:60000});
 await pg.waitForTimeout(4000);console.log('TEMP REQ',tq.length,tq[0]&&tq[0].slice(0,200));
 await pg.evaluate(()=>{const ks=Object.keys(MOODS.list);__x.pins.forEach((p,i)=>__x.moods[p.id]=ks[i%ks.length]);__x.store.set('moods',__x.moods);__m.jumpTo({zoom:0.5});});
 await pg.waitForTimeout(800);
 console.log('MINZOOM',await pg.evaluate(()=>[__m.getMinZoom().toFixed(2),__m.getZoom().toFixed(2)]));
 console.log('TAGS',await pg.evaluate(()=>[...document.querySelectorAll('.tag')].filter(e=>e.style.visibility==='visible').map(e=>e.className+':'+e.innerText.replace(/\n/g,' | ')+':'+!!e.querySelector('em'))));
 await pg.screenshot({path:SP+'/m1.png'});
 await pg.evaluate(()=>{const p=__x.pins.find(p=>__x.moodOf(p)==='party')||pins[0];__x.fly(p)});await pg.waitForTimeout(7000);
 await pg.screenshot({path:SP+'/m2.png'});
 await pg.evaluate(()=>__m.jumpTo({zoom:__m.getMinZoom()}));await pg.waitForTimeout(1500);
 await pg.screenshot({path:SP+'/m3.png'});
 console.log('SEL TAGS',await pg.evaluate(()=>[...document.querySelectorAll('.tag')].filter(e=>e.style.visibility==='visible').map(e=>e.innerText.replace(/\n/g,' | ')+':'+!!e.querySelector('em'))));
 console.log('ERRS',errs.slice(0,10));await b.close()})();
