// One-off data step (version 11): puts every confirmed stop into the single stop list in plan_data.js.
// Run from the repository root: node tools/merge-stops.js extra-stops.json
// extra-stops.json: [{"en":"Fish Market","ll":[25.35014,55.38097]}, ...]
// A confirmed stop joins a route when the traced route line passes within 75 m of it in the right direction.
// It then replaces estimated stops within 250 m along the line. Route 8 already has its real stops, so it is left alone.
const fs=require("fs"), vm=require("vm");
const file="plan_data.js", text=fs.readFileSync(file,"utf8");
const NET=vm.runInNewContext(text+";NET"), extra=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
const KX=100620, KY=110760, dist=(a,b)=>Math.hypot((a[1]-b[1])*KX,(a[0]-b[0])*KY);
const NEAR=75, REPLACE=.25, END=.2;
const BOTH=["Al Taawun Terminus"];                         // a terminus is used in both directions

// closest point on a line: distance, km along it, heading, and whether the stop is on the right (the kerb side)
function project(ll,L){
  let best={d:Infinity}, c=0;
  for(let i=1;i<L.length;i++){
    const [a,b]=[L[i-1],L[i]], ax=(a[1]-ll[1])*KX, ay=(a[0]-ll[0])*KY, dx=(b[1]-a[1])*KX, dy=(b[0]-a[0])*KY, len=Math.hypot(dx,dy);
    if(!len) continue;
    const u=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/(len*len))), px=ax+u*dx, py=ay+u*dy, d=Math.hypot(px,py);
    if(d<best.d) best={d,x:(c+u*len)/1000,h:Math.atan2(dy,dx),right:dx*-py-dy*-px<0};
    c+=len;
  }
  return best;
}
const angle=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const city=NET.P.filter(p=>p.k==="city");
const estimated=i=>{ const u=NET.P.filter(p=>p.s.includes(i)); return u.length>0&&u.every(p=>p.q[p.s.indexOf(i)]===2); };
const isEst=NET.S.map((_,i)=>estimated(i));

for(const e of extra) if(!NET.S.some((s,i)=>!isEst[i]&&dist(e.ll,[s[1],s[2]])<=30)){ NET.S.push([e.en,...e.ll]); isEst.push(false); }

const log=[];
NET.S.forEach((s,i)=>{
  if(isEst[i]) return;
  const ll=[s[1],s[2]], users=city.filter(p=>p.s.includes(i));
  // which way buses run at this stop: from the routes that already use it, or from the kerb side of the closest line
  let head=users.map(p=>project(ll,p.L).h);
  if(!head.length){ const near=city.filter(p=>p.r!=="8").map(p=>project(ll,p.L)).filter(m=>m.right&&m.d<=NEAR).sort((a,b)=>a.d-b.d)[0]; if(!near) return; head=[near.h]; }
  for(const p of city){
    if(p.r==="8"||p.s.includes(i)||users.some(u=>u.r===p.r)) continue;
    const m=project(ll,p.L); if(m.d>NEAR||m.x<END||m.x>p.x[p.x.length-1]-END) continue;
    if(!BOTH.includes(s[0])&&!head.every(h=>angle(h,m.h)<Math.PI/3)) continue;
    if(p.s.some((t,k)=>p.q[k]<2&&Math.abs(p.x[k]-m.x)<.03)) continue;      // already has a confirmed stop here
    const min=x=>{ let k=1; while(k<p.x.length-1&&p.x[k]<x) k++; return p.m[k-1]+(p.m[k]-p.m[k-1])*(x-p.x[k-1])/((p.x[k]-p.x[k-1])||1); };
    const row=p.s.map((t,k)=>({s:t,q:p.q[k],x:p.x[k],m:p.m[k]})), at=min(m.x);
    const kept=row.filter((r,k)=>k===0||k===row.length-1||r.q<2||Math.abs(r.x-m.x)>REPLACE);
    kept.push({s:i,q:1,x:+m.x.toFixed(3),m:+at.toFixed(1)}); kept.sort((a,b)=>a.x-b.x);
    for(const key of ["s","q","x","m"]) p[key]=kept.map(r=>r[key]);
    log.push(`${p.r} ${p.d}: + ${s[0]} (${Math.round(m.d)} m from the line), ${row.length+1-kept.length} estimate(s) replaced`);
  }
});
// drop estimates that no route uses any more, and renumber
const used=new Set(NET.P.flatMap(p=>p.s)), keep=NET.S.map((_,i)=>used.has(i)||!isEst[i]), to=[]; let n=0;
keep.forEach((k,i)=>to[i]=k?n++:-1);
NET.S=NET.S.filter((_,i)=>keep[i]); NET.P.forEach(p=>p.s=p.s.map(i=>to[i]));
fs.writeFileSync(file,text.split("\n")[0]+"\nconst NET="+JSON.stringify(NET)+";"+(text.endsWith("\n")?"\n":""));
console.log(log.join("\n")); console.log(NET.S.length+" stops");
