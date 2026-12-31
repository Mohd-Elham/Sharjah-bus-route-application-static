// Trip planner. Runs entirely on the phone: walk, bus (up to 3 rides), walk.
const Planner = (() => {
  const S=NET.S, P=NET.P, RT=Object.fromEntries(DATA.routes.map(r=>[r.id,r]));
  const WALK=75, BEND=1.3;                       // metres a minute, and how much longer streets are than a straight line
  const dist=(a,b,c,d)=>Math.hypot((b-d)*100620,(a-c)*110760);
  const wmin=m=>m*BEND/WALK;
  const link=S.map((s,i)=>S.map((t,j)=>[j,dist(s[1],s[2],t[1],t[2])]).filter(([j,d])=>j!==i&&d<450));
  const mins=t=>{const[h,m]=t.split(":").map(Number);return h*60+m;};
  const cache={};
  // departures from the first stop, in minutes counted from today 00:00 (yesterday's late buses and tomorrow's included)
  function starts(p,dow,set){
    const key=[p.r,p.d,dow,set].join(); if(cache[key]) return cache[key];
    const out=[];
    for(const off of [-1,0,1]){
      const wd=(dow+off+7)%7, day=wd>4?"weekend":"weekday";
      for(const b of RT[p.r].timetables[set][day][p.d]){ let a=mins(b.start),e=mins(b.end); if(e<a)e+=1440; for(;a<=e;a+=b.every) out.push(a+off*1440); }
    }
    return cache[key]=[...new Set(out)].sort((a,b)=>a-b);
  }
  // when can you leave stop i on p, being there at time t?
  function depart(p,i,t,dow,setOf){
    if(p.k==="city"){ const l=starts(p,dow,setOf(p.r)); let lo=0,hi=l.length; const need=t-p.m[i]; while(lo<hi){const m=lo+hi>>1; if(l[m]<need-1e-6) lo=m+1; else hi=m;} return lo<l.length?l[lo]+p.m[i]:null; }
    for(const off of [-1,0,1]){ const [a,b]=p.h[(dow+off+7)%7].map(x=>x+off*1440+p.m[i]); if(t<a) return a; if(t<=b) return Math.min(t+p.g/2,Math.max(b,t)); }
    return null;
  }
  const pen=q=>q===2?5:q===1?2:0;                // an estimated stop costs 5 minutes, one with an unconfirmed bus 2
  function search(from,to,t0,dow,maxWalk,setOf,ban,maxRides=3){
    const A=[],E={};
    S.forEach((s,i)=>{const a=dist(from[0],from[1],s[1],s[2]),b=dist(to[0],to[1],s[1],s[2]); if(a<=maxWalk)A.push([i,a]); if(b<=maxWalk)E[i]=b;});
    let cur={}, best=null; const seen={};
    for(const[i,d]of A){const w=wmin(d); cur[i]={t:t0+w,c:w*1.5,legs:[{w,d,to:i}]};}
    for(let ride=1;ride<=maxRides;ride++){
      const nxt={};
      P.forEach((p,pi)=>{
        if(ban.has(p.r)) return;
        for(let i=0;i<p.s.length-1;i++){
          const L=cur[p.s[i]]; if(!L) continue;
          const last=L.legs[L.legs.length-1]; if(last.p!==undefined&&P[last.p].r===p.r) continue;
          if(L.legs.some(x=>x.p!==undefined&&P[x.p].r===p.r)) continue;
          const dep=depart(p,i,L.t,dow,setOf); if(dep===null||dep-L.t>180) continue;
          for(let j=i+1;j<p.s.length;j++){
            if(p.b&&p.b[i]===p.b[j]) continue;                  // Sharjah-Dubai buses are only used to cross
            if(p.k==="city"&&p.x[j]-p.x[i]<.4) continue;
            const s=p.s[j], arr=dep+p.m[j]-p.m[i];
            const c=L.c+(arr-L.t)+(ride>1?7:0)+pen(p.q[i])+pen(p.q[j]);
            if(c>=(nxt[s]?nxt[s].c:1e9)||c>=(seen[s]||1e9)) continue;
            nxt[s]={t:arr,c,legs:[...L.legs,{p:pi,i,j,dep,arr,wait:dep-L.t}]};
          }
        }
      });
      for(const s in nxt){ seen[s]=Math.min(seen[s]||1e9,nxt[s].c); if(E[s]!==undefined){const w=wmin(E[s]),c=nxt[s].c+w*1.5; if(!best||c<best.c) best={c,t:nxt[s].t+w,legs:[...nxt[s].legs,{w,d:E[s],end:1}]};} }
      cur={}; for(const s in nxt) cur[s]={...nxt[s],t:nxt[s].t+3};                                             // change at the same stop, or walk to one close by
      for(const s in nxt) for(const[j,d]of link[s]){const w=wmin(d),c=nxt[s].c+w*1.5; if(c<(cur[j]?cur[j].c:1e9)) cur[j]={t:nxt[s].t+w+3,c,legs:[...nxt[s].legs,{w,d,to:j}]};}
    }
    return best;
  }
  // the best trip on each single bus, with no change
  function direct(from,to,t0,dow,maxWalk,total,setOf){
    const near=ll=>S.map(s=>dist(ll[0],ll[1],s[1],s[2])), A=near(from), E=near(to), out=[];
    P.forEach((p,pi)=>{
      let best=null;
      for(let i=0;i<p.s.length-1;i++){
        const a=A[p.s[i]]; if(a>maxWalk) continue;
        const w=wmin(a), t=t0+w, dep=depart(p,i,t,dow,setOf); if(dep===null||dep-t>180) continue;
        for(let j=i+1;j<p.s.length;j++){
          const b=E[p.s[j]]; if(b>maxWalk||a+b>total||p.b&&p.b[i]===p.b[j]||p.k==="city"&&p.x[j]-p.x[i]<.4) continue;
          const v=wmin(b), arr=dep+p.m[j]-p.m[i], c=w*1.5+(arr-t)+v*1.5+pen(p.q[i])+pen(p.q[j]);
          if(!best||c<best.c) best={c,t:arr+v,legs:[{w,d:a,to:p.s[i]},{p:pi,i,j,dep,arr,wait:dep-t},{w:v,d:b,end:1}]};
        }
      }
      if(best) out.push(best);
    });
    return out;
  }
  const rides=o=>o.legs.filter(l=>l.p!==undefined);
  const sig=o=>rides(o).map(l=>P[l.p].r).join(">");
  const CHANGE=10;                               // a change has to save at least this many minutes
  const LONGER=1.3, LONG=20*WALK/BEND;           // a trip with no change may walk a bit further than the limit, up to 20 minutes
  function plan(from,to,t0,dow,maxWalk,setOf){
    const straight=dist(from[0],from[1],to[0],to[1]), out=new Map(), todo=[[]], tried=new Set();
    let limit=maxWalk;
    const run=ban=>search(from,to,t0,dow,limit,setOf,new Set(ban));
    const add=o=>{ if(o&&(!out.has(sig(o))||out.get(sig(o)).c>o.c)) out.set(sig(o),o); };
    const oneBus=()=>direct(from,to,t0,dow,Math.max(limit,Math.min(LONG,limit*LONGER)),2*limit,setOf);
    let first=run([]), single=oneBus(); while(!first&&limit<3000){ limit=Math.min(3000,limit*1.6); first=run([]); single=oneBus(); }
    single.forEach(add);
    if(first) add(search(from,to,t0,dow,limit,setOf,new Set(),2));
    if(first) while(todo.length&&tried.size<14){
      const ban=todo.shift(), k=[...ban].sort().join(); if(tried.has(k)) continue; tried.add(k);
      const o=ban.length?run(ban):first; if(!o) continue;
      add(o);
      if(ban.length<3) rides(o).forEach(l=>todo.push([...ban,P[l.p].r]));
    }
    // same stops, different bus number: show once and name the other buses
    const by=new Map();
    [...out.values()].sort((a,b)=>a.c-b.c).forEach(o=>{ const k=rides(o).map(l=>S[P[l.p].s[l.i]][0]+">"+S[P[l.p].s[l.j]][0]).join("|"), h=by.get(k); if(!h){o.also=rides(o).map(()=>[]);by.set(k,o);} else rides(o).forEach((l,n)=>{const r=P[l.p].r; if(P[rides(h)[n].p].r!==r&&!h.also[n].includes(r)) h.also[n].push(r);}); });
    let list=[...by.values()];
    list.forEach(tidy);
    list=list.filter(o=>!list.some(h=>h!==o&&h.leave>=o.leave&&h.arrive<=o.arrive&&rides(h).length<rides(o).length));
    // the answer: the simplest trip, unless a change saves enough time. Then the others, best first.
    let pick=null;
    const worse=(o,h)=>h.arrive-CHANGE*(rides(o).length-rides(h).length)<o.arrive;     // o changes more than h without saving enough
    for(let n=1;n<=3;n++){
      const o=list.find(o=>rides(o).length===n); if(!o||pick&&worse(o,pick)) continue;
      pick=list.find(h=>rides(h).length<n&&worse(o,h))||o;
    }
    const walked=o=>o.legs.reduce((m,l)=>m+(l.p===undefined?l.w:0),0);
    if(pick) list=[pick,...list.filter(o=>o!==pick&&o.c<=Math.max(list[0].c,pick.c)*1.7+15&&!(rides(o).length>rides(pick).length&&o.arrive>=pick.arrive&&walked(o)>=walked(pick)))].slice(0,4);
    return {list,limit,widened:limit>maxWalk,walk:{d:straight*BEND,min:wmin(straight)}};
    // leave as late as possible for the first bus, instead of waiting at the stop
    function tidy(o){ const f=rides(o)[0]; o.leave=Math.max(t0,f.dep-o.legs[0].w-(P[f.p].k==="city"?3:0)); f.wait=f.dep-o.leave-o.legs[0].w; o.arrive=o.t; o.total=o.arrive-o.leave; }
  }
  function slice(p,i,j){                                         // the part of the drawn line between two stops
    const L=p.L,a=p.x[i],b=p.x[j],out=[]; let c=0;
    const at=(m,n,u)=>[m[0]+(n[0]-m[0])*u,m[1]+(n[1]-m[1])*u];
    for(let k=1;k<L.length;k++){ const d=dist(L[k-1][0],L[k-1][1],L[k][0],L[k][1])/1000,e=c+d; if(e>a&&c<b&&d){ if(!out.length) out.push(at(L[k-1],L[k],Math.max(0,(a-c)/d))); out.push(at(L[k-1],L[k],Math.min(1,(b-c)/d))); } c=e; }
    const s=S[p.s[i]],t=S[p.s[j]]; return out.length>1?out:[[s[1],s[2]],[t[1],t[2]]];
  }
  // a stop is estimated when every bus that uses it only has an approximate point there
  const USES=S.map(()=>[]); P.forEach((p,pi)=>p.s.forEach((s,i)=>USES[s].push([pi,p.q[i]])));
  const estimated=i=>USES[i].length>0&&USES[i].every(u=>u[1]===2);
  const metro=i=>USES[i].some(u=>P[u[0]].k==="metro");
  const buses=i=>[...new Set(USES[i].filter(u=>P[u[0]].k!=="metro").map(u=>P[u[0]].r))];
  const nearest=(ll,ok)=>S.map((s,i)=>({i,d:dist(ll[0],ll[1],s[1],s[2])})).filter(x=>!metro(x.i)&&(!ok||ok(x.i))).sort((a,b)=>a.d-b.d);
  // a confirmed stop clearly closer than the one this trip starts from, and why the trip does not use it
  function closer(o,from){
    const l=rides(o)[0], b=o.legs[0], x=nearest(from,i=>!estimated(i))[0]; if(!x||b.d-x.d<100) return null;
    const p=P[l.p], at=p.s.indexOf(x.i), r=buses(x.i);
    const why=at>=0&&at<l.j?"later":r.includes(p.r)?"otherway":r.length?"other":"unknown";
    return {...x,buses:r,why};
  }
  // spelling-tolerant search: "jubaul", "yarmouk", "mareija", "nahda"
  const raw=s=>s.toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\b(al|the|el)\b/g," ").replace(/\s+/g," ").trim();
  const norm=s=>s.toLowerCase().normalize("NFD").replace(/[^a-z0-9& ]/g," ").replace(/centre/g,"center").replace(/\b(al|the|el)\b/g," ").replace(/ou|oo/g,"u").replace(/ee|ei|ai|ay/g,"i").replace(/kh/g,"k").replace(/(.)\1+/g,(m,a)=>/\d/.test(a)?m:a).replace(/\s+/g," ").trim();
  function lev(a,b){ let r=[...Array(b.length+1).keys()]; for(let i=1;i<=a.length;i++){ let p=r[0]; r[0]=i; for(let j=1;j<=b.length;j++){const q=r[j]; r[j]=Math.min(r[j]+1,r[j-1]+1,p+(a[i-1]===b[j-1]?0:1)); p=q;} } return r[b.length]; }
  const IDX=NET.A.map(a=>({n:a[0],ll:[a[1],a[2]],t:a[3],k:norm(a[0]),r:raw(a[0]).split(" ")}));
  function find(q){
    const k=norm(q); if(k.length<2) return [];
    const words=k.split(" "), rw=raw(q).split(" ");
    return IDX.map(p=>{ let s=0; const pw=p.k.split(" ");
      for(const[wi,w]of words.entries()){ let b=9; const o=rw[wi]||w; if(o.length>4&&!/\d/.test(o)) for(const x of p.r) if(lev(o,x)<=(o.length>6?2:1)) b=1.6; for(const x of pw){ if(x===w) b=Math.min(b,0); else if(x.startsWith(w)) b=Math.min(b,.5); else if(w.length>2&&x.includes(w)) b=Math.min(b,1.2); else if(w.length>3&&!/\d/.test(w)){ const d=Math.min(lev(w,x),lev(w,x.slice(0,w.length))+.4); if(d<=(w.length>6?2.4:1.4)) b=Math.min(b,1+d); } } s+=b; }
      return {p,s:s+(p.t.startsWith("Area")?0:p.t.startsWith("Bus")?.45:.2)+pw.length*.05};
    }).filter(x=>x.s<4.2).sort((a,b)=>a.s-b.s).slice(0,6).map(x=>x.p);
  }
  return {plan,find,slice,S,P,dist,rides,estimated,isMetro:metro,buses,nearest,closer};
})();
if(typeof module!=="undefined") module.exports=Planner;
