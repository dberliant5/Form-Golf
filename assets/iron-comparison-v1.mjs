import {IRON_2026_MATRIX_V1 as data} from "../tests/iron-2026-matrix-v1.mjs";

export const brand = x => x.model.split(" ")[0].replace(/^Ping$/, "PING");
export const brands = [...new Set(data.map(brand))].sort();
export function catalog(history) {
  const clubs = structuredClone(history);
  for (const x of data) {
    const list = clubs[brand(x)] ??= [];
    const name = x.model.slice(brand(x).length + 1);
    if (!list.some(item => item.toLowerCase() === name.toLowerCase())) list.push(name);
  }
  return clubs;
}

export function eligible(s) {
  return data.filter(x => s.brandMode === "all" ||
    s.brands.includes(brand(x)) === (s.brandMode === "choose" || s.brandMode === "single"));
}

// A separate comparison per goal avoids turning sparse measurements into a composite score.
export function compare(s, goal) {
  const pool = eligible(s);
  const zone = s.strikeSource === "confirmed" && s.strikeConsistency === "consistent"
    && s.strike && !["mid_center","unknown"].includes(s.strike) ? s.strike : null;
  const measures = {
    distance:["carryYd","Carry","yd", -1],
    stopping:["descentDeg","Descent angle","°", -1],
    dispersion:["lateralWidthYd","Left-to-right spread","yd", 1],
    forgiveness:["dispersion95SqFt","Overall shot area","sq ft", 1]
  };
  let [key,label,unit,order] = measures[goal];
  const loss = x => Math.abs(x.zoneCarry?.mid_center - x.zoneCarry?.[zone]);
  if (goal === "forgiveness" && zone && pool.filter(x=>Number.isFinite(loss(x))).length >= 2) {
    [key,label,unit] = ["zoneCarry","Carry difference from center","yd"];
  }
  const value = x => key === "zoneCarry" ? loss(x) : x[key];
  const rows = pool.filter(x => Number.isFinite(value(x)))
    .map(x => ({model:x.model, value:+value(x).toFixed(2), url:x.provenance.metricSource[key]}))
    .sort((a,b) => order*(a.value-b.value) || a.model.localeCompare(b.model));
  return {key,label,unit,rows,total:pool.length};
}
