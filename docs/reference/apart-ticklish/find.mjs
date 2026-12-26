// find.mjs idea lights lamps seed seconds
import { measure, rng, known, drawLine, play } from './child.mjs';
import { writeFileSync } from 'node:fs';
const R0='../../../';
const { board } = await import(R0+'tools/levels/boards.js');
const { fly, STRICT } = await import(R0+'src/core/flight.js');
const { crossing } = await import(R0+'src/core/apart.js');
const { lineThrough } = await import(R0+'src/core/path.js');
const [idea,L,K,seed,secs]=[process.argv[2],+process.argv[3],+process.argv[4],+process.argv[5],+process.argv[6]];
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const roomy=(l,ps,min=.4)=>{ for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){ if(!ps[i]||!ps[j])continue; for(const p of ps[i]) if(!l.lamps.some(q=>D(q.at,p)<1.05)) for(const q of ps[j]) if(D(p,q)<min) return false; } return true; };
export const simplify=(p,e)=>{ if(p.length<3)return p; const a=p[0],b=p[p.length-1],l=Math.hypot(b[0]-a[0],b[1]-a[1]); let m=0,k=0; for(let i=1;i<p.length-1;i++){const d=l<1e-6?Math.hypot(p[i][0]-a[0],p[i][1]-a[1]):Math.abs((b[0]-a[0])*(p[i][1]-a[1])-(b[1]-a[1])*(p[i][0]-a[0]))/l; if(d>m){m=d;k=i;}} return m<e?[a,b]:[...simplify(p.slice(0,k+1),e).slice(0,-1),...simplify(p.slice(k),e)]; };
const R=rng(seed); const out=[]; const t0=Date.now(); let looked=0;
while(Date.now()-t0<secs*1000&&out.length<14){ const b=board({id:idea==='apart'?151:171,role:'use',ideas:[],lights:L,lamps:K,symmetric:.25},R); if(!b)continue; const lv={...b,[idea]:true}; const st=known(b); if(!st?.good.length)continue; looked++;
  // the first idea, straight, on the plain board: works there, and not with the new rule
  const pl=st.nearest.plan; const lines=b.flies.map((_,i)=>pl.stops[i].length?drawLine(b,st.geo,pl,b.flies.map(()=>[]),i,b.flies.map(()=>null)):null);
  const naive=fly(b,lines).ok; const hit=idea==='apart'?!!crossing(lv,lines):fly(lv,lines).why==='bump'; if(!hit)continue;
  const m=measure(lv,3,12); if(!m||m.lost>.35)continue;
  let plan=null, best=99; const r=rng(9); for(let k=0;k<60;k++){ const p=play(lv,st,r); if(!p.paths||!fly(lv,p.paths,STRICT).ok||(idea==='apart'&&crossing(lv,p.paths)))continue;
    for(const e of [.35,.2,.1]){ const q=p.paths.map(x=>x?simplify(x,e).slice(1).map(v=>v.map(c=>Math.round(c*100)/100)):[]); const l=lv.flies.map((f,i)=>q[i].length?lineThrough(lv,f.at,q[i]):null); const n=q.flat().length; if(n<best&&fly(lv,l,STRICT).ok&&!(idea==='apart'&&(crossing(lv,l)||!roomy(lv,l)))){plan=q;best=n;} } }
  if(!plan||best>L+K+3)continue; const {plan:_,...rest}=lv; out.push({...rest,plan,info:{n:best,naive,m:+m.mean.toFixed(1),f:+m.first.toFixed(1),l:+m.lost.toFixed(1)}}); }
writeFileSync(`${process.env.OUT}/${idea}-${L}${K}-${seed}.json`,JSON.stringify(out)); console.log(idea,L,K,'looked',looked,'found',out.length);
