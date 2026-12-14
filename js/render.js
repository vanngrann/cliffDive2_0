/* Doodle Cliff Dive — render.js
 * Drawing the scene, cards, judges and menus.
 */
/* ---------- rendering ---------- */
const sx=x=>W*0.3+(x-camX)*ppm,sy=y=>H-(y-camB)*ppm;
const clouds=[];{const r=srand(42);for(let y=10;y<220;y+=8+r()*8)clouds.push([3+r()*22,y,0.8+r()*0.7,r()<0.4]);}

function drawPaper(){
  ctx.fillStyle=PAPER;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='rgba(120,160,215,0.28)';ctx.lineWidth=1;
  const off=(((camB*ppm*0.5)%30)+30)%30;
  ctx.beginPath();for(let y=off;y<H;y+=30){ctx.moveTo(0,y);ctx.lineTo(W,y);}ctx.stroke();
  ctx.strokeStyle='rgba(230,120,120,0.45)';ctx.beginPath();ctx.moveTo(48,0);ctx.lineTo(48,H);ctx.stroke();
}
function drawSky(){
  const s=Math.min(1,W/640);
  // sun (always daytime)
  const sxp=W*0.62,syp=78*s;
  ink('#e0a100',2.5);
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2;wline([[sxp+Math.cos(a)*36*s,syp+Math.sin(a)*36*s],[sxp+Math.cos(a)*50*s,syp+Math.sin(a)*50*s]],0.8,300+i);}
  wcircle(sxp,syp,26*s,1.5,310,'#ffe27a');
  // clouds (parallax)
  for(let i=0;i<clouds.length;i++){
    const [cx,cy,sc,bird]=clouds[i];const X=sx(cx)+(i%2?-W*0.25:0),Y=H-(cy-camB*0.5)*ppm;
    if(Y<-80||Y>H+80)continue;
    if(bird){ink(INK,2);const b=8*sc;const f=3;wline([[X-b,Y-f],[X,Y+2],[X+b,Y-f]],0.6,320+i);wline([[X+18-b*0.7,Y-14-f],[X+18,Y-12],[X+18+b*0.7,Y-14-f]],0.6,330+i);continue;}
    const R=ppm*1.1*sc,blobs=[[-1.2,0.2,0.8],[-0.4,-0.35,1],[0.6,-0.15,0.9],[1.3,0.25,0.65],[0,0.35,0.8]];
    ctx.strokeStyle='rgba(90,100,120,0.6)';ctx.lineWidth=5;
    for(let j=0;j<blobs.length;j++){circlePath(X+blobs[j][0]*R,Y+blobs[j][1]*R,blobs[j][2]*R,1.2,340+i*7+j);ctx.stroke();}
    ctx.fillStyle=PAPER;for(let j=0;j<blobs.length;j++){circlePath(X+blobs[j][0]*R,Y+blobs[j][1]*R,blobs[j][2]*R,1.2,340+i*7+j);ctx.fill();}
  }
}
/* The cliff never changes during a dive, so it is drawn once into tall
 * off-screen tiles and then just copied to the screen each frame. */
const TILE=1024;var cliffTiles={};
function invalidateCliff(){cliffTiles={};}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(invalidateCliff);
function cliffTileWidth(){return Math.ceil(W*0.3+ppm*1.5);}
function renderCliffTile(k,tm){
  const tw=cliffTileWidth(),c=document.createElement('canvas');
  c.width=Math.ceil(tw*DPR);c.height=Math.ceil(TILE*DPR);
  const saved=[ctx,H,camB,camX,boil];
  ctx=c.getContext('2d');ctx.setTransform(DPR,0,0,DPR,0,0);H=TILE;camB=k*tm-8;camX=0;boil=0;
  try{drawCliffShape();}finally{[ctx,H,camB,camX,boil]=saved;}
  return c;
}
function drawCliff(){
  const tm=TILE/ppm,tw=cliffTileWidth();
  const k0=Math.max(0,Math.floor((camB+8)/tm)),k1=Math.floor((camB+H/ppm+8)/tm);
  for(let k=k0;k<=k1;k++){
    if(k*tm-8>G.H+4)break;                       // nothing above the cliff top
    const t=cliffTiles[k]||(cliffTiles[k]=renderCliffTile(k,tm));
    ctx.drawImage(t,Math.round(-camX*ppm),Math.round(sy(k*tm-8+tm)),tw,TILE);
  }
}
function drawCliffShape(){
  const c=G.cliff,Hm=G.H;
  const pts=[[-80,Hm],...c.face,[-80,-8]].map(p=>[sx(p[0]),sy(p[1])]);
  ctx.save();path(pts,1.5,50,true);ctx.fillStyle='rgba(176,138,92,0.22)';ctx.fill();ctx.clip();
  const y0=Math.max(-20,sy(Hm)),y1=Math.min(H+20,sy(-8)),dy=y1-y0,right=sx(0.5);
  if(dy>0){ // diagonal pencil hatching, anchored to the world so tiles line up
    ink('rgba(110,80,50,0.32)',1.3);const base=camB*ppm+H,xo=v=>0.6*(base-v);
    const kA=Math.floor((-20-xo(y0))/14),kB=Math.ceil((right+20-xo(y1))/14);
    ctx.beginPath();for(let k=kA;k<=kB;k++)path([[k*14+xo(y0),y0],[k*14+xo(y1),y1]],0.8,200+k,false,true);ctx.stroke();}
  ink('rgba(80,60,40,0.5)',1.8);
  for(let i=0;i<c.rocks.length;i++){const r=c.rocks[i],X=sx(r[0]),Y=sy(r[1]);if(Y<-30||Y>H+30)continue;wcircle(X,Y,r[2]*ppm,1,260+i,'rgba(251,247,234,0.6)');}
  // ruler
  const rx=sx(-3);ink('rgba(60,40,20,0.65)',1.8);wline([[rx,sy(Math.min(Hm,camB+H/ppm+2))],[rx,sy(Math.max(0,camB-2))]],0.6,280);
  for(let m=5;m<Hm;m+=5){const Y=sy(m);if(Y<-20||Y>H+20)continue;wline([[rx,Y],[rx-ppm*0.7,Y]],0.5,281+m);txt(m+'m',rx-ppm*0.9,Y,Math.max(12,ppm*0.5),HAND,'rgba(60,40,20,0.75)','right');}
  ctx.restore();
  ink('#3b2f25',2.8);path(pts,1.5,50,true);ctx.stroke();
  // grass
  ink('#4a9a3a',2);const ty=sy(Hm);
  if(ty>-20&&ty<H+20)for(let i=0;i<c.tufts.length;i++){const X=sx(c.tufts[i]);if(X<-10)break;wline([[X-5,ty-1],[X-3,ty-9],[X,ty-1],[X+3,ty-11],[X+5,ty-1]],0.6,290+i);}
  // sign
  const px=sx(-5.2);if(ty>-60&&ty<H+20){ink('#3b2f25',2.5);wline([[px,ty],[px,ty-1.8*ppm]],0.6,295);
    const bw=2.6*ppm,bh=0.95*ppm;path(rectPts(px-bw/2,ty-1.8*ppm-bh,bw,bh),1,296,true);ctx.fillStyle='#fff8e1';ctx.fill();ctx.stroke();
    txt(Hm+' m',px,ty-1.8*ppm-bh/2,Math.max(13,ppm*0.6),MARK,INK);}
}
function drawWater(){
  const y0=sy(0);if(y0>H+20)return;
  ctx.fillStyle='rgba(80,150,235,0.22)';ctx.fillRect(0,y0,W,H-y0+5);
  ink('rgba(47,111,214,0.45)',2);let row=0;ctx.beginPath();
  for(let y=y0+22;y<H+20;y+=24,row++){const sh=((now*15+row*23)%80);for(let x=(row%2)*40-80+sh;x<W+60;x+=80)path([[x,y],[x+10,y-4],[x+20,y],[x+30,y-4]],0.8,row*100+Math.round(x),false,true);}
  ctx.stroke();
  ink(BLUE,3);const pts=[];for(let x=-10;x<=W+20;x+=20)pts.push([x,y0+Math.sin(x*0.035+now*2.2)*3]);wline(pts,1,999);
}
function drawEffects(){
  ink(BLUE,2);
  for(let i=0;i<G.splash.length;i++){const p=G.splash[i];wcircle(sx(p.x),sy(p.y),Math.max(2,p.r*ppm),0.6,700+i,'rgba(170,205,250,0.9)');}
  for(let i=0;i<G.ripples.length;i++){const r=G.ripples[i],a=1-r.t/2.6;ctx.globalAlpha=a;
    for(let k=0;k<2;k++){const rx=(0.6+r.t*2.2*r.big+k*0.8)*ppm,ry=rx*0.18,cx=sx(r.x),cy=sy(0)+2;const pts=[];
      for(let j=0;j<=20;j++){const an=j/20*Math.PI*2;pts.push([cx+Math.cos(an)*rx,cy+Math.sin(an)*ry]);}ink(BLUE,2);wline(pts,0.8,760+k);}
    ctx.globalAlpha=1;}
}
function drawPops(){
  for(const p of G.pops){ctx.globalAlpha=Math.max(0,1-p.t/2.2);txt(p.text,sx(p.x)+30,sy(2.5+p.t*1.6),Math.max(26,ppm*1.2),MARK,p.color,'left',-0.08);ctx.globalAlpha=1;}
}
/* Splash shapes on the water: crown, column, dome, flat sheet, needle jet, bubbles. */
function h01(n){const x=Math.sin(n*12.9898)*43758.5453;return x-Math.floor(x);}
const SPLASH_FILL='rgba(170,205,250,0.85)';
function drawSplashFx(){
  for(const f of G.fx){
    const p=Math.min(1,f.t/f.dur),X=sx(f.x),Y0=sy(0)+1,u=ppm*f.size,rise=Math.sin(Math.PI*Math.min(1,p*1.15));
    ctx.globalAlpha=Math.max(0,1-Math.pow(p,2.2));ink(BLUE,2.4);
    if(f.look==='crown'){
      const w=(0.45+p*0.8)*u,h=rise*1.5*u,pts=[[X-w*1.15,Y0]];
      for(let i=0;i<=12;i++){const xx=X-w+2*w*i/12,tip=i%2===1;pts.push([xx,Y0-(tip?h*(0.65+0.35*h01(f.seed+i)):h*0.28)]);}
      pts.push([X+w*1.15,Y0]);path(pts,1,1600,true);ctx.fillStyle=SPLASH_FILL;ctx.fill();ctx.stroke();
      for(let i=1;i<=12;i+=2){const xx=X-w+2*w*i/12;wcircle(xx+(h01(f.seed+i*3)-0.5)*6,Y0-h*(0.95+0.5*h01(f.seed+i))-6,2.5+2*f.size,0.4,1610+i,SPLASH_FILL);}
    }else if(f.look==='column'||f.look==='dome'){
      if(f.look==='column'){
        const w=0.38*u*(1+p*0.4),h=rise*4.2*u,top=Y0-h;
        const pts=[[X-w*1.6,Y0],[X-w*0.9,Y0-h*0.35],[X-w*0.6,top+w*0.9]];
        for(let i=0;i<=8;i++){const a=Math.PI+i/8*Math.PI;pts.push([X+Math.cos(a)*w*0.95,top+w*0.5+Math.sin(a)*w*1.1]);}
        pts.push([X+w*0.6,top+w*0.9],[X+w*0.9,Y0-h*0.35],[X+w*1.6,Y0]);
        path(pts,1.2,1620,true);ctx.fillStyle=SPLASH_FILL;ctx.fill();ctx.stroke();
        for(let i=0;i<5;i++)wcircle(X+(h01(f.seed+i)-0.5)*w*3,top-8-h01(f.seed+i*7)*w*2*rise,3+2*f.size,0.4,1630+i,SPLASH_FILL);
      }else{
        const R=(0.7+p*0.9)*u,h=rise*1.9*u,pts=[];
        for(let i=0;i<=16;i++){const a=Math.PI+i/16*Math.PI;const sp=i%2?1:0.82;pts.push([X+Math.cos(a)*R*sp,Y0+Math.sin(a)*h*sp]);}
        path(pts,1.4,1640,true);ctx.fillStyle=SPLASH_FILL;ctx.fill();ctx.stroke();
        for(let i=0;i<8;i++){const a=Math.PI*(1.1+0.8*i/7);wcircle(X+Math.cos(a)*R*1.15,Y0+Math.sin(a)*h*1.2-6,3+1.5*f.size,0.4,1650+i,SPLASH_FILL);}
      }
    }else if(f.look==='sheet'){
      const L=(0.8+p*2.2)*u,hh=rise*0.8*u;
      for(const side of [-1,1]){
        const pts=[[X,Y0]];for(let i=1;i<=8;i++){const q=i/8;pts.push([X+side*L*q,Y0-Math.sin(q*Math.PI)*hh*(1+0.25*h01(f.seed+i+side))]);}
        path(pts,1,1660+side,true);ctx.fillStyle=SPLASH_FILL;ctx.fill();ctx.stroke();
        for(let i=0;i<3;i++){const sx0=X+side*L*(0.4+0.25*i),sy0=Y0-hh*0.9;wline([[sx0,sy0],[sx0+side*12*f.size,sy0-14*f.size*rise]],0.4,1670+i+side*5);}
      }
    }else if(f.look==='jet'){
      const w=0.16*u,h=rise*2.8*u;
      path([[X-w*1.5,Y0],[X-w*0.5,Y0-h*0.6],[X,Y0-h],[X+w*0.5,Y0-h*0.6],[X+w*1.5,Y0]],0.8,1680,true);ctx.fillStyle=SPLASH_FILL;ctx.fill();ctx.stroke();
      wcircle(X,Y0-h-10,3+2*f.size,0.4,1681,SPLASH_FILL);
    }else if(f.look==='bubbles'){
      ink('rgba(47,111,214,0.75)',1.6);const n=Math.round(7+5*f.size);
      for(let i=0;i<n;i++){const d=2.2*f.size*(0.5+0.5*h01(f.seed+i)),sp=0.6+0.6*h01(f.seed+i*2);
        const yW=-d+p*d*sp*1.4;if(yW>-0.1)continue;
        wcircle(X+(h01(f.seed+i*5)-0.5)*u*1.6+Math.sin(p*9+i)*4,sy(yW),(0.05+0.09*h01(f.seed+i*9))*ppm*Math.max(1,f.size*0.8),0.3,1690+i);}
    }
    ctx.globalAlpha=1;
  }
}
function drawDiver(){
  const X=sx(G.x),Y=sy(G.y),s=FS*ppm;
  let pose=G.state==='card'?P.stand:G.state==='ready'?P.layout:lerpPose(P.layout,P.tuck,G.tuck);
  let bob=G.state==='ready'?Math.sin(now*5)*1.5:0;
  if(G.y<-0.3)ctx.globalAlpha=0.5;
  drawFig(X,Y+bob,s,G.rot*G.card.dir,pose,10,null,G.gender==='female');
  ctx.globalAlpha=1;
  if(G.state==='ready'&&Math.sin(now*5)>-0.6){
    const tx=X+s*1.2,ty=Y-s*0.9;
    txt('hold SPACE to jump & spin!',tx,ty,Math.max(18,ppm*0.8),HAND,ORANGE,'left',-0.05);
    ink(ORANGE,2);wline([[tx-4,ty+8],[X+s*0.4,Y-s*0.2]],0.8,60);wline([[X+s*0.4,Y-s*0.2],[X+s*0.55,Y-s*0.36]],0.5,61);wline([[X+s*0.4,Y-s*0.2],[X+s*0.62,Y-s*0.18]],0.5,62);
  }
}
function drawHUD(){
  const s=Math.min(1,W/640);
  const line2=`try ${G.dive} of ${TRIES} · ${fmt(G.points)} pts · best ${G.best?G.best+' m':'—'}`;
  txt(`${G.H} m`,58,34*s+6,34*s,MARK,INK,'left');
  txt(line2,60,68*s+6,19*s,HAND,'#555','left');
  txt('R = restart',60,92*s+6,14*s,HAND,'#999','left');
}
function drawSticky(){
  const c=G.card,s=Math.min(1,W/640);ctx.save();ctx.translate(W-100*s-12,82*s+10);ctx.scale(s,s);ctx.rotate(0.04);
  ctx.fillStyle='rgba(0,0,0,0.08)';ctx.fillRect(-88,-66,190,140);
  ctx.fillRect(-88,-62,190,184);ink('#a68b1f',2);path(rectPts(-95,-72,190,188),1.2,900,true);ctx.fillStyle='#fff3a0';ctx.fill();ctx.stroke();
  txt('GOAL',0,-52,18,HAND,'#7a6a20');
  txt(spinStr(c.spins)+(c.spins>1?' spins':' spin'),0,-20,30,MARK,BLUE);
  txt(c.entry==='feet'?'feet first':'head first',0,8,24,HAND,ORANGE);
  arcArrow(-64,36,10,c.dir,BLUE);txt(c.dir>0?'forward':'backward',12,36,22,HAND,BLUE);
  txt(`pass: ${needOf(G.level)}+ pts`,0,64,22,HAND,GREEN);
  if(G.state!=='ready')txt('spun: '+G.rot.toFixed(2),0,94,22,HAND,INK);
  ctx.restore();
}
function drawCard(){
  const t=G.t,c=G.card,s=Math.min(1,(W-16)/520,(H-16)/460);
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(s,s);ctx.rotate(-0.02);const a=easeBack(Math.min(1,t/0.45));ctx.scale(a,a);
  paperCard(520,440);tape(0,-220,0.04);
  txt(`${G.H} m cliff  ·  try ${G.dive} of ${TRIES}`,0,-180,26,HAND,'#555');
  txt('SPINS',-140,-130,24,HAND,'#555');txt(spinStr(c.spins),-140,-62,100,MARK,BLUE);
  arcArrow(-210,14,14,c.dir,BLUE);txt(c.dir>0?'forward':'backward',-130,14,30,HAND,BLUE);
  txt('ENTRY',110,-130,24,HAND,'#555');txt(c.entry==='feet'?'FEET FIRST':'HEAD FIRST',110,-90,34,MARK,ORANGE);
  drawFig(110,-8,30,c.entry==='feet'?0:0.5,P.layout,800,2.8);
  ink(BLUE,2.5);wline([[60,34],[80,30],[100,34],[120,30],[140,34],[160,30]],0.8,810);
  txt(`score ${needOf(G.level)} or more to pass`,0,68,28,HAND,GREEN);
  ink('#bbb',2);wline([[-200,90],[200,92]],1.5,820);
  txt('HOLD space to spin',0,150,34,MARK,ORANGE);
  if(G.retry){ctx.save();ctx.translate(185,-178);ctx.rotate(0.22);ink(RED,3);path(rectPts(-62,-22,124,44),1.5,830,true);ctx.stroke();txt('AGAIN!',0,0,26,MARK,RED);ctx.restore();}
  ctx.restore();
}
function arcArrow(x,y,r,dir,col){
  ink(col,2.5);const a0=-0.25*Math.PI,a1=1.4*Math.PI,pts=[];
  for(let i=0;i<=14;i++){const a=a0+(a1-a0)*i/14;pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r]);}
  if(dir<0)pts.reverse();wline(pts,0.6,880);
  const e=pts[pts.length-1],p=pts[pts.length-2],dx=e[0]-p[0],dy=e[1]-p[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
  wline([[e[0]-ux*8-uy*6,e[1]-uy*8+ux*6],e,[e[0]-ux*8+uy*6,e[1]-uy*8-ux*6]],0.4,881);
}
function drawJudge(x,y,i,score){
  ink(INK,2.5);
  wline([[x-26,y+30],[x-15,y+17],[x+15,y+17],[x+26,y+30]],1,600+i);
  if(i===1){wcircle(x+2,y-27,8,1,630,'#fff');}
  wcircle(x,y,20,1.2,610+i,'#fff');
  if(i===0){for(let k=-2;k<=2;k++)wline([[x+k*7,y-18],[x+k*9,y-31]],1,620+k);}
  if(i===2){ink(INK,2);wcircle(x-7,y-2,6,0.6,640);wcircle(x+7,y-2,6,0.6,641);wline([[x-1,y-2],[x+1,y-2]],0.3,642);}
  if(i===3){ink(INK,2);for(let k=0;k<6;k++){const a=Math.PI*(1.05+k*0.18);wcircle(x+Math.cos(a)*20,y+Math.sin(a)*20,5,0.8,650+k);}}
  ctx.fillStyle=INK;dot(x-7,y-2,i===2?1.6:2.2);dot(x+7,y-2,i===2?1.6:2.2);
  ink(INK,2);const m=score==null?0:score>=7?1:score>=4?0:-1;
  if(m===0)wline([[x-6,y+9],[x+6,y+9]],0.5,660+i);
  else{ctx.beginPath();if(m>0)ctx.arc(x,y+4,8,0.2*Math.PI,0.8*Math.PI);else ctx.arc(x,y+16,7,1.2*Math.PI,1.8*Math.PI);ctx.stroke();}
  if(score!=null){ink(INK,2.5);wline([[x+16,y+14],[x+33,y-8],[x+30,y-44]],1,670+i);}
}
function drawResults(){
  const r=G.res,t=G.t,s=Math.min(1,(W-16)/620,(H-16)/490);
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(s,s);ctx.rotate(-0.012);const a=easeBack(Math.min(1,t/0.35));ctx.scale(a,a);
  ctx.save();ctx.translate(0,-62);paperCard(620,345);ctx.restore();tape(-200,-235,-0.1);tape(200,-235,0.08);
  txt('THE JUDGES SAY…',0,-198,34,MARK,INK);
  for(let i=0;i<4;i++){
    const x=-210+i*140,ta=0.3+i*0.55,shown=t>ta,sc=r.scores[i];
    drawJudge(x,-38,i,shown?sc:null);
    if(shown){const k=easeBack(Math.min(1,(t-ta)/0.3));ctx.save();ctx.translate(x+30,-120);ctx.rotate(i%2?0.06:-0.05);ctx.scale(k,k);
      ink(INK,2.5);path(rectPts(-45,-38,90,76),1.5,500+i,true);ctx.fillStyle='#fff';ctx.fill();ctx.stroke();
      txt(fmt(sc),0,3,46,MARK,sc>=8?GREEN:sc>=5?INK:RED);ctx.restore();}
  }
  ink(INK,2.8);wline([[-285,-8],[285,-8]],1.5,400);wline([[-260,-8],[-260,8]],0.5,401);wline([[260,-8],[260,8]],0.5,402);
  if(t>2.6){const k=easeBack(Math.min(1,(t-2.6)/0.3));ctx.save();ctx.translate(0,55);ctx.scale(k,k);
    txt(`${fmt(r.total)} / ${r.need}`,-70,0,56,MARK,r.pass?GREEN:RED);ctx.restore();}
  if(t>2.9){const k=easeBack(Math.min(1,(t-2.9)/0.25));ctx.save();ctx.translate(185,58);ctx.rotate(-0.14);ctx.scale(k*1,k*1);const last=!r.pass&&G.dive>=TRIES,col=r.perfect?'#d97706':r.pass?GREEN:RED;
    ink(col,3.5);path(rectPts(-88,-30,176,60),2,700,true);ctx.stroke();ink(col,1.5);path(rectPts(-81,-23,162,46),2,701,true);ctx.stroke();
    txt(r.perfect?`PERFECT! +${PERFECT_BONUS}`:r.pass?'NAILED IT!':last?'GAME OVER':'TRY AGAIN',0,1,r.perfect?25:28,MARK,col);ctx.restore();}
  ctx.restore();
}
function render(){
  const st=G.state==='trophies'?G.prevState:G.state,inMenu=st==='menu'||st==='pick';
  boil=0;drawPaper();drawSky();drawCliff();
  if(!inMenu)drawDiver();
  boil=boilT;drawWater();drawSplashFx();boil=0;   // water (and splashes) keep their wiggle
  if(!inMenu)drawEffects();
  if(inMenu)drawMenu(st);
  else{
    drawPops();drawHUD();
    if(st!=='card')drawSticky();
    boil=boilT;                                   // cards keep their wiggle
    if(st==='card')drawCard();
    if(st==='score')drawResults();
    if(st==='over')drawOver();
  }
  boil=boilT;
  if(G.state==='trophies')drawTrophyCase();
  drawToasts();
  boil=0;
  if(needFocus&&!document.hasFocus()&&G.state!=='menu'&&G.state!=='pick')drawFocusHint();
}
function drawMenu(st=G.state){
  const s=menuScale();
  ctx.fillStyle='rgba(251,247,234,0.55)';ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(s,s);
  if(st==='menu'){
    ctx.rotate(-0.03);
    ctx.fillStyle='rgba(0,0,0,0.1)';path(rectPts(-120,-42,250,100),2,960,true);ctx.fill();
    ink(INK,3.5);path(rectPts(-128,-52,256,104),2.2,961,true);ctx.fillStyle='#fff3a0';ctx.fill();ctx.stroke();
    txt('DIVE',0,2,64,MARK,INK);
  }else{
    txt('pick your diver',0,-170,42,MARK,INK);
    for(let i=0;i<2;i++){
      const cx=i?150:-150,cy=20,on=G.sel===i;
      ctx.save();ctx.translate(cx,cy);ctx.rotate(i?0.025:-0.025);
      ctx.fillStyle='rgba(0,0,0,0.08)';path(rectPts(-100,-128,212,276),2,970+i,true);ctx.fill();
      ink(on?ORANGE:INK,on?4:2.6);path(rectPts(-108,-138,216,276),2,972+i,true);ctx.fillStyle='#fffef8';ctx.fill();ctx.stroke();
      drawFig(0,-20,85,0,P.stand,980+i*20,3.2,i===1);
      txt(i?'gorl':'dud',0,104,32,MARK,on?ORANGE:INK);
      ctx.restore();
    }
    txt('click one · or ← → and SPACE',0,190,20,HAND,'#777');
  }
  ctx.restore();
  if(st==='menu'){const b=menuTrophyBtn();drawTrophyButton(b.x,b.y,s);}
}
function menuTrophyBtn(){const s=menuScale();return{x:W-110*s,y:H-48*s,w:92*s,h:26*s};}
function overScale(){return Math.min(1,(W-16)/480,(H-16)/400);}
function drawOver(){
  const t=G.state==='over'?G.t:1,s=overScale();
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(s,s);ctx.rotate(0.02);ctx.scale(easeBack(Math.min(1,t/0.4)),easeBack(Math.min(1,t/0.4)));
  paperCard(460,370);tape(0,-185,-0.05);
  txt('GAME OVER',0,-125,58,MARK,RED);
  const reached=G.level>0?`you cleared the ${heightOf(G.level-1)} m cliff`:'no cliffs cleared yet';
  txt(reached,0,-62,26,HAND,INK);
  txt(`${fmt(G.points)} points`,0,-22,34,MARK,BLUE);
  ctx.save();ctx.translate(0,55);ctx.rotate(-0.03);ink(INK,3);path(rectPts(-110,-34,220,68),2,990,true);ctx.fillStyle='#fff3a0';ctx.fill();ctx.stroke();
  txt('DIVE AGAIN',0,2,34,MARK,INK);ctx.restore();
  drawTrophyButton(0,135,1);
  ctx.restore();
}
function drawFocusHint(){
  const s=Math.min(1,W/640);ctx.save();ctx.translate(W/2,H-46*s);ctx.scale(s,s);ctx.rotate(-0.01);
  ink(INK,2.2);path(rectPts(-250,-24,500,48),1.2,950,true);ctx.fillStyle='#fff3a0';ctx.fill();ctx.stroke();
  txt('click the game once so it can hear your SPACE bar',0,1,22,HAND,INK);ctx.restore();
}
