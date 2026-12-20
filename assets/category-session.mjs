import {fittingRoot,saveReport} from "./fit-shell.mjs";
import {guide,questions} from "./fit-guides.mjs";

export function mountCategory(host,id,saved){
 const root=fittingRoot(host),title=formFitCategoryMeta.find(x=>x.id===id).label;
 const list=questions(id,fitSchemas),review=list.length,results=review+1;
 const answers={};
 for(const {id:key,opts} of list)if(opts.includes(saved?.[key]))answers[key]=saved[key];
 let index=saved?list.findIndex(q=>!answers[q.id]):0;
 if(index<0)index=results;
 let editing=false,previous;
 const count=n=>String(n).padStart(2,'0');
 function report(){
  const balls=id==="ball"?formBallDB.map(b=>({...b,score:formBallScore(b,answers)})).sort((a,b)=>b.score-a.score):[];
  const {models,reason,test,extra}=guide(id,answers,balls);
  const [lead,...others]=models;
  return {lead:lead.model,html:`<div id="ironReviewPanel">
    <div class="ironHero"><div class="eyebrow">${title} · First to test</div>
    <h1 tabindex="-1">${lead.model}</h1><p>${lead.why}</p></div>
    <section class="reportBlock"><div class="eyebrow">Your fit story</div><h2>How FORM reads your fit</h2><p>${reason}</p><p>${extra}</p></section>
    <section class="reportBlock currentIron"><div class="eyebrow">Before you switch</div><h2>Test against what you own</h2><p>${test}</p></section>
    <section class="reportBlock"><div class="eyebrow">Your shortlist</div><h2>Compare your options</h2>
    ${[lead,...others].map(m=>`<div class="ironPick"><div class="model"><b>${m.model}</b>${m.url?`<a href="${m.url}" target="_blank" rel="noopener noreferrer">Details ↗</a>`:""}</div><p>${m.why}</p></div>`).join("")}
    <p class="fine">${balls.length?"Based on FORM’s modeled ball traits. Confirm with your own shots.":"These are illustrative models from one manufacturer. The order is a suggested test sequence. Verify local availability and sizing."}</p></section></div>`};
 }
 function render(){
   const q=list[index],done=index===results,check=index===review;
   const output=done?report():null;
   const body=done?output.html:check?`<div class="eyebrow">Review My Answers</div><h1 tabindex="-1">One last look before FORM builds your fit.</h1>
   <p class="lead">Tap Edit on any section if something looks wrong.</p>
   <div class="reviewGrid">${list.map((x,i)=>`<div class="reviewGroup"><div class="reviewHead"><span>${x.q}</span><button class="edit" data-edit="${i}" aria-label="Edit ${x.q}">Edit</button></div><b>${answers[x.id]}</b></div>`).join("")}</div>`:
   `<div class="eyebrow">${q.id==="handedness"?"Golfer DNA":title}</div><h1 tabindex="-1">${q.q}</h1>
   <p class="lead">${q.id==="handedness"?"Choose the hand you play with.":index===0?fitSchemas[id]?.intro||"Choose what fits your game.":"Choose the closest match for a typical round."}</p>
   <div class="options">${q.opts.map((v,i)=>`<button class="opt${answers[q.id]===v?" on":""}" aria-pressed="${answers[q.id]===v}" data-index="${i}">${v}</button>`).join("")}</div>`;
   const n=Math.min(index+1,results);
   root.innerHTML=`<div class="topline"><div class="progressWrap"><div class="progress"><i style="width:${100*n/results}%"></i></div><div class="stepCount">${count(n)} / ${count(results)}</div></div><div class="headerMeta">${title}</div></div>
   <div class="fitStage"><main class="mainPane"><section class="step" id="${check?"step9":done?"results":"step"+n}"><div class="openingQuestion">${body}</div></section>
   <div class="flowNav"><button class="btn ghost" id="back">← ${index||editing?"Back":"All fittings"}</button>
   <button class="btn primary" id="forward" ${q&&!answers[q.id]?"disabled":""}>${editing?"Save changes":check?"Generate My Fit →":done?"Start over":"Continue →"}</button></div></main></div>`;
   if(done)saveReport(root,id,title,answers,output.lead,!saved);
   root.querySelector('h1').focus({preventScroll:true});
   window.scrollTo(0,0);
 }
 root.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   if(b.dataset.index!=null){
     const q=list[index];
     answers[q.id]=q.opts[Number(b.dataset.index)];
     for(const x of root.querySelectorAll('.opt')){
       x.classList.toggle("on",x===b);
       x.setAttribute("aria-pressed",String(x===b));
     }
     root.querySelector("#forward").disabled=false;return;
   }
   if(b.dataset.edit!=null){index=Number(b.dataset.edit);editing=true;previous=answers[list[index].id]}
   else if(b.id==="back"){
     if(editing){answers[list[index].id]=previous;editing=false;index=review}
     else if(!index){showPage("fittings");return}
     else index--;
   }else if(b.id==="forward"){
     if(editing){editing=false;index=review}
     else if(index===results){for(const k in answers)delete answers[k];index=0}
     else {index++;if(index===results)saved=null}
   }else return;
   render();
 };
 render();
}
