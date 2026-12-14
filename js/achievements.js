/* Doodle Cliff Dive — achievements.js
 * Achievement list, unlock checks, saved progress and pop-up toasts.
 * Most achievements take real play: big lifetime counts, tall cliffs, streaks,
 * or skilled dives on harder cliffs. Ones that count up show progress (e.g.
 * 37 / 100) in the trophy case. Unlocks and lifetime stats are saved in this
 * browser (localStorage).
 */
const ACHIEVEMENTS=[
  // dives (lifetime)
  {id:'first',    title:'First Splash',         desc:'finish your first dive',             test:s=>s.life.dives>=1},
  {id:'dives100', title:'Regular',              desc:'100 dives',                          prog:s=>[s.life.dives,100]},
  {id:'dives250', title:'Fish Person',          desc:'250 dives',                          prog:s=>[s.life.dives,250]},
  {id:'dives500', title:'Basically a Dolphin',  desc:'500 dives',                          prog:s=>[s.life.dives,500]},
  {id:'dives1000',title:'Gills Unlocked',       desc:'1000 dives',                         prog:s=>[s.life.dives,1000]},
  // heights
  {id:'h100',     title:'Triple Digits',        desc:'clear the 100 m cliff',              prog:s=>[s.life.best,100]},
  {id:'h200',     title:'Sky Diver',            desc:'clear 200 m',                        prog:s=>[s.life.best,200]},
  {id:'h300',     title:'Cloud Toucher',        desc:'clear 300 m',                        prog:s=>[s.life.best,300]},
  {id:'h500',     title:'Low Orbit',            desc:'clear 500 m',                        prog:s=>[s.life.best,500]},
  {id:'h1000',    title:'Kilometer Club',       desc:'break 1000 m',                       prog:s=>[s.life.best,1000]},
  // skill
  {id:'flawless50',title:'Flawless',            desc:'perfect 40 on a 50 m+ cliff',        test:s=>s.d&&s.d.perfect&&s.d.H>=50},
  {id:'perfect3row',title:'Hat Trick',          desc:'3 perfect 40s in a row',             prog:s=>[s.run.perfectRow,3]},
  {id:'perfect25',title:'Perfectionist',        desc:'25 perfect 40s',                     prog:s=>[s.life.perfects,25]},
  {id:'spin4',    title:'Spin Cycle',           desc:'pass a dive with 4+ spins',          test:s=>s.d&&s.d.pass&&s.d.T>=4},
  {id:'spin7',    title:'Human Tornado',        desc:'pass a dive with 7+ spins',          test:s=>s.d&&s.d.pass&&s.d.T>=7},
  {id:'back25',   title:'Look Ma, Backwards',   desc:'pass 25 backward dives',             prog:s=>[s.life.backPasses,25]},
  {id:'streak10', title:'On a Roll',            desc:'10 cliffs in a row on the first try',prog:s=>[s.run.streak,10]},
  {id:'clutch5',  title:'Clutch',               desc:'pass on your last try 5 times',      prog:s=>[s.life.clutches,5]},
  {id:'photo',    title:'Photo Finish',         desc:'pass by half a point or less',       test:s=>s.d&&s.d.pass&&s.d.total-s.d.need<=0.5},
  // oops
  {id:'cannon100',title:'Cannonball!',          desc:'cannonball from 100 m or higher',    test:s=>s.d&&s.d.kind==='cannon'&&s.d.H>=100},
  {id:'flop10',   title:'Professional Flopper', desc:'10 belly or back flops',             prog:s=>[s.life.flops,10]},
  {id:'dizzy2',   title:'Dizzy',                desc:'over-spin by 2 whole turns',         test:s=>s.d&&s.d.R-s.d.T>=2},
  // runs & time
  {id:'run2000',  title:'High Roller',          desc:'2000 points in one run',             prog:s=>[s.run.points,2000]},
  {id:'marathon', title:'Marathon',             desc:'50 dives in one run',                prog:s=>[s.run.dives,50]},
  {id:'untouch',  title:'Untouchable',          desc:'reach 150 m without missing a dive', test:s=>s.d&&s.d.pass&&s.d.H>=150&&s.run.fails===0},
];

const ACH={unlocked:{},life:{},toasts:[]};
const LIFE_DEFAULTS={dives:0,perfects:0,backPasses:0,clutches:0,flops:0,best:0};
try{
  ACH.unlocked=JSON.parse(localStorage.getItem('doodleDiveAch2')||'{}')||{};
  ACH.life=Object.assign({},LIFE_DEFAULTS,JSON.parse(localStorage.getItem('doodleDiveStats')||'{}'));
}catch(e){ACH.life=Object.assign({},LIFE_DEFAULTS);}
function saveAch(){try{localStorage.setItem('doodleDiveAch2',JSON.stringify(ACH.unlocked));localStorage.setItem('doodleDiveStats',JSON.stringify(ACH.life));}catch(e){}}
function achCount(){return ACHIEVEMENTS.filter(a=>ACH.unlocked[a.id]).length;}
function achState(d){return{d,run:G.run,life:ACH.life};}
function achProgress(a){if(!a.prog)return null;const [c,m]=a.prog(achState(null));return [Math.min(c,m),m];}

/* Called after every dive is judged with what happened. */
function onDiveJudged(d){
  const L=ACH.life,run=G.run;
  L.dives++;run.dives++;run.points=G.points;
  if(d.perfect){L.perfects++;run.perfectRow++;}else run.perfectRow=0;
  if(d.pass){
    if(d.dir<0)L.backPasses++;
    if(d.tryNo>=TRIES)L.clutches++;
    L.best=Math.max(L.best,d.H);
    run.streak=d.tryNo===1?run.streak+1:0;
  }else{run.fails++;if(d.tryNo===1)run.streak=0;}
  if(d.kind==='slap')L.flops++;
  checkAchievements(d);
}
function checkAchievements(d){
  const s=achState(d);
  for(const a of ACHIEVEMENTS){
    if(ACH.unlocked[a.id])continue;
    let ok=false;
    try{ok=a.prog?(()=>{const [c,m]=a.prog(s);return c>=m;})():a.test(s);}catch(e){}
    if(ok){ACH.unlocked[a.id]=Date.now();ACH.toasts.push({icon:'trophy',head:'achievement!',title:a.title,desc:a.desc,t:0});}
  }
  saveAch();
}
function updateToasts(dt){
  const t=ACH.toasts[0];if(!t)return;
  t.t+=dt;if(t.t>3.2)ACH.toasts.shift();
}
