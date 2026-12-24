// The lymph centre lines are taken from the page itself, so tube and particle agree.
import * as T from '../../../assets/vendor/three/three.module.js';
import fs from 'fs';
const src=fs.readFileSync(new URL('../../../assets/biology/digestion3d/return-flow.js',import.meta.url),'utf8');
const cut=n=>{const i=src.indexOf('function '+n+'(');return src.slice(i,src.indexOf('\n}\n',i)+3)};
const make=new Function('T','const V=(...v)=>new T.Vector3(...v),{lerp:mix,smoothstep:step,clamp}=T.MathUtils;'+['path','branch','routes'].map(cut).join('')+'return routes()');
const r=make(T);
fs.writeFileSync('routes.json',JSON.stringify(Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v.points.map((p,i)=>[p.x,p.y,p.z,v.radii[i]])]))));
