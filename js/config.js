/* Doodle Cliff Dive — config.js
 * Canvas setup, sizing, colours and fonts.
 */
const cv=document.getElementById('c');
let ctx=cv.getContext('2d');           // swapped temporarily when pre-drawing the cliff
let W=0,H=0,ppm=20,DPR=1,maxDPR=2;     // maxDPR drops to 1 automatically on slow devices
function resize(){
  DPR=Math.min(maxDPR,devicePixelRatio||1);W=innerWidth;H=innerHeight;
  cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cv.style.width=W+'px';cv.style.height=H+'px';
  ctx.setTransform(DPR,0,0,DPR,0,0);ppm=Math.min(H/28,W/24);
  if(typeof invalidateCliff==='function')invalidateCliff();
}
addEventListener('resize',resize);resize();

const INK='#2a2a2e',BLUE='#2f6fd6',PAPER='#fbf7ea',RED='#c62828',GREEN='#1f8a3b',ORANGE='#c2410c';
const HAND='"Patrick Hand","Comic Sans MS",cursive',MARK='"Permanent Marker","Comic Sans MS",cursive';
let boil=0,boilT=0,now=0,camX=0;
