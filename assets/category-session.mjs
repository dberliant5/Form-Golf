import {modes,wedgeBrands,eligibleBrands} from "./wedge-fit.mjs";

function brandQuestion(q,a){
 const selected=a.brands||[],mode=modes.findIndex(([v])=>v===a.brandMode);
 const available=eligibleBrands(a);
 return `<div id="ironBrandScope"><h1 tabindex="-1">${q.q}</h1>
 <p class="lead">Choose among the six wedge brands in this fitting.</p>
 <div class="brandModeGrid">${modes.map(([name,desc],i)=>`<button class="brandMode${i===mode?" active":""}" aria-pressed="${i===mode}" data-mode="${i}"><b>${name}</b><span>${desc}</span></button>`).join("")}</div>
 ${mode>0?`<div id="ironBrandPicker"><div class="options">${wedgeBrands.map((brand,i)=>`<button data-brand="${i}" class="opt${selected.includes(brand)?" on":""}" aria-pressed="${selected.includes(brand)}">${brand}</button>`).join("")}</div></div>`:""}
 <p id="scope" aria-live="polite">${available.length?"Comparing "+available.join(", "):mode<0?"":selected.length?"Include at least one brand.":"Select a brand to continue."}</p></div>`;
}
import {fittingRoot,saveReport} from "./fit-shell.mjs";
import {guide,questions} from "./fit-guides.mjs";

export function mountCategory(host,id,saved){
 const root=fittingRoot(host),title=formFitCategoryMeta.find(x=>x.id===id).label;
 const list=questions(id,fitSchemas),review=list.length,results=review+1;
 const answers={};
 for(const {id:key,opts} of list)if(opts.includes(saved?.[key]))answers[key]=saved[key];
 if(id==="wedges"){
   answers.brands=wedgeBrands.filter(b=>Array.isArray(saved?.brands)&&saved.brands.includes(b));
   if(!eligibleBrands(answers).length)delete answers.brandMode;
 }
 let index=saved?list.findIndex(q=>!answers[q.id]):0;
 if(index<0)index=results;
 let editing=false,previous;
 // Older saved wedge reports have no brand choice. Preserve the other answers.
 let legacy=!!saved&&id==="wedges"&&!answers.brandMode&&list.every(q=>q.id==="brandMode"||answers[q.id]);
 const count=n=>String(n).padStart(2,'0');
 function report(){
  const balls=id==="ball"?formBallDB.map(b=>({...b,score:formBallScore(b,answers)})).sort((a,b)=>b.score-a.score):[];
  const {models,reason,test,extra}=guide(id,answers,balls);
  const [lead,...others]=models;
  const tied=id==="wedges"?others.filter(m=>m.score===lead.score):[];
  const wedgeNote=id==="wedges"?`Comparing ${eligibleBrands(answers).join(", ")}. ${models.length===1?"Only one fixed set is available for this brand.":eligibleBrands(answers).length===1?"Three grinds from your chosen brand.":"One option per brand."} ${models.length>1?"Ordered by shot type, delivery and conditions. Fixed sets also depend on loft gaps. Equal matches appear alphabetically.":""} Confirm with your own shots.`:"";
  return {lead:lead.model,html:`<div id="ironReviewPanel">
    <div class="ironHero"><div class="eyebrow">${title} · ${tied.length?"Equal matches":models.length===1?"Set to test":"First to test"}</div>
    <h1 tabindex="-1">${lead.model}</h1><p>${lead.why}</p>${tied.length?`<p>Also tied for first · ${tied.map(m=>m.model).join(", ")}. Test these side by side.</p>`:""}</div>
    <section class="reportBlock"><div class="eyebrow">Your fit story</div><h2>How FORM reads your fit</h2><p>${reason}</p><p>${extra}</p></section>
    <section class="reportBlock currentIron"><div class="eyebrow">Before you switch</div><h2>Test against what you own</h2><p>${test}</p></section>
    <section class="reportBlock"><div class="eyebrow">Your shortlist</div><h2>${others.length?"Compare your options":"Check the set"}</h2>
    ${[lead,...others].map(m=>`<div class="ironPick"><div class="model"><b>${m.model}</b>${m.url?`<a href="${m.url}" target="_blank" rel="noopener noreferrer">Details ↗</a>`:""}</div><p>${m.why}</p></div>`).join("")}
    <p class="fine">${wedgeNote?wedgeNote:balls.length?"Based on FORM’s modeled ball traits. Confirm with your own shots.":"These are illustrative models from one manufacturer. The order is a suggested test sequence. Verify local availability and sizing."}</p></section></div>`};
 }
 function render(focus){
   const q=list[index],done=index===results,check=index===review;
   const output=done?report():null;
   const body=done?output.html:check?`<div class="eyebrow">Review My Answers</div><h1 tabindex="-1">One last look before FORM builds your fit.</h1>
   <p class="lead">Tap Edit on any section if something looks wrong.</p>
   <div class="reviewGrid">${list.map((x,i)=>`<div class="reviewGroup"><div class="reviewHead"><span>${x.q}</span><button class="edit" data-edit="${i}" aria-label="Edit ${x.q}">Edit</button></div><b>${answers[x.id]}${x.id==="brandMode"&&answers.brands.length?" · "+answers.brands.join(", "):""}</b></div>`).join("")}</div>`:q.id==="brandMode"?brandQuestion(q,answers):
   `<div class="eyebrow">${q.id==="handedness"?"Golfer DNA":title}</div><h1 tabindex="-1">${q.q}</h1>
   <p class="lead">${q.id==="handedness"?"Choose the hand you play with.":index===0?fitSchemas[id]?.intro||"Choose what fits your game.":"Choose the closest match for a typical round."}</p>
   <div class="options">${q.opts.map((v,i)=>`<button class="opt${answers[q.id]===v?" on":""}" aria-pressed="${answers[q.id]===v}" data-index="${i}">${v}</button>`).join("")}</div>`;
   const n=Math.min(index+1,results);
   root.innerHTML=`<div class="topline"><div class="progressWrap"><div class="progress"><i style="width:${100*n/results}%"></i></div><div class="stepCount">${count(n)} / ${count(results)}</div></div><div class="headerMeta">${title}</div></div>
   <div class="fitStage"><main class="mainPane"><section class="step" id="${check?"step9":done?"results":"step"+n}"><div class="openingQuestion">${body}</div></section>
   <div class="flowNav"><button class="btn ghost" id="back">← ${index||editing?"Back":"All fittings"}</button>
   <button class="btn primary" id="forward" ${q&&(q.id==="brandMode"?!eligibleBrands(answers).length:!answers[q.id])?"disabled":""}>${editing?"Save changes":check?"Generate My Fit →":done?"Start over":"Continue →"}</button></div></main></div>`;
   if(done)saveReport(root,id,title,answers,output.lead,!saved);
   if(focus){root.querySelector(focus).focus({preventScroll:true});return}
   root.querySelector('h1').focus({preventScroll:true});
   window.scrollTo(0,0);
 }
 root.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   if(b.dataset.mode!=null){
     const name=modes[b.dataset.mode][0];
     if(answers.brandMode!==name){answers.brandMode=name;answers.brands=[]}
     render('[data-mode="'+b.dataset.mode+'"]');return;
   }
   if(b.dataset.brand!=null){
     const name=wedgeBrands[b.dataset.brand],picks=answers.brands;
     answers.brands=answers.brandMode===modes[3][0]?[name]:picks.includes(name)?picks.filter(x=>x!==name):[...picks,name];
     render('[data-brand="'+b.dataset.brand+'"]');return;
   }
   if(b.dataset.index!=null){
     const q=list[index];
     answers[q.id]=q.opts[Number(b.dataset.index)];
     for(const x of root.querySelectorAll('.opt')){
       x.classList.toggle("on",x===b);
       x.setAttribute("aria-pressed",String(x===b));
     }
     root.querySelector("#forward").disabled=false;return;
   }
   if(b.dataset.edit!=null){index=Number(b.dataset.edit);editing=true;previous=structuredClone(answers)}
   else if(b.id==="back"){
     if(editing){Object.assign(answers,previous);editing=false;index=review}
     else if(!index){showPage("fittings");return}
     else index--;
   }else if(b.id==="forward"){
     if(editing||legacy&&index===1){legacy=false;editing=false;index=review}
     else if(index===results){for(const k in answers)delete answers[k];index=0}
     else {index++;if(index===results)saved=null}
   }else return;
   render();
 };
 render();
}
