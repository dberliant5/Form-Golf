// A profile can suggest a comparison without isolating the cause of a miss.
// Keep this decision separate from scores and from the saved test counts.
export function isolateMiss(id,a={}){
 const rule=(title,basis,check)=>({title,basis,check});
 if(id==="fairway"&&["Thin contact","Heavy contact","Contact varies"].includes(a.contact)&&["Too low","Too high"].includes(a.flight))
  return rule("Check contact before loft","Mishits can change launch. We’ve left height out of the ranking until you check flight on solid strikes.","Compare height on solid strikes from the same lie before changing loft.");
 if(id==="putter"&&["Start line","Short putts","Everything varies"].includes(a.miss)&&["Push","Pull","Both ways"].includes(a.start)){
  if(a.evidence!=="Gate or measured data")
   return rule("Verify the start line","A missed putt can reflect the read, aim or stroke. The finish alone can’t tell you which.","On a straight six-footer, use a gate a foot ahead. Count clean starts separately from makes.");
  return rule("Separate aim from delivery","You’ve checked the start line. A push or pull alone can’t tell you which neck to buy.","Check face aim at address with a mirror, then roll through a gate. Compare heads at the same length and pace.");
 }
 if(id==="ball"&&a.priority?.startsWith("Driver")&&["Feels low","Feels high"].includes(a.driverSpin))
  return rule("Verify flight before changing balls","You estimated spin by feel. Strike and launch can also change flight.","Alternate balls with one driver and tee height. Compare carry and misses on similar strikes. Check spin on a monitor if available.");
 if(id==="irons"){
  const goal=a.priorities?.[0];
  if(goal==="forgiveness"&&(a.strikeSource!=="confirmed"||a.strikeConsistency!=="consistent"||!a.strike||a.strike==="unknown"))
   return rule("Map your strike first","A broad dispersion result can’t show how a particular miss performs for you.","Mark your 7-iron face with impact tape or spray. Compare carry on center strikes and your most common miss.");
  if(goal==="dispersion"&&["left","right","both"].includes(a.direction)){
   if(a.start===a.direction&&a.curve==="straight")
    return rule("Check aim before changing irons","Your shots start "+a.direction+" and stay there. A tighter group could still miss the target.","Set an alignment stick on the ground parallel to your target. Check starting direction and dynamic lie before changing heads.");
   if(a.start==="straight"&&["hook","draw","fade","slice"].includes(a.curve))
    return rule("Separate curve from start line","You start near target and curve away. A tighter grouping alone doesn’t show that a head corrects the curve.","Mark face contact. Compare how far centered shots curve from the same start line with each 7-iron.");
  }
 }
 return null;
}

function driverCheck(a){
 const hit=a.impact;
 if(!hit)return "";
 const off=["toe","heel"].includes(hit.side)||["high","low"].includes(hit.height);
 if(!off)return "";
 if(hit.source!=="confirmed"||hit.frequency!=="mostly")
  return "Mark the face with impact spray. Keep tee height fixed and check whether the same miss repeats before changing heads.";
 const spot=[["high","low"].includes(hit.height)?hit.height:"",["toe","heel"].includes(hit.side)?hit.side:""].filter(Boolean).join(" ");
 return "Alternate drivers at the same tee height. Compare "+(a.priority==="distance"?"carry":"fairways hit")+" on "+spot+" strikes separately from center strikes.";
}

// Keep the first exercise and the scorecard on the same goal. Scores and
// per-trait weights stay in their original fitting's units.
export function firstTest(id,a={}){
 switch(id){
 case "driver":{
  const check=driverCheck(a);
  const task=a.priority==="distance"?
   [1,"Carry past the same landmark and stay in play. Compare typical carry, including mishits.","Distance","Dispersion","Forgiveness"]:
   [0,"Pick a fairway-width target. Count drives inside it and check how much carry you keep on misses.","Dispersion","Forgiveness","Distance"];
  if(check)task[1]=check;
  return task;
 }
 case "irons":{
  const goal=a.priorities?.[0];
  if(goal==="stopping")return [1,"Use the same approach and count shots that stay on the green after rollout.","Descent angle"];
  const check={distance:"Compare typical carry and check the gap to your next iron.",dispersion:"Record misses on both sides, including the widest ones.",forgiveness:"Separate center strikes from your usual misses and compare the two groups."};
  return [0,"Mark a landing window for your 7-iron. "+(check[goal]||"Count shots inside it."),a.primary];
 }
 case "wedges":
  if(a.shots==="Bunkers")return [1,"From "+({"Soft / fluffy":"soft sand","Firm / shallow sand":"firm sand"}[a.bunker]||"your usual bunker")+", count first attempts that clear the lip and stay on the green. Compare the same loft where possible.","Shots","Turf","Delivery"];
  if(a.shots==="Full swings")return [2,"Pick a carry window between your neighboring clubs. Count full swings landing inside it, then check for overlap.","Shots","Delivery","Turf"];
  if(a.shots==="Chips"||(a.shots==="All-around versatility"&&a.play?.second==="Chips"&&!a.skip?.includes("chips")))return [0,"Chip from the same lie to a marked circle. Count finishes inside it and compare rollout.","Turf","Delivery"];
  if(a.shots==="All-around versatility"&&a.skip?.length)return [0,"Alternate the shots you use with this wedge. Pick a target for each and compare results shot by shot.","Shots","Turf","Delivery"];
  if(!a.skip?.includes("pitch")&&["Rolls too far","Stops too soon","Unpredictable"].includes(a.play?.reaction))
   return [3,"Use the same ball and landing spot. Mark a finish window and count pitches that land on target and stop inside it.","Shots","Turf","Delivery"];
  return [0,"Mark a circle around the hole. Compare finishes "+(a.shots==="Open-face shots"?"with the face open":"on pitches")+" from "+({"Firm / tight":"tight lies","Soft / lush":"soft turf"}[a.conditions]||"your usual lies")+". Count heavy and thin misses too.","Shots","Turf","Delivery"];
 case "fairway":
  if(a.role==="Hold more greens")return [1,"Hit the same approach with each club. Count balls that remain on the green after rollout.","Flight","Shape"];
  if(a.lie==="Tee")return [2,"Set a fairway-width target. Count tee shots in play and compare carry on your usual miss.","Bias","Shape"];
  return [0,"Measure your neighboring clubs first. From "+a.lie.toLowerCase()+", count shots that carry into the gap.","Shape","Flight"];
 case "ball":
  return ({
   "Driver distance":[3,"Choose a carry landmark. Count drives that clear it and stay in play.","Driver carry","Driver spin"],
   "Iron consistency":[1,"Use one iron into the same green. Count greens hit and compare the range of carries.","Iron spin","Iron launch"],
   "Approach stopping power":[1,"Aim at the same landing spot. Compare rollout and count shots that stay on the green.","Iron spin","Iron launch"],
   "Greenside control":[2,"Chip from the same lie. Count finishes inside a marked circle and compare rollout.","Pitch spin"],
   "Feel":[2,"Alternate chips with the logos turned away. Pick the response you prefer, then compare finishes inside a circle.","Feel","Pitch spin"],
   "Value":[0,"Count drives in play, then compare local prices and typical rounds per ball before buying.","Value"]
  })[a.priority]||[0,"Use one fairway-width target. Count drives in play and record misses on both sides.","Driver spin","Driver launch"];
 case "bags":return [0,"", "Use","Dividers","Weight","Pockets","Rain"];
 case "gloves":return [0,"","Use","Weather"];
 case "apparel":return [0,(a.width==="No trouble"?"Walk in both pairs with the same socks.":"Check pressure at the "+a.width.toLowerCase()+" after walking in both pairs.")+" "+(a.shoe==="Traction"?"Make three controlled turns on grass and check for slipping.":a.shoe==="Waterproofing"?"Confirm waterproof coverage on the exact version.":"Compare heel lift and toe room on a slope."),a.shoe==="Waterproofing"?"Rain":a.width==="No trouble"?"Sole":"Fit","Sole","Rain"];
 default:return [0,""];
 }
}

// Use earned points rather than coarse trait labels. Two "matches" can
// earn different points, and one shared tag can affect two criteria.
export function wedgeContrast(left,right){
 if(!left?.points||!right?.points||left.unscored||right.unscored||!left.possible||left.possible!==right.possible)return "";
 const name=m=>m.baseline||m.current?"Your wedge":m.model;
 const parts=[];
 const equal=left.score===right.score;
 const sameGrade=left.factors?.["Fit grade"]?.value;
 if(equal)parts.push("Tied at "+left.score+" of "+left.possible+" fit points.");
 else{
  const [high,low]=left.score>right.score?[left,right]:[right,left];
  if(sameGrade&&sameGrade===right.factors?.["Fit grade"]?.value)parts.push("Both grade "+sameGrade+".");
  parts.push(name(high)+" leads "+high.score+" to "+low.score+" on fit.");
 }
 const gains=(a,b)=>["Shots","Turf","Delivery"].flatMap(k=>{
  const n=a.points[k][0]-b.points[k][0];
  return n>0?[k.toLowerCase()+" (+"+n+")"]:[];
 });
 for(const [a,b] of [[left,right],[right,left]]){
  const wins=gains(a,b);
  if(wins.length)parts.push(name(a)+" earns more for "+wins.join(" and ")+".");
  if(a.adjustment<0)parts.push(name(a)+" loses "+Math.abs(a.adjustment)+" for fixed set spacing.");
 }
 if(equal&&parts.length===1)parts.push("The same traits earned the same points.");
 const own=[left,right].find(m=>m.baseline||m.current);
 if(equal&&left.points.Shots[0]!==right.points.Shots[0]){
  parts.push("The main shot sets the test order.");
 }else if(equal&&!!left.secondMatch!==!!right.secondMatch){
  const extra=left.secondMatch?left:right;
  parts.push(name(extra)+" also matches "+extra.secondMatch.toLowerCase()+" in the profile. That sets the test order without changing the grade.");
 }
 if(left.builds&&right.builds){
  const shared=left.builds.find(x=>right.builds.some(y=>y.loft===x.loft));
  if(!left.builds.length||!right.builds.length)parts.push("Confirm both lofts before comparing soles.");
  else if(!shared)parts.push("No shared loft here. Check carry first, since changing loft also changes the comparison.");
  else{
   const atLoft=m=>m.builds.filter(x=>x.loft===shared.loft).map(x=>x.bounce.toLowerCase()).join(" or ");
   const x=atLoft(left),y=atLoft(right);
   if([x,y].some(s=>s.includes("unverified")))parts.push("Confirm bounce at "+shared.loft+"° before comparing soles.");
   else if(x===y)parts.push("Both list "+x+" at "+shared.loft+"°. Compare contact from the same lie.");
   else parts.push(name(left)+" has "+x+" at "+shared.loft+"°. "+name(right)+" has "+y+". Compare contact on the same lie.");
  }
 }
 if(own&&own.score>=Math.max(left.score,right.score))parts.push("Keep yours unless the other wedge wins repeatedly on your priority shot.");
 return parts.join(" ");
}

export function contrast(id,left,right,task){
 if(id==="wedges"){
  const read=wedgeContrast(left,right);
  if(read)return read;
 }
 const keys=[...new Set([...task.slice(2),...Object.keys(left.factors||{}),...Object.keys(right.factors||{})])].filter(k=>k&&k!=="Fit score");
 const shared=keys.map(k=>({k,x:left.factors?.[k],y:right.factors?.[k]})).filter(({x,y})=>x?.value!=null&&y?.value!=null);
 const different=shared.filter(({x,y})=>String(x.value)!==String(y.value));
 const rated=different.filter(({x,y})=>Number.isFinite(x.weight)&&Number.isFinite(y.weight)&&x.weight!==y.weight);
 const first=rated[0];
 const second=first&&rated.find(({x,y})=>(x.weight>y.weight)!==(first.x.weight>first.y.weight));
 const tied=Number.isFinite(left.score)&&left.score===right.score;
 const prefix=left.unscored&&right.unscored?"These models are unranked. ":tied?(id==="irons"?"These irons tie on the ranking measurement. ":"These options tie on overall fit. "):"";
 const describe=({k,x,y})=>{
  const [head,high,low]=x.weight>y.weight?[left,x,y]:[right,y,x];
  if(id==="driver")return head.model+" scores higher for "+k.toLowerCase()+" in the fit model ("+high.value+" vs "+low.value+").";
  if(id==="irons")return k+" favors "+head.model+" ("+high.value+" vs "+low.value+").";
  if(id==="apparel"&&k==="Fit")return head.model+" has the stronger match on shoe features ("+high.value+" vs "+low.value+").";
  if(id==="ball")return head.model+" is closer to your modeled "+k.toLowerCase()+" target ("+high.value+" vs "+low.value+").";
  return head.model+" is closer on "+k.toLowerCase()+" ("+high.value+" vs "+low.value+").";
 };
 if(first)return prefix+describe(first)+(second?" "+describe(second):"");
 if(different.length){
  const {k,x,y}=different[0];
  return prefix+"Compare "+k.toLowerCase()+" in person ("+x.value+" vs "+y.value+"). This difference alone doesn’t establish an advantage.";
 }
 if(!shared.length)return prefix+"These models lack a shared measurement. Compare them under the same conditions.";
 return prefix+"The shared traits shown here are alike. "+(id==="ball"?"Test bands can hide small differences. ":"")+"Use the same test to separate them.";
}

// Optional experiments only. These never feed the model scores or saved test counts.
export function techniqueTrial(id,a={},shot){
 if(a.feedback?.change==="Nothing — just comparing")return "";
 const aim="Pick a spot just ahead of the ball on your intended line. Aim the face there before setting your feet. Alternate with your usual setup and count starts on line.";
 if(id==="driver"){
  const hit=a.impact;
  if(hit?.source!=="confirmed"||hit.frequency!=="mostly"||!["high","low"].includes(hit.height))return "";
  return "With your driver, alternate your usual tee height with a slightly "+(hit.height==="high"?"lower":"higher")+" tee. Keep ball position fixed. Check the impact marks and see whether you gain control without losing carry.";
 }
 if(id==="irons"){
  if(!a.currentBrand||a.currentBrand==="No current set")return "";
  return ["left","right"].includes(a.start)&&a.start===a.direction&&a.curve==="straight"?aim:"";
 }
 if(!a.baseline||a.baseline==="I don’t have one")return "";
 if(id==="putter"){
  if(["Speed control","Long putts"].includes(a.miss)){
   if(!["Usually short","Usually long"].includes(a.pace))return "";
   return "On the same long putt, try a slightly "+(a.pace==="Usually short"?"longer":"shorter")+" backstroke at your usual tempo. Alternate with your normal stroke and compare the distance left to the hole.";
  }
  if(["Push","Pull"].includes(a.start)&&a.evidence==="Gate or measured data")return aim;
 }
 if(id==="fairway"&&a.lie==="Fairway"&&["Heavy contact","Thin contact"].includes(a.contact))
  return "On level grass, make a rehearsal swing that brushes the turf just beyond the ball position. Alternate shots with and without that rehearsal. Count clean strikes and compare carry.";
 if(id==="wedges"&&shot&&["full","pitch","chips","open"].includes(shot.key)){
  if(["Starts left","Starts right"].includes(shot.miss))return aim;
  if(!["pitch","chips"].includes(shot.key))return "";
  if(["Lands short","Lands long"].includes(shot.miss))
   return "Keep the same landing target and tempo. Try a slightly "+(shot.miss==="Lands short"?"longer":"shorter")+" backswing. Alternate with your usual swing and compare first bounces, even if the balls finish together.";
  if(["Too little rollout","Too much rollout"].includes(shot.miss))
   return "On the same green, keep your usual shot and move the landing target a little "+(shot.miss==="Too little rollout"?"closer to the hole":"farther from the hole")+". Alternate targets and compare finishes on shots that land where you planned.";
 }
 return "";
}
