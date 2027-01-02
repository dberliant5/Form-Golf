// Offline, reproducible simulations. No player data or fabricated product metrics.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {guide,pools,questions} from "../assets/fit-guides.mjs";
import {modes} from "../assets/wedge-fit.mjs";
import {brands,eligible,ironReport} from "../assets/iron-comparison-v1.mjs";
const read=file=>readFileSync(new URL("../assets/"+file,import.meta.url),"utf8");
const app=read("app-1.js");
const schemas=runInNewContext(app.slice(0,app.indexOf("let activeCat"))+";fitSchemas");
let seed=82705;
function pick(xs){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 return xs[Math.floor(seed*xs.length/4294967296)];
}
const rank=rows=>rows.map(m=>[m.model,m.score]);
const counts={};
for(const [id,pool] of Object.entries(pools)){
 const qs=questions(id,schemas);
 const seen=new Set();
 for(let n=0;n<3000;n++){
  const a=Object.fromEntries(qs.map(q=>[q.id,pick(q.opts)]));
  const mode=n%4,brand=pool[Math.floor(n/4)%pool.length];
  a.brandMode=modes[mode][0];
  a.brands=mode===0?[]:mode===1?[brand,pick(pool)]:[brand];
  const key=JSON.stringify(a);
  if(seen.has(key))continue;
  seen.add(key);
  try{
   const {models,reason,test,extra}=guide(id,a);
   assert.ok(models.length);
   assert.equal(new Set(models.map(m=>m.model)).size,models.length);
   assert.doesNotMatch([reason,test,extra].join(" "),/undefined|NaN|\[object Object\]/);
   for(const [i,m] of models.entries()){
    const maker=pool.find(b=>m.model.startsWith(b+" "));
    assert.ok(maker&&(!mode||a.brands.includes(maker)===(mode!==2)));
    assert.ok(Number.isFinite(m.score)&&(!i||m.score<=models[i-1].score));
    assert.ok(m.url?.startsWith("https://")&&m.why&&m.risk&&m.drill);
    assert.doesNotMatch([m.why,m.risk,m.drill].join(" "),/undefined|NaN|\[object Object\]/);
   }
   if(id==="gloves"&&a.material==="Value"&&a.weather!=="Wet"){
    assert.equal(new Set(models.filter(x=>x.profile!=="Rain").map(x=>x.score)).size,1);
    assert.match(reason,/comparable prices/);
   }
   if(id==="wedges"&&models[0].factors.Shots.weight===0){
    assert.match(reason,/no specific match/);
    const alt=models.find(x=>x.factors.Shots.weight>0);
    if(alt)assert.ok(reason.includes(alt.model));
   }
   const all=guide(id,{...a,brandMode:modes[0][0],brands:[]}).models;
   // Single-brand wedge results can expose additional grinds.
   const scores=new Map(rank(all));
   for(const m of models)if(scores.has(m.model))assert.equal(m.score,scores.get(m.model));
   if(id==="fairway"){
    const mirror={...a,handedness:a.handedness==="Right-handed"?"Left-handed":"Right-handed",miss:({Left:"Right",Right:"Left"})[a.miss]||a.miss};
    assert.deepEqual(rank(models),rank(guide(id,mirror).models));
   }
   if(id==="ball")assert.deepEqual(rank(models),rank(guide(id,{...a,currentBall:"Other / not sure"}).models));
   if(id==="gloves"&&(a.weather==="Wet"||a.material==="Wet-weather grip")&&models.some(m=>m.profile==="Rain"))assert.equal(models[0].profile,"Rain");
  }catch(e){throw Error(id+" "+key+" "+e.message,{cause:e})}
 }
 counts[id]=seen.size;
}
const goals=["distance","stopping","dispersion","forgiveness"];
let irons=0;
for(const brand of brands)for(const brandMode of ["single","exclude"])for(const strike of ["mid_toe","mid_heel","high_toe","low_center","unknown"])for(const strikeSource of ["confirmed","guess"])for(const strikeConsistency of ["consistent","unknown"])for(const goal of goals){
 const s={brandMode,brands:[brand],strike,strikeSource,strikeConsistency,priorities:[goal,...goals.filter(x=>x!==goal)]};
 const allowed=new Set(eligible(s).map(x=>x.model));
 const r=ironReport(s);
 for(const metric of r.metrics){
  if(metric.key==="zoneCarry")assert.ok(strikeSource==="confirmed"&&strikeConsistency==="consistent"&&strike!=="unknown");
  for(const [i,row] of metric.rows.entries()){
   assert.ok(allowed.has(row.model)&&Number.isFinite(row.value)&&row.url.startsWith("https://"));
   if(i)assert.ok((row.value-metric.rows[i-1].value)*metric.order>=0);
  }
 }
 assert.equal(r.first?.model,r.primary?.rows[0].model);
 irons++;
}
counts.irons=irons;
console.log("PASS simulated fitting inputs",JSON.stringify(counts));
// Exercise the production vertical layer independently of the full browser engine.
const engine={scoreOne:()=>({overall:null}),winners:()=>[],currentScore:()=>({})};
const window={FORM_DRIVER_ENGINE_V80:engine};
runInNewContext(read("driver-vertical-strike-v235.js"),{window,setInterval:()=>0});
const V=window.FORM_DRIVER_VERTICAL_STRIKE_V235;
let cases=0;
for(const name of Object.keys(V.zones)){
 const [brand,model]=name.split("|");
 for(const strike of ["toe","center","heel","varied"])for(const strikeVertical of ["high","middle","low","unknown"])for(const strikeSource of ["confirmed","repeated","unknown"])for(const strikeConsistency of ["mostly","tends","unknown",undefined]){
  const g={strike,strikeVertical,strikeSource,strikeConsistency};
  const ev=V.verticalEvidence({brand,model},g);
  const eligible=strike==="toe"&&strikeVertical!=="unknown"&&strikeSource!=="unknown"&&["mostly","tends"].includes(strikeConsistency);
  assert.equal(ev.eligible,eligible);
  if(!eligible)assert.equal(ev.adjustment,0);
  assert.equal(engine.scoreOne({brand,model},g).overall,null);
  cases++;
 }
}
console.log("PASS driver evidence cases",cases);
