/* Doodle Cliff Dive — update.js
 * Physics, spin momentum and camera.
 */
/* ---------- update ---------- */
function update(dt){
  G.t+=dt;const viewM=H/ppm;
  if(G.state==='air'){
    G.vy-=GRAV*dt;if(G.x>KICK_DIST)G.vx*=Math.exp(-9*dt);G.x+=G.vx*dt;G.y+=G.vy*dt;
    G.tuck+=((G.tucking?1:0)-G.tuck)*Math.min(1,dt*10);
    if(G.tucking){G.hold+=dt;G.rampW=Math.min(SPIN_MAX,SPIN_START+SPIN_ACCEL*G.hold);G.open=0;}else{G.hold=0;G.open+=dt;}
    if(G.tucking)G.w+=(G.rampW-G.w)*Math.min(1,dt*8);else G.w+=(OPEN_W-G.w)*(1-Math.exp(-SPIN_COAST*dt));
    G.rot+=G.w*dt;
    if(G.y<=0){G.y=0;evaluate();G.state='enter';G.t=0;}
  }else if(G.state==='enter'){
    G.vy=Math.min(-7,G.vy*Math.exp(-3*dt));G.vx*=Math.exp(-6*dt);G.x+=G.vx*dt;G.y+=G.vy*dt;
    G.rot+=OPEN_W*dt*Math.max(0,1-G.t);
    if(G.t>1.2){G.state='score';G.t=0;}
  }else if(G.state==='score'&&G.y>-30){G.vy=-7;G.y+=G.vy*dt;}
  for(const p of G.splash){p.vy-=GRAV*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}
  G.splash=G.splash.filter(p=>p.y>-0.2);
  for(const r of G.ripples)r.t+=dt;G.ripples=G.ripples.filter(r=>r.t<2.6);
  for(const p of G.pops)p.t+=dt;G.pops=G.pops.filter(p=>p.t<2.2);
  for(const f of G.fx)f.t+=dt;G.fx=G.fx.filter(f=>f.t<f.dur);
  updateToasts(dt);updateTimeOfDay(dt);
  const standT=Math.max(-4,G.H+0.98*FS-0.8*viewM);
  let target,rate=3;
  if(!['air','enter','score'].includes(G.state))target=standT;
  else{target=Math.max(-4,Math.min(standT,G.y-0.6*viewM));rate=G.state==='air'?10:4;}
  camB+=(target-camB)*Math.min(1,dt*rate);
  const tx=!['air','enter','score'].includes(G.state)?0:Math.max(0,G.x-(W*0.3)/ppm);
  camX+=(tx-camX)*Math.min(1,dt*rate);
}
