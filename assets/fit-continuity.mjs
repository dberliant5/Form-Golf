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
export function readDraft(){
 try{
   const d=JSON.parse(sessionStorage.getItem(key));
   if(d?.answers&&Number.isInteger(d.step)&&d.step>=0&&Date.now()-d.at<86400000)return d;
 }catch{}
 return null;
}
export function clearDraft(id){
 try{if(readDraft()?.id===id)sessionStorage.removeItem(key)}catch{}
}

// Capture after the question handler. Never turn a report view into a draft.
export function trackDraft(root,id,read){
 function capture(){
   if(!root.isConnected)return;
   const draft=read();
   if(!draft)return;
   try{sessionStorage.setItem(key,JSON.stringify({...draft,id,at:Date.now()}))}catch{}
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
