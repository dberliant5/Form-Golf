// Modern bags may intentionally be empty. Only migrate when the list is absent.
export function bagEntry(data,id,index){
 const types=id==="fairway"?["fairway","hybrid"]:[id];
 const items=Array.isArray(data?.bagItems)?data.bagItems:types.map(type=>({
   type,...data?.bag?.[({ball:"balls",putter:"putters"})[type]||type]
 }));
 const matches=(Number.isInteger(index)?[items[index]]:items).filter(x=>types.includes(x?.type)&&x.brand&&x.model);
 if(matches.length!==1)return null;
 const item=matches[0];
 const model=item.model==="__custom__"?item.customModel:item.model;
 return model?{...item,model}:null;
}

const key="formInterviewV1";
export function drafts(){
 try{
   const data=JSON.parse(sessionStorage.getItem(key));
   return (Array.isArray(data)?data:[data]).filter(d=>d?.answers&&Number.isInteger(d.step)&&d.step>=0&&Date.now()-d.at<86400000);
 }catch{return []}
}
export function readDraft(){return drafts()[0]}
function writeDrafts(list){
 try{
   if(list.length)sessionStorage.setItem(key,JSON.stringify(list));
   else sessionStorage.removeItem(key);
 }catch{}
}
function saveDraft(item){writeDrafts([{...item,at:Date.now()},...drafts().filter(d=>d.id!==item.id)])}
export function clearDraft(id){writeDrafts(drafts().filter(d=>d.id!==id))}

let restoring=false;
export function trackDriver(){
 const root=document.getElementById("driverExperience");
 if(!root)return;
 let timer;
 function capture(){
   timer=null;
   if(restoring||step<1||step>9||!root.classList.contains("active"))return;
   const hand=root.querySelector("[data-driver-handed].on")?.dataset.driverHanded||state.handed;
   if(!hand)return;
   saveDraft({id:"driver",step,hand,answers:state,scope:formBrandScope,
     brands:!!root.querySelector("#brandQuestion")?.getClientRects().length});
 }
 for(const event of ["click","input","change"])root.addEventListener(event,e=>{
   if(restoring||e.target.closest("#results"))return;
   clearTimeout(timer);
   timer=setTimeout(capture,0);
 },true);
 window.addEventListener("pagehide",()=>{if(timer)capture()});
 window.addEventListener("form-driver-saved",()=>{clearTimeout(timer);timer=null;clearDraft("driver")});
}

export function resumeDraft(draft){
 if(draft.id!=="driver")return startCategoryFit(draft.id,null,{draft});
 const root=document.getElementById("driverExperience");
 openFit("driver");
 setTimeout(()=>{
   if(!root.classList.contains("active"))return;
   restoring=true;
   try{
     const press=(selector,test=()=>true)=>Array.from(root.querySelectorAll(selector)).find(test)?.click();
     press("[data-driver-handed]",el=>el.dataset.driverHanded===draft.hand);
     if(draft.step===1&&!draft.brands)return;
     press("#handedQuestion .driverHandedContinueV136 button");
     press("[data-brand-mode]",el=>el.dataset.brandMode===draft.scope.mode);
     for(const name of draft.scope.brands)press("#brandPicker .brandChip",el=>el.textContent.trim()===name);
     if(draft.step===1)return;
     press("#brandQuestion .brandScopeConfirm");
     Object.assign(state,structuredClone(draft.answers));
     for(const group of root.querySelectorAll("[data-group]")){
       const value=state[group.dataset.group];
       if(typeof value==="string")for(const el of group.querySelectorAll("[data-v]"))el.classList.toggle("on",el.dataset.v===value);
     }
     for(const el of root.querySelectorAll("[data-transition-v150] [data-v]")){
       el.classList.toggle("on",el.dataset.v===state.transition);
     }
     updateDerived();
     goTo(draft.step);
     window.formDriverImpact?.refresh();
   }finally{restoring=false}
 },60);
}

export function planProgress(){
 const plan=readPlan(),fits=formLoad().fits||{};
 const items=Array.isArray(plan?.categories)&&plan.categories.length>1?
   formFitCategoryMeta.filter(x=>plan.categories.includes(x.id)&&!x.future):[];
 return {items,pending:items.filter(x=>!(fits[x.id]?.savedAt>=plan.savedAt))};
}
export function continueFit(id){
 const draft=drafts().find(d=>d.id===id);
 if(draft)resumeDraft(draft);
 else openFit(id);
}
export function offerNext(hub,category){
 if(typeof readPlan!=="function")return;
 const {items,pending}=planProgress();
 if(!items.some(x=>x.id===category)||!pending.length||pending.some(x=>x.id===category))return;
 const next=document.createElement("button");
 next.className=hub.className;
 next.textContent="Next · "+pending[0].label+" →";
 next.onclick=e=>{e.stopPropagation();continueFit(pending[0].id)};
 hub.after(next);
}

// Capture after the question handler. Never turn a report view into a draft.
export function trackDraft(root,id,read){
 function capture(){
   if(!root.isConnected)return;
   const draft=read();
   if(!draft)return;
   saveDraft({...draft,id});
 }
 // Native events may flush microtasks between capture and the target.
 // Bubble to the interview's shadow root after all delegated answer handlers.
 const tree=root.getRootNode();
 for(const event of ["click","change","input"])tree.addEventListener(event,capture);
}

export function plannedHand(plan,fits,id){
 if(!Array.isArray(plan?.categories)||plan.categories.length<2||!plan.categories.includes(id))return;
 return plan.categories.map(k=>fits?.[k]).filter(f=>f?.savedAt>=plan.savedAt)
 .sort((a,b)=>b.savedAt.localeCompare(a.savedAt))
 .map(f=>f.answers?.handedness||f.answers?.handed||f.playingHand).map(v=>({"Left-handed":"left","Right-handed":"right",left:"left",right:"right"})[v]).find(Boolean);
}

