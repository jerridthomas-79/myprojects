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
let pins=store.get('pins',[]), geo=store.get('geo',{}), temps=store.get('temps',{}), hidden=new Set(store.get('hidden',[])), disabled=new Set(store.get('disabled',[])), moods=store.get('moods',{}), sel=null, extra=[];
const moodOf=p=>p&&(p.shared?p.mood:moods[p.id]);
// Demo mode keeps its sample contacts (and anything done to them) in memory only: nothing is written to storage.
let demo=false;const DEMO_KEYS=new Set(['pins','moods','hidden','disabled','temps','geo']);
{const set=store.set;store.set=(k,v)=>{if(!(demo&&DEMO_KEYS.has(k)))set(k,v)}}

const name=['coalesce',['get','name:en'],['get','name']];
const W=a=>['interpolate',['exponential',1.6],['zoom'],...a];
const style={version:8,projection:{type:'globe'},
 glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
 sky:{'sky-color':'#000','horizon-color':'#031a33','fog-color':'#000','sky-horizon-blend':.6,'horizon-fog-blend':.6,'fog-ground-blend':.9,'atmosphere-blend':['interpolate',['linear'],['zoom'],0,1,7,0]},
 sources:{omt:{type:'vector',url:'https://tiles.openfreemap.org/planet'},
  pins:{type:'geojson',data:FC([])},beams:{type:'geojson',data:FC([])},sonar:{type:'geojson',data:FC([])},guess:{type:'geojson',data:FC([])}},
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
  {id:'guess',type:'line',source:'guess',paint:{'line-color':'#ff9a2e','line-width':2.5,'line-dasharray':[2,1.5],'line-opacity':.9}},
  {id:'sweep-trail',type:'fill',source:'sonar',filter:['==',['get','k'],'trail'],paint:{'fill-color':G,'fill-opacity':['get','o'],'fill-antialias':false}},
  {id:'sonar-disk',type:'fill',source:'sonar',filter:['all',['==',['geometry-type'],'Polygon'],['has','pat']],paint:{'fill-pattern':['get','pat'],'fill-opacity':['get','o']}},
  {id:'sweep',type:'line',source:'sonar',filter:['==',['get','k'],'beam'],layout:{'line-cap':'round'},paint:{'line-color':G,'line-width':2.6,'line-blur':.8,'line-opacity':.95}},
  {id:'sweep-glow',type:'line',source:'sonar',filter:['==',['get','k'],'beam'],layout:{'line-cap':'round'},paint:{'line-color':G,'line-width':9,'line-blur':7,'line-opacity':.45}},
  {id:'sonar',type:'line',source:'sonar',filter:['all',['==',['geometry-type'],'LineString'],['!',['has','k']]],paint:{'line-color':G,'line-width':2.2,'line-blur':1.2,'line-opacity':['get','o']}},
  {id:'pin-ping',type:'circle',source:'pins',paint:{'circle-color':'rgba(0,0,0,0)','circle-radius':10,'circle-stroke-color':['get','c'],'circle-stroke-width':1.5,'circle-stroke-opacity':.5,'circle-pitch-alignment':'map'}},
  {id:'beam',type:'fill-extrusion',source:'beams',filter:['!=',['get','s'],1],paint:{'fill-extrusion-color':['get','c'],'fill-extrusion-opacity':['interpolate',['linear'],['zoom'],13.6,.7,14.6,.12],'fill-extrusion-height':['get','h'],'fill-extrusion-base':0,'fill-extrusion-vertical-gradient':false}},
  {id:'beam-sel',type:'fill-extrusion',source:'beams',filter:['==',['get','s'],1],paint:{'fill-extrusion-color':['get','c'],'fill-extrusion-opacity':['interpolate',['linear'],['zoom'],13.6,.95,14.6,.15],'fill-extrusion-height':['get','h'],'fill-extrusion-base':0,'fill-extrusion-vertical-gradient':false}},
  {id:'pin-glow',type:'circle',source:'pins',paint:{'circle-color':['get','c'],'circle-radius':['case',['==',['get','s'],1],13,10],'circle-blur':1,'circle-opacity':.45}},
  // a small line-art house (same style as the mood icons) marks each address; SDF so each pin can take its own color
  {id:'pin-dot',type:'symbol',source:'pins',layout:{'icon-image':'home','icon-allow-overlap':true,'icon-ignore-placement':true,'icon-pitch-alignment':'viewport','icon-rotation-alignment':'viewport',
   'icon-size':['interpolate',['linear'],['zoom'],2,['case',['==',['get','s'],1],.55,.42],12,['case',['==',['get','s'],1],.68,.55],17,['case',['==',['get','s'],1],.9,.75]]},
   paint:{'icon-color':['get','c'],'icon-halo-color':'rgba(255,255,255,.85)','icon-halo-width':['case',['==',['get','s'],1],1.4,.8],'icon-halo-blur':.6}},
  {id:'pin-label',type:'symbol',source:'pins',minzoom:14.5,filter:['!=',['get','s'],1],layout:{'text-field':['get','name'],'text-font':['Noto Sans Regular'],'text-size':12,'text-anchor':'left','text-offset':[.8,0]},paint:{'text-color':'#cfeeff','text-halo-color':'#000','text-halo-width':1.6}},
  {id:'pin-label-sel',type:'symbol',source:'pins',minzoom:13,filter:['==',['get','s'],1],layout:{'text-field':['get','name'],'text-font':['Noto Sans Regular'],'text-size':14,'text-anchor':'left','text-offset':[.9,0],'text-allow-overlap':true,'text-ignore-placement':true},paint:{'text-color':'#fff','text-halo-color':'#000','text-halo-width':2}},
  {id:'pin-hit',type:'circle',source:'pins',paint:{'circle-radius':20,'circle-color':'#000','circle-opacity':0}}
 ]};

const map=new maplibregl.Map({container:'map',style,center:US,zoom:innerWidth<600?1.8:2.7,pitch:35,maxPitch:75,attributionControl:{compact:true,customAttribution:'<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · temps <a href="https://open-meteo.com">Open-Meteo</a>'}});
map.addControl(new maplibregl.NavigationControl({visualizePitch:true}),'bottom-right');
map.doubleClickZoom.disable(); // double tap is reserved for "street view" on a pin or name tag
let ready=false;
// Furthest zoom-out: the lower 48 just fills the screen edge to edge, so moods and tags stay readable.
const USB=[[-124.8,24.5],[-66.9,49.4]];
function fitMinZoom(){const c=map.getContainer(),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
 const cam=map.cameraForBounds(USB,{padding:0,pitch:0,bearing:0});if(cam)map.setMinZoom(Math.max(0,cam.zoom))}
fitMinZoom();addEventListener('resize',()=>setTimeout(fitMinZoom,50));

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
const tempOf=p=>p.lat==null?null:p.shared?p.temp:temps[tkey(p)]??null;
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

// ---------- demo mode: sample contacts for first visits, cleared when real contacts are loaded ----------
// name, city, state, lat, lon, avg °F, mood (coordinates are city centres; nothing is looked up)
const DEMO=[['Riley Chen','Seattle','Washington',47.6036,-122.3294,53,'nerd'],['Jordan Ellis','San Francisco','California',37.7793,-122.4193,58,'party'],
 ['Sam Ortega','Denver','Colorado',39.7392,-104.9903,51,'family'],['Casey Brooks','Austin','Texas',30.2747,-97.7404,70,'drinking'],
 ['Alex Novak','Chicago','Illinois',41.8837,-87.6321,50,'party'],['Morgan Hale','Miami','Florida',25.7743,-80.1937,77,null],
 ['Avery Lund','Minneapolis','Minnesota',44.9772,-93.2655,46,'family'],['Quinn Harper','Phoenix','Arizona',33.4484,-112.074,75,'shy'],
 ['Taylor Reyes','New York','New York',40.7127,-74.0059,55,'nerd'],['Drew Patel','Nashville','Tennessee',36.1627,-86.7816,60,null],
 ['Jamie Cole','Boston','Massachusetts',42.3603,-71.058,52,null],['Parker Wells','Atlanta','Georgia',33.749,-84.388,63,'party'],
 ['Logan Price','Asheville','North Carolina',35.5951,-82.5515,56,'shy'],['Rowan Blake','Salt Lake City','Utah',40.7608,-111.891,53,null]];
function enterDemo(){
 demo=true;sel=null;hidden.clear();disabled.clear();moods={};temps={};extra=[];
 pins=DEMO.map(([name,city,region,lat,lon,t,m],i)=>{const p={id:'demo:'+i,name,q:'Sample contact · '+city+', '+region,a:{city,region,country:'USA'},lat,lon,demo:true};
  temps[tkey(p)]=t;if(m)moods[p.id]=m;return p});
 // one that couldn't be found, to try Enter location and Place on map
 pins.push({id:'demo:x',name:'Emery Stone',q:'100 Sample Rd, Bend, Oregon',a:{street:'100 Sample Rd',city:'Bend',region:'Oregon',country:'USA'},miss:true,demo:true});
 $('demo').hidden=false;demoTip(true);
}
function exitDemo(){
 if(!demo)return;demo=false;dropPlates();sel=null;extra=[];if(ready)map.getSource('sonar').setData(FC([]));if(factPop)factPop.remove();
 pins=[];moods=store.get('moods',{});temps=store.get('temps',{});geo=store.get('geo',{});
 hidden.clear();store.get('hidden',[]).forEach(x=>hidden.add(x));disabled.clear();store.get('disabled',[]).forEach(x=>disabled.add(x));
 $('demo').hidden=true;
}
function demoTip(open){$('demoTip').hidden=!open;$('demoBtn').setAttribute('aria-expanded',open)}

// ---------- pins + beams ----------
const shown=()=>pins.filter(p=>p.lat!=null&&!hidden.has(p.id)&&!disabled.has(p.id)).concat(extra);
function circle(lon,lat,m,n=72){const dy=m/111320,dx=m/(111320*Math.cos(lat*Math.PI/180)),c=[];
 for(let i=0;i<=n;i++){const a=2*Math.PI*i/n;c.push([lon+dx*Math.cos(a),lat+dy*Math.sin(a)])}return c}
const mpp=(lat,z)=>78271.517*Math.cos(lat*Math.PI/180)/2**z; // metres per screen pixel
// Beam height in screen pixels: short when zoomed out (so the tips and name tags are visible), towering when zoomed in.
// Beam height in screen pixels. Near street view it settles at about half the screen, so the beacon's cap stays in view.
function beamPx(z){const H=Math.max(innerHeight,500);return H*(z<=8?.3:z<=12?.3+(z-8)/4*.15:z<=14.5?.45+(z-12)/2.5*.1:.55)}
// Tilted close in, a beam taller than ~half the camera's own height shoots off the top of the screen, so the beacon's cap
// would vanish. Keep it below that.
function beamCapPx(){try{const tr=map.transform;return .5*tr.cameraToCenterDistance*Math.cos(map.getPitch()*Math.PI/180)}catch(e){return Infinity}}
const beamH=(p,z)=>Math.min(Math.min(beamPx(z),z>11?beamCapPx():Infinity)*mpp(p.lat,z),1.8e6);
function updatePins(){
 if(!ready)return;
 map.getSource('pins').setData(FC(shown().map(p=>({type:'Feature',properties:{id:p.id,name:p.name,c:tempColor(tempOf(p)),s:sel&&sel.id===p.id?1:0},geometry:{type:'Point',coordinates:[p.lon,p.lat]}}))));
 sonarLook='';updTerrain();
 updateBeams();renderLegend();
}
function updateBeams(){
 if(!ready)return;
 const z=map.getZoom();
 map.getSource('beams').setData(FC(shown().map(p=>{const m=mpp(p.lat,z),s=sel&&sel.id===p.id;
  const r=s?Math.max(1.6*m,1.1):Math.max(.75*m,.3);
  return{type:'Feature',properties:{s:s?1:0,c:tempColor(tempOf(p)),h:beamH(p,z)},geometry:{type:'Polygon',coordinates:[circle(p.lon,p.lat,r,s?16:8)]}}})));
}
let beamQ=0;map.on('zoom',()=>{if(!beamQ)beamQ=requestAnimationFrame(()=>{beamQ=0;updateBeams()})});map.on('pitch',()=>{if(!beamQ)beamQ=requestAnimationFrame(()=>{beamQ=0;updateBeams()})});

// ---------- 3D terrain, only where the ground really rises and falls ----------
// Near street view, the map drapes over real elevation (free Terrarium tiles), so the sonar ripples over hills.
// It only switches on when the land within ~1 km of the selected contact rises and falls by 35 m (~115 ft) or
// more: plains and flat cities stay flat, and nobody downloads elevation tiles they would not see.
const DEM='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
const RELIEF_M=35,RELIEF_R=1000,TERRAIN_ON=12.5,TERRAIN_OFF=11.5,TERRAIN_X=1.4;
const reliefs={},demTiles=new Map();
function demTile(z,x,y){const k=z+'/'+x+'/'+y;
 if(!demTiles.has(k))demTiles.set(k,new Promise(res=>{const im=new Image();im.crossOrigin='anonymous';
  im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);res(g.getImageData(0,0,256,256).data)}catch(e){res(null)}};
  im.onerror=()=>res(null);im.src=DEM.replace('{z}',z).replace('{x}',x).replace('{y}',y)}));
 return demTiles.get(k)}
// Highest minus lowest ground (sea level at the lowest, so a coast doesn't count the sea floor) within RELIEF_R.
async function reliefAt(lat,lon){
 const z=13,W=256*2**z,dLat=RELIEF_R/111320,dLon=dLat/Math.cos(lat*Math.PI/180);
 const px=ln=>(ln+180)/360*W,py=la=>(1-Math.log(Math.tan(Math.PI/4+la*Math.PI/360))/Math.PI)/2*W;
 let lo=Infinity,hi=-Infinity;
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){if(i*i+j*j>36)continue;
  const X=px(lon+dLon*j/6),Y=py(lat+dLat*i/6),tx=Math.floor(X/256),ty=Math.floor(Y/256),d=await demTile(z,tx,ty);if(!d)continue;
  const o=((Math.floor(Y)-ty*256)*256+(Math.floor(X)-tx*256))*4,e=Math.max(0,d[o]*256+d[o+1]+d[o+2]/256-32768);
  if(e<lo)lo=e;if(e>hi)hi=e}
 return hi>lo?hi-lo:0}
let terrainOn=false,terrainWait=false;
function updTerrain(){
 if(!ready)return;
 if(sel&&reliefs[sel.id]===undefined){const p=sel;reliefs[p.id]=null;reliefAt(p.lat,p.lon).then(r=>{reliefs[p.id]=r;updTerrain()},()=>{reliefs[p.id]=0})}
 const z=map.getZoom(),want=!!(sel&&reliefs[sel.id]>=RELIEF_M&&z>=(terrainOn?TERRAIN_OFF:TERRAIN_ON));
 if(want===terrainOn)return;
 // MapLibre 5.6 crashes if terrain is switched on or off in the middle of a camera flight, so wait for it to land.
 if(map.isMoving()){if(!terrainWait){terrainWait=true;map.once('moveend',()=>{terrainWait=false;updTerrain()})}return}
 terrainOn=want;
 if(want){
  if(!map.getSource('dem')){
   const src={type:'raster-dem',tiles:[DEM],tileSize:256,encoding:'terrarium',maxzoom:15,attribution:'terrain <a href="https://registry.opendata.aws/terrain-tiles/">Terrain Tiles</a>'};
   map.addSource('dem',src);map.addSource('dem-shade',{...src,attribution:undefined});
   map.addLayer({id:'hills',type:'hillshade',source:'dem-shade',paint:{'hillshade-shadow-color':'#000814','hillshade-highlight-color':'#1f8fd0','hillshade-accent-color':'#0a3a60','hillshade-exaggeration':.45}},'road-glow')}
  // MapLibre 5.6 can't drape terrain on the globe; this close in the flat map looks the same, so swap while it's on
  map.setProjection({type:'mercator'});map.setTerrain({source:'dem',exaggeration:TERRAIN_X});
  map.setLayoutProperty('hills','visibility','visible');
  toast(`Terrain on: about ${Math.round(reliefs[sel.id]*3.281)} ft of rise and fall nearby`);
 }else{map.setTerrain(null);map.setProjection({type:'globe'});if(map.getLayer('hills'))map.setLayoutProperty('hills','visibility','none')}
}
map.on('zoom',updTerrain);
// MapLibre 5.6 can leave the camera's ground-following frozen after an animation, which parks the camera at sea
// level inside the hills. Once the map has settled, re-attach the camera to the ground.
map.on('moveend',()=>{try{if(terrainOn&&map.terrain&&map._elevationFreeze&&!map.isMoving())map._finalizeElevation()}catch(e){}});
// Ground height under a point when terrain is on (beam tips and name tags sit on top of it).
const groundAt=ll=>{try{return terrainOn&&map.terrain?map.terrain.getElevationForLngLatZoom(ll,map.transform.tileZoom):0}catch(e){return 0}};
// ---------- name tags on the beam tips ----------
const STATE_NAME=Object.fromEntries(Object.entries(ST).map(([n,a])=>[a,n.replace(/\b\w/g,c=>c.toUpperCase())]));
function stateOf(p){const r=(p.a&&p.a.region||'').trim();if(!r)return p.a&&p.a.country||'';
 return STATE_NAME[r.toUpperCase()]||r.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())}
// Plain "First name / State" text on each beam tip.
const plates=new Map();
function plateEl(p){
 let el=plates.get(p.id);
 if(!el){el=document.createElement('div');el.className='tag';el.tabIndex=0;el.setAttribute('role','button');
  const st=stateOf(p);
  el.innerHTML='<b></b><small></small>';el.querySelector('b').textContent=p.name.trim().split(/\s+/)[0];el.querySelector('small').textContent=st;if(!st)el.querySelector('small').remove();
  el.setAttribute('aria-label',p.name+'. Tap to zoom in, double tap for street view');
  el.addEventListener('click',e=>{e.stopPropagation();tap(p)});
  el.addEventListener('keydown',e=>{if(e.key==='Enter')fly(p);else if(e.key===' '){e.preventDefault();approach(p)}});
  $('plates').appendChild(el);el._w=el.offsetWidth;el._h=el.offsetHeight;plates.set(p.id,el)}
 el.style.setProperty('--pc',tempColor(tempOf(p)));
 // the selected contact shows its mood in the sonar; everyone else gets the mood icon beside the name
 const mk=sel===p?'':moodOf(p)||'';
 if(el._mk!==mk){el._mk=mk;let ic=el.querySelector('em');const m=MOODS.list[mk];
  if(m){if(!ic){ic=document.createElement('em');el.prepend(ic)}ic.innerHTML=m.icon;ic.style.color=m.color;ic.title=m.label}else if(ic)ic.remove();
  el.classList.toggle('hasm',!!m);el._w=el.offsetWidth;el._h=el.offsetHeight}
 return el;
}
function placePlates(){
 if(!ready)return;
 const tr=map.transform,z=map.getZoom(),cv=map.getCanvas(),Wd=cv.clientWidth,Ht=cv.clientHeight,top=$('top').offsetHeight;
 const items=[];
 for(const p of shown()){
  const ll=new maplibregl.LngLat(p.lon,p.lat);if(tr.isLocationOccluded(ll))continue;
  const h=beamH(p,z),g=tr.locationToScreenPoint(ll),gh=groundAt(ll),t=tr.locationToScreenPoint(ll,{getElevationForLngLatZoom:()=>h+gh});
  if(!(t.x>-40&&t.x<Wd+40&&t.y>top+30&&t.y<Ht-10&&isFinite(t.x)))continue; // tip must be on screen
  items.push({p,t,g,ll});
 }
 items.sort((a,b)=>(sel&&b.p.id===sel.id)-(sel&&a.p.id===sel.id)||b.g.y-a.g.y); // selected first, then nearest
 const boxes=[],on=new Set(),bm=Math.max(0,Math.min(1,(z-BEACON_Z)/.9)),bOn=new Set();
 // street view: each beam becomes a loot-drop style beacon (glowing column + contact cap); the tag rides above the cap
 if(bm>0)for(const{p,t,g,ll}of items){placeBeacon(p,t,g,ll,bm);bOn.add(p.id)}
 for(const[k,b]of beacons)if(!bOn.has(k)){b.col.style.visibility=b.cap.style.visibility=b.neb.style.visibility=b.nebF.style.visibility='hidden'}
 for(const{p,t}of items){
  const el=plateEl(p),w=el._w,hh=el._h,x=t.x-w/2,y=t.y-hh-2-CAP_H*bm;
  if(boxes.some(b=>x<b[2]&&x+w>b[0]&&y<b[3]&&y+hh>b[1]))continue; // overlapping tag: let the nearer one win
  boxes.push([x-4,y-4,x+w+4,y+hh+4]);on.add(p.id);
  el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;el.style.visibility='visible';
 }
 for(const[k,el]of plates)if(!on.has(k))el.style.visibility='hidden';
}
map.on('render',placePlates);

// ---------- street-view beacons ----------
// From afar a pin is a slim line. Close in, it turns into a wide glowing column with diamonds drifting up it, capped by a
// shield-shaped badge with a contact icon. Its color is the contact's mood color, or its temperature color without a mood.
const BEACON_Z=13.6,CAP_H=66,NEB=150,beacons=new Map();let capN=0;
const CAP_SVG=`<svg viewBox="0 0 56 66" width="56" height="66" aria-hidden="true"><defs><linearGradient id="capg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".95"/><stop offset="1" stop-color="currentColor" stop-opacity=".55"/></linearGradient></defs>
<path d="M18 2h20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>
<path d="M4 7h48v37L28 62 4 44z" fill="url(#capg)" stroke="#fff" stroke-opacity=".85" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M8.5 11h39v30.6L28 56.4 8.5 41.6z" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>
<path d="M14 17v-3h3M42 17v-3h-3M14 37v3h3M42 37v3h-3" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/></svg><span class="ci"></span>`;
const CONTACT_ICON='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z"/><circle cx="12" cy="9.6" r="2.9"/><path d="M6.9 17.4c1-3.1 2.9-4.6 5.1-4.6s4.1 1.5 5.1 4.6"/></svg>';
const beaconColor=p=>{const m=MOODS.list[moodOf(p)];return m?m.color:tempColor(tempOf(p))};
// the opposite hue, same saturation and lightness: the nebula around a beacon uses it
function complement(c){let r,g,b;const h=/^#([0-9a-f]{6})$/i.exec(c);
 if(h){const n=parseInt(h[1],16);r=n>>16;g=n>>8&255;b=n&255}else{const m=(c.match(/[\d.]+/g)||[0,0,0]).map(Number);[r,g,b]=m}
 r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let H=0,S=0;
 if(d){S=d/(1-Math.abs(2*l-1));H=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;H*=60}
 return`hsl(${Math.round((H+180+360)%360)} ${Math.round(Math.max(S,.6)*100)}% ${Math.round(Math.min(Math.max(l,.5),.68)*100)}%)`}
function beaconEls(p){
 let b=beacons.get(p.id);
 if(!b){const col=document.createElement('div');col.className='bcn';
  for(let i=0;i<6;i++){const d=document.createElement('i');d.style.left=[4,96,28,72,0,100][i]+'%';d.style.animationDelay=(-i*0.55)+'s';col.appendChild(d)}
  // a nebula swirls around the cap: one layer behind it, one in front (masked to a ring so the icon stays clear)
  const mkNeb=f=>{const n=document.createElement('div');n.className='neb'+(f?' front':'');n.innerHTML='<i></i><i></i><i></i>';return n};
  const neb=mkNeb(0),nebF=mkNeb(1);
  const cap=document.createElement('div');cap.className='cap';cap.innerHTML=CAP_SVG.replaceAll('capg','capg'+(++capN));cap.tabIndex=-1;
  cap.addEventListener('click',e=>{e.stopPropagation();tap(p)});
  $('plates').prepend(col);$('plates').append(neb,cap,nebF);b={col,cap,neb,nebF,c:'',m:null};beacons.set(p.id,b)}
 return b}
function placeBeacon(p,t,g,ll,bm){
 const b=beaconEls(p),c=beaconColor(p);
 if(b.c!==c){b.c=c;b.col.style.setProperty('--bc',c);b.cap.style.color=c;b.cap.style.setProperty('--bc',c);const nc=complement(c);b.neb.style.setProperty('--nc',nc);b.nebF.style.setProperty('--nc',nc)}
 const mk=moodOf(p)||'';if(b.m!==mk){b.m=mk;const m=MOODS.list[mk];b.cap.querySelector('.ci').innerHTML=m?m.icon:CONTACT_ICON;b.cap.title=p.name+(m?' · '+m.label:'')}
 // column width ~14 m on the ground, so it tapers with distance like a real object
 const tr=map.transform,e=tr.locationToScreenPoint(new maplibregl.LngLat(ll.lng+10/(111320*Math.cos(ll.lat*Math.PI/180)),ll.lat)),ppm=Math.hypot(e.x-g.x,e.y-g.y)/10;
 const w=Math.max(34,Math.min(84,ppm*16)),dx=t.x-g.x,dy=t.y-g.y,len=Math.hypot(dx,dy),ang=Math.atan2(dx,-dy)*180/Math.PI;
 Object.assign(b.col.style,{width:w.toFixed(1)+'px',height:len.toFixed(1)+'px',opacity:bm.toFixed(2),visibility:'visible',
  transform:`translate(${(g.x-w/2).toFixed(1)}px,${(g.y-len).toFixed(1)}px) rotate(${ang.toFixed(2)}deg)`});
 const s=.55+.45*bm,nt=`translate(${(t.x-NEB/2).toFixed(1)}px,${(t.y-CAP_H/2*s-NEB/2).toFixed(1)}px) scale(${s.toFixed(3)})`;
 for(const n of[b.neb,b.nebF])Object.assign(n.style,{opacity:bm.toFixed(2),visibility:'visible',transform:nt});
 Object.assign(b.cap.style,{opacity:bm.toFixed(2),visibility:'visible',transform:`translate(${(t.x-28).toFixed(1)}px,${(t.y-CAP_H*s).toFixed(1)}px) scale(${s.toFixed(3)})`});
}
function dropPlates(){for(const el of plates.values())el.remove();plates.clear();for(const b of beacons.values()){b.col.remove();b.cap.remove();b.neb.remove();b.nebF.remove()}beacons.clear()}

// ---------- taps: single = zoom toward the tag, double = street view ----------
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
// MapLibre 5.6 bug: OverscaledTileID.children() returns 1 tile (instead of 4) for overscaled tiles, and the
// tile-retention check then reads children[1..3] and crashes while a source is being re-tiled at street zoom.
// Repeating the single overscaled child keeps the check's meaning ("covered if that child is loaded").
let tilePatched=false;
function patchTiles(){
 try{for(const sc of Object.values(map.style.sourceCaches||{}))for(const tile of Object.values(sc._tiles||{})){
  const P=Object.getPrototypeOf(tile.tileID);if(!P||typeof P.children!=='function')continue;
  const orig=P.children;P.children=function(z){const c=orig.call(this,z);return c.length===1?[c[0],c[0],c[0],c[0]]:c};
  tilePatched=true;return}}catch(e){tilePatched=true}
}
function frame(t){
 if(!tilePatched&&ready)patchTiles();
 if(ready&&!calm){const ph=(t/2200)%1;
  map.setPaintProperty('pin-ping','circle-radius',4+ph*18);
  map.setPaintProperty('pin-ping','circle-stroke-opacity',(1-ph)*.8)}
 if(ready&&sel)drawSonar(t);
 if(ready&&!moodOn()&&factPop&&factPop.isOpen())factPop.remove();
 requestAnimationFrame(frame);
}
// Sonar pulse from the selected beam's base. At street-view zoom a contact's mood restyles it: a 1-second loop of
// expanding (or, for Shy, retreating) disks filled with the mood's animated texture and edged in its colour.
let sonarBusy=false,sonarLook='';
function drawSonar(t){
 const z=map.getZoom(),m=mpp(sel.lat,z),r0=Math.max(1.6*m,1.1),mood=moodOf(sel)||null,st=mood&&MOODS.STYLE[mood],f=[];
 const look=mood||'plain';
 if(look!==sonarLook){sonarLook=look;
  map.setPaintProperty('sonar','line-color',st?st.edge:tempColor(tempOf(sel)));
  map.setPaintProperty('sonar','line-width',st?st.width:2.2);
  map.setPaintProperty('sonar','line-dasharray',st&&st.dash?st.dash:undefined);
  const sc=st?st.edge:tempColor(tempOf(sel));for(const[l,pr]of[['sweep','line-color'],['sweep-glow','line-color'],['sweep-trail','fill-color']])map.setPaintProperty(l,pr,sc)}
 if(st){
  const ph=calm?.35:(t%1000)/1000,R=Math.min(170*m,450000);
  if(!calm)map.updateImage('mood-'+mood,MOODS.tile(mood,ph));
  f.push({type:'Feature',properties:{pat:'mood-'+mood,o:1},geometry:{type:'Polygon',coordinates:[circle(sel.lon,sel.lat,r0+6*m,32)]}});
  for(let k=0;k<st.waves;k++){let q=(ph+k/st.waves)%1;if(st.dir<0)q=1-q;
   const rad=r0+6*m+q*R,inner=Math.max(rad-Math.max(rad*st.band,8*m),r0+6*m),o=Math.min(1,st.op*1.15)*Math.sqrt(st.dir<0?Math.sin(Math.PI*q):1-q);
   f.push({type:'Feature',properties:{pat:'mood-'+mood,o},geometry:{type:'Polygon',coordinates:[circle(sel.lon,sel.lat,rad,64),circle(sel.lon,sel.lat,inner,64).reverse()]}});
   f.push({type:'Feature',properties:{o},geometry:{type:'LineString',coordinates:circle(sel.lon,sel.lat,rad,64)}})}
 }else{
  const R=Math.min(260*m,400000);
  for(let k=0;k<3;k++){const ph=calm?(k+1)/4:((t/2600)+k/3)%1;
   f.push({type:'Feature',properties:{o:(1-ph)*.9},geometry:{type:'LineString',coordinates:circle(sel.lon,sel.lat,r0+ph*R)}})}
 }
 sweep(f,t,st?r0+6*m+Math.min(170*m,450000):r0+Math.min(260*m,400000));
 // one update in flight at a time, so frames never pile up in the GeoJSON worker
 if(!sonarBusy){sonarBusy=true;Promise.resolve(map.getSource('sonar').setData(FC(f),true)).catch(()=>{}).finally(()=>{sonarBusy=false})}
}
// Doppler/lidar sweep: a laser line from the beam's base out to the outermost ring, turning like a radar,
// with a fan-shaped afterglow behind it that fades to nothing.
const SWEEP_MS=3200,TRAIL_DEG=75,TRAIL_N=15;
function sweep(f,t,R){
 const a0=calm?40:(t%SWEEP_MS)/SWEEP_MS*360,lat=sel.lat,lon=sel.lon,k=Math.cos(lat*Math.PI/180);
 const at=(a,r)=>{const b=a*Math.PI/180;return[lon+r*Math.sin(b)/(111320*k),lat+r*Math.cos(b)/111320]};
 f.push({type:'Feature',properties:{k:'beam'},geometry:{type:'LineString',coordinates:[[lon,lat],at(a0,R)]}});
 const step=TRAIL_DEG/TRAIL_N;
 for(let i=0;i<TRAIL_N;i++){const a=a0-i*step,b=a-step,arc=[];
  for(let j=0;j<=4;j++)arc.push(at(a-j*step/4,R));
  f.push({type:'Feature',properties:{k:'trail',o:.32*Math.pow(1-i/TRAIL_N,1.6)},geometry:{type:'Polygon',coordinates:[[[lon,lat],...arc,[lon,lat]]]}})}
}
function clearSel(){sel=null;sonarLook='';if(ready)map.getSource('sonar').setData(FC([]));updatePins()}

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
 // pull back a little: the 40° tilt and the name tags above each pin need extra room
 map.flyTo({...(cam||{center:US}),zoom:cam?Math.max(cam.zoom-.7,1.5):2.7,pitch:40,bearing:0,duration:2500});
}

// ---------- mood animation (street-view zoom only) + "probably right now" pop-up ----------
const MOOD_ZOOM=16.5;
const moodOn=()=>ready&&sel&&moodOf(sel)&&map.getZoom()>=MOOD_ZOOM;
let factPop=null;
function showFact(p){
 const mood=moodOf(p),m=MOODS.list[mood];if(!m)return;
 let i=MOODS.pick(mood,-1);
 const box=document.createElement('div');box.className='fx';box.style.setProperty('--mc',m.color);
 box.innerHTML='<div class="fx-h"><span class="fx-i"></span><span class="fx-t"></span></div><p class="fx-d"></p><p class="fx-f"><b>Fun fact</b> <span></span></p><button type="button" class="fx-n">Another one</button>';
 box.querySelector('.fx-i').innerHTML=m.icon;box.querySelector('.fx-t').textContent=m.label+' mode · probably right now';
 const fill=()=>{const[d,f]=MOODS.FACTS[mood][i];box.querySelector('.fx-d').textContent=p.name.split(/\s+/)[0]+' '+d;box.querySelector('.fx-f span').textContent=f};
 fill();box.querySelector('.fx-n').onclick=()=>{i=MOODS.pick(mood,i);fill()};
 if(factPop)factPop.remove();
 factPop=new maplibregl.Popup({className:'fact',maxWidth:'300px',offset:24,focusAfterOpen:false}).setLngLat([p.lon,p.lat]).setDOMContent(box).addTo(map);
}

// ---------- coordinates typed or pasted for an address that couldn't be found ----------
// Pulls the first believable location out of whatever is pasted; anything else is ignored.
function parseLocation(raw){
 let s=String(raw||'').slice(0,4000).replace(/[\u0000-\u001f\u007f-\u009f]/g,' ');
 try{s=decodeURIComponent(s)}catch(e){}
 s=s.replace(/[′’‘`]/g,"'").replace(/[″“”]/g,'"').replace(/º/g,'°');
 const ok=(la,lo)=>isFinite(la)&&isFinite(lo)&&Math.abs(la)<=90&&Math.abs(lo)<=180&&!(la===0&&lo===0)?{lat:+la.toFixed(6),lon:+lo.toFixed(6)}:null;
 const sgn=(v,h)=>/[SW]/i.test(h)?-v:v;
 let m;
 // Google place links mark the exact pin as !3d<lat>!4d<lon> (the @ part is only the view centre)
 if(m=s.match(/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/))return ok(+m[1],+m[2]);
 // map links: …/@40.71,-74.00,15z  ?q=40.71,-74.00  ll=…  center=…  daddr=…
 if(m=s.match(/(?:@|[?&](?:q|ll|sll|query|center|daddr|destination|coordinates|coordinate|address)=)(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/i))return ok(+m[1],+m[2]);
 // degrees minutes seconds: 40°42'46"N 74°0'21"W
 if(m=s.match(/(\d{1,2})\s*[°\s]\s*(\d{1,2})\s*['\s]\s*(\d{1,2}(?:\.\d+)?)\s*"?\s*([NS])[\s,;\/]+(\d{1,3})\s*[°\s]\s*(\d{1,2})\s*['\s]\s*(\d{1,2}(?:\.\d+)?)\s*"?\s*([EW])/i))
  return ok(sgn(+m[1]+m[2]/60+m[3]/3600,m[4]),sgn(+m[5]+m[6]/60+m[7]/3600,m[8]));
 // degrees + decimal minutes: 40°42.767'N 74°0.35'W
 if(m=s.match(/(\d{1,2})\s*°\s*(\d{1,2}(?:\.\d+)?)\s*'\s*([NS])[\s,;\/]+(\d{1,3})\s*°\s*(\d{1,2}(?:\.\d+)?)\s*'\s*([EW])/i))
  return ok(sgn(+m[1]+m[2]/60,m[3]),sgn(+m[4]+m[5]/60,m[6]));
 // decimal with hemisphere letters: 40.7128 N, 74.0060 W  or  N 40.7128 W 74.0060
 if(m=s.match(/(\d{1,2}\.\d{3,})\s*°?\s*([NS])[\s,;\/]+(\d{1,3}\.\d{3,})\s*°?\s*([EW])/i))return ok(sgn(+m[1],m[2]),sgn(+m[3],m[4]));
 if(m=s.match(/\b([NS])\s*(\d{1,2}\.\d{3,})\s*°?[\s,;\/]+([EW])\s*(\d{1,3}\.\d{3,})/i))return ok(sgn(+m[2],m[1]),sgn(+m[4],m[3]));
 // plain decimal pair with at least 3 decimals (~100 m): 40.7128, -74.0060
 if(m=s.match(/(?:^|[^\d.-])(-?\d{1,2}\.\d{3,})\s*°?\s*[,;\s\/]\s*(-?\d{1,3}\.\d{3,})(?![\d.])/))return ok(+m[1],+m[2]);
 return null;
}
let placing=null;
// Place on map: fly to a best guess for the address (street, ZIP or city is fine), top-down at street level,
// then the user taps the exact building. Taps while zoomed out only zoom in, so pins stay precise.
const PLACE_ZOOM=16;
async function looseGuess(p){
 const a=p.a||{},st=cleanStreet(a.street||''),qs=[[st,a.city,a.region,a.zip,a.country],[a.city,a.region,a.zip,a.country],[a.zip,a.country||(a.zip?'USA':'')]]
  .map(x=>x.filter(Boolean).join(', ')).filter((x,i,L)=>x&&L.indexOf(x)===i);
 if(!qs.length&&p.q)qs.push(p.q);
 for(const q of qs){if(placing!==p)return null;const key='loose|'+q;
  if(!(key in geo)){await wait(1100);
   try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q='+encodeURIComponent(q),{headers:{'Accept-Language':'en'}});if(!r.ok)return null;
    const j=(await r.json())[0];geo[key]=j?{lat:+j.lat,lon:+j.lon,rank:+j.place_rank||0}:null;store.set('geo',geo)}catch(e){return null}}
  if(geo[key])return geo[key]}
 return null;
}
function showGuess(g){if(!ready)return;map.getSource('guess').setData(FC(g?[{type:'Feature',properties:{},geometry:{type:'LineString',coordinates:circle(g.lon,g.lat,g.rank>=26?14:Math.min(1500,60*2**(26-g.rank)/8),48)}}]:[]))}
async function startPlacing(p){
 placing=p;closeMenu();$('sheet').classList.remove('open');$('ppl').setAttribute('aria-expanded','false');
 if(sel)clearSel();if(factPop)factPop.remove();
 $('placeMsg').textContent=`Tap the exact spot for ${p.name}`;$('placeAddr').textContent=p.q||'';
 $('placeG').href=gmapsUrl(p);$('placing').hidden=false;setTb();
 if(p.lat!=null){map.flyTo({center:[p.lon,p.lat],zoom:18.5,pitch:0,bearing:0,duration:calm?0:1800});$('placeHint').textContent='Current pin shown. Tap the new spot.';return}
 $('placeHint').textContent='Finding the area…';
 const g=await looseGuess(p);if(placing!==p)return;
 if(g){showGuess(g);const z=g.rank>=26?18.5:g.rank>=21?15:13;
  map.flyTo({center:[g.lon,g.lat],zoom:z,pitch:0,bearing:0,duration:calm?0:2600,essential:true});
  $('placeHint').textContent=g.rank>=26?'The dashed ring is the best guess. Tap the exact building.':'Showing the area. Zoom in and tap the exact building.'}
 else $('placeHint').textContent="Couldn't find the area. Move the map there, zoom in and tap the spot.";
}
function stopPlacing(){placing=null;$('placing').hidden=true;showGuess(null)}
function placeTap(ll){
 if(map.getZoom()<PLACE_ZOOM){ // too far out to be precise: zoom in on the tap first
  map.flyTo({center:ll,zoom:Math.min(map.getZoom()+3.5,18.5),pitch:0,duration:calm?0:1200});
  $('placeHint').textContent=map.getZoom()+3.5>=PLACE_ZOOM?'Closer. Now tap the exact building.':'Keep zooming in, then tap the exact building.';return}
 setManual(placing,+ll.lat.toFixed(6),+ll.lng.toFixed(6));
}
function setManual(p,lat,lon){
 delete drafts[p.id];if(openFix===p.id)openFix=null;
 p.lat=lat;p.lon=lon;p.miss=false;p.manual=true;stopPlacing();
 store.set('pins',pins);updatePins();renderList();loadTemps();approach(p);
 // it now sits with the plotted contacts: bring its row into view and flash it
 flashId=p.id;flashUntil=performance.now()+1600;renderList();
 const row=$('list').querySelector(`[data-id="${CSS.escape(p.id)}"]`);
 if(row&&$('sheet').classList.contains('open'))row.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'});
 toast(p.name+' is on the map');
}
// An address written inside a map link: google.com/maps/place/123+Main+St,+Town…  or  ?q=123 Main St…
function addressFromLink(raw){
 const s=String(raw||'').slice(0,4000);let m,t='';
 if(m=s.match(/google\.[a-z.]+\/maps\/(?:place|search)\/([^\/@?#]+)/i))t=m[1];
 else if(m=s.match(/[?&](?:q|query|address|daddr|destination)=([^&#]+)/i))t=m[1];
 try{t=decodeURIComponent(t.replace(/\+/g,' '))}catch(e){t=t.replace(/\+/g,' ')}
 t=t.replace(/\s+/g,' ').trim();
 return /\d/.test(t)&&/[a-z]{2}/i.test(t)&&t.length<200?t:'';
}
const SHORT_LINK=/(maps\.app\.goo\.gl|goo\.gl\/maps|g\.co\/kgs|maps\.apple\/p\/|apple\.co\/)/i;
async function geocodeText(t){return look('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q='+encodeURIComponent(t.slice(0,200)))}
// Text with links removed, lines joined: what's left of a pasted share message ("Place name / 123 Main St… / link").
const withoutLinks=t=>String(t||'').replace(/(?:https?:\/\/|www\.)\S+/gi,' ').split(/\n+/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean).join(', ').slice(0,300);
const looksLikeAddress=t=>/\d/.test(t)&&/[a-z]{3}/i.test(t)&&t.split(/\s+/).length>=2&&t.length<=220;
async function placeFromText(p,text,err){
 text=String(text||'');
 const say=t=>{err.textContent=t;try{err.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})}catch(e){}};
 // 1. coordinates anywhere in the text or link
 const ll=parseLocation(text);
 if(ll){setManual(p,ll.lat,ll.lon);return}
 // 2. an address written inside a long Google/Apple link
 const fromLink=addressFromLink(text);
 if(fromLink){say('Looking up '+fromLink+'…');const r=await geocodeText(fromLink);if(r){setManual(p,r.lat,r.lon);return}}
 // 3. an address in the text itself (share messages put it next to a short link)
 const rest=withoutLinks(text),a=noteAddrs(rest)[0];
 if(a){say('Looking up '+a.street+'…');const r=await geocode({a});if(r){setManual(p,r.lat,r.lon);return}}
 if(looksLikeAddress(rest)){say('Looking up '+rest+'…');let r=await geocodeText(rest);
  // share messages often start with a place name: retry without the first line
  const parts=rest.split(', ');if(!r&&parts.length>=2)r=await geocodeText(parts.slice(1).join(', '));
  if(r){setManual(p,r.lat,r.lon);return}}
 if(SHORT_LINK.test(text)&&!rest){ // the location hides behind a redirect a web page can't follow: go straight to tapping the spot
  delete drafts[p.id];toast("Short links don't include the location. Tap the house on the map instead.",4200);startPlacing(p);return}
 say(fromLink||a||looksLikeAddress(rest)?"Couldn't find that address on the map. Try coordinates (long-press the spot in Google Maps and copy the numbers it shows), or Place on map.":'Nothing usable found. Paste coordinates (40.7128, -74.0060), a full map link, or a street address with city and state.');
}

// ---------- legend + people list ----------
function renderLegend(){$('legend').hidden=!shown().some(p=>tempOf(p)!=null)}
let openMood=null,openFix=null,flashId=null,flashUntil=0;const drafts={}; // unsaved location text survives list refreshes
const byName=(a,b)=>a.name.localeCompare(b.name);
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
function renderList(){
 const q=$('q').value.trim().toLowerCase(),L=$('list');
 $('cnt').textContent=shown().filter(p=>!p.shared).length;
 if(!pins.length){L.innerHTML='';L.appendChild(el('div','empty',notice||'No contacts yet. Tap “Load contacts” and pick your exported .vcf file.'));return}
 const match=p=>!q||p.name.toLowerCase().includes(q);
 const act=pins.filter(p=>!disabled.has(p.id)&&match(p)).sort(byName);
 const on=act.filter(p=>!p.miss),off=act.filter(p=>p.miss),dis=pins.filter(p=>disabled.has(p.id)&&match(p)).sort(byName);
 L.innerHTML='';
 if(!on.length&&!off.length&&!dis.length){L.appendChild(el('div','empty','No names match.'));return}
 for(const p of on)L.appendChild(rowOn(p));
 if(off.length){L.appendChild(el('div','miss-h',`Not on map · address not found (${off.length})`));for(const p of off)L.appendChild(rowOff(p))}
 if(dis.length){const d=el('details','dis-box');d.open=!!q;d.appendChild(el('summary','miss-h',`Disabled (${dis.length})`));
  for(const p of dis){const r=el('div','row off');const nm=el('div','nm');nm.appendChild(el('span','n',p.name+(p.tag?' ('+p.tag+')':'')));nm.appendChild(el('small',null,p.q));
   const b=el('button','sm','Restore');b.type='button';b.onclick=()=>{disabled.delete(p.id);hidden.delete(p.id);sync()};r.append(nm,b);d.appendChild(r)}
  L.appendChild(d)}
}
// Copy address + open in Google Maps, under each name
const gmapsUrl=p=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.manual&&p.lat!=null?p.lat.toFixed(6)+','+p.lon.toFixed(6):p.q);
async function copyText(t){
 try{await navigator.clipboard.writeText(t)}catch(e){const ta=el('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(_){}ta.remove()}
}
const ICON_OK='<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="currentColor"/><path d="M4.6 8.3l2.2 2.2 4.6-4.8" fill="none" stroke="#04140c" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_MANUAL='<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 15s-5-4.6-5-8.4a5 5 0 0 1 10 0C13 10.4 8 15 8 15z" fill="currentColor"/><path d="M6.2 8.9l.3-1.5 2.6-2.6 1.2 1.2-2.6 2.6z" fill="#2a1400"/></svg>';
const ICON_COPY='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
const ICON_MAP='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-6.1-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.9 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.3"/></svg>';
function addrTools(p,extraBtn){
 const d=el('div','adr');
 const c=el('button','ic');c.type='button';c.innerHTML=ICON_COPY;c.appendChild(el('span',null,'Copy'));c.setAttribute('aria-label','Copy address for '+p.name);
 c.onclick=async()=>{await copyText(p.q);toast('Address copied')};
 const g=el('a','btn ic');g.href=gmapsUrl(p);g.target='_blank';g.rel='noopener';g.innerHTML=ICON_MAP;g.appendChild(el('span',null,'Google Maps'));g.setAttribute('aria-label','Open '+p.name+' in Google Maps (new tab)');
 d.append(c,g);if(extraBtn)d.appendChild(extraBtn);return d;
}
function rowOn(p){
 const box=el('div','item'),row=el('div','row'),t=tempOf(p),off=hidden.has(p.id);box.dataset.id=p.id;if(flashId===p.id&&performance.now()<flashUntil)box.classList.add('flash');
 row.innerHTML='<label class="sw"><input type="checkbox"><span></span></label><button class="nm" type="button"><span class="n"><i class="td"></i><span></span></span><small></small></button>';
 const cb=row.querySelector('input'),nm=row.querySelector('.nm');
 row.querySelector('.n span').textContent=p.name+(p.tag?' ('+p.tag+')':'');
 if(p.lat!=null){const v=el('i','vb '+(p.manual?'man':'ok'));v.innerHTML=p.manual?ICON_MANUAL:ICON_OK;
  v.title=p.manual?'Placed by you':'Address verified on the map';v.setAttribute('role','img');v.setAttribute('aria-label',v.title);row.querySelector('.n').appendChild(v)}
 row.querySelector('.td').style.background=tempColor(t);
 row.querySelector('small').textContent=p.lat==null?'Locating…':(t!=null?Math.round(t)+'°F avg · ':'')+(p.manual?'placed by you · ':'')+p.q;
 cb.checked=!off;cb.setAttribute('aria-label','Show '+p.name);
 cb.onchange=()=>{cb.checked?hidden.delete(p.id):hidden.add(p.id);sync()};
 nm.onclick=()=>{if(p.lat==null)return;if(hidden.has(p.id)){hidden.delete(p.id);sync()}fly(p)};
 if(off){const b=el('button','sm dis','Disable');b.type='button';b.title='Remove '+p.name+' from the map and this list';b.onclick=()=>{disabled.add(p.id);if(openMood===p.id)openMood=null;sync()};row.appendChild(b)}
 else{const m=MOODS.list[moods[p.id]],b=el('button','mb'+(m?' set':''));b.type='button';b.innerHTML=m?m.icon:MOODS.ADD;b.appendChild(el('span',null,m?m.label:'Mood'));if(m)b.style.color=m.color;
  b.setAttribute('aria-label',(m?'Mood: '+m.label:'Set a mood')+' for '+p.name);b.setAttribute('aria-expanded',openMood===p.id);
  b.onclick=()=>{openMood=openMood===p.id?null:p.id;renderList()};row.appendChild(b)}
 box.appendChild(row);
 let mv=null;if(p.manual&&!off){mv=el('button','ic');mv.type='button';mv.textContent='Move pin';mv.onclick=()=>startPlacing(p)}
 if(p.lat!=null)box.appendChild(addrTools(p,mv));
 if(openMood===p.id&&!off){
  const pk=el('div','moods');
  for(const[k,m]of Object.entries(MOODS.list)){const b=el('button','mo'+(moods[p.id]===k?' on':''));b.type='button';b.style.setProperty('--mc',m.color);
   b.innerHTML=m.icon;b.appendChild(el('span',null,m.label));b.setAttribute('aria-pressed',moods[p.id]===k);
   b.onclick=()=>{if(moods[p.id]===k)delete moods[p.id];else moods[p.id]=k;store.set('moods',moods);openMood=null;if(factPop&&sel===p)factPop.remove();renderList()};pk.appendChild(b)}
  box.appendChild(pk)}
 return box;
}
function rowOff(p){
 const box=el('div','item'),row=el('div','row off');
 const nm=el('div','nm');nm.appendChild(el('span','n',p.name+(p.tag?' ('+p.tag+')':'')));nm.appendChild(el('small','w',p.q));row.appendChild(nm);box.appendChild(row);
 const tools=addrTools(p);tools.classList.add('off');box.appendChild(tools);
 const acts=el('div','acts');
 const a=el('button','sm','Place on map');a.type='button';a.onclick=()=>startPlacing(p);
 const b=el('button','sm','Enter location');b.type='button';b.setAttribute('aria-expanded',openFix===p.id);b.onclick=()=>{openFix=openFix===p.id?null:p.id;renderList()};
 const c=el('button','sm dis','Disable');c.type='button';c.onclick=()=>{disabled.add(p.id);sync()};
 acts.append(a,b,c);box.appendChild(acts);
 if(openFix===p.id){
  const f=el('div','fix'),ta=el('textarea');ta.maxLength=4000;ta.value=drafts[p.id]||'';ta.rows=2;ta.placeholder='Paste coordinates (40.7128, -74.0060), a Google or Apple Maps link, or a full address';ta.setAttribute('aria-label','Location for '+p.name);
  const err=el('div','err'),sv=el('button','sm','Save');sv.type='button';
  const go=()=>placeFromText(p,ta.value,err);sv.onclick=go;ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();go()}};
  ta.oninput=()=>{drafts[p.id]=ta.value;const ll=parseLocation(ta.value),ad=!ll&&addressFromLink(ta.value);const rest=!ll&&!ad&&withoutLinks(ta.value);err.textContent=ll?`Found ${ll.lat}, ${ll.lon}`:ad?`Found address: ${ad}`:rest&&looksLikeAddress(rest)?`Will look up: ${rest}`:SHORT_LINK.test(ta.value)?'Short share links don’t include the location. Paste the address or coordinates instead.':''};
  f.append(ta,sv,err);box.appendChild(f);if(ta.value)ta.oninput();else setTimeout(()=>ta.focus(),0)}
 return box;
}
function sync(){if(sel&&!shown().includes(sel)){sel=null;map.getSource('sonar').setData(FC([]));if(factPop)factPop.remove()}
 store.set('hidden',[...hidden]);store.set('disabled',[...disabled]);updatePins();renderList()}

// ---------- shared links: #v=lat,lon,zoom,pitch,bearing [&p=lat,lon&n=name&m=mood&t=temp&s=state] ----------
function viewLink(){
 const c=map.getCenter(),r=(x,d)=>+x.toFixed(d);
 const q=new URLSearchParams();q.set('v',[r(c.lat,6),r(c.lng,6),r(map.getZoom(),2),r(map.getPitch(),0),r(map.getBearing(),0)].join(','));
 if(sel){q.set('p',sel.lat.toFixed(6)+','+sel.lon.toFixed(6));q.set('n',sel.name);const md=moodOf(sel);if(md)q.set('m',md);
  const t=tempOf(sel);if(t!=null)q.set('t',Math.round(t));const st=stateOf(sel);if(st)q.set('s',st)}
 return location.origin+location.pathname+'#'+q.toString();
}
function openSharedLink(){
 if(!location.hash.includes('v='))return false;
 const q=new URLSearchParams(location.hash.slice(1)),num=s=>(s||'').split(',').map(Number);
 const[la,lo,z,pt,br]=num(q.get('v'));if(![la,lo,z].every(isFinite)||Math.abs(la)>90||Math.abs(lo)>180)return false;
 const[pla,plo]=num(q.get('p'));
 if(isFinite(pla)&&isFinite(plo)&&Math.abs(pla)<=90&&Math.abs(plo)<=180&&q.get('p')){
  const name=(q.get('n')||'Shared pin').replace(/[\u0000-\u001f]/g,'').slice(0,60),mood=MOODS.list[q.get('m')]?q.get('m'):null,t=parseFloat(q.get('t'));
  const p={id:'shared:'+pla+','+plo,name,q:'Shared location',lat:pla,lon:plo,shared:true,mood,temp:isFinite(t)?t:null,a:{region:(q.get('s')||'').slice(0,40)}};
  extra=[p];sel=p;
  show(true);msg(`Shared view of ${name}. It isn't added to your list.`,0);setTimeout(()=>show(false),7000);
 }
 map.jumpTo({center:[lo,la],zoom:Math.min(Math.max(z,1),20),pitch:isFinite(pt)?pt:0,bearing:isFinite(br)?br:0});
 updatePins();return true;
}
async function shareView(){
 closeMenu();const url=viewLink(),title=sel?`${sel.name} on Contact Sonar`:'Contact Sonar map view';
 try{if(navigator.share){await navigator.share({title,url});return}}catch(e){if(e&&e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);toast('Link copied')}catch(e){prompt('Copy this link:',url)}
}

// ---------- vCard export (iPhone Contacts, Android, Outlook and Google all import .vcf) ----------
const vesc=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\;');
function vcards(list){
 const by=new Map();for(const p of list){const k=p.name.toLowerCase();if(!by.has(k))by.set(k,[]);by.get(k).push(p)}
 const out=[];
 for(const ps of by.values()){
  const p0=ps[0],parts=p0.name.trim().split(/\s+/),last=parts.length>1?parts.pop():'',first=parts.join(' ');
  const L=['BEGIN:VCARD','VERSION:3.0',`N:${vesc(last)};${vesc(first)};;;`,`FN:${vesc(p0.name)}`];
  ps.forEach((p,i)=>{const a=p.a||{},type=/work/.test(p.tag)?'WORK':/home/.test(p.tag)||!p.tag?'HOME':'OTHER';
   if(a.street||a.city||a.zip)L.push(`ADR;TYPE=${type}:;;${vesc(a.street)};${vesc(a.city)};${vesc(a.region)};${vesc(a.zip)};${vesc(a.country)}`);
   if(p.lat!=null){if(i===0)L.push(`GEO:${p.lat.toFixed(6)};${p.lon.toFixed(6)}`);
    L.push(`item${i+1}.URL:https://maps.apple.com/?ll=${p.lat.toFixed(6)},${p.lon.toFixed(6)}&q=${encodeURIComponent(p.name)}`,`item${i+1}.X-ABLabel:${ps.length>1?'Map ('+(p.tag||'home')+')':'Map'}`)}});
  const md=MOODS.list[moodOf(p0)],t=tempOf(p0),bits=[md&&'Mood: '+md.label,t!=null&&'Avg temp: '+Math.round(t)+'°F',ps.some(p=>p.manual)&&'Location placed by hand'].filter(Boolean);
  L.push(`NOTE:${vesc('From Contact Sonar'+(bits.length?' · '+bits.join(' · '):''))}`,'END:VCARD');
  out.push(L.join('\r\n'));
 }
 return out.join('\r\n')+'\r\n';
}
function download(name,text,type){
 const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),10000);
}
const fileName=s=>s.replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-')||'contact';
function exportOne(){closeMenu();if(!sel||sel.shared&&!sel.lat)return;
 download(fileName(sel.name)+'.vcf',vcards(sel.shared?[sel]:pins.filter(p=>p.name===sel.name&&p.lat!=null&&!disabled.has(p.id))),'text/vcard;charset=utf-8');toast('Saved '+sel.name+'.vcf')}
function exportAll(){closeMenu();const L=shown();if(!L.length){toast('No contacts on the map to export');return}
 download('contact-sonar-'+new Date().toISOString().slice(0,10)+'.vcf',vcards(L),'text/vcard;charset=utf-8');toast(`Saved ${new Set(L.map(p=>p.name.toLowerCase())).size} contacts`)}

// ---------- hamburger menu ----------
function openMenu(){
 const n=new Set(shown().map(p=>p.name.toLowerCase())).size;
 $('mShareT').textContent=sel?`Share ${sel.name}'s view`:'Share this map view';
 $('mOne').hidden=!sel;if(sel)$('mOneT').textContent=`Export ${sel.name} (.vcf)`;
 $('mAllT').textContent=`Export ${n} contact${n===1?'':'s'} on the map (.vcf)`;$('mAll').disabled=!n;
 $('menu').hidden=false;$('menuBtn').setAttribute('aria-expanded','true');
 $('sheet').classList.remove('open');$('ppl').setAttribute('aria-expanded','false');
}
function closeMenu(){$('menu').hidden=true;$('menuBtn').setAttribute('aria-expanded','false')}
$('menuBtn').onclick=e=>{e.stopPropagation();$('menu').hidden?openMenu():closeMenu()};
$('mShare').onclick=shareView;$('mOne').onclick=exportOne;$('mAll').onclick=exportAll;
document.addEventListener('click',e=>{if(!$('menu').hidden&&!$('menu').contains(e.target)&&e.target!==$('menuBtn'))closeMenu()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
let toastT=0;function toast(t,ms=2600){const el=$('toast');el.textContent=t;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>el.hidden=true,ms)}

// ---------- wiring ----------
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 const found=parseVCF(await f.text());e.target.value='';
 if(!found.length){show(true);msg('No addresses found in that file. Make sure it is a vCard (.vcf) export.',0);setTimeout(()=>show(false),6000);return}
 if(demo){exitDemo();toast('Demo mode off. Loading your contacts…')}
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
$('placeCancel').onclick=stopPlacing;
let armed=false;
$('forget').onclick=()=>{
 if(!armed){armed=true;$('forget').textContent='Tap again to erase';setTimeout(()=>{armed=false;$('forget').textContent='Forget data'},3000);return}
 demo=false;pins=[];geo={};temps={};moods={};hidden.clear();disabled.clear();notice='';['pins','geo','hidden','temps','moods','disabled'].forEach(store.del);dropPlates();
 armed=false;$('forget').textContent='Forget data';enterDemo();updatePins();renderList();overview();
};
const hitAt=pt=>map.queryRenderedFeatures([[pt.x-4,pt.y-4],[pt.x+4,pt.y+4]],{layers:['pin-hit']})[0];
map.on('click',e=>{
 if(placing){placeTap(e.lngLat);return}
 if(moodOn()){const g=map.project([sel.lon,sel.lat]);
  if(Math.hypot(e.point.x-g.x,e.point.y-g.y)<170||map.queryRenderedFeatures(e.point,{layers:['sonar-disk']}).length){showFact(sel);return}}
 const hit=hitAt(e.point);
 if(hit){const p=pins.concat(extra).find(x=>x.id===hit.properties.id);if(p)tap(p);return}
 $('sheet').classList.remove('open');$('ppl').setAttribute('aria-expanded','false');
});
map.on('mousemove',e=>{map.getCanvas().style.cursor=placing?'crosshair':hitAt(e.point)||moodOn()&&Math.hypot(e.point.x-map.project([sel.lon,sel.lat]).x,e.point.y-map.project([sel.lon,sel.lat]).y)<170?'pointer':''});
// Line-art house as a signed distance field (alpha 192 = the stroke edge), so MapLibre can tint and halo it per pin.
function homeSDF(){
 const S=64,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
 x.translate(S/2-12*2.1,S/2-12*2.1-1);x.scale(2.1,2.1);x.lineCap='round';x.lineJoin='round';x.lineWidth=2.1;x.strokeStyle='#fff';
 x.stroke(new Path2D('M3.5 11.4 12 4.2l8.5 7.2M6.2 9.6V19.8h4.3v-5.2h3v5.2h4.3V9.6'));
 const a=x.getImageData(0,0,S,S).data,inside=new Uint8Array(S*S);for(let i=0;i<S*S;i++)inside[i]=a[i*4+3]>127;
 const out=new ImageData(S,S),R=8;
 for(let y=0;y<S;y++)for(let X=0;X<S;X++){const me=inside[y*S+X];let d=R;
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const yy=y+j,xx=X+i;if(yy<0||xx<0||yy>=S||xx>=S)continue;if(inside[yy*S+xx]!==me){const dd=Math.hypot(i,j);if(dd<d)d=dd}}
  const v=me?192+d*(63/R):192-d*(192/R),o=(y*S+X)*4;out.data[o]=out.data[o+1]=out.data[o+2]=255;out.data[o+3]=Math.max(0,Math.min(255,Math.round(v)))}
 return out}
map.on('load',()=>{for(const k of Object.keys(MOODS.STYLE))map.addImage('mood-'+k,MOODS.tile(k,0),{pixelRatio:2});map.addImage('home',homeSDF(),{sdf:true,pixelRatio:2});ready=true;const linked=openSharedLink();updatePins();renderList();requestAnimationFrame(frame);locateAll();loadTemps();
 if(!linked&&shown().length)overview()});
$('demoBtn').onclick=e=>{e.stopPropagation();demoTip($('demoTip').hidden)};
$('demoLoad').onclick=()=>{demoTip(false);$('file').click()};
document.addEventListener('click',e=>{if(demo&&!$('demo').contains(e.target))demoTip(false)});
if(!pins.length&&!notice&&!/[#&]p=/.test(location.hash))enterDemo();
renderList();
// panels sit just under the header, whose height depends on screen width and the logo
const setTb=()=>document.documentElement.style.setProperty('--tb',$('top').offsetHeight+'px');
setTb();addEventListener('resize',setTb);$('top').querySelector('img').addEventListener('load',setTb);
if(notice){show(true);msg(notice,0);setTimeout(()=>show(false),9000)}
}
