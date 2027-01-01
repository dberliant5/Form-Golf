const home=document.querySelector("#page-home");
const body=home.querySelector("#sampleBody"),start=home.querySelector("#sampleStart");
const buttons=[...home.querySelectorAll("[data-example]")];
const labels={ball:"ball",driver:"driver",wedges:"wedge",irons:"iron",putter:"putter"};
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
let version=0,spot="high";
const study=home.querySelector(".strikeStudy");
const points=[...study.querySelectorAll("[data-study]")];
const engine=globalThis.FORM_DRIVER_VERTICAL_STRIKE_V235;
const measured=new Map(points.filter(btn=>btn.dataset.study!=="center").map(btn=>[btn.dataset.study,engine?.verticalEvidence({brand:"PING",model:"G440 K"},
 {strike:"toe",strikeSource:"confirmed",strikeConsistency:"mostly",strikeVertical:btn.dataset.study})]));
const reference=measured.get("high");
if(reference&&[...measured.values()].every(row=>row?.eligible)){
 const caption=study.querySelector("figcaption");
 caption.hidden=false;
 caption.querySelector("a").href=reference.sourceUrl;
 function choose(btn){
  spot=btn.dataset.study;
  for(const point of points)point.setAttribute("aria-pressed",String(point===btn));
  const row=measured.get(spot);
  const delta=row?.deltaYards;
  const text=row?(delta===0?"Same carry as center":Math.abs(delta).toFixed(1)+" yd "+(delta>0?"longer":"shorter")+" than center"):reference.centerCarry+" yd carry";
  caption.querySelector("output").replaceChildren(node("b",btn.textContent)," · "+text);
  if(version&&buttons[0].getAttribute("aria-pressed")==="true")display("driver");
 }
 for(const point of points){
  point.onclick=()=>choose(point);
 }
 choose(points.find(btn=>btn.dataset.study===spot));
}
async function display(id){
 const request=++version;
 for(const btn of buttons)btn.setAttribute("aria-pressed",String(btn.dataset.example===id));
 start.textContent="Start "+labels[id]+" fitting →";
 start.onclick=()=>openFit(id);
 try{
  const {sample}=await import("./home-samples.mjs");
  if(request!==version)return;
  const {profile,check,label,rows,note,source}=sample(id,spot);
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
 display(selected);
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
const previews={
 driver:["Tame the right miss.","For a right-handed golfer who often misses right.","Compare both drivers for carry and how often you miss right.","Current driver","Potential replacement","Wide misses to the right compared with a tighter group around the target."],
 irons:["Hold more greens.","For a golfer whose iron shots often finish short.","Compare carry on center and off-center strikes. Look for a tighter front-to-back spread.","Current iron","Potential replacement","A long front-to-back pattern compared with a tighter group near the pin."],
 wedges:["Match the sole to the turf.","For a steep swing in soft conditions.","Try a wider sole with more bounce. Check whether it glides through the turf without digging.","Deeper divot","Shallower divot","Side view of two paths through soft turf, one digging deeper."],
 putter:["Start it on line.","For a golfer who pushes short putts.","Roll straight putts through a gate. Compare head shapes to see which helps you start on line.","Push right","On line","Two start lines from the same ball, one missing the gate right."],
 ball:["Control the first bounce.","For a golfer whose pitches roll past the hole.","Land two balls on the same spot. Compare rollout before testing full shots.","More rollout","Less rollout","Two pitches landing together and rolling different distances."]
};
let selected="driver";
const green="#13563f",copper="#a24d1d";
// Fixed illustrative patterns, never derived from a golfer's saved results.
function cloud(x,y,rx,ry,angle,color,offset){
 const shots=[[-.84,.05],[-.62,-.55],[-.5,.5],[-.32,-.18],[-.18,.73],[0,-.64],[.06,.24],[.26,-.09],[.42,.61],[.54,-.56],[.7,.14],[.9,-.1]];
 return '<g transform="translate('+x+' '+y+') rotate('+angle+')" fill="'+color+'">'+
 shots.map(([a,b],i)=>'<circle class="fitShot" style="--delay:'+(offset+i*35)+'ms" cx="'+a*rx+'" cy="'+(offset?-b:b)*ry+'" r="3.45"/>').join("")+
 '<ellipse class="fitOval" rx="'+rx+'" ry="'+ry+'" stroke="'+color+'" fill-opacity=".11"/></g>';
}
function diagram(id){
 const line=(d,color)=>'<path d="'+d+'" stroke="'+color+'" fill="none" stroke-width="3" stroke-linecap="round"/>';
 const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'">'+t+'</text>';
 if(id==="driver"||id==="irons")return '<path d="M200 18V174" stroke="#516655" stroke-dasharray="4 4"/>'+
 label(182,14,"Target")+label(9,20,"Longer ↑")+label(9,164,"Shorter ↓")+
 (id==="driver"?cloud(255,97,128,36,21,copper,0)+cloud(195,89,78,30,10,green,420):
 cloud(211,104,49,69,-24,copper,0)+cloud(196,75,38,32,-8,green,420));
 if(id==="wedges")return '<path d="M0 84H400V174H0Z" fill="#b5a176" opacity=".23"/>'+line("M0 84H400",green)+label(12,74,"Soft turf")+
 line("M72 18Q196 258 345 26",copper)+line("M85 18Q199 178 330 26",green);
 if(id==="putter")return '<g fill="'+green+'"><circle cx="200" cy="22" r="12"/><circle cx="166" cy="81" r="6"/><circle cx="234" cy="81" r="6"/></g>'+
 line("M200 150L300 24",copper)+line("M200 150V22",green)+'<circle cx="200" cy="150" r="10" fill="white" stroke="#68776b"/>'+label(118,85,"Gate");
 return line("M12 134H388","#819580")+line("M24 88Q84 -41 154 134","#566754")+
 line("M154 134Q196 51 238 134Q260 99 280 134H365",copper)+line("M154 134Q180 81 206 134Q219 116 232 134H255",green)+label(108,155,"Landing spot")+
 '<circle cx="365" cy="134" r="5" fill="'+copper+'"/><circle cx="255" cy="134" r="5" fill="'+green+'"/>';
}
function preview(id){
 selected=id;
 const [headline,profile,advice,a,b,description]=previews[id];
 for(const btn of home.querySelectorAll("[data-preview]")){
  btn.setAttribute("aria-pressed",String(btn.dataset.preview===id));
  if(btn.dataset.preview===id)home.querySelector("#fitKind").textContent=btn.textContent;
 }
 const launch=home.querySelector("#startHomeDriver");
 launch.textContent="Start "+labels[id]+" fitting →";
 launch.onclick=()=>openFit(id);
 home.querySelector("#fitHeadline").textContent=headline;
 home.querySelector("#fitProfile").textContent=profile;
 home.querySelector("#fitAdvice").textContent=advice;
 home.querySelector("#fitGraphic").innerHTML='<svg viewBox="0 0 400 174" role="img" aria-label="Illustration: '+description+'">'+diagram(id)+'</svg><div><span>'+a+'</span><span>'+b+'</span></div>';
}
for(const btn of home.querySelectorAll("[data-preview]"))btn.onclick=()=>preview(btn.dataset.preview);
preview(selected);
