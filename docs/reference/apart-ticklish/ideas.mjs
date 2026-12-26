import { measure } from './child.mjs';
import { LEVELS } from '../../../src/levels/index.js';
const { ideasOf } = await import('../../../tools/levels/ideas.js');
const groups={}; const t0=Date.now();
for (const l of LEVELS.filter(l=>l.id>10&&l.id<=200&&l.id%2===0)) { const k=ideasOf(l).join('+')||'plain'; const m=measure(l,l.id,12); if(m){(groups[k]??=[]).push({id:l.id,role:l.role,...m});} }
for (const [k,v] of Object.entries(groups).sort((a,b)=>b[1].length-a[1].length)) { const av=(x)=>(v.reduce((s,q)=>s+q[x],0)/v.length).toFixed(2); console.log(k.padEnd(24),v.length,'mean',av('mean'),'first',av('first'),'lost',av('lost')); }
console.log((Date.now()-t0)/1000,'s');
