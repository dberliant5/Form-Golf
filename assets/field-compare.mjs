// Never collapse generations, driver variants, fairway woods and hybrids.
function key(name,group){
 let raw=String(name||"").trim();
 const year=raw.match(/ \((20\d\d)\)$/);
 if(year){
   if(!group.label.startsWith(year[1]))return "";
   raw=raw.slice(0,-year[0].length);
 }
 if(group.category==="ball"){
   if(!raw.endsWith(" (2026 test)"))return "";
   raw=raw.replace(/ \(2026 test\)$/,"");
 }
 if(group.category==="fairway"){
   const hybrid=/ (Hybrid|Rescue)$/i.test(raw);
   if(group.id==="hy"?!hybrid:!raw.endsWith(" Fairway"))return "";
   raw=raw.replace(/ (Hybrid|Rescue|Fairway)$/i,"");
 }
 return raw.toLowerCase().replace(/[\s-]/g,"");
}
export function preselect(group,names){
 const rows=group.rows;
 const order=names.map(n=>key(n,group));
 return [...new Set(order.map(n=>rows.findIndex(r=>r[0].toLowerCase().replace(/[\s-]/g,"")===n)).filter(i=>i>=0))];
}
export function initialGroup(groups,names,speed){
 if(groups[0].category==="driver"){
  // The two published speed ranges overlap at 105. Leave the full field
  // selected at that boundary or if the player has no usable speed.
  const id=!Number.isFinite(speed)||speed<=0||speed===105?"drivers":speed<90?"slow":speed<105?"mid":"high";
  const first=groups.find(g=>g.id===id);
  if(preselect(first,names).length)return first;
  return groups.find(g=>g.id===(id==="mid"?"mid25":"d25")&&preselect(g,names).length)||first;
 }
 return groups.map(g=>({g,hits:preselect(g,names)})).sort((a,b)=>
  Math.min(2,b.hits.length)-Math.min(2,a.hits.length)||
  names.findIndex(n=>preselect(a.g,[n]).length)-names.findIndex(n=>preselect(b.g,[n]).length))[0].g;
}
const fields=[["Carry","yd"],["Total","yd"],["Ball speed","mph"],["Spin","rpm"],["Launch","°"],["Descent","°"]];
export function mountField(anchor,category,names,speed,trial){
 const extra=["putter","ball","wedges"].includes(category);
 const noun=category==="ball"?"Ball":category==="putter"?"Putter":category==="wedges"?"Wedge":"Club";
 if(trial)names=[trial.base.model,trial.best.model,...names];
 const panel=document.createElement("details");
 panel.dataset.fieldCompare=category;
 panel.style.cssText="margin:16px 0;border-block:1px solid #d5dbd2;color:#163b2c;font:15px/1.5 system-ui;overflow-wrap:anywhere";
 const add=(parent,tag,copy,style)=>{
  const el=document.createElement(tag);
  if(copy)el.textContent=copy;
  if(style)el.style.cssText=style;
  parent.append(el);
  return el;
 };
 const caption=({ball:"2026 ball distances",wedges:"Wet vs. dry spin",putter:"Putting results by distance"})[category];
 add(panel,"summary",caption||"Compare independent test results","cursor:pointer;font-weight:600;padding:15px 0");
 anchor.after(panel);
 if(trial){
   const text=add(panel,"div",trial.note,"font:15px/1.5 system-ui;margin-bottom:8px");
   if(trial.promote||trial.extra)panel.before(text);
   if(category!=="irons")add(panel,"p","Test order · "+trial.base.model+" "+trial.base.priority+" vs. "+trial.best.model+" "+trial.best.priority+". The field percentile adjusts test priority by up to "+(category==="driver"?"0.625":"0.25")+" points either way. We require a gap of at least two "+(trial.metric==="carry"?"yards":"degrees")+" to change the first test. The original fit score stays visible.");
   add(panel,"p",trial.group+" · "+trial.metric+" percentiles in the original test field, using rounded measurements. "+trial.base.model+" · "+trial.base.rank+" / 100. "+trial.best.model+" · "+trial.best.rank+" / 100. These describe the test field, not your probability of improvement.");
 }
 let ready=false;
 panel.addEventListener("toggle",async()=>{
  if(!panel.open||ready)return;
  ready=true;
  const body=add(panel,"div","Loading test data…","padding-bottom:16px");
  try{
   const groups=extra?(await import("./short-game-data.mjs")).shortGame:(await import("./field-data.mjs")).groups;
   const list=groups.filter(g=>g.category===category);
   const start=list.find(g=>g.id===trial?.id)||initialGroup(list,names,speed);
   body.textContent="";
   add(body,"div",extra?"MyGolfSpy · 2026. Independent comparisons only.": "MyGolfSpy · "+(category==="irons"?"Set averages from player testing. These are separate from the 82 mph robot results.":category==="driver"?"Player averages by swing speed.":"Player averages by club type.")+" Compare within one test. Results can guide the order of testing close fits. They don’t predict your yardage.");
   function picker(label){
    const box=add(body,"label",label,"display:block;margin:12px 0 4px;font:600 14px/1.4 system-ui");
    return add(box,"select",null,"display:block;box-sizing:border-box;width:100%;max-width:100%;min-height:44px;padding:8px;margin-top:4px;background:white;color:#153d2c;border:1px solid #a7b5aa;font:400 16px system-ui");
   }
   const test=picker("Test group");
   for(const g of list)test.add(new Option(g.label+" · "+g.rows.length,g.id));
   test.value=start.id;
   const info=add(body,"div",null,"font-size:14px;margin-top:9px");
   const left=picker(noun+" A"),right=picker(noun+" B");
   const table=add(body,"table",null,"width:100%;table-layout:fixed;border-collapse:collapse;margin:16px 0;font:14px/1.4 system-ui;font-variant-numeric:tabular-nums");
   const note=add(body,"div",null,"font-size:14px;margin-bottom:8px");
   note.setAttribute("aria-live","polite");
   const source=add(body,"a","View original test ↗","color:inherit;text-decoration:underline");
   source.target="_blank";source.rel="noopener noreferrer";
   function render(){
    const g=list[test.selectedIndex],a=g.rows[left.selectedIndex],b=g.rows[right.selectedIndex];
    table.replaceChildren();
    const line=(label,x,y,head=false)=>{
     const tr=table.insertRow();
     for(const [i,v] of [label,x,y].entries()){
      const cell=add(tr,head||!i?"th":"td",v,"padding:8px 2px;text-align:"+(i?"right":"left")+";border-bottom:1px solid #d5dbd2;color:#163b2c;background:"+(head?"#eef2ea":"transparent"));
      if(head||!i)cell.scope=head?"col":"row";
     }
    };
    line("Measure","A","B",true);
    for(let j=1;j<a.length;j++){
     const [label,unit]=(g.fields||fields)[j-1];
     const fmt=v=>v.toLocaleString("en-US",{maximumFractionDigits:1});
     line(unit?label+" ("+unit+")":label,fmt(a[j]),fmt(b[j]));
    }
    const diff=Math.round((b[1]-a[1])*10)/10;
    note.textContent=left.value===right.value?"Choose two different "+noun.toLowerCase()+"s.":extra?g.note:(diff?"B averaged "+Math.abs(diff)+" yd "+(diff>0?"more":"less")+" carry than A.":"Carry was level to the nearest tenth.")+" Loft and build can differ. Small gaps may reflect test variation.";
   }
   function reset(){
    const g=list[test.selectedIndex];
    const hits=preselect(g,names);
    info.textContent=category==="ball"?"Published examples by ball speed. This sample is separate from the 2025 ranking.":(hits.length>=2?"Two matches from your fitting.":hits.length?"A matches your fitting. B is a reference.":"No matches from your fitting in this group. Showing two examples.")+" The source list may include models outside your filters."+(["mid","high"].includes(g.id)?" Adjusted averages.":"");
    for(const menu of [left,right]){
     menu.replaceChildren();
     g.rows.forEach(([model],i)=>menu.add(new Option(model+(hits.includes(i)?" · In fit":""),model)));
    }
    left.selectedIndex=hits[0]??0;
    right.selectedIndex=hits[1]??(left.selectedIndex===0?1:0);
    source.href=g.url;
    render();
   }
   test.onchange=reset;
   left.onchange=right.onchange=render;
   reset();
  }catch{
   body.textContent="Test data unavailable. Close and reopen to retry.";
   ready=false;
   panel.addEventListener("toggle",()=>body.remove(),{once:true});
  }
 });
}
