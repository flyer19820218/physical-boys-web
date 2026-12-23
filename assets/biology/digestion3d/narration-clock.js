// All camera, anatomy and interaction cues stay in scene seconds.
// Only the playback clock and seek bar use the recorded narration timeline.
export function narrationClock(anchors,sceneEnd){
 const last=anchors.length-1;
 if(last<1||anchors[0][0]!==0||anchors[0][1]!==0||
    Math.abs(anchors[last][0]-sceneEnd)>1e-6||
    anchors.some(([scene,play],i)=>!Number.isFinite(scene)||!Number.isFinite(play)||
     (i>0&&(scene<=anchors[i-1][0]||play<=anchors[i-1][1]))))
  throw new Error('Invalid narration timeline');
 function map(seconds,col){
  let lo=0,hi=last;
  if(seconds<=0)return 0;
  if(seconds>=anchors[last][col])return col===1?sceneEnd:anchors[last][1];
  while(hi-lo>1){
   const mid=(lo+hi)>>1;
   if(anchors[mid][col]<=seconds)lo=mid;else hi=mid;
  }
  const a=anchors[lo],b=anchors[hi];
  if(a[0]===a[1]&&b[0]===b[1])return seconds;
  const fraction=(seconds-a[col])/(b[col]-a[col]);
  return a[1-col]+fraction*(b[1-col]-a[1-col]);
 }
 const playAt=t=>map(t,0),sceneAt=t=>map(t,1);
 return {duration:anchors[last][1],playAt,sceneAt,advance:(t,dt)=>sceneAt(playAt(t)+dt)};
}
