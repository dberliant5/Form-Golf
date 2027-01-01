const home=document.querySelector("#page-home");
const body=home.querySelector("#sampleBody"),start=home.querySelector("#sampleStart");
const toggle=home.querySelector("#seeExample"),guide=home.querySelector("#testGuide");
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
let version=0;
async function display(id){
 const request=++version;
 home.querySelector("#sampleHeading").textContent=home.querySelector("#fitKind").textContent+" · What to test";
 body.textContent="Loading…";
 delete body.dataset.ready;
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
  if(request===version)body.textContent="This guide couldn’t load. You can still start your fitting.";
 }
}
function collapseGuide(restoreFocus=false){
 version++;
 guide.hidden=true;
 toggle.setAttribute("aria-expanded","false");
 toggle.textContent="See what to test";
 if(restoreFocus){
  toggle.focus({preventScroll:true});
  toggle.scrollIntoView({block:"nearest"});
 }
}
toggle.onclick=async()=>{
 if(!guide.hidden)return collapseGuide(true);
 toggle.focus({preventScroll:true});
 toggle.setAttribute("aria-expanded","true");
 toggle.textContent="Hide testing guide";
 guide.hidden=false;
 const pending=display(selected);
 const request=version;
 await pending;
 if(request===version&&document.activeElement===toggle)guide.scrollIntoView({block:"nearest"});
};
home.querySelector("#closeGuide").onclick=()=>collapseGuide(true);
guide.addEventListener("keydown",event=>{
 if(event.key==="Escape")collapseGuide(true);
});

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
new MutationObserver(()=>{if(home.classList.contains("active"))refreshRecent();else collapseGuide()}).observe(home,{attributes:true,attributeFilter:["class"]});
window.addEventListener("storage",refreshRecent);
const previews={
 driver:["Tame the right miss.","For a right-handed golfer who often misses right.","Compare both drivers for carry and how often you miss right.","Current driver","Potential replacement","Two current drives finish out of bounds on the right. The potential replacement groups slightly farther up the fairway."],
 irons:["Hold more greens.","For a golfer whose approaches roll off the back.","Aim for the same landing spot with both irons. Compare how far each ball rolls after it lands.","Current iron","Potential replacement","Three current iron shots finish beyond the back edge. All twelve potential replacement shots stop on the green."],
 wedges:["Match the sole to the turf.","For a steep swing in soft conditions.","Try a wider sole with more bounce. Check whether it glides through the turf without digging.","Deeper divot","Shallower divot","Soft turf in cross section. The narrow sole digs deeper. The wider sole leaves a shallower divot."],
 putter:["Start it on line.","For a golfer who pushes short putts.","Alternate putters on the same short, straight putt. At a consistent pace, which one misses right less often?","Push right","On line","Overhead view. The solid line leads to the cup. The dashed line passes just outside the right edge."],
 ball:["Control the first bounce.","For a golfer whose pitches roll past the hole.","Land two balls on the same spot. Compare rollout before testing full shots.","More rollout","Less rollout","Two pitches landing together and rolling different distances."]
};
let selected="driver";
const green="#13563f",copper="#a24d1d";
// Fixed illustrative patterns, never derived from a golfer's saved results.
function cloud(x,y,rx,ry,angle,color,offset,pattern){
 const shots=pattern??[[-.84,.05],[-.62,-.55],[-.5,.5],[-.32,-.18],[-.18,.73],[0,-.64],[.06,.24],[.26,-.09],[.42,.61],[.54,-.56],[.7,.14],[.9,-.1]];
 return '<g transform="translate('+x+' '+y+') rotate('+angle+')" fill="'+color+'">'+
 shots.map(([a,b],i)=>'<circle class="fitShot" style="--delay:'+(offset+i*35)+'ms" cx="'+a*rx+'" cy="'+(offset?-b:b)*ry+'" r="3.45"/>').join("")+
 '<ellipse class="fitOval" rx="'+rx+'" ry="'+ry+'" stroke="'+color+'" fill-opacity=".11"/></g>';
}
// The driver guide is a fixed overhead illustration. Up the page is longer.
function driverMap(){
 const current=[[-.84,.05],[-.62,-.55],[-.5,.5],[-.32,-.18],[-.18,.73],[.025,-.51],[.06,.24],[.26,-.09],[.42,.61],[.54,-.56],[.76,.14],[.9,-.1]];
 const replacement=[[-.84,-.1],[-.62,-.55],[-.44,.53],[-.32,-.18],[-.23,.79],[.04,.58],[.17,-.64],[.26,-.4],[.42,.61],[.54,-.56],[.7,.14],[.9,-.1]];
 return `<defs>
   <pattern id="fairwayStripe" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
    <rect width="40" height="40" fill="#dce8bf"/><rect width="20" height="40" fill="#cfdfb2"/>
   </pattern>
  </defs>
  <rect width="400" height="194" fill="#94b293"/>
  <path d="M104 0 C133 66 91 135 112 194 H264 C247 130 288 72 265 0Z" fill="url(#fairwayStripe)" stroke="#72936c" stroke-width="1.5"/>
  <rect x="334" width="66" height="194" fill="#ebcdbc"/>
  <path d="M334 0V194" stroke="#965636" stroke-width="2"/>
  <path d="M334 0V194" stroke="white" stroke-width="2.5" stroke-dasharray="8 5"/>
  <path d="M190 31V194" stroke="#40674d" stroke-dasharray="4 4"/>
  <g text-anchor="middle" fill="#153927" font-weight="600" font-size="14">
   <text x="190" y="21">Fairway</text><text x="302" y="21">Rough</text><text x="367" y="21" fill="#75361f">OB</text>
  </g>
  <text x="10" y="21">Longer ↑</text><text x="10" y="183">Shorter ↓</text>
  <g stroke="#fffaf0" stroke-width="1.1">
   ${cloud(253,110,128,36,21,copper,0,current)}
   ${cloud(190,83,78,30,10,green,420,replacement)}
  </g>`;
}
function ironMap(){
 const current=[[-51,-40],[-11,-56],[29,-45],[-64,-10],[18,-15],[49,-15],[-32,-17],[-54,21],[30,7],[60,20],[-13,34],[52,41]];
 const replacement=[[-48,-5],[-37,17],[-31,-21],[-18,4],[-7,23],[10,8],[17,-16],[34,18],[46,1],[28,-6],[-12,-19],[3,26]];
 function group(points,x,y,rx,ry,angle,color,delay){
  return `<g transform="translate(${x} ${y})" fill="${color}" stroke="#fff9ed">
   <ellipse class="fitOval" transform="rotate(${angle})" rx="${rx}" ry="${ry}" stroke="${color}" fill-opacity=".1"/>
   ${points.map(([a,b],i)=>`<circle class="fitShot" cx="${a}" cy="${b}" r="3.65" style="--delay:${delay+35*i}ms"/>`).join("")}
  </g>`;
 }
 return `<defs>
  <pattern id="greenMow" width="32" height="32" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
   <rect width="32" height="32" fill="#d5e4b3"/><rect width="16" height="32" fill="#dceabd"/>
  </pattern>
 </defs>
 <rect width="400" height="194" fill="#91ae8e"/>
 <path d="M115 194Q144 160 125 126L256 123L286 194" fill="#b0cb97"/>
 <path d="M56 78C22 90 22 162 62 154S50 135 66 108Q86 69 56 78M319 54C354 43 389 81 364 101S337 71 321 74Q296 73 319 54" fill="#eddfba" stroke="#74926c" stroke-width="4"/>
 <path id="puttingSurface" d="M93 86C112 42 151 48 189 48S257 34 293 76S292 155 256 161C214 166 199 147 154 163S68 140 93 86Z" fill="url(#greenMow)" stroke="#719560" stroke-width="5"/>
 <g font-size="14" font-weight="600" fill="#173d2d">
 <text x="12" y="22">Long ↑</text><text x="15" y="183">Front</text></g>
 ${group(current,210,74,77,63,17,copper,0)}
 ${group(replacement,197,107,55,35,7,green,420)}
 <ellipse cx="197" cy="107" rx="5" ry="2.6" fill="#15362b"/>
 <path d="M197 107V70" stroke="#233e2c" stroke-width="2"/>
 <path d="M198 70L218 76L198 83Z" fill="#b44326" stroke="#fff8e6" stroke-width=".8"/>`;
}
function turfDefs(){
 return `<defs>
  <radialGradient id="ballLight" cx=".32" cy=".26" r=".8"><stop stop-color="#fff"/><stop offset=".64" stop-color="#fffef9"/><stop offset="1" stop-color="#b6bdb0"/></radialGradient>
  <linearGradient id="steelFace" x2=".25" y2="1"><stop stop-color="#4c5c59"/><stop offset=".26" stop-color="#fffef4"/><stop offset=".55" stop-color="#a1afab"/><stop offset=".85" stop-color="#e1e7da"/><stop offset="1" stop-color="#73817d"/></linearGradient>
  <pattern id="soil" width="27" height="17" patternUnits="userSpaceOnUse">
   <rect width="27" height="17" fill="#b49b77"/><path d="M2 4l3 1m16 4 2 -1M12 14l3 -2" stroke="#846949" opacity=".55"/><path d="M10 5h2m12 9h2" stroke="#ead9b8"/>
  </pattern>
 </defs>`;
}
function wedgeMap(){
 function cutaway(wide){
  const accent=wide?green:copper;
  const edge=wide?107:132;
  const sole=wide?"M52 -35Q43 -10 70 3Q102 16 136 0":"M52 -35Q49 -17 73 -10Q112 4 136 0";
  return `<g transform="translate(${wide?200:0} 0)">
   <text x="100" y="23" text-anchor="middle" font-weight="600" font-size="15" fill="#203f30">${wide?"Wider sole":"Narrow sole"}</text>
   <path d="M0 106H200V194H0Z" fill="url(#soil)"/>
   <path d="M0 106H200" stroke="#46653a" stroke-width="9"/>
   <path d="${Array.from({length:50},(_,i)=>'M'+(i*4)+' 104l-2 -'+(5+i%4)+' 4 6 2 -7').join('')}" fill="none" stroke="#78974c" stroke-width="1.7"/>
   <path d="${wide?"M25 92Q82 123 136 106L134 92Z":"M24 92Q57 128 138 133L135 92Z"}" fill="#f6efdf"/>
   <path d="${wide?"M25 99Q82 127 136 109":"M24 99Q65 135 138 135"}" stroke="${accent}" fill="none" stroke-width="3"/>
   <path d="M9 105H192" stroke="#4b503b" stroke-dasharray="4 4" opacity=".65"/>
   <g transform="translate(0 ${edge})">
    <g stroke="#293c36" stroke-width="1.4" stroke-linejoin="round">
     <path d="M132 -17L${wide?164:172} ${-1-edge}h8L141 -15Z" fill="url(#hoselMetal)"/>
     <g transform="translate(138 -23) rotate(20)">
      <path d="M-5 -24H5L6 -14H-6Z" fill="#24312e"/>
      <path d="M-5 -21H5" stroke="#c9bb8c"/>
      <path d="M-6 -14H6V8Q6 21 1 23L-13 10Q-6 8 -6 1Z" fill="url(#hoselMetal)"/>
     </g>
     <path d="${sole}Z" fill="url(#hoselMetal)"/>
     <path d="${sole}" fill="none" stroke="${accent}" stroke-width="3"/>
     <path d="M136 0Q96 -5 65 -20C47 -29 40 -61 59 -64C83 -67 104 -41 121 -32Q127 -29 134 -32L141 -21Q142 -7 136 0Z" fill="url(#steelFace)"/>
     <path d="M68 -58L124 -26L127 -6Q98 -12 70 -22Z" fill="#899590" fill-opacity=".48" stroke="none"/>
     <path d="M72 -57L74 -22M123 -27L126 -7" stroke="#fffdf2" stroke-width="1"/>
     <path d="M75 -49L96 -41M75 -44L108 -32M76 -39L119 -24M76 -34L120 -19M77 -29L121 -14M78 -24L116 -11" stroke="#394743" stroke-width="1.3"/>
     <path d="M53 -51Q54 -31 69 -25M71 -19Q102 -6 134 -3" stroke="#fffff6" fill="none"/>
    </g>
   </g>
   <path d="M12 46L36 63m-11 0h11l-4 -11" fill="none" stroke="${accent}" stroke-width="2.5"/>
   <path d="M157 105V${wide?117:140}m-5 0h10M152 105h10" stroke="#47351e" stroke-width="1.6"/>
   <text x="100" y="177" font-size="15" fill="#30271c" font-weight="600" text-anchor="middle">${wide?"Glides through":"Digs in"}</text>
  </g>`;
 }
 return turfDefs()+'<defs><linearGradient id="hoselMetal"><stop stop-color="#566561"/><stop offset=".32" stop-color="#f8f9f1"/><stop offset=".68" stop-color="#889792"/><stop offset="1" stop-color="#435450"/></linearGradient></defs><rect width="400" height="194" fill="#f6efdf"/>'+cutaway(false)+cutaway(true)+'<path d="M200 0V194" stroke="#fff9eb" stroke-width="4"/>';
}
function puttMap(){
 return turfDefs()+`<rect width="400" height="194" fill="#ccdfad"/>
  <path d="M0 22H400M0 72H400M0 122H400M0 172H400" stroke="#bad19e" stroke-width="24" opacity=".62"/>
  <circle cx="338" cy="88" r="12" fill="#142f25" stroke="#fffef2" stroke-width="2"/>
  <circle cx="338" cy="88" r="9" fill="#0f241b"/>
  <g transform="translate(34 88)" stroke="#253930">
   <rect x="-14" y="-21" width="18" height="42" rx="4" fill="url(#steelFace)"/>
   <path d="M-10 0H4M0 -18V18" stroke-width="2"/>
   <path d="M-6 -15L-39 -49" stroke-width="5"/>
  </g>
  <g fill="#1a3a29" font-size="14" text-anchor="middle" font-weight="600">
   <text x="338" y="60">Cup</text>
   <text x="332" y="144">Just outside</text>
  </g>
  <path d="M52 88L365 109" stroke="${copper}" stroke-width="2.4" stroke-dasharray="6 4"/>
  <path d="M52 88H335" stroke="${green}" stroke-width="2.4"/>
  <path d="M322 84L330 88L322 92" stroke="${green}" stroke-width="2.4" fill="none"/>
  <circle cx="365" cy="109" r="4.8" fill="url(#ballLight)" stroke="${copper}" stroke-width="1.8"/>
  <circle cx="53" cy="90" r="5.4" fill="#53684c" opacity=".3"/>
  <circle cx="52" cy="88" r="4.8" fill="url(#ballLight)" stroke="#72876c"/>
  <path d="M49 88H55" stroke="#203929" stroke-width="1.2"/>`;
}
function diagram(id){
 const line=(d,color)=>'<path d="'+d+'" stroke="'+color+'" fill="none" stroke-width="3" stroke-linecap="round"/>';
 const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'">'+t+'</text>';
 if(id==="driver")return driverMap();
 if(id==="irons")return ironMap();
 if(id==="wedges")return wedgeMap();
 if(id==="putter")return puttMap();
 return line("M12 134H388","#819580")+line("M24 88Q84 -41 154 134","#566754")+
 line("M154 134Q196 51 238 134Q260 99 280 134H365",copper)+line("M154 134Q180 81 206 134Q219 116 232 134H255",green)+label(108,155,"Landing spot")+
 '<circle cx="365" cy="134" r="5" fill="'+copper+'"/><circle cx="255" cy="134" r="5" fill="'+green+'"/>';
}
function preview(id){
 if(id!==selected)collapseGuide();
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
 home.querySelector("#fitGraphic").innerHTML='<svg viewBox="0 0 400 '+(id==="ball"?174:194)+'" role="img" aria-label="Illustration: '+description+'">'+diagram(id)+'</svg><div><span>'+a+'</span><span>'+b+'</span></div>';
}
for(const btn of home.querySelectorAll("[data-preview]"))btn.onclick=()=>preview(btn.dataset.preview);
preview(selected);

if("IntersectionObserver" in window){
 const graphic=home.querySelector("#fitGraphic");
 const reveal=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){
   graphic.classList.remove("awaitView");
   reveal.disconnect();
  }
 },{threshold:0.25});
 graphic.classList.add("awaitView");
 reveal.observe(graphic);
}
