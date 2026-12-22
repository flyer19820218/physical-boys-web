// Transfer a single lesson between its two links in this tab. Consume the
// handoff on entry. Bookmarks, refresh and chapter deep links start fresh.
const key='physical-boys.digestion.switch.v1';
export function lessonSwitch(page,getState){
 const other=page==='tour'?'journey':'tour';
 let previous;
 try{
  const raw=sessionStorage.getItem(key);
  sessionStorage.removeItem(key);
  const data=raw&&JSON.parse(raw);
  if(data?.to===page&&!location.hash&&Date.now()-data.at<30000)previous=data;
 }catch{/* Private browsing can restrict storage. Plain links still work. */}
 for(const link of document.querySelectorAll('a.way:not([aria-current]),#followBite')){
  link.addEventListener('click',event=>{
   if(event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   const state=getState();
   try{
    sessionStorage.setItem(key,JSON.stringify({
     to:other,at:Date.now(),en:state.en,[page]:state,
     [other]:link.id==='followBite'?null:previous?.[other]
    }));
   }catch{/* Navigation must also work without storage. */}
  });
 }
 return {en:previous?.en===true,bookmark:previous?.[page]};
}
