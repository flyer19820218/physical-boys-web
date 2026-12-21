import * as T from 'three';

// Identify the connected lower arch and lower teeth in the atlas, so roots
// rotate with the lower jaw even where the crowns interlock.
function lower(mesh){
 const p=mesh.geometry.attributes.position,ix=mesh.geometry.index.array;
 const ids=Int32Array.from({length:p.count},(_,i)=>i);
 function root(i){while(i!==ids[i])i=ids[i];return i}
 for(let j=0;j<ix.length;j+=3){
  const a=root(ix[j]);ids[root(ix[j+1])]=a;ids[root(ix[j+2])]=a;
 }
 const bottom=new Map();
 for(let i=0;i<p.count;i++){
  const k=root(i);bottom.set(k,Math.min(bottom.get(k)??Infinity,p.getY(i)));
 }
 return Array.from(ids,(_,i)=>bottom.get(root(i))<1524);
}
export function movement(meshes,sections){
 const parts=['gum','teeth','tongue','eso','gastric','gall'].map(name=>{
  const p=meshes[name].geometry.attributes.position;
  return {name,p,base:p.array.slice(),lowerJaw:['gum','teeth'].includes(name)?lower(meshes[name]):null};
 });
 const center=new T.Vector3(),esophagus=sections[1];
 const rings=Array.from({length:301},(_,i)=>{
   esophagus.sample(esophagus.length*i/300,center);return center.clone();
 });
 const near=Array.from({length:283},(_,j)=>rings.reduce((a,b)=>Math.abs(a.y-j-1195)<Math.abs(b.y-j-1195)?a:b));
 let prior;
 return (s,sec)=>{
   const {cue,phase:f=0,effect,guided}=s;
   const jaw=guided&&sec.id===1,swallow=sec.id===2&&s.food,stir=sec.id===3&&s.food;
   const opening=jaw?(cue==='locate'?1-.35*f:cue==='chew'?.33+.32*Math.cos(8*Math.PI*f):cue==='swallow'?.17*(1-f):.17):0;
   const bend=opening*.23,cs=Math.cos(bend),sn=Math.sin(bend);
   const u=T.MathUtils.clamp((s.t-sec.start)/sec.duration,0,1);
   if(swallow)esophagus.sample(esophagus.length*u,center);
   const now={jaw,swallow,stir,gall:effect==='bile'||effect==='store'};
   for(const {name,p,base,lowerJaw} of parts){
    const key=name==='gall'?'gall':name==='gastric'?'stir':name==='eso'?'swallow':'jaw';
    if(!now[key]&&!prior?.[key])continue;
    p.array.set(base);
    if(now[key])for(let i=0;i<p.count;i++){
     const x=base[3*i],y=base[3*i+1],z=base[3*i+2];
     if(lowerJaw){
       if(lowerJaw[i])p.setXYZ(i,x,1550+cs*(y-1550)-sn*(z-52),52+sn*(y-1550)+cs*(z-52));
     }else if(name==='tongue'){
       const tip=T.MathUtils.smoothstep(z,80,124);
       p.setXYZ(i,x-4*opening*tip,y+tip*(-14*opening+(cue==='swallow'?3*Math.sin(f*Math.PI):0)),z-3*opening*tip);
     }else if(name==='eso'){
       const q=near[T.MathUtils.clamp(Math.round(y)-1195,0,282)];
       const k=1-.42*Math.exp(-(((y-center.y-21)/9)**2))+.2*Math.exp(-(((y-center.y)/12)**2));
       p.setXYZ(i,q.x+(x-q.x)*k,y,q.z+(z-q.z)*k);
     }else if(name==='gastric'){
       const squeeze=T.MathUtils.smoothstep(x,14,46)*Math.sin(u*19-y*.055);
       p.setXYZ(i,x-2*squeeze,y+1.6*squeeze,z-1.6*squeeze);
     }else{
       const k=1-.13*(effect==='bile'?f:1-f);
       p.setXYZ(i,-30+(x+30)*k,1158+(y-1158)*k,93+(z-93)*k);
     }
    }
    p.needsUpdate=true;
   }
   prior=now;
 };
}
