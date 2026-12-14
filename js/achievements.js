/* Doodle Cliff Dive — achievements.js
 * Achievement list, unlock checks, saved progress and pop-up toasts.
 * Unlocks and lifetime stats are kept in this browser (localStorage).
 */
const ACHIEVEMENTS=[
  // dives (lifetime)
  {id:'first',   title:'First Splash',        desc:'finish your first dive',            test:s=>s.life.dives>=1},
  {id:'dives10', title:'Getting Wet',         desc:'10 dives',                          test:s=>s.life.dives>=10},
  {id:'dives25', title:'Regular',             desc:'25 dives',                          test:s=>s.life.dives>=25},
  {id:'dives50', title:'Fish Person',         desc:'50 dives',                          test:s=>s.life.dives>=50},
  {id:'dives100',title:'Basically a Dolphin', desc:'100 dives',                         test:s=>s.life.dives>=100},
  // heights
  {id:'h50',     title:'Halfway There',       desc:'clear the 50 m cliff',              test:s=>s.d&&s.d.pass&&s.d.H>=50},
  {id:'h100',    title:'Triple Digits',       desc:'clear 100 m',                       test:s=>s.d&&s.d.pass&&s.d.H>=100},
  {id:'h150',    title:'Cloud Toucher',       desc:'clear 150 m',                       test:s=>s.d&&s.d.pass&&s.d.H>=150},
  {id:'h200',    title:'Sky Diver',           desc:'clear 200 m',                       test:s=>s.d&&s.d.pass&&s.d.H>=200},
  // style
  {id:'perfect', title:'Flawless',            desc:'score a perfect 40',                test:s=>s.d&&s.d.perfect},
  {id:'hattrick',title:'Hat Trick',           desc:'3 perfect 40s in one run',          test:s=>s.run.perfects>=3},
  {id:'spin3',   title:'Spin Cycle',          desc:'pass a dive with 3+ spins',         test:s=>s.d&&s.d.pass&&s.d.T>=3},
  {id:'spin5',   title:'Human Tornado',       desc:'pass a dive with 5+ spins',         test:s=>s.d&&s.d.pass&&s.d.T>=5},
  {id:'back',    title:'Look Ma, Backwards',  desc:'pass a backward dive',              test:s=>s.d&&s.d.pass&&s.d.dir<0},
  {id:'streak5', title:'On a Roll',           desc:'5 cliffs in a row on the first try',test:s=>s.run.streak>=5},
  {id:'clutch',  title:'Clutch',              desc:'pass on your last try',             test:s=>s.d&&s.d.pass&&s.d.tryNo>=TRIES},
  {id:'photo',   title:'Photo Finish',        desc:'pass by 1 point or less',           test:s=>s.d&&s.d.pass&&s.d.total-s.d.need<=1},
  // oops
  {id:'cannon',  title:'Cannonball!',         desc:'hit the water still tucked',        test:s=>s.d&&s.d.kind==='cannon'},
  {id:'flop',    title:'Yikes',               desc:'land flat on your belly or back',   test:s=>s.d&&s.d.kind==='slap'},
  {id:'dizzy',   title:'Dizzy',               desc:'over-spin by a whole turn',         test:s=>s.d&&s.d.R-s.d.T>=1},
  // runs
  {id:'pts500',  title:'High Scorer',         desc:'500 points in one run',             test:s=>s.run.points>=500},
  {id:'pts1000', title:'Point Hoarder',       desc:'1000 points in one run',            test:s=>s.run.points>=1000},
  {id:'evening', title:'Sunset Session',      desc:'dive until evening (20 dives in a run)',test:s=>s.run.dives>=20},
  {id:'fullday', title:'Around the Clock',    desc:'dive a whole day (40 dives in a run)',  test:s=>s.run.dives>=40},
];

const ACH={unlocked:{},life:{dives:0},toasts:[]};
try{
  ACH.unlocked=JSON.parse(localStorage.getItem('doodleDiveAch')||'{}')||{};
  ACH.life=Object.assign({dives:0},JSON.parse(localStorage.getItem('doodleDiveStats')||'{}'));
}catch(e){}
function saveAch(){try{localStorage.setItem('doodleDiveAch',JSON.stringify(ACH.unlocked));localStorage.setItem('doodleDiveStats',JSON.stringify(ACH.life));}catch(e){}}
function achCount(){return ACHIEVEMENTS.filter(a=>ACH.unlocked[a.id]).length;}

/* Called after every dive is judged with what happened. */
function onDiveJudged(d){
  ACH.life.dives++;
  const run=G.run;
  run.dives++;run.points=G.points;
  if(d.perfect)run.perfects++;
  if(d.pass)run.streak=d.tryNo===1?run.streak+1:0;else if(d.tryNo===1)run.streak=0;
  checkAchievements(d);
  todAnnounce();
}
function checkAchievements(d){
  const s={d,run:G.run,life:ACH.life};
  for(const a of ACHIEVEMENTS){
    if(ACH.unlocked[a.id])continue;
    let ok=false;try{ok=a.test(s);}catch(e){}
    if(ok){ACH.unlocked[a.id]=Date.now();ACH.toasts.push({icon:'trophy',head:'achievement!',title:a.title,desc:a.desc,t:0});}
  }
  saveAch();
}
function updateToasts(dt){
  const t=ACH.toasts[0];if(!t)return;
  t.t+=dt;if(t.t>3.2)ACH.toasts.shift();
}
