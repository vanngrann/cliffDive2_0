/* Doodle Cliff Dive — trophies.js
 * Drawing for achievement pop-ups (toasts) and the trophy case screen.
 * The trophy case opens from the start screen, the game-over card, or the T key.
 */
function drawTrophyIcon(x,y,s,col,locked){
  ink(locked?'#b5b5b5':INK,2.2);
  const fill=locked?'#f1f1f1':col;
  path([[x-11*s,y-12*s],[x+11*s,y-12*s],[x+8*s,y+2*s],[x+3*s,y+5*s],[x-3*s,y+5*s],[x-8*s,y+2*s]],0.6,1500,true);
  ctx.fillStyle=fill;ctx.fill();ctx.stroke();
  wline([[x-11*s,y-9*s],[x-16*s,y-8*s],[x-15*s,y-2*s],[x-9*s,y-1*s]],0.5,1501);
  wline([[x+11*s,y-9*s],[x+16*s,y-8*s],[x+15*s,y-2*s],[x+9*s,y-1*s]],0.5,1502);
  wline([[x,y+5*s],[x,y+10*s]],0.4,1503);
  path(rectPts(x-7*s,y+10*s,14*s,4*s),0.4,1504,true);ctx.fillStyle=fill;ctx.fill();ctx.stroke();
  if(locked)txt('?',x,y-4*s,14*s,MARK,'#b5b5b5');
}
function drawToastIcon(icon,x,y){
  if(icon==='trophy')drawTrophyIcon(x,y,1.3,'#ffd54a');
  else if(icon==='moon'){ink('#c9b86a',2.2);wcircle(x,y,16,1,1510,'#fff4c2');ctx.fillStyle='rgba(150,142,212,0.6)';ctx.beginPath();ctx.arc(x+7,y-4,13,0,7);ctx.fill();}
  else{ink('#e0a100',2.2);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;wline([[x+Math.cos(a)*15,y+Math.sin(a)*15],[x+Math.cos(a)*21,y+Math.sin(a)*21]],0.5,1520+i);}wcircle(x,y,11,1,1530,'#ffe27a');}
}
function drawToasts(){
  const t=ACH.toasts[0];if(!t)return;
  const s=Math.min(1,W/640),inn=Math.min(1,t.t/0.35),out=Math.max(0,(t.t-2.8)/0.4);
  const narrow=W<640,base=narrow?H-70:118*s,off=(1-easeBack(inn)+out)*170*s;
  const y=narrow?base+off:base-off;
  ctx.save();ctx.translate(W/2,y);ctx.scale(s,s);ctx.rotate(-0.015);
  ctx.fillStyle='rgba(0,0,0,0.1)';path(rectPts(-176,-34,360,76),1.5,1540,true);ctx.fill();
  ink(INK,2.6);path(rectPts(-182,-40,364,80),1.8,1541,true);ctx.fillStyle='#fffef8';ctx.fill();ctx.stroke();
  tape(-150,-40,-0.2);
  drawToastIcon(t.icon,-140,2);
  txt(t.head.toUpperCase(),-100,-20,16,HAND,ORANGE,'left');
  txt(t.title,-100,4,26,MARK,INK,'left');
  txt(t.desc,-100,27,16,HAND,'#666','left');
  ctx.restore();
}
/* Trophy case screen */
function trophyScale(){return Math.min(1,(W-16)/940,(H-16)/660);}
function drawTrophyCase(){
  const s=trophyScale();
  ctx.fillStyle='rgba(40,40,50,0.25)';ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(s,s);ctx.rotate(-0.006);
  const a=easeBack(Math.min(1,G.t/0.35));ctx.scale(a,a);
  paperCard(920,640);tape(-300,-320,-0.08);tape(300,-320,0.06);
  txt('TROPHY CASE',-20,-272,40,MARK,INK);
  txt(`${achCount()} / ${ACHIEVEMENTS.length}`,200,-270,26,MARK,ORANGE);
  txt(`${ACH.life.dives} dives so far`,-20,-236,18,HAND,'#777');
  ACHIEVEMENTS.forEach((ac,i)=>{
    const col=i%3,row=Math.floor(i/3),x=-430+col*292,y=-200+row*56,got=!!ACH.unlocked[ac.id];
    drawTrophyIcon(x+20,y+2,1.1,'#ffd54a',!got);
    txt(ac.title,x+48,y-8,20,MARK,got?INK:'#b0b0b0','left');
    txt(ac.desc,x+48,y+14,16,HAND,got?'#555':'#9a9a9a','left');
    const pr=got?null:achProgress(ac);
    if(pr&&pr[0]>0){const bw=130,f=Math.min(1,pr[0]/pr[1]);
      ctx.fillStyle='rgba(255,213,74,0.85)';ctx.fillRect(x+48,y+27,bw*f,6);
      ink('#b0b0b0',1.2);path(rectPts(x+48,y+27,bw,6),0.4,1700+i,true);ctx.stroke();
      txt(`${Math.floor(pr[0])}/${pr[1]}`,x+48+bw+8,y+30,14,HAND,'#888','left');}
  });
  txt('press SPACE or tap to close',0,292,20,MARK,ORANGE);
  ctx.restore();
}
function openTrophies(){if(G.state==='trophies')return;G.prevState=G.state;G.prevT=G.t;G.state='trophies';G.t=0;}
function closeTrophies(){G.state=G.prevState||'menu';G.t=Math.max(G.prevT||0,1);}
/* small trophy button used on the start screen and game-over card */
function drawTrophyButton(x,y,s){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(0.02);
  ink(INK,2.4);path(rectPts(-92,-26,184,52),1.4,1560,true);ctx.fillStyle='#fffef8';ctx.fill();ctx.stroke();
  drawTrophyIcon(-62,0,1,'#ffd54a');
  txt(`trophies ${achCount()}/${ACHIEVEMENTS.length}`,12,1,20,HAND,INK);
  ctx.restore();
}
