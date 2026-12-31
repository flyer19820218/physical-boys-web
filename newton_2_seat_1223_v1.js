(function(){
 'use strict';
 if(!window.W5||!window.N2||!window.N2art)return;
 const {L,T,P,C,A,fin,seg}=N2,art=N2art;
 const duration=art.len[3];
 // One continuous 30 N push. The two force calculations are compared in step 4.
 W5.register('n2seat',{canvas:'cvs-n2seat',steps:[4,3.2,3.5,5.5],draw(c,s){
   const {n,p}=s;
   const sec=n===1?0:n===2?p:1;
   art.show(c,3,duration*sec,true,s);
 }});
})();
