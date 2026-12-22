// FORM 14.11.8 candidate — evidence-backed vertical strike adjustment
// Narrow scope: exact toe-zone evidence only. Missing evidence is neutral, never penalized.
(function(){
'use strict';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const r1=v=>Math.round((Number(v)||0)*10)/10;
const key=p=>`${p?.brand||''}|${p?.model||''}`;

// Directly comparable 95-mph Golf Laboratories toe-zone carry data.
// Values are test inputs, not FORM scores. No inferred/imputed cells.
const ZONES={
  'TaylorMade|Qi4D':{sourceUrl:"https://www.golfdigest.com/story/taylormade-qi4d-driver-robotic-testing-analysis",center:222.2,toe:{high:223.6,middle:225.8,low:211.3},source:'Golf Digest / Golf Laboratories 95-mph 9-zone robot testing'},
  'PING|G440 K':{sourceUrl:"https://www.golfdigest.com/story/ping-g400-driver-cult-classics-robotic-testing",center:226.7,toe:{high:223.6,middle:228.3,low:213.6},source:'Golf Digest / Golf Laboratories 95-mph robot toe-zone testing'},
  'Cobra|OPTM MAX-K':{sourceUrl:"https://www.golfdigest.com/story/cobra-optm-driver-testing-robotic-analysis-2026",center:221.4,toe:{high:208.5,middle:203.7,low:199.9},source:'Golf Digest / Golf Laboratories 95-mph 9-zone robot testing'}
};

function consistencyScale(g){
  const c=String(g?.strikeConsistency||'tends').toLowerCase();
  if(c==='mostly')return 1;
  if(c==='tends')return .65;
  return 0;
}

function rawAdjustment(delta){
  // Deliberately small and bounded. Strong retention earns a modest advantage;
  // measured weakness receives a similarly modest knock.
  if(delta>=-2)return .5;
  if(delta>=-6)return .2;
  if(delta>=-12)return-.3;
  return-.6;
}

function verticalEvidence(p,g){
  const horizontal=String(g?.strike||'').toLowerCase();
  const vertical=String(g?.strikeVertical||'').toLowerCase();
  const scale=consistencyScale(g)*(g?.strikeSource==='confirmed'?1:g?.strikeSource==='repeated' ? .72 : 0);
  if(horizontal!=='toe'||!['high','middle','low'].includes(vertical)||scale<=0){
    return {eligible:false,adjustment:0,reason:'No exact toe-zone vertical adjustment applies.'};
  }
  const evidence=ZONES[key(p)];
  if(!evidence){
    return {eligible:false,adjustment:0,reason:'No directly comparable exact vertical-strike evidence; held neutral.'};
  }
  const zone=evidence.toe?.[vertical];
  if(!Number.isFinite(zone)||!Number.isFinite(evidence.center)){
    return {eligible:false,adjustment:0,reason:'Exact selected-zone evidence is unavailable; held neutral.'};
  }
  const delta=r1(zone-evidence.center);
  const base=rawAdjustment(delta);
  const adjustment=r1(base*scale);
  return {
    eligible:true,
    adjustment,
    baseAdjustment:base,
    consistencyScale:scale,
    zoneCarry:zone,
    centerCarry:evidence.center,
    deltaYards:delta,
    source:evidence.source,
    sourceUrl:evidence.sourceUrl,
    zone:`${vertical} toe`,
    reason:adjustment>0?'Direct robot testing shows strong carry retention at this strike location.':adjustment<0?'Direct robot testing shows weaker carry retention at this strike location.':'Measured performance is effectively neutral at this strike location.'
  };
}

function apply(detail,p,g){
  if(!detail||typeof detail!=='object'||detail.verticalStrikeEvidence)return detail;
  const ev=verticalEvidence(p,g);
  if(!ev.eligible||!ev.adjustment)return {...detail,verticalStrikeEvidence:ev};
  const overall=r1(clamp((+detail.overall||0)+ev.adjustment,45,99.2));
  return {...detail,overall,verticalStrikeEvidence:ev};
}

// The base engine calls its public scoring functions internally. Apply the
// evidence only to the completed outer result, after other calibration.
let depth=0;
function baseline(fn){
  return (...args)=>{
    depth++;
    try{return fn(...args)}finally{depth--}
  };
}
function install(){
  const ENG=window.FORM_DRIVER_ENGINE_V80;
  if(!ENG||typeof ENG.winners!=='function'||typeof ENG.scoreOne!=='function'||typeof ENG.currentScore!=='function')return false;

  const api=window.FORM_DRIVER_VERTICAL_STRIKE_V235||{
    version:'14.11.8-candidate',
    zones:ZONES,
    rawAdjustment,
    consistencyScale,
    verticalEvidence,
    installs:0
  };

  if(ENG.scoreOne!==api.wrappedScore){
    const priorScore=baseline(ENG.scoreOne.bind(ENG));
    const wrappedScore=(p,g)=>depth?priorScore(p,g):apply(priorScore(p,g),p,g);
    api.priorScore=priorScore;
    api.wrappedScore=wrappedScore;
    ENG.scoreOne=wrappedScore;
  }

  if(ENG.winners!==api.wrappedWinners){
    const priorWinners=baseline(ENG.winners.bind(ENG));
    const wrappedWinners=g=>{
      if(depth)return priorWinners(g);
      const rows=priorWinners(g).map(row=>({...row,s:apply(row.s,row.p,g)}));
      rows.sort((a,b)=>b.s.overall-a.s.overall);
      return rows;
    };
    api.priorWinners=priorWinners;
    api.wrappedWinners=wrappedWinners;
    ENG.winners=wrappedWinners;
  }

  if(ENG.currentScore!==api.wrappedCurrent){
    const priorCurrent=baseline(ENG.currentScore.bind(ENG));
    const wrappedCurrent=g=>{
      const out=priorCurrent(g);
      if(depth||!out?.detail)return out;
      const brand=g?.currentClub?.brand||'';
      const model=String(g?.currentClub?.model||'').replace(/\\s*\\(20\\d{2}\\)\\s*/,'').trim();
      const detail=apply(out.detail,{brand,model},g);
      return {...out,score:detail.overall,detail};
    };
    api.priorCurrent=priorCurrent;
    api.wrappedCurrent=wrappedCurrent;
    ENG.currentScore=wrappedCurrent;
  }

  if(typeof window.driverScoreV43==='function')window.driverScoreV43=(p,g)=>ENG.scoreOne(p,g);
  if(typeof window.driverRankV43==='function')window.driverRankV43=g=>ENG.winners(g);
  if(typeof window.currentDriverScoreV43==='function')window.currentDriverScoreV43=g=>ENG.currentScore(g).score??75;

  api.installs=(api.installs||0)+1;
  window.FORM_DRIVER_VERTICAL_STRIKE_V235=api;
  return true;
}

// Several legacy FORM layers initialize asynchronously. Re-attach only if a later layer
// replaces one of the final scorer functions; never stack this adjustment on itself.
let ticks=0;
const timer=setInterval(()=>{
  ticks++;
  install();
  if(ticks>=80)clearInterval(timer);
},100);
install();
})();
