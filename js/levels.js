/* Doodle Cliff Dive — levels.js
 * Cliff heights, spin cards, pass scores and cliff shapes.
 */
/* ---------- levels ---------- */
function heightOf(l){const L=[20,26,33,41,50,60,72,85,100];return l<L.length?L[l]:100+(l-8)*15;}
/* The most spins a player could manage from a given height: simulate holding
 * space from take-off until just before the water, using the game's own physics. */
const _maxSpinMemo={};
function maxSpinsFor(h){
  if(_maxSpinMemo[h])return _maxSpinMemo[h];
  const y0=h+0.98*FS,tf=(KICK_Y+Math.sqrt(KICK_Y*KICK_Y+2*GRAV*y0))/GRAV,tr=tf-0.45,dt=1/240;
  let t=0,w=0,rot=0,hold=0;
  while(t<tf){
    if(t<tr){hold+=dt;const ramp=Math.min(SPIN_MAX,SPIN_START+SPIN_ACCEL*hold);w+=(ramp-w)*Math.min(1,dt*8);}
    else w+=(OPEN_W-w)*(1-Math.exp(-SPIN_COAST*dt));
    rot+=w*dt;t+=dt;
  }
  return _maxSpinMemo[h]=rot;
}
/* Cards never ask for more than CARD_SPIN_SHARE of what is possible from that height. */
function spinCap(l){return Math.max(0.5,Math.floor(maxSpinsFor(heightOf(l))*CARD_SPIN_SHARE*2)/2);}
function spinPool(l){
  const cap=spinCap(l),want=Math.min(cap,0.5*(1+Math.floor(l*0.8)));
  return [want-0.5,want].filter(v=>v>=0.5&&v<=cap);
}
function needOf(l){return Math.min(34,20+l*2);}
function makeCard(l){const p=spinPool(l);let s=p[Math.floor(Math.random()*p.length)];
  if(l>=2&&p[0]>0.5&&Math.random()<0.3){const k=Math.round(p[0]*2)-1;s=0.5*(1+Math.floor(Math.random()*k));}
  return{spins:s,entry:(s%1===0)?'feet':'head',dir:Math.random()<0.5?1:-1};}
function makeCliff(Hm,seed){
  const r=srand(seed*977+13);const face=[[0.3,Hm],[0.15,Hm-0.5]];let y=Hm-1.5;
  while(y>0.5){face.push([-0.4-r()*1.6,y]);y-=2+r()*3;}
  face.push([-1-r(),0]);face.push([-1.3,-8]);
  const rocks=[];for(let i=0;i<Hm/4;i++)rocks.push([-3.5-r()*16,r()*Hm,0.25+r()*0.5]);
  const tufts=[];for(let x=-0.6;x>-40;x-=1.4+r()*2)tufts.push(x);
  return{face,rocks,tufts};
}
