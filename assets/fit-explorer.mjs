import {putterContrast} from "./putter-fit.mjs";
import {contrast} from "./fit-decisions.mjs";
import {extras} from "./result-extras.mjs";
// Use the same comparison controls across interviews without rescaling the
// category-specific evidence. Lower weights sort last. Missing data stays blank.
export function explorer(host,models,category,task){
 if(!host||!models.length)return;
 const keys=[...new Set(models.flatMap(m=>Object.keys(m.factors||{})))].filter(k=>new Set(models.map(m=>m.factors?.[k]?.weight)).size>1);
 const escape=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
 const rows=models.map((m,i)=>({...m,i,rank:m.score==null?i+1:1+models.findIndex(x=>x.score===m.score)}));
 const current=rows.find(m=>m.current);
 const unranked=rows.every(m=>m.unscored);
 const putter=category==="putter";
 host.innerHTML=(putter?`<div class="eyebrow">Compare putters</div><h2>See where every head stands</h2>
 <p>Choose a trait to sort by fit. The rank beside each putter stays tied to your overall fit.</p>
 <div class="putterTabs" role="group" aria-label="Compare by trait">${["",...keys].map(k=>`<button type="button" data-sort="${escape(k)}" aria-pressed="${!k}">${escape(k||"Overall fit")}</button>`).join("")}</div>`:'<div class="eyebrow">Your shortlist</div><h2>Compare your options</h2>')+`
 <div class="fields" ${models.length===1?"hidden":""}><label ${unranked?"hidden":""}>Sort by<select><option value="">${unranked?"Alphabetical":"Overall fit"}</option>${keys.map(k=>`<option>${escape(k)}</option>`).join("")}${unranked?"":"<option>Model name</option>"}</select></label>
 <label>Find a model<input type="search" placeholder="Brand or model" autocomplete="off" enterkeyhint="search"></label></div>
 <div class="fields" ${models.length===1?"hidden":""}>
  ${current?'<button class="btn ghost" type="button" data-find-owned>Find my model</button>':""}
  <button class="btn ghost" type="button" data-reset-list hidden>Reset list</button>
 </div>
 <p class="fine" role="status"></p>
 <table class="fitList"><thead><tr>${unranked?"":"<th>Fit</th>"}<th>Model</th><th>Profile</th></tr></thead><tbody></tbody></table>
 <button class="btn ghost" type="button" data-more></button>`;
 const linkPair=comparePair(host,models,category,task);
 const select=host.querySelector('select'),search=host.querySelector('input'),body=host.querySelector("tbody"),more=host.querySelector("[data-more]");
 let mineOnly=false,all=false,opened=new Set([0]);
 function render(reset=false){
  const key=select.value,term=search.value.trim().toLowerCase();
  for(const b of host.querySelectorAll("[data-sort]"))b.setAttribute("aria-pressed",String(b.dataset.sort===key));
  const compact=s=>s.normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g,"");
  const filtered=mineOnly?[current]:rows.filter(x=>term.split(/\s+/).every(word=>compact(x.model).includes(compact(word))));
  host.querySelector("[data-reset-list]").hidden=!term&&!key&&!all;
  const weight=m=>m.factors?.[key]?.weight??-Infinity;
  if(key)filtered.sort((a,b)=>key==="Model name"?a.model.localeCompare(b.model):weight(b)-weight(a)||a.i-b.i);
  const limit=category==="ball"||key||term?5:Math.max(5,filtered.filter(m=>m.rank===1).length);
  const visible=all?filtered:filtered.slice(0,limit);
  if(reset)opened=new Set(visible.length?[visible[0].i]:[]);
  host.querySelector('[role=status]').textContent=models.length===1?"Only one model matches your filters.":filtered.length?`Showing ${visible.length} of ${filtered.length}. ${unranked?"Unranked list. ":key?"Ranks show overall fit. ":""}Tap a model to see its tradeoffs.`:"No matches in this list. Try a shorter name or reset the list.";
  host.querySelector('th:last-child').textContent=keys.includes(key)?key:"Profile";
  more.hidden=filtered.length<=limit;
  more.textContent=all?"Show fewer":"Show all "+filtered.length;
  body.innerHTML=visible.map(m=>{
   const traits=Object.entries(m.factors||{});
   const leader=rows[0];
   const trade=traits.filter(([k,v])=>leader.factors?.[k]&&v.weight!=null&&leader.factors[k].weight!=null&&v.value!==leader.factors[k].value);
   const better=trade.find(([k,v])=>v.weight>leader.factors[k].weight);
   const worse=trade.find(([k,v])=>v.weight<leader.factors[k].weight);
   const comparison=m.i===0||!better&&!worse?"":`<b>Compared with ${escape(leader.model)}</b><p>${[better,worse].filter(Boolean).map(([k,v])=>escape(k)+" · "+escape(v.value)+" vs "+escape(leader.factors[k].value)).join("<br>")}</p>`;
   const open=opened.has(m.i),profile=keys.includes(key)?m.factors?.[key]?.value??"—":traits.filter(([,v])=>v.value!=null&&v.value!=="Unspecified").slice(0,2).map(([k,v])=>k+" · "+v.value).join(" / ")||m.profile||"Check details";
   return `<tr>${unranked?"":"<td>#"+m.rank+"</td>"}<td><button type="button" data-row="${m.i}" aria-expanded="${open}">${escape(m.model)} ${open?"−":"+"}</button>${m.current?'<span class="owned">Your model</span>':""}<span class="fitMini">${keys.includes(key)?escape(key)+" · ":""}${escape(profile)}</span></td><td>${escape(profile)}</td></tr>
   <tr class="fitStory" ${open?"":"hidden"}><td colspan="${unranked?2:3}">
   ${putter?`<div class="eyebrow">#${m.rank} · ${m.rank===1?"FORM fit":"Alternative"}</div>
   <h2>${escape(m.model)}</h2>
   ${traits.map(([k,v])=>`<div class="putterMetric"><span>${escape(k)}</span><span>${escape(v.value)}</span><strong>${v.weight==null?"Open":["Different","Close","Match"][v.weight]}</strong></div>`).join("")}
   <div class="report100Read"><section><b>What makes the case</b><p>${escape(m.why)}</p></section><section><b>What to watch</b><p>${escape(m.risk)}</p></section></div>
   `:`${traits.length?`<div class="fitTraits">${traits.map(([k,v])=>`<span>${escape(k)} · ${escape(v.value)}</span>`).join("")}</div>`:""}
   <div class="fitReasons"><section><b>Why it could fit</b><p>${escape(m.why)}</p></section>
   <section><b>Where it could fall short</b><p>${escape(m.risk)}</p></section></div>
   `}
   ${comparison}<div class="fitTry"><b>What to test</b><p>${escape(m.drill)}</p></div>
   ${m.url?`<a data-source href="${escape(m.url)}" target="_blank" rel="noopener noreferrer">${category==="ball"?"2025 robot test ↗":"View source ↗"}</a>`:""}
   </td></tr>`;
  }).join("");
  if(linkPair)body.querySelectorAll(".fitStory td").forEach((cell,i)=>linkPair(cell,visible[i].model));
  if(extras.hasOffers){
   const cells=body.querySelectorAll(".fitStory td");
   visible.forEach((row,index)=>extras.attach(cells[index],category,row.model));
  }
 }
 host.onclick=e=>{
   e.stopPropagation();
   if(extras.hasAnalytics&&e.target.closest("a[data-source]"))extras.event(category,"source_open");
   const b=e.target.closest("button");
   if(!b)return;
   if(b.hasAttribute("data-find-owned")||b.hasAttribute("data-reset-list")){
     const mine=b.hasAttribute("data-find-owned");
     select.value="";search.value=mine?current.model:"";all=false;mineOnly=mine;
     render(true);
     if(mine){
       body.querySelector('[data-row="'+current.i+'"]')?.focus();
     }else search.focus();
     return;
   }
   if(b.hasAttribute("data-sort")){
     select.value=b.dataset.sort;select.onchange();return;
   }
   if(b===more){
     const prior=body.querySelectorAll("[data-row]").length;
     all=!all;render();
     const target=body.querySelectorAll("[data-row]")[all?prior:0];
     target?.focus({preventScroll:true});
     target?.scrollIntoView({block:"nearest"});
     return;
   }
   const i=Number(b.dataset.row);
   if(opened.has(i))opened.delete(i);else opened.add(i);
   if(opened.has(i))extras.event(category,"model_open");
   b.setAttribute("aria-expanded",String(opened.has(i)));
   b.textContent=models[i].model+(opened.has(i)?" −":" +");
   b.closest("tr").nextElementSibling.hidden=!opened.has(i);
 };
 search.onkeydown=e=>{
  if(e.key==="Escape"&&search.value){e.preventDefault();search.value="";search.oninput()}
  if(e.key==="Enter"){e.preventDefault();body.querySelector("[data-row]")?.focus()}
 };
 search.oninput=()=>{mineOnly=false;all=false;render(true)};
 select.onchange=()=>{all=false;render(true)};
 render();
 extras.event(category,"results_view");
}

// Compare the same shortlist shown in the report. Never rank missing measurements.
// A quote belongs to the exact selected model and lives only in this report.
function ballPrices(root){
 const box=document.createElement("details");
 box.dataset.prices="";
 box.innerHTML=`<summary>Compare pack prices</summary>
 <small>Optional · Prices stay in this open report and never change your fit ranking.</small>
 <div class="pair">${[0,1].map(()=>`<div class="quote"><b></b>
 <label>Pack price ($)<input inputmode="decimal" type="number" min="0.01" step="0.01" placeholder="Enter price"></label>
 <label>Balls per pack<input type="number" inputmode="numeric" min="1" step="1" value="12"></label>
 <output></output></div>`).join("")}</div><p role="status"></p>`;
 root.querySelector("[data-pair-table]").after(box);
 const quotes=new Map(),cards=[...box.querySelectorAll(".quote")];
 const money=n=>"$"+n.toFixed(2);
 function update(){
  const costs=cards.map(card=>{
   const [price,qty]=card.querySelectorAll("input");
   quotes.set(card.querySelector("b").textContent,[price.value,qty.value]);
   const valid=price.validity.valid&&qty.validity.valid&&price.value&&qty.value;
   const unit=valid?price.valueAsNumber/qty.valueAsNumber:null;
   card.querySelector("output").textContent=valid?money(unit)+" per ball":(!price.validity.valid||!qty.validity.valid?"Use a positive price and a whole ball count.":"");
   return unit;
  });
  const status=box.querySelector("[role=status]");
  status.textContent="";
  if(costs.every(Number.isFinite)){
   const gap=Math.abs(costs[0]-costs[1])*12;
   const cheaper=cards[Number(costs[1]<costs[0])].querySelector("b").textContent;
   status.textContent=gap<.005?"Same cost per dozen to the nearest cent.":cheaper+" costs "+money(gap)+" less per dozen at these prices.";
  }
 }
 box.oninput=update;
 return models=>{
  cards.forEach((card,i)=>{
   const name=models[i].model;
   card.querySelector("b").textContent=name;
   const values=quotes.get(name)||["","12"];
   card.querySelectorAll("input").forEach((el,j)=>el.value=values[j]);
  });
  update();
 };
}

export function comparePair(anchor,models,category,task){
 const rows=[...new Map(models.map(m=>[m.model,m])).values()];
 if(!rows.length)return;
 if(rows.length===1){
   if(task?.[1]){
     const note=document.createElement("p");
     note.dataset.firstTest="";
     note.textContent="Test "+rows[0].model+" against a reference. "+task[1];
     anchor.before(note);
   }
   return;
 }
 const container=document.createElement("div");
 container.dataset.pairCompare="";
 anchor.before(container);
 const root=container.attachShadow({mode:"open"});
 root.innerHTML=`<style>
 :host{display:block;margin:18px 0;font:15px/1.45 system-ui;color:#223f34;min-width:0}
 *{box-sizing:border-box}details{border:1px solid #cbd8ce;padding:0 15px}
 summary{font:var(--report-toggle,23px/1.25 Georgia,serif);padding:15px 0;cursor:pointer}
 .pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px}
 label{font-weight:600;font-size:14px;min-width:0}
 select{display:block;margin-top:5px;font:16px system-ui;color:inherit;width:100%;height:46px;background:white;border:1px solid #a5b7ac;border-radius:5px;text-overflow:ellipsis}
 table{width:100%;table-layout:fixed;text-align:left;border-collapse:collapse;font-size:14px;overflow-wrap:anywhere}
 th,td{padding:10px 5px;border-bottom:1px solid #d6ded9;vertical-align:top}thead{background:#244639;color:white}
 th:first-child{width:29%}tbody tr.different{background:#eff5ef}
 p{margin:12px 0}small{display:block;margin:14px 0 18px}input{width:18px;height:18px;vertical-align:middle;accent-color:#244639}
  .read{padding:16px;background:#f4f7f4;border-left:3px solid #365745;overflow-wrap:anywhere}
 .read b{display:block;font:var(--report-toggle,22px/1.25 Georgia,serif)}
 .read span{font-size:11px;letter-spacing:.13em;text-transform:uppercase;font-weight:700}
 .read p{margin:8px 0 0}
 .quote{min-width:0;overflow-wrap:anywhere}
 .quote label,.quote output{display:block;margin-top:10px}
 .quote input{display:block;font:16px system-ui;width:100%;height:44px;border:1px solid #a5b7ac;padding:8px;color:inherit;margin:4px 0 0}
 [data-prices]{margin:12px 0;overflow-wrap:anywhere}
 [data-prices] summary{font-size:18px}
 details{border-radius:var(--report-radius,0)}
 </style><section class="read" hidden data-decision aria-live="polite"><span>Head to head</span><b></b><p></p></section>
 <details><summary>Compare two models</summary>
 <div class="pair"><label>First model<select></select></label><label>Second model<select></select></label></div>
 <p><label><input type="checkbox"> Show differences only</label></p>
 <div data-pair-table aria-live="polite"></div><small>Shading marks differences, not a winner. A dash means FORM has no comparable value.</small></details>`;
 if(category==="putter"||category==="wedges")root.querySelector("details").insertBefore(root.querySelector(".read"),root.querySelector(".pair"));
 if(task?.[1]&&category==="fairway"){
   // Contact and direction are in the overview. Keep the gap test with the pair.
   const note=document.createElement("p");
   note.textContent=task[1];
   root.querySelector(".read").append(note);
 }
 const [a,b]=root.querySelectorAll("select"),only=root.querySelector("input"),panel=root.querySelector("[data-pair-table]");
 const pricePanel=category==="ball"?ballPrices(root):null;
 function options(select,skip){
   const old=select.value;
   select.replaceChildren(...rows.filter(m=>m.model!==skip).map(m=>new Option(m.model,m.model)));
   if([...select.options].some(o=>o.value===old))select.value=old;
 }
 function render(){
   const [l,r]=[a,b].map(el=>rows.find(m=>m.model===el.value));
   pricePanel?.([l,r]);
   if(task||category==="putter"){
     const read=root.querySelector(".read");
     read.hidden=false;
     read.querySelector("span").textContent=owned&&(l===owned||r===owned)?"Your model · "+owned.model:"Head to head";
     read.querySelector("b").textContent=l.model+" vs "+r.model;
     read.querySelector("p").textContent=category==="putter"?putterContrast([l,r]):contrast(category,l,r,task);
   }
   const table=document.createElement("table");
   function cell(row,tag,text,scope){
     const el=document.createElement(tag);el.textContent=text;
     if(scope)el.scope=scope;
     row.append(el);
   }
   const head=table.createTHead().insertRow();
   for(const title of ["Trait",l.model,r.model])cell(head,"th",title,"col");
   const body=table.createTBody();
   for(const k of new Set([...Object.keys(l.factors||{}),...Object.keys(r.factors||{})])){
     const x=l.factors?.[k]?.value,y=r.factors?.[k]?.value;
     const diff=x!=null&&y!=null&&String(x)!==String(y);
     if(only.checked&&!diff)continue;
     const row=body.insertRow();
     if(diff)row.className="different";
     cell(row,"th",k,"row");cell(row,"td",x??"—");cell(row,"td",y??"—");
   }
   if(body.rows.length)panel.replaceChildren(table);
   else panel.textContent=only.checked?"No differences in the traits available for both models.":"No traits available for this pair.";
 }
 const owned=rows.find(m=>m.baseline||m.current);
 options(a);options(b,a.value);
 if(owned&&a.value!==owned.model)b.value=owned.model;
 a.onchange=()=>{options(b,a.value);render()};
 b.onchange=only.onchange=render;
 render();
 // Resolve by model name, so sorting or filtering never changes the comparison.
 const details=root.querySelector("details"),summary=details.querySelector("summary");
 const back=document.createElement("button");
 back.type="button";
 back.style.cssText="min-height:44px;font:600 14px system-ui;color:#244639;background:white;border:0;cursor:pointer";
 back.hidden=true;
 details.append(back);
 return (cell,name)=>{
   const picked=rows.find(m=>m.model===name);
   if(!picked)return;
   const other=owned&&picked!==owned?owned:rows.find(m=>m!==picked);
   const button=document.createElement("button");
   button.type="button";
   button.dataset.compareModel=name;
   button.style.cssText="display:block;margin:12px 0 4px;max-width:100%;min-height:44px;padding:10px 14px;text-align:left;white-space:normal;overflow-wrap:anywhere;font:600 14px/1.4 system-ui;letter-spacing:normal;text-transform:none;background:#214536;color:white;border:0;border-radius:6px;cursor:pointer";
   button.textContent=other===owned?"Compare with mine":"Compare with "+other.model;
   button.onclick=event=>{
     event.stopPropagation();
     a.value=name;
     options(b,name);
     b.value=other.model;
     only.checked=false;
     render();
     details.open=true;
     back.hidden=false;
     back.textContent="Back to "+name+" ↑";
     back.onclick=()=>{
       const target=button.isConnected&&button.getClientRects().length?button:anchor;
       if(target===anchor)anchor.tabIndex=-1;
       target.focus({preventScroll:true});
       target.scrollIntoView({block:"center"});
     };
     summary.focus({preventScroll:true});
     container.scrollIntoView({block:"start"});
   };
   container.style.scrollMarginTop="100px";
   cell.append(button);
 };
}
