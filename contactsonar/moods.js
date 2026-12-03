// Contact Sonar moods: icons, 1-second looping 3D animations (MapLibre fill-extrusions) and "probably right now" facts.
// Everyone is assumed to be 40–60 years old.
window.MOODS=(()=>{
const svg=b=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
const M={
 party:{label:'Party',color:'#ff4fd8',icon:svg('<path d="M4 20l3.6-10.4 6.8 6.8z"/><path d="M8.5 13.5l2 2M14 4.5l.7 1.6M19.5 5l-1.7.8M20 10.5h-1.8M12.2 8.6c.6-2.2 2.5-3.6 4.8-3.4M15.4 12.2c1.6-1 3.6-.9 5 .3"/><circle cx="17.5" cy="2.8" r=".6" fill="currentColor"/><circle cx="21" cy="7.8" r=".6" fill="currentColor"/>')},
 shy:{label:'Shy',color:'#ff9ccf',icon:svg('<circle cx="12" cy="12" r="9"/><path d="M8 10.6c.6.7 1.4.7 2 0M14 10.6c.6.7 1.4.7 2 0M10 16.2c1.2.6 2.8.6 4 0"/><circle cx="7.4" cy="14" r="1.3" fill="currentColor" stroke="none" opacity=".55"/><circle cx="16.6" cy="14" r="1.3" fill="currentColor" stroke="none" opacity=".55"/>')},
 drinking:{label:'Drinking',color:'#ffb52e',icon:svg('<path d="M5.5 9h9.5v10.5a1.5 1.5 0 0 1-1.5 1.5H7a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M15 11.5h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2"/><path d="M5.5 9a2.2 2.2 0 0 1 1.8-3.4 3 3 0 0 1 5.4-.6A2.3 2.3 0 0 1 15 9"/><path d="M9 13v4.5M11.8 13v4.5"/>')},
 nerd:{label:'Nerd',color:'#3dff9a',icon:svg('<circle cx="6.8" cy="13.5" r="3.6"/><circle cx="17.2" cy="13.5" r="3.6"/><path d="M10.4 13.2c1-.8 2.2-.8 3.2 0M3.2 12.6 1.8 9.4M20.8 12.6l1.4-3.2"/>')},
 family:{label:'Family',color:'#ffa04a',icon:svg('<circle cx="6" cy="6.5" r="2.2"/><circle cx="18" cy="6.5" r="2.2"/><circle cx="12" cy="10.2" r="1.8"/><path d="M2.8 20v-4.2a3.2 3.2 0 0 1 6.4 0V20M14.8 20v-4.2a3.2 3.2 0 0 1 6.4 0V20M9.6 20v-2.6a2.4 2.4 0 0 1 4.8 0V20"/>')}
};
const ADD=svg('<circle cx="11" cy="12" r="8"/><path d="M8.2 10.2h.01M13.8 10.2h.01M8.2 14.4c1.6 1.3 4 1.3 5.6 0"/><path d="M20 2.5v5M17.5 5h5"/>');

// ---- geometry: metres around a point -> lng/lat polygons ----
const TAU=Math.PI*2,K=2.2;
function frame(p){const ky=111320,kx=111320*Math.cos(p.lat*Math.PI/180);return(dx,dy)=>[p.lon+dx/kx,p.lat+dy/ky]}
const ngon=(o,cx,cy,r,n,rot=0)=>{const c=[];for(let i=0;i<=n;i++){const a=rot+TAU*i/n;c.push(o(cx+r*Math.cos(a),cy+r*Math.sin(a)))}return[c]};
const ring=(o,cx,cy,r,w,n=40)=>{const a=ngon(o,cx,cy,r,n)[0],b=ngon(o,cx,cy,Math.max(r-w,.01),n)[0].reverse();return[a,b]};
const rect=(o,cx,cy,w,h,rot=0)=>{const c=Math.cos(rot),s=Math.sin(rot),pts=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2],[-w/2,-h/2]];return[pts.map(([x,y])=>o(cx+x*c-y*s,cy+x*s+y*c))]};
const heart=(o,cx,cy,s)=>{const c=[];for(let i=0;i<=40;i++){const t=TAU*i/40;c.push(o(cx+s*16*Math.sin(t)**3,cy+s*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))))}return[c]};
const F=(g,b,h,c)=>({type:'Feature',properties:{b,h,c},geometry:{type:'Polygon',coordinates:g}});
const wave=x=>.5-.5*Math.cos(TAU*x); // 0→1→0 over one cycle

// Every animation is a pure function of ph (0→1 each second), so the loop is seamless.
const ANIM={
 party(o,ph){const f=[],pal=['#ff3df0','#ffe14a','#22e6ff','#7dff4a','#ff8a2a','#a46bff'];
  for(let i=0;i<20;i++){const q=(ph+i/20)%1,a=i*2.39996,r=K*(2+12*q),z=K*24*4*q*(1-q);
   f.push(F(rect(o,r*Math.cos(a),r*Math.sin(a),.9*K,.9*K,q*7+i),z,z+.7*K,pal[i%6]))}
  for(let i=0;i<5;i++){const a=i*TAU/5+.3,x=9*K*Math.cos(a),y=9*K*Math.sin(a),b=K*(14+1.6*Math.sin(TAU*(ph+i/5)));
   f.push(F(ngon(o,x,y,1.7*K,10),b,b+3.4*K,pal[i]),F(ngon(o,x,y,.13*K,4),0,b,'#ffffff'))}
  return f},
 shy(o,ph){const f=[],pk='#ff9ccf';
  f.push(F(ngon(o,0,0,2.6*K,12),0,K*(.6+3.6*wave(ph)),pk));
  for(let i=0;i<10;i++){const a=i*TAU/10,h=K*(.25+3*Math.max(0,Math.sin(TAU*(ph-i/10))));
   f.push(F(rect(o,6*K*Math.cos(a),6*K*Math.sin(a),1.2*K,1.2*K,a),0,h,'#ffc2e0'))}
  f.push(F(ring(o,0,0,K*(3+7*ph),.35*K),0,.25*K,pk));
  return f},
 drinking(o,ph){const f=[],clink=Math.sin(Math.PI*ph)**2;
  for(let i=0;i<3;i++){const a=i*TAU/3+Math.PI/2,R=K*(7-2.4*clink),x=R*Math.cos(a),y=R*Math.sin(a),lvl=K*(4+.6*Math.sin(TAU*ph+i));
   f.push(F(ngon(o,x,y,1.6*K,16),0,lvl,'#ffb52e'),F(ngon(o,x,y,1.65*K,16),lvl,lvl+.9*K,'#fff4d6'));
   const hx=x+2.1*K*Math.cos(a+Math.PI/2),hy=y+2.1*K*Math.sin(a+Math.PI/2);
   f.push(F(rect(o,hx,hy,.6*K,1.5*K,a),1.2*K,3.6*K,'#ffd27a'));
   for(let j=0;j<3;j++){const q=(ph+j/3)%1,b=lvl+.9*K+2.6*K*q;f.push(F(rect(o,x+(j-1)*.6*K,y,.35*K,.35*K),b,b+.35*K,'#fff3b0'))}}
  return f},
 nerd(o,ph){const f=[],cols=['#3dff9a','#22e6ff','#ffe14a'];
  f.push(F(ngon(o,0,0,1.3*K,8,ph*TAU/8),9*K,K*(11+.5*Math.sin(TAU*ph)),'#a46bff'));
  for(let k=0;k<3;k++){const z=K*(6+k*3),ro=K*(4.5+k*1.6),dir=k%2?1:-1;
   f.push(F(ring(o,0,0,ro,.12*K,48),z+.3*K,z+.38*K,cols[k]));
   for(let j=0;j<2;j++){const a=dir*TAU*ph+j*Math.PI+k;f.push(F(rect(o,ro*Math.cos(a),ro*Math.sin(a),.9*K,.9*K,a),z,z+.9*K,cols[k]))}}
  for(let i=0;i<8;i++){const q=(ph+i/8)%1,a=i*TAU/8+.2,b=K*18*(1-q);f.push(F(rect(o,11*K*Math.cos(a),11*K*Math.sin(a),.3*K,.3*K),b,b+(i%2?1.4:.5)*K,'#3dff9a'))}
  return f},
 family(o,ph){const f=[],hx=-8*K,hy=4*K;
  f.push(F(rect(o,hx,hy,5*K,5*K),0,4*K,'#ffb35c'));
  for(let l=0;l<4;l++){const s=5.6*K*(1-l*.24);f.push(F(rect(o,hx,hy,s,s),4*K+l*.7*K,4*K+(l+1)*.7*K,'#ff6b4a'))}
  f.push(F(rect(o,hx+2.55*K,hy,.2*K,1.4*K),0,2.4*K,'#5a2a14'));
  const hs=K*.11*(1+.18*wave(ph));f.push(F(heart(o,hx,hy,hs),9*K,9.6*K,'#ff3d6e'));
  const ppl=[[3.2,'#22b8ff'],[3,'#ff5fa2'],[1.9,'#7dff4a'],[1.5,'#ffe14a']];
  ppl.forEach(([ht,c],i)=>{const a=-.5+i*.45,x=6*K*Math.cos(a),y=6*K*Math.sin(a),j=K*1.3*Math.max(0,Math.sin(TAU*(ph+i*.25)));
   f.push(F(ngon(o,x,y,.55*K,8),j,j+ht*K,c),F(ngon(o,x,y,.5*K,8),j+ht*K+.1*K,j+(ht+.9)*K,'#ffd9b3'))});
  return f}
};
const features=(p,mood,t)=>ANIM[mood]?ANIM[mood](frame(p),(t%1000)/1000):[];

// "Probably right now…" + a true fun fact, for someone aged 40–60.
const FACTS={
 party:[["is probably at a 50th birthday where the playlist is wall-to-wall '90s and someone just yelled “this was my JAM.”","“Macarena” spent 14 weeks at No. 1 on the Billboard Hot 100 in 1996."],
  ["is likely leading an '80s dance-off and insisting the knee pop was part of the choreography.","Michael Jackson's “Thriller” (1982) is widely cited as the best-selling album of all time."],
  ["is probably the one who brought a confetti cannon to a backyard barbecue “just in case.”","Confetti is named after Italian “confetti,” sugar-coated almonds once tossed at carnivals."],
  ["is likely at a reunion, swearing they haven't changed a bit since graduation.","The first Polaroid instant camera went on sale in 1948, so reunion photos could be passed around on the spot."],
  ["is probably belting out karaoke and dedicating it to “everyone who remembers cassette tapes.”","Philips introduced the compact cassette in 1963."]],
 shy:[["is probably hiding in the host's kitchen, deep in conversation with the dog.","Studies show dogs can tell the difference between happy and angry human faces."],
  ["is likely sitting in the car for “just five more minutes” before walking into the party.","Leaving a party without saying goodbye has a name: the “Irish exit” (or “French leave”)."],
  ["is probably texting instead of calling, and drafting the text three times first.","The first text message, “Merry Christmas,” was sent on December 3, 1992."],
  ["is likely at a bookstore, perfectly happy not to be asked “can I help you find anything?”","Susan Cain's book “Quiet” estimates that a third to half of people are introverts."],
  ["is probably RSVP'd “maybe” and secretly hoping it gets rained out.","The term “RSVP” comes from the French “répondez s'il vous plaît,” please respond."]],
 drinking:[["is probably at a bourbon tasting, nodding knowingly at “notes of leather and tobacco.”","By US law, bourbon must be aged in new, charred oak containers."],
  ["is likely at a brewery explaining that they liked IPAs before they were cool.","IPA stands for India Pale Ale, a hoppy style linked to beer shipped to India in the 1800s."],
  ["is probably swirling a glass of wine and describing the vineyard they visited in 2014.","A standard 750 ml bottle of wine holds about five glasses."],
  ["is likely debating salt or no salt on a margarita, and taking it very seriously.","National Margarita Day in the US is February 22."],
  ["is probably popping champagne for no reason at all, which is the best reason.","A champagne bottle holds roughly three times the pressure of a car tire."]],
 nerd:[["is probably explaining why the 1977 Star Wars is the definitive version.","The original Star Wars opened in just 32 US theaters in May 1977."],
  ["is likely building a LEGO set “for the kids.” The kids are 23.","LEGO makes so many tiny wheels that it's often called the world's largest tire maker by count."],
  ["is probably texting the group chat that they solved today's Wordle in three.","Wordle was created by Josh Wardle for his partner and bought by The New York Times in 2022."],
  ["is likely updating a color-coded spreadsheet of their home projects.","VisiCalc, the first spreadsheet program for personal computers, launched in 1979 on the Apple II."],
  ["is probably rolling dice in a D&D campaign they started in 1987.","Dungeons & Dragons was first published in 1974."]],
 family:[["is probably hosting Sunday dinner and acting like the six-hour lasagna was no big deal.","Lasagna is one of the oldest pasta dishes; versions appear in medieval Italian cookbooks."],
  ["is likely in a family group chat that is now 90% memes from their kids.","The word “meme” was coined by Richard Dawkins in his 1976 book “The Selfish Gene.”"],
  ["is probably carrying a mini-fridge up four flights of stairs on college move-in day.","Harvard, founded in 1636, is the oldest college in the United States."],
  ["is likely at the grill, guarding the tongs like a family heirloom.","July is National Grilling Month in the US."],
  ["is probably teaching a teenager to parallel park, calmly. Very calmly.","Chicago began requiring licenses for car drivers back in 1899."]]
};
const pick=(mood,skip)=>{const L=FACTS[mood];let i;do i=Math.floor(Math.random()*L.length);while(L.length>1&&i===skip);return i};
return{list:M,ADD,features,FACTS,pick};
})();
