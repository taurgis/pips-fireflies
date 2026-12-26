// Random boards, same boards for every rule: plain, apart, ticklish.
import { measure, rng, known, drawLine } from './child.mjs';
const { board } = await import('../../../tools/levels/boards.js');
const { fly } = await import('../../../src/core/flight.js');
const { crossing } = await import('../../../src/core/apart.js');
const N=+process.argv[2]||40;
for (const [lights,lamps] of [[2,2],[3,2],[3,3],[4,3]]) {
  const R=rng(lights*100+lamps); const boards=[]; let g=0; while(boards.length<N&&g++<5000){ const b=board({id:161,role:'use',ideas:[],lights,lamps,symmetric:0.3},R); if(!b) continue; const st=known(b); if(st?.good.length) boards.push(b);} 
  const row={}; let hitX=0,hitB=0;
  for(const b of boards){ const st=known(b); const plan=st.nearest.plan; const lines=b.flies.map((_,i)=>plan.stops[i].length?drawLine(b,st.geo,plan,b.flies.map(()=>[]),i,b.flies.map(()=>null)):null); if(crossing(b,lines))hitX++; if(fly({...b,ticklish:true},lines).bumps.length)hitB++; }
  for(const [n,x] of [['plain',{}],['apart',{apart:true}],['ticklish',{ticklish:true}],['both',{apart:true,ticklish:true}]]) { const r=boards.map((b,k)=>measure({...b,...x},k+1,12)).filter(Boolean); const av=k=>(r.reduce((s,q)=>s+q[k],0)/r.length).toFixed(2); row[n]=`mean ${av('mean')} first ${av('first')} lost ${av('lost')} never ${r.filter(q=>q.lost===1).length} stuck ${av('stuck')}`; }
  console.log(`${lights}/${lamps} boards ${boards.length}: first idea crosses ${hitX}, bumps ${hitB}`); for(const k in row) console.log('   ',k.padEnd(9),row[k]);
}
