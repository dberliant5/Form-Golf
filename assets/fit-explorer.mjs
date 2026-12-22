import {extras} from "./result-extras.mjs";
// Use the same comparison controls across interviews without rescaling the
// category-specific evidence. Lower weights sort last. Missing data stays blank.
export function explorer(host,models,category){
 if(!host||!models.length)return;
 const keys=[...new Set(models.flatMap(m=>Object.keys(m.factors||{})))].filter(k=>new Set(models.map(m=>m.factors?.[k]?.weight)).size>1);
 const escape=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
 const rows=models.map((m,i)=>({...m,i,rank:m.score==null?i+1:1+models.findIndex(x=>x.score===m.score)}));
 const putter=category==="putter";
 host.innerHTML=(putter?`<div class="eyebrow">Compare putters</div><h2>See where every head stands</h2>
 <p>Choose a trait to sort by fit. The rank beside each putter stays tied to your overall fit.</p>
 <div class="putterTabs" role="group" aria-label="Compare by trait">${["",...keys].map(k=>`<button type="button" data-sort="${escape(k)}" aria-pressed="${!k}">${escape(k||"Overall fit")}</button>`).join("")}</div>`:'<div class="eyebrow">Your shortlist</div><h2>Compare your options</h2>')+`
 <div class="fields" ${models.length===1?"hidden":""}><label>Sort by<select><option value="">Overall fit</option>${keys.map(k=>`<option>${escape(k)}</option>`).join("")}<option>Model name</option></select></label>
 <label>Find a model<input type="search" placeholder="Brand or model"></label></div>
 <p class="fine" role="status"></p>
 <table class="fitList"><thead><tr><th>Fit</th><th>Model</th><th>Profile</th></tr></thead><tbody></tbody></table>
 <button class="btn ghost" type="button" data-more></button>`;
 const select=host.querySelector('select'),search=host.querySelector('input'),body=host.querySelector("tbody"),more=host.querySelector("[data-more]");
 let all=false,opened=new Set([0]);
 function render(reset=false){
  const key=select.value,term=search.value.trim().toLowerCase();
  for(const b of host.querySelectorAll("[data-sort]"))b.setAttribute("aria-pressed",String(b.dataset.sort===key));
  const filtered=rows.filter(x=>x.model.toLowerCase().includes(term));
  const weight=m=>m.factors?.[key]?.weight??-Infinity;
  if(key)filtered.sort((a,b)=>key==="Model name"?a.model.localeCompare(b.model):weight(b)-weight(a)||a.i-b.i);
  const limit=key||term?5:Math.max(5,filtered.filter(m=>m.rank===1).length);
  const visible=all?filtered:filtered.slice(0,limit);
  if(reset)opened=new Set(visible.length?[visible[0].i]:[]);
  host.querySelector('[role=status]').textContent=models.length===1?"Only one model matches your filters.":filtered.length?`Showing ${visible.length} of ${filtered.length}. ${key?"Ranks show overall fit. ":""}Tap a model to see its tradeoffs.`:"No matches. Try another name.";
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
   const open=opened.has(m.i),profile=keys.includes(key)?m.factors?.[key]?.value??"—":traits.slice(0,2).map(([k,v])=>k+" · "+v.value).join(" / ")||m.profile;
   return `<tr><td>#${m.rank}</td><td><button type="button" data-row="${m.i}" aria-expanded="${open}">${escape(m.model)} ${open?"−":"+"}</button>${m.current?'<span class="owned">Your model</span>':""}</td><td>${escape(profile)}</td></tr>
   <tr class="fitStory" ${open?"":"hidden"}><td colspan="3">
   ${putter?`<div class="eyebrow">#${m.rank} · ${m.rank===1?"FORM fit":"Alternative"}</div>
   <h2>${escape(m.model)}</h2>
   ${traits.map(([k,v])=>`<div class="putterMetric"><span>${escape(k)}</span><span>${escape(v.value)}</span><strong>${v.weight==null?"Open":["Different","Close","Match"][v.weight]}</strong></div>`).join("")}
   <div class="report100Read"><section><b>What makes the case</b><p>${escape(m.why)}</p></section><section><b>What to watch</b><p>${escape(m.risk)}</p></section></div>
   `:`${traits.length?`<div class="fitTraits">${traits.map(([k,v])=>`<span>${escape(k)} · ${escape(v.value)}</span>`).join("")}</div>`:""}
   <b>Why it could fit</b><p>${escape(m.why)}</p>
   <b>Where it could fall short</b><p>${escape(m.risk)}</p>
   `}
   ${comparison}<b>What to test</b><p>${escape(m.drill)}</p>
   ${m.url?`<a data-source href="${escape(m.url)}" target="_blank" rel="noopener noreferrer">View source ↗</a>`:""}
   </td></tr>`;
  }).join("");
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
 search.oninput=()=>{all=false;render(true)};
 select.onchange=()=>{all=false;render(true)};
 render();
 extras.event(category,"results_view");
}
