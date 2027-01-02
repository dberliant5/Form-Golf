import {drafts,clearDraft,resumeDraft,continueFit,planProgress} from "./fit-continuity.mjs";
import {testDecision,outcome,comparison} from "./club-test.mjs";

function add(parent,tag,text,cls){
 const el=document.createElement(tag);
 if(text!=null)el.textContent=text;
 if(cls)el.className=cls;
 parent.append(el);
 return el;
}
function current(id,r){
 const a=r?.answers||{};
 if(id==="driver")return r?.currentClub==="Current driver"?"":r?.currentClub;
 if(id==="irons")return [a.currentBrand,a.currentIrons].filter(Boolean).join(" ");
 if(id==="wedges")return ["PW","GW","SW","LW"].filter(k=>a[k]?.baseline).map(k=>k+" · "+a[k].baseline).join(" / ");
 return a.baseline;
}
function models(r){
 const values=r?.snapshot?.picks||r?.driverReportV1?.finalists?.map(x=>x.model)||[];
 return [...new Set(values.filter(Boolean))];
}
function testsFor(data){
 return Object.entries(data.clubTests||{}).flatMap(([key,r])=>{
  try{
   const [id,left,right,goal]=JSON.parse(key);
   return outcome(r.a,r.b)?[{id,left,right,goal,...r}]:[];
  }catch{return []}
 }).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
}
function equipment(data,id){
 const types={balls:"ball",putters:"putter",wedge:"wedges",utility:"fairway",hybrid:"fairway"};
 const bag=data.bagItems||Object.entries(data.bag||{}).map(([type,x])=>({...x,type}));
 return bag.filter(x=>(types[x.type]||x.type)===id).map(x=>[
  x.brand?.startsWith("Other")?"":x.brand,x.model==="__custom__"?x.customModel:x.model,x.loft
 ].filter(Boolean).join(" ")).filter(Boolean);
}

export function mountLocker(host){
 const data=formLoad(),fits=data.fits||{},tests=testsFor(data);
 let pins=data.lockerPins||[];
 const categories=formFitCategoryMeta.filter(x=>!x.future);
 const label=id=>categories.find(x=>x.id===id)?.label||id;
 const saved=categories.filter(x=>fits[x.id]).sort((a,b)=>String(fits[b.id].savedAt).localeCompare(String(fits[a.id].savedAt)));
 const {items,pending}=planProgress();
 const unfinished=drafts().filter(d=>categories.some(x=>x.id===d.id));
 const watch=getWatch();
 let history=[];
 try{history=JSON.parse(localStorage.getItem("formFitHistory")||"[]")}catch{}
 const date=v=>new Date(v).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
 const edit=()=>{showPage("profile");setTimeout(()=>document.querySelector(".bagFlexEditor")?.scrollIntoView({block:"center"}),120)};
 const start=()=>showPage("fitstart");
 host.replaceChildren();
 const css=add(host,"link");
 css.rel="stylesheet";css.href="assets/locker.css";
 const box=add(host,"div");box.id="locker";
 function button(parent,title,run,cls){
  const el=add(parent,"button",title,cls);
  el.type="button";
  el.onclick=async()=>{
   status.textContent="";
   try{await run()}catch{status.textContent="Couldn’t complete that action. Check browser storage and try again."}
  };
  return el;
 }
 const hero=add(box,"section",null,"lockerHero");
 add(hero,"small","FORM   /   Personal equipment");
 add(hero,"h1","My locker");
 add(hero,"p",saved.length+" saved "+(saved.length===1?"fit":"fits")+"   ·   "+tests.length+" "+(tests.length===1?"test":"tests")+" logged");
 const actions=add(hero,"footer"),next=pending[0];
 button(actions,next?"Next · "+next.label+" →":"Start a fitting →",next?()=>continueFit(next.id):start,"primary");
 button(actions,"Edit my bag",edit);
 if(items.length){
  const plan=add(box,"details",null,"plan");
  add(plan,"summary","Fitting plan   ·   "+(items.length-pending.length)+" of "+items.length+" complete");
  const meter=add(plan,"progress");
  meter.max=items.length;meter.value=items.length-pending.length;
  const row=add(plan,"footer");
  for(const item of items){
   if(pending.includes(item))button(row,item.label,()=>continueFit(item.id));
   else add(row,"span","✓ "+item.label);
  }
  button(row,"New plan",start);
 }
 if(unfinished.length){
  const section=add(box,"section",null,"drafts");
  add(section,"small","In progress · This tab");
  for(const d of unfinished){
   const row=add(section,"footer");
   button(row,"Resume "+label(d.id)+" →",()=>resumeDraft(d));
   button(row,"Discard",()=>{clearDraft(d.id);mountLocker(host)},"pin");
  }
 }
 const nav=add(box,"nav"),status=add(box,"div"),body=add(box,"div",null,"contents");
 nav.setAttribute("aria-label","Locker sections");
 status.setAttribute("role","status");
 const note=add(box,"aside","Saved in this browser only. Clearing site data removes your locker. History keeps up to 12 previous fits alongside your latest results.");
 const links=add(note,"footer");
 button(links,"Track changes",()=>showPage("watchfit"),"pin");
 button(links,"My data & downloads",()=>showPage("login"),"pin");

 function view(row,id,r,latest=true){
  if(!(r.driverReportV1||r.reportVersion===1&&r.answers))return;
  const btn=button(row,latest?"View fit":id==="driver"?"View report":"Review answers",async()=>{
   if(id!=="driver")return startCategoryFit(id,structuredClone(r.answers));
   const {openSavedDriver}=await import("./saved-driver.mjs");
   if(host.classList.contains("active"))openSavedDriver(document.getElementById("page-guide"),r);
  },"primary");
  if(latest&&id==="driver")btn.dataset.viewDriver="";
 }
 function choice(parent,id,name){
  const row=add(parent,"div",null,"choice");
  add(row,"b",name);
  if(/tied options|review loft/i.test(name))return;
  const match=x=>x.id===id&&x.name===name;
  let active=pins.some(match);
  const title=()=>active?"Remove from shortlist":"+ Shortlist";
  const pin=button(row,title(),()=>{
   const fresh=formLoad(),list=fresh.lockerPins||[];
   fresh.lockerPins=active?list.filter(x=>!match(x)):list.some(match)?list:[{id,name},...list];
   formSave(fresh);pins=fresh.lockerPins;
   if(tab===1)draw(1);
   else{
    active=!active;
    pin.textContent=title();
    pin.setAttribute("aria-pressed",active);
    nav.children[1].textContent=shortTitle();
   }
   status.textContent=pins.some(match)?"Added to shortlist":"Removed from shortlist";
  },"pin");
  pin.setAttribute("aria-pressed",active);
 }
 function card(id,when,cls){
  const article=add(body,"article",null,cls),head=add(article,"header");
  add(head,"h2",label(id));
  if(when)add(head,"small",date(when));
  return article;
 }
 function bag({id}){
  const r=fits[id],clubs=equipment(data,id),base=current(id,r);
  const article=card(id,r?.savedAt,"fitHistoryRow"),pair=add(article,"div",null,"pair");
  const left=add(pair,"div"),right=add(pair,"div");
  add(left,"small",clubs.length||!base?"In my bag":"At fitting");
  if(clubs.length)clubs.forEach(x=>add(left,"b",x));
  else if(base)add(left,"b",base);
  else button(left,"Add equipment",edit,"pin");
  const names=models(r);
  add(right,"small","FORM recommends");
  if(!names.length)add(right,"b",r?.topMatch||"No recommendation yet");
  else if(id==="wedges")names.forEach(x=>choice(right,id,x));
  else{
   choice(right,id,names[0]);
   if(names.length>1){
    const more=add(article,"details");
    add(more,"summary","Other models to test · "+(names.length-1));
    names.slice(1).forEach(x=>choice(more,id,x));
   }
  }
  const prior=history.filter(x=>x.category===id&&x.topMatch).at(-2);
  if(watch.enabled&&watch.categories?.includes(id)&&prior&&prior.topMatch!==r?.topMatch&&r?.savedAt>watch.savedAt)add(article,"p","Previously · "+prior.topMatch);
  const row=add(article,"footer");
  if(r)view(row,id,r);
  button(row,r?"Refit":"Start fitting",()=>continueFit(id),"ghostBtn");
 }
 function empty(text,title,run){
  const panel=add(body,"article");
  add(panel,"p",text);
  button(panel,title,run,"primary");
 }
 const shortTitle=()=>"Shortlist"+(pins.length?" · "+pins.length:"");
 let tab=0;
 function draw(index,focus=true){
  tab=index;
  nav.replaceChildren();body.replaceChildren();
  ["My bag",shortTitle(),"Tests","History"].forEach((title,i)=>{
   button(nav,title,()=>draw(i)).setAttribute("aria-pressed",index===i);
  });
  if(focus)nav.children[index].focus({preventScroll:true});
  if(index===0){
   saved.forEach(bag);
   categories.filter(x=>!fits[x.id]&&equipment(data,x.id).length).forEach(bag);
   if(!body.childElementCount)empty("Add what you play or complete a fitting to compare your equipment with FORM’s picks.","Add my clubs",edit);
  }else if(index===1){
   pins.forEach(x=>choice(card(x.id),x.id,x.name));
   if(!pins.length)empty("Choose + Shortlist beside a model in My bag to build your testing list.","View my bag",()=>draw(0));
  }else if(index===2){
   for(const t of tests){
    const article=card(t.id,t.date);
    add(article,"p",t.goal);
    for(const [club,score] of [[t.left,t.a],[t.right,t.b]]){
     const row=add(article,"div",null,"score");
     add(row,"b",club);add(row,"strong",score+"/10");
    }
    const decision=testDecision(data.clubTests,t.id,t.left,t.right,t.goal);
    if(t.monitor?.summary)for(const line of t.monitor.summary.split("\n"))add(article,"p",line);
    if(decision){
     add(article,"b",decision.title);
     add(article,"p",decision.detail);
    }else add(article,"p",comparison(t)||outcome(t.a,t.b));
   }
   if(!tests.length)empty("Save a head-to-head test in a fitting report to compare ten shots with each club.","View my bag",()=>draw(0));
  }else{
   const all=[...saved.map(x=>({category:x.id,record:fits[x.id],latest:true})),...(data.fitArchive||[])];
   all.sort((a,b)=>String(b.record.savedAt).localeCompare(String(a.record.savedAt)));
   for(const {category:id,record:r,latest} of all){
    const article=card(id,r.savedAt);
    add(article,"small",latest?"Latest · Original recommendation":"Previous · Original recommendation");
    add(article,"b",r.topMatch);
    add(article,"p",models(r).filter(x=>x!==r.topMatch).join(" · "));
    add(article,"p",r.snapshot?.decision||r.driverReportV1?.advice);
    add(article,"p",r.snapshot?.check);
    view(article,id,r,!!latest);
   }
   if(!all.length)empty("Your first completed fitting will appear here automatically.","Start a fitting",start);
  }
 }
 draw(0,false);
}
