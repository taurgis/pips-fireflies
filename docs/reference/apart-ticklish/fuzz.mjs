import { createSession } from '../../../src/core/session.js';
import { crossing } from '../../../src/core/apart.js';
import { LEVELS } from '../../../src/levels/index.js';
let seed=+process.argv[2]||1; const r=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296;};
let bad=0, n=0, t=0, most=0, blocked=0, min=9;
const ls=LEVELS.filter(l=>l.flies.length>=2&&!l.flies.some(f=>f.mirrors!==undefined||f.route));
for(let k=0;k<+process.argv[3];k++){
  const level={...ls[Math.floor(r()*ls.length)],apart:true}; const s=createSession(level);
  for(let q=0;q<8;q++){
    const i=Math.floor(r()*level.flies.length); if(level.flies[i].given) continue;
    let p=level.flies[i].at; const g=s.grab(p,.5); if(!g) continue; const st=s.begin(g);
    for(let m=0;m<6;m++){ const to=r()<.5?level.lamps[Math.floor(r()*level.lamps.length)].at:[(r()-.5)*8,(r()-.5)*10];
      const steps=1+Math.floor(r()*30); for(let a=1;a<=steps;a++){ const x=[p[0]+(to[0]-p[0])*a/steps,p[1]+(to[1]-p[1])*a/steps]; const b=performance.now(); const o=st.to(x); const d=performance.now()-b; t+=d; most=Math.max(most,d); n++; if(o.blocked!==null) blocked++; } p=to; }
    st.end();
    const c=crossing(level,s.paths); if(c){bad++; if(bad<4) console.log(level.id,level.light,c, level.lamps.map(l=>Math.hypot(l.at[0]-c.at[0],l.at[1]-c.at[1]).toFixed(2)));}
  }
}
console.log({bad,moves:n,avg:t/n,most,blocked});
