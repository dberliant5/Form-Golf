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
 host.innerHTML=`<style>
 #driverExperience #step4 [data-group="strike"],#driverExperience #step4 .formVisualPanel{display:none!important}
 #step4 .formStrikeFaceWrap{margin:32px 0 18px;color:#203e32}
 #step4 .formStrikeFaceWrap h2{font:400 clamp(25px,3.4vw,37px)/1.13 Georgia,serif;margin:0 0 10px;letter-spacing:-.025em}
 #step4 .formStrikeFaceWrap p{font:15px/1.5 system-ui;color:#506055;margin:8px 0 12px}
 #step4 .formStrikeSurface{position:relative;width:100%;max-width:650px;margin:auto;aspect-ratio:730/330;touch-action:manipulation}
 #step4 .formStrikeSurface img,#step4 .formStrikeSurface svg{display:block;width:100%;height:100%;object-fit:contain;object-position:left center;filter:drop-shadow(0 9px 8px #11251f25)}
 #step4 .driverZones{position:absolute;left:17.123%;right:17.123%;top:27.88%;height:63.64%;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr)}
 #step4 .formStrikeSurface.mirror img,#step4 .formStrikeSurface.mirror svg{transform:scaleX(-1)}
 #step4 .mirror .driverZones{direction:rtl}
 #step4 .driverZones button{display:grid;place-items:center;cursor:crosshair;position:relative;border:0;padding:0;background:transparent;min-width:0;min-height:0;color:white;font:700 clamp(9px,1.7vw,13px)/1 system-ui;letter-spacing:.1em;text-transform:uppercase;text-shadow:0 1px 3px black,0 0 5px black}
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
 <img src="assets/driver-face-studio.svg" alt="" width="660" height="330">
 <svg viewBox="0 0 730 330" aria-hidden="true" style="position:absolute;inset:0">
 <path d="M285 93V301M445 93V301M125 162H605M125 232H605" stroke="white" stroke-width="1.4" opacity=".42" stroke-dasharray="5 6"/>
 </svg>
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
     
     const x=surface.classList.contains('mirror')?1-u:u;
     if(x<90/730||x>635/730||v<.22||v>.97)return;
     b=host.querySelectorAll('.driverZones button')[(v<162/330?0:v<232/330?3:6)+(x<285/730?0:x<445/730?1:2)];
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
