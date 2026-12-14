/* Doodle Cliff Dive — timeofday.js
 * The sky changes every DIVES_PER_PHASE dives in a run:
 * daytime → afternoon → evening → morning → daytime …
 * The whole scene is coloured with a "multiply" tint (ink stays dark, paper
 * takes the light's colour); the sun moves and fades, and a moon and stars
 * come out in the evening. The change blends smoothly over a few seconds.
 */
const DIVES_PER_PHASE=10;
const PHASES=[
  {name:'daytime',  hello:'midday sun',     tint:[255,255,255],sunX:0.62,sunY:78, sun:[255,226,122],ray:[224,161,0],  sunA:1,moonA:0,stars:0},
  {name:'afternoon',hello:'good afternoon', tint:[255,232,200],sunX:0.74,sunY:150,sun:[255,190,95], ray:[224,112,0],  sunA:1,moonA:0,stars:0},
  {name:'evening',  hello:'evening falls',  tint:[150,142,212],sunX:0.85,sunY:260,sun:[255,140,90], ray:[200,80,60],  sunA:0,moonA:1,stars:1},
  {name:'morning',  hello:'good morning',   tint:[255,228,232],sunX:0.45,sunY:190,sun:[255,214,170],ray:[236,130,120],sunA:1,moonA:0,stars:0.25},
];
G.todP=0;   // smooth phase position: 0 = daytime, 1 = afternoon, … (keeps counting up)

function todTarget(){return Math.floor(G.run.dives/DIVES_PER_PHASE);}
function updateTimeOfDay(dt){G.todP+=(todTarget()-G.todP)*Math.min(1,dt*0.9);if(Math.abs(todTarget()-G.todP)<0.001)G.todP=todTarget();}
function lerp(a,b,f){return a+(b-a)*f;}
function lerpArr(a,b,f){return a.map((v,i)=>lerp(v,b[i],f));}
function rgb(c,a=1){return `rgba(${c.map(Math.round).join(',')},${a})`;}
/* Current blended look between the two neighbouring phases. */
function sky(){
  const i=Math.floor(G.todP),f=G.todP-i,A=PHASES[((i%4)+4)%4],B=PHASES[(((i+1)%4)+4)%4],o={};
  for(const k of ['tint','sun','ray'])o[k]=lerpArr(A[k],B[k],f);
  for(const k of ['sunX','sunY','sunA','moonA','stars'])o[k]=lerp(A[k],B[k],f);
  return o;
}
/* Called when a dive is judged: announce a new time of day. */
function todAnnounce(){
  if(G.run.dives>0&&G.run.dives%DIVES_PER_PHASE===0){
    const p=PHASES[todTarget()%4];
    ACH.toasts.push({icon:p.name==='evening'?'moon':'sun',head:'time of day',title:p.hello,desc:`it's ${p.name} now`,t:0});
  }
}
function drawSun(){
  const k=sky(),s=Math.min(1,W/640);if(k.sunA<0.02)return;
  const x=W*k.sunX,y=k.sunY*s;
  ctx.globalAlpha=k.sunA;ink(rgb(k.ray),2.5);
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2;wline([[x+Math.cos(a)*36*s,y+Math.sin(a)*36*s],[x+Math.cos(a)*50*s,y+Math.sin(a)*50*s]],0.8,300+i);}
  wcircle(x,y,26*s,1.5,310,rgb(k.sun));ctx.globalAlpha=1;
}
/* Tint over the world (not over cards/HUD), then moon and stars on top. */
const STARS=[];{const r=srand(7);for(let i=0;i<70;i++)STARS.push([r(),r()*0.75,0.6+r()*1.2]);}
function drawLighting(){
  const k=sky();
  if(k.tint.some(v=>v<254.5)){ctx.save();ctx.globalCompositeOperation='multiply';ctx.fillStyle=rgb(k.tint);ctx.fillRect(0,0,W,H);ctx.restore();}
  const left=sx(1.5),waterY=sy(0);
  if(k.stars>0.02){
    ctx.fillStyle=rgb([255,250,220],k.stars*0.95);ink(rgb([255,250,220],k.stars*0.9),1.4);
    const dots=new Path2D(),crosses=new Path2D();
    for(let i=0;i<STARS.length;i++){const [fx,fy,r]=STARS[i],x=left+fx*(W-left),y=fy*Math.min(H,waterY-20);if(y<4||x<left)continue;
      if(i%5===0){crosses.moveTo(x-r*3,y);crosses.lineTo(x+r*3,y);crosses.moveTo(x,y-r*3);crosses.lineTo(x,y+r*3);}
      else{dots.moveTo(x+r,y);dots.arc(x,y,r,0,7);}}
    ctx.fill(dots);ctx.stroke(crosses);
  }
  if(k.moonA>0.02){
    const s=Math.min(1,W/640),x=W*0.7,y=90*s;
    ctx.globalAlpha=k.moonA;ink('#c9b86a',2.4);wcircle(x,y,28*s,1.2,1400,'#fff4c2');
    ctx.fillStyle='rgba(150,142,212,0.55)';ctx.beginPath();ctx.arc(x+12*s,y-6*s,23*s,0,7);ctx.fill();   // crescent shadow
    ctx.fillStyle='#d8c98a';dot(x-12*s,y+8*s,3*s);dot(x-4*s,y-12*s,2*s);
    ctx.globalAlpha=1;
  }
}
