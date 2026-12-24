/* node tools/atomics/test_furnace.js */
const assert=require('assert');
const E=require('../../assets/atomics/elements_1224_v1.js');
const N=require('../../assets/atomics/nuclides_1224_v1.js');
const F=require('../../atomics_3_furnace_core_1224_v1.js');
let seed=7; const rng=()=>(seed=(seed*16807)%2147483647)/2147483647;
assert.strictEqual(E.length,119);
const end=(z,n)=>{const c=F.chain(z,n,rng);const l=c[c.length-1].to[0];return E[l.Z][0]+'-'+(l.Z+l.N);};
assert.strictEqual(end(92,146),'Pb-206'); assert.strictEqual(end(92,143),'Pb-207'); assert.strictEqual(end(90,142),'Pb-208');
assert.strictEqual(F.lookup(6,6).kind,'stable'); assert.strictEqual(F.lookup(6,8).kind,'long');
assert.strictEqual(F.lookup(2,0).kind,'none'); assert.strictEqual(F.lookup(4,4).kind,'flash');
assert.strictEqual(F.lookup(0,1).kind,'short'); assert.strictEqual(F.lookup(0,0).kind,'empty');
assert.strictEqual(F.lookup(83,126).kind,'stable');
assert.deepStrictEqual(F.decay(4,4,rng).to,[{Z:2,N:2}]);
/* 全表掃過：每個核種都能判定、衰變後不出現負數、核子數守恆 */
let kinds={}, noMode=0;
for(const k in N){const [z,n]=k.split(',').map(Number);const i=F.lookup(z,n);kinds[i.kind]=(kinds[i.kind]||0)+1;
  if(i.kind!=='stable'&&!i.modes.length)noMode++;
  for(let t=0;t<20&&i.modes.length;t++){const d=F.decay(z,n,rng);
    d.to.forEach(x=>assert(x.Z>=0&&x.N>=0,k+' '+d.mode));
    let A=d.to.reduce((a,x)=>a+x.Z+x.N,0); d.emit.forEach(e=>{if(e.k==='alpha')A+=4*e.count;if(e.k==='n'||e.k==='p')A+=e.count;});
    assert.strictEqual(A,z+n,k+' '+d.mode);}}
console.log('ok',kinds,'no-mode',noMode);
