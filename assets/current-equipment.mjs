import {contrast,isolateMiss} from "./fit-decisions.mjs";
// A golfer's own equipment remains a reference even outside the shopping filter.
export const none="I don’t have one", other="Other / not sure";
const topics={
 putter:["putter",["Start line","Pace on long putts","Feel at impact","Head shape","Alignment marks","Short putts"]],
 fairway:["fairway wood or hybrid",["Carry gap","Height","Contact from grass","Control off the tee"]],
 wedges:["most-used wedge",["Full-shot gaps","Turf contact","Bunker play","Open-face shots"]],
 ball:["golf ball",["Driver flight","Iron stopping power","Greenside control","Feel at impact"]],
 apparel:["pair of golf shoes",["Walking comfort","Traction","Heel fit","Toe room"]],
 bags:["golf bag",["Carrying comfort","Storage","Club access","Cart fit"]],
 gloves:["golf glove",["Grip","Feel","Fit","Durability"]],
 irons:["iron set",["Carry consistency","Distance","Stopping power","Dispersion","Turf contact","Feel"]]
};
const drills={
 putter:["Count starts through a gate on ten straight six-foot putts.","Measure the average leave from 25 feet.","Use the same ball and compare sound and feedback on center and toe strikes.","Set each head behind the ball five times and check how consistently you aim.","Aim at a straight line, then check face alignment with a mirror.","Count makes on ten putts from three feet with each putter."],
 fairway:["Compare median carry with both neighboring clubs.","Compare landing and rollout into the same target.","Count clean strikes from ten fairway lies.","Count tee shots that finish inside the same target corridor."],
 wedges:["Measure the gap to your pitching wedge on full shots.","Compare heavy and thin strikes from a tight lie.","Count first attempts that finish on the green from the same bunker.","Compare landing and rollout from a short-sided lie."],
 ball:["Compare peak flight and dispersion with driver.","Compare first landing and rollout with a 7-iron.","Chip to one landing spot and measure release.","Alternate putts and short pitches to compare sound and feel."],
 apparel:["Walk the same route in each pair with your usual socks.","Check grip through a full turn on a slope.","Check heel lift on an incline.","Check toe pressure on the downhill walk."],
 bags:["Walk five minutes with the same load.","Pack the same layers and rain gear.","Pull and replace your largest grips with the bag full.","Check pocket access with the cart strap tightened."],
 gloves:["Compare grip pressure with a damp handle.","Compare thickness around the same grip.","Check fingertip and palm bunching at full grip.","Compare palm wear after the same number of practice sessions."],
 irons:["Compare the spread of ten carries, including mishits.","Compare median carry at similar lofts.","Check rollout on the same green.","Compare the width of each shot group.","Compare divot depth and heavy strikes from grass.","Use the same ball for center and off-center contact."]
};
export const prompt=id=>({
 wedges:"Which wedge do you use most often?",
 apparel:"Which golf shoes do you wear?",
 bags:"Which golf bag do you use?",
 irons:"Which irons do you play?"
})[id]||"Which "+topics[id][0]+" do you use now?";
export function longClubLabel(name,type){
 if(/ (Hybrid|Rescue|Fairway)$/i.test(name))return name;
 return (name==="PING G440 Max"?"PING G440 MAX":name)+(type==="hybrid"?" Hybrid":" Fairway");
}
export function equipmentList(id,history,models,legacy){
 const entries=new Set();
 for(const key of ({fairway:["fairway","hybrid"],putter:["putters"],ball:["balls"]}[id]||[id])){
  for(const [brand,list] of Object.entries(history[key]||{})){
   if(!brand.startsWith("Other"))for(const name of list)if(!name.startsWith("Other")){
     const label=brand+" "+name;
     entries.add(id==="fairway"?longClubLabel(label,key):label);
     if(legacy===label)entries.add(label);
   }
  }
 }
 return [...new Set([...entries,...models])].sort((a,b)=>a.localeCompare(b)).concat(other,none);
}
export function choices(id){
 const traits=topics[id][1];
 return {keep:[...traits,"Nothing in particular","Not sure"],change:[...traits,"Nothing — just comparing","Not sure"],
 ...(id==="putter"?{shape:["Blade","Mid-mallet","Large mallet","Not sure"],impact:["Too soft","About right","Too firm","Inconsistent","Not sure"]}:{})};
}
export function clean(id,values={}){
 const result={};
 for(const [k,opts] of Object.entries(choices(id)))if(opts.includes(values?.[k]))result[k]=values[k];
 if(result.keep===result.change)delete result.keep;
 return result;
}
export function feedback(id,values={},hidden=false){
 const traits=topics[id][1];
 const groups=[["keep","What works best?"],["change","What would you like to improve?"]];
 return `<div id="feedback" ${hidden?"hidden":""}><p>Optional · Pick one per question. Tap again to clear.</p>
 ${groups.map(([key,label])=>`<fieldset><legend>${label}</legend><div class="feedbackOptions">
 ${traits.concat(key==="change"?["Nothing — just comparing"]:[]).map(v=>`<button type="button" data-feedback="${key}" value="${v}" aria-pressed="${values?.[key]===v}">${v}</button>`).join("")}
 </div></fieldset>`).join("")}</div>`;
}
export function bindFeedback(root,values){
 const box=root.querySelector("#feedback");
 if(!box)return;
 const buttons=box.querySelectorAll("button[data-feedback]");
 function update(){
   for(const b of buttons){
     const key=b.dataset.feedback;
     b.disabled=values[key==="keep"?"change":"keep"]===b.value;
     b.setAttribute("aria-pressed",String(values[key]===b.value));
   }
 }
 box.onclick=e=>{
   e.stopPropagation();
   const b=e.target.closest("button[data-feedback]");
   if(!b||b.disabled)return;
   const key=b.dataset.feedback;
   if(values[key]===b.value)delete values[key];
   else values[key]=b.value;
   update();
 };
 update();
}
export function summary(v={}){
 return [v.shape&&"Current shape · "+v.shape,v.keep&&"Works well · "+v.keep,v.change&&"Improve · "+v.change,v.impact&&"Impact · "+v.impact].filter(Boolean).join(" / ");
}
export function plan(id,v={},showDrill=true){
 const index=topics[id][1].indexOf(v.change);
 const good=topics[id][1].includes(v.keep);
 const aim=index>=0?drills[id][index]:v.change==="Nothing — just comparing"?"Keep what you have unless a challenger shows a repeatable advantage.":"";
 const protect=good&&v.keep!==v.change?"Protect "+v.keep.toLowerCase()+" too. "+drills[id][topics[id][1].indexOf(v.keep)]:"";
 const decision=index<0?"":v.keep===v.change
   ?"You also like this part of your current setup. Keep it unless the improvement holds up on a repeat test."
   :"Switch only if repeat tests show an improvement in "+v.change.toLowerCase()+(good?" without giving up "+v.keep.toLowerCase():"")+".";
 const feel=v.impact==="Too soft"?"Try a firmer response with the same ball.":v.impact==="Too firm"?"Try a softer response with the same ball.":v.impact==="About right"?"Keep the impact response you like as a reference.":v.impact==="Inconsistent"?"Check strike location before changing face material.":"";
 return [showDrill?aim:'',protect,feel,decision].filter(Boolean).join(" ");
}

// Shopping intent and observed use inform the decision, never the product scores.
export function ownership(id,a,{lead,own,reference,warning,openFit,only=false}){
 const f=clean(id,a.feedback),traits=topics[id][1];
 const goal=traits.includes(f.change)?f.change.toLowerCase():"";
 const strength=traits.includes(f.keep)?f.keep.toLowerCase():"";
 const target=goal?"improve "+goal:"beat your usual results";
 const protect=strength?" without sacrificing "+strength:"";
 const repeat="Switch only if repeat tests "+target+protect+".";
 const label={putter:"putter",fairway:"club",ball:"ball",apparel:"shoes",bags:"bag",gloves:"glove",irons:"set"}[id];
 const keep="Keep your current "+label;
 const read=(title,basis)=>({title,basis});
 if(warning)return read("Review your filters","The available options don’t meet your priority.");
 if(a.baseline===none)return read("Establish a baseline","Test one option first and use the same conditions for the rest.");
 if(f.change==="Nothing — just comparing")return read(keep,"You haven’t identified a problem to solve."+(strength?" Preserve "+strength+".":""));
 if(id==="fairway"&&["Under 15 yd","Not sure"].includes(a.gap)){
  return a.gap==="Not sure"?read("Measure the carry gap","Compare both neighboring clubs before choosing another loft."):
   read("Check for overlap","Keep yours unless another club covers a shot you can’t reliably play today.");
 }
 if(only&&own)return read("No alternative to compare","Only your current model matched the filters.");
 if(openFit||lead?.unscored||!Number.isFinite(lead?.score))return read("Compare in person","The available evidence can’t establish an upgrade. "+repeat);
 const control=own||reference;
 if(!Number.isFinite(control?.score)||control.unscored)return read("Test yours first","There’s no direct score for your current "+label+". "+repeat);
 if(control.score>=lead.score)return read(keep,(control.score===lead.score?"Yours matches the best fit score. ":"Yours scores higher than the shortlist. ")+repeat);
 const gate=isolateMiss(id,a);
 if(gate)return read(gate.title,gate.basis+" "+repeat);
 return read("Test before switching",repeat);
}

// Compare only traits available on both sides. A reference is never a candidate.
// Keep fit evidence separate from the golfer's saved test counts.
export function changeCase(id,reference,next,task,feedback,gate){
 const satisfied=id!=="wedges"&&feedback?.change==="Nothing — just comparing";
 const same=reference.score===next.score;
 const rated=[reference,next].every(m=>Number.isFinite(m.score)&&!m.unscored);
 const title=satisfied&&rated?"No reason to replace yours":!rated?"Compare in person":same?"No clear upgrade":reference.score>next.score?"Keep your current model":"Test before switching";
 const evidence=contrast(id,reference,next,task||[]);
 if(gate&&rated&&!satisfied&&next.score>reference.score)return {title:gate.title,evidence,action:gate.check};
 const action=satisfied&&rated?"You didn’t identify a problem to solve. A different profile alone doesn’t justify a purchase.":!rated?"A direct ranking isn’t available.":same?"Keep yours unless the alternative wins on repeat tests.":reference.score>next.score?"Your model has the stronger overall fit on these answers.":"The challenger fits your answers better overall. Switch only if the gain holds up in use.";
 return {title,evidence,action};
}
export function compareCurrent(host,reference,models,id,task,feedback,gate){
 if(!host||!reference)return;
 const common=m=>Object.keys(reference.factors).filter(k=>reference.factors[k]?.value!=null&&m.factors?.[k]?.value!=null);
 const alternatives=models.filter(m=>m.model!==reference.model&&common(m).length);
 if(!alternatives.length)return;
 const add=(parent,tag,label)=>{
  const el=document.createElement(tag);
  if(label!=null)el.textContent=label;
  parent.append(el);
  return el;
 };
 const label=add(host,"label","Compare with");
 const picker=add(label,"select");
 for(const m of alternatives)add(picker,"option",m.model);
 const panel=add(host,"div");
 panel.setAttribute("aria-live","polite");
 function render(){
  const next=alternatives[picker.selectedIndex];
  panel.replaceChildren();
  if(id){
   const result=changeCase(id,reference,next,task,feedback,gate);
   const headline=add(panel,"h3",result.title);
   headline.dataset.changeCase="";
   add(panel,"p",result.evidence+" "+result.action);
  }
  const table=add(panel,"table");
  table.className="referenceTable";
  const header=add(add(table,"thead"),"tr");
  for(const title of ["Trait","Current","Challenger"])add(header,"th",title).scope="col";
  const body=add(table,"tbody");
  let differences=0;
  for(const key of common(next)){
   const row=add(body,"tr");
   const from=reference.factors[key].value,to=next.factors[key].value;
   add(row,"th",key).scope="row";
   add(row,"td",from);
   const cell=add(row,"td",to);
   if(from!==to){cell.className="changed";differences++}
  }
  if(!id)add(panel,"p",differences?"Highlighted traits differ. Test whether those differences help your game.":"These traits match. Use the test below to see whether a change is worthwhile.").className="fine";
 }
 picker.onchange=render;
 render();
}

// Search never stores free text. The original select remains the source of truth.
export function modelFinder(anchor,names,choose){
 if(!anchor||names.length<12)return;
 const box=document.createElement("details");
 box.className="modelFinder";
 box.innerHTML=`<summary>Find by brand or model</summary>
 <input type="search" placeholder="Type a brand or model" aria-label="Search current equipment" autocomplete="off">
 <div role="status" class="finderStatus"></div><div class="finderMatches"></div>`;
 const input=box.querySelector("input"),matches=box.querySelector(".finderMatches"),status=box.querySelector("[role=status]");
 const normalize=s=>s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g,"");
 const items=names.map(name=>[name,normalize(name)]);
 function update(){
   matches.replaceChildren();
   const words=input.value.split(/\s+/).map(normalize).filter(Boolean);
   const found=words.length?items.filter(([,key])=>words.every(w=>key.includes(w))):[];
   status.textContent=!words.length?"Search "+items.length+" models.":!found.length?"No match. Try fewer letters or use the list below.":found.length>6?"Showing 6 of "+found.length+". Type more to narrow the list.":found.length+" match"+(found.length===1?"":"es");
   for(const [name] of found.slice(0,6)){
     const b=document.createElement("button");
     b.type="button";b.textContent=name;b.setAttribute("aria-label",name);
     b.onclick=()=>{box.open=false;input.value="";choose(name)};
     matches.append(b);
   }
 }
 box.onclick=e=>e.stopPropagation();
 box.ontoggle=()=>{if(box.open){update();input.focus({preventScroll:true})}};
 input.oninput=update;
 input.onkeydown=e=>{
   if(e.key==="Escape"){box.open=false;box.querySelector("summary").focus()}
   if(e.key==="Enter"){e.preventDefault();if(matches.childElementCount===1)matches.firstChild.click()}
 };
 anchor.before(box);
}
