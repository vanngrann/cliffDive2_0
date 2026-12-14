/* Doodle Cliff Dive — doodle.js
 * Hand-drawn drawing helpers: wobbly lines, circles, text, cards.
 */
/* ---------- doodle helpers ---------- */
function rnd(a){const x=Math.sin(a*127.1+boil*311.7+0.5)*43758.5453;return (x-Math.floor(x))*2-1;}
function srand(seed){let s=(seed>>>0)||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function ink(c,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';}
function path(pts,amp,id,close,append){
  let k=id*17.3+1;if(close)pts=pts.concat([pts[0]]);
  if(!append)ctx.beginPath();let first=true;
  for(let i=0;i<pts.length-1;i++){
    const x1=pts[i][0],y1=pts[i][1],x2=pts[i+1][0],y2=pts[i+1][1];
    const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,n=Math.max(1,Math.ceil(L/16)),nx=-dy/L,ny=dx/L;
    for(let j=(i===0?0:1);j<=n;j++){
      const f=j/n,o=rnd(k++)*amp,px=x1+dx*f+nx*o,py=y1+dy*f+ny*o;
      if(first){ctx.moveTo(px,py);first=false}else ctx.lineTo(px,py);
    }
  }
}
function wline(pts,amp=1.2,id=0){path(pts,amp,id,false);ctx.stroke();}
function circlePath(cx,cy,r,amp,id){
  let k=id*9.1+3;const a0=rnd(k++)*Math.PI,st=Math.max(12,Math.ceil(r*0.9));
  ctx.beginPath();
  for(let i=0;i<=st;i++){const a=a0+i/st*Math.PI*2*1.06,rr=r+rnd(k++)*amp*0.6,x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
}
function wcircle(cx,cy,r,amp=1,id=0,fill=null){circlePath(cx,cy,r,amp,id);if(fill){ctx.fillStyle=fill;ctx.fill();}ctx.stroke();}
function rectPts(x,y,w,h){return[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];}
function txt(s,x,y,size,font,color,align='center',rot=0){ctx.save();ctx.translate(x,y);ctx.rotate(rot+rnd(s.length*3.1+size)*0.012);ctx.font=size+'px '+font;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,0,0);ctx.restore();}
function dot(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();}
function easeBack(x){const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);}
function paperCard(w,h,fill='#fffef8'){
  ctx.fillStyle='rgba(0,0,0,0.09)';path(rectPts(-w/2+7,-h/2+9,w,h),2,77,true);ctx.fill();
  ink(INK,2.6);path(rectPts(-w/2,-h/2,w,h),2,78,true);ctx.fillStyle=fill;ctx.fill();ctx.stroke();
}
function tape(x,y,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillStyle='rgba(240,215,110,0.6)';ctx.fillRect(-38,-12,76,24);ctx.restore();}
function fmt(n){return n%1?n.toFixed(1):String(n);}
function spinStr(s){const f=Math.floor(s);return (f?f:'')+(s%1?'½':'');}
function mark(x,y,ok){
  if(ok===1){ink(GREEN,3);wline([[x-8,y],[x-2,y+7],[x+9,y-9]],0.8,y);}
  else if(ok===0){ink(RED,3);wline([[x-7,y-7],[x+7,y+7]],0.8,y);wline([[x+7,y-7],[x-7,y+7]],0.8,y+1);}
  else{ink('#d97706',3);wline([[x-8,y+2],[x-3,y-3],[x+3,y+3],[x+8,y-2]],0.6,y);}
}
