// Same room at two heights. Air leaves the vent and returns on the opposite side.
(()=>{
  'use strict';
  const {ice,warm,gold,paper,tau,gradient:G,oval,box,line,path,fitText:txt,ease}=Heat4;
  function room(c,x,high,ac,t,active){
    c.save();c.translate(x,0);
    const good=high===ac,cold=ac?ice:warm,back=ac?warm:ice;
    const running=t>=0,level=ease(t/4);
    txt(c,high?tr('高處','High outlet'):tr('低處','Low outlet'),0,69,active?gold:paper,27);
    box(c,-213,111,426,328,6,'#243f40',active?gold:'#587574',active?4:2);
    const wall=G(c,0,121,0,422,'#536869','#344d50','#2d4242');
    box(c,-203,121,406,298,1,wall);
    path(c,'M-203 121L-173 145V396L-203 419Z','#203637');
    path(c,'M203 121L173 145H-173L-203 121Z','#708581');
    path(c,'M203 419L173 396H-173L-203 419Z','#bd936c');
    for(let i=-4;i<5;i++)line(c,i*38,396,i*45,419,'#765d4a',1.5);
    box(c,-98,176,128,110,2,G(c,0,180,0,286,'#477794','#a4d6d8'),'#dae6db',5);
    path(c,'M-94 268L-59 224L-28 254L-4 235L27 263V283H-94Z','#437768');
    line(c,-34,178,-34,283,paper,4);line(c,-95,232,28,232,paper,4);
    for(const a of [-75,74])box(c,a,376,10,20,2,'#563f2e');
    box(c,-83,320,171,56,16,'#a47556','#edc194');
    box(c,-93,350,191,33,9,'#cc996c','#edc194');
    box(c,-104,334,25,50,8,'#815a47');box(c,84,334,25,50,8,'#815a47');
    c.save();c.globalAlpha=level*.36;
    c.fillStyle=good?cold:G(c,0,120,0,420,'#fc8540','#8f9189','#3295ed');
    c.fillRect(-202,122,404,296);c.restore();
    // A narrow loop at the ceiling or floor models stable stratification.
    const cy=good?268:(high?203:340),ry=good?103:38;
    if(running){
      const at=q=>{
        const a=(q+(good?-.125:.125))*tau,cs=Math.cos(a),sn=Math.sin(a),smooth=v=>Math.tanh(1.65*v)/.929;
        return [153*smooth(cs),cy+(ac?1:-1)*ry*smooth(sn)];
      };
      const head=clamp(t/3.2);
      for(let i=0;i<125*head;i++){
        const q=i/125,col=good&&q>.48?back:cold;
        line(c,...at(q),...at(q+.008),col+'60',5);
      }
      for(let j=0;j<26;j++){
        const q=(j/26+t/4)%1;
        if(q>head)continue;
        const col=good&&q>.48?back:cold;
        const [X,Y]=at(q);
        oval(c,X,Y,4.8,4.8,col);
        if(j===0)oval(c,X,Y,10,10,null,paper);
      }
      for(const q of [.08,.3,.56,.8])if(q<head)arrow(c,...at(q-.012),...at(q+.012),good&&q>.48?back:cold,4);
    }
    const vent=high?143:341;
    box(c,90,vent,103,43,8,G(c,0,vent,0,vent+43,'#f5fbf6','#9aafba'),'#d8f5f7');
    box(c,99,vent+29,84,9,3,'#182e33');
    line(c,101,vent+34,179,vent+34,cold,3);
    oval(c,177,vent+12,4,4,running?'#2fa965':'#728583');
    txt(c,ac?tr('冷氣','AC'):tr('暖氣','Heat'),134,vent+15,'#132d33',22);
    txt(c,!running?tr('尚未啟動','Off'):good?tr('全室循環','Whole-room circulation'):
      high?tr('暖空氣集中在上方','Warm air stays high'):tr('冷空氣集中在下方','Cool air stays low'),
      0,484,running?cold:paper,25,439);
    c.restore();
  }
  Heat4.register('room',[6,6,6,6],(c,{n,u})=>{
    const ac=n<=2,high=n===1||n===4;
    room(c,241,true,ac,high?u:ac?u+6:-1,high);
    room(c,719,false,ac,!high?u:ac?-1:u+6,!high);
  });
})();
