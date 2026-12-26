// A child that draws real lines on the real rules. Same child for every idea, so ideas can be compared.
const R0='../../../';
const { fly, NEST } = await import(R0+'src/core/flight.js');
const { explain } = await import(R0+'src/core/miss.js');
const { study, pointOf } = await import(R0+'src/core/solver.js');
const { isDrawn } = await import(R0+'src/core/session/grab.js');
const { extend, smooth, dist, length, free } = await import(R0+'src/core/path.js');
const { groundFor, crossing } = await import(R0+'src/core/apart.js');
const { apartPlans } = await import(R0+'tools/levels/child.js');
export const { rng } = await import(R0+'tools/levels/random.js');
const G = 0.25;
/** shortest way on a grid that respects fences (rooms), or null */
export function route(ground, from, to) {
  const nx = Math.floor((ground.w/2-0.45)/G), nz = Math.floor((ground.h/2-0.45)/G), W = 2*nx+1, H = 2*nz+1;
  const pt = (i) => [((i%W)-nx)*G, (Math.floor(i/W)-nz)*G];
  const ok = new Int8Array(W*H).fill(-1);
  const isOk = (i) => { if (ok[i] < 0) { const p = pt(i), q = free(ground, p, 0.4); ok[i] = dist(p,q) < 0.03 ? 1 : 0; } return ok[i]; };
  const near = (p) => { let b=-1,bd=9; for (let i=0;i<W*H;i++){const q=pt(i),d=dist(q,p); if(d<bd&&d<0.8&&isOk(i)&&!(ground.over?.(p,q))) {bd=d;b=i;}} return b; };
  const a = near(from), z = near(to); if (a<0||z<0) return null;
  const g = new Float64Array(W*H).fill(Infinity), prev = new Int32Array(W*H).fill(-1), done = new Uint8Array(W*H); g[a]=0; const goal=pt(z);
  const open=[a];
  while (open.length) { let k=0,bf=Infinity; for(let t=0;t<open.length;t++){const f=g[open[t]]+dist(pt(open[t]),goal); if(f<bf){bf=f;k=t;}}
    const u=open.splice(k,1)[0]; if(done[u])continue; done[u]=1; if(u===z)break; const ux=u%W,uz=Math.floor(u/W);
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){ if(!dx&&!dz)continue; const x=ux+dx,y=uz+dz; if(x<0||y<0||x>=W||y>=H)continue; const v=y*W+x; if(done[v]||!isOk(v))continue;
      const c=g[u]+Math.hypot(dx,dz)*G; if(c<g[v]-1e-9){ if(ground.over?.(pt(u),pt(v)))continue; g[v]=c;prev[v]=u;open.push(v);} } }
  if(!done[z]) return null; let list=[]; for(let i=z;i>=0;i=prev[i]) list.unshift(pt(i)); list=[from,...list,to];
  // pull tight
  const clear=(p,q)=>{const n=Math.ceil(dist(p,q)/0.12); let last=p; for(let k=1;k<=n;k++){const r=[p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n]; if(k<n&&dist(free(ground,r,0.38),r)>0.02)return false; if(ground.over?.(last,r))return false; last=r;} return true;};
  const out=[]; let i=0; while(i<list.length-1){let j=list.length-1; while(j>i+1&&!clear(list[i],list[j]))j--; out.push(list[j]); i=j;} return out;
}
const bendPoint=(a,b,b2)=>{const l=dist(a,b)||1; const side=b2; return [(a[0]+b[0])/2-(b[1]-a[1])/l*side,(a[1]+b[1])/2+(b[0]-a[0])/l*side];};
/** draw one light for its stops with its bends; null when it cannot get there */
export function drawLine(level, geo, plan, bends, i, paths) {
  const ground = groundFor(level, paths, i); const gr = { ...ground, rocks: [...ground.rocks] };
  if (plan.avoid === i) for (const n of level.sleepers ?? []) gr.rocks.push([n.at[0], n.at[1], NEST-0.4]);
  let at = level.flies[i].at; const pts=[];
  for (let j=0;j<plan.stops[i].length;j++) { const to=geo.points[pointOf(geo,plan.stops[i][j])];
    const b=bends[i]?.[j]; const via=b?[free(gr,bendPoint(at,to,b)),to]:[to];
    for(const v of via){const w=route(gr,at,v); if(!w) { if (v===to) return null; continue; } pts.push(...w); at=v;} }
  if(!pts.length) return null; const path=[[...level.flies[i].at]]; for(const p of pts) extend(gr,path,p);
  const s=smooth(gr,path); const last=s[s.length-1]; if(dist(last,at)>0.8) return null; return s;
}
const key=(plan,i)=>plan.stops[i].map(s=>s.type+s.index).join()+(plan.avoid===i?'!':'');
export function known(level){ const st=study(level,{warm:2}); return st; }
/** @returns flights needed, times a line could not get there (redrawn without a flight) */
export function play(level, st, R, { most=20 }={}) {
  const { all, geo } = st; const drawn=level.flies.map((_,i)=>i).filter(i=>isDrawn(level,i));
  let plan=st.nearest?.plan ?? all[0].plan; let bends=level.flies.map(()=>[]); let flights=0, stuck=0;
  let paths=level.flies.map(()=>null); let todo=[...drawn].sort(()=>R()-0.5); const seen=new Map();
  const step=(who)=>{ for(let t=0;t<600;t++){const p=all[Math.floor(R()*all.length)]; if(p.plan===plan||p.cause==='asleep'||p.cause==='closed')continue; if(t<450&&apartPlans(plan,p.plan)>1)continue;
      if(who&&t<300&&!who.some(i=>key(plan,i)!==key(p.plan,i)))continue; const old=plan; plan=p.plan; const ch=drawn.filter(i=>key(old,i)!==key(plan,i)); for(const i of ch){bends[i]=[];paths[i]=null;} todo=ch; return;} };
  const redraw=()=>{ let guard=0; while(todo.length&&guard++<12){ const i=todo.shift(); if(!plan.stops[i].length){paths[i]=null;continue;}
      const line=drawLine(level,geo,plan,bends,i,paths); if(line){paths[i]=line;continue;}
      stuck++; if(bends[i].some(Boolean)){bends[i]=[];todo.unshift(i);continue;}
      // the others are in the way: one of them is drawn again after this one
      const o=drawn.filter(k=>k!==i&&paths[k]); if(!o.length) return false; const k=o[Math.floor(R()*o.length)]; paths[k]=null; bends[k]=[]; if(R()<0.5)bends[k][0]=(R()<0.5?-1:1)*(1+R()*1.5); todo=[i,k,...todo.filter(x=>x!==k)]; }
    return !todo.length; };
  while(flights<most){ if(!redraw()){ step(null); if(++stuck>40) return {flights:most,stuck}; continue; }
    flights++; const f=fly(level,paths); if(f.ok) return {flights,stuck,paths:paths.slice()};
    const m=explain(level,f); const legAt=(i,s)=>{let at=level.flies[i].at,sum=0,j=0; for(;j<plan.stops[i].length-1;j++){sum+=dist(at,geo.points[pointOf(geo,plan.stops[i][j])])+Math.abs(bends[i][j]??0); if(sum>s-f.tracks[i].from)break; at=geo.points[pointOf(geo,plan.stops[i][j])];} return j;};
    if(m.why==='bump'){ const i=m.flies.filter(k=>isDrawn(level,k)); const w=i[Math.floor(R()*i.length)]; if(R()<0.8){const j=legAt(w,m.s); bends[w]=[...bends[w]]; bends[w][j]=(R()<0.5?-1:1)*(0.8+R()*1.4); todo=[w];} else step(m.flies); continue; }
    if(m.why==='late'){ const n=(seen.get(m.lamp)??0)+1; seen.set(m.lamp,n); const e=m.first.fly;
      const j=plan.stops[e]?.findIndex(s=>s.type==='lamp'&&s.index===m.lamp)??-1; if(isDrawn(level,e)&&j>=0&&R()<(n>2?0.4:0.8)){ const a=j?geo.points[pointOf(geo,plan.stops[e][j-1])]:level.flies[e].at,b=geo.points[pointOf(geo,plan.stops[e][j])],l=dist(a,b); const want=l+(m.gap+Math.abs(bends[e][j]??0)*0.6)*(0.7+R()*0.6); const h=Math.sqrt(Math.max(0.1,(want*want-l*l)))/2; bends[e]=[...bends[e]]; bends[e][j]=(R()<0.5?-1:1)*Math.min(3,h); todo=[e]; } else step([e,m.other.fly]); continue; }
    if(m.why==='wake') step(m.flies); else step(m.other?[m.other.fly,...(m.first?[m.first.fly]:[])]:null);
    if(!todo.length) step(null);
  }
  return {flights:most,stuck};
}
export function measure(level, seed=1, runs=30, opt) { const st=known(level); if(!st||!st.good.length) return null; const R=rng(seed); const r=[]; for(let k=0;k<runs;k++) r.push(play(level,st,R,opt)); const f=r.map(x=>x.flights).sort((a,b)=>a-b); return { mean:f.reduce((a,b)=>a+b,0)/runs, p90:f[Math.floor(runs*0.9)], first:f.filter(x=>x===1).length/runs, lost:f.filter(x=>x>=20).length/runs, stuck:r.reduce((a,b)=>a+b.stuck,0)/runs }; }
export { crossing };
