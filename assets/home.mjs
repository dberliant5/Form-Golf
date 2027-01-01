const home=document.querySelector("#page-home");
const body=home.querySelector("#sampleBody"),start=home.querySelector("#sampleStart");
const buttons=[...home.querySelectorAll("[data-example]")];
const labels={driver:"driver",wedges:"wedge",irons:"iron",putter:"putter"};
function node(tag,text){
 const el=document.createElement(tag);
 if(text)el.textContent=text;
 return el;
}
function paragraph(label,text){
 const p=node("p");
 p.append(node("strong",label),text);
 return p;
}
let version=0;
async function display(id){
 const request=++version;
 for(const btn of buttons)btn.setAttribute("aria-pressed",String(btn.dataset.example===id));
 start.textContent="Start "+labels[id]+" fitting →";
 start.onclick=()=>openFit(id);
 try{
  const {sample}=await import("./home-samples.mjs");
  if(request!==version)return;
  const {profile,check,label,rows,note,source}=sample(id);
  const left=node("div"),right=node("div");
  left.append(paragraph("The golfer",profile),paragraph("First check",check));
  if(rows){
   const list=node("dl");
   for(const [name,value] of rows){
    const pair=node("div");
    pair.append(node("dt",name),node("dd",value));
    list.append(pair);
   }
   right.append(node("strong",label),list,node("small",note));
   if(source){
    const link=node("a","Robot test source ↗");
    link.href=source;
    link.target="_blank";
    link.rel="noopener noreferrer";
    right.append(link);
   }
  }else right.append(paragraph(label,note));
  body.replaceChildren(left,right);
  body.dataset.ready=id;
 }catch{
  if(request===version)body.textContent="This example couldn’t load. You can still start your fitting.";
 }
}
const load=()=>{if(!version)display(buttons[0].dataset.example)};
for(const btn of buttons)btn.onclick=()=>display(btn.dataset.example);
home.querySelector("#seeExample").onclick=()=>{
 load();
 const title=home.querySelector("#sampleHeading");
 title.focus({preventScroll:true});
 title.scrollIntoView({block:"start"});
};
if("IntersectionObserver" in window){
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();load()}
 },{rootMargin:"300px"});
 observer.observe(body);
}else load();

function refreshRecent(){
 const panel=home.querySelector("#recentFit");
 panel.hidden=true;
 panel.replaceChildren();
 const fits=formLoad()?.fits||{};
 const last=formFitCategoryMeta.filter(({id})=>fits[id]?.savedAt)
  .sort((a,b)=>String(fits[b.id].savedAt).localeCompare(String(fits[a.id].savedAt)))[0];
 if(!last)return;
 const {id,label}=last;
 const link=node("button","View "+label+" fit →");
 link.type="button";
 link.onclick=()=>{
  const record=formLoad()?.fits?.[id];
  if(id!=="driver"&&record?.reportVersion===1&&record.answers)return startCategoryFit(id,structuredClone(record.answers));
  showPage("resultsHub");
  if(id==="driver")document.querySelector("#page-resultsHub [data-view-driver]")?.click();
 };
 const all=node("button","My Fits");
 all.type="button";
 all.onclick=()=>showPage("resultsHub");
 panel.append(node("strong","Welcome back"),link,all);
 panel.hidden=false;
}
refreshRecent();
new MutationObserver(()=>{if(home.classList.contains("active"))refreshRecent()}).observe(home,{attributes:true,attributeFilter:["class"]});
window.addEventListener("storage",refreshRecent);