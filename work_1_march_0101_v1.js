/* ==================================================================
   work_1_march_0101_v1.js ｜ 本課所有「人物」畫法集中在這裡（window.W1.March）：一個動作一支函式，之後換原畫只改這個檔
   ------------------------------------------------------------------
   原畫（老師認可的 March）
     push   推木箱、推牆：沿用 mechanics_3 推衣櫃的畫法（assets/newton_2_march_1231/march0.webp＋palms.jpg＋關節腿）
     stand  放手後站著看：assets/characters/march/full_right_web_1216_v1.png
   還沒有原畫，暫用程式手繪（window.N2M）
     pull 拉繩、carryStand／carryWalk／carryStairs 提書包、rampPush 斜面往上推、hoist 用繩子拉上平台、climb 爬樓梯（March／April）
   全部是純函式：姿勢只由傳入的距離、時間決定；手固定在物體的座標上，踩地的腳固定在地板座標上。
   ================================================================== */
(function (W1) {
  'use strict';
  const { ss, lerp, cl } = W1, clamp = cl, smooth = ss, March = W1.March = {};
  const load = (src) => { const im = new Image(); im.onload = () => { if (typeof root.redrawAll === 'function') root.redrawAll(); }; im.src = src; return im; }, root = window;
  const DIR = 'assets/newton_2_march_1231/', palms = load(DIR + 'palms.jpg'), march = load(DIR + 'march0.webp'), side = load('assets/characters/march/full_right_web_1216_v1.png');
  const ok = im => im.complete && im.naturalWidth > 0;

  /* ── 推：原畫、手掌、袖口、關節腿（與 mechanics_3_march_0101_v1.js 相同，未改造型與步態） ── */
const farElbow=[184,89,183,106],nearElbow=[178,110,173,126];
function paint(c,d,col,stroke=null,w=.5){const path=new Path2D(d);c.fillStyle=col;c.fill(path);if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(path)}}
function forearm(c,j,far,pose){
 let [a,b,l,k]=j;a-=6+shift;l-=6+shift;
 const tension=clamp((b-(far?89:110))/38);
 b-=1.2*tension;k+=3.6*tension;l+=3.1*tension;
 if(far&&a+shift>197){a-=9;l-=3;b+=4;k+=7;}

 const h=far?215:226,v=far?82:122.5;
 const cs=Math.cos(pose.rot),sn=Math.sin(pose.rot);
 const endpoint=(x,y)=>[h+pose.x+(x-h)*cs-(y-v)*sn,v+pose.y+(x-h)*sn+(y-v)*cs];
 const [endX,endT]=endpoint(far?215.2:226.55,far?79.25:117.6);
 const relax=smooth(pose.rot/1.4);
 const [endL,endB]=endpoint((far?215.2:226.55)+relax*6.7,(far?88.8:127.8)-relax*(far?2.2:1.1));
 const f=(n,m,r)=>n+(m-n)*r;
 const p=(x,y,z,w,u,off=0)=>f(x,z,u)+' '+(f(y,w,u)+off);
 const up=(u,off)=>p(a,b,endX,endT,u,off),bt=(u,off)=>p(l,k,endL,endB,u,off);
 const outline='M'+a+' '+b+' C'+up(.28,0)+' '+(endX-7)+' '+(endT+(far?2:0)-pose.rot*6)+' '+up(1,0)+' L'+bt(1,0)+' C'+(endL-8)+' '+(endB+(far?3:0)-pose.rot*6)+' '+bt(.32,3.7+tension*6)+' '+bt(0,0)+'Z';
 const tone=c.createLinearGradient(a,b,endX,endT);
 tone.addColorStop(0,'#e89960');tone.addColorStop(.29,'#fcc088');tone.addColorStop(1,'#fdbb7e');
 paint(c,outline,tone,'#391e19',.78);
 c.save();c.clip(new Path2D(outline));paint(c,'M'+bt(0,-.2)+' Q'+bt(.24,3.1+tension*4)+' '+bt(.7,.26)+' L'+bt(1,-.3)+' L'+bt(1,far?-4.5:-2.45)+' Q'+bt(.40,-1.5)+' '+bt(.15,-5.6)+' L'+bt(0,-8)+'Z','#d0804c');
 paint(c,'M'+bt(0,-8.5)+' Q'+bt(.1,-4)+' '+bt(.32,-5.7)+' Q'+bt(.12,-6)+' '+bt(0,-12)+'Z','#da8c60');
 paint(c,'M'+up(.16,1)+' L'+up(.74,1.05)+' L'+up(.32,1.9)+' Z','#ffd49e');c.restore()
}
function hands(c,im,far,pose){
 const [x,y,ox,oy,sc]=far?[215,82,989,236,.306]:[226,122.5,1020,364,.306];
 const mix=smooth(pose.rot/1.4);
 const clip=far?'M987 230L988 228Q991 218 991 187L994 175L994 160L1006 131L1010 126Q1014 117 1019 121Q1025 124 1021 144L1018 160L1019 182Q1025 171 1031 180Q1035 184 1025 203L1023 226Q1022 247 1008 251L'+(987+21*mix)+' '+(259-8*mix)+'Z':'M1020 349L1020 348L1026 302L1029 285L1041 249L1048 245Q1053 234 1058 242Q1067 245 1060 263L1059 273Q1069 266 1069 277L1061 313L1061 349Q1060 374 1045 379L'+(1020+24*mix)+' '+(381-2*mix)+'Z';
 c.save();c.translate(x+pose.x,y+pose.y);c.rotate(pose.rot);c.scale(sc,sc);c.translate(-ox,-oy);
 let path=new Path2D(clip);
 c.save();c.globalAlpha=pose.occlusion;c.shadowColor='rgba(49,18,9,.45)';c.shadowBlur=6;c.shadowOffsetX=5;c.shadowOffsetY=8;c.fillStyle='#9b5937';c.fill(path);c.restore();
 c.clip(path);c.drawImage(im,952,104,144,302);c.restore()
}
const shift=7;
function cuff(c,points,far){
 let [x,y,u,v]=points;
 x-=shift;u-=shift;
 if(far){x+=.4;u+=.2;v-=1;}
 else {x+=.3;u+=.65;v+=1.6;}
 const ix=x+2.4,iy=y-.8;
 const ux=u+2.4,uy=v+1;
 const g=c.createLinearGradient(x-4,iy,u,uy);
 g.addColorStop(0,'#73626b');g.addColorStop(.12,'#374263');g.addColorStop(.61,'#27304b');g.addColorStop(1,'#101727');
 const path='M'+(x-6.7)+' '+(y-1)+' Q'+(x-2)+' '+(y-2.6)+' '+ix+' '+iy+' C'+(ix+1.3)+' '+(iy+1.8)+' '+(ux+1.9)+' '+(uy-2.8)+' '+ux+' '+uy+' Q'+(u+.5)+' '+(v+3)+' '+(u-6.4)+' '+(v+2.3)+' Q'+(x-3.1)+' '+(y+3.2)+' '+(x-6.7)+' '+(y-1)+'Z';
 c.save();c.lineJoin='round';paint(c,path,g,'#14192a',.76);c.clip(new Path2D(path));
 paint(c,'M'+(x-4)+' '+(y-1.4)+' C'+(x-2)+' '+(y+3.5)+' '+(u+.8)+' '+(v-8)+' '+(u-8)+' '+(v+1)+' L'+(u-7)+' '+(v+4)+' L'+(x-8)+' '+(y+6)+'Z','#212840');
 paint(c,'M'+(x-3.8)+' '+(y-1)+' L'+(x+.7)+' '+(y-.6)+' L'+(x+.8)+' '+(y+3.6)+' Q'+(x-1.9)+' '+(y+.3)+' '+(x-3.8)+' '+(y-1),'#48506a');c.restore()
}
// Distance in the original drawing. After leaving the stance, alternate
// every 80 units. A planted shoe stays at the same point on the floor.
function gait(d,front,short){
 // In the short static-friction demonstration the lead foot stays planted.
 if(short&&front)return {x:156-d,y:276,angle:0};
 const initial=front?80:0;
 const step=Math.max(0,Math.floor((d-initial+23)/160));
 const start=initial+160*step;
 const from=step?start+68:front?156:4, to=short?96:start+228;
 const q=clamp((d-start)/(short?54:77));
 const angle=.55*smooth((d-start+23)/23)*(1-smooth(q/.78))-.12*Math.sin(Math.PI*q);
 const pivot=angle>=0?33:-14;
 const roll=pivot*(1-Math.cos(angle))+17*Math.sin(angle);
 const lift=16*Math.sin(Math.PI*q)**1.5+pivot*Math.sin(angle)-17*(1-Math.cos(angle));
 return {x:from+(to-from)*smooth(q)+roll-d,y:(front?276:281)-lift,angle};
}
function drawLeg(c,hip,foot,far){
 const ink='#111b28',lit=far?'#566786':'#7283a0',navy=far?'#30415b':'#3f526e',dark=far?'#1c283b':'#23354a';
 const hx=hip[0],hy=hip[1],dx=foot.x-hx,dy=foot.y-hy,dist=Math.max(Math.hypot(dx,dy),.1);
 const k=Math.sqrt(Math.max(1,57.2*57.2-dist*dist/4));
 const knee=[hx+dx/2+k*dy/dist,hy+dy/2-k*dx/dist];
 const ankle=[foot.x,foot.y];
 const segment=(a,b,fn)=>{
  c.save();c.translate(...a);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0])-Math.PI/2);
  c.scale(1,Math.hypot(b[0]-a[0],b[1]-a[1])/64);fn();c.restore()
 };
 const P=(d,fill,col=null,w=1)=>paint(c,d,fill,col,w);
 c.save();c.lineJoin='round';c.lineCap='round';
 c.save();c.translate(...ankle);c.rotate(foot.angle);
 P('M-11 -7 L8 -7 Q11 1 24 5 Q33 6 34 11 L33 17 Q8 19 -14 17 L-14 6Z','#26282a','#0d141e',1.5);
 P('M-12 4 Q3 9 12 6 L23 10 L33 11 L32 14 L-13 13Z','#171a1e');
 P('M-14 12 Q13 15 34 12 L34 16 Q21 19 -14 17Z','#39383b','#15191e',1);
 P('M-9 -3 L-13 10 L-9 11 L-7 0 L9 6 L14 5 L8 -4Z','#484346');
 P('M6 2L12 0L13 1L7 3ZM11 5L17 3L18 4L12 6ZM16 7L21 5L22 6L18 8Z','#827162');
 c.restore();
 segment(hip,knee,()=>{
   P('M-18 -3 Q-21 15 -17 32 L-12 64 Q-7 78 6 75 Q16 71 15 62 Q16 47 18 20 Q19 -8 13 -10 Q6 -15 -18 -3Z',navy,ink,1.4);
   P('M-18 3Q-18 19 -13 35L-8 52L-4 53L-10 20L-10 0Z',dark);
   P('M14 -1Q19 12 14 32 L12 55 L8 58 L10 13Z',lit);
   P('M-14 11 Q3 13 11 20L7 22L-9 19Z',dark);
   P('M12 11Q13 16 8 40L9 17Z','#91929c');
   P('M-9 11Q-5 10 6 20L-1 18L-12 14ZM-11 54L6 49L-2 53Z',dark);
   P('M-11 58L7 53L3 57L10 56L-6 62Z',dark);
 });
 segment(knee,ankle,()=>{
   P('M-12 0L-9 54L-12 59L-10 65L10 65L12 60L10 55Q14 20 13 6Q13 -4 10 -7L1 -10L-10 -7Z',navy);
   P('M-12 -1 Q-12 18 -10 46L-9 54L-12 59L-10 65L10 65L12 60L10 55Q14 19 13 6Q14 1 11 -6L11 3L10 13L7 50L4 57L-5 59L-7 48Z',dark,ink,.64);
   P('M9 3Q9 35 6 47L4 52L3 30L5 9Z',lit);
   P('M-10 3Q6 1 10 -4L5 2L-6 7L-3 3L-11 4ZM-8 47L7 53L-5 53L2 58L-9 55Z',dark);
   P('M-10 60Q-1 62 10 59L9 63L-9 64Z',navy);
   P('M-10 16Q-6 17 0 14L-5 19L-10 20ZM-7 49L2 47L-3 49L6 52Z',dark);
   P('M-7 58L2 59L5 57L-3 57Z',lit);
 });
 c.restore()
}
function pushing(c,d,u,strain,short){
 const front=gait(d,true,short),near=gait(d,false,short),rhythm=d*Math.PI/80;
 const pulse=Math.sin(rhythm),bob=-4.8*pulse*pulse+1.35*Math.sin(rhythm*2);
 const breath=(.85*Math.sin(u*6.6)+.6*Math.sin(u*9.3))*strain;
 const dx=-6+10*strain+1.6*pulse+breath;
 const dy=bob+10*strain+.65*breath-13*smooth(d/52);
 c.save();
 c.imageSmoothingQuality='high';
 for(const f of [front,near]){
 c.save();c.fillStyle='rgba(27,16,15,'+(.18+.31*clamp((f.y-250)/27))+')';
 c.beginPath();c.ellipse(f.x+10-shift, f===near?298:293,27,2.35,0,0,2*Math.PI);c.fill();c.restore()
 }
 c.save();c.translate(-shift,0);
 const h=[99+dx,185+dy];
 drawLeg(c,[h[0]+9,h[1]],front,true);
 paint(c,'M'+(h[0]-18)+' '+(h[1]-11)+'h42l6 15l-13 12l-24 -1Z','#324660','#172335',1);
 drawLeg(c,[h[0]-4,h[1]],near,false);
 c.restore();
 c.save();c.translate(dx,dy);
 const A=farElbow,B=nearElbow,pose={x:-dx,y:-dy,rot:0,occlusion:1};
 forearm(c,A,true,pose);hands(c,palms,true,pose);
 forearm(c,B,false,pose);hands(c,palms,false,pose);
 c.save();c.translate(-shift,0);
 c.clip(new Path2D('M0 0H245V161H143L140 176L125 178L110 198Q80 171 65 176L41 162H0Z'));
 c.drawImage(march,0,0,312,312);c.restore();
 cuff(c,A,true);cuff(c,B,false);
 c.restore();c.restore();
}

  /* o = { face 物體左緣 x, gy 地面, s 比例, d 走過的 px, t 秒, strain 用力 0..1 }；物體高度要 ≥ 252 × s，手才會落在物體上 */
  March.push = function (c, o) {
    if (!ok(palms) || !ok(march)) return;
    c.save(); c.translate(o.face - 224 * o.s, o.gy - 298 * o.s); c.scale(o.s, o.s);
    pushing(c, o.d / o.s, o.t, o.strain * (1 - 0.46 * smooth(o.d / o.s / 52)), false); c.restore();
  };
  /* 站著（面向右）：x＝身體中心、h＝身高 px */
  March.stand = function (c, x, gy, h) {
    if (!ok(side)) return; const w = h * side.naturalWidth / side.naturalHeight;
    c.save(); c.fillStyle = 'rgba(5,16,12,0.42)'; c.beginPath(); c.ellipse(x + 2, gy + 1, w * 0.62, 5, 0, 0, W1.TAU); c.fill(); c.imageSmoothingQuality = 'high'; c.drawImage(side, x - w / 2, gy - h, w, h); c.restore();
  };

  /* 面向左、往後退著拉繩：H1／H2＝兩手握繩的位置（畫布座標） */
  March.pull = function (c, o, mid) {
    const { GY, SC, D, base, q, H1, H2, perp } = o, g = N2M.gait(-D, { S: 104, beta: 0.66, reach: 40, lift: 7, strike: 0.2, push: 0.3 });
    const ph = D / 104 * W1.TAU, loc = (h, far) => { const f = W1.fist((base - h[0]) / SC, (h[1] - GY) / SC, -0.04 - 0.25 * q, far); return f; };
    const p = { x: base, y: GY, sc: SC, flip: true, hip: [-D + 2, -107 - 5 * q + 1.6 * Math.cos(2 * ph)], lean: lerp(-0.24, -0.04, q), curve: 0.16, head: 0.04, footN: g.n, footF: g.f,
      shN: [0, 3], shF: [0, 5], handF: loc(H1, true), handN: loc(H2, false), face: 'effort', gaze: [0.5, 0.25], blink: N2M.blink(o.p * 3), sweat: perp ? 0 : 0.5 * o.p };
    W1.draw(c, p, mid);
  };

  /* 提著書包站著／走著的人；回傳提把在畫布上的位置 */
  function carrier(c, p, bk) {
    const h = W1.carry(p, 0), P = [(p.x || 0) + h[0] * p.sc, p.y + h[1] * p.sc];
    W1.draw(c, p, cc => W1.bag(cc, P[0], P[1] - 2, bk)); return P;
  }
  function stander(x, y, sc, wide) {
    const p = N2M.stand(0); p.x = x; p.y = y; p.sc = sc; p.gaze = [0.4, 0]; p.face = 'smile';
    p.footN = { x: -16 * wide, a: 0, lift: 0 }; p.footF = { x: 18 * wide, a: 0, lift: 0 }; p.hip = [0, -115]; p.handF = N2M.loose(14, -103, 1.35, true); return p;
  }
  March.carryStand = (c, x, y, sc, wide, bk) => carrier(c, stander(x, y, sc, wide), bk);

  /* 提書包往前走：書包高度固定；回傳提把的畫布座標 */
  March.carryWalk = function (c, o) {
    const { X, GY, SC, D } = o, p = W1.walk(0, D, { S: 128 }); p.x = X; p.y = GY; p.sc = SC;
    const far = o.m >= 100; p.face = far ? 'effort' : 'smile'; p.sweat = 0.8 * cl((o.m - 50) / 60);
    p.hip[1] = -113 + 1.6 * Math.cos(2 * D / 128 * W1.TAU);
    const h = p.hip[1]; p.hip[1] = -113; const hand = W1.carry(p, 0), P = [X + hand[0] * SC, GY + hand[1] * SC]; p.hip[1] = h;   /* 書包高度固定，沒有上下位移 */
    W1.draw(c, p, cc => W1.bag(cc, P[0], P[1] - 2, 0.92));
    return P;
  };

  /* 提書包上樓：每上一階，身體與書包升高一次；回傳提把的畫布座標 */
  March.carryStairs = function (c, o) {
    const { X, GY, SC, x1, RL, HL, d, N } = o;
    const r1 = (x1 - X) / SC, level = x => Math.max(0, Math.min(N, Math.floor((x - r1) / RL) + 1)) * HL;
    const P = [-14, 12]; for (let k = 0; k < N; k++) P.push(k * RL + 66, (k + 1) * RL - 12); P.push(N * RL + 14);
    const f = W1.feet(d, P, level, { front: 34, back: 48 });
    let up = 0; for (let k = 1; k <= N; k++) up += ss((d - k * RL + 58) / 58);   /* 身體與書包：每上一階升高一次，升完的那一刻焦耳計跳一格 */
    const p = { x: X, y: GY, sc: SC, shadow: false, hip: [d, -106 - up * HL], lean: 0.1, curve: 0.07, head: -0.02, footN: f[0], footF: f[1], gaze: [0.4, -0.1], face: o.done ? 'smile' : 'calm', blink: N2M.blink(d / 200) };
    const sw = Math.cos(Math.PI * d / 80); p.handF = N2M.loose(d + 8 + 16 * sw, p.hip[1] + 6, 1.36 - 0.3 * sw, true);
    const hand = W1.carry(p, 0), B = [X + hand[0] * SC, GY + hand[1] * SC];
    W1.draw(c, p, cc => W1.bag(cc, B[0], B[1] - 1, 0.6));
    return B;
  };

  /* 站在平台上，兩手輪流把繩子往上拉（面向左）：near／far＝兩手位置 */
  March.hoist = function (c, o, mid) {
    const { px0, TOP, SC, near, far, u, out, on } = o;
    const loc = (h, z, f) => W1.fist((px0 - h[0]) / SC - (on ? out(z) : 0), (h[1] - TOP) / SC, 0.1, f);
    const k = Math.sin(Math.PI * u) * (on ? 1 : 0), p = { x: px0, y: TOP, sc: SC, flip: true, hip: [-6 - 2 * k, -104], lean: 0.52 - 0.04 * k, curve: 0.14, head: 0.1, footN: { x: -26, a: 0, lift: 0 }, footF: { x: 14, a: 0, lift: 0 }, shN: [0, 6], shF: [0, 8], handN: loc(near, 0, false), handF: loc(far, 1, true), face: 'effort', gaze: [0.4, 0.6], sweat: 0.9 };
    W1.draw(c, p, mid);
  };

  /* 斜面上推貨物：th 斜角、a 貨物目前傾角、S 已走的斜面長、rear 貨物後緣底角、at(q) 斜面上 q 處的畫布座標 */
  March.rampPush = function (c, o) {
    const { GY, SC, th, a, S, rear, at } = o;
    /* March 在貨物後面，踩著斜面往上推；掌心貼著貨物後緣，人站的位置由手臂長度反推，腳著地時不滑 */
    const flat = 1 - a / th, k1 = ss(S / SC / 150), steep = th > 0.7, lean = lerp(lerp(steep ? 1 : 0.75, steep ? 0.8 : 0.36, k1), 0.42, flat), tall = lerp(steep ? 80 : 88, 97, k1);
    const n = h => [rear[0] / SC - Math.sin(a) * h - 0.5, (rear[1] - GY) / SC - Math.cos(a) * h], hs = lerp(lerp(steep ? 88 : 84, steep ? 58 : 74, k1), 70, flat), hn = n(hs - 8), hf = n(hs + 8), hm = n(hs);
    const hipAt = u => { const A = at((u - 26) * SC), B = at((u + 26) * SC), M = at(u * SC); return [M[0] / SC, ((A[1] + B[1]) / 2 - GY) / SC - tall]; };
    const far = u => { const h = hipAt(u), x = h[0] + 66 * Math.sin(lean) - hm[0], y = h[1] - 66 * Math.cos(lean) - hm[1]; return x < 0 && Math.hypot(x, y) > 60 && (-x * Math.cos(a) + y * Math.sin(a) > 34 || k1 < 1 && hs - x * Math.sin(a) - y * Math.cos(a) > 122); };
    let u = S / SC - 280; while (u < S / SC - 40 && far(u + 0.5)) u += 0.5;   /* 從遠處走近，直到手剛好搆得到 */
    const gt = N2M.gait(u, { S: 96, beta: 0.64, reach: 28, phase: 0.1, lift: 8, push: 0.3, strike: 0.08 });
    const foot = f => { const q = f.x * SC, ph = th * ss((q + 8) / 16), P = at(q), A = f.a || 0, pv = A > 0 ? 13 : -9.5, ax = pv - pv * Math.cos(A) + 12 * Math.sin(A), ay = -pv * Math.sin(A) - 12 * Math.cos(A) - f.lift, cs = Math.cos(ph), sn = Math.sin(ph);
      return { at: [P[0] / SC + ax * cs + ay * sn, (P[1] - GY) / SC - ax * sn + ay * cs], a: A - ph }; };
    const hip = hipAt(u); hip[1] += 1.5 * Math.cos(u / 48 * W1.TAU);
    W1.draw(c, { x: 0, y: GY, sc: SC, hip, lean, curve: 0.12, head: 0.02, footN: foot(gt.n), footF: foot(gt.f), shN: [0, 4], shF: [0, 2], handN: N2M.palm(hn[0], hn[1], -a, false, false), handF: N2M.palm(hf[0], hf[1], -a, false, true), face: 'effort', gaze: [0.4, -0.2], sweat: o.sweat });
  };

  /* 爬樓梯：腳一階一階踩在踏面上；t 越小跑得越用力 */
  March.climb = function (c, o) {
    const { X, GY, SC, RUN, RISE, N, prog, t, april } = o;
    const RL = RUN / SC, HL = RISE / SC, d = prog * N * RL, lv = x => Math.max(0, Math.min(N, Math.round(x / RL))) * HL, Pt = [-9, 9]; for (let k = 1; k <= N; k++) Pt.push(k * RL); Pt.push(N * RL + 16);
    const f = W1.feet(d, Pt, lv, { front: 27, back: 36 }), go = Math.min(ss(d / 40), ss((N * RL - d) / 40)), q = d / RL, i = Math.floor(q), fast = cl((24 - t) / 12) * go;
    const y = (i + lerp(q - i, ss(q - i), 0.35)) * HL, ph = Math.PI * (d + 27) / RL, done = prog >= 1;
    const p = { x: X, y: GY, sc: SC, april, shadow: false, hip: [d + 3 * go, -y - lerp(117, 96, go)], lean: lerp(0.02, lerp(0.16, 0.32, fast), go), curve: 0.08, head: -0.03 * go, footN: f[0], footF: f[1], gaze: [0.4, -0.2 * go], tail: -0.1 - 0.25 * fast + 0.12 * Math.sin(ph) * go,
      face: done ? 'happy' : fast > 0.4 ? 'effort' : 'calm', sweat: done ? 0 : fast * cl(prog * 2), blink: N2M.blink(d / 260) };
    if (prog <= 0) { p.footN = { x: -9, a: 0, lift: 0 }; p.footF = { x: 9, a: 0, lift: 0 }; }
    W1.swing(p, ph + Math.PI, 20 * go + 10 * fast, 26 * fast);
    if (go < 0.05) { p.handN = N2M.loose(p.hip[0] - 5, p.hip[1] + 11, 1.38); p.handF = N2M.loose(p.hip[0] + 17, p.hip[1] + 9, 1.34, true); }
    W1.draw(c, p);
  };
})(window.W1);
