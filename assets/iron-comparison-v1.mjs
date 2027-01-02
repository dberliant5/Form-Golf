import {testPriority} from "./test-priority.mjs";
import {additions} from "./release-catalog.mjs";
import {IRON_2026_MATRIX_V1 as data} from "../tests/iron-2026-matrix-v1.mjs";

export const brand = x => x.model.split(" ")[0].replace(/^Ping$/, "PING");
export const brands = [...new Set(data.map(brand))].sort();
export function catalog(history) {
  const clubs = structuredClone(history);
  for(const [maker,name] of additions.irons){
   const list=clubs[maker]??=[];
   if(!list.includes(name))list.push(name);
  }
  for (const x of data) {
    const list = clubs[brand(x)] ??= [];
    const name = x.model.slice(brand(x).length + 1);
    if (!list.some(item => item.toLowerCase() === name.toLowerCase())) list.push(name);
  }
  return clubs;
}

export function eligible(s) {
  return data.filter(x => s.brandMode === "all" ||
    s.brands.includes(brand(x)) === (s.brandMode === "choose" || s.brandMode === "single"));
}

// A separate comparison per goal avoids turning sparse measurements into a composite score.
export function compare(s, goal) {
  const pool = eligible(s);
  const zone = s.strikeSource === "confirmed" && s.strikeConsistency === "consistent"
    && s.strike && !["mid_center","unknown"].includes(s.strike) ? s.strike : null;
  const measures = {
    distance:["carryYd","Carry","yd", -1],
    stopping:["descentDeg","Descent angle","°", -1],
    dispersion:["lateralWidthYd","Left-to-right spread","yd", 1],
    forgiveness:["dispersion95SqFt","Overall shot area","sq ft", 1]
  };
  let [key,label,unit,order] = measures[goal];
  const loss = x => Math.abs(x.zoneCarry?.mid_center - x.zoneCarry?.[zone]);
  if (goal === "forgiveness" && zone && pool.filter(x=>Number.isFinite(loss(x))).length >= 2) {
    [key,label,unit] = ["zoneCarry","Carry difference from center","yd"];
  }
  const value = x => key === "zoneCarry" ? loss(x) : x[key];
  const rows = pool.filter(x => Number.isFinite(value(x)))
    .map(x => ({model:x.model, value:+value(x).toFixed(2), url:x.provenance.metricSource[key]}))
    .sort((a,b) => order*(a.value-b.value) || a.model.localeCompare(b.model));
  // Read the same metric, including the selected strike zone, without
  // admitting the player's excluded club into any ranking or coverage count.
  const name=[s.currentBrand,s.currentIrons].join(" ").toLowerCase();
  const owned=data.find(x=>x.model.toLowerCase()===name);
  const benchmark=owned&&Number.isFinite(value(owned))?
   {model:owned.model,value:+value(owned).toFixed(2),url:owned.provenance.metricSource[key]}:null;
  return {key,label,unit,rows,total:pool.length,benchmark,order};
}

// Order the test session by the golfer's first measurable priority.
// No composite points, imputed numbers or cross-protocol yardage projections.
export function ironReport(s){
 const metrics=s.priorities.map(goal=>({goal,...compare(s,goal)}));
 const primary=metrics.find(m=>m.rows.length>=2);
 const field=eligible(s);
 const names=field.map(c=>c.model);
 const current=names.find(n=>n.toLowerCase()===[s.currentBrand,s.currentIrons].join(" ").toLowerCase());
 const byName=new Map(field.map(x=>[x.model,brand(x)]));
 const seen=new Set();
 const multipleBrands=new Set(byName.values()).size>1;
 const shortlist=[];
 for(const row of primary?.rows||[]){
   const maker=byName.get(row.model);
   if(multipleBrands&&seen.has(maker))continue;
   seen.add(maker);
   shortlist.push(row);
   if(shortlist.length===5)break;
 }
 const first=shortlist[0];
 const alternative=metrics.filter(m=>m!==primary).map(m=>m.rows[0]?.model)
   .find(n=>n && n!==first?.model) || shortlist[1]?.model;
 // Keep the metric leaderboard intact. The test session also needs a head
 // that addresses both goals, or a separate second-goal leader when sparse.
 const pair=pairedTest(metrics);
 const second=metrics.find(m=>m!==primary&&m.rows.length>=2);
 const partner=pair?.model!==first?.model?pair?.model:null;
 // Look for a direct challenger that improves the first metric without
 // losing ground on the second or on a measurable strength the player values.
 const guardGoal=({"Distance":"distance","Stopping power":"stopping","Dispersion":"dispersion"})[s.feedback?.keep];
 const guard=guardGoal&&!metrics.slice(0,2).some(m=>m.goal===guardGoal)?compare(s,guardGoal):null;
 const checks=[...metrics.slice(0,2),...(guard?[guard]:[])];
 const covered=primary===metrics[0]&&metrics.length>=2&&checks.every(m=>m.benchmark&&m.rows.length>=2);
 const protectedPick=covered?primary.rows.find(r=>checks.every((m,i)=>{
   const row=m.rows.find(x=>x.model===r.model);
   if(!row)return false;
   const gain=(m.benchmark.value-row.value)*m.order;
   return i===0?gain>0:gain>=0;
 })):null;
 const protectedTrial=protectedPick?{model:protectedPick.model,checks:checks.map(m=>({
   label:m.label,unit:m.unit,owned:m.benchmark.value,candidate:m.rows.find(x=>x.model===protectedPick.model).value
 }))}:null;
 const next=(protectedPick?.model!==first?.model&&protectedPick?.model)||partner||second?.rows.find(row=>row.value===second.rows[0].value&&row.model!==first?.model)?.model;
 const testOrder=[...new Set([first?.model,next,...shortlist.map(r=>r.model)].filter(Boolean))].slice(0,5);
 // Do not replace the robot leader or a protected second recommendation.
 // Reserve the next open trial for a contrasting result in the same player test.
 const trial=primary&&testPriority("irons",primary.rows.slice(0,10),{goal:primary.goal});
 if(trial&&trial.best.rank>trial.base.rank&&trial.best.value-trial.base.value>=2&&
    trial.best.model!==current&&!testOrder.slice(0,2).includes(trial.best.model)){
   const index=testOrder.indexOf(trial.best.model);
   if(index>=0)testOrder.splice(index,1);
   testOrder.splice(2,0,trial.best.model);
   testOrder.splice(5);
   trial.note="Also test "+trial.best.model+" to check whether the player results hold for you. "+trial.note;
   trial.extra=true;
 }
 const comparisons=first?[primary,...metrics.filter(m=>m!==primary)].slice(0,2).flatMap(metric=>{
   const club=metric.benchmark;
   const candidate=metric.rows.find(row=>row.model===first.model);
   if(!club||!candidate||candidate.model===club.model)return [];
   const advantage=Math.sign((candidate.value-club.value)*metric.order);
   return [{metric,club,candidate,advantage}];
 }):[];
 return {metrics,primary,names,current,shortlist,first,alternative,comparisons,testOrder,pair,protectedTrial,trial};
}

// A second lens on the first two priorities. Compare only heads with both
// measurements. Prefer the smallest worst rank, then the golfer's first choice.
export function pairedTest(metrics){
 const [a,b]=metrics;
 if(!b)return null;
 const intersect=(x,y)=>x.rows.filter(r=>y.rows.some(s=>s.model===r.model));
 const left=intersect(a,b),right=intersect(b,a);
 if(left.length<3)return null;
 const rank=(rows,name)=>rows.findIndex(x=>x.value===rows.find(y=>y.model===name).value)+1;
 const pairs=left.map(({model})=>{
   const ranks=[rank(left,model),rank(right,model)];
   return {model,ranks,count:left.length,worst:Math.max(...ranks)};
 }).sort((x,y)=>x.worst-y.worst||x.ranks[0]-y.ranks[0]);
 return {...pairs[0],tied:pairs.filter(x=>x.worst===pairs[0].worst&&x.ranks[0]===pairs[0].ranks[0]).map(x=>x.model)};
}


