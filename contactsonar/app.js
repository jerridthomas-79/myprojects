{
const G='#22b8ff', US=[-98.5,39.3], V=2;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('csonar.'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('csonar.'+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem('csonar.'+k)}catch(e){}}};
const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FC=f=>({type:'FeatureCollection',features:f});

// Older saves used looser geocoding (city-level fallbacks). Drop them so every pin is re-located precisely.
let notice='';
if(store.get('v',1)<V){if(store.get('pins',[]).length)notice='Contact Sonar was updated to place pins more precisely. Load your contacts file again to re-locate them.';
 store.del('pins');store.del('geo');store.set('v',V)}
let pins=store.get('pins',[]), geo=store.get('geo',{}), temps=store.get('temps',{}), hidden=new Set(store.get('hidden',[])), sel=null;

const name=['coalesce',['get','name:en'],['get','name']];
const W=a=>['interpolate',['exponential',1.6],['zoom'],...a];
const style={version:8,projection:{type:'globe'},
 glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
 sky:{'sky-color':'#000','horizon-color':'#031a33','fog-color':'#000','sky-horizon-blend':.6,'horizon-fog-blend':.6,'fog-ground-blend':.9,'atmosphere-blend':['interpolate',['linear'],['zoom'],0,1,7,0]},
 sources:{omt:{type:'vector',url:'https://tiles.openfreemap.org/planet'},
  pins:{type:'geojson',data:FC([])},beams:{type:'geojson',data:FC([])},sonar:{type:'geojson',data:FC([])}},
 layers:[
  {id:'land',type:'background',paint:{'background-color':'#020b18'}},
  {id:'water',type:'fill',source:'omt','source-layer':'water',paint:{'fill-color':'#000'}},
  {id:'coast',type:'line',source:'omt','source-layer':'water',paint:{'line-color':G,'line-opacity':['interpolate',['linear'],['zoom'],2,.55,12,.25],'line-width':.7,'line-blur':.6}},
  {id:'country',type:'line',source:'omt','source-layer':'boundary',filter:['all',['==',['get','admin_level'],2],['!=',['get','maritime'],1]],paint:{'line-color':G,'line-width':1.3,'line-blur':1,'line-opacity':.8}},
  {id:'state',type:'line',source:'omt','source-layer':'boundary',minzoom:2.5,filter:['all',['==',['get','admin_level'],4],['!=',['get','maritime'],1]],paint:{'line-color':'#1a7fd0','line-width':.8,'line-dasharray':[3,2],'line-opacity':.7}},
  {id:'road-glow',type:'line',source:'omt','source-layer':'transportation',minzoom:5,filter:['!=',['get','class'],'rail'],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':G,'line-width':W([5,1.5,12,3,16,10,19,30]),'line-blur':W([5,1,16,8,19,20]),'line-opacity':.16}},
  {id:'road',type:'line',source:'omt','source-layer':'transportation',minzoom:4,filter:['!=',['get','class'],'rail'],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':G,'line-width':W([4,.3,12,.8,16,2,19,5]),'line-opacity':['interpolate',['linear'],['zoom'],4,.25,10,.55,15,.9]}},
  {id:'bld-3d',type:'fill-extrusion',source:'omt','source-layer':'building',minzoom:14,paint:{'fill-extrusion-color':G,'fill-extrusion-opacity':.13,'fill-extrusion-height':['coalesce',['get','render_height'],8],'fill-extrusion-base':['coalesce',['get','render_min_height'],0]}},
  {id:'bld-edge',type:'line',source:'omt','source-layer':'building',minzoom:15,paint:{'line-color':G,'line-width':.7,'line-opacity':.55}},
  {id:'road-name',type:'symbol',source:'omt','source-layer':'transportation_name',minzoom:14,layout:{'symbol-placement':'line','text-field':name,'text-font':['Noto Sans Regular'],'text-size':11},paint:{'text-color':'#8fd8ff','text-halo-color':'#000','text-halo-width':1.5}},
  {id:'place',type:'symbol',source:'omt','source-layer':'place',minzoom:3,filter:['in',['get','class'],['literal',['city','town','village','suburb','state']]],layout:{'text-field':name,'text-font':['Noto Sans Regular'],'text-size':['match',['get','class'],'state',11,'city',13,11],'text-transform':['match',['get','class'],'state','uppercase','none'],'text-letter-spacing':['match',['get','class'],'state',.15,0]},paint:{'text-color':['match',['get','class'],'state','#3b86c4','#a8e2ff'],'text-halo-color':'#000','text-halo-width':1.5}},
  // contact layers: drawn by the map itself, so they stay locked to their coordinates while you pan, tilt and rotate.
  // Pin colour ('c') = average annual temperature at the address.
  {id:'sonar',type:'line',source:'sonar',paint:{'line-color':G,'line-width':2.2,'line-blur':1.2,'line-opacity':['get','o']}},
  {id:'pin-ping',type:'circle',source:'pins',paint:{'circle-color':'rgba(0,0,0,0)','circle-radius':10,'circle-stroke-color':['get','c'],'circle-stroke-width':1.5,'circle-stroke-opacity':.5,'circle-pitch-alignment':'map'}},
  {id:'beam',type:'fill-extrusion',source:'beams',filter:['!=',['get','s'],1],paint:{'fill-extrusion-color':['get','c'],'fill-extrusion-opacity':.7,'fill-extrusion-height':['get','h'],'fill-extrusion-base':0,'fill-extrusion-vertical-gradient':false}},
  {id:'beam-sel',type:'fill-extrusion',source:'beams',filter:['==',['get','s'],1],paint:{'fill-extrusion-color':['get','c'],'fill-extrusion-opacity':.95,'fill-extrusion-height':['get','h'],'fill-extrusion-base':0,'fill-extrusion-vertical-gradient':false}},
  {id:'pin-dot',type:'circle',source:'pins',paint:{'circle-color':['get','c'],'circle-radius':['case',['==',['get','s'],1],5.5,4],'circle-blur':.25,'circle-stroke-color':'#fff','circle-stroke-width':['case',['==',['get','s'],1],1.5,.5]}},
  {id:'pin-label',type:'symbol',source:'pins',minzoom:14.5,filter:['!=',['get','s'],1],layout:{'text-field':['get','name'],'text-font':['Noto Sans Regular'],'text-size':12,'text-anchor':'left','text-offset':[.8,0]},paint:{'text-color':'#cfeeff','text-halo-color':'#000','text-halo-width':1.6}},
  {id:'pin-label-sel',type:'symbol',source:'pins',minzoom:13,filter:['==',['get','s'],1],layout:{'text-field':['get','name'],'text-font':['Noto Sans Regular'],'text-size':14,'text-anchor':'left','text-offset':[.9,0],'text-allow-overlap':true,'text-ignore-placement':true},paint:{'text-color':'#fff','text-halo-color':'#000','text-halo-width':2}},
  {id:'pin-hit',type:'circle',source:'pins',paint:{'circle-radius':20,'circle-color':'#000','circle-opacity':0}}
 ]};

const map=new maplibregl.Map({container:'map',style,center:US,zoom:innerWidth<600?1.8:2.7,pitch:35,maxPitch:75,attributionControl:{compact:true,customAttribution:'<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · temps <a href="https://open-meteo.com">Open-Meteo</a>'}});
map.addControl(new maplibregl.NavigationControl({visualizePitch:true}),'bottom-right');
map.doubleClickZoom.disable(); // double tap is reserved for "street view" on a pin or plate
let ready=false;

// ---------- addresses typed into a contact's Notes ----------
// Only counts as an address if it has a house number + street type AND a city/state or ZIP, so it can be placed precisely.
const ST={alabama:'AL',alaska:'AK',arizona:'AZ',arkansas:'AR',california:'CA',colorado:'CO',connecticut:'CT',delaware:'DE',florida:'FL',georgia:'GA',hawaii:'HI',idaho:'ID',illinois:'IL',indiana:'IN',iowa:'IA',kansas:'KS',kentucky:'KY',louisiana:'LA',maine:'ME',maryland:'MD',massachusetts:'MA',michigan:'MI',minnesota:'MN',mississippi:'MS',missouri:'MO',montana:'MT',nebraska:'NE',nevada:'NV','new hampshire':'NH','new jersey':'NJ','new mexico':'NM','new york':'NY','north carolina':'NC','north dakota':'ND',ohio:'OH',oklahoma:'OK',oregon:'OR',pennsylvania:'PA','rhode island':'RI','south carolina':'SC','south dakota':'SD',tennessee:'TN',texas:'TX',utah:'UT',vermont:'VT',virginia:'VA',washington:'WA','west virginia':'WV',wisconsin:'WI',wyoming:'WY','district of columbia':'DC','puerto rico':'PR'};
const ABBR=new Set(Object.values(ST));
const SUF='st|street|ave|avenue|av|rd|road|blvd|boulevard|dr|drive|ln|lane|ct|court|way|pl|place|ter|terrace|pkwy|parkway|hwy|highway|cir|circle|trl|trail|loop|sq|square|pike|row|run|path|walk|xing|crossing|cv|cove|pt|point|aly|alley|plz|plaza|bnd|bend|hts|heights|expy|expressway|fwy|freeway|tpke|turnpike|ridge|rdg|holw|hollow|ests|estates|commons|cmns|grn|green|vw|view|mnr|manor|crk|creek|hl|hill|knl|knoll';
const STREET_RE=new RegExp(String.raw`\b(\d{1,6}[A-Za-z]?(?:-\d+)?\s+(?:[NSEW]\.?\s+|north\s+|south\s+|east\s+|west\s+)?(?:[A-Za-z0-9.'-]+\s+){0,4}?(?:${SUF})\b\.?(?:\s+(?:N|S|E|W|NE|NW|SE|SW)\b\.?)?(?:[\s,]+(?:(?:apt|apartment|unit|ste|suite|bldg|fl|floor|rm|room)\.?\s*#?|#)\s*[\w-]+)?)`,'gi');
const STATE_NAMES=Object.keys(ST).sort((a,b)=>b.length-a.length).join('|');
const TAIL_RE=new RegExp(String.raw`^[\s,]+(?:([A-Za-z][A-Za-z .'-]*?)[\s,]+)?(${STATE_NAMES}|[A-Za-z]{2})\.?(?:[\s,]+(\d{5})(?:-\d{4})?)?\b`,'i');
function noteAddrs(note){
 const out=[];if(!note)return out;
 for(const m of note.matchAll(STREET_RE)){
  const street=m[1].replace(/\s+/g,' ').trim(),rest=note.slice(m.index+m[0].length);
  let city='',region='',zip='';
  const t=rest.match(TAIL_RE);
  if(t){const st=t[2].toLowerCase(),code=ST[st]||(ABBR.has(t[2].toUpperCase())?t[2].toUpperCase():'');
   if(code){city=(t[1]||'').trim();region=code;zip=t[3]||''}}
  if(!region&&!zip){const z=rest.match(/^[\s,]+(\d{5})(?:-\d{4})?\b/);if(z)zip=z[1]}
  if(region&&(city||zip)||zip)out.push({street,city,region,zip,country:region||zip?'USA':''});
 }
 return out;
}

// ---------- vCard parsing ----------
function qp(s){try{return decodeURIComponent(s.replace(/=([0-9A-F]{2})/gi,'%$1'))}catch(e){return s}}
function unesc(s){return s.replace(/\\n/gi,', ').replace(/\\([,;\\])/g,'$1').trim()}
function parseVCF(text){
 text=text.replace(/\r\n?/g,'\n').replace(/=\n/g,'').replace(/\n[ \t]/g,'');
 const out=[];
 for(const card of text.split(/BEGIN:VCARD/i).slice(1)){
  let fn='',n='',org='',note='';const adrs=[];
  for(const line of card.split('\n')){
   const i=line.indexOf(':');if(i<1)continue;
   const head=line.slice(0,i),parts=head.split(';'),key=parts[0].replace(/^item\d+\./i,'').toUpperCase();
   let val=line.slice(i+1);if(/QUOTED-PRINTABLE/i.test(head))val=qp(val);
   if(key==='FN')fn=unesc(val);
   else if(key==='N'){const p=val.split(/(?<!\\);/).map(unesc);n=[p[1],p[0]].filter(Boolean).join(' ')}
   else if(key==='ORG')org=unesc(val.split(/(?<!\\);/)[0]);
   else if(key==='NOTE')note+=' '+unesc(val);
   else if(key==='ADR'){
    const p=val.split(/(?<!\\);/).map(unesc);
    const t=(head.match(/TYPE=([^;:]+)/gi)||[]).join(',').replace(/TYPE=/gi,'').toLowerCase();
    const type=/work/.test(t)?'work':/home/.test(t)?'home':'';
    const a={street:[p[2],p[1]].filter(Boolean).join(' ').trim(),city:p[3]||'',region:p[4]||'',zip:p[5]||'',country:p[6]||''};
    if(a.street||a.city||a.zip)adrs.push({...a,type});
   }
  }
  const who=fn||n||org;if(!who)continue;
  const norm=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'');
  for(const a of noteAddrs(note))if(!adrs.some(b=>norm(b.street).startsWith(norm(cleanStreet(a.street)))))adrs.push({...a,type:'note'});
  adrs.forEach(a=>{const q=[a.street,a.city,a.region,a.zip,a.country].filter(Boolean).join(', ');
   out.push({id:(who+'|'+q).toLowerCase(),name:who,tag:a.type==='note'?'from notes':adrs.length>1&&a.type?a.type:'',q,a:{street:a.street,city:a.city,region:a.region,zip:a.zip,country:a.country}})});
 }
 const seen=new Set();return out.filter(p=>!seen.has(p.id)&&seen.add(p.id));
}

// ---------- geocoding: Nominatim, 1 request/sec, cached; only street- or house-level matches count ----------
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// "12 Oak St Apt 4B" -> "12 Oak St": unit numbers make OpenStreetMap lookups fail
const cleanStreet=s=>s.replace(/[\s,]+(?:(?:apt|apartment|unit|ste|suite|bldg|building|fl|floor|rm|room|lot|spc|space)\.?\s*#?|#)\s*(?=[\w-]*\d|[a-z]$)[\w-]+$/i,'').replace(/,\s*$/,'').trim();
function attempts(p){
 const a=p.a,st=a&&cleanStreet(a.street);if(!st)return[]; // no street: it can't be placed precisely, so it stays off the map
 const L=[{street:st,city:a.city,state:a.region,postalcode:a.zip,country:a.country}];
 if(a.zip)L.push({street:st,city:a.city,state:a.region,country:a.country});
 L.push({q:[st,a.city,a.region,a.zip,a.country].filter(Boolean).join(', ')});
 return L.map(o=>'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&'+Object.entries(o).filter(e=>e[1]).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&'));
}
async function look(url){
 if(url in geo)return geo[url];
 await wait(1100);
 try{const r=await fetch(url,{headers:{'Accept-Language':'en'}});if(!r.ok)return undefined;
  const j=(await r.json())[0];
  geo[url]=j&&+j.place_rank>=26?{lat:+j.lat,lon:+j.lon}:null; // rank 26+ = street, 30 = house/building
 }catch(e){return undefined}
 store.set('geo',geo);return geo[url];
}
async function geocode(p){let net=false;
 for(const u of attempts(p)){const r=await look(u);if(r)return r;if(r===undefined)net=true}
 return net?undefined:null}
let locating=false;
async function locateAll(){
 if(locating)return;
 const todo=pins.filter(p=>p.lat==null&&!p.miss);if(!todo.length)return;
 locating=true;show(true);let done=0,err=0;
 for(const p of todo){
  if(!pins.includes(p))continue;
  msg(`Locating ${++done} of ${todo.length}: ${p.name}`,done/todo.length);
  const r=await geocode(p);
  if(r){p.lat=r.lat;p.lon=r.lon}else if(r===null)p.miss=true;else err++;
  store.set('pins',pins);updatePins();renderList();
 }
 locating=false;
 const ok=pins.filter(p=>p.lat!=null).length,miss=pins.filter(p=>p.miss).length;
 msg(`Done. ${ok} plotted`+(miss?`, ${miss} left off the map (address not found)`:'')+(err?`, ${err} couldn't be reached. Reload to retry them`:'')+'.',1);
 setTimeout(()=>show(false),6000);overview();loadTemps();
}
function show(v){$('status').classList.toggle('show',v)}
function msg(t,f){$('msg').textContent=t;$('barI').style.width=(f*100)+'%'}

// ---------- average annual temperature (Open-Meteo, 2020–2024 daily means; location rounded to ~10 km) ----------
const tkey=p=>p.lat.toFixed(1)+','+p.lon.toFixed(1);
const tempOf=p=>p.lat==null?null:temps[tkey(p)]??null;
const TS=[[25,[150,60,255]],[35,[100,70,255]],[45,[40,120,255]],[52,[0,200,255]],[57,[40,230,120]],[62,[235,240,60]],[68,[255,150,30]],[76,[255,40,40]]];
function tempColor(f){
 if(f==null)return G;
 if(f<=TS[0][0])return rgb(TS[0][1]);if(f>=TS[TS.length-1][0])return rgb(TS[TS.length-1][1]);
 for(let i=1;i<TS.length;i++)if(f<=TS[i][0]){const[a,ca]=TS[i-1],[b,cb]=TS[i],k=(f-a)/(b-a);return rgb(ca.map((v,j)=>v+(cb[j]-v)*k))}
}
const rgb=c=>'rgb('+c.map(Math.round).join(',')+')';
let fetchingT=false;
async function loadTemps(){
 if(fetchingT)return;
 const need=[...new Set(pins.filter(p=>p.lat!=null&&temps[tkey(p)]==null).map(tkey))];if(!need.length)return;
 fetchingT=true;
 for(let i=0;i<need.length;i+=40){const ch=need.slice(i,i+40);
  const url='https://archive-api.open-meteo.com/v1/archive?latitude='+ch.map(k=>k.split(',')[0]).join(',')+'&longitude='+ch.map(k=>k.split(',')[1]).join(',')+'&start_date=2020-01-01&end_date=2024-12-31&daily=temperature_2m_mean&temperature_unit=fahrenheit&timezone=GMT';
  try{const r=await fetch(url);if(!r.ok)break;let j=await r.json();if(!Array.isArray(j))j=[j];
   j.forEach((d,k)=>{const v=(d&&d.daily&&d.daily.temperature_2m_mean||[]).filter(x=>x!=null);if(v.length)temps[ch[k]]=Math.round(v.reduce((a,b)=>a+b,0)/v.length*10)/10});
   store.set('temps',temps);updatePins();renderList();
  }catch(e){break}
 }
 fetchingT=false;
}

// ---------- pins + beams ----------
const shown=()=>pins.filter(p=>p.lat!=null&&!hidden.has(p.id));
function circle(lon,lat,m,n=72){const dy=m/111320,dx=m/(111320*Math.cos(lat*Math.PI/180)),c=[];
 for(let i=0;i<=n;i++){const a=2*Math.PI*i/n;c.push([lon+dx*Math.cos(a),lat+dy*Math.sin(a)])}return c}
const mpp=(lat,z)=>78271.517*Math.cos(lat*Math.PI/180)/2**z; // metres per screen pixel
// Beam height in screen pixels: short when zoomed out (so the tips and plates are visible), towering when zoomed in.
function beamPx(z){const H=Math.max(innerHeight,500);return H*(z<=8?.3:z<=12?.3+(z-8)/4*.15:z<=14.5?.45+(z-12)/2.5*.95:1.4)}
const beamH=(p,z)=>Math.min(beamPx(z)*mpp(p.lat,z),1.8e6);
function updatePins(){
 if(!ready)return;
 map.getSource('pins').setData(FC(shown().map(p=>({type:'Feature',properties:{id:p.id,name:p.name,c:tempColor(tempOf(p)),s:sel&&sel.id===p.id?1:0},geometry:{type:'Point',coordinates:[p.lon,p.lat]}}))));
 if(sel)map.setPaintProperty('sonar','line-color',tempColor(tempOf(sel)));
 updateBeams();renderLegend();
}
function updateBeams(){
 if(!ready)return;
 const z=map.getZoom();
 map.getSource('beams').setData(FC(shown().map(p=>{const m=mpp(p.lat,z),s=sel&&sel.id===p.id;
  const r=s?Math.max(1.6*m,1.1):Math.max(.75*m,.3);
  return{type:'Feature',properties:{s:s?1:0,c:tempColor(tempOf(p)),h:beamH(p,z)},geometry:{type:'Polygon',coordinates:[circle(p.lon,p.lat,r,s?16:8)]}}})));
}
let beamQ=0;map.on('zoom',()=>{if(!beamQ)beamQ=requestAnimationFrame(()=>{beamQ=0;updateBeams()})});

// ---------- licence plates on the beam tips ----------
const STATE_NAME=Object.fromEntries(Object.entries(ST).map(([n,a])=>[a,n.replace(/\b\w/g,c=>c.toUpperCase())]));
function stateOf(p){const r=(p.a&&p.a.region||'').trim();if(!r)return p.a&&p.a.country||'';
 return STATE_NAME[r.toUpperCase()]||r.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())}
const plates=new Map();
function plateEl(p){
 let el=plates.get(p.id);
 if(!el){el=document.createElement('div');el.className='plate';el.tabIndex=0;el.setAttribute('role','button');
  el.innerHTML='<i></i><s></s><s></s><b></b><small></small>';
  el.querySelector('b').textContent=p.name;el.querySelector('small').textContent=stateOf(p);
  el.setAttribute('aria-label',p.name+'. Tap to zoom in, double tap for street view');
  el.addEventListener('click',e=>{e.stopPropagation();tap(p)});
  el.addEventListener('keydown',e=>{if(e.key==='Enter')fly(p);else if(e.key===' '){e.preventDefault();approach(p)}});
  $('plates').appendChild(el);el._w=el.offsetWidth;el._h=el.offsetHeight;plates.set(p.id,el)}
 el.style.setProperty('--pc',tempColor(tempOf(p)));
 return el;
}
function placePlates(){
 if(!ready)return;
 const tr=map.transform,z=map.getZoom(),cv=map.getCanvas(),Wd=cv.clientWidth,Ht=cv.clientHeight,top=$('top').offsetHeight;
 const items=[];
 for(const p of shown()){
  const ll=new maplibregl.LngLat(p.lon,p.lat);if(tr.isLocationOccluded(ll))continue;
  const h=beamH(p,z),g=tr.locationToScreenPoint(ll),t=tr.locationToScreenPoint(ll,{getElevationForLngLatZoom:()=>h});
  if(!(t.x>-40&&t.x<Wd+40&&t.y>top+30&&t.y<Ht-10&&isFinite(t.x)))continue; // tip must be on screen
  items.push({p,t,g});
 }
 items.sort((a,b)=>(sel&&b.p.id===sel.id)-(sel&&a.p.id===sel.id)||b.g.y-a.g.y); // selected first, then nearest
 const boxes=[],on=new Set();
 for(const{p,t}of items){
  const el=plateEl(p),w=el._w,hh=el._h,x=t.x-w/2,y=t.y-hh-2;
  if(boxes.some(b=>x<b[2]&&x+w>b[0]&&y<b[3]&&y+hh>b[1]))continue; // overlapping plate: let the nearer one win
  boxes.push([x-4,y-4,x+w+4,y+hh+4]);on.add(p.id);
  el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;el.style.visibility='visible';
 }
 for(const[id,el]of plates)if(!on.has(id))el.style.visibility='hidden';
}
map.on('render',placePlates);
function dropPlates(){for(const el of plates.values())el.remove();plates.clear()}

// ---------- taps: single = zoom toward the plate, double = street view ----------
let tapS={};
function tap(p){
 const now=performance.now();
 if(tapS.id===p.id&&now-tapS.t<400){clearTimeout(tapS.timer);tapS={};fly(p);return}
 clearTimeout(tapS.timer);tapS={id:p.id,t:now,timer:setTimeout(()=>{tapS={};approach(p)},320)};
}
function approach(p){
 if(sel)clearSel();
 const z=Math.min(Math.max(map.getZoom()+3,6),12.5);
 map.flyTo({center:[p.lon,p.lat],zoom:z,pitch:Math.max(map.getPitch(),50),duration:calm?0:2200,essential:true});
 const el=plates.get(p.id);if(el){el.classList.remove('hl');void el.offsetWidth;el.classList.add('hl')}
}

// ---------- animation: pin pings + sonar wave from the selected beam's base ----------
function frame(t){
 if(ready&&!calm){const ph=(t/2200)%1;
  map.setPaintProperty('pin-ping','circle-radius',4+ph*18);
  map.setPaintProperty('pin-ping','circle-stroke-opacity',(1-ph)*.8)}
 if(ready&&sel){
  const z=map.getZoom(),m=mpp(sel.lat,z),r0=Math.max(1.6*m,1.1),R=Math.min(260*m,400000),f=[];
  for(let k=0;k<3;k++){const ph=calm?(k+1)/4:((t/2600)+k/3)%1;
   f.push({type:'Feature',properties:{o:(1-ph)*.9},geometry:{type:'LineString',coordinates:circle(sel.lon,sel.lat,r0+ph*R)}})}
  map.getSource('sonar').setData(FC(f));
 }
 requestAnimationFrame(frame);
}
function clearSel(){sel=null;if(ready)map.getSource('sonar').setData(FC([]));updatePins()}

function fly(p){
 if(p.lat==null)return;
 sel=p;updatePins();
 const go=()=>map.flyTo({center:[p.lon,p.lat],zoom:17.8,pitch:65,bearing:(map.getBearing()+40)%360,duration:calm?0:4200,essential:true});
 if(map.getZoom()<6)go();else{map.flyTo({center:[p.lon,p.lat],zoom:Math.min(map.getZoom(),9),pitch:25,duration:calm?0:1600,essential:true});map.once('moveend',()=>{if(sel===p)go()})}
 $('sheet').classList.remove('open');$('ppl').setAttribute('aria-expanded','false');
}
function overview(){
 clearSel();const v=shown();
 if(!v.length){map.flyTo({center:US,zoom:innerWidth<600?1.8:2.7,pitch:35,bearing:0,duration:2500});return}
 const b=new maplibregl.LngLatBounds();v.forEach(p=>b.extend([p.lon,p.lat]));
 const cam=map.cameraForBounds(b,{padding:{top:170,bottom:90,left:90,right:90},maxZoom:11});
 // pull back a little: the 40° tilt and the plates above each pin need extra room
 map.flyTo({...(cam||{center:US}),zoom:cam?Math.max(cam.zoom-.7,1.5):2.7,pitch:40,bearing:0,duration:2500});
}

// ---------- legend + people list ----------
function renderLegend(){
 const ts=shown().map(tempOf).filter(t=>t!=null);$('legend').hidden=!ts.length;
}
function renderList(){
 const q=$('q').value.trim().toLowerCase(),L=$('list');
 $('cnt').textContent=shown().length;
 if(!pins.length){L.innerHTML='<div class="empty"></div>';L.firstChild.textContent=notice||'No contacts yet. Tap “Load contacts” and pick your exported .vcf file.';return}
 const ps=[...pins].sort((a,b)=>a.name.localeCompare(b.name)).filter(p=>!q||p.name.toLowerCase().includes(q));
 if(!ps.length){L.innerHTML='<div class="empty">No names match.</div>';return}
 L.innerHTML='';
 const on=ps.filter(p=>!p.miss),off=ps.filter(p=>p.miss);
 for(const p of on){
  const row=document.createElement('div');row.className='row';
  row.innerHTML='<label class="sw"><input type="checkbox"><span></span></label><button class="nm" type="button"><span class="n"><i class="td"></i><span></span></span><small></small></button>';
  const cb=row.querySelector('input'),nm=row.querySelector('.nm'),t=tempOf(p);
  row.querySelector('.n span').textContent=p.name+(p.tag?' ('+p.tag+')':'');
  row.querySelector('.td').style.background=tempColor(t);
  row.querySelector('small').textContent=p.lat==null?'Locating…':(t!=null?Math.round(t)+'°F avg · ':'')+p.q;
  cb.checked=!hidden.has(p.id);cb.setAttribute('aria-label','Show '+p.name);
  cb.onchange=()=>{cb.checked?hidden.delete(p.id):hidden.add(p.id);sync()};
  nm.onclick=()=>{if(p.lat==null)return;if(hidden.has(p.id)){hidden.delete(p.id);sync()}fly(p)};
  L.appendChild(row);
 }
 if(off.length){
  const h=document.createElement('div');h.className='miss-h';h.textContent=`Not on map · address not found (${off.length})`;L.appendChild(h);
  for(const p of off){const row=document.createElement('div');row.className='row off';
   row.innerHTML='<button class="nm" type="button" disabled><span class="n"></span><small class="w"></small></button>';
   row.querySelector('.n').textContent=p.name+(p.tag?' ('+p.tag+')':'');row.querySelector('small').textContent=p.q;L.appendChild(row)}
 }
}
function sync(){if(sel&&hidden.has(sel.id))sel=null,map.getSource('sonar').setData(FC([]));store.set('hidden',[...hidden]);updatePins();renderList()}

// ---------- wiring ----------
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 const found=parseVCF(await f.text());e.target.value='';
 if(!found.length){show(true);msg('No addresses found in that file. Make sure it is a vCard (.vcf) export.',0);setTimeout(()=>show(false),6000);return}
 const old=new Map(pins.map(p=>[p.id,p]));notice='';
 pins=found.map(p=>old.get(p.id)||p);
 if(sel&&!pins.includes(sel))sel=null;
 dropPlates();store.set('pins',pins);updatePins();renderList();locateAll();
};
$('ppl').onclick=()=>{const o=$('sheet').classList.toggle('open');$('ppl').setAttribute('aria-expanded',o);if(o)renderList()};
$('home').onclick=overview;
$('q').oninput=renderList;
$('all').onclick=()=>{hidden.clear();sync()};
$('none').onclick=()=>{pins.forEach(p=>hidden.add(p.id));sync()};
let armed=false;
$('forget').onclick=()=>{
 if(!armed){armed=true;$('forget').textContent='Tap again to erase';setTimeout(()=>{armed=false;$('forget').textContent='Forget data'},3000);return}
 pins=[];geo={};temps={};hidden.clear();notice='';['pins','geo','hidden','temps'].forEach(store.del);dropPlates();
 armed=false;$('forget').textContent='Forget data';renderList();overview();
};
const hitAt=pt=>map.queryRenderedFeatures([[pt.x-4,pt.y-4],[pt.x+4,pt.y+4]],{layers:['pin-hit']})[0];
map.on('click',e=>{
 const hit=hitAt(e.point);
 if(hit){const p=pins.find(x=>x.id===hit.properties.id);if(p)tap(p);return}
 $('sheet').classList.remove('open');$('ppl').setAttribute('aria-expanded','false');
});
map.on('mousemove',e=>{map.getCanvas().style.cursor=hitAt(e.point)?'pointer':''});
map.on('load',()=>{ready=true;updatePins();renderList();requestAnimationFrame(frame);locateAll();loadTemps()});
renderList();
if(notice){show(true);msg(notice,0);setTimeout(()=>show(false),9000)}
}
