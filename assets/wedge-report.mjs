import {soleSpecs,soleAdvice,soleSummary} from "./wedge-sole.mjs";
import {comparePair} from "./fit-explorer.mjs";

export function grade(m){
 if(m.unscored||!m.possible)return "—";
 const ratio=m.score/m.possible;
 return ratio>=.75?"A":ratio>=.5?"B":ratio>=.25?"C":"D";
}
const keys=["Shots","Turf","Delivery"];
const signal=f=>f.weight==null?"Open":["Different","Close","Match"][f.weight];
const css=`
#ironRoot .wReport .reportBlock{padding:10px 0}
#ironRoot .wReport .fitCover{padding:18px 22px;margin-bottom:6px}
#ironRoot .wReport .fitCover h1{font-size:clamp(28px,4vw,42px);line-height:1.08;margin:6px 0}
#ironRoot .wReport .fitCover p{font:400 15px/1.42 system-ui;margin:6px 0}
#ironRoot .wReport .fitCover nav{margin-top:12px;padding-top:10px}
#ironRoot .wReport p.fine,#ironRoot .wReport .wExplain{font:400 14px/1.45 system-ui;margin:6px 0;color:#465d52}
#ironRoot .wReport .wControls{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}
#ironRoot .wReport .wControls>*{width:100%;height:44px;box-sizing:border-box;border:1px solid #b6c9bf;background:white;color:#15392d;border-radius:6px;font:16px system-ui;margin:0;padding:0 10px;min-width:0}
#ironRoot .wTable{border-collapse:collapse;width:100%;table-layout:fixed;font:14px/1.35 system-ui;text-align:left;color:#15392d;overflow-wrap:anywhere}
#ironRoot .wTable :is(th,td){text-align:left;padding:9px 5px;border-bottom:1px solid #d9e2db}
#ironRoot .wTable th{background:#eef3ed;font:600 13px/1.3 system-ui}
#ironRoot .wTable button{color:inherit;background:none;cursor:pointer;border:0;text-align:left;padding:3px 0;min-height:44px;font:600 14px/1.3 system-ui;width:100%}
#ironRoot .wTable th:first-child{width:46px}
#ironRoot .wTable th:nth-child(2){width:26%}
#ironRoot .wTable th:nth-child(3){width:24%}
#ironRoot .wTable [data-grade]{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#edf0ea;font:600 16px system-ui}
#ironRoot .wTable [data-grade=A]{background:#174433;color:white}
#ironRoot .wTable [data-grade=B]{background:#d3e9d6;color:#214430}
#ironRoot .wTable [data-match="2"]{color:#185237;font-weight:650}
#ironRoot .wTable [data-match="0"]{color:#854824}
#ironRoot .wTable small{display:block;font:13px/1.4 system-ui;color:#4d6056}
#ironRoot .wTable .wCompact{display:none}
#ironRoot .wTable .fitStory td{padding:14px;background:#f1f6f1}
#ironRoot .wReport .wTable .fitStory p{font:15px/1.45 system-ui;margin:4px 0 9px}
#ironRoot .wTable a{color:inherit;text-decoration:underline}
#ironRoot .wReport .wExplain summary{font-size:14px}
@media(max-width:700px){
 #ironRoot .wTable .wWide{display:none}
 #ironRoot .wTable .wCompact{display:block}
 #ironRoot .wTable th:nth-child(2){width:auto}
 #ironRoot .wTable th:nth-child(3){width:35%}
 #ironRoot .wTable :is(th,td){padding:7px 3px;font-size:13px}
 #ironRoot .wTable th:first-child{width:38px}
 #ironRoot .wReport .fitCover{padding:15px}
}
`;
export function wedgeLayout({a,models,titleLine,tied,heading,verdict,feedbackLine,advice,extra,reason,wedgeNote}){
 const lead=models[0],s=soleSummary(a);
 const headline=tied.length?tied.length+1+" wedges tied for first":titleLine;
 const summary=lead.factors.Shots.weight===0?"The top fit has no direct match for "+a.shots.toLowerCase()+". Test that shot before switching.":
  (tied.length?"Start with the tied rows. ": "This sole matches your focus on "+a.shots.toLowerCase()+". ")+
  (tied.length?"Compare contact at the same loft on "+a.shots.toLowerCase()+".":lead.risk);
 return `<div id="ironReviewPanel" class="wReport"><style>${css}</style>
 <div class="ironHero"><div class="eyebrow">${a.role?a.role+" · "+a.targetLofts.map(n=>n+"°").join(" / "):"Wedges"} · Grade ${grade(lead)} · ${tied.length?"Equal matches":lead.current?"Keep as your benchmark":"First to test"}</div>
 <h1 tabindex="-1">${headline}</h1><p>${summary}</p></div>
 <section class="reportBlock"><div data-explorer></div></section>
 <section class="reportBlock currentIron"><div class="eyebrow">Your baseline</div><h2>${heading}</h2>
 ${s?'<p class="fine">'+s+'</p>':""}<p>${verdict} ${soleAdvice(a)||advice}</p>
 <details><summary>Carry gaps and test plan</summary><p>${extra}</p><p>${feedbackLine} ${soleAdvice(a)?advice:""}</p><p class="fine">${wedgeNote}</p></details>
 </section></div>`;
}
export function wedgeTable(host,models,a,task,reference){
 const rows=models.map((m,i)=>({...m,i,spec:soleSpecs(a,m).lines,rank:1+models.findIndex(x=>x.score===m.score)}));
 const multi=rows.length>1;
 host.innerHTML=`<div class="eyebrow">Loft, grind and bounce</div>
 <p class="fine">Select a wedge for the tradeoff and drill. Grades reflect your answers. Rank stays fixed when sorting.</p>
 ${multi?'<div class="wControls"><select aria-label="Sort wedge matches"><option value="">Overall fit</option><option>Shots</option><option>Turf</option><option>Delivery</option><option>Model name</option></select><input aria-label="Find a wedge" type="search" placeholder="Find a wedge"></div>':""}
 <table class="wTable" aria-label="Wedge fit grades"><thead><tr><th>Fit</th><th>Wedge</th><th>Loft → bounce</th>${keys.map(k=>'<th class="wWide">'+k+'</th>').join("")}</tr></thead><tbody></tbody></table>
 <div role="status"></div>
 <details class="wExplain"><summary>How to read your grades</summary>
 Your grade uses the share of available fit points for your preferred shot, turf and delivery. A starts at 75%, B at 50%, C at 25% and D falls below 25%. The fixed set can lose points for gaps. A grade describes a match to your answers, not a performance prediction. Open means we lack a signal. Ties share a rank. The table shows the target lofts for this wedge when selected. Verify hand and finish before buying.</details><div data-pair-anchor></div>`;
 const body=host.querySelector("tbody"),sort=host.querySelector("select"),search=host.querySelector("input");
 function render(openFirst=false){
  const k=sort?.value,needle=search?.value.trim().toLowerCase()||"";
  const list=rows.filter(m=>needle.split(/\s+/).every(word=>m.model.toLowerCase().includes(word)));
  if(k)list.sort((x,y)=>k==="Model name"?x.model.localeCompare(y.model):(y.factors[k].weight??-1)-(x.factors[k].weight??-1));
  host.querySelector("[role=status]").textContent=list.length?"":"No matching wedge. Clear the search to see all options.";
  body.innerHTML=list.map((m,i)=>{
   const open=openFirst&&i===0;
   const f=m.factors;
   return `<tr><td><span data-grade="${grade(m)}">${grade(m)}</span><small>#${m.rank}</small></td>
    <td><button type="button" data-row="${m.i}" aria-expanded="${open}" aria-controls="whyWedge${m.i}">${m.model} ${open?"−":"+"}</button>${m.current?"<small>Your wedge</small>":""}
    <small class="wCompact">${k&&keys.includes(k)?k:"Shots"} · ${signal(f[keys.includes(k)?k:"Shots"])}</small></td>
    <td>${m.spec.join("<br>")}</td>
    ${keys.map(key=>'<td class="wWide" data-match="'+f[key].weight+'">'+signal(f[key])+'<small>'+f[key].value+'</small></td>').join("")}</tr>
    <tr class="fitStory" id="whyWedge${m.i}" ${open?"":"hidden"}><td colspan="6">
     <b>${m.score} of ${m.possible} fit points</b>
     <p class="wCompact">${keys.map(key=>key+" · "+signal(f[key])+" ("+f[key].value+")").join("<br>")}</p>
     <p>${m.why}</p><b>Where it could fall short</b><p>${m.risk}</p><b>Your test</b><p>${m.drill}</p>
     <a data-source href="${m.url}" target="_blank" rel="noopener noreferrer">Manufacturer specs ↗</a>
    </td></tr>`;
  }).join("");
 }
 body.onclick=e=>{
  const button=e.target.closest("[data-row]");
  if(!button)return;
  for(const b of body.querySelectorAll("[data-row]")){
   const open=b===button&&b.getAttribute("aria-expanded")!=="true";
   b.setAttribute("aria-expanded",String(open));
   b.textContent=rows[b.dataset.row].model+(open?" −":" +");
   b.closest("tr").nextElementSibling.hidden=!open;
  }
  button.scrollIntoView({block:"nearest"});
 };
 if(multi){
  sort.onchange=()=>render(true);
  search.oninput=()=>render(true);
 }
 render();
 const pair=reference?[reference,...rows.filter(m=>m.model!==reference.model)]:rows;
 if(pair.length>1)comparePair(host.querySelector("[data-pair-anchor]"),pair.map(m=>({...m,factors:{...m.factors,
  "Fit grade":{value:grade(m)},"Loft → bounce":{value:soleSpecs(a,m).lines.join(" · ")}
 }})),"wedges",task);
}
