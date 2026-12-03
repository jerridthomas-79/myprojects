// Contact Sonar moods: icons, animated sonar-disk materials and "probably right now" facts.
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

// ---- mood "materials" for the sonar disks ----
// Each mood restyles the sonar pulse that ripples out from the pin at street-view zoom: a 1-second loop of
// disks filled with an animated texture, plus a styled ring edge. draw() paints one seamless 64px tile
// (128 device px) for loop phase ph (0→1 each second), so the texture loops with the pulse.
const TAU=Math.PI*2,S=128,wave=x=>.5-.5*Math.cos(TAU*x);
const rnd=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)}; // fixed pseudo-random layout
const STYLE={
 party:{edge:'#ff4fd8',width:3,dash:[2,1.5],waves:3,dir:1,op:.95,band:.42,
  draw(c,ph){c.fillStyle='rgba(255,79,216,.34)';c.fillRect(0,0,S,S);const pal=['#ff3df0','#ffe14a','#22e6ff','#7dff4a','#ff8a2a','#a46bff'];
   for(let i=0;i<16;i++){const x=12+rnd(i,1)*(S-24),y=12+rnd(i,2)*(S-24);c.save();c.translate(x,y);c.rotate(rnd(i,3)*TAU+ph*TAU*(i%2?1:-1));
    c.globalAlpha=.45+.55*wave(ph+i/16);c.fillStyle=pal[i%6];c.fillRect(-7,-3.5,14,7);c.restore()}}},
 shy:{edge:'#ff9ccf',width:1.6,dash:null,waves:2,dir:-1,op:.6,band:.5,
  draw(c,ph){c.fillStyle='rgba(255,156,207,.26)';c.fillRect(0,0,S,S);
   for(let i=0;i<5;i++){const x=16+rnd(i,4)*(S-32),y=16+rnd(i,5)*(S-32),r=10+6*wave(ph+i/5),g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba(255,190,225,.9)');g.addColorStop(1,'rgba(255,170,215,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}}},
 drinking:{edge:'#fff4d6',width:3.5,dash:null,waves:2,dir:1,op:.9,band:.45,
  draw(c,ph){c.fillStyle='rgba(255,176,40,.62)';c.fillRect(0,0,S,S);c.strokeStyle='rgba(255,250,230,1)';c.lineWidth=2.5;
   for(let i=0;i<11;i++){const x=10+rnd(i,6)*(S-20),r=2.5+rnd(i,7)*4,y=((rnd(i,8)*S-ph*S)%S+S)%S;
    for(const yy of[y,y+S,y-S]){c.beginPath();c.arc(x,yy,r,0,TAU);c.stroke()}}}},
 nerd:{edge:'#3dff9a',width:2,dash:[.6,1.4],waves:3,dir:1,op:.9,band:.4,
  draw(c,ph){c.fillStyle='rgba(61,255,154,.16)';c.fillRect(0,0,S,S);c.strokeStyle='rgba(61,255,154,.4)';c.lineWidth=1;
   for(let k=0;k<=S;k+=32){c.beginPath();c.moveTo(k+.5,0);c.lineTo(k+.5,S);c.moveTo(0,k+.5);c.lineTo(S,k+.5);c.stroke()}
   c.font='bold 20px ui-monospace,Menlo,monospace';c.textAlign='center';c.textBaseline='middle';
   for(let col=0;col<4;col++)for(let row=0;row<4;row++){const y=((row*32+16+ph*S)%S),b=rnd(col,row+9)>.5?'1':'0';
    c.fillStyle=`rgba(120,255,180,${.6+.4*rnd(col,row+20)})`;c.fillText(b,col*32+16,y)}}},
 family:{edge:'#ffa04a',width:4,dash:null,waves:2,dir:1,op:.9,band:.45,
  draw(c,ph){c.fillStyle='rgba(255,160,74,.36)';c.fillRect(0,0,S,S);
   const heart=(x,y,s)=>{c.beginPath();for(let i=0;i<=40;i++){const t=TAU*i/40,hx=16*Math.sin(t)**3,hy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));i?c.lineTo(x+hx*s,y+hy*s):c.moveTo(x+hx*s,y+hy*s)}c.fill()};
   c.fillStyle='rgba(255,80,120,1)';const s=.62*(1+.18*wave(ph));heart(32,34,s);heart(96,98,s);
   c.fillStyle='rgba(255,225,170,.95)';const s2=.42*(1+.18*wave(ph+.5));heart(96,32,s2);heart(32,96,s2)}}
};
const canvases={};
// Paints the tile for a mood at phase ph; returns ImageData for map.addImage / map.updateImage.
function tile(mood,ph){let c=canvases[mood];if(!c){c=canvases[mood]=document.createElement('canvas');c.width=c.height=S}
 const x=c.getContext('2d',{willReadFrequently:true});x.clearRect(0,0,S,S);STYLE[mood].draw(x,ph);return x.getImageData(0,0,S,S)}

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
return{list:M,ADD,STYLE,tile,FACTS,pick};
})();
