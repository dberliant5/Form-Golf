// Driver impact map. Keep the original strike group as a fallback for the interview.
(function(){
 'use strict';
 const panel=document.querySelector('#driverExperience #step4');
 const legacy=panel?.querySelector('[data-group="strike"]');
 if(!legacy||typeof state==='undefined'||panel.querySelector('.formStrikeFaceWrap'))return;
 const host=document.createElement('div');
 host.className='formStrikeFaceWrap';
 const heights=['high','middle','low'],sides=['heel','center','toe'];
 const label=(y,x)=>y==='middle'?x[0].toUpperCase()+x.slice(1):(y==='high'?'High ':'Low ')+x;
 const face='M74 192 C78 134 129 109 215 91 C356 62 539 61 633 94 C689 114 722 168 707 233 C693 301 644 325 564 339 C452 359 282 347 176 318 C106 300 66 257 74 192Z';
 host.innerHTML=`<style>
 #driverExperience #step4 [data-group="strike"],#driverExperience #step4 .formVisualPanel{display:none!important}
 #step4 .formStrikeFaceWrap{margin:32px 0 18px;color:#203e32}
 #step4 .formStrikeFaceWrap h2{font:400 clamp(25px,3.4vw,37px)/1.13 Georgia,serif;margin:0 0 10px;letter-spacing:-.025em}
 #step4 .formStrikeFaceWrap p{font:15px/1.5 system-ui;color:#506055;margin:8px 0 12px}
 #step4 .formStrikeSurface{position:relative;width:100%;max-width:650px;margin:auto;aspect-ratio:760/390;touch-action:manipulation}
 #step4 .formStrikeSurface svg{display:block;width:100%;height:100%;filter:drop-shadow(0 9px 8px #11251f25)}
 #step4 .driverZones{position:absolute;left:13.16%;right:9.47%;top:26.15%;height:55.4%;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr)}
 #step4 .formStrikeSurface.mirror svg{transform:scaleX(-1)}
 #step4 .mirror .driverZones{left:9.47%;right:13.16%;direction:rtl}
 #step4 .driverZones button{display:grid;place-items:center;cursor:crosshair;position:relative;border:0;padding:0;background:transparent;min-width:0;min-height:0;color:white;font:700 clamp(9px,1.7vw,13px)/1 system-ui;letter-spacing:.1em;text-transform:uppercase;text-shadow:0 1px 3px black}
 #step4 .driverZones button:focus-visible{outline:3px solid #9fe5c9;outline-offset:-4px;border-radius:12px}
 #step4 .driverZones button[aria-pressed=true]::after{content:"";position:absolute;inset:50% auto auto 50%;transform:translate(-50%,-50%);width:clamp(18px,4vw,30px);aspect-ratio:1;border:3px solid white;background:#23a582;border-radius:50%;box-shadow:0 0 0 6px #b9ffdf55,0 1px 6px #000}
 #step4 .driverZones button[aria-pressed=true]{color:transparent;text-shadow:none}
 #step4 [data-strike-label]{text-align:center;display:block;margin:0 0 16px;font:600 16px/1.5 system-ui}
 #step4 .driverChoices{display:grid;grid-template-columns:1fr 1fr;gap:10px}
 #step4 .driverChoices button{min-height:52px;background:white;padding:13px 10px;text-align:left;font:600 14px/1.4 system-ui;color:#203e32;border:1px solid #bfcac4;cursor:pointer}
 #step4 .driverChoices button[aria-pressed=true]{background:#edf5f0;border-color:#355d4b;box-shadow:inset 0 0 0 1px #355d4b}
 #step4 .formStrikeFaceWrap [hidden]{display:none!important}
 #step4 .formStrikeFaceWrap h3{margin:22px 0 12px;font:500 22px/1.2 Georgia,serif}
 </style>
 <h2>Where do you tend to strike the face?</h2>
 <p>Tap your usual impact spot. The heel is next to the shaft.</p>
 <div class="formStrikeSurface" role="group" aria-label="Driver face strike location">
 <svg viewBox="0 0 760 390" aria-hidden="true">
 <defs>
 <linearGradient id="dChrome"><stop stop-color="#171c20"/><stop offset=".16" stop-color="#767f89"/><stop offset=".34" stop-color="#f3f7f9"/><stop offset=".54" stop-color="#677079"/><stop offset=".84" stop-color="#252b30"/><stop offset="1" stop-color="#899196"/></linearGradient>
 <linearGradient id="dCrown" x2=".16" y2="1"><stop stop-color="#a8b2b6"/><stop offset=".08" stop-color="#373e43"/><stop offset=".17" stop-color="#10171d"/><stop offset=".67" stop-color="#070d10"/><stop offset=".93" stop-color="#1d262a"/><stop offset="1" stop-color="#657176"/></linearGradient>
 <linearGradient id="dTi" x1="0" y1=".2" x2="1" y2=".65"><stop stop-color="#161b20"/><stop offset=".2" stop-color="#48535b"/><stop offset=".41" stop-color="#252e33"/><stop offset=".68" stop-color="#151d23"/><stop offset=".93" stop-color="#4a535a"/><stop offset="1" stop-color="#101820"/></linearGradient>
 <radialGradient id="dLight" cx=".4" cy=".08" r=".9"><stop stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#9aaab4" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></radialGradient>
 <pattern id="dMilling" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M0 1L7 5M0 5L7 1" stroke="#cadbe5" stroke-width=".65" opacity=".22"/></pattern>
 <pattern id="dCarbon" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0h6v6H0zm6 6h6v6H6z" fill="#fff" opacity=".065"/></pattern>
 <path id="dFace" d="${face}"/><clipPath id="dClip"><use href="#dFace"/></clipPath>
 </defs>
 <g transform="rotate(-29 96 155)"><path d="M74 -42H116V180H74Z" fill="url(#dChrome)"/><path d="M67 58H123L129 198H61Z" fill="url(#dCrown)" stroke="#111"/><path d="M67 69H123M65 94H125" stroke="#b9c7cb" stroke-width="5"/><path d="M66 80H124" stroke="#48655e" stroke-width="8"/></g>
 <path id="dBody" d="M47 187Q42 112 138 78C303 19 557 25 648 61Q743 99 736 211Q727 331 597 358C484 382 231 367 141 329Q45 289 47 187Z" fill="url(#dCrown)" stroke="#272f36" stroke-width="4"/>
 <use href="#dBody" fill="url(#dCarbon)"/>
 <path d="M101 110Q330 5 626 61" fill="none" stroke="#d6ddde" stroke-width="3" opacity=".48"/>
 <path d="M382 53l12 10 12-10" fill="none" stroke="#ecf5f3" stroke-width="3"/>
 <use href="#dFace" stroke="url(#dChrome)" stroke-width="13"/><use href="#dFace" fill="url(#dTi)" stroke="#0d1418" stroke-width="4"/>
 <g clip-path="url(#dClip)"><use href="#dFace" fill="url(#dMilling)"/><use href="#dFace" fill="url(#dLight)"/>
 ${Array.from({length:11},(_,i)=>{
   const y=112+i*20,l=300-Math.sin(i*Math.PI/10)*44,r=790-l;
   const path='M95 '+y+'H'+l+'M'+r+' '+y+'H692';
   return '<path d="'+path+'" stroke="#0f151a" stroke-width="5"/><path d="'+path+'" stroke="#afbac1" opacity=".69" stroke-width="2.2"/>';
 }).join('')}
 <g fill="none" stroke="#bfc8cd" opacity=".25">${[0,1,2,3,4].map(i=>`<ellipse cx="394" cy="210" rx="${81+i*9}" ry="${72+i*8}"/>`).join('')}</g>
 <path d="M296 78V350M492 71V353M64 174H715M62 246H716" stroke="#edf5f8" stroke-width="2" opacity=".42" stroke-dasharray="6 8"/>
 </g></svg>
 <div class="driverZones">${heights.flatMap(y=>sides.map(x=>`<button type="button" data-x="${x}" data-y="${y}" aria-label="${label(y,x)}" title="${label(y,x)}">${x==='center'&&y!=='middle'?y:y==='middle'&&x!=='center'?x:''}</button>`)).join('')}</div></div>
 <output data-strike-label aria-live="polite"></output>
 <div class="driverChoices"><button type="button" data-other="varied">All over the face</button><button type="button" data-other="unknown">Not sure</button></div>
 <div data-frequency><h3>How repeatable is it?</h3><div class="driverChoices"><button type="button" data-frequency-value="mostly">Usually the same area</button><button type="button" data-frequency-value="tends">Moves around the face</button></div></div>`;
 const surface=host.querySelector('.formStrikeSurface');
 const precise=()=>sides.includes(state.strike);
 const readout=()=>precise()?label(state.strikeVertical||'middle',state.strike):state.strike==='varied'?'All over the face':state.strike==='unknown'?'Not sure':'No strike selected';
 function refresh(){
   surface.classList.toggle('mirror',state.handed!=='left');
   host.querySelector('[data-strike-label]').textContent=readout();
   host.querySelector('[data-frequency]').hidden=!precise();
   for(const b of host.querySelectorAll('button')){
     const d=b.dataset;
     const selected=d.x?d.x===state.strike&&d.y===state.strikeVertical:d.other?d.other===state.strike:d.frequencyValue===state.strikeConsistency;
     b.setAttribute('aria-pressed',String(selected));
   }
   legacy.querySelectorAll('.opt').forEach(b=>b.classList.toggle('on',b.dataset.v===state.strike));
   const source=document.getElementById('strikeSourceV150');
   if(source){
     if(host.nextElementSibling!==source)host.after(source);
     source.classList.toggle('hidden',!precise());
     source.querySelectorAll('.opt').forEach(b=>b.classList.toggle('on',b.dataset.v===state.strikeSource));
   }
 }
 function reset(){
   Object.assign(state,{strike:null,strikeX:null,strikeY:null,strikeVertical:null,strikeConsistency:null,strikeSource:''});
   refresh();
 }
 host.addEventListener('click',e=>{
   let b=e.target.closest('button');
   if(!b&&surface.contains(e.target)){
     const r=surface.getBoundingClientRect();
     const u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
     if(u<.06||u>.94||v<.16||v>.9)return;
     const x=surface.classList.contains('mirror')?1-u:u;
     b=host.querySelectorAll('.driverZones button')[(v<.446?0:v<.63?3:6)+(x<.39?0:x<.647?1:2)];
   }
   if(!b)return;
   const {x,y,frequencyValue,other}=b.dataset;
   if(!x&&!frequencyValue&&!other)return;
   if(frequencyValue)state.strikeConsistency=frequencyValue;
   else{
     if(!x||state.strike!==x||state.strikeVertical!==y){state.strikeSource='';state.strikeConsistency=null}
     state.strike=x||other;
     state.strikeVertical=y||other;
     state.strikeX=x?(sides.indexOf(x)+.5)/3:null;
     state.strikeY=y?(heights.indexOf(y)+.5)/3:null;
     if(other)state.strikeConsistency=other==='varied'?'all_over':'unknown';
   }
   document.getElementById('formInputWarning')?.remove();
   refresh();
 });
 const intro=legacy.previousElementSibling;
 if(intro?.tagName==='P')intro.hidden=true;
 legacy.after(host);
 reset();
 // The interview can enter this step through Continue, Back or Edit.
 new MutationObserver(()=>{if(!panel.classList.contains('hidden'))refresh()}).observe(panel,{attributes:true,attributeFilter:['class']});
 const driver=document.getElementById('driverExperience');
 let active=driver.classList.contains('active');
 new MutationObserver(()=>{
   const now=driver.classList.contains('active');
   if(now&&!active&&(!state.handed||!state.strike))reset();
   active=now;
 }).observe(driver,{attributes:true,attributeFilter:['class']});
 window.formDriverImpact={readout,refresh,reset};
})();
