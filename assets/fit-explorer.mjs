// Use the same comparison controls across interviews without rescaling the
// category-specific evidence. Lower weights sort last. Missing data stays blank.
export function explorer(host,models){
 if(!host||!models.length)return;
 const keys=[...new Set(models.flatMap(m=>Object.keys(m.factors||{})))];
 const escape=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
 const rows=models.map((m,i)=>({...m,i,rank:m.score==null?i+1:1+models.findIndex(x=>x.score===m.score)}));
 host.innerHTML=`<div class="eyebrow">Your shortlist</div><h2>Compare your options</h2>
 <div class="fields"><label>Sort by<select><option value="">Overall fit</option>${keys.map(k=>`<option>${escape(k)}</option>`).join("")}<option>Model name</option></select></label>
 <label>Find a model<input type="search" placeholder="Brand or model"></label></div>
 <p class="fine" role="status"></p>
 <table class="fitList"><thead><tr><th>Fit</th><th>Model</th><th>Profile</th></tr></thead><tbody></tbody></table>
 <button class="btn ghost" type="button" data-more></button>`;
 const select=host.querySelector('select'),search=host.querySelector('input'),body=host.querySelector("tbody"),more=host.querySelector("[data-more]");
 let all=false,opened=new Set([0]);
 function render(){
  const key=select.value,term=search.value.trim().toLowerCase();
  const filtered=rows.filter(x=>x.model.toLowerCase().includes(term));
  const weight=m=>m.factors?.[key]?.weight??-Infinity;
  if(key)filtered.sort((a,b)=>key==="Model name"?a.model.localeCompare(b.model):weight(b)-weight(a)||a.i-b.i);
  const visible=all?filtered:filtered.slice(0,5);
  host.querySelector('[role=status]').textContent=filtered.length?`Showing ${visible.length} of ${filtered.length}. Tap a model for its fit story. Ranks show overall fit.`:"No matches. Try another name.";
  host.querySelector('th:last-child').textContent=keys.includes(key)?key:"Profile";
  more.hidden=filtered.length<=5;
  more.textContent=all?"Show top five":"Show all "+filtered.length;
  body.innerHTML=visible.map(m=>{
   const traits=Object.entries(m.factors||{});
   const open=opened.has(m.i),profile=keys.includes(key)?m.factors?.[key]?.value??"—":traits.slice(0,2).map(([,v])=>v.value).join(" · ")||m.profile;
   return `<tr><td>#${m.rank}</td><td><button type="button" data-row="${m.i}" aria-expanded="${open}">${escape(m.model)} ${open?"−":"+"}</button></td><td>${escape(profile)}</td></tr>
   <tr class="fitStory" ${open?"":"hidden"}><td colspan="3">
   ${traits.length?`<div class="fitTraits">${traits.map(([k,v])=>`<span>${escape(k)} · ${escape(v.value)}</span>`).join("")}</div>`:""}
   <b>Why it could fit</b><p>${escape(m.why)}</p>
   <b>Where it could fall short</b><p>${escape(m.risk)}</p>
   <b>What to test</b><p>${escape(m.drill)}</p>
   ${m.url?`<a href="${escape(m.url)}" target="_blank" rel="noopener noreferrer">View source ↗</a>`:""}
   </td></tr>`;
  }).join("");
 }
 host.onclick=e=>{
   e.stopPropagation();
   const b=e.target.closest("button");
   if(!b)return;
   if(b===more){all=!all;render();return}
   const i=Number(b.dataset.row);
   if(opened.has(i))opened.delete(i);else opened.add(i);
   b.setAttribute("aria-expanded",String(opened.has(i)));
   b.textContent=models[i].model+(opened.has(i)?" −":" +");
   b.closest("tr").nextElementSibling.hidden=!opened.has(i);
 };
 search.oninput=()=>{all=false;render()};
 select.onchange=()=>{all=false;render()};
 render();
}
