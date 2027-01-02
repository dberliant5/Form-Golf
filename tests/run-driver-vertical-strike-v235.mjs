import { chromium } from 'playwright';

const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1280,height:900}});
const errs=[];
page.on('pageerror',e=>{if(e.message!=='renderBagIntel is not defined'&&!/^FORM integrity:/.test(e.message))errs.push(e.message)});

try{
  await page.goto('http://127.0.0.1:8080/?verticalCandidate='+Date.now(),{waitUntil:'networkidle',timeout:45000});
  await page.waitForFunction(()=>!!window.FORM_DRIVER_VERTICAL_STRIKE_V235&&!!window.FORM_DRIVER_ENGINE_V80&&typeof state!=='undefined',null,{timeout:30000});

  const report=await page.evaluate(()=>{
    const V=window.FORM_DRIVER_VERTICAL_STRIKE_V235;
    const ENG=window.FORM_DRIVER_ENGINE_V80;
    const clone=v=>JSON.parse(JSON.stringify(v));
    const r1=v=>Math.round(Number(v||0)*10)/10;
    const saved=clone(state);

    function setMetric(id,mode,value){state.metrics=state.metrics||{};state.metrics[id]={mode,value};}
    function golferProfile({vertical='high',consistency='mostly',strike='toe',brand=null,model=null}={}){
      setMetric('speed','exact',95);setMetric('aoa','exact',5);setMetric('launch','exact',13);setMetric('spin','exact',1800);
      setMetric('ballSpeed','unknown',null);setMetric('carry','unknown',null);
      state.strike=strike;state.strikeSource='confirmed';state.strikeVertical=vertical;state.strikeConsistency=consistency;
      state.curve='hook';state.curveClass='draw_curve';state.costly='left';
      const g=typeof normalizedGolferV69==='function'?normalizedGolferV69():golfer();
      Object.assign(g,{strike,strikeSource:'confirmed',strikeVertical:vertical,strikeConsistency:consistency,curve:'hook',curveClass:'draw_curve',costly:'left'});
      if(brand||model)g.currentClub={...(g.currentClub||{}),brand:brand||'',model:model||''};
      return g;
    }
    function mapRows(rows){return rows.slice(0,12).map(r=>({name:r.p.brand+' '+r.p.model,score:r.s.overall,vertical:r.s.verticalStrikeEvidence||null}));}
    function rowBy(rows,name){return rows.find(r=>(r.p.brand+' '+r.p.model)===name);}
    function runCase(opts){
      const g=golferProfile(opts);
      const base=V.priorWinners(g);
      const cand=ENG.winners(g);
      return {g,base:mapRows(base),cand:mapRows(cand)};
    }

    try{
      const highMostly=runCase({vertical:'high',consistency:'mostly'});
      const highTends=runCase({vertical:'high',consistency:'tends'});
      const highUnknown=runCase({vertical:'high',consistency:'unknown'});
      const middleMostly=runCase({vertical:'middle',consistency:'mostly'});
      const lowMostly=runCase({vertical:'low',consistency:'mostly'});
      const centerHigh=runCase({vertical:'high',consistency:'mostly',strike:'center'});

      const exactNames=['TaylorMade Qi4D','TaylorMade Qi4D Max','TaylorMade Qi4D LS','PING G440 K','Cobra OPTM MAX-K'];
      const neutralNames=['Tour Edge Exotics Max','Callaway Quantum Max','TaylorMade Qi4D Max Lite','PING G440 MAX','Cobra OPTM LS'];

      const deltas=name=>{
        const b=highMostly.base.find(x=>x.name===name),c=highMostly.cand.find(x=>x.name===name);
        return b&&c?r1(c.score-b.score):null;
      };

      const missingNeutral=neutralNames.map(name=>({name,delta:deltas(name)}));
      const exactDeltas=exactNames.map(name=>({name,delta:deltas(name)}));

      const gCurrent=golferProfile({vertical:'high',consistency:'mostly',brand:'TaylorMade',model:'Qi4D'});
      const currentBase=V.priorCurrent(gCurrent);
      const currentCand=ENG.currentScore(gCurrent);
      const datedClub=golferProfile({brand:'TaylorMade',model:'Qi4D (2026)'});
      const datedScore=ENG.currentScore(datedClub);
      if(datedScore.detail?.verticalStrikeEvidence?.adjustment!==0.5)throw new Error('Current club with a year lost its strike evidence');
      const currentDelta=currentBase?.score!=null&&currentCand?.score!=null?r1(currentCand.score-currentBase.score):null;

      // Cross exact speed and spin inputs with handedness, goals and impact evidence.
      let profiles=0;
      for(const speed of [75,95,115])for(const spin of [1800,3200])
      for(const handed of ["left","right"])for(const priority of ["distance","forgiveness"])
      for(const strike of ["toe","heel","center"])for(const vertical of ["low","middle","high"])
      for(const source of ["confirmed","repeated","unknown"]){
        state.handed=handed;state.priority=priority;
        golferProfile({strike,vertical});
        setMetric("speed","exact",speed);setMetric("spin","exact",spin);
        state.strikeSource=source;
        const g=typeof normalizedGolferV69==="function"?normalizedGolferV69():golfer();
        const rows=ENG.winners(g);
        const context=JSON.stringify({speed,spin,handed,priority,strike,vertical,source});
        if(!rows.length)throw Error("Empty driver result "+context);
        for(const [i,row] of rows.entries()){
          const score=row.s.overall;
          if(!Number.isFinite(score)||score<0||score>100||(i&&score>rows[i-1].s.overall))throw Error("Invalid driver order "+context);
          if((source==="unknown"||strike!=="toe")&&row.s.verticalStrikeEvidence?.adjustment)throw Error("Unsupported strike bonus "+context);
        }
        profiles++;
      }
      return {
        profiles,
        measuredToe:Object.fromEntries(Object.keys(V.zones).map(key=>{
          const [brand,model]=key.split('|');
          return [key,['high','middle','low'].map(vertical=>{
            const ev=V.verticalEvidence({brand,model},golferProfile({vertical}));
            const dated=V.verticalEvidence({brand,model:model+' (2026)'},golferProfile({vertical}));
            if(!dated.eligible||dated.zoneCarry!==ev.zoneCarry||dated.adjustment!==ev.adjustment)
              throw new Error('Year suffix changed strike evidence for '+key);
            return [ev.centerCarry,ev.zoneCarry,ev.adjustment];
          })];
        })),
        unmatched:['Qi4D Max Lite','Qi35 Max Lite','Qi4D LS Tour'].map(model=>V.verticalEvidence({brand:'TaylorMade',model},golferProfile()).eligible),
        pingToe:['high','middle','low'].map(vertical=>V.verticalEvidence({brand:'PING',model:'G440 K'},golferProfile({vertical}))),
        productionCandidateVersion:V.version,
        highMostly,
        highTends,
        highUnknown,
        middleMostly,
        lowMostly,
        centerHigh,
        exactDeltas,
        missingNeutral,
        currentQi4D:{base:currentBase?.score??null,candidate:currentCand?.score??null,delta:currentDelta,vertical:currentCand?.detail?.verticalStrikeEvidence||null}
      };
    }finally{
      Object.keys(state).forEach(k=>delete state[k]);Object.assign(state,saved);
    }
  });

  if(report.profiles!==648)throw Error("Incomplete driver simulation");
  console.log("PASS driver profiles",report.profiles);
  function byName(rows,name){return rows.find(x=>x.name===name);}
  for(const [i,[carry,delta,adjustment]] of [[223.6,-3.1,0.2],[228.3,1.6,0.5],[213.6,-13.1,-0.6]].entries()){
    const ev=report.pingToe[i];
    if(ev.centerCarry!==226.7||ev.zoneCarry!==carry||ev.deltaYards!==delta||ev.adjustment!==adjustment)
      throw new Error('G440 K robot data mismatch '+JSON.stringify(ev));
  }
  for(const [key,center,high,mid,low] of [
    ['TaylorMade|Qi10',220.9,221.8,215.8,208.8],
    ['TaylorMade|Qi35',226.9,218.3,221,211.3],
    ['TaylorMade|Qi4D',222.2,223.6,225.8,211.3],
    ['TaylorMade|Qi10 LS',224,228.3,226.7,208.8],
    ['TaylorMade|Qi35 LS',228.4,216.1,219.8,214.9],
    ['TaylorMade|Qi4D LS',222.8,206.6,218.6,207.4],
    ['TaylorMade|Qi10 Max',221,222.5,214.5,201.2],
    ['TaylorMade|Qi35 Max',225.9,217.5,221.3,212.4],
    ['TaylorMade|Qi4D Max',220,214.3,218.2,210.6],
    ['Callaway|Ai Smoke Max',224.6,217.1,220.3,212.8],
    ['Callaway|Elyte',228.6,225.7,227.2,214.2]
  ]){
    for(const [index,carry] of [high,mid,low].entries()){
      const [actualCenter,actualCarry]=report.measuredToe[key][index];
      if(actualCenter!==center||actualCarry!==carry)throw new Error(key+' wrong measured zone '+index);
    }
  }
  if(report.unmatched.some(Boolean))throw new Error('Unmeasured variants inherited a toe adjustment');
  if(report.measuredToe['TaylorMade|Qi4D Max'][0][2]!==0.2||report.measuredToe['TaylorMade|Qi4D LS'][0][2]!==-0.6)
    throw new Error('Qi4D variants must use distinct high-toe adjustments');
  const hm=report.highMostly;
  const expected={'TaylorMade Qi4D':0.5,'PING G440 K':0.2,'Cobra OPTM MAX-K':-0.6};
  for(const [name,delta] of Object.entries(expected)){
    const b=byName(hm.base,name),c=byName(hm.cand,name);
    if(!b||!c)throw new Error('Missing exact-evidence model '+name);
    const got=Math.round((c.score-b.score)*10)/10;
    if(got!==delta)throw new Error(name+' high-toe adjustment expected '+delta+' got '+got);
  }
  for(const name of ['Tour Edge Exotics Max','Callaway Quantum Max','TaylorMade Qi4D Max Lite','PING G440 MAX','Cobra OPTM LS']){
    const b=byName(hm.base,name),c=byName(hm.cand,name);
    if(b&&c&&b.score!==c.score)throw new Error('Missing/non-exact evidence model changed: '+name);
  }

  const ht=report.highTends;
  for(const [name,delta] of Object.entries({'TaylorMade Qi4D':0.3,'PING G440 K':0.1,'Cobra OPTM MAX-K':-0.4})){
    const b=byName(ht.base,name),c=byName(ht.cand,name);const got=Math.round((c.score-b.score)*10)/10;
    if(got!==delta)throw new Error(name+' tends adjustment expected '+delta+' got '+got);
  }

  for(const pair of report.highUnknown.base){
    const c=byName(report.highUnknown.cand,pair.name);
    if(c&&pair.score!==c.score)throw new Error('Unknown consistency changed '+pair.name);
  }
  for(const pair of report.centerHigh.base){
    const c=byName(report.centerHigh.cand,pair.name);
    if(c&&pair.score!==c.score)throw new Error('Center strike received vertical toe adjustment: '+pair.name);
  }

  if(report.currentQi4D.delta!==0.5)throw new Error('Current-gamer Qi4D parity failed: '+JSON.stringify(report.currentQi4D));

  if(errs.length)throw new Error('Browser errors: '+JSON.stringify(errs));
  console.log(JSON.stringify({ok:true,...report},null,2));
}finally{
  await browser.close();
}

