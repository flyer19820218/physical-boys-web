(function(){
 'use strict';
 if(!window.W5||!window.N2||!window.N2art)return;
 const {L,T,P,C,A,fin,seg}=N2,art=N2art;
 const duration=art.len[1];
 const B = [{ y: 218, r: 27, m: 3, a: 14, col: '#59b7ff' }, { y: 392, r: 38, m: 7, a: 6, col: '#d67941' }];

  function step4(c, s) {
    const u = s.u, U = 34;
    P(c, 1, L('推力相同：42 N', 'Same force: 42 N'), 480, 46, C.F, 24);
    T(c, 1, L('質量', 'Mass'), 330, 104, C.m, 28); T(c, 1, L('加速度', 'Acceleration'), 690, 104, C.a, 28);
    B.forEach((b, i) => {
      const y = 180 + i * 120, a = fin(u, 0.6 + i * 0.6), g = W5.ease(seg(u, 1.9 + i * 0.6, 2.8 + i * 0.6));
      W5.ball(c, 82, y, b.r, b.col);
      A(c, a, () => { c.fillStyle = C.m; for (let k = 0; k < b.m; k++) { W5.rr(c, 180 + k * U, y - 20, U - 4, 40, 5); c.fill(); } });
      T(c, a, b.m + ' kg', 186 + 7 * U, y, C.m, 26, 'left');
      A(c, g, () => { c.fillStyle = C.a; W5.rr(c, 560, y - 20, b.a * 17 * g, 40, 5); c.fill(); });
      T(c, fin(u, 2.6 + i * 0.6), b.a + ' m/s²', 560 + b.a * 17 + 14, y, C.a, 26, 'left');
      T(c, fin(u, 2.6 + i * 0.6), '42 ÷ ' + b.m, 560, y + 40, C.white, 22, 'left');
    });
    P(c, fin(u, 4.2), L('質量比 3：7', 'Mass 3 : 7'), 300, 416, C.m, 28);
    P(c, fin(u, 4.8), L('加速度比 14：6 ＝ 7：3', 'Acceleration 14 : 6 = 7 : 3'), 690, 416, C.a, 28);
    N2.cap(c, fin(u, 5.8), L('合力相同時，加速度和質量成反比', 'Same net force: a is inverse to m'));
  }


 W5.register('n2race',{canvas:'cvs-n2race',steps:[3.2,3.24,2.16,8],draw(c,s){
   const {n,p}=s;
   if(n===4)return step4(c,s);
   const sec=n===1?0:n===2?.6*p:.6+.4*p;
   art.show(c,1,duration*sec,true,s);
 }});
})();
