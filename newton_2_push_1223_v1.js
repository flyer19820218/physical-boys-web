(function(){
 'use strict';
 if(!window.W5||!window.N2||!window.N2art)return;
 const {L,T,P,C,A,fin,seg}=N2,art=N2art;
 const duration=art.len[0];
 // Each step resumes the same push at the exact preceding position and velocity.
 W5.register('n2push',{canvas:'cvs-n2push',steps:[1.5,2.6,2.6,2.6],draw(c,s){
   const {n,p}=s;
   const sec=n===1?0:n-2+p;
   art.show(c,0,duration*sec/3,true,s);
 }});
})();
