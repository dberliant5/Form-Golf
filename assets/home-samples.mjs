import {firstTest,techniqueTrial} from "./fit-decisions.mjs";
import {ironReport} from "./iron-comparison-v1.mjs";
import {wedgePicks,modes} from "./wedge-fit.mjs";
import {grade} from "./wedge-report.mjs";
import {putterGuide,putterTask} from "./putter-fit.mjs";
import {pools} from "./fit-guides.mjs";

// Read-only examples. No session, report storage or driver state.
export function sample(id,spot="high"){
 const base={handedness:"Right-handed",brandMode:modes[0][0]};
 if(id==="ball")return {profile:"My short pitches tend to roll past the hole.",check:"Use the same wedge and landing spot with each ball. Alternate balls for three rounds.",
 label:"What to compare",rows:[["Pitch","Rollout"],["Approach","Stopping distance"],["Driver","Carry and spread"]],note:"Check that better greenside control still gives you the flight you want on full swings."};
 if(id==="driver"){
  const height=spot==="center"?"high":spot;
  const a={priority:"accuracy",impact:{side:"toe",height,source:"confirmed",frequency:"mostly"}};
  const evidence=globalThis.FORM_DRIVER_VERTICAL_STRIKE_V235?.verticalEvidence({brand:"PING",model:"G440 K"},{strike:"toe",strikeSource:"confirmed",strikeConsistency:"mostly",strikeVertical:height});
  if(evidence?.eligible)return {profile:spot==="center"?"I miss right with my PING G440 K. I want to compare centered hits with high toe strikes.":"I miss right with my PING G440 K. Impact tape shows I usually make contact "+({high:"high on the toe",middle:"toward the toe at mid-height",low:"low on the toe"})[height]+".",
   check:spot==="center"?firstTest(id,a)[1]:techniqueTrial(id,a)||firstTest(id,a)[1],label:"PING G440 K · robot carry at 95 mph",
   rows:[["Center",evidence.centerCarry+" yd"],[height[0].toUpperCase()+height.slice(1)+" toe",evidence.zoneCarry+" yd"]],
   note:"These test distances describe one head. Your carry will vary.",source:evidence.sourceUrl};
  return {profile:"I want to hit more fairways. Impact tape shows I usually strike high on the toe.",
   check:firstTest(id,a)[1],label:"Before changing heads",note:techniqueTrial(id,a)};
 }
 if(id==="irons"){
  const a={brandMode:"all",priorities:["dispersion","stopping"]};
  const {shortlist,primary}=ironReport(a);
  return {profile:"I want a tighter left-to-right spread with my irons.",check:firstTest(id,a)[1],
   label:primary.label,rows:shortlist.slice(0,3).map(x=>[x.model,x.value+" "+primary.unit]),
   note:"Published test results. Smaller spreads are tighter. Your distances may differ."};
 }
 if(id==="putter"){
  const a={...base,head:"Blade",stroke:"Slight arc",aim:"No preference",feel:"No preference",miss:"Short putts",start:"Push"};
  const {models}=putterGuide(a,pools.putter);
  return {profile:"I play right-handed with a slight arc. I prefer a blade and tend to push short putts.",
   check:putterTask(a).action+" "+putterTask(a).check,label:"Heads to compare · shape",
   rows:models.slice(0,3).map(x=>[x.model,x.factors.Shape.value]),note:"Check your start line before changing necks. A push alone can’t identify the cause."};
 }
 const a={...base,shots:"Bunkers",delivery:"Steep / digger",conditions:"Soft / lush",bunker:"Soft / fluffy",targetLofts:[56]};
 return {profile:"I’m looking for a 56° sand wedge. I play right-handed, take deep divots and play soft turf and fluffy sand.",
  check:firstTest("wedges",a)[1],label:"56° options · fit grade",
  rows:wedgePicks(a).slice(0,3).map(m=>[m.model,grade(m)]),
  note:"Grades reflect the shot, turf and delivery. Compare against your own wedge before switching."};
}