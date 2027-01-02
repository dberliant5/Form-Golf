import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const controller=readFileSync(new URL('../assets/driver-results-controller-v96.js',import.meta.url),'utf8');
const decide=runInNewContext('('+controller.slice(controller.indexOf('function recommendation('),controller.indexOf('function currentContext(')).trim()+')',{r1:x=>Math.round(x*10)/10});
const best={s:{overall:80}};
assert.match(decide(best,{score:84,exact:true}).text,/leads .*4\.0 fit points/);
assert.match(decide(best,{score:80,exact:true}).text,/tie on modeled fit/);
assert.match(decide(best,{score:83,exact:false}).text,/estimate/);
assert.match(decide(best,{score:null}).text,/enough product evidence/);
import {contrast,firstTest} from '../assets/fit-decisions.mjs';
assert.equal(firstTest("driver",{priority:"distance"})[0],1);
assert.equal(firstTest("ball",{priority:"Feel"})[0],2);
assert.equal(firstTest("wedges",{shots:"Bunkers"})[0],1);
const sampleHead=(model,value,weight)=>({model,score:10,factors:{Spread:{value,weight}}});
const narrow=sampleHead("Narrow","4 yd",0),wide=sampleHead("Wide","6 yd",-1);
assert.match(contrast("irons",wide,narrow,[]),/tie.*Spread favors Narrow/);
assert.doesNotMatch(contrast("irons",wide,{model:"Missing"},[]),/favors|undefined/);
assert.doesNotMatch(contrast("wedges",narrow,sampleHead("Unknown","Unknown",null),[]),/closer/);
async function checkOverview(root){
 const nav=root.locator('[data-report-guide]');
 await nav.waitFor({timeout:6000});
 assert.equal(await nav.count(),1);
 const focus=root.locator(".fitCover [data-first-check]");
 assert.ok(await focus.isVisible());
 assert.match(await focus.innerText(),/^First check · .{12}/);
 assert.doesNotMatch(await focus.innerText(),/undefined|NaN|object Object/);
 if(!await root.locator(".wBoard").count())assert.ok((await root.locator(".fitCover [data-fit-decision]").innerText({timeout:3000})).trim());
 const compare=nav.locator('[data-jump="Compare"]');
 await compare.click();
 assert.ok(await root.locator(".fitDestination:focus").count());
 assert.ok(await root.locator(".fitDestination:focus").evaluate(el=>el.getBoundingClientRect().top>=50));
 await root.locator(".fitDestination:focus + .fitReturn").click();
 assert.ok(await compare.evaluate(el=>el.getRootNode().activeElement===el));
 assert.ok(await nav.evaluate(el=>el.scrollWidth<=el.clientWidth+2));
 const cover=root.locator(".fitCover");
 assert.ok(await cover.evaluate(el=>el.getBoundingClientRect().top>=50));
 for(const item of await nav.locator("button").all()){
  assert.ok(await item.evaluate(el=>el.getBoundingClientRect().height>=44));
 }
 const short=root.locator(".fitMini").first();
 if(await short.count())assert.equal(await short.isVisible(),await short.evaluate(el=>innerWidth<=540));
}
async function checkField(root,category){
 assert.equal(await root.locator('[data-field-compare],[data-spin-test],a[href*="mygolfspy" i]').count(),0);
 assert.doesNotMatch(await root.innerText(),/mygolfspy|wet vs\. dry spin/i);
 const test=root.locator("[data-club-test]");
 assert.equal(await test.count(),1,category);
 assert.ok(await test.locator("#challenger option").count()>0);
}
async function checkPair(root){
 const panel=root.locator('[data-pair-compare]');
 const toggle=panel.locator('summary').first();
 await toggle.click();
 const a=panel.locator('select').first(),b=panel.locator('select').last();
 assert.notEqual(await a.inputValue(),await b.inputValue());
 assert.ok(await panel.locator('tbody tr').count());
 const decision=panel.locator('[data-decision]');
 const checkNote=async()=>{
   assert.ok(await decision.isVisible());
   if(await root.locator(".wTable").count()){
    assert.match(await decision.locator("p").first().innerText(),/Tied at|leads .* on fit/);
    assert.match(await panel.locator("tbody").innerText(),/Fit points/);
   }
   assert.equal(await decision.locator('b').textContent(),(await a.inputValue())+' vs '+(await b.inputValue()));
   assert.doesNotMatch(await decision.innerText(),/undefined|NaN|\[object Object\]/);
 };
 await checkNote();
 await a.selectOption({index:1});
 await checkNote();
 assert.notEqual(await a.inputValue(),await b.inputValue());
 assert.equal(await panel.locator('thead th').nth(1).textContent(),await a.inputValue());
 const price=panel.locator('[data-prices]');
 if(await price.count()){
   const current=await a.inputValue();
   await price.locator('summary').click();
   const inputs=price.locator('input');
   await inputs.nth(0).fill('42');
   await inputs.nth(2).fill('72');
   await inputs.nth(3).fill('24');
   assert.equal(await price.locator('[role=status]').textContent(),(await b.inputValue())+' costs $6.00 less per dozen at these prices.');
   await inputs.nth(3).fill('0');
   assert.equal(await price.locator('[role=status]').textContent(),'');
   await inputs.nth(3).fill('24');
   await a.selectOption(await b.inputValue());
   assert.equal(await inputs.first().inputValue(),'72');
   assert.equal(await inputs.nth(1).inputValue(),'24');
   await a.selectOption({index:2});
   assert.equal(await inputs.first().inputValue(),'');
   await a.selectOption(current);
   assert.equal(await inputs.first().inputValue(),'42');
   await checkNote();
 }
 await panel.locator('input[type=checkbox]').check();
 assert.equal(await panel.locator('tbody tr:not(.different)').count(),0);
 assert.ok(await panel.evaluate(el=>el.ownerDocument.documentElement.scrollWidth<=el.ownerDocument.defaultView.innerWidth+2),'pair table overflow');
 await toggle.click();
 const shortcut=root.locator('[data-compare-model]:visible').first();
 if(await shortcut.count()){
  const model=await shortcut.getAttribute("data-compare-model");
  await shortcut.click();
  assert.equal(await a.inputValue(),model);
  assert.notEqual(await b.inputValue(),model);
  await checkNote();
  await panel.getByRole("button",{name:"Back to "+model,exact:false}).click();
  assert.ok(await shortcut.evaluate(el=>el.getRootNode().activeElement===el));
  await toggle.click();
 }
}
import {guide,longClubNames} from '../assets/fit-guides.mjs';
import {modes} from '../assets/wedge-fit.mjs';
import {equipmentList} from '../assets/current-equipment.mjs';
const longOptions=equipmentList("fairway",{fairway:{Callaway:["Elyte X"]},hybrid:{Callaway:["Elyte X"]}},longClubNames);
assert.equal(longOptions.filter(x=>x.startsWith("Callaway Elyte X")).length,2);
const sampleLong={handedness:'Right-handed',role:'Below my driver',lie:'Tee',look:'Fairway wood',flight:'Too low',gap:'Not sure',miss:'Left',brandMode:modes[0][0]};
const rankLong=overrides=>guide('fairway',{...sampleLong,...overrides}).models;
const right=rankLong({});
assert.equal(right.length,11);
assert.deepEqual(right.map(x=>x.score),rankLong({handedness:'Left-handed',miss:'Right'}).map(x=>x.score));
assert.ok(right[0].score>right.find(x=>x.model==='Callaway Elyte X Fairway').score);
assert.ok(rankLong({flight:'Too high'})[0].factors.Flight.value!=='Higher launch test');
assert.equal(rankLong({role:'Replace a long iron',lie:'Rough',look:'Hybrid'})[0].profile,'Hybrid');
for(const brand of ['PING','TaylorMade','Titleist','Callaway']){
 const only=rankLong({brandMode:modes[3][0],brands:[brand]});
 assert.equal(only.length,brand==="TaylorMade"?3:brand==="Titleist"?4:2);
 assert.ok(only.every(x=>x.model.startsWith(brand+" ")));
 assert.ok(rankLong({brandMode:modes[2][0],brands:[brand]}).every(x=>!x.model.startsWith(brand+" ")));
}
const browser=await chromium.launch();
const failures=[];
for(const mobile of [true,false])for(const id of ['irons','putter','wedges','ball','fairway','bags','apparel','gloves']){
 const page=await browser.newPage({viewport:mobile?{width:375,height:812}:{width:1280,height:850},hasTouch:mobile});
 page.setDefaultTimeout(6000);
 const root=page.locator('#ironRoot:visible');
 const click=async (...names)=>{for(const name of names)await root.getByRole('button',{name,exact:typeof name==='string'}).click()};
 const next='Continue →';
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto('http://127.0.0.1:8080/static-test-v995.html',{waitUntil:'networkidle'});
  if(id==='irons'){
   const home=page.locator('#page-home');
   assert.equal(await home.locator('[data-home-fit]').count(),9);
   assert.doesNotMatch(await home.innerText(),/prototype|roadmap|coming soon|purchase routing/i);
   if(mobile){
    const menu=page.locator('.formMenuBtn');
    await menu.click();
    assert.equal(await menu.getAttribute('aria-expanded'),'true');
    assert.ok(await page.locator('#mainNav').isVisible());
    await page.keyboard.press('Escape');
    assert.equal(await menu.getAttribute('aria-expanded'),'false');
    assert.ok(await menu.evaluate(el=>document.activeElement===el));
   }
   const beforeSample=await page.evaluate(()=>JSON.stringify(localStorage));
   assert.equal(await home.locator('.carryStudy,.strikeStudy,[data-study],img[src*="driver-study"]').count(),0);
   assert.doesNotMatch(await home.innerText(),/sample fitting|sample report/i);
   assert.ok(await home.evaluate(el=>el.querySelector('.equipmentGrid').getBoundingClientRect().bottom<=el.querySelector('.formHero').getBoundingClientRect().top));
   assert.match(await home.locator('.fitFree').innerText(),/doesn’t calculate your shot dispersion/);
   const toggle=home.locator('#seeExample'), guide=home.locator('#testGuide');
   assert.ok(await guide.isHidden());
   assert.equal(await toggle.getAttribute('aria-controls'),'testGuide');
   for(const category of ['irons','wedges','putter','ball','driver']){
    const tab=home.locator('[data-preview="'+category+'"]');
    await tab.click();
    assert.equal(await tab.getAttribute('aria-pressed'),'true');
    assert.equal(await home.locator('[data-preview][aria-pressed=true]').count(),1);
    assert.equal((await home.locator('#fitKind').innerText()).toLowerCase(),category);
    await home.locator('#fitGraphic svg').waitFor();
    if(category==="driver"){
     const map=home.locator('#fitGraphic svg');
     for(const zone of ['Fairway','Rough','OB'])assert.ok(await map.getByText(zone,{exact:true}).isVisible());
     const [current,replacement]=await map.evaluate(svg=>{
      const surface=svg.querySelector("#driverFairway");
      return [...svg.querySelectorAll('g[fill]')].filter(g=>g.querySelector('.fitShot')).map(g=>
       [...g.querySelectorAll('.fitShot')].map(c=>{
        const p=new DOMPoint(c.cx.baseVal.value,c.cy.baseVal.value)
         .matrixTransform(c.getCTM()).matrixTransform(surface.getCTM().inverse());
        return {x:p.x,y:p.y,fairway:surface.isPointInFill(p)};
       }));
     });
     assert.equal(current.length,12);
     assert.equal(replacement.length,12);
     assert.equal(current.filter(p=>p.x>334).length,2);
     assert.ok(replacement.every(p=>p.x<334));
     const rough=replacement.filter(p=>!p.fairway);
     assert.equal(rough.length,2);
     assert.ok(rough.every(p=>p.x>190),'Both replacement misses stay in the right rough');
     const averageY=shots=>shots.reduce((n,p)=>n+p.y,0)/shots.length;
     assert.ok(averageY(replacement)+30<averageY(current));
    }else if(category==="irons"){
     const groups=await home.locator('#fitGraphic svg').evaluate(svg=>{
      const surface=svg.querySelector('#puttingSurface');
      return [...svg.querySelectorAll('g')].filter(g=>g.querySelector('.fitShot')).map(group=>
       [...group.querySelectorAll('.fitShot')].map(shot=>{
        const point=new DOMPoint(shot.cx.baseVal.value,shot.cy.baseVal.value)
         .matrixTransform(shot.getCTM()).matrixTransform(surface.getCTM().inverse());
        const oval=group.querySelector('.fitOval');
        const local=point.matrixTransform(surface.getCTM()).matrixTransform(oval.getCTM().inverse());
        const rx=oval.rx.baseVal.value,ry=oval.ry.baseVal.value;
        const margin=(1-Math.hypot(local.x/rx,local.y/ry))*Math.min(rx,ry);
        if(margin<shot.r.baseVal.value+1)return 'outside ellipse';
        if(surface.isPointInFill(point))return 'on';
        if(point.y<surface.getBBox().y)return 'long';
        if(point.x<=197||point.y<=160)return 'other';
        return point.y<173?'near right':'far right';
       }));
     });
     assert.deepEqual(groups[0].sort(),[...Array(5).fill('long'),...Array(7).fill('on')]);
     assert.deepEqual(groups[1].sort(),['far right','near right',...Array(10).fill('on')]);
    }else if(category==="wedges"||category==="putter"){
     const text=await home.locator('#fitGraphic svg').textContent();
     assert.match(text,category==="wedges"?/Narrow sole.*Wider sole/s:/Cup.*Right edge/s);
     if(category==="putter"){
      assert.doesNotMatch(await home.locator('.fitSheet').innerText(),/gate/i);
      const gap=await home.locator('#fitGraphic svg').evaluate(svg=>{
       const cup=svg.querySelector('circle');
       const line=svg.querySelector('path[stroke-dasharray]');
       const start=line.getPointAtLength(0),end=line.getPointAtLength(line.getTotalLength());
       const slope=(end.y-start.y)/(end.x-start.x);
       return start.y+slope*(cup.cx.baseVal.value-start.x)-cup.cy.baseVal.value-cup.r.baseVal.value;
      });
      // The center passes just outside the cup while the ball overlaps the rim.
      assert.ok(gap>0&&gap<1.5);
      const clearance=await home.locator('#fitGraphic svg').evaluate(svg=>{
       const cup=svg.querySelector('circle'),ball=svg.querySelector('circle.lipMiss');
       return Math.hypot(ball.cx.baseVal.value-cup.cx.baseVal.value,ball.cy.baseVal.value-cup.cy.baseVal.value)-cup.r.baseVal.value-ball.r.baseVal.value;
      });
      assert.ok(clearance<0&&clearance>-4.8);
     }
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    assert.ok(await guide.isHidden());
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    await toggle.click();
    const body=home.locator('#sampleBody[data-ready="'+category+'"]');
    await body.waitFor();
    assert.equal(await toggle.getAttribute('aria-expanded'),'true');
    assert.doesNotMatch(await body.innerText(),/undefined|NaN/);
    assert.equal(await body.locator("dt").count(),category==="driver"?2:3);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   }
   assert.ok(await home.locator('#recentFit').isHidden());
   assert.match(await home.locator('#sampleStart').innerText(),/start driver fitting/i);
   await toggle.click();
   assert.ok(await guide.isHidden());
   await toggle.press('Enter');
   await home.locator('#sampleBody[data-ready="driver"]').waitFor();
   await home.locator('#closeGuide').click();
   assert.ok(await guide.isHidden());
   assert.ok(await toggle.evaluate(el=>document.activeElement===el));
   assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),beforeSample);
   await home.locator('#chooseHomeFit').click();
   assert.ok(await page.locator('#homeChoices').evaluate(el=>document.activeElement===el&&el.getBoundingClientRect().top>=68));
  }
  const tile=page.locator('[data-home-fit="'+id+'"]');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'homepage overflow');
  await tile.click();
  await root.locator('h1').waitFor();
  async function exerciseFeedback(){
   const keep=root.locator('[data-feedback="keep"]'),change=root.locator('[data-feedback="change"]');
   await keep.first().click();
   assert.ok(await change.first().isDisabled());
   await keep.first().click();
   assert.ok(await change.first().isEnabled());
   await change.nth(1).click();
   assert.ok(await keep.nth(1).isDisabled());
   await keep.first().click();
   assert.equal(await keep.first().getAttribute("aria-pressed"),"true");
  }
  async function findModel(query,name){
   const finder=root.locator('.modelFinder');
   await finder.locator('summary').click();
   const search=finder.locator('input');
   await search.fill('no-match-zz999');
   assert.equal(await finder.locator('button').count(),0);
   await search.fill(query);
   await finder.getByRole('button',{name,exact:true}).click();
   assert.ok(await search.isHidden());
  }
  let excluded,baseline;
  if(id==='irons'){
   await click(mobile?'Left-handed':'Right-handed',next,/^All brands/,next,'Starts mostly straight',next,'Fade',next,'Misses left','Toe',/Confirmed with spray/,'Usually the same area',next,/Yes — I know/);
   await root.locator('#ironCarry').fill('150');
   await root.locator('#high').fill('145');
   assert.ok(await root.locator('#ironReview').isDisabled());
   await root.locator('#high').fill('161');
   if(mobile){
    await page.reload({waitUntil:'networkidle'});
    await page.locator('#recentFit button').filter({hasText:'Resume'}).click();
    assert.equal(await root.locator('#ironCarry').inputValue(),'150');
    assert.equal(await root.locator('#high').inputValue(),'161');
   }
   await click(next,'Mishit forgiveness','Distance',next,'About right','Pretty consistent','Medium',next);
   await findModel('790 2023','TaylorMade P790 (2023)');
   assert.equal(await root.locator('#currentBrand').inputValue(),'TaylorMade');
   assert.equal(await root.locator('#ironCurrentIrons').inputValue(),'P790 (2023)');
   await root.locator('#currentBrand').selectOption({label:'Not sure'});
   await exerciseFeedback();
   await root.locator('#currentBrand').selectOption({label:'No current set'});
   assert.equal(await root.locator('[data-feedback][aria-pressed=true]').count(),0);
   assert.ok(await root.locator('#makeup').isHidden());
   await click(next);
  }else{
   for(let i=0;i<16;i++){
    if(await root.locator('[data-edit]').count())break;
    if(id==="wedges"&&await root.locator("[data-slot]").count()){
     assert.ok(await root.locator("#forward").isDisabled());
     for(const k of ["PW","GW","SW","LW"]){
      const state=mobile?(k==="PW"?"Skip":"Fit"):(["SW","LW"].includes(k)?"Fit":"Keep");
      const choices=root.locator('[data-slot="'+k+'"]');
      assert.deepEqual(await choices.allTextContents(),["Fit a new one","Keep mine","Don’t carry"]);
      await choices.filter({hasText:{Fit:"Fit a new one",Keep:"Keep mine",Skip:"Don’t carry"}[state]}).click();
      assert.equal(await root.locator('[data-slot="'+k+'"][aria-pressed=true]').getAttribute("value"),state);
      assert.equal(await root.locator('[data-loft="'+k+'"]').count(),state==="Skip"?0:1);
      if(state==="Fit"){
       const loft=root.locator('[data-loft="'+k+'"]');
       assert.equal(await loft.locator('option:checked').textContent(),"Not sure");
       if(k==="LW")assert.equal(await loft.locator('option[value="64"]').count(),mobile?0:1);
       if(k==="SW"){
        await loft.selectOption("54");
        await loft.selectOption("0");
        assert.match(await root.locator("#loftHintSW").textContent(),/54°, 56°/);
        continue;
       }
      }
      if(state!=="Skip")await root.locator('[data-loft="'+k+'"]').selectOption({PW:"44",GW:"50",SW:"56",LW:"60"}[k]);
     }
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    }else if(id==="wedges"&&await root.locator("[data-current-wedge]").count()){
     const patterns=async(k,...values)=>{
      const panel=root.locator('[data-shot="'+k+'"]');
      if(!await panel.evaluate(el=>el.open))await panel.locator("summary").click();
      for(const value of values)await panel.getByRole("button",{name:value,exact:true}).click();
     };
     const menus=root.locator("[data-current-wedge]");
     const checkWedge=async role=>{
      assert.equal(await menus.count(),1);
      assert.equal(await menus.getAttribute("data-current-wedge"),role);
      assert.equal(await root.locator("[data-detail]").count(),0);
      assert.ok(await root.locator("#forward").isDisabled());
     };
     const menu=root.getByLabel("Current SW model");
     if(mobile){
      await checkWedge("GW");
      await root.getByLabel("Current GW model").selectOption({index:1});
      await click(next);
      await checkWedge("SW");
      await menu.selectOption({label:"TaylorMade MG5"});
      await root.locator('[data-use-shot="sand"]').click();
      await page.reload({waitUntil:'networkidle'});
      await page.locator('#recentFit button').filter({hasText:'Resume'}).click();
      assert.equal(await menu.inputValue(),"TaylorMade MG5");
      assert.equal(await root.locator('[data-shot="sand"]').count(),0);
      const stamp=root.locator('[data-sole="stamp"]');
      assert.equal(await stamp.locator("option").filter({hasText:"HB grind"}).count(),1);
      await stamp.selectOption({label:"Other markings"});
      await root.locator('[data-sole="loft"]').selectOption({label:"54°"});
      assert.ok(await root.locator('[data-sole="bounce"]').isVisible());
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      await menu.selectOption({index:1});
      assert.equal(await root.locator("[data-sole]").count(),0);
     }else{
      await checkWedge("SW");
      assert.equal(await menu.locator('option').filter({hasText:"Vokey SM11"}).count(),1);
      await menu.selectOption({label:"Titleist Vokey SM11"});
      await root.locator('[data-sole="stamp"]').selectOption({label:"56° · D grind · 12° bounce"});
      await patterns("full","Clean contact","Starts left","Carry varies");
      assert.equal(await root.locator('[data-pattern="full"][aria-pressed=true]').count(),3);
      await root.locator('[data-sole="stamp"]').selectOption({label:"54° · S grind · 10° bounce"});
      assert.equal(await root.locator('[data-pattern="full"][aria-pressed=true]').count(),0);
      await root.locator('[data-sole="stamp"]').selectOption({label:"56° · D grind · 12° bounce"});
      await patterns("full","Digs into turf");
      await patterns("sand","Clean exit");
      await patterns("pitch","Clean contact","Starts left","Flight too high");
      await patterns("chips","Clean contact");
      assert.equal(await root.locator("[data-feedback]").count(),0);
     }
     baseline=await menu.inputValue();
     await click(next);
     await checkWedge("LW");
     if(!mobile){
      await root.locator('[data-copy-club="SW"]').click();
      assert.equal(await root.getByLabel("Current LW model").inputValue(),"Titleist Vokey SM11");
      assert.match(await root.locator('[data-shot="full"] summary').innerText(),/Digs into turf/);
      assert.equal(await root.locator('[data-sole="stamp"]').inputValue(),"");
      await root.locator('[data-use-shot="open"]').click();
      assert.equal(await root.locator('[data-shot="open"]').count(),0);
      await root.locator('[data-use-shot="open"]').click();
      await root.getByLabel("Current LW model").selectOption("");
     }
     await root.getByLabel("Current LW model").selectOption({label:"Titleist Vokey SM11"});
     assert.equal(await root.locator('[data-pattern="full"][aria-pressed=true]').count(),0);
     await root.locator('[data-sole="stamp"]').selectOption({label:"60° · K grind · 6° bounce"});
     await patterns("sand","Clean exit");
     for(const shot of ["pitch","chips","open"]){
      const panel=root.locator('[data-shot="'+shot+'"]');
      assert.deepEqual(await panel.locator("legend").allTextContents(),["Contact","Start line","Trajectory","Carry distance","Rollout"]);
      await patterns(shot,"Lands short","Too little rollout","Lands at intended distance");
      assert.deepEqual(await panel.locator('[aria-pressed=true]').evaluateAll(nodes=>nodes.map(n=>n.value)),["Lands at intended distance","Too little rollout"]);
      await patterns(shot,"Lands at intended distance","Too little rollout");
      await panel.locator("summary").click();
     }
     await patterns("full","Clean contact","Digs into turf","Skips into the ball","Inconsistent contact","Starts left","Starts right","Carry varies","Flight too low","Flight too high");
     const pressed=()=>root.locator('[data-pattern="full"][aria-pressed=true]').evaluateAll(nodes=>nodes.map(n=>n.value));
     assert.deepEqual(await pressed(),["Inconsistent contact","Starts right","Flight too high","Carry varies"]);
     assert.deepEqual(await root.locator('[data-shot="full"] legend').allTextContents(),["Contact","Start line","Trajectory","Carry distance"]);
     assert.equal(await root.locator('[data-shot] legend').filter({hasText:"Other patterns"}).count(),0);
     await patterns("full","Starts on line","Flight as intended","Consistent carry");
     assert.deepEqual(await pressed(),["Inconsistent contact","Starts on line","Flight as intended","Consistent carry"]);
     await patterns("full","Flight too high","Carry varies");
     await patterns("full","Clean contact","Starts left");
     assert.deepEqual(await pressed(),["Clean contact","Starts left","Flight too high","Carry varies"]);
     await patterns("full","Flight too high","Carry varies","Starts left","Clean contact");
     assert.equal(await root.locator('[data-pattern="full"][aria-pressed=true]').count(),0);
     if(!mobile){
      await root.locator("#back").click();
      assert.match(await root.locator('[data-shot="full"] summary').innerText(),/Digs into turf/);
      assert.match(await root.locator('[data-shot="pitch"] summary').innerText(),/Clean contact.*Starts left.*Flight too high/);
      await root.locator('[data-shot="full"] summary').click();
      const selectedContact=root.locator('[data-pattern="full"][aria-pressed=true]');
      assert.ok(await selectedContact.isVisible());
      assert.equal(await selectedContact.getAttribute("value"),"Digs into turf");
      assert.equal(await root.locator('[data-sole="stamp"]').inputValue(),"56° · D grind · 12° bounce");
      await click(next);
      assert.equal(await root.locator('[data-sole="stamp"]').inputValue(),"60° · K grind · 6° bounce");
     }
     assert.ok(await root.locator("#forward").isEnabled());
    }else if(await root.locator('#baseline').count()){
     const menu=root.locator('#baseline');
     if(id==='fairway'){
      await findModel('elyte x hy','Callaway Elyte X Hybrid');
      assert.equal(await menu.inputValue(),'Callaway Elyte X Hybrid');
     }
     if(id==='putter'){
      await findModel('fastback 15','Scotty Cameron Super Select Fastback 1.5');
      assert.match(await root.innerText(),/Current shape · Mid-mallet/);
     }
     if(id==='putter'){
      const shape=root.locator('[data-putt="shape"]');
      await menu.selectOption({label:'Other / not sure'});
      await root.locator('[data-putt="shape"][value="Large mallet"]').click();
      await menu.selectOption({label:'L.A.B. Golf LINK.1'});
      assert.equal(await shape.count(),0);
      assert.match(await root.innerText(),/Current shape · Blade/);
      await menu.selectOption({label:'Odyssey White Hot OG'});
      assert.equal(await shape.count(),0);
      await menu.selectOption({label:'PING PLD Milled'});
      assert.equal(await shape.count(),0);
      assert.doesNotMatch(await root.innerText(),/Current shape ·/);
      await menu.selectOption({label:'PING PLD Milled DS72'});
      assert.match(await root.innerText(),/Current shape · Mid-mallet/);
      assert.equal(await root.locator('select').count(),1);
      await menu.selectOption({label:mobile?'Odyssey Ai-DUAL #1':'PING Fetch (2024)'});
     }
     else if(id==="ball"){
      if(mobile){
       await menu.selectOption({index:1});
       assert.ok(await root.locator('#feedback').isHidden());
      }
      await menu.selectOption({label:mobile?"Vice Pro Junior":"TaylorMade Tour Response Stripe (2026)"});
     }
     else await menu.selectOption({index:mobile?1:3});
     baseline=await menu.locator('option:checked').innerText();
     if(id!=='putter'&&(!mobile||id==='ball')){
      await exerciseFeedback();
      if(id==="ball"&&mobile)await root.locator('[data-feedback="change"]').last().click();
     }else if(id==='putter'){
       assert.equal(await root.locator('[data-putt="shape"],[data-feedback="change"]').count(),0);
       assert.match(await root.innerText(),mobile?/Current shape · Blade/:/Current shape · Mid-mallet/);
       await root.locator('[data-putt="impact"][value="Too firm"]').click();
       if(mobile){
        await page.reload({waitUntil:'networkidle'});
        await page.locator('#recentFit button').filter({hasText:'Resume'}).click();
        assert.equal(await root.locator('[data-putt="impact"][value="Too firm"]').getAttribute("aria-pressed"),"true");
       }
     }else assert.ok(await root.locator('#feedback').isHidden());
    }else if(id==='putter'&&await root.locator('[data-putt="keep"]').count()){
     const strength=root.locator('[data-putt="keep"][value="Short putts"]');
     const pace=root.locator('[data-putt="keep"][value="Pace on long putts"]');
     const concerns=root.locator('[data-index]');
     await strength.click();
     await concerns.filter({hasText:'Short putts'}).click();
     assert.ok(await strength.isDisabled());
     assert.equal(await strength.getAttribute('aria-pressed'),'false');
     await concerns.nth(mobile?1:0).click();
     assert.ok(await strength.isEnabled());
     if(mobile)assert.ok(await pace.isDisabled());
     await strength.click();
    }else if(id==='putter'&&await root.locator('[data-putt="aim"]').count()){
     assert.ok(await root.locator('#forward').isEnabled());
     for(const key of ['aim','head','feel'])await root.locator('[data-putt="'+key+'"]').nth(mobile?1:0).click();
    }else if(id==="wedges"&&await root.locator("[data-yard]").count()){
     const yard=(key,kind="carry")=>root.locator('[data-yard="'+key+'"][data-kind="'+kind+'"]');
     await yard("9i").fill("-4");
     assert.ok(await root.locator("#forward").isDisabled());
     await yard("9i").fill("145");
     if(mobile){
      assert.equal(await yard("SW").count(),0);
      await yard("LW","total").fill("80");
      assert.match(await root.locator("[data-live-gaps]").innerText(),/Add carry/);
     }else{
      for(const [key,n] of Object.entries({PW:130,GW:115,SW:95,LW:88}))await yard(key).fill(String(n));
      await yard("SW","total").fill("98");
      await yard("GW","total").fill("120");
      assert.match(await root.locator("[data-live-gaps]").innerText(),/20 yd carry .*22 yd total/);
     }
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    }else if(id==="wedges"&&await root.locator("[data-play-for]").count()){
     const role=await root.locator("[data-play-for]").getAttribute("data-play-for");
     if(role==="LW"){
       assert.ok(await root.locator('[data-play="results"]').first().isDisabled());
       const second=root.locator("[data-second-shot]");
       assert.ok(await second.isHidden());
       await root.locator('[data-copy-club="SW"]').click();
       assert.equal(await root.locator(".opt.on").innerText(),"Standard pitches");
       await click("Full swings");
       await second.selectOption("Bunkers");
       await click("All-around versatility");
       assert.equal(await second.inputValue(),"");
       assert.match(await root.innerText(),/one shot you especially want to cover/);
       assert.match(await root.innerText(),/work well across the shots you play/);
       assert.equal(await second.locator("option").count(),6);
       assert.equal(await second.locator("option").first().innerText(),"No preference");
       await second.selectOption("Chips");
       assert.match(await root.innerText(),/Adds a chipping test/);
       await click("Chips");
       assert.equal(await second.locator('option[value="Chips"]').count(),0);
       assert.match(await root.innerText(),/Test chips first/);
       await click("All-around versatility");
       await second.selectOption("Standard pitches");
       await click("Bunkers");
       assert.match(await root.innerText(),/Which other shot matters/);
       assert.equal(await second.inputValue(),"");
       assert.equal(await second.locator('option[value="Bunkers"]').count(),0);
       assert.equal(await second.locator("option").count(),5);
       await second.selectOption("Full swings");
       await click("Most of the time","Check then release","As intended","Use the bounce");
     }else{
       await click("Standard pitches","Handle forward","More check");
       if(mobile&&role==="SW"){
         assert.equal(await root.locator('[data-second-shot] option[value="Bunkers"]').count(),0);
         assert.equal(await root.locator('.opt').filter({hasText:"Bunkers"}).count(),0);
       }
       if(mobile)assert.equal(await root.locator('[data-play="results"]').count(),0);
       else await click("About half","Rolls too far");
     }
    }else if(i===1){
     if(!mobile){await root.locator('[data-mode="0"]').click();await click(next);continue}
     await root.locator('[data-mode="2"]').click();
     assert.ok(await root.locator('#forward').isDisabled());
     const brand=root.locator('[data-brand="0"]');
     excluded=await brand.innerText();
     await brand.click();
    }else{
     const choices=root.locator('[data-index]');
     await choices.first().waitFor();
     await choices.nth(mobile?Math.min(1,await choices.count()-1):0).click();
    }
    await click(next);
   }
  }
  await root.locator('[data-edit]').first().click();
  await click('Save changes','Generate My Fit →');
  const table=root.locator('[data-explorer]');
  const rows=table.locator('[data-row]');
  await rows.first().waitFor();
  if(id==="wedges"){
   assert.equal(await root.locator("[data-report-slot]").count(),mobile?3:2);
   assert.match(await root.locator('[data-report-slot="LW"]').innerText(),/Keep yours/);
   assert.match(await table.locator("[data-fit-math]").first().textContent(),/Shots .*Turf .*Delivery/);
   const styleOf=loc=>loc.first().evaluate(el=>{
    const s=getComputedStyle(el);
    return {family:s.fontFamily,size:parseFloat(s.fontSize),border:s.borderTopWidth,display:s.display};
   });
   const heading=await styleOf(root.locator(".fitCover h1"));
   assert.ok(heading.size>=27&&heading.size<=36);
   assert.match(heading.family,/system-ui/);
   for(const sel of ["[data-pair-compare] summary","[data-club-test] summary"]){
    const section=await styleOf(root.locator(sel));
    assert.equal(section.family,heading.family);
    assert.equal(section.size,16);
   }
   assert.equal((await styleOf(root.locator(".fitReceipt"))).display,"flex");
   assert.equal((await styleOf(root.locator(".fitReturn"))).border,"0px");
   assert.equal((await styleOf(root.locator("[data-report-guide] button"))).border,"0px");
   assert.ok((await styleOf(root.locator(".wTable [data-row]"))).size>=15);
   assert.equal(await root.locator(".fitCover h1").innerText(),mobile?"Find your first GW":"Test before switching");
   if(!mobile){
    assert.match(await root.innerText(),/forward lean/);
    assert.match(await root.innerText(),/clean pitches and clean chips/i);
    assert.match(await root.innerText(),/101.5 yd/);
    assert.match(await root.innerText(),/Confirm repeatable full-shot contact/);
    assert.match(await root.innerText(),/clean bunker exits/);
   }
   await root.locator('[data-report-slot="LW"]').click();
   assert.equal(await root.locator(".fitCover h1").innerText(),"Keep your LW");
   assert.match(await table.locator(".fitStory").first().textContent(),/Second shot · Full swings/);
   assert.equal(await root.locator(".confidence meter").getAttribute("value"),"3");
   const confidence=root.locator(".wConfidence");
   assert.ok(await confidence.locator(".basis").isHidden());
   await confidence.locator("summary").click();
   assert.ok(await confidence.locator(".basis").isVisible());
   await confidence.locator("summary").click();
   assert.ok(await root.locator(".currentIron .fitSteps li strong").first().isVisible());
   assert.match(await root.innerText(),/normal release/);
   assert.match(await root.innerText(),/60° · K grind · 6° bounce/);
   assert.ok((await table.locator(".wTable tbody tr:not(.fitStory) td:nth-child(3)").allTextContents()).every(x=>x.includes("60°")&&!x.includes("56°")));
   await root.locator('[data-report-slot="'+(mobile?"GW":"SW")+'"]').click();
  }
  await checkOverview(root);
  if(await table.locator('[data-find-owned]').isVisible()){
   await table.locator('[data-find-owned]').click();
   assert.equal(await rows.count(),1);
   assert.ok((await rows.first().innerText()).includes(baseline));
   assert.equal(await rows.first().getAttribute('aria-expanded'),'true');
   await table.locator('[data-reset-list]').click();
   assert.ok(await rows.count()>1);
  }
  if(id==="ball"){
   if(mobile)assert.match(await root.locator("[data-fit-decision]").innerText(),/Keep your current ball.*problem to solve/s);
   const finder=table.locator('input[type=search]');
   assert.match(await root.innerText(),/62 models in 2025/);
   assert.match(await root.innerText(),/comparable full-game data/);
   assert.equal(new URL(await root.locator('[data-model-identity]').getAttribute("href")).hostname,mobile?"www.vicegolf.com":"www.taylormadegolf.com");
   assert.ok(!(await table.innerText()).includes(baseline));
   await finder.fill('v3 kirkland');
   assert.equal(await rows.count(),1);
   assert.match(await rows.first().innerText(),/Kirkland Signature V3.0/);
   assert.match(await table.locator('.fitStory:visible a[data-source]').first().getAttribute('href'),/robot-test-results-data-2025/);
   await table.locator('[data-reset-list]').click();
   assert.equal(await finder.inputValue(),"");
   await finder.fill('unlistedzz');
   assert.equal(await rows.count(),0);
   await table.locator('[data-reset-list]').click();
   assert.ok(await rows.count()>1);
   await finder.fill('vice pro');
   assert.equal(await rows.count(),3);
   await finder.fill('');
  }
  const card=root.locator('[data-club-test]');
  if(["irons","fairway","ball","putter","wedges"].includes(id))await checkField(root,id);
  if(await rows.count()>1)await checkPair(root);
  else assert.equal(await root.locator('[data-pair-compare]').count(),0);
  const trial=['irons','wedges','putter','ball','fairway'].includes(id);
  if(trial){
   await card.locator('summary').click();
   await card.locator('#left').fill('11');
   await card.locator('#right').fill('8');
   assert.ok(await card.locator('button').isDisabled());
   await card.locator('#left').fill('7');
   if(id==="wedges"){
    const name=await card.locator("#reference").inputValue();
    if(!mobile)assert.match(name,/56° · D grind · 12° bounce/);
    const clubs=await card.locator("#challenger option").allTextContents();
    assert.ok(clubs.every(item=>item.includes("°")&&item!==name));
    await root.locator('[data-report-slot="LW"]').click();
    await root.locator('[data-report-slot="'+(mobile?"GW":"SW")+'"]').click();
    assert.equal(await card.locator('#left').inputValue(),"7");
    assert.equal(await card.locator('#right').inputValue(),"8");
   }
   const goalPicker=card.locator('#target');
   const initialGoal=await goalPicker.inputValue();
   if(id==="wedges"&&await goalPicker.locator("option").filter({hasText:"damp grass"}).count()){
    await goalPicker.selectOption("Stop inside your target circle from damp grass");
    assert.ok(await card.locator("#conditions").isVisible());
    assert.equal(await card.locator("#left").inputValue(),"");
    await goalPicker.selectOption(initialGoal);
   }
   await goalPicker.selectOption({index:initialGoal===(await goalPicker.locator('option').first().textContent())?1:0});
   assert.equal(await card.locator('#right').inputValue(),'');
   await goalPicker.selectOption(initialGoal);
   assert.equal(await card.locator('#left').inputValue(),'7');
   assert.equal(await card.locator('#right').inputValue(),'8');
   assert.match(await card.locator('small[role=status]').innerText(),/Unsaved/);
   assert.match(await card.locator('output').innerText(),/One shot/);
   await card.locator('button').click();
   assert.match(await card.locator('small[role=status]').innerText(),/Saved on this browser/);
   const target=card.locator('#target');
   const previous=await target.inputValue();
   await target.selectOption({index:previous===(await target.locator('option').first().textContent())?1:0});
   assert.equal(await card.locator('#left').inputValue(),'');
   await target.selectOption(previous);
   assert.equal(await card.locator('#left').inputValue(),'7');
   await card.locator('#round').selectOption('new');
   assert.equal(await card.locator('#left').inputValue(),'');
   assert.ok(await card.locator('button').isDisabled());
   await card.locator('#left').fill('9');
   await card.locator('#round').selectOption('edit');
   assert.equal(await card.locator('#left').inputValue(),'7');
   await card.locator('#round').selectOption('new');
   assert.equal(await card.locator('#left').inputValue(),'9');
   assert.equal(await card.locator('#right').inputValue(),'');
   await card.locator('#right').fill('8');
   await card.locator('button').click();
   assert.match(await card.locator('#repeat').innerText(),/No consistent winner/);
   await card.locator('#left').fill('6');
   await card.locator('button').click();
   assert.match(await card.locator('#repeat').innerText(),/Previous round 7 vs 8.*challenger led twice/);
   assert.match(await card.locator('[data-decision]').innerText(),/Too close to call/);
  }
  if(id==="wedges"){
   assert.equal(await table.locator("[data-grade]").count(),await rows.count());
   assert.equal(await table.locator(".fitStory:visible").count(),0);
   assert.ok(await table.locator("[data-pair-compare]").evaluate(el=>!!el.previousElementSibling));
   await rows.first().click();
   assert.equal(await table.locator(".fitStory:visible").count(),1);
   const detail=table.locator(".fitStory:visible");
   assert.ok(await detail.locator(".wStoryTitle").isVisible());
   assert.ok(await detail.locator("[data-fit-math]").isHidden());
   await detail.locator(".wMath summary").click();
   assert.ok(await detail.locator("[data-fit-math]").isVisible());
   await detail.locator(".wMath summary").click();
   assert.ok(await detail.evaluate(el=>el.scrollWidth<=el.clientWidth+2));
   if(!mobile)assert.deepEqual(await root.locator(".wRead dt").allTextContents(),["Focus","Preserve"]);
  }
  const story=await root.innerText();
  if(id==="wedges"){
    assert.match(story,/Loft, grind and bounce/i);
    if(!mobile)assert.match(story,/56° · D grind · 12° bounce.*Digs into turf.*Clean exit/s);
  }
  if(id==='fairway'){
    assert.equal(await root.locator('.longRead dd').count(),3);
    assert.match(await root.locator('[data-first-check]').innerText(),mobile?/thin strikes.*left of target/:/stays clean.*spread/);
  }
  assert.ok(!/undefined|NaN|\[object Object\]/.test(story));
  if(id==='putter'||id==='ball'||id!=='irons'&&!mobile)assert.ok(story.includes(baseline),baseline);
  if(id==='putter'){
   const plan=root.locator('[data-putter-plan]');
   assert.equal(await plan.locator('section').count(),2);
   assert.match(await plan.locator('h2').last().innerText(),mobile?/Pace from 25 feet/:/Start line from six feet/);
   assert.doesNotMatch(story,/Alternate five putts/);
   assert.match(await plan.innerText(),/ten putts|ten straight/i);
   assert.match(story,/softer response/);
   assert.match(story,/Works well · Short putts/);
   assert.match(story,/Count makes on ten putts/);
   assert.match(story,mobile?/Current shape · Blade/:/Current shape · Mid-mallet/);
   const compare=root.locator('[data-reference] select');
   const options=await compare.locator('option').allTextContents();
   assert.ok(options.length>1&&!options.includes(baseline));
   if(excluded)assert.ok(options.every(name=>!name.startsWith(excluded)));
   await compare.selectOption({index:1});
   assert.ok(await root.locator('[data-change-case]').isVisible());
   assert.equal(await root.locator('.referenceTable tbody tr').count(),4);
   assert.ok(story.includes(mobile?'outside this shortlist':'already a top match'));
  }
  if(id==='putter'){
   assert.ok(story.includes('Your FORM report.')&&story.includes('What makes the case')&&story.includes('What to watch'));
   assert.equal(await table.locator('.fitStory:visible .putterMetric').count(),4);
   const tabs=table.locator('[data-sort]');
   assert.ok(await tabs.count()>1);
   await tabs.nth(1).click();
   assert.equal(await table.locator('select').inputValue(),await tabs.nth(1).getAttribute('data-sort'));
   await tabs.first().click();
  }else assert.ok(story.includes('Where it could fall short'));
  if(id==='irons')assert.ok(!story.includes('with your current club'));
  if(id==='putter')assert.match(story,mobile?/pull starts right/i:/push starts right/i);
  if(await table.locator('[data-more]').isVisible())await table.locator('[data-more]').click();
  assert.equal(await table.locator('[data-form-offer],a[rel~=sponsored]').count(),0);
  if(id==="wedges")await rows.first().click();
  const names=await rows.allInnerTexts();
  if(id==='irons'){
   const before=await table.locator('a[data-source]').evaluateAll(links=>links.map(a=>a.href));
   assert.ok(before.length);
   await table.evaluate(async host=>{
    const {createExtras}=await import('/assets/result-extras.mjs');
    // Exercise the same DOM helper on a detached result. Never navigate or load a retailer.
    const clone=host.cloneNode(true);
    const cell=clone.querySelector('.fitStory td'),markup=clone.innerHTML;
    const offer={category:'irons',model:'Example',href:'https://shop.invalid/product'};
    const config={affiliate:true,offers:[offer],origins:['https://shop.invalid']};
    const enabled=createExtras(config);
    enabled.attach(cell,'irons','Example Plus');
    enabled.attach(cell,'driver','Example');
    createExtras({...config,offers:[offer,offer]}).attach(cell,'irons','Example');
    if(clone.innerHTML!==markup)throw Error('Offer applied to an ambiguous or unrelated model');
    enabled.attach(cell,'irons','Example');
    enabled.attach(cell,'irons','Example');
    const box=cell.querySelector('[data-form-offer]');
    if(!box||!box.firstElementChild.textContent.includes('commission')||
       box.lastElementChild.rel!=='sponsored noopener noreferrer'||box.lastElementChild.href!==offer.href)
      throw Error('Missing disclosure or link protection');
    box.remove();
    if(clone.innerHTML!==markup)throw Error('Offer changed original results or source links');
   });
   assert.deepEqual(await table.locator('a[data-source]').evaluateAll(links=>links.map(a=>a.href)),before);
   assert.deepEqual(await rows.allInnerTexts(),names);
  }
  if(excluded)assert.ok(names.every(x=>!x.startsWith(excluded)),excluded);
  if(names.length>1){
   await rows.nth(1).click();
   assert.equal(await rows.nth(1).getAttribute('aria-expanded'),'true');
   const sort=id==="wedges"?table.getByLabel("Sort wedge matches"):table.locator('select');
   const query=id==="wedges"?table.getByLabel("Find a wedge"):table.locator('input');
   if(id==="wedges"){
    const grades=()=>table.locator("tr:has([data-row])").evaluateAll(list=>Object.fromEntries(list.map(row=>[
      row.querySelector("[data-row]").dataset.row,row.querySelector("[data-grade]").textContent
    ])));
    const original=await grades();
    for(const label of ["Shots","Turf","Delivery"]){
     await sort.selectOption({label});
     assert.deepEqual(await grades(),original);
    }
   }
   await sort.selectOption({label:'Model name'});
   await query.fill('zzzzz');
   assert.equal(await rows.count(),0);
   await query.fill('');
   assert.ok(await rows.count());
   assert.equal(await rows.first().getAttribute('aria-expanded'),'true');
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'mobile overflow');
  const firstModel=names[0].replace(/ [−+]$/,'');
  await click('My Fits →');
  if(mobile){
   await page.reload({waitUntil:'networkidle'});
   assert.ok(await page.locator('#page-resultsHub').isVisible(),'reload should restore My Fits');
   assert.equal(new URL(page.url()).hash,'#resultsHub');
   if(id==='irons'){
    await page.reload({waitUntil:'networkidle'});
    assert.ok(await page.locator('#page-resultsHub').isVisible(),'second reload lost My Fits');
   }
  }
  const original=await page.evaluate(id=>formLoad().fits[id],id);
  assert.ok(original.snapshot.picks.length);
  const locker=page.locator('#locker');
  await locker.locator('article').first().waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'locker overflow');
  if(id==='irons'){
   await locker.getByText('+ Shortlist',{exact:true}).first().click();
   await page.reload({waitUntil:'networkidle'});
   await locker.locator('nav button').nth(1).click();
   assert.ok((await locker.locator('article').innerText()).includes(original.snapshot.picks[0]));
   await locker.getByText('Remove from shortlist',{exact:true}).click();
   if(trial){
    await locker.locator('nav button').nth(2).click();
    await locker.locator('.score').first().waitFor();
   }
   await locker.locator('nav button').first().click();
  }
  await page.getByRole('button',{name:'View fit',exact:true}).click();
  await rows.first().waitFor();
  assert.deepEqual(await page.evaluate(id=>formLoad().fits[id],id),original);
  assert.equal((await rows.first().innerText()).replace(/ [−+]$/,''),firstModel,'leader changed after restoring '+id);
  if(trial){
   await card.locator('summary').click();
   assert.equal(await card.locator('#right').inputValue(),'8');
   assert.match(await card.locator('#repeat').innerText(),/Previous round 7 vs 8.*Latest round 6 vs 8/);
  }
  if(id==="wedges"){
   assert.match(await root.innerText(),/SW · Loft open/i);
   if(!mobile)assert.match(await root.innerText(),/Pitches — Clean contact, Starts left, Flight too high/);
   assert.match(await root.innerText(),/forward lean/);
   assert.equal(await root.locator(".confidence meter").getAttribute("value"),mobile?"1":"2");
  }
  if(id==="wedges"&&!mobile){
   const row=root.locator(".wGaps tbody tr").filter({hasText:"GW → SW"});
   assert.deepEqual(await row.locator("td").allTextContents(),["20 yd","22 yd"]);
   assert.equal(await root.locator(".wGaps .wNearby").count(),2);
   assert.match(await root.locator("[data-gap-read] h2").innerText(),/Recheck spacing around your SW/);
  }
  if(id==="wedges"&&!mobile)assert.match(await root.innerText(),/56° · D grind · 12° bounce/);
  if(id==='putter')assert.ok((await root.innerText()).includes(baseline));
  assert.deepEqual(errors,[]);
  console.log('PASS journey',mobile?'mobile':'desktop',id,names.length,names[0]);
 }catch(e){
  console.error('FAIL journey',mobile?'mobile':'desktop',id,e.message.slice(0,430),(await root.innerText({timeout:500}).catch(()=>'' )).slice(0,190),errors);
  failures.push(id);
 }finally{await page.close()}
}

// Use visible controls throughout. The separate engine test shortcuts steps.
for(const mobile of [true,false]){
 const page=await browser.newPage({viewport:mobile?{width:375,height:812}:{width:1280,height:850},hasTouch:mobile});
 page.setDefaultTimeout(6000);
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 const driver=page.locator('#driverExperience:visible');
 const pick=async selector=>{
  const el=page.locator(selector).first();
  if(mobile)await el.tap();else await el.click();
 };
 const answer=(group,value)=>pick('#driverExperience [data-group="'+group+'"] [data-v="'+value+'"]');
 async function forward(step){
  await pick('#nextBtn');
  await driver.locator('#step'+step).waitFor({state:'visible'});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow on step '+step);
 }
 try{
  await page.goto('http://127.0.0.1:8080/',{waitUntil:'networkidle'});
  await pick(mobile?'#startHomeDriver':'[data-home-fit="driver"]');
  await pick('#handedQuestion [data-driver-handed="'+(mobile?'left':'right')+'"]');
  await pick('#handedQuestion .driverHandedContinueV136 button');
  await pick('#brandQuestion [data-brand-mode="exclude"]');
  const chip=driver.locator('#brandPicker .brandChip').first();
  const excluded=(await chip.innerText()).trim();
  await pick('#brandPicker .brandChip');
  await pick('#brandQuestion .brandScopeConfirm');
  await answer('start','straight');
  await forward(3);
  await answer('curve','fade');
  await forward(4);
  await answer('costly','slice');
  const surface=driver.locator('.formStrikeSurface');
  await surface.locator('img').evaluate(img=>img.decode());
  assert.ok(await surface.evaluate((el,left)=>{
   const bounds=el.getBoundingClientRect();
   const x=side=>el.querySelector('[data-x="'+side+'"]').getBoundingClientRect().x;
   const center=el.querySelector('[data-x="center"]').getBoundingClientRect();
   return Math.abs(center.x+center.width/2-bounds.x-bounds.width/2)<2 &&
    (x('heel')<x('toe'))===left && (getComputedStyle(el.querySelector('img')).transform==='none')===left;
  },mobile),'strike face orientation');
  await pick('.driverZones [aria-label="High toe"]');
  await pick('[data-frequency-value="mostly"]');
  await pick('#strikeSourceV150 [data-v="confirmed"]');
  assert.match(await driver.locator('[data-strike-label]').innerText(),/high toe/i);
  await forward(5);
  await answer('lm','none');
  await forward(6);
  const priority=driver.locator('#step6 input[type="range"]');
  await priority.press(mobile?'ArrowLeft':'ArrowRight');
  const allocation=await priority.inputValue();
  assert.notEqual(allocation,'50','first fitting must set a non-default priority');
  await forward(7);
  await pick('[data-transition-v150] [data-v="neutral"]');
  await forward(8);
  await driver.locator('#currentBrand').selectOption({index:1});
  const model=driver.locator('#currentModel');
  await model.selectOption({index:1});
  const name=await model.inputValue();
  assert.ok(name.length);
  await answer('current','good');
  await pick('#problems [data-v="distance"]');
  if(mobile){
   await page.reload({waitUntil:'networkidle'});
   await page.locator('#recentFit button').filter({hasText:'Resume'}).click();
   await driver.locator('#step8').waitFor();
   assert.equal(await model.inputValue(),name);
  }
  await pick('#backBtn');
  await driver.locator('#step7').waitFor();
  assert.equal(await driver.locator('[data-transition-v150] .on').count(),1);
  await forward(8);
  assert.equal(await model.inputValue(),name);
  assert.equal(await driver.locator('#problems [data-v="distance"].on').count(),1);
  await forward(9);
  await pick('#step9 .readyBox button');
  await driver.locator('#results .report100Card h2').first().waitFor();
  await driver.locator('#results .formCompare197').first().waitFor();
  await checkOverview(driver.locator('#results'));
  const liveCheck=await driver.locator('#results [data-first-check]').innerText();
  assert.match(liveCheck,/high toe strikes separately from center strikes/);
  const trial=driver.locator('#results [data-technique]');
  const toggle=trial.locator("summary");
  assert.equal(await trial.count(),1);
  assert.ok(await trial.locator("div").isHidden());
  await toggle.click();
  const tipText=await trial.locator("div").innerText();
  assert.match(tipText,/lower tee/);
  assert.ok(await trial.evaluate(el=>el.scrollWidth<=el.clientWidth+2));
  await toggle.press("Enter");
  assert.ok(await trial.locator("div").isHidden());
  const names=await driver.locator('#results .report100Card h2').allTextContents();
  assert.ok(names.length&&names.every(n=>!n.toLowerCase().startsWith(excluded.toLowerCase()+' ')),excluded);
  assert.ok((await driver.locator('#results').innerText()).includes(name),'missing current model '+name);
  const moreDrivers=driver.locator('.formCompare197More');
  if(await moreDrivers.isVisible()){
   await moreDrivers.click();
   const search=driver.locator('.formCompare197Search input');
   await search.pressSequentially('zzzx');
   assert.equal(await search.inputValue(),'zzzx');
   assert.match(await driver.locator('.formCompare197Rows').innerText(),/No matching drivers/);
   await search.fill('');
   assert.ok(await driver.locator('.formCompare197Row').count()>5);
   await moreDrivers.click();
  }
  await checkPair(driver.locator('#results'));
  const driverGoal=async root=>{
    assert.equal(await root.locator('[data-club-test] #target').evaluate(el=>el.selectedIndex),Number(+allocation<50));
  };
  await driverGoal(driver);
  await checkField(driver,"driver");
  const monitor=driver.locator('[data-club-test]');
  await monitor.locator('summary').click();
  await monitor.locator('#method').selectOption("shots");
  await monitor.locator('#width').fill('30');
  if(await monitor.locator('#landmark').isVisible())await monitor.locator('#landmark').fill('200');
  await monitor.locator('#shotsA').fill(Array(10).fill('225, -15').join('\n'));
  await monitor.locator('#shotsB').fill(Array(9).fill('235, 8').join('\n'));
  assert.ok(await monitor.locator('button').isDisabled());
  await monitor.locator('#shotsB').fill([...Array(9).fill('235, 8'),'300, 21'].join('\n'));
  assert.equal(await monitor.locator('#right').inputValue(),'9');
  assert.match(await monitor.locator('#metrics').innerText(),/235 yd median/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'shot entry overflow');
  await monitor.locator('button').click();
  assert.match(await monitor.locator('[data-decision]').innerText(),/Check the tradeoff/);
  await monitor.locator('summary').click();
  const impact=driver.locator('[data-impact-report]');
  await pick('#results [data-impact-report] summary');
  const impactText=await impact.textContent();
  assert.match(impactText,/high toe/i);
  assert.ok(impactText.includes('Current driver · ')&&impactText.includes(name));
  const zones=await page.evaluate(()=>['G400','G400 Max','G440 MAX (2025)','G440 SFT'].map(model=>
    ['high','middle','low'].map(strikeVertical=>{
     const ev=window.FORM_DRIVER_VERTICAL_STRIKE_V235.verticalEvidence({brand:'PING',model},
       {strike:'toe',strikeSource:'confirmed',strikeConsistency:'mostly',strikeVertical});
     return ev.eligible?[ev.centerCarry,ev.zoneCarry]:null;
    })));
  assert.deepEqual(zones,[
    [[221.1,218.5],[221.1,217.2],[221.1,206.3]],
    [[224.1,220.2],[224.1,221.2],[224.1,210.9]],
    [[227.9,224.7],[227.9,225.9],[227.9,216.1]],
    [null,null,null]
  ]);
  for(const modelName of names)assert.ok(impactText.includes(modelName.trim()),modelName);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'strike evidence overflow');
  const rendered=await page.evaluate(async()=>{
   const {impactReport}=await import('/assets/driver-impact-report.mjs');
   const data=window.FORM_DRIVER_VERTICAL_STRIKE_V235.zones['PING|G440 K'];
   const sample={side:'toe',height:'high',source:'confirmed',frequency:'mostly',
    rows:[{model:'PING G440 K',zone:'high toe',carry:data.toe.high,center:data.center,url:data.sourceUrl},{model:'Unmeasured head'}]};
   const measured=impactReport(sample);
   const unknown=impactReport({...sample,frequency:'unknown'});
   return [measured.textContent,measured.querySelector('a')?.href,unknown.textContent,impactReport(undefined)];
  });
  assert.match(rendered[0],/3.1 yd shorter than center/);
  assert.match(rendered[0],/Unmeasured head/);
  assert.match(rendered[1],/golfdigest.com\/story\/ping-g400/);
  assert.doesNotMatch(rendered[2],/223.6|95 mph/);
  assert.equal(rendered[3],null);
  await pick('#results [data-driver-fits]');
  if(mobile){
   await pick('.formBrand');
   await pick('#recentFit button');
  }else await pick('[data-view-driver]');
  assert.equal(await page.locator('#page-guide #ironRoot [data-first-check]').innerText(),liveCheck);
  assert.equal(await page.locator('#page-guide #ironRoot [data-technique] div').textContent(),tipText);
  await checkPair(page.locator('#page-guide #ironRoot'));
  await driverGoal(page.locator('#page-guide #ironRoot'));
  await checkField(page.locator('#page-guide #ironRoot'),"driver");
  const savedCard=page.locator('#page-guide [data-club-test]');
  await savedCard.locator('summary').click();
  assert.match(await savedCard.locator('#metrics').innerText(),/235 yd median/);
  assert.equal(await savedCard.locator('#shotsA').inputValue(),"");
  await savedCard.locator('summary').click();
  await pick('#page-guide [data-impact-report] summary');
  assert.equal(await page.locator('#page-guide [data-impact-report]').textContent(),impactText);
  await page.locator('#page-guide #ironRoot').getByRole('button',{name:'My Fits →',exact:true}).click();
  // Refit in this same tab, without reloading the document or seeding answers.
  await pick('#page-resultsHub .fitHistoryRow .ghostBtn');
  await driver.locator('#handedQuestion').waitFor();
  assert.ok(await driver.locator('.driverHandedContinueV136 button').isDisabled(),'stale handedness');
  assert.equal(await driver.locator('[data-driver-handed].on').count(),0);
  await pick('#handedQuestion [data-driver-handed="'+(mobile?'right':'left')+'"]');
  await pick('#handedQuestion .driverHandedContinueV136 button');
  assert.ok(await driver.locator('.brandScopeConfirm').isDisabled(),'stale brand mode');
  await pick('#brandQuestion [data-brand-mode="all"]');
  await pick('#brandQuestion .brandScopeConfirm');
  await answer('start','straight');
  await forward(3);
  await answer('curve','straight');
  await forward(4);
  assert.equal(await driver.locator('.driverZones [aria-pressed=true]').count(),0);
  await answer('costly','two_way');
  await pick('#step4 [data-other="unknown"]');
  await forward(5);
  await answer('lm','none');
  await forward(6);
  assert.equal(await priority.inputValue(),'50','stale priority');
  await forward(7);
  assert.equal(await driver.locator('[data-transition-v150] .on').count(),0,'stale transition');
  await pick('[data-transition-v150] [data-v="smooth"]');
  await forward(8);
  assert.equal(await driver.locator('#currentBrand').inputValue(),'','stale current brand');
  assert.equal(await model.inputValue(),'','stale current model');
  assert.equal(await driver.locator('#problems .on').count(),0,'stale equipment feedback');
  const previous=await page.evaluate(()=>formLoad().fits.driver);
  await answer('current','good');
  await forward(9);
  await pick('#step9 .readyBox button');
  await driver.locator('#results .report100Card h2').first().waitFor();
  await pick('#results [data-driver-fits]');
  await pick('#locker nav button:last-child');
  assert.equal(await page.locator('#locker article').count(),2);
  assert.deepEqual(await page.evaluate(()=>formLoad().fitArchive[0].record),previous);
  assert.equal(await page.locator('#locker .drafts').count(),0,'completed driver still has draft');
  await pick('#locker article:last-child button');
  await page.locator('#page-guide #ironRoot [data-first-check]').waitFor();
  assert.deepEqual(await page.evaluate(()=>formLoad().fitArchive[0].record),previous);
  assert.deepEqual(errors,[]);
  console.log('PASS journey',mobile?'mobile':'desktop','driver',names.length,names[0]);
 }catch(e){
  console.error('FAIL journey',mobile?'mobile':'desktop','driver',e.message.slice(0,340), (await driver.innerText({timeout:500}).catch(()=>'' )).slice(0,480),errors);
  failures.push('driver');
 }finally{await page.close()}
}
await browser.close();
assert.deepEqual(failures,[]);
