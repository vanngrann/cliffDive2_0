/* Doodle Cliff Dive — figure.js
 * Stick-figure poses and drawing (incl. optional long hair).
 */
/* ---------- stick figure ---------- */
const KEYS=['h','n','hip','k1','f1','k2','f2','e1','a1','e2','a2'];
const P={
  stand:{h:[0,.86],n:[0,.68],hip:[0,-.1],k1:[.04,-.55],f1:[.08,-.98],k2:[-.03,-.55],f2:[-.05,-.98],e1:[.1,.42],a1:[.15,.12],e2:[-.08,.42],a2:[-.12,.12]},
  layout:{h:[0,.86],n:[0,.68],hip:[0,-.1],k1:[.02,-.55],f1:[.03,-.98],k2:[-.02,-.55],f2:[-.02,-.98],e1:[.07,1.02],a1:[.04,1.32],e2:[-.04,1.02],a2:[-.02,1.32]},
  tuck:{h:[.26,.36],n:[.12,.24],hip:[-.14,-.12],k1:[.28,.1],f1:[.16,-.3],k2:[.24,.06],f2:[.11,-.32],e1:[.32,.02],a1:[.21,-.14],e2:[.27,-.02],a2:[.16,-.17]}
};
function lerpPose(A,B,t){const o={};for(const k of KEYS)o[k]=[A[k][0]+(B[k][0]-A[k][0])*t,A[k][1]+(B[k][1]-A[k][1])*t];return o;}
function drawFig(cx,cy,s,rev,pose,id=0,lw,hair){
  const a=-rev*Math.PI*2,c=Math.cos(a),si=Math.sin(a);
  const T=p=>[cx+(p[0]*c-p[1]*si)*s,cy-(p[0]*si+p[1]*c)*s];
  const q={};for(const k of KEYS)q[k]=T(pose[k]);
  const w=lw||Math.max(2,s*0.055),amp=Math.max(0.5,s*0.012);
  ink(INK,w);wline([q.n,q.e2,q.a2],amp,id+1);wline([q.hip,q.k2,q.f2],amp,id+2);
  ink(INK,w);wline([q.n,q.hip],amp,id+3);wline([q.hip,q.k1,q.f1],amp,id+4);wline([q.n,q.e1,q.a1],amp,id+5);
  wcircle(q.h[0],q.h[1],0.15*s,amp,id+6,PAPER);
  if(hair){
    const h=pose.h,n=pose.n;let ux=h[0]-n[0],uy=h[1]-n[1];const L=Math.hypot(ux,uy)||1;ux/=L;uy/=L;const bx=-uy,by=ux;
    const H2=(u,b)=>T([h[0]+ux*u+bx*b,h[1]+uy*u+by*b]);
    ink(INK,Math.max(1.6,s*0.035));
    wline([H2(0.15,0.0),H2(0.13,0.11),H2(0.02,0.2),H2(-0.2,0.23),H2(-0.45,0.22),H2(-0.62,0.18)],amp,id+7);
    wline([H2(0.12,0.08),H2(0.0,0.16),H2(-0.22,0.19),H2(-0.44,0.16),H2(-0.58,0.1)],amp,id+8);
    wline([H2(0.08,0.12),H2(-0.1,0.2),H2(-0.34,0.25),H2(-0.52,0.26)],amp,id+10);
    wline([H2(0.14,-0.05),H2(0.16,0.05)],amp,id+9);
  }
}
