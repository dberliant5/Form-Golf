import {groups} from "./field-data.mjs";
import {preselect} from "./field-compare.mjs";

// Rank a published measurement only inside its own test. Midranks for ties,
// using whole yards/degrees to avoid distinguishing on hundredths alone.
// This is a test-order heuristic, not a confidence level or projected gain.
export function fieldRank(group,index,column){
 const value=Math.round(group.rows[index][column]);
 const values=group.rows.map(r=>Math.round(r[column]));
 const below=values.filter(v=>v<value).length;
 const tied=values.filter(v=>v===value).length;
 return Math.round(100*(below+tied/2)/values.length);
}
export function testPriority(category,rows,profile={}){
 const lead=rows[0];
 if(!lead||lead.unscored||rows.length<2)return null;
 let column=1,cohorts=groups.filter(g=>g.category===category),eligible=rows;
 if(category==="driver"){
   // Same 1.25-point tier as the driver report. Never infer accuracy from carry.
   if(profile.priority!=="distance")return null;
   const mph=profile.speed;
   const key=!Number.isFinite(mph)||mph<=0||mph===105?"drivers":mph<90?"slow":mph<105?"mid":"high";
   cohorts=cohorts.filter(g=>g.id===key);
   eligible=rows.filter(r=>Math.abs(lead.score-r.score)<1.25);
 }else if(category==="fairway"){
   if(profile.contact!=="Clean contact"||profile.gap==="Under 15 yd"||profile.gap==="Not sure")return null;
   if(profile.role==="Hold more greens")column=6;
   else if(profile.role!=="Below my driver"||profile.lie!=="Tee")return null;
   eligible=rows.filter(r=>r.score===lead.score&&r.profile===lead.profile);
 }else if(category==="irons"){
   if(profile.goal==="stopping")column=6;
   else if(profile.goal!=="distance")return null;
 }else return null;
 for(const g of cohorts){
   const matches=eligible.map(r=>({model:r.model,i:preselect(g,[r.model])[0]}));
   if(matches[0]?.i==null)continue;
   const unique=matches.filter(({i},n)=>i!=null&&matches.findIndex(m=>m.i===i)===n);
   if(unique.length<2)continue;
   const scored=unique.map(({model,i})=>{
     const rank=fieldRank(g,i,column);
     const fit=rows.find(r=>r.model===model).score;
     // Maximum spread equals one close-fit tier. The base score stays
     // intact for ownership, upgrade and cross-model comparisons.
     const weight=category==="driver"?1.25:category==="fairway"?0.5:0;
     const priority=weight?Math.round(100*(fit+weight*(rank-50)/100))/100:rank;
     return {model,value:g.rows[i][column],rank,priority};
   });
   const base=scored[0];
   const best=scored.slice(1).sort((a,b)=>b.priority-a.priority)[0];
   const unit=column===6?"°":" yd";
   const metric=column===6?"descent angle":"carry";
   // Require two whole yards or degrees before switching the first test.
   // A missing runner-up must never lose its place just for lacking data.
   const promote=category!=="irons"&&best.value-base.value>=2&&best.priority>base.priority&&best.rank>base.rank&&
     matches.slice(0,matches.findIndex(m=>m.model===best.model)).every(m=>m.i!=null);
   const order=promote?[best.model,...rows.filter(r=>r.model!==best.model).map(r=>r.model)]:rows.map(r=>r.model);
   const note=(promote?"Test "+best.model+" first among close fits. ":"")+
    base.model+" averaged "+base.value+unit+" and "+best.model+" averaged "+best.value+unit+" for "+metric+". "+
    (column===6?"Check actual rollout with your usual ball.":"Check carry on your own typical strikes.");
   return {id:g.id,group:g.label,url:g.url,metric,base,best,promote,order,note};
 }
 return null;
}
