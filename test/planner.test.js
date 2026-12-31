// Run from the repository root: node --test
const test=require("node:test"), assert=require("node:assert"), fs=require("fs"), vm=require("vm"), path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const {Planner:PL,NET}=vm.runInNewContext(["data.js","plan_data.js","planner.js"].map(read).join("\n")+";({Planner,NET})");
const YARMOOK=[25.34868,55.40555], JUBAIL=[25.3504,55.38169], THU=3;
const plan=(a,b,t,walk=900)=>PL.plan(a,b,t,THU,walk,()=>"A").list;
const buses=o=>PL.rides(o).map(l=>PL.P[l.p].r).join(">");
const walks=o=>o.legs.filter(l=>l.p===undefined).map(l=>l.w);

test("Al Yarmook to Al Jubail is bus 8 towards Rolla, then a walk, all day",()=>{
  for(const t of [480,600,720,930,1080,1200]){
    const o=plan(YARMOOK,JUBAIL,t)[0], l=PL.rides(o)[0];
    assert.equal(buses(o),"8",`at ${t}`); assert.equal(PL.P[l.p].d,"inbound"); assert.ok(o.legs.at(-1).w>1);
  }
});
test("northern Al Yarmook does not change buses to save 3 minutes",()=>assert.equal(buses(plan([25.3537,55.4080],JUBAIL,480)[0]),"8"));

const areas=NET.A.filter(a=>a[3]==="Area, Sharjah"), trips=[];
areas.forEach((a,i)=>areas.forEach((b,j)=>{ if(i!==j&&(i*31+j)%37===0) trips.push([a,b,(i+j)%2?540:1050]); }));
test(`the first answer never changes buses for under 10 minutes a change (${trips.length} trips)`,()=>{
  for(const [a,b,t] of trips){
    const l=plan([a[1],a[2]],[b[1],b[2]],t); if(!l.length) continue; const n=PL.rides(l[0]).length;
    for(const o of l){ const m=PL.rides(o).length; if(m<n) assert.ok(o.arrive-l[0].arrive>=10*(n-m)-1e-6,`${a[0]} to ${b[0]}: ${buses(l[0])} before ${buses(o)}`); }
  }
});
test("a trip with no change walks at most 20 minutes at each end, unless the limit had to be widened",()=>{
  for(const [a,b,t] of trips){
    const r=PL.plan([a[1],a[2]],[b[1],b[2]],t,THU,900,()=>"A"); if(r.widened) continue;
    r.list.filter(o=>PL.rides(o).length===1).forEach(o=>{ assert.ok(Math.max(...walks(o))<=20.01); });
  }
});
test("every stop has a valid place and every route is in order",()=>{
  NET.S.forEach(s=>assert.ok(s[1]>24.8&&s[1]<25.6&&s[2]>54.9&&s[2]<55.8,s[0]));
  NET.P.forEach(p=>{ assert.ok(p.s.length===p.q.length&&p.s.length===p.m.length); p.s.forEach((i,k)=>{ assert.ok(NET.S[i]); if(k) assert.ok(p.m[k]>=p.m[k-1],`${p.r} ${p.d}`); }); });
});
test("the planner knows the stops that were only on the map before",()=>{
  for(const n of ["Al Taawun Terminus","Fish Market","Radisson Blu","Sahara Centre 2"]) assert.ok(NET.S.some((s,i)=>s[0]===n&&!PL.estimated(i)),n);
  assert.ok(PL.buses(NET.S.findIndex(s=>s[0]==="Al Taawun Terminus")).includes("7"));
});
test("a closer stop that is not used gets an explanation",()=>{
  let n=0; for(const [a,b,t] of trips){ const from=[a[1],a[2]], o=plan(from,[b[1],b[2]],t)[0]; const x=o&&PL.closer(o,from); if(x){ n++; assert.ok(["other","otherway","later","unknown"].includes(x.why)); assert.ok(x.d<o.legs[0].d); } }
  assert.ok(n>0);
});
