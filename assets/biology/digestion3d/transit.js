// 單位 mm，以賁門開口中心為局部原點。取樣沿腔內走向，並非量測的人體流速。
import {Vector3,CatmullRomCurve3,MathUtils} from 'three';
export const origin=new Vector3(11,1199.5,70.8);
export const seconds=10;
const V=(x,y,z)=>new Vector3(x,y,z);
const points=[
 [.8,1255,42],[.5,1240,48.5],[1.2,1230,53.2],[2.9,1220,58],
 [4.4,1213,62],[5.6,1208,65.4],[6.9,1204,68],[8.4,1201.2,69.8],
 [11,1199.5,70.8],[15,1197.6,72],[21,1195.4,74],[30,1192,77],
 [42,1185,81],[55,1170,85]
].map(v=>V(...v).sub(origin));
const route=new CatmullRomCurve3(points);
route.arcLengthDivisions=1300;
const lengths=route.getLengths(),zero=lengths[800],length=route.getLength();
export const at=s=>route.getPointAt(MathUtils.clamp((s+zero)/length,0,1));
export const axis=s=>at(s+0.3).sub(at(s-0.3)).normalize();
export const up=V(0,.49,1).normalize();
// Both cameras use this one clock. The middle of the clip is the ostium.
export function pose(t){
 const time=MathUtils.clamp(t,0,1),u=2*time-1;
 const s=u*(23+3*u*u);
 const p=at(s),forward=axis(s);
 const grow=MathUtils.smoothstep(s,-11,6);
 const size=2.36+1.55*grow+.72*MathUtils.smoothstep(s,5,21);
 const eye=at(s-size*2.35-1.4);
 return {s,p,eye,forward,size,phase:s< -4?0:s<=4?1:2};
}
