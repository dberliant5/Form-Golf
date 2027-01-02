// FORM 14.11.8 candidate — evidence-backed vertical strike adjustment
// Narrow scope: exact toe-zone evidence only. Missing evidence is neutral, never penalized.
(function(){
'use strict';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const r1=v=>Math.round((Number(v)||0)*10)/10;
const modelName=value=>String(value||'').trim().replace(/\s*\(20\d{2}\)$/,'').trim();
function key(p){
  const model=modelName(p?.model);
  if(p?.brand==='PING'&&/^G(400|440) max$/i.test(model))return 'PING|'+model.toUpperCase();
  return `${p?.brand||''}|${model}`;
}

// Directly comparable 95-mph Golf Laboratories toe-zone carry data.
// Values are test inputs, not FORM scores. No inferred/imputed cells.
const tm="https://www.golfdigest.com/story/taylormade-qi4d-driver-robotic-testing-analysis";
const callaway="https://www.golfdigest.com/story/callaway-driver-robotic-testing-forgiveness-analysis";
function measured(sourceUrl,center,high,middle,low){
  return {sourceUrl,center,toe:{high,middle,low},source:'Golf Digest / Golf Laboratories 95-mph 9-zone robot testing'};
}
const ping="https://www.golfdigest.com/story/ping-g400-driver-cult-classics-robotic-testing";
const ZONES={
  'PING|G400':measured(ping,221.1,218.5,217.2,206.3),
  'PING|G400 MAX':measured(ping,224.1,220.2,221.2,210.9),
  'PING|G440 MAX':measured(ping,227.9,224.7,225.9,216.1),
  'TaylorMade|Qi10':measured(tm,220.9,221.8,215.8,208.8),
  'TaylorMade|Qi35':measured(tm,226.9,218.3,221,211.3),
  'TaylorMade|Qi4D':measured(tm,222.2,223.6,225.8,211.3),
  'TaylorMade|Qi10 LS':measured(tm,224,228.3,226.7,208.8),
  'TaylorMade|Qi35 LS':measured(tm,228.4,216.1,219.8,214.9),
  'TaylorMade|Qi4D LS':measured(tm,222.8,206.6,218.6,207.4),
  'TaylorMade|Qi10 Max':measured(tm,221,222.5,214.5,201.2),
  'TaylorMade|Qi35 Max':measured(tm,225.9,217.5,221.3,212.4),
  'TaylorMade|Qi4D Max':measured(tm,220,214.3,218.2,210.6),
  'Callaway|Ai Smoke Max':measured(callaway,224.6,217.1,220.3,212.8),
  'Callaway|Elyte':measured(callaway,228.6,225.7,227.2,214.2),
  'PING|G440 K':{sourceUrl:"https://www.golfdigest.com/story/ping-g400-driver-cult-classics-robotic-testing",center:226.7,toe:{high:223.6,middle:228.3,low:213.6},source:'Golf Digest / Golf Laboratories 95-mph robot toe-zone testing'},
  'Cobra|OPTM MAX-K':{sourceUrl:"https://www.golfdigest.com/story/cobra-optm-driver-testing-robotic-analysis-2026",center:221.4,toe:{high:208.5,middle:203.7,low:199.9},source:'Golf Digest / Golf Laboratories 95-mph 9-zone robot testing'}
};

function consistencyScale(g){
  const c=String(g?.strikeConsistency||'unknown').toLowerCase();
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
    reason:`At 95 mph, the robot carried the ball ${zone} yards on a ${vertical} toe strike and ${evidence.center} yards at center. ${delta===0?'Carry matched center.':Math.abs(delta)+' yards '+(delta>0?'longer':'shorter')+' than center.'} Compare that pattern with your own strikes.`
  };
}

function apply(detail,p,g){
  if(!detail||typeof detail!=='object'||detail.verticalStrikeEvidence)return detail;
  const ev=verticalEvidence(p,g);
  if(!Number.isFinite(detail.overall)||!ev.eligible||!ev.adjustment)return {...detail,verticalStrikeEvidence:ev};
  const overall=r1(clamp(detail.overall+ev.adjustment,45,99.2));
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
      const model=g?.currentClub?.model;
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
