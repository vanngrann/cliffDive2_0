/* Doodle Cliff Dive — main.js
 * Animation loop (starts the game).
 * Physics runs in fixed 1/120 s steps so the dive plays at real speed even if
 * the frame rate dips; if frames stay slow, the canvas resolution is lowered.
 */
const STEP=1/120;
let last=performance.now(),acc=0,slowTime=0;
function loop(ts){
  const frame=Math.min(0.1,Math.max(0,(ts-last)/1000));last=ts;
  acc+=frame;
  while(acc>=STEP){now+=STEP;update(STEP);acc-=STEP;}
  boilT=Math.floor(now*7)%4;
  render();
  // auto quality: ~1.5 s of frames slower than ~40 fps -> drop to 1x resolution
  if(maxDPR>1){slowTime=frame>1/40?slowTime+frame:Math.max(0,slowTime-frame*0.5);if(slowTime>1.5){maxDPR=1;resize();}}
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
