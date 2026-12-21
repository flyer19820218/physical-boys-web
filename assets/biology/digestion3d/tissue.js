// The common mesh has a cut surface for the exterior view. No cap at the junction.
// Colour, mucosal relief and the contrast bolus are visual aids, not clinical textures.
import * as T from 'three';
const noise=`
float hash(vec3 p){
 p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
}
float tissueNoise(vec3 p){
 vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 vec2 b=vec2(0.,1.);
 return mix(mix(mix(hash(i),hash(i+b.yxx),f.x),mix(hash(i+b.xyx),hash(i+b.yyx),f.x),f.y),
 mix(mix(hash(i+b.xxy),hash(i+b.yxy),f.x),mix(hash(i+b.xyy),hash(i+1.),f.x),f.y),f.z);
}
vec3 perturb(vec3 p,vec3 n,float h) {
 vec3 dx=dFdx(p),dy=dFdy(p);
 vec3 a=cross(dy,n),b=cross(n,dx);
 float det=dot(dx,a);
 vec3 g=sign(det)*(dFdx(h)*a+dFdy(h)*b);
 return normalize(max(1.e-9,abs(det))*n-g);
}
`;
const vert=`
varying vec3 vP,vN;
void main(){
 vP=position;
 vN=normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
export function tissue(){
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{inside:{value:0},bolus:{value:new T.Vector3()},radius:{value:2},slice:{value:1}},
 vertexShader:vert,fragmentShader:`
 varying vec3 vP,vN;
 uniform vec3 bolus;
 uniform float inside,radius,slice;
 ${noise}
 void main(){
  vec3 p=vP;
  vec3 view=normalize(cameraPosition-p);
  float d=length(cameraPosition-p);
  float depth=dot(p,normalize(vec3(0.,.49,1.)));
  vec2 plane=vec2(p.x,dot(p,normalize(vec3(0.,1.,-.49))));
  float win=length((plane-vec2(6.,-1.))/vec2(37.,26.));
  float cut=depth-(1.4+max(0.,win-.68)*max(0.,win-.68)*90.);
  float section=mix(cut,depth+1.85,smoothstep(2.,12.,plane.y)*(1.-smoothstep(-2.,6.,plane.x)));
  bool inner=!gl_FrontFacing;
  vec3 n=normalize(vN)*(inner?-1.:1.);
  float a=tissueNoise(p*.084), b=tissueNoise(p*.34), c=tissueNoise(p*1.5);
  float micro=tissueNoise(p*4.8);
  float stomach=smoothstep(-4.,8.,dot(p,vec3(.89,-.4,.21)));
  // Longitudinal wet folds blend into larger irregular rugae in the stomach.
  float xc=-10.6+10.1*exp(-max(0.,p.y)*.105);
  vec2 uv=vec2((p.x-xc)*.66,depth+1.);
  vec2 radial=normalize(uv+vec2(.00001));
  float wt=sin(atan(radial.y,radial.x)*10.+1.6*a+.35*b+.13*p.y);
  float atG=dot(p,vec3(.34,.83,.29))*.86+6.*a+1.8*b;
  float foldG=sin(atG+.58*sin(.55*p.z+.6*p.x+4.*a));
  float groove=mix(wt,foldG,stomach);
  float folds=pow(clamp(.5+.5*groove,0.,1.),2.);
  float relief=(inner?(.085+.32*stomach)*folds+.098*b:.04*b)+.014*c+.005*micro;
  n=perturb(p,n,relief);
  vec3 l=normalize(vec3(-.52,.83,.68));
  vec3 base=mix(vec3(.68,.27,.23),vec3(.99,.62,.49),a*.72+b*.28);
  float filament=1.-smoothstep(.002,.032,abs(tissueNoise(.22*p+vec3(.8*b))-.47));
  base-=filament*vec3(.03,.08,.05)*(.2+.8*a);
  base+=.046*(c-.5)+.025*(micro-.5);
  float facing=clamp(dot(view,n),0.,1.);
  float rim=pow(1.-facing,3.);
  vec3 color;
  if(inner){
    // Simulate exposure adaptation as the camera enters the more spacious stomach.
    float room=smoothstep(-12.,6.,cameraPosition.x);
    float fill=.14+.21*room;
    float atten=inside>.5 ? fill+(1.-fill)/(1.+mix(.0026,.00074,room)*d*d) : .84;
    float illumination=(inside>.5?.45+.70*facing:.62+.39*dot(l,n)+.20*facing);
    base=mix(base,vec3(.94,.32,.275),.37)*(.85+.21*folds);
    if(inside>.5)base*=.9+.14*folds+.07*b;
    float glow=pow(max(0.,dot(n,normalize(view+.29*l))),24.);
    float gloss=pow(max(0.,dot(n,normalize(view+.6*l))),88.);
    color=vec3(.13,.024,.034)+atten*(base*illumination+vec3(1.,.82,.75)*(.24*glow+.46*gloss+.075*rim));
    if(inside<.5)color*=.8+.2*smoothstep(-32.,1.,depth);
  }else{
    float diff=.56+.43*dot(l,n)+.17*facing;
    float spec=pow(max(0.,dot(n,normalize(view+l))),39.);
    color=base*diff+vec3(.21,.16,.13)*spec+vec3(.24,.13,.09)*rim;
  }
  color*=1.-.42*(1.-smoothstep(radius*.8,radius*2.1,distance(p,bolus)));
  if(inside<.5 && slice>.5){
   if(section>0.)discard;
   color=mix(color,vec3(1.,.76,.59),.84*smoothstep(-.86,-.1,section));
  }
  gl_FragColor=vec4(color,1.);
 }`});
}
export function testBolus(){
 const geo=new T.IcosahedronGeometry(1,16),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const r=.934+.029*Math.sin(7*x+2*y)*Math.cos(8*y-4*z)+.018*Math.sin(13*z+9*y)+.012*Math.sin(21*x-9*y);
  p.setXYZ(i,r*x*.96,r*y*.89,r*z);
 }
 geo.computeVertexNormals();
 const mat=new T.ShaderMaterial({vertexShader:`
 varying vec3 vN,vP,wp;
 void main(){vP=position;wp=(modelMatrix*vec4(position,1.)).xyz;vN=mat3(modelMatrix)*normal;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:`
 varying vec3 vN,vP,wp;
 ${noise}
 void main(){
  vec3 v=normalize(cameraPosition-wp),l=normalize(vec3(-.54,.76,.68)+.45*v);
  float a=tissueNoise(vP*5.),b=tissueNoise(vP*15.);
  vec3 n=perturb(vP,normalize(vN),.008*b+.012*a);
  float f=clamp(dot(n,v),0.,1.);
  vec3 base=mix(vec3(.95,.47,.068),vec3(1.,.92,.48),.62*a+.38*b);
  vec3 color=base*(.68+.34*dot(n,l)+.21*f)+vec3(.16,.09,.035)*pow(1.-f,2.);
  color+=vec3(.26,.20,.12)*pow(max(dot(n,normalize(l+v)),0.),22.);
  gl_FragColor=vec4(color,1.);
 }`});
 return new T.Mesh(geo,mat);
}
