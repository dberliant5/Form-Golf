import {testOrder} from "./wedge-fit.mjs";
import {gapPanel} from "./wedge-performance.mjs";
import {decision,comparisonPoints} from "./wedge-decision.mjs";
import {buildRows,soleSpecs,soleAdvice,soleSummary,actualStamp} from "./wedge-sole.mjs";
import {comparePair} from "./fit-explorer.mjs";

export function grade(m){
 if(m.unscored||!m.possible)return "—";
 const ratio=m.score/m.possible;
 return ratio>=.75?"A":ratio>=.5?"B":ratio>=.25?"C":"D";
}
export function gradeDetail(m){
 if(!m.points||grade(m)==="—")return "";
 const parts=Object.entries(m.points).map(([key,[earned,max]])=>key+" "+(max?earned+"/"+max:"unscored"));
 if(m.adjustment)parts.push("Fixed set gap −"+Math.abs(m.adjustment));
 const next={D:["C",.25],C:["B",.5],B:["A",.75]}[grade(m)];
 const boundary=next?next[0]+" starts at "+Math.ceil(m.possible*next[1]):"A starts at "+Math.ceil(m.possible*.75);
 return '<p data-fit-math>'+parts.join(" · ")+'<br>'+boundary+' points. Your current results guide the decision to switch separately.</p>';
}
const keys=["Shots","Turf","Delivery"];
const signal=f=>f.weight==null?"Open":["Different","Close","Match"][f.weight];
const bullets=items=>'<ul class="wPoints">'+items.map(item=>'<li>'+item+'</li>').join("")+'</ul>';
function decisionSummary(d){
 if(!d.takeaway)return "<p>"+d.reason+"</p>";
 const issue=d.issues[0],good=d.strengths;
 const main=issue||d.takeaway;
 return `<dl class="wRead"><div><dt>${issue?"Focus":"Why"}</dt><dd>${main[0].toUpperCase()+main.slice(1)}</dd></div>
 ${good.length?"<div><dt>Preserve</dt><dd>"+(good.length>1?bullets(good.slice(0,2)):good[0])+"</dd></div>":""}</dl>`;
}
export function fitHeadline(m){
 if(m.current)return "Your current model";
 if(!m.points||grade(m)==="—")return "Compare in person";
 const scored=keys.filter(k=>m.points[k][1]>0);
 const hits=scored.filter(k=>m.points[k][0]===m.points[k][1]);
 if(m.adjustment<0)return "Check the fixed loft gaps";
 if(scored.length&&hits.length===scored.length)return "Matches all scored priorities";
 return hits.length?"Matches "+hits.join(" and ").toLowerCase():"Check the trade-offs";
}
const css=`
#ironRoot .wBoard .wSetup summary{cursor:pointer;min-height:44px;padding:11px 0;box-sizing:border-box;color:#234738;font-weight:600}
#ironRoot .wBoard .wSetup ul{padding-left:19px;margin:3px 0}
#ironRoot .wBoard .wRange{color:#234738;font-size:15px}
#ironRoot .wReport .wRead{display:grid;gap:8px;margin:12px 0;font:400 15px/1.45 system-ui;color:white}
#ironRoot .wRead div{display:grid;grid-template-columns:5em 1fr;gap:8px}
#ironRoot .wRead dt{font-weight:650;color:#d1e5cc}
#ironRoot .wRead dd{margin:0}
#ironRoot .wReport .wGaps{width:100%;border-collapse:collapse;table-layout:fixed;font:400 15px/1.4 system-ui;font-variant-numeric:tabular-nums}
#ironRoot .wGaps :is(th,td){text-align:right;border-bottom:1px solid #d7e1d9;padding:9px 5px;overflow-wrap:anywhere}
#ironRoot .wGaps th:first-child{text-align:left}
#ironRoot .wGaps th{font-weight:550}
#ironRoot .wGaps .wNearby{color:#153e30;background:#ebf4ec}
#ironRoot .wReport .wPoints{margin:5px 0 12px;padding-left:19px;font:400 15px/1.45 system-ui}
#ironRoot .wPoints li+li{margin-top:5px}
#ironRoot .wReport .wStoryTitle{font:650 18px/1.3 system-ui;margin:0 0 10px}
#ironRoot .wTable .wStoryGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:12px 22px;margin-top:10px}
#ironRoot .wTable .wStoryGrid>div{min-width:0;border-top:1px solid #cedcd1;padding-top:10px}
#ironRoot .wTable .wStoryGrid b{font:650 15px/1.4 system-ui}
#ironRoot .wTable .wMath summary{padding:10px 0;font-size:14px}
#ironRoot .wTable .wMath{margin:0;border:0;background:transparent;padding:0}

#ironRoot .wReport .wRead .wPoints{margin:0}
#ironRoot .wReport .fitCover .wConfidence{background:none;border:0;padding:0;margin:4px 0 0;color:white}
#ironRoot .wReport .fitCover .wConfidence summary{display:flex;align-items:center;gap:6px;min-height:44px;cursor:pointer;font:inherit;color:inherit;padding:0;background:none}
#ironRoot .wConfidence summary::-webkit-details-marker{display:none}
#ironRoot .wConfidence summary:after{content:"+";font:20px system-ui;color:#d1e5cc}
#ironRoot .wConfidence[open] summary:after{content:"−"}
#ironRoot .wReport .currentIron h3{margin:18px 0 8px;border-top:1px solid #ccd9d1;padding-top:16px;font:600 18px/1.3 system-ui}
#ironRoot.formRead .wReport .confidence{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font:550 14px/1.4 system-ui;color:white}
#ironRoot.formRead .wReport .confidence meter{height:16px;width:clamp(40px,13vw,84px);accent-color:#b8e9c4}
#ironRoot.formRead .wReport .confidence meter::-webkit-meter-bar{background:#ffffff33;border:0}
#ironRoot.formRead .wReport .confidence meter::-webkit-meter-optimum-value{background:#b8e9c4}
#ironRoot.formRead .wReport .fitCover .basis{font-size:14px;color:#dbece2;margin:4px 0}
#ironRoot.formRead .wReport .wDecision{font:500 16px/1.5 system-ui;color:#1c4034}

#ironRoot.formRead .wReport{
 --report-font:system-ui,-apple-system,"Segoe UI",sans-serif;
 --report-radius:10px;
 --report-toggle:550 16px/1.4 var(--report-font);
 font:400 16px/1.5 var(--report-font);letter-spacing:normal;color:#183c30;
 font-variant-numeric:tabular-nums;
}
#ironRoot.formRead .wReport .eyebrow{font:600 12px/1.5 var(--report-font);letter-spacing:.085em;color:#426050}
#ironRoot.formRead .wReport .wSlotTab{border:1px solid #c6d4cc;border-radius:9px;min-height:44px;flex:0 1 74px;min-width:48px;background:white;color:#294f40;font:600 15px var(--report-font);cursor:pointer}
#ironRoot.formRead .wReport .wSlotTab[aria-pressed=true]{color:white;background:#1e4537;border-color:#1e4537}
#ironRoot.formRead .wReport .reportBlock{padding:10px 0}
#ironRoot.formRead .wReport .currentIron{padding:clamp(16px,3vw,24px);border-radius:12px;margin-top:4px}
#ironRoot.formRead .wReport h2{font:550 clamp(21px,3vw,26px)/1.24 var(--report-font);letter-spacing:-.018em;margin:5px 0 8px}
#ironRoot.formRead .wReport .fitCover{border:0;border-radius:14px;padding:clamp(17px,3vw,26px);margin-bottom:10px}
#ironRoot.formRead .wReport .fitCover .eyebrow{color:#d1e5cc}
#ironRoot.formRead .wReport .fitCover h1{font:550 clamp(27px,3.6vw,36px)/1.16 var(--report-font);letter-spacing:-.024em;margin:7px 0;text-wrap:balance}
#ironRoot.formRead .wReport .fitCover p{font:400 16px/1.48 var(--report-font);margin:6px 0;max-width:64ch}
#ironRoot.formRead .wReport .fitCover nav{display:flex;margin:16px 0 -6px;padding:7px 0 0;border-top:1px solid #ffffff38}
#ironRoot.formRead .wReport nav button{display:flex;align-items:center;justify-content:center;flex:1;gap:6px;min-height:46px;cursor:pointer;background:transparent;border:0;color:white;font:500 14px/1.35 var(--report-font);padding:6px 0}
#ironRoot.formRead .wReport nav button:is(:hover,:focus-visible){background:#ffffff14}
#ironRoot.formRead .wReport .fitReturn{display:block;margin:0 0 4px auto;background:transparent;border:0;min-height:44px;color:#3b6051;font:500 14px var(--report-font);cursor:pointer}
#ironRoot.formRead .wReport p.fine,#ironRoot .wReport .wExplain{font:400 15px/1.48 system-ui;margin:6px 0 12px;color:#465d52}
#ironRoot.formRead .wReport summary{font:var(--report-toggle)}
#ironRoot .wReport .wControls{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}
#ironRoot .wReport .wControls>*{width:100%;height:44px;box-sizing:border-box;border:1px solid #b6c9bf;background:white;color:#15392d;border-radius:6px;font:16px system-ui;margin:0;padding:0 10px;min-width:0}
#ironRoot .wTable{border-collapse:collapse;width:100%;table-layout:fixed;font:400 15px/1.42 system-ui;font-variant-numeric:tabular-nums;text-align:left;color:#15392d;overflow-wrap:anywhere}
#ironRoot .wTable :is(th,td){text-align:left;padding:9px 5px;border-bottom:1px solid #d9e2db}
#ironRoot .wTable th{background:#eef3ed;font:550 14px/1.4 system-ui}
#ironRoot .wTable button{color:inherit;background:none;cursor:pointer;border:0;text-align:left;padding:3px 0;min-height:44px;font:550 15px/1.4 system-ui;letter-spacing:-.01em;width:100%}
#ironRoot .wTable th:first-child{width:46px}
#ironRoot .wTable th:nth-child(2){width:26%}
#ironRoot .wTable th:nth-child(3){width:24%}
#ironRoot .wTable [data-grade]{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#edf0ea;font:600 16px system-ui}
#ironRoot .wTable [data-grade=A]{background:#174433;color:white}
#ironRoot .wTable [data-grade=B]{background:#d3e9d6;color:#214430}
#ironRoot .wTable [data-match="2"]{color:#185237;font-weight:550}
#ironRoot .wTable [data-match="0"]{color:#854824}
#ironRoot .wTable small{display:block;font:400 14px/1.4 system-ui;color:#4d6056}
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
 #ironRoot .wTable :is(th,td){padding:8px 3px;font-size:14px}
 #ironRoot .wTable th:first-child{width:38px}
 #ironRoot.formRead .wReport nav button{font-size:13px;flex-direction:column}
 #ironRoot .wTable small{font-size:13px}
 #ironRoot .wTable button{font-weight:550}
}
`;
export function wedgeLayout({a,models,reference,heading,feedbackLine,advice,extra,wedgeNote}){
 const d=decision(a),s=soleSummary(a),label=["","Limited","Moderate","Strong"][d.level];
 const challenger=models.find(m=>!m.current);
 const compare=challenger?comparisonPoints(a,challenger,reference):[];
 return `<div id="ironReviewPanel" class="wReport"><style>${css}</style>
 <div class="ironHero"><div class="eyebrow">${a.role?a.role+" · "+a.targetLofts.map(n=>n+"°").join(" / "):"Wedges"} · Your decision</div>
 <h1 tabindex="-1">${d.title}</h1>${decisionSummary(d)}
 ${d.issues?.length?`<p class="wRule"><strong>${d.takeaway}</strong></p>`:""}
 <details class="wConfidence"><summary><span class="confidence"><meter aria-label="Decision confidence" min="0" max="3" value="${d.level}" aria-valuetext="${label}"></meter>Decision confidence · ${label}</span></summary>
 <p class="basis">${d.basis}</p></details></div>
 ${d.title==="Recheck your carry gaps"?gapPanel(a,models):""}
 <section class="reportBlock"><div data-explorer></div></section>
 ${d.title!=="Recheck your carry gaps"?gapPanel(a,models):""}
 <section class="reportBlock currentIron"><div class="eyebrow">Your baseline</div><h2>${heading}</h2>
 ${s?bullets(s.split("  /  ")):""}
 ${challenger?.contactTrial?`<p><b>Contact check · ${challenger.model}</b> ${challenger.contactTrial} Your reported contact breaks otherwise equal fits without adding points.</p>`:""}
 ${compare.length?'<b>Against '+challenger.model+'</b>'+bullets(compare):""}
 ${d.strengths?.length>2?"<b>Also preserve</b>"+bullets(d.strengths.slice(2)):""}
 ${d.steps.length?'<h3>Your practice plan</h3><ul class="fitSteps">'+d.steps.map(([label,text])=>'<li><strong>'+label+'</strong> '+text+'</li>').join("")+'</ul>':""}
 ${d.issues?.length>1?'<b>Also check</b>'+bullets(d.issues.slice(1)):""}
 <details><summary>How to test</summary>${a.setup?"":"<p>"+extra+"</p>"}${[feedbackLine,advice,soleAdvice(a)].some(Boolean)?bullets([feedbackLine,advice,soleAdvice(a)].filter(Boolean)):""}<p class="fine">${wedgeNote}</p></details>
 </section></div>`;
}
export function closeRead(a,models,reference){
 const first=models[0];
 if(!first||grade(first)==="—")return "";
 const peers=models.filter(m=>grade(m)===grade(first));
 const count=peers.filter(m=>m.score===first.score).length;
 const lines=[];
 if(count>1){
  const tied=peers.slice(0,count);
  const primary=tied.filter(m=>m.points.Shots[0]===first.points.Shots[0]);
  const leaders=tied.filter(m=>testOrder(m,first)===0);
  lines.push(count+" tied on points.");
  if(primary.length<tied.length)lines.push(a.shots==="All-around versatility"?"Versatility comes first.":"Your main shot comes first.");
  if(leaders.length<primary.length){
   const contactBreak=first.contactTrial&&primary.some(m=>!!m.secondMatch===!!first.secondMatch&&!m.contactTrial);
   const why=contactBreak?" to check your reported contact":" for added coverage of "+first.secondMatch.toLowerCase();
   lines.push("Test "+leaders.map(m=>m.model).join(" and ")+" first"+why+".");
  }else if(leaders.length===tied.length)lines.push("No clear winner on your shot priorities.");
  const split=keys.filter(k=>new Set(tied.map(m=>m.points[k][0])).size>1);
  if(split.length){
   for(const k of split){
    const best=Math.max(...tied.map(m=>m.points[k][0]));
    const leaders=tied.filter(m=>m.points[k][0]===best);
    lines.push(leaders.map(m=>m.model).join(" and ")+" "+(leaders.length>1?"lead":"leads")+" on "+k.toLowerCase()+".");
   }
  }else{
   lines.push("They earned identical points for shots, turf and delivery.");
   const builds=tied.map(m=>buildRows(a,m.model));
   if(builds.every(rs=>rs.length===1&&rs[0].loft===builds[0][0].loft)){
    const options=new Set(builds.map(rs=>rs[0].bounce));
    if(options.size===1&&!options.has("Bounce unverified"))lines.push("All list "+builds[0][0].bounce+" at "+builds[0][0].loft+"°.");
   }
  }
 }else if(peers.length>1){
  lines.push(peers.length+" wedges earned grade "+grade(first)+". "+first.model+" leads "+first.score+" to "+peers[1].score+" on fit points.");
 }
 if(reference?.score>=first.score&&!reference.unscored){
  lines.push(reference.score===first.score?"Your wedge matches the top score.":"Your wedge outscores the shortlist.");
 }else if(!lines.length)return "";
 const hold=decision(a).title.startsWith("Keep your");
 const metric=({"Bunkers":"first attempts that stay on the green","Full swings":"shots in your carry window","Open-face shots":"open-face shots finishing near the hole"})[a.shots]||"finishes near the hole";
 lines.push(hold?"Keep yours unless another wedge consistently gives you more "+metric+".":"Count "+metric+" in repeat tests. Match lofts where possible.");
 return lines.join(" ");
}
export function wedgeTable(host,models,a,task,reference){
 const rows=models.map((m,i)=>({...m,i,spec:soleSpecs(a,m).lines,rank:1+models.findIndex(x=>testOrder(x,m)===0)}));
 const broad=a.shots==="All-around versatility";
 const multi=rows.length>1;
 host.innerHTML=`<div class="eyebrow">Loft, grind and bounce</div>
 <p class="fine" data-close-read>${closeRead(a,models,reference)||"Grades describe shot, turf and delivery fit. They don’t predict improvement or spin."} Select a wedge for the comparison.</p>
 ${multi?'<div class="wControls"><select aria-label="Sort wedge matches"><option value="">Overall fit</option><option>Shots</option><option>Turf</option><option>Delivery</option><option>Model name</option></select><input aria-label="Find a wedge" type="search" placeholder="Find a wedge"></div>':""}
 <table class="wTable" aria-label="Wedge fit grades"><thead><tr><th>Fit</th><th>Wedge</th><th>Loft → bounce</th>${keys.map(k=>'<th class="wWide">'+k+'</th>').join("")}</tr></thead><tbody></tbody></table>
 <div role="status"></div>
 <details class="wExplain"><summary>How to read your grades</summary>
 Your grade uses the share of available fit points for your preferred shot, turf and delivery. A starts at 75%, B at 50%, C at 25% and D falls below 25%. The fixed set can lose points for gaps. A grade describes a match to your answers, not a performance prediction. Open means we lack a signal. Numbers show test order. ${a.shots==="Chips"?"Chip performance isn’t scored. Compare turf and delivery, then test chips.":a.play?.second==="Chips"?"Chipping is a practice test only. Equal totals favor the main shot.":broad?"Equal totals favor versatility first. Your optional shot only breaks a remaining tie.":"Equal totals favor more points for your main shot, then a documented match for your optional second shot."} Remaining ties share a rank. The table shows the target lofts for this wedge when selected. Verify hand and finish before buying.</details><div data-pair-anchor></div>`;
 const body=host.querySelector("tbody"),sort=host.querySelector("select"),search=host.querySelector("input");
 function render(openFirst=false){
  const k=sort?.value,needle=search?.value.trim().toLowerCase()||"";
  const list=rows.filter(m=>needle.split(/\s+/).every(word=>m.model.toLowerCase().includes(word)));
  if(k)list.sort((x,y)=>k==="Model name"?x.model.localeCompare(y.model):(y.factors[k].weight??-1)-(x.factors[k].weight??-1));
  host.querySelector("[role=status]").textContent=list.length?"":"No matching wedge. Clear the search to see all options.";
  body.innerHTML=list.map((m,i)=>{
   const open=openFirst&&i===0;
   const f=m.factors,points=comparisonPoints(a,m,reference);
   return `<tr><td><span data-grade="${grade(m)}">${grade(m)}</span><small>#${m.rank}</small></td>
    <td><button type="button" data-row="${m.i}" aria-expanded="${open}" aria-controls="whyWedge${m.i}">${m.model} ${open?"−":"+"}</button>${m.current?"<small>Your wedge</small>":""}
    <small class="wCompact">${k&&keys.includes(k)?k:"Shots"} · ${signal(f[keys.includes(k)?k:"Shots"])}</small></td>
    <td>${m.spec.join("<br>")}</td>
    ${keys.map(key=>'<td class="wWide" data-match="'+f[key].weight+'">'+signal(f[key])+'<small>'+f[key].value+'</small></td>').join("")}</tr>
    <tr class="fitStory" id="whyWedge${m.i}" ${open?"":"hidden"}><td colspan="6">
     <div class="wStoryTitle">${fitHeadline(m)}</div>
     <details class="wMath"><summary>${m.score} of ${m.possible} fit points · See breakdown</summary>${gradeDetail(m)}
     ${a.play?.second?(a.shots==="Chips"||a.play.second==="Chips")?`<p>Practice · ${a.play.second} · Unscored</p>`:`<p>${broad?"Tie-breaker":"Second shot"} · ${a.play.second} · ${m.secondMatch?"Profile match":!m.points.Shots[0]?(broad?"No versatility match, so the tie-breaker doesn’t apply":"Main shot unmatched, so no second priority applied"):"No specific match in this profile"}. No extra points.</p>`:""}
     <p class="wCompact">${keys.map(key=>key+" · "+signal(f[key])+" ("+f[key].value+")").join("<br>")}</p>
     </details>
     <div class="wStoryGrid">
     ${points.length?"<div><b>Compared with yours</b>"+bullets(points)+"</div>":""}
     <div><b>What to test</b><p>${m.drill}</p></div>
     <div><b>Why it’s listed</b><p>${m.why}</p></div>
     <div><b>Where it could fall short</b><p>${m.risk}</p></div></div>
     <a data-source href="${m.url}" target="_blank" rel="noopener noreferrer">Manufacturer specs ↗</a>
    </td></tr>`;
  }).join("");
  if(linkPair)body.querySelectorAll(".fitStory td").forEach((cell,i)=>linkPair(cell,list[i].current?pair[0].model+(stamp?" · current "+stamp.split(" · ")[0]:""):list[i].model));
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
 const stamp=actualStamp(a);
 const control=reference&&{...reference,baseline:true};
 const pair=control?[control,...rows.filter(m=>!m.current)]:rows;
 const linkPair=pair.length>1&&comparePair(host.querySelector("[data-pair-anchor]"),pair.map(m=>({...m,
  builds:m.baseline?buildRows({...a,targetLofts:null},m.model).filter(r=>r.label===stamp):buildRows(a,m.model),
  model:m.baseline&&stamp?m.model+" · current "+stamp.split(" · ")[0]:m.model,factors:{...m.factors,
  ...(a.play?.second?(a.shots==="Chips"||a.play.second==="Chips")?{["Practice · "+a.play.second]:{value:"Unscored"}}:{[(broad?"Tie-breaker · ":"Also · ")+a.play.second]:{value:m.secondMatch?"Profile match":m.points.Shots[0]?"Unconfirmed":broad?"No versatility match":"Main shot unmatched"}}:{}),
  "Fit grade":{value:grade(m)},"Fit points":{value:m.score+" / "+m.possible},"Loft → bounce":{value:m.baseline&&stamp?stamp:soleSpecs(a,m).lines.join(" · ")}
 }})),"wedges",task);
 render();
}

