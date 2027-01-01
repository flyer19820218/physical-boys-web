/* ==================================================================
   work_2_person_0101_v1.js ｜ 本課唯一的人物：分頁一騎腳踏車（window.W2Person）
   老師 2027-01-01：推、拉、提東西的人物全部拿掉，力用箭頭表示；騎腳踏車保留。
     ride(c, o)  N2M 手繪瑪爾斯，局部座標（全身 250）。o { n, f 兩腳 {at, a}, far 是否連遠側手腳一起畫 }
   ================================================================== */
(function(root){
'use strict';

/* ── 騎腳踏車 ── */
const HIP=[-25,-140];
function ride(c,o){
  const n={at:o.n.at,a:o.n.a},f={at:o.f.at,a:o.f.a};
  root.N2M.draw(c,{x:0,y:0,sc:1,shadow:false,hip:HIP,lean:.5,curve:.18,head:.02,hem:.7,face:'smile',footN:n,footF:o.far?f:n,handN:{x:56,y:-159,type:'grip',bar:.12},handF:{x:o.far?62:58,y:-159,type:'grip',bar:.12}});
}
function helmet(c){   /* 頭的位置＝N2M 的脊椎公式（lean .5、curve .18） */
  const h=39,m=[HIP[0]+Math.sin(.41)*h,HIP[1]-Math.cos(.41)*h],e=[m[0]+Math.sin(.59)*h,m[1]-Math.cos(.59)*h];
  c.save();c.translate(e[0]+8,e[1]-4);c.rotate(-.04);
  const p=new Path2D('M-23 -20 C-25 -40 -10 -50 4 -49 C18 -48 27 -38 26 -25 C22 -28 14 -29 6 -28 C-6 -26 -14 -22 -23 -20 Z');
  c.fillStyle='#ff8040';c.fill(p);c.strokeStyle='#0b1512';c.lineWidth=2.6;c.stroke(p);
  c.strokeStyle='#ffd2b5';c.lineWidth=3;c.stroke(new Path2D('M-14 -31 C-8 -41 0 -43 6 -43 M2 -34 C8 -38 14 -38 19 -35'));c.restore();
}
root.W2Person={ride,helmet};
})(window);
