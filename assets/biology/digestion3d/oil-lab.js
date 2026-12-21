// Two equal volumes under the same orthographic projection. n^3 spheres
// of radius R/n have the same volume and n times the original area.
import * as T from 'three';
export function oilLab(renderer,scene){
 const world=new T.Scene(),eye=new T.OrthographicCamera(-5,5,2.8,-2.8,.1,30);
 eye.position.z=12;world.environment=scene.environment;world.environmentIntensity=.32;
 world.add(new T.HemisphereLight(0xffeed6,0x80423a,1.46));
 const lamp=new T.DirectionalLight(0xffedcc,2.4);lamp.position.set(-4,7,5);world.add(lamp);
 const oil=new T.InstancedMesh(new T.SphereGeometry(1,32,20),new T.MeshPhysicalMaterial({
  color:0xffac30,roughness:.18,clearcoat:1,clearcoatRoughness:.12,emissive:0x421e02}),65);
 const item=new T.Object3D(),size=new T.Vector2();oil.frustumCulled=false;world.add(oil);
 return n=>{
  const {x:w,y:h}=renderer.getSize(size),aspect=w/h;
  const half=Math.max(3.44,5/aspect);
  eye.left=-half*aspect;eye.right=-eye.left;eye.top=half;eye.bottom=-half;eye.updateProjectionMatrix();
  const center=half*aspect/2,count=n**3,cols=Math.ceil(Math.sqrt(count)),rows=Math.ceil(count/cols);
  const radius=1.02,spacing=2.21*radius/n;
  function put(i,x,y,r){
   item.position.set(x,y,0);item.scale.setScalar(r);item.updateMatrix();oil.setMatrixAt(i,item.matrix);
  }
  put(0,-center,0,radius);
  for(let i=0;i<count;i++){
   const row=Math.floor(i/cols),len=Math.min(cols,count-row*cols);
   put(i+1,center+(i%cols-(len-1)/2)*spacing,((rows-1)/2-row)*spacing,radius/n);
  }
  oil.count=count+1;oil.instanceMatrix.needsUpdate=true;renderer.render(world,eye);
 };
}
