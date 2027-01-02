import {firstTest} from "./fit-decisions.mjs";
import {wedgePicks,modes} from "./wedge-fit.mjs";
import {grade} from "./wedge-report.mjs";
import {putterGuide} from "./putter-fit.mjs";
import {pools} from "./fit-guides.mjs";

// Read-only examples. No session, report storage or driver state.
export function sample(id){
 const base={handedness:"Right-handed",brandMode:modes[0][0]};
 if(id==="ball")return {profile:"My short pitches tend to roll past the hole.",check:"Use the same wedge and landing spot with each ball. Alternate balls for three rounds.",
 label:"What to compare",rows:[["Pitch","Rollout"],["Approach","Stopping distance"],["Driver","Carry and spread"]],note:"Check that better greenside control still gives you the flight you want on full swings."};
 if(id==="driver")return {
  profile:"I miss right and want to keep my carry distance.",
  check:"Pick a target and mark a fairway. Alternate drivers using the same ball and tee height. Count every drive.",
  label:"Compare equal sets of shots",
  rows:[["Direction","Misses right of the fairway"],["Distance","Typical carry"]],
  note:"Check for new misses left, too. Use your own range results to decide whether the change is worth it."};
 if(id==="irons")return {
  profile:"I land my approach on the green, but it often rolls off the back.",
  check:"Alternate irons with the same ball model and target. Mark where each shot lands and where it stops.",
  label:"Compare shots with similar carry",
  rows:[["Carry","Distance to first landing"],["Rollout","Landing to finish"],["Result","Shots that stay on the green"]],
  note:"Use the same green and similar landing spots so changes in slope or firmness don’t skew the comparison."};
 if(id==="putter"){
  const a={...base,head:"Blade",stroke:"Slight arc",aim:"No preference",feel:"No preference",miss:"Short putts",start:"Push"};
  const {models}=putterGuide(a,pools.putter);
  return {profile:"I play right-handed with a slight arc. I prefer a blade and tend to push short putts.",
   check:"Hit five short putts with each putter from one spot. Keep the pace similar and count makes, misses left and misses right.",label:"Heads to compare · shape",
   rows:models.slice(0,3).map(x=>[x.model,x.factors.Shape.value]),note:"Check your start line before changing necks. A push alone can’t identify the cause."};
 }
 const a={...base,shots:"Bunkers",delivery:"Steep / digger",conditions:"Soft / lush",bunker:"Soft / fluffy",targetLofts:[56]};
 return {profile:"I’m looking for a 56° sand wedge. I play right-handed, take deep divots and play soft turf and fluffy sand.",
  check:firstTest("wedges",a)[1],label:"56° options · fit grade",
  rows:wedgePicks(a).slice(0,3).map(m=>[m.model,grade(m)]),
  note:"Grades reflect the shot, turf and delivery. Compare against your own wedge before switching."};
}