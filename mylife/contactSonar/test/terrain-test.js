const {chromium}=require('playwright');const fs=require('fs');
const SP=process.argv[2],R='/home/user/contactsonar/';
const coords={'100 Main St':[39.7990,-89.6440],'200 Oak Ave':[39.7392,-104.9903],'5 Beach Blvd':[25.79,-80.13],'12 Lake Dr':[43.0731,-89.4012]};
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const pg=await b.newPage({viewport:{width:900,height:800}});
 const errs=[];let tq=[];pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});pg.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').slice(0,900)));
 const dem=[];await pg.route('**/*',async r=>{const u=r.request().url();if(u.includes('elevation-tiles-prod')){dem.push(u);const m=u.match(/terrarium\/(\d+\/\d+\/\d+)\.png/),f=SP+'/dem/'+m[1]+'.png';return r.fulfill({body:fs.readFileSync(process.env.DEM==='hill'&&fs.existsSync(f)?f:SP+'/flat.png'),contentType:'image/png',headers:{'access-control-allow-origin':'*'}})}
  if(u.startsWith('http://t.local/')){const f=R+(u.slice(15).split(/[?#]/)[0]||'index.html');let body=/\.(png|webp)$/.test(f)?fs.readFileSync(f):fs.readFileSync(f,'utf8');if(f.endsWith('app.js'))body=body.replace('let ready=false;','let ready=false;window.__m=map;').replace('// ---------- name tags','window.__x={get terrainOn(){return terrainOn},reliefs,get pins(){return pins},moods,store,fly:p=>fly(p),moodOf:p=>moodOf(p)};\n// ---------- name tags');return r.fulfill({body,contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.webp')?'image/webp':f.endsWith('.png')?'image/png':'text/html'})}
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
 await pg.evaluate(()=>__x.fly(__x.pins[0]));await pg.waitForTimeout(20000);
 const st=async n=>console.log(n,await pg.evaluate(()=>JSON.stringify({on:__x.terrainOn,z:+__m.getZoom().toFixed(2),p:Math.round(__m.getPitch()),el:Math.round(__m.transform.elevation),q:__m.queryTerrainElevation(__m.getCenter()),toast:document.getElementById('toast').textContent})));
 await st('STREET');await pg.screenshot({path:SP+'/ter-street.png'});
 await pg.evaluate(()=>__m.easeTo({zoom:14,pitch:70,duration:0}));await pg.waitForTimeout(9000);
 await st('Z14');console.log('PROJ',await pg.evaluate(()=>{const c=__m.getCenter(),a=__m.project(c),b=__m.project([c.lng+0.01,c.lat]);return [a.x|0,a.y|0,b.x|0,b.y|0, __m.transform.cameraToCenterDistance|0, __m.style.sourceCaches.dem? Object.keys(__m.style.sourceCaches.dem._tiles).length:0]}));await pg.screenshot({path:SP+'/ter-z14.png'});
 await pg.waitForTimeout(1000);await pg.screenshot({path:SP+'/ter-merc.png'});console.log('QRF',await pg.evaluate(()=>__m.queryRenderedFeatures({layers:['beam-sel','sonar']}).length));
 await pg.evaluate(()=>__m.easeTo({zoom:9,duration:0}));await pg.waitForTimeout(1000);await st('Z9');console.log('DEMREQ before',dem.length);console.log('PROJ9',await pg.evaluate(()=>__m.getProjection().type));await pg.evaluate(()=>__m.easeTo({zoom:16,duration:0}));await pg.waitForTimeout(15000);await st('BACK16');console.log('DEMREQ after',dem.length,dem.slice(-3));console.log('TCACHE',await pg.evaluate(()=>{const t=__m.terrain;const sc=t.sourceCache.sourceCache;return JSON.stringify({frz:__m._elevationFreeze,clamp:__m._centerClampedToGround,proj:__m.getProjection().type,dz:t.sourceCache.deltaZoom,tz:__m.transform.tileZoom,tiles:Object.values(sc._tiles).map(x=>x.tileID.overscaledZ+'/'+x.tileID.canonical.z+(x.dem?'d':'')+x.state).slice(0,12)})}));await pg.screenshot({path:SP+'/ter-back.png'});
 console.log('ERRS',errs.slice(0,10));await b.close()})();
