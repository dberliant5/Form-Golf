// These rules set practice order only. They never create or change an equipment score.
// Inputs are the existing eligible shortlist, FORM fit factors and this golfer's results.
export function driverTrial(rows,reference,priority,impact={}){
 const field=rows.filter(x=>x.model&&x.model!==reference);
 const first=field[0];
 if(!first||!Number.isFinite(first.score))return null;
 const off=impact.source==="confirmed"&&["mostly","tends"].includes(impact.frequency)&&
  (["toe","heel"].includes(impact.side)||["high","low"].includes(impact.height));
 const focus=priority==="distance"?"Distance":off?"Forgiveness":"Dispersion";
 const protect=["Distance","Dispersion","Forgiveness","Launch","Spin Control"];
 if(off)protect.push("Ball Speed Retention");
 const factors=r=>Object.fromEntries((r.factors||[]).filter(pair=>Array.isArray(pair)&&Number.isFinite(pair[1])));
 const base=factors(first);
 // Only suggest another head within FORM's existing close-fit tier. Require a
 // clear modeled contrast and no material drop in supporting factors.
 const eligible=field.slice(1).filter(r=>Number.isFinite(r.score)&&Math.abs(first.score-r.score)<1.25)
  .map(row=>({row,f:factors(row)}))
  .filter(({f})=>f[focus]-base[focus]>=4&&protect.every(k=>f[k]-base[k]>=
    (off&&["Forgiveness","Ball Speed Retention"].includes(k)?0:-2)))
  .sort((a,b)=>b.f[focus]-a.f[focus]);
 if(!eligible.length)return null;
 const model=eligible[0].row.model;
 const why=focus==="Distance"?"distance potential":focus==="Forgiveness"?"forgiveness on your usual miss":"directional control";
 return {model,note:"Try "+model+" first for "+why+". It’s close to "+first.model+" overall and rates higher on that FORM factor. Check both on the same target."};
}

const isCount=n=>Number.isInteger(n)&&n>=0&&n<=10;
const valid=r=>r&&isCount(r.a)&&isCount(r.b);
const generic=name=>!name||/^(?:current driver|my current |another |other \/|not sure|i don.t know)/i.test(name);
const key=(id,a,b,g)=>JSON.stringify([id,a,b,g]);
function rounds(tests,id,a,b,g){
 const list=[];
 for(const flip of [false,true]){
  const r=tests[key(id,flip?b:a,flip?a:b,g)];
  for(const x of [r,r?.previous]){
   if(!valid(x)||!Number.isFinite(Date.parse(x.date)))continue;
   list.push({date:Date.parse(x.date),margin:flip?x.a-x.b:x.b-x.a,record:x});
  }
 }
 return list.sort((a,b)=>b.date-a.date);
}
export function sameSetup(a,b){
 return a?.monitor?.width===b?.monitor?.width&&a?.monitor?.landmark===b?.monitor?.landmark;
}
export function personalTrial(tests,id,ref,models,goal,goals,now=Date.now()){
 if(!tests||generic(ref)||!goals.includes(goal))return null;
 const recent=r=>r.date<=now&&now-r.date<=180*86400000;
 const options=[];
 for(const model of models){
  if(model===ref||generic(model))continue;
  const read=g=>rounds(tests,id,ref,model,g).filter(recent);
  const results=read(goal);
  const last=results[0];
  if(!last||last.margin<2)continue;
  // A correction or two quick rounds in one session cannot earn priority.
  const prior=results.find(x=>last.date-x.date>=86400000);
  if(!prior)continue;
  const sample=results.slice(0,results.indexOf(prior)+1);
  if(sample.some(x=>!sameSetup(x.record,last.record)))continue;
  if(sample.some(x=>x.margin<2||x.record.monitor?.tradeoff))continue;
  if(goals.some(g=>g!==goal&&read(g).some(x=>x.margin<0)))continue;
  options.push({model,margin:Math.min(...sample.map(x=>x.margin))});
 }
 // Avoid ranking unrelated trials by their raw totals. Keep fitting order.
 const lead=options[0];
 if(!lead)return null;
 return {model:lead.model,note:"Retest "+lead.model+" first. Against "+ref+", it gave you at least "+lead.margin+" more successes out of 10 in two sessions at least a day apart. Goal · "+goal+"."};
}

// A ten-shot sample is descriptive only. Keep every miss and use the median
// for typical carry, so one unusually long shot cannot drive the result.
export function shotSummary(text,width,landmark){
 if(!Number.isFinite(width)||width<=0||!Number.isFinite(landmark)||landmark<0)return null;
 const lines=text.trim().split(/[;\n]+/);
 if(lines.length!==10)return null;
 const shots=[];
 for(const line of lines){
  const pair=line.trim().match(/^(\d+(?:\.\d+)?)(?:\s*,\s*|\s+)([+-]?\d+(?:\.\d+)?)$/);
  if(!pair)return null;
  const carry=Number(pair[1]),side=Number(pair[2]);
  if(!Number.isFinite(carry)||!Number.isFinite(side)||carry>500||Math.abs(side)>500)return null;
  shots.push({carry,side});
 }
 const left=shots.filter(x=>x.side< -width/2).length;
 const right=shots.filter(x=>x.side>width/2).length;
 const inPlay=10-left-right;
 const success=shots.filter(x=>Math.abs(x.side)<=width/2&&(!landmark||x.carry>landmark)).length;
 const sorted=shots.map(x=>x.carry).sort((a,b)=>a-b);
 return {typical:Math.round((sorted[4]+sorted[5])*5)/10,left,right,inPlay,success};
}
export function monitorRead(a,b,width,landmark){
 const ref=shotSummary(a,width,landmark),chall=shotSummary(b,width,landmark);
 if(!ref||!chall)return null;
 const yards=Math.round((chall.typical-ref.typical)*10)/10;
 const hits=chall.inPlay-ref.inPlay;
 const tradeoff=hits*yards<0;
 const detail=x=>x.typical+" yd median · "+x.inPlay+"/10 in play · "+x.left+" left / "+x.right+" right outside target";
 return {width,landmark,ref,chall,tradeoff,summary:"Reference · "+detail(ref)+"\nChallenger · "+detail(chall)+"\n"+
  (tradeoff?"Carry and accuracy favor different drivers. Repeat before switching. ":"")+"Target width · "+width+" yd"+(landmark?" · Carry past "+landmark+" yd":"")};
}
