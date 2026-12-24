/* One animation clock per tab. W5 supplies the playback state. */
(() => {
  const $ = id => document.getElementById(id);
  const key = () => current;
  const fill = $('teach-fill');
  const pause = $('teach-pause');
  let done = false;
  W5.mode = 'step';
  const register = W5.register;
  W5.register = function (name, spec) {
    const draw = spec.draw;
    const starts = [];
    let total = 0;
    spec.steps.forEach(d => { starts.push(total); total += d; });
    register(name, {...spec, draw(c,s) {
      draw(c,s);
      AnimBar.draw(c,960,starts,total,s.t);
      if (W5.mode === 'tour') {
        const group=parts[currentTab];
        fill.style.width = (100*(group.indexOf(name)+s.t/total)/group.length).toFixed(2)+'%';
      }
    }});
  };
  function label() {
    pause.textContent = done ? tr('再播一次','Play again') : W5.isPaused(key()) ? tr('▶ 繼續','▶ Resume') : tr('⏸ 暫停','⏸ Pause');
  }
  function restart() {
    done=false;
    if(W5.mode==='tour') setSub(currentTab,parts[currentTab][0]);
    else { fill.style.width='0%'; startCurrent(); document.dispatchEvent(new Event('resetlabs')); }
    label();
  }
  W5.onEnd = name => {
    if(name!==current || W5.mode!=='tour')return;
    const tab=currentTab,seq=parts[tab],next=seq[seq.indexOf(name)+1];
    if(!next){ done=true; label(); return; }
    // Wait for W5 to finish scheduling its last frame before starting a new clock.
    queueMicrotask(()=>{
      if(current===name && W5.mode==='tour'){
        const top=$('cvs-'+name).getBoundingClientRect().top;
        setSub(tab,next);
        if(top<140) $('cvs-'+next).scrollIntoView({block:'center'});
      }
    });
  };
  window.teachOnTab = () => { done=false; label(); };
  for (const id of ['student','teacher']) {
    $('mode-'+id).onclick = () => {
      W5.mode=id==='student'?'step':'tour';
      document.body.classList.toggle('mode-teacher',id==='teacher');
      document.querySelectorAll('.mode-pill').forEach(b=>{
        const on=b.id==='mode-'+id;
        b.classList.toggle('active',on);
        b.setAttribute('aria-pressed',String(on));
      });
      restart();
    };
  }
  pause.onclick=()=>{
    if(done) return restart();
    if(W5.isPaused(key())) W5.resume(key()); else W5.pause(key());
    label();
  };
  $('teach-replay').onclick=restart;
  document.querySelectorAll('.step-btn').forEach(b=>b.addEventListener('click',()=>{done=false;label()}));
  document.addEventListener('langchange',label);
})();
