(function(){
 'use strict';
 if(!window.W5||!window.N2||!window.N2art)return;
 const {L,T,P,C,A,fin,seg}=N2,art=N2art;
 const duration=art.len[2];
   function baseball(c, x, y, r, rot) {
    W5.ball(c, x, y, r, '#efe9dc');
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip();
    c.strokeStyle = '#d0403a'; c.lineWidth = Math.max(.68, r * .07);
    [-1, 1].forEach(d => {
      c.beginPath(); c.arc(d * r * 1.25, 0, r * 0.85, 0, 7); c.stroke();
      for (let i = -3; i <= 3; i++) { const q = i * 0.24 + (d > 0 ? Math.PI : 0), ex = d * r * 1.25 + Math.cos(q) * r * 0.85, ey = Math.sin(q) * r * 0.85, k = r * 0.11; c.beginPath(); c.moveTo(ex - Math.cos(q) * k, ey - k * 0.8); c.lineTo(ex + Math.cos(q) * k, ey + k * 0.3); c.stroke(); }
    });
    c.restore();
  }

  function step1(c, s) {
    const u = s.u;
    P(c, 1, L('一顆棒球的質量', 'The mass of a baseball'), 480, 46, C.white, 24);
    N2.ground(c, 400, { x0: 90, x1: 430 });
    const top = N2.scale(c, 260, 400, 250, '150 g', C.key);
    baseball(c, 260, top - 78, 78, 0.3);
    A(c, fin(u, 1.2), () => W5.arrow(c, 450, 250, 570, 250, C.white, 6, 20));
    T(c, fin(u, 1.2), '÷ 1000', 508, 216, C.white, 26);
    P(c, fin(u, 2), '0.15 kg', 720, 250, C.m, 44);
    T(c, fin(u, 3.2), '1 N ＝ 1 kg·m/s²', 720, 340, C.F, 28);
    T(c, fin(u, 3.2), L('力用 N，質量就要用 kg', 'Force in N needs mass in kg'), 720, 384, C.white, 24);
    N2.cap(c, fin(u, 4.6), L('代公式前，先把 g 換成 kg', 'Change g to kg before using the formula'));
  }


 W5.register('n2pitch',{canvas:'cvs-n2pitch',steps:[7,4,2.84,2.42],draw(c,s){
   const {n,p}=s;
   if(n===1)return step1(c,s);
   // The last drawing with the ball in the hand is shown at the end of step 3.
   const t=n===2?0:n===3?art.release*p:art.release+(duration-art.release)*p;
   art.show(c,2,t,true,s);
 }});
})();
