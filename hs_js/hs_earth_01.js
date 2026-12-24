function dismissIntro(){document.getElementById('introScreen').classList.add('exiting')}
(()=>{
const $=id=>document.getElementById(id),cv=$('scene'),c=cv.getContext('2d'),{sin,cos,atan2,asin,PI,abs}=Math,D=PI/180,E=23.44*D,Y=365.2422,N=360/Y
let en=false,teach=false,i=2,L=0,yaw=0,pitch=.26,run=false,t=0,last=0,dirty=true
const T=(a,b)=>en?b:a,set=(k,a,b)=>$(k).textContent=T(a,b)
const ra=l=>atan2(cos(E)*sin(l*D),cos(l*D))/D
function diff(l,h){return (ra(l+h)-ra(l)+540)%360-180}
function model(l){
 const d=asin(sin(E)*sin(l*D)),angle=atan2(sin(E)*cos(l*D),cos(E))/D
 let days=1
 for(let j=0;j<6;j++)days=(360+diff(l,N*days))/(360+N)
 return {d,angle,shift:diff(l,N),turn:diff(l,N*days),sec:86400*(days-1)}
}
function buttons(id,names,fn){
 $(id).replaceChildren(...names.map((s,k)=>{let b=document.createElement('button');b.textContent=s;b.onclick=()=>fn(k);return b}))
}
function labels(){
 document.documentElement.lang=en?'en':'zh-Hant'
 document.querySelectorAll('[data-lang]').forEach(b=>{let a=b.dataset.lang===document.documentElement.lang.slice(0,2);b.classList.toggle('active',a);b.setAttribute('aria-pressed',a)})
 set('title','黃道與太陽日','The ecliptic and the solar day')
 document.title=$('title').textContent
 set('sub','資優地科 E01　等速圓軌道 • 黃赤交角 23.44°','E01 • Uniform circular orbit • Obliquity 23.44°')
 set('topic','春秋分的太陽日為什麼比較短？','Why are solar days shorter at the equinoxes?')
 set('student','學生操作','Explore');set('teacher','老師講解','Teach')
 set('who','曉臻老師說','Ms. Hsiao-Chen asks')
 set('ask','地球向東自轉，所以從地面連續看一天，太陽東升西落。這張天球圖以恆星為背景。每天同一時間比一比，太陽相對恆星沿黃道向東移。這會讓下一次正午提早還是延後？','Earth spins eastward, so we see the Sun rise in the east and set in the west. This diagram uses the stars as a reference. At the same time each day, the Sun shifts eastward along the ecliptic relative to the stars. How does this affect the next solar noon?')
 buttons('steps',T(['建立天球','黃道等弧','切線夾角','赤經投影','地球補轉'],['Sphere','Equal arcs','Tangents','Projection','Next noon']),k=>go(k))
 buttons('dates',T(['春分','夏至','秋分','冬至'],['March equinox','June solstice','Sept. equinox','Dec. solstice']),k=>{stop();L=k*90;update()})
 set('back','↶ 倒帶','↶ Rewind');set('next','下一步 →','Next →');set('pole','北極俯視','North pole');set('reset','重設視角','Reset view')
 set('date','春分後天數','Days since March equinox')
 set('why','推導｜等弧長怎麼換成赤經差？','Derivation • From arc length to right ascension')
 set('math','設天球半徑為 1，黃經為 λ，赤緯為 δ，黃赤交角為 ε。太陽的三維座標為 (cos λ, cos ε sin λ, sin ε sin λ)。投影到赤道面，方位角就是赤經 α。由 tan α = cos ε tan λ（象限依座標判定），微分得到 dα/dλ = cos ε / cos²δ。春秋分 δ = 0°，比值約 0.917。夏冬至 |δ| = ε，比值約 1.090。太陽日長度 T 以平均日為單位，令 n = 360° / 365.2422，解 (360° + n)T = 360° + α(λ + nT) − α(λ)，赤經跨過 0° 時連續計算。','On a unit sphere, the Sun has coordinates (cos λ, cos ε sin λ, sin ε sin λ), with ecliptic longitude λ and obliquity ε. Its azimuth in the equatorial plane is right ascension α. Differentiating tan α = cos ε tan λ gives dα/dλ = cos ε / cos²δ, where δ is declination. This gives 0.917 at equinoxes and 1.090 at solstices. For noon-to-noon time T in mean days, solve (360° + n)T = 360° + α(λ + nT) − α(λ) with continuous α and n = 360° / 365.2422.')
 set('question','把地軸傾角設為零，仍維持等速圓軌道，太陽日會怎樣？','With zero obliquity and uniform circular motion, what happens to solar days?')
 buttons('answers',T(['全年等長','二分較短','二至較短'],['Equal all year','Shorter at equinoxes','Shorter at solstices']),k=>$('feedback').textContent=k?T('再想想，黃道和赤道重合時，赤經每天增加多少？','If the circles coincide, how much does right ascension increase each day?'):T('答對了！兩圈重合，每天補轉的角度相同。','Correct! The circles coincide and the extra rotation is constant.'))
 $('feedback').textContent='';update()
}
function update(){
 const m=model(L)
 $('slider').value=L/N;$('readout').textContent=(L/N).toFixed(1)+' d  ·  λ '+L.toFixed(1)+'°'
 set('play',run?'Ⅱ 暫停':t===1?'↻ 重播':'▶ 播放',run?'Ⅱ Pause':t===1?'↻ Replay':'▶ Play')
 ;['student','teacher'].forEach((k,j)=>$(k).classList.toggle('active',+teach===j))
 ;['steps','dates'].forEach((id,j)=>[...$(id).children].forEach((b,k)=>b.classList.toggle('on',j?abs(L%360-k*90)<.01:k===i)))
 $('stats').innerHTML=T(['切線夾角','起算後 24 h 赤經差','太陽日與 24 h 之差'],['Tangent angle','RA change in 24 h','Solar day minus 24 h']).map((s,k)=>'<div>'+s+'<b>'+[abs(m.angle).toFixed(2)+'°',m.shift.toFixed(4)+'°',(m.sec>0?'+':'')+m.sec.toFixed(1)+' s'][k]+'</b></div>').join('')
 const notes=T(['拖曳旋轉天球。金色黃道與藍色天球赤道交於春分點、秋分點。兩個平面的夾角全年固定。','每隔 24 小時比較一次，太陽相對背景恆星沿黃道向東移約 0.9856°。為看清弧長，圖上用連續 30 天示範，每格 5 天。','從春分播放到夏至。太陽沿黃道向北爬升，接近最高點時漸漸走平。赤緯到達極大值時，瞬間南北分量為零。當地東向沿赤緯圈，黃道切線與它的夾角逐漸縮至 0°。','沿時圈把兩端帶到赤道。二分時，黃道斜穿赤道。二至時，太陽沿較小的赤緯圈方向前進，相同弧長跨過更多時圈。','地球相對恆星向東自轉 360° 後，太陽也已相對恆星向東移了一點。地球還要再轉過這段赤經差，太陽才會再次通過當地子午線。此處比較兩次正午的間隔，白晝長度另計。'],['Drag to rotate. The gold ecliptic crosses the blue celestial equator at both equinoxes. The planes keep the same tilt.','Every 24 hours, the Sun shifts about 0.9856° eastward along the ecliptic relative to the stars. The enlarged time interval spans 30 days with five days per tick.','Play from March to June. The Sun gains declination more slowly near its northern limit. The tangent levels out along the local parallel.','Follow the hour circles to the equator. At solstices a smaller parallel lets the same arc cross more hour circles.','After Earth turns 360° relative to the stars, the Sun has shifted slightly east against them. Earth must turn through the extra angle in right ascension for the Sun to cross the local meridian again. This measures noon to noon, independent of daylight duration.'])
 $('cue').textContent=(teach?T(['先找兩個交點。','請比較每格有多長。','先預測夏至的夾角。','請切換春分和夏至。','請估計補轉時間。'],['Find the intersections. ','Compare the ticks. ','Predict the June angle. ','Compare March and June. ','Estimate the extra time. '])[i]:'')+notes[i]
 dirty=true
}
function stop(){run=false;t=0}
function go(k){stop();i=k;update()}
function reset(){yaw=-L*D;pitch=.26;dirty=true}
$('reset').onclick=reset;$('pole').onclick=()=>{pitch=PI/2;yaw=0;dirty=true}
$('student').onclick=()=>{teach=false;go(i)};$('teacher').onclick=()=>{teach=true;L=0;reset();go(0)}
$('slider').oninput=e=>{stop();L=+e.target.value*N;update()}
$('back').onclick=()=>{if(i===2&&t)L=0;go(t?i:Math.max(0,i-1))}
$('next').onclick=()=>go((i+1)%5)
$('topic').onclick=()=>go(i)
$('play').onclick=()=>{if(t===1)t=0;run=!run;if(run&&i===2&&t===0)L=0;update()}
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{en=b.dataset.lang==='en';labels()})
$('introScreen').onkeydown=e=>{if(['Enter',' '].includes(e.key))dismissIntro()}
let drag
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
cv.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.009;pitch=Math.max(-PI/2,Math.min(PI/2,pitch+(e.clientY-drag[1])*.009));drag=[e.clientX,e.clientY];dirty=true}
cv.onlostpointercapture=()=>drag=null
const gold='#ffd176',blue='#6cdfff',mint='#87ebc5',white='#eaf5ff',gray='#abc4d7'
function line(x,y,u,v,color,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill()}
function text(s,x,y,col=white,size=21){c.textAlign='center';c.fillStyle=col;c.font='600 '+size+'px system-ui';c.fillText(s,x,y)}
function glow(x,y,r,a,b){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);dot(x,y,r,g)}
const eq=(a,d=0)=>[cos(a)*cos(d),sin(a)*cos(d),sin(d)],sun=a=>[cos(a),sin(a)*cos(E),sin(a)*sin(E)]
function draw(){
 const small=cv.clientWidth<680,W=small?540:1000,H=small?990:535,r=214,x=270,y=262
 let scale=Math.min(3,Math.max(1,devicePixelRatio*cv.clientWidth/W))
 if(cv.width!==Math.round(W*scale)||cv.height!==Math.round(H*scale)){cv.width=Math.round(W*scale);cv.height=Math.round(H*scale);cv.style.aspectRatio=W+'/'+H}
 c.setTransform(scale,0,0,scale,0,0);c.fillStyle='#071525';c.fillRect(0,0,W,H)
 for(let j=1;j<340;j++)dot((j*7919.13)%W,(j*j*29.31)%H,j%3*.39+.3,'#c5edff58')
 const m=model(L),a=L*D,b=ra(L)*D,h=N*30*D*(run||t?t:1),view=yaw+(i===0?t*2*PI:0)
 function proj([u,v,z]){let f=u*cos(view)-v*sin(view);return [x+r*(u*sin(view)+v*cos(view)),y-r*(z*cos(pitch)-f*sin(pitch)),f*cos(pitch)+z*sin(pitch)]}
 function curve(fn,col,w=1,n=120){let p=proj(fn(0));for(let j=1;j<=n;j++){let q=proj(fn(j/n));c.globalAlpha=q[2]<0?.32:1;line(p[0],p[1],q[0],q[1],col,w);p=q}c.globalAlpha=1}
 glow(x,y,r+45,'#217c94aa','#0a203000');glow(x,y,r,'#102a42','#18425b')
 for(let j=-5;j<=5;j++)curve(f=>eq(f*2*PI,j*15*D),'#38748a',.8)
 for(let j=0;j<24;j++)curve(f=>eq(j*PI/12,(f-.5)*PI),'#38748a',.8,60)
 curve(f=>eq(f*2*PI),blue,3,220);curve(f=>sun(f*2*PI),gold,3,220)
 if(i===2){
 curve(f=>eq(2*PI*f,m.d),mint,2)
 let p=sun(a),v=sun(a+PI/2),u=eq(b+PI/2)
 for(let [dir,col] of [[u,mint],[v,gold]])curve(f=>p.map((z,k)=>z+(f-.5)*.53*dir[k]),col,4,12)
 }
 if(i===1||i===3){
 curve(f=>sun(a+h*f),white,5,60)
 for(let j=0;j<=6;j++){if(j*5*N*D<=h+1e-9){let q=proj(sun(a+5*j*N*D));dot(q[0],q[1],4,white)}}
 if(i===3){
 for(let l of [L,L+h/D])curve(f=>eq(ra(l)*D,f*model(l).d),mint,3,35)
 curve(f=>eq(b+f*diff(L,h/D)*D),mint,6,50)
 }}
 const q=proj(sun(a+((i===1||i===3)?h:0)));glow(q[0],q[1],31,'#ffad32','#ffa32600');dot(q[0],q[1],9,gold);dot(q[0]-2,q[1]-2,5,'#fff6cb')
 text(T('黃道','Ecliptic'),117,31,gold);text(T('天球赤道','Celestial equator'),370,31,blue)
 text(T('拖曳旋轉  ·  太陽赤緯 ','Drag to rotate  ·  δ ')+(asin(sin(E)*sin(a+((i===1||i===3)?h:0)))/D).toFixed(2)+'°',270,513,gray)
 c.save();c.translate(small?270:761,small?522:26)
 line(-213,12,213,12,'#406179',1)
 text(T(['兩平面的交角','沿黃道等速前進','太陽所在點的切平面','赤道面俯視 • 30 日示範','北極俯視 • 追上太陽'],['Plane inclination','Uniform motion','Local tangent plane','Polar projection • 30 days','North pole • next noon'])[i],0,54)
 if(i===0||i===2){
 let v=i===0?E:m.angle*D
 line(-199,239,199,239,i?mint:blue,3)
 line(-192*cos(v),239+192*sin(v),192*cos(v),239-192*sin(v),gold,4)
 c.beginPath();c.arc(0,239,108,Math.min(0,-v),Math.max(0,-v));c.strokeStyle=white;c.lineWidth=3;c.stroke()
 dot(0,239,8,gold);text((abs(v/D)).toFixed(2)+'°',0,132,gold,35)
 text(i?T('綠線沿赤緯圈向東 →','Green • local east →'):T('藍線為赤道面截線','Blue • equatorial plane'),0,360,i?mint:blue)
 text(i?T('金線為黃道切線','Gold • ecliptic tangent'):T('沿兩平面交線觀看','View along the intersection'),0,406,gray)
 }else if(i===1){
 for(let j=0;j<=6;j++){let u=-174+j*58;line(u,214,u,244,white);text(j*5,u,280,gray)}
 line(-174,229,174,229,gray);line(-174,229,-174+348*h/(30*N*D),229,gold,5)
 text((h/D).toFixed(2)+'°',0,158,gold,35);text(T('經過天數','Elapsed days'),0,336);text('360° ÷ 365.2422 ≈ 0.9856° / d',0,409,blue)
 }else if(i===3){
 const u=diff(L,h/D)*D
 for(let j=0;j<180;j++){
 let f=j*PI/90,g=f+PI/90
 line(136*cos(f),226-136*sin(f),136*cos(g),226-136*sin(g),blue)
 line(136*cos(f),226-136*sin(f)*cos(E),136*cos(g),226-136*sin(g)*cos(E),gold)
 }
 for(let j of [b,b+u])line(0,226,148*cos(j),226-148*sin(j),mint,2)
 for(let j=0;j<=30;j++)dot(136*cos(b+u*j/30),226-136*sin(b+u*j/30),3,mint)
 dot(136*cos(a+h),226-136*sin(a+h)*cos(E),7,gold)
 text('Δλ '+(h/D).toFixed(2)+'°   →   Δα '+(u/D).toFixed(2)+'°',0,403,mint,23)
 }else{
 let phase=Math.min(t/.64,1),extra=Math.max(0,(t-.64)/.36),sweep=phase*360+extra*m.turn
 let target=diff(L,N*sweep/(360+N)),v=sweep*D
 glow(0,209,102,'#287690','#0c3857')
 for(let j=0;j<12;j++)line(0,209,102*cos(v+j*PI/6),209-102*sin(v+j*PI/6),'#5299ae',1)
 line(0,209,165*cos(target*D),209-165*sin(target*D),gold,3);line(0,209,126*cos(v),209-126*sin(v),mint,4)
 dot(165*cos(target*D),209-165*sin(target*D),10,gold)
 text(T('子午線 ','Meridian ')+sweep.toFixed(3)+'°',0,92,mint)
 text(T('最後補轉 • 慢動作放大','Final turn • magnified'),0,347,gray)
 line(-145,384,145,384,gray);dot(-145+290*target/m.turn,384,9,gold);dot(-145+290*extra,384,5,mint)
 text('360° + '+m.turn.toFixed(4)+'°',0,429,white,25)
 }
 c.restore()
}
function tick(now){
 let dt=Math.min(80,now-last);last=now
 if(run){t=Math.min(1,t+dt/(i===2?10500:8000));if(i===2)L=90*t;if(t===1)run=false;update()}
 if(dirty){draw();dirty=false}
 requestAnimationFrame(tick)
}
window.onresize=()=>dirty=true;labels();requestAnimationFrame(tick)
})()
