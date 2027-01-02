// Presentation only. No ranking inputs, persisted identifiers or network client.
// Deployment settings are source-controlled. Never read flags from URLs or storage.
const categories=new Set(["driver","irons","wedges","putter","ball","fairway","bags","apparel","gloves"]);
const actions=new Set(["results_view","model_open","source_open","offer_open"]);
const disclosure="FORM may earn a commission if you buy through this link. This does not affect your fit ranking.";

export function createExtras({analytics=false,consent,send,affiliate=false,origins=[],offers=[]}={}){
 const urls=new Map();
 if(affiliate===true){
  for(const {category,model,href} of offers){
   if(!categories.has(category)||typeof model!=="string"||!model.trim())continue;
   try{
    const url=new URL(href);
    if(url.protocol!=="https:"||url.username||url.password||!origins.includes(url.origin))continue;
    const key=JSON.stringify([category,model]);
    // Duplicate mappings are ambiguous. Suppress the link until reviewed.
    urls.set(key,urls.has(key)?null:url.href);
   }catch{}
  }
 }
 const active=analytics===true&&typeof consent==="function"&&typeof send==="function";
 function event(category,action){
  if(!active||!categories.has(category)||!actions.has(action))return;
  try{
   if(consent()!==true)return;
   // Only these two enumerations can leave the UI, even on a saved report.
   Promise.resolve(send(Object.freeze({category,action}))).catch(()=>{});
  }catch{} // An unavailable adapter must never interrupt a fitting.
 }
 function attach(host,category,model){
  if(!host||!urls.size)return;
  const href=urls.get(JSON.stringify([category,model]));
  if(!href||host.querySelector("[data-form-offer]"))return;
  const block=document.createElement("div");
  block.dataset.formOffer="";
  const note=document.createElement("p");
  note.textContent=disclosure;
  const link=document.createElement("a");
  link.textContent="Shop "+model+" ↗";
  link.href=href;
  link.target="_blank";
  link.rel="sponsored noopener noreferrer";
  if(active)link.addEventListener("click",()=>event(category,"offer_open"));
  block.append(note,link);
  host.append(block);
 }
 return Object.freeze({event,attach,hasOffers:urls.size>0,hasAnalytics:active});
}

export const extras=createExtras({
 analytics:false,
 affiliate:false,
 origins:[],
 offers:[]
});
