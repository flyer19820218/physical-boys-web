/* 創世丹爐（atomics_3 分頁 5）：畫面、動畫與遊戲流程。
   物理判定全部來自 atomics_3_furnace_core_1224_v1.js（window.Furnace），這裡不自己寫半衰期或衰變方式。
   內容：版面與樣式 → 文字工具 → 3D 場景 → 粒子與原子核 → 衰變動畫 → 遊戲流程 → 任務與圖鑑 → 主迴圈 */
import * as THREE from './assets/vendor/three/three.module.js';

const root = document.getElementById('fz-root');
if (root && window.Furnace && window.ELEMENTS) boot();

function boot() {
const F = window.Furnace, EL = window.ELEMENTS;
const TAB = 4;
const LIM = { p: 118, n: 180, e: 120 };
const COL = { p: '#ff8040', n: '#aab4b8', e: '#4dd2ff', gold: '#ffe066', green: '#33cc99', coral: '#ff8040', ep: '#ff8fb1' };
const isEn = () => { try { return LANG === 'en'; } catch (e) { return document.documentElement.lang === 'en'; } };
const tr = (z, e) => (isEn() ? e : z);
const zoomOf = () => window.__tvZoom || 1;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const rnd = (a, b) => a + Math.random() * (b - a);

/* ═════════ 樣式 ═════════ */
const css = document.createElement('style');
css.textContent = `
#fz-root{--l:300px;--r:196px;font-family:'Noto Sans TC',sans-serif;color:#f6f3ea;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#fz-root *{box-sizing:border-box}
#fz-root button{font-family:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;margin:0}
#fz-root button:disabled{cursor:default;opacity:.42;filter:saturate(.5)}
#fz-root button:focus-visible{outline:3px solid #ffe066;outline-offset:2px}
#fz-root .fz-stage{position:relative;width:100%;height:clamp(460px,calc(100vh / var(--tvz,1) - 300px),680px);border-radius:18px;overflow:hidden;background:#0f211c;border:2px solid rgba(255,224,102,.38);box-shadow:0 14px 36px rgba(5,14,11,.6),inset 0 0 0 1px rgba(246,243,234,.08)}
#fz-root .fz-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;margin:0;max-width:none;border:0;border-radius:0;background:none;aspect-ratio:auto;box-shadow:none}
#fz-root .fz-drag{position:absolute;top:0;bottom:0;left:var(--l);right:0;touch-action:pan-y;cursor:grab}
#fz-root .fz-drag:active{cursor:grabbing}
#fz-root .fz-labels,#fz-root .fz-fx{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#fz-root .fz-lab{position:absolute;left:0;top:0;font:700 27px/1 'JetBrains Mono','Noto Sans TC',monospace;white-space:nowrap;padding:6px 10px;border-radius:10px;background:rgba(17,38,31,.82);border:1.5px solid currentColor;will-change:transform}
#fz-root .fz-left{position:absolute;left:10px;top:10px;bottom:10px;width:calc(var(--l) - 14px);display:flex;flex-direction:column;gap:8px}
#fz-root .fz-vat{position:relative;flex:1 1 0;min-height:0;display:grid;grid-template-columns:104px 1fr;align-items:center;border-radius:16px;border:1.5px solid color-mix(in srgb,var(--c) 45%,transparent);background:linear-gradient(100deg,rgba(17,38,31,0) 28%,rgba(17,38,31,.72) 46%)}
#fz-root .fz-slot{position:absolute;left:0;top:0;bottom:0;width:104px;background:none;border:0;padding:0;border-radius:16px}
#fz-root .fz-vi{grid-column:2;padding:4px 8px 4px 0;display:flex;flex-direction:column;gap:6px}
#fz-root .fz-vh{display:flex;align-items:baseline;justify-content:space-between;padding:0 4px;color:var(--c);font-size:22px;font-weight:700;line-height:1.15;white-space:nowrap}
#fz-root .fz-vh b{font:700 28px/1 'JetBrains Mono',monospace;color:#f6f3ea}
#fz-root .fz-vb{display:grid;grid-template-columns:1.12fr 1.12fr .9fr;gap:6px}
#fz-root .fz-vb button{min-height:46px;padding:0;border-radius:12px;font:700 20px/1 'JetBrains Mono',monospace;color:#11261f;border:0;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 62%,#fff),var(--c) 55%,color-mix(in srgb,var(--c) 78%,#11261f));box-shadow:0 4px 0 color-mix(in srgb,var(--c) 45%,#11261f),0 7px 12px rgba(5,14,11,.45);transition:transform .08s,box-shadow .08s}
#fz-root .fz-vb button:active:not(:disabled){transform:translateY(3px);box-shadow:0 1px 0 color-mix(in srgb,var(--c) 45%,#11261f)}
#fz-root .fz-vb button.m{background:rgba(17,38,31,.85);color:var(--c);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--c) 60%,transparent)}
#fz-root .fz-clear{flex:none;min-height:46px;border-radius:12px;border:1.5px solid rgba(246,243,234,.35);background:rgba(17,38,31,.8);color:#f6f3ea;font-size:20px;font-weight:500}
#fz-root .fz-right{position:absolute;right:10px;top:10px;bottom:10px;width:calc(var(--r) - 14px);display:flex;flex-direction:column;gap:10px;pointer-events:none}
#fz-root .fz-right>*{pointer-events:auto}
#fz-root .fz-card{pointer-events:none;border-radius:14px;padding:9px 12px 11px;background:linear-gradient(155deg,rgba(38,78,63,.94),rgba(17,38,31,.94));border:2px solid #d9b44a;box-shadow:0 8px 22px rgba(5,14,11,.55),inset 0 0 22px rgba(255,224,102,.1);text-align:center}
#fz-root .fz-card.pop{animation:fzpop .5s ease}
@keyframes fzpop{0%{transform:scale(1)}35%{transform:scale(1.09);border-color:#fff3b0}100%{transform:scale(1)}}
#fz-root .fz-ct{display:flex;justify-content:space-between;align-items:center;font:700 24px/1.1 'JetBrains Mono',monospace;color:#ffe066;min-height:28px}
#fz-root .fz-sym{font:700 58px/1.05 'JetBrains Mono',monospace;color:#f6f3ea;white-space:nowrap}
#fz-root .fz-sym sup{font-size:26px;line-height:0;vertical-align:1.05em;color:#4dd2ff;margin-left:2px}
#fz-root .fz-nm{font-size:24px;font-weight:700;line-height:1.2;color:#f6f3ea}
#fz-root .fz-nm.sm{font-size:20px}
#fz-root .fz-not{display:inline-flex;align-items:center;justify-content:center;margin:5px 0 3px;font:700 28px/1 'JetBrains Mono',monospace;color:#ffe066}
#fz-root .fz-not i{font-style:normal;display:flex;flex-direction:column;align-items:flex-end;font-size:18px;line-height:1.12;margin-right:3px}
#fz-root .fz-not sup{font-size:18px;line-height:0;align-self:flex-start;margin-top:8px}
#fz-root .fz-kv{font-size:20px;line-height:1.35;color:#d5e0da;white-space:nowrap}
#fz-root .fz-kv b{font-family:'JetBrains Mono','Noto Sans TC',monospace;color:#f6f3ea}
#fz-root .fz-snd{flex:none;min-height:46px;border-radius:12px;border:1.5px solid rgba(246,243,234,.35);background:rgba(17,38,31,.86);color:#f6f3ea;font-size:20px;font-weight:500}
#fz-root .fz-qi{pointer-events:none;border-radius:12px;padding:7px 6px;text-align:center;font-size:20px;font-weight:700;line-height:1.25;background:rgba(17,38,31,.86);border:2px solid var(--q,#a3b8b0);color:var(--q,#a3b8b0)}
#fz-root .fz-fire{margin-top:auto;min-height:88px;border-radius:18px;border:2px solid #ffe9a0;color:#3a1206;font-size:27px;font-weight:700;line-height:1.2;padding:6px;background:radial-gradient(120% 130% at 50% 0,#fff0a8 0,#ffc64a 38%,#ff8040 78%,#d2521c 100%);box-shadow:0 6px 0 #8f3413,0 12px 26px rgba(255,128,64,.4);transition:transform .1s,box-shadow .1s}
#fz-root .fz-fire:active:not(:disabled){transform:translateY(5px);box-shadow:0 1px 0 #8f3413}
#fz-root .fz-fire.ready{animation:fzglow 2.4s ease-in-out infinite}
@keyframes fzglow{50%{box-shadow:0 6px 0 #8f3413,0 8px 40px rgba(255,176,64,.85)}}
#fz-root .fz-mid{position:absolute;left:var(--l);right:var(--r);top:0;bottom:0;pointer-events:none;display:flex;flex-direction:column;align-items:center}
#fz-root .fz-clock{margin-top:12px;display:none;align-items:center;gap:12px;padding:7px 16px 7px 8px;border-radius:40px;background:rgba(17,38,31,.92);border:2px solid #ffe066;font-size:21px;font-weight:700;line-height:1.25;max-width:96%}
#fz-root .fz-clock.on{display:flex}
#fz-root .fz-clock svg{width:54px;height:54px;flex:none}
#fz-root .fz-clock small{display:block;font-size:20px;font-weight:500;color:#ffe066}
#fz-root .fz-banner{position:absolute;bottom:17%;font-size:54px;font-weight:700;line-height:1.15;letter-spacing:.06em;text-align:center;white-space:nowrap;padding:8px 34px;opacity:0;color:var(--b,#ffe066);text-shadow:0 3px 0 rgba(17,38,31,.9),0 0 26px color-mix(in srgb,var(--b,#ffe066) 70%,transparent);background:radial-gradient(closest-side,rgba(17,38,31,.9) 40%,rgba(17,38,31,.55) 72%,transparent)}
#fz-root .fz-banner.en{font-size:42px;letter-spacing:.01em}
#fz-root .fz-banner.go{animation:fzban 2.3s cubic-bezier(.2,1.3,.4,1) forwards}
@keyframes fzban{0%{opacity:0;transform:scale(1.7)}14%{opacity:1;transform:scale(1)}78%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.02)}}
#fz-root .fz-hint{position:absolute;bottom:10px;font-size:20px;color:#a3b8b0;text-shadow:0 1px 4px #11261f}
#fz-root .fz-note{position:absolute;bottom:9px;max-width:96%;padding:3px 12px;border-radius:9px;font-size:19px;line-height:1.35;text-align:center;color:#d8f7c4;background:rgba(17,38,31,.82);opacity:0;transition:opacity .4s}
#fz-root .fz-note.on{opacity:1}
#fz-root .fz-truth{margin-top:8px;font-size:20px;line-height:1.5;color:#c3d3cb}
#fz-root .fz-res{margin-top:10px;min-height:112px;border-radius:14px;padding:12px 18px;display:flex;align-items:center;gap:16px;background:#1b3d32;border-left:7px solid var(--q,#a3b8b0)}
#fz-root .fz-cap{flex:1;font-size:23px;line-height:1.5}
#fz-root .fz-cap b{font-size:inherit;color:#ffe066}
#fz-root .fz-cap small{display:block;font-size:20px;line-height:1.45;color:#c3d3cb}
#fz-root .fz-acts{display:flex;flex-direction:column;gap:8px;flex:none}
#fz-root .fz-acts:empty{display:none}
#fz-root .fz-acts button{min-height:46px;padding:4px 18px;border-radius:12px;font-size:21px;font-weight:700;border:2px solid #ffe066;background:#11261f;color:#ffe066;white-space:nowrap}
#fz-root .fz-acts button.pri{background:#ffe066;color:#11261f}
#fz-root .fz-chain{display:none;flex-wrap:wrap;align-items:center;gap:6px 3px;margin-top:8px;padding:8px 12px;border-radius:12px;background:#132c24;border:1px dashed rgba(246,243,234,.28)}
#fz-root .fz-chain.on{display:flex}
#fz-root .fz-chain span{font-size:20px;line-height:1.2;white-space:nowrap}
#fz-root .fz-chain .nd{padding:4px 7px;border-radius:9px;background:#244d3f;font-weight:700}
#fz-root .fz-chain .nd.cur{background:#ffe066;color:#11261f}
#fz-root .fz-chain .nd.end{background:#33cc99;color:#11261f}
#fz-root .fz-chain .ar{color:#ff9d6b;font-size:18px;font-weight:700}
#fz-root .fz-chain .ti{color:#a3b8b0;margin-right:6px}
#fz-root .fz-sec{margin-top:18px}
#fz-root .fz-h{font-size:24px;font-weight:700;color:#4dd2ff;margin:0 0 10px}
#fz-root .fz-ms{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
#fz-root .fz-ms button{display:flex;align-items:center;gap:10px;text-align:left;min-height:62px;padding:8px 12px;border-radius:13px;border:2px solid rgba(246,243,234,.25);background:#1b3d32;color:#f6f3ea;font-size:20px;font-weight:500;line-height:1.3}
#fz-root .fz-ms button i{flex:none;width:28px;height:28px;border-radius:50%;border:2px solid #a3b8b0;font:700 18px/24px 'Noto Sans TC';text-align:center;color:transparent}
#fz-root .fz-ms button.ok{border-color:#33cc99;background:#1d4a3a}
#fz-root .fz-ms button.ok i{background:#33cc99;border-color:#33cc99;color:#11261f}
#fz-root .fz-ms button.sel{border-color:#ffe066}
#fz-root .fz-tip{min-height:44px;margin-top:8px;font-size:22px;line-height:1.5;color:#ffe066}
#fz-root .fz-bar{display:flex;flex-wrap:wrap;align-items:center;gap:12px}
#fz-root .fz-bar button{min-height:52px;padding:6px 20px;border-radius:13px;font-size:22px;font-weight:700;border:2px solid #ffe066;background:#11261f;color:#ffe066}
#fz-root .fz-bar button.sub{border-color:rgba(246,243,234,.35);color:#c3d3cb;font-size:20px;font-weight:500;margin-left:auto}
#fz-root .fz-bar .cnt{font-size:24px;font-weight:700}
#fz-root .fz-bar .cnt b{font:700 30px 'JetBrains Mono',monospace;color:#ffe066}
#fz-root .fz-book{display:none;margin-top:12px}
#fz-root .fz-book.on{display:block}
#fz-root .fz-pt{display:grid;grid-template-columns:repeat(18,minmax(0,1fr));gap:3px}
#fz-root .fz-pt button{position:relative;min-height:0;min-width:0;height:50px;padding:12px 0 0;border-radius:7px;border:1px solid rgba(163,184,176,.28);background:#142d25;color:#6f8a80;font:700 19px/1 'JetBrains Mono',monospace;overflow:hidden}
#fz-root .fz-pt button u{position:absolute;left:4px;top:3px;font-size:12px;text-decoration:none;font-weight:500}
#fz-root .fz-pt button s{position:absolute;right:3px;top:2px;font-size:13px;text-decoration:none}
#fz-root .fz-pt button.k3{background:linear-gradient(160deg,#ffe98f,#e0a93a);color:#11261f;border-color:#fff0b5;box-shadow:0 0 9px rgba(255,224,102,.4)}
#fz-root .fz-pt button.k2{background:linear-gradient(160deg,#6fe6bb,#249a73);color:#11261f;border-color:#a7f3d6;box-shadow:0 0 9px rgba(51,204,153,.4)}
#fz-root .fz-pt button.k1{background:linear-gradient(160deg,#ffb58c,#dd6328);color:#11261f;border-color:#ffd2b8}
#fz-root .fz-pt button.sel{outline:3px solid #4dd2ff}
#fz-root .fz-leg{display:flex;flex-wrap:wrap;gap:6px 20px;margin-top:10px;font-size:20px;color:#d5e0da}
#fz-root .fz-leg span{font-size:20px;display:flex;align-items:center;gap:8px}
#fz-root .fz-leg i{width:20px;height:20px;border-radius:5px;display:block}
@media (max-width:1000px){#fz-root{--l:266px;--r:176px}
 #fz-root .fz-vat{grid-template-columns:88px 1fr}#fz-root .fz-slot{width:88px}
 #fz-root .fz-stage{height:clamp(460px,calc(100vh / var(--tvz,1) - 420px),720px)}
 #fz-root .fz-ms{grid-template-columns:repeat(2,1fr)}#fz-root .fz-fire{font-size:24px}
 #fz-root .fz-clock{font-size:20px;border-radius:18px;padding-right:12px;gap:8px}#fz-root .fz-banner{font-size:40px;padding:8px 18px;letter-spacing:.02em}#fz-root .fz-banner.en{font-size:29px}
 #fz-root .fz-pt button{height:42px;font-size:15px}#fz-root .fz-pt button u{font-size:11px;left:2px;top:2px}#fz-root .fz-pt button s{display:none}
 #fz-root .fz-hint{display:none}}
@media (max-width:700px){#fz-root{--l:0px;--r:0px;--view:380}
 /* 手機直式：丹爐在上面佔整個寬度，三種材料排成一列在下面，最底下是清空／開爐 */
 #fz-root .fz-stage{height:652px}
 #fz-root .fz-left{left:6px;right:6px;top:auto;bottom:74px;width:auto;height:196px;flex-direction:row;gap:6px}
 #fz-root .fz-vat{min-width:0;grid-template-columns:1fr;grid-template-rows:1fr auto;align-items:end;background:rgba(17,38,31,.55)}
 #fz-root .fz-slot{width:100%;bottom:112px}#fz-root .fz-vi{grid-column:1;grid-row:2;padding:0 4px 8px;gap:5px}
 #fz-root .fz-vh{font-size:18px;padding:0 2px}#fz-root .fz-vh b{font-size:22px}
 #fz-root .fz-vb{grid-template-columns:1fr 1fr;gap:5px}#fz-root .fz-vb button{min-height:40px;font-size:17px}#fz-root .fz-vb button.m{grid-column:1/-1;min-height:32px}
 #fz-root .fz-clear{position:absolute;left:0;bottom:-66px;width:34%;height:58px;font-size:17px}
 #fz-root .fz-right{left:0;top:0;right:0;bottom:0;width:auto;display:block}
 #fz-root .fz-card{position:absolute;right:6px;top:6px;width:112px;padding:5px 5px 7px}
 #fz-root .fz-ct{font-size:17px;min-height:20px}#fz-root .fz-sym{font-size:34px}#fz-root .fz-sym sup{font-size:17px}
 #fz-root .fz-nm,#fz-root .fz-nm.sm{font-size:17px}#fz-root .fz-not{font-size:19px;margin:3px 0 1px}#fz-root .fz-not i,#fz-root .fz-not sup{font-size:13px}
 #fz-root .fz-kv{font-size:14px;white-space:normal}
 #fz-root .fz-snd{position:absolute;left:6px;top:6px;min-height:40px;padding:0 10px;font-size:16px}
 #fz-root .fz-qi{position:absolute;left:6px;top:52px;max-width:104px;padding:5px 6px;font-size:15px}
 #fz-root .fz-fire{position:absolute;right:6px;bottom:8px;width:calc(66% - 18px);min-height:58px;height:58px;font-size:23px}#fz-root .fz-fire br{display:none}
 #fz-root .fz-banner{bottom:350px;font-size:34px}#fz-root .fz-banner.en{font-size:24px}
 #fz-root .fz-note{bottom:276px;font-size:15px}
 #fz-root .fz-res{flex-direction:column;align-items:stretch}#fz-root .fz-ms{grid-template-columns:1fr}
 #fz-root .fz-pt{gap:1px}#fz-root .fz-pt button{font-size:10px;height:30px;border-radius:3px;padding-top:4px}#fz-root .fz-pt button u{display:none}}
@media (prefers-reduced-motion:reduce){#fz-root .fz-fire.ready{animation:none}}
`;
document.head.appendChild(css);

/* ═════════ 版面 ═════════ */
const VK = ['p', 'n', 'e'];
root.innerHTML = `
<div class="fz-stage">
  <div class="fz-drag"></div>
  <div class="fz-labels"></div>
  <div class="fz-mid"><div class="fz-clock"><svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="22" fill="#17332a" stroke="rgba(246,243,234,.25)" stroke-width="5"/><circle class="arc" cx="27" cy="27" r="22" fill="none" stroke="#ffe066" stroke-width="5" stroke-linecap="round" stroke-dasharray="138.2" transform="rotate(-90 27 27)"/><text class="num" x="27" y="35" text-anchor="middle" font-size="23" font-weight="700" fill="#f6f3ea" font-family="JetBrains Mono,monospace"></text></svg><div class="tx"></div></div><div class="fz-banner"></div><div class="fz-hint"></div><div class="fz-note"></div></div>
  <div class="fz-left">${VK.map(k => `<div class="fz-vat" data-k="${k}" style="--c:${COL[k]}"><button type="button" class="fz-slot"></button><div class="fz-vi"><div class="fz-vh"><span></span><b>0</b></div><div class="fz-vb"><button type="button" data-d="1">+1</button><button type="button" data-d="10">+10</button><button type="button" class="m" data-d="-1">−1</button></div></div></div>`).join('')}<button type="button" class="fz-clear"></button></div>
  <div class="fz-right"><div class="fz-card"></div><div class="fz-qi"></div><button type="button" class="fz-snd"></button><button type="button" class="fz-fire"></button></div>
</div>
<div class="fz-res"><div class="fz-cap" aria-live="polite"></div><div class="fz-acts"></div></div>
<div class="fz-chain"></div>
<div class="fz-truth"></div>
<div class="fz-sec"><div class="fz-h fz-mh"></div><div class="fz-ms"></div><div class="fz-tip"></div></div>
<div class="fz-sec fz-bar"><button type="button" class="fz-open" aria-expanded="false"></button><span class="cnt"></span><button type="button" class="sub fz-wipe"></button></div>
<div class="fz-book"><div class="fz-pt"></div><div class="fz-leg"></div><div class="fz-tip fz-btip"></div></div>`;
const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
const stage = $('.fz-stage'), labels = $('.fz-labels'), clockEl = $('.fz-clock'), banner = $('.fz-banner'), cardEl = $('.fz-card');
$('.fz-vat[data-k=e]').style.setProperty('--c', COL.e);

/* ═════════ 狀態與文字工具 ═════════ */
const S = { Z: 0, N: 0, E: 0 };
let busy = false, phase = 'idle', auto = false, chain = [], lastRecipe = null, capFn = null, actsFn = null, timeScale = 1;
const elName = Z => (EL[Z] ? tr(EL[Z][1], EL[Z][2]) : '?');
const sym = Z => (EL[Z] ? EL[Z][0] : '?');
function iso(Z, N) {
  if (Z === 0) return N === 1 ? tr('中子', 'a neutron') : tr(N + ' 個中子', N + ' neutrons');
  return elName(Z) + '-' + (Z + N);
}
const chargeStr = q => (q === 0 ? '' : (Math.abs(q) === 1 ? '' : Math.abs(q)) + (q > 0 ? '+' : '−'));
const symQ = (Z, q) => `${sym(Z)}${q ? `<sup>${chargeStr(q)}</sup>` : ''}`;
const hl = t => F.halfLifeText(t, isEn() ? 'en' : 'zh');
const QI = {
  empty: ['#a3b8b0', '爐氣：等待材料', 'Furnace: waiting'],
  none: ['#a3b8b0', '爐氣：散亂', 'Furnace: scattered'],
  stable: ['#33cc99', '爐氣：平穩', 'Furnace: calm'],
  long: ['#ffe066', '爐氣：微微躁動', 'Furnace: restless'],
  short: ['#ffb14a', '爐氣：躁動', 'Furnace: unstable'],
  flash: ['#ff8a70', '爐氣：狂暴', 'Furnace: raging'],
  unmade: ['#ff8a70', '爐氣：未知', 'Furnace: unknown']
};
/* 這個元素最穩的中子數範圍（從資料掃出來） */
const bestCache = {};
function best(Z) {
  if (bestCache[Z]) return bestCache[Z];
  const st = []; let top = null;
  for (let n = 0; n <= 180; n++) {
    const i = F.lookup(Z, n);
    if (i.kind === 'stable') st.push(n);
    else if (i.t !== null && i.kind !== 'unmade' && i.kind !== 'none' && i.kind !== 'empty' && (!top || i.t > top.t)) top = { n, t: i.t };
  }
  return (bestCache[Z] = st.length ? { lo: st[0], hi: st[st.length - 1], stable: true } : top ? { lo: top.n, hi: top.n, stable: false } : null);
}
function liveHint() {
  const { Z, N, E } = S, k = F.lookup(Z, N).kind;
  if (!Z && !N) return E ? tr('只有電子還不行，原子要先有<b>原子核</b>：加一些質子和中子。', 'Electrons alone are not enough. An atom needs a <b>nucleus</b>: add protons and neutrons.')
    : tr('點左邊的材料，把質子、中子、電子丟進丹爐，<b>你想鍊成哪一種元素？</b><small>質子的數目決定是哪一種元素。配好了再按「開爐鍊成！」。</small>', 'Tap the vats to drop protons, neutrons and electrons into the furnace. <b>Which element will you forge?</b><small>The number of protons decides the element. When your mix is ready, press “Ignite!”</small>');
  if (!Z) return tr('只有中子，還不是元素。<b>加入質子</b>看看會變成什麼。', 'Only neutrons: not an element yet. <b>Add protons</b> and see what it becomes.');
  const b = best(Z), nm = elName(Z);
  let s = tr(`現在有 ${Z} 個質子，是<b>${nm}</b>。`, `${Z} proton${Z > 1 ? 's make' : ' makes'} it <b>${nm.toLowerCase()}</b>. `);
  if (k === 'stable') s += tr('爐氣很平穩，可以開爐了！', 'The furnace is calm. Ready to ignite!');
  else if (k === 'none') s += Z > 20 ? tr('科學家沒有見過這種原子核，', 'Scientists have never seen this nucleus; ') + (N < b.lo ? tr('中子再多一些看看。', 'try more neutrons.') : tr('中子再少一些看看。', 'try fewer neutrons.')) : N < b.lo ? tr('中子太少，這樣黏不住。', 'Too few neutrons to hold it together.') : tr('中子太多，這樣黏不住。', 'Too many neutrons to hold.');
  else if (!b.stable) s += k === 'unmade' ? (F.lookup(Z, N).predicted ? tr('科學家從來沒有見過這種原子核。', 'Scientists have never seen this nucleus.') : tr('科學家見過它，但半衰期還沒量出來。', 'It has been seen, but its half-life is not measured yet.')) : N === b.lo ? tr('這個元素沒有穩定的原子核，這已經是最耐久的一種。', 'This element has no stable nucleus; this is its longest-lived one.') : tr('這個元素沒有穩定的原子核，只能比誰撐得久。', 'This element has no stable nucleus; some just last longer than others.');
  else if (N < b.lo) s += tr('中子偏少，原子核不穩定。', 'Rather few neutrons: the nucleus is unstable.');
  else if (N > b.hi) s += tr('中子偏多，原子核不穩定。', 'Rather many neutrons: the nucleus is unstable.');
  else s += tr('差一點點！中子數再調一下。', 'So close! Adjust the neutrons a little.');
  const q = Z - E;
  s += `<small>${q === 0 ? tr('電子數＝質子數，電中性的原子。', 'Electrons = protons: a neutral atom.') : q > 0 ? tr(`電子比質子少 ${q} 個，帶正電。`, `${q} fewer electron${q > 1 ? 's' : ''} than protons: positive charge.`) : tr(`電子比質子多 ${-q} 個，帶負電。`, `${-q} more electron${q < -1 ? 's' : ''} than protons: negative charge.`)}</small>`;
  return s;
}
function setCap(fn, acts) { capFn = fn; actsFn = acts || null; paintCap(); }
function paintCap() {
  $('.fz-cap').innerHTML = (capFn || liveHint)();
  const box = $('.fz-acts'); box.innerHTML = '';
  (actsFn ? actsFn() : []).forEach(([z, e, f, pri]) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = tr(z, e); if (pri) b.className = 'pri';
    b.onclick = f; box.appendChild(b);
  });
}
function paintCard(pop) {
  const { Z, N, E } = S, A = Z + N, q = Z - E, info = F.lookup(Z, N);
  if (!Z) {
    cardEl.innerHTML = `<div class="fz-ct"><span>${N || E ? 0 : '?'}</span></div><div class="fz-sym">${N ? 'n' : E ? 'e<sup>−</sup>' : '？'}</div><div class="fz-nm sm">${N ? tr('只有中子', 'neutrons only') : E ? tr('只有電子', 'electrons only') : tr('還沒有元素', 'no element yet')}</div><div class="fz-kv">${tr('質量數', 'Mass no.')} <b>${A}</b></div>`;
  } else {
    const nm = elName(Z), radio = !['stable', 'none'].includes(info.kind);
    const qs = q ? `<b>${q > 0 ? '+' : '−'}${Math.abs(q)}</b>` : '<b>0</b>';
    cardEl.innerHTML = `<div class="fz-ct"><span>${Z}</span><span>${radio ? '☢' : ''}</span></div><div class="fz-sym">${symQ(Z, q)}</div><div class="fz-nm${nm.length > 9 ? ' sm' : ''}">${nm}</div>
<div class="fz-not"><i><span style="font-size:18px">${A}</span><span style="font-size:18px">${Z}</span></i>${sym(Z)}${q ? `<sup>${chargeStr(q)}</sup>` : ''}</div>
<div class="fz-kv">${tr('質量數', 'Mass no.')} <b>${A}</b></div><div class="fz-kv">${tr('電荷', 'Charge')} ${qs}　${tr(q ? '離子' : '原子', q ? 'ion' : 'atom')}</div>`;
  }
  if (pop) { cardEl.classList.remove('pop'); void cardEl.offsetWidth; cardEl.classList.add('pop'); }
  const Q = QI[info.kind === 'empty' ? 'empty' : info.kind], qi = $('.fz-qi');
  qi.textContent = tr(Q[1], Q[2]); stage.style.setProperty('--q', Q[0]); $('.fz-res').style.setProperty('--q', Q[0]);
  VK.forEach(k => { $(`.fz-vat[data-k=${k}] .fz-vh b`).textContent = k === 'p' ? Z : k === 'n' ? N : E; });
}
function paintBtns() {
  $$('.fz-vat').forEach(v => {
    const k = v.dataset.k, c = k === 'p' ? S.Z : k === 'n' ? S.N : S.E;
    v.querySelectorAll('button').forEach(b => { const d = +(b.dataset.d || 1); b.disabled = busy || (d > 0 ? c >= LIM[k] : c <= 0); });
  });
  const none = !S.Z && !S.N && !S.E;
  $('.fz-clear').disabled = none && !busy;
  const f = $('.fz-fire'); f.disabled = busy || none; f.classList.toggle('ready', !busy && !none && phase === 'idle');
}
function setBusy(b) { busy = b; paintBtns(); }
function paintChain() {
  const el = $('.fz-chain'); el.classList.toggle('on', chain.length > 1);
  if (chain.length < 2) { el.innerHTML = ''; return; }
  const end = F.lookup(S.Z, S.N).kind === 'stable';
  el.innerHTML = `<span class="ti">${tr('衰變鏈', 'Decay chain')}</span>` + chain.map((c, i) => (i ? `<span class="ar">${c.lab()}→</span>` : '') + `<span class="nd${i === chain.length - 1 ? (end ? ' end' : ' cur') : ''}">${isEn() ? (c.Z ? sym(c.Z) + '-' + (c.Z + c.N) : 'n') : iso(c.Z, c.N)}</span>`).join('');
}
const MLAB = { A: ['α', 'α'], 'B-': ['β⁻', 'β⁻'], '2B-': ['2β⁻', '2β⁻'], 'B+': ['β⁺', 'β⁺'], '2B+': ['2β⁺', '2β⁺'], EC: ['捕獲', 'EC'], SF: ['分裂', 'SF'] };
const modeLab = m => (MLAB[m] ? tr(...MLAB[m]) : m.replace(/p$/, tr('質子', 'p')).replace(/n$/, tr('中子', 'n')));

/* ═════════ 3D 場景 ═════════ */
let R = null;   // 建好之後放 renderer 等
let W = 0, H = 0;
const atomQ = new THREE.Quaternion(), C0 = new THREE.Vector3(0, 5.02, 0);
const C0Y = C0.y;
const nuc = [], els = [], flights = [], flyers = [], sparks = [], shocks = [], labs = [];
let yaw = 0, wob = 0, heat = 0.45, heatTo = 0.45, shake = 0, boomL = 0, calm = 0, flameHue = 0, nucR = 0.3, nucS = 0.3;
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), q1 = new THREE.Quaternion(), m1 = new THREE.Matrix4(), c1 = new THREE.Color();
const CP = new THREE.Color(COL.p), CN = new THREE.Color('#9fabb0'), CE = new THREE.Color(COL.e);

function taperTube(pts, rFn, seg, rad) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const fr = cv.computeFrenetFrames(seg, false), P = [], I = [], U = [];
  for (let i = 0; i <= seg; i++) {
    const c = cv.getPointAt(i / seg), r = rFn(i / seg);
    for (let j = 0; j <= rad; j++) {
      const a = j / rad * Math.PI * 2;
      P.push(c.x + r * (Math.cos(a) * fr.normals[i].x + Math.sin(a) * fr.binormals[i].x), c.y + r * (Math.cos(a) * fr.normals[i].y + Math.sin(a) * fr.binormals[i].y), c.z + r * (Math.cos(a) * fr.normals[i].z + Math.sin(a) * fr.binormals[i].z));
      U.push(j / rad, i / seg);
      if (i < seg && j < rad) { const a0 = i * (rad + 1) + j, b0 = a0 + rad + 1; I.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals(); return g;
}
function lathe(pts, seg, n) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'catmullrom', 0.35);
  return new THREE.LatheGeometry(c.getSpacedPoints(n).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)), seg);
}
const TRI = [[1, 1, 1], [1, 1, 0], [1, 0, 1], [1, 0, 0], [0, 0, 0], [0, 0, 1], [0, 1, 0], [0, 1, 1]];  // 先天八卦，由下往上

function cv2(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
/* 青銅器身的紋樣：回紋帶、卷雲、蓮瓣。先畫高低，再由高低算顏色（凹處銅綠、凸處金銅） */
function bronzeMaps() {
  const w = 1024, h = 512, [bc, b] = cv2(w, h);
  b.fillStyle = '#6a6a6a'; b.fillRect(0, 0, w, h);
  b.strokeStyle = '#e8e8e8'; b.lineCap = 'square'; b.lineWidth = 5;
  const line = y => { b.beginPath(); b.moveTo(0, y); b.lineTo(w, y); b.stroke(); };
  const mea = (y, s) => { for (let x = 0; x < w; x += s) { const u = s / 8; b.beginPath(); [[0, 7], [0, 0], [6.4, 0], [6.4, 5.2], [2, 5.2], [2, 2.4], [4.2, 2.4]].forEach((p, i) => b[i ? 'lineTo' : 'moveTo'](x + 5 + p[0] * u, y + p[1] * u)); b.stroke(); } };
  line(70); mea(82, 42.667); line(134); b.lineWidth = 7; line(158);
  b.lineCap = 'round';
  for (let i = 0; i < 16; i++) {            // 器腹卷雲
    const cx = (i + 0.5) * 64, s = i % 2 ? 1 : -1; b.lineWidth = 4.5;
    for (const [oy, k] of [[205, 1], [318, -1]]) {
      b.beginPath(); for (let t = 0; t < 11; t += 0.25) { const r = 2 + t * 1.75; b[t ? 'lineTo' : 'moveTo'](cx + s * Math.cos(t) * r, oy + k * Math.sin(t) * r); } b.stroke();
    }
  }
  b.lineWidth = 6; line(358);
  for (let i = 0; i < 24; i++) {            // 蓮瓣
    const x = (i + 0.5) * w / 24; b.lineWidth = 4.5;
    for (const k of [1, 0.55]) { b.beginPath(); b.moveTo(x - 20 * k, 372); b.quadraticCurveTo(x - 22 * k, 372 + 66 * k, x, 372 + 92 * k); b.quadraticCurveTo(x + 22 * k, 372 + 66 * k, x + 20 * k, 372); b.stroke(); }
  }
  const src = b.getImageData(0, 0, w, h), [cc, c] = cv2(w, h), out = c.createImageData(w, h);
  const ns = new Float32Array(65 * 33).map(() => Math.random());
  const noise = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, at = (i, j) => ns[(j % 33) * 65 + (i % 64)]; const a = f * f * (3 - 2 * f), e = g * g * (3 - 2 * g); return (at(X, Y) * (1 - a) + at(X + 1, Y) * a) * (1 - e) + (at(X, Y + 1) * (1 - a) + at(X + 1, Y + 1) * a) * e; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, up = (src.data[i] - 106) / 126;
    const nz = noise(x / 32, y / 32) * 0.6 + noise(x / 8, y / 8) * 0.4, p = clamp((nz - 0.42) * 2.6, 0, 1) * (1 - up);
    const g = 0.86 + nz * 0.3;
    out.data[i] = clamp((196 + up * 50) * (1 - p) + 74 * p, 0, 255) * g; out.data[i + 1] = clamp((128 + up * 56) * (1 - p) + 138 * p, 0, 255) * g;
    out.data[i + 2] = clamp((66 + up * 30) * (1 - p) + 112 * p, 0, 255) * g; out.data[i + 3] = 255;
  }
  c.putImageData(out, 0, 0);
  const t1 = new THREE.CanvasTexture(cc); t1.colorSpace = THREE.SRGBColorSpace; const t2 = new THREE.CanvasTexture(bc);
  [t1, t2].forEach(t => { t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; });
  return [t1, t2];
}
/* 地面陣法：八卦、刻度、太極 */
function floorTex() {
  const n = 1024, [c, g] = cv2(n, n); g.translate(n / 2, n / 2); g.strokeStyle = g.fillStyle = '#ffffff';
  const ring = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); };
  ring(500, 6); ring(484, 2); ring(376, 4); ring(300, 3); ring(286, 1.5);
  for (let i = 0; i < 96; i++) { g.save(); g.rotate(i / 96 * Math.PI * 2); g.lineWidth = i % 12 ? 2 : 6; g.beginPath(); g.moveTo(0, -376); g.lineTo(0, i % 12 ? -362 : -348); g.stroke(); g.restore(); }
  TRI.forEach((t, i) => { g.save(); g.rotate(i / 8 * Math.PI * 2); t.forEach((on, k) => { const y = -398 - k * 28; if (on) g.fillRect(-52, y - 16, 104, 16); else { g.fillRect(-52, y - 16, 44, 16); g.fillRect(8, y - 16, 44, 16); } }); g.restore(); });
  for (let i = 0; i < 24; i++) { g.save(); g.rotate(i / 24 * Math.PI * 2); g.lineWidth = 3; g.beginPath(); g.moveTo(0, -300); g.lineTo(38, -340); g.lineTo(0, -346); g.lineTo(-38, -340); g.closePath(); g.stroke(); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
function stoneTex() {
  const n = 256, [c, g] = cv2(n, n), d = g.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const v = 118 + Math.random() * 46; d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0);
  g.globalAlpha = 0.4; g.filter = 'none'; for (let i = 0; i < 70; i++) { g.fillStyle = Math.random() < 0.5 ? '#4c4c4c' : '#c9c9c9'; g.beginPath(); g.arc(rnd(0, n), rnd(0, n), rnd(2, 16), 0, 7); g.globalAlpha = 0.07; g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
/* 背景：月洞門外的遠山夜色。畫在畫布上，圓心對準原子核 */
function paintBackdrop(cx, cy, rr) {
  const k = 1.5, w = Math.round(W * k), h = Math.round(H * k), [c, g] = cv2(w, h); g.scale(k, k);
  let G = g.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#16302a'); G.addColorStop(0.7, '#122821'); G.addColorStop(1, '#0e1f1a'); g.fillStyle = G; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(163,184,176,.075)'; g.lineWidth = 1.5;                                 // 牆面磚縫
  for (let y = 0, r = 0; y < H; y += 34, r++) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); for (let x = (r % 2) * 48; x < W; x += 96) { g.moveTo(x, y); g.lineTo(x, y + 34); } g.stroke(); }
  g.save(); g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.clip();
  G = g.createLinearGradient(0, cy - rr, 0, cy + rr); G.addColorStop(0, '#0c1f2a'); G.addColorStop(0.55, '#1b4a50'); G.addColorStop(1, '#3c6b5d'); g.fillStyle = G; g.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(246,243,234,${rnd(0.15, 0.75)})`; g.beginPath(); g.arc(cx + rnd(-rr, rr), cy - rr + Math.pow(Math.random(), 1.5) * rr * 1.2, rnd(0.5, 1.5), 0, 7); g.fill(); }
  [['#2c5f5e', 0.12, 0.30, 1.2], ['#1f4c49', 0.32, 0.26, 4.1], ['#153833', 0.52, 0.2, 7.7]].forEach(([col, base, amp, seed]) => {
    const yb = cy + rr * base; g.beginPath(); g.moveTo(cx - rr, cy + rr);
    for (let x = -rr; x <= rr; x += 4) { const u = x / rr; const y = Math.abs(Math.sin(u * 3.1 + seed)) * 0.6 + Math.abs(Math.sin(u * 7.3 + seed * 2)) * 0.28 + Math.abs(Math.sin(u * 17 + seed)) * 0.1; g.lineTo(cx + x, yb - y * amp * rr); }
    g.lineTo(cx + rr, cy + rr); g.closePath(); const M = g.createLinearGradient(0, yb - amp * rr, 0, yb + rr * 0.35); M.addColorStop(0, col); M.addColorStop(1, '#54806f'); g.fillStyle = M; g.fill();
  });
  G = g.createRadialGradient(cx, cy, rr * 0.1, cx, cy, rr); G.addColorStop(0, 'rgba(10,24,24,.62)'); G.addColorStop(0.62, 'rgba(10,24,24,.28)'); G.addColorStop(1, 'rgba(8,20,18,.72)'); g.fillStyle = G; g.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
  g.restore();
  const fr = (r, lw, st) => { g.lineWidth = lw; g.strokeStyle = st; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); };   // 門框
  G = g.createLinearGradient(cx - rr, cy - rr, cx + rr, cy + rr); G.addColorStop(0, '#6d8478'); G.addColorStop(0.45, '#33493f'); G.addColorStop(1, '#1c2f28');
  g.shadowColor = 'rgba(5,14,11,.8)'; g.shadowBlur = 18; fr(rr + 9, 20, G); g.shadowBlur = 0; fr(rr + 19, 2, 'rgba(255,224,102,.4)'); fr(rr - 1, 2, 'rgba(255,224,102,.45)');
  G = g.createRadialGradient(cx, H * 0.82, 20, cx, H * 0.82, H * 0.62); G.addColorStop(0, 'rgba(255,128,64,.3)'); G.addColorStop(1, 'rgba(255,128,64,0)'); g.fillStyle = G; g.fillRect(0, 0, W, H);
  G = g.createLinearGradient(0, H * 0.72, 0, H); G.addColorStop(0, 'rgba(10,24,20,0)'); G.addColorStop(1, 'rgba(10,24,20,.85)'); g.fillStyle = G; g.fillRect(0, 0, W, H);
  if (R.scene.background) R.scene.background.dispose();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; R.scene.background = t;
}
const FLAME_FS = `uniform float t,heat,hue,seed;varying vec2 vUv;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){mat2 m=mat2(.8,.6,-.6,.8);float s=n(p)*.5;p=m*p*2.03;s+=n(p)*.28;p=m*p*2.01;s+=n(p)*.15;p=m*p*2.02;return s+n(p)*.07;}
void main(){float y=vUv.y,x=(vUv.x-.5)*2.;float a=fb(vec2(x*.9+seed,y*2.2-t*1.7));
x+=(a-.47)*2.3*y;float w=.72*pow(max(1.-y,0.),.75)*smoothstep(-.22,.16,y)+.001;float d=abs(x)/w;
float q=fb(vec2(x*3.2+seed*2.,y*3.-t*2.6));float k=1.05-d*d-y*.55+(q-.5)*1.9*(.25+y);
k=smoothstep(0.,1.15,k)*smoothstep(0.,.32,y+x*x*-.1)*smoothstep(1.,.8,y)*(1.-smoothstep(.75,1.,abs(vUv.x-.5)*2.));k*=clamp(heat,0.,1.4);
vec3 hot=mix(vec3(1.,.78,.36),vec3(.75,1.,.72),hue),mid=mix(vec3(1.,.36,.08),vec3(.1,.8,.52),hue),lo=mix(vec3(.55,.08,.02),vec3(.02,.35,.3),hue);
vec3 c=mix(lo,mid,smoothstep(.05,.45,k));c=mix(c,hot,smoothstep(.45,.95,k));gl_FragColor=vec4(c,clamp(k,0.,.85));}`;

function init3D() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  stage.insertBefore(renderer.domElement, stage.firstChild);
  renderer.domElement.addEventListener('webglcontextlost', e => e.preventDefault());
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 1, 60);
  R = { renderer, scene, cam };
  /* 反射用的小環境：上方暖燈、右側青光、下方爐火 */
  const es = new THREE.Scene(); es.background = new THREE.Color('#12241f');
  const pan = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  pan('#fff1d0', 9, -5, 7, 5, 5, 3); pan('#8fe9ff', 4, 8, 2, -1, 1.6, 7); pan('#ff8a45', 5, 0, -7, 2, 6, 3); pan('#fff6e0', 3, -8, 1, 1, 1, 6); pan('#ffe2b0', 2.2, 2, 3, 9, 7, 1.2);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.03).texture; pm.dispose(); scene.environmentIntensity = 0.85;

  const key = new THREE.DirectionalLight('#fff0d6', 2.3); key.position.set(-6, 12, 8); key.target.position.set(0, 1.5, 0); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -4, near: 2, far: 26 }); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
  const rim = new THREE.DirectionalLight('#6fd8ff', 1.5); rim.position.set(8, 5, -6);
  const fireL = new THREE.PointLight('#ff7a30', 14, 9, 1.8); fireL.position.set(0, 0.75, 1.5);
  const mouthL = new THREE.PointLight('#ffa04a', 10, 7, 1.8); mouthL.position.set(0, 3.25, 0.3);
  scene.add(key, key.target, rim, fireL, mouthL, new THREE.HemisphereLight('#9fd0c4', '#2a1a10', 0.5));
  Object.assign(R, { fireL, mouthL, key });

  /* —— 丹爐 —— */
  const fz = new THREE.Group(); scene.add(fz); R.fz = fz;
  const [mapC, mapB] = bronzeMaps();
  const bronzeBody = new THREE.MeshStandardMaterial({ map: mapC, bumpMap: mapB, bumpScale: 5, metalness: 0.78, roughness: 0.4 });
  const bronze = new THREE.MeshStandardMaterial({ color: '#c58a46', metalness: 0.85, roughness: 0.34 });
  const gold = new THREE.MeshStandardMaterial({ color: '#f2c04e', metalness: 0.95, roughness: 0.24 });
  const add = (g, m, sh = true) => { const x = new THREE.Mesh(g, m); x.castShadow = sh; x.receiveShadow = true; fz.add(x); return x; };
  add(lathe([[0.02, 0.78], [0.7, 0.82], [1.32, 1.12], [1.66, 1.68], [1.6, 2.14], [1.28, 2.5], [1.1, 2.68], [1.14, 2.82]], 96, 60), bronzeBody);
  add(lathe([[1.12, 2.8], [1.3, 2.86], [1.5, 2.92], [1.56, 3.0], [1.5, 3.07], [1.36, 3.06], [1.2, 2.96], [1.06, 2.8]], 96, 28), gold);
  const inner = new THREE.Mesh(lathe([[1.22, 2.99], [1.02, 2.72], [1.15, 2.4], [0.9, 2.1], [0.02, 2.0]], 48, 16), new THREE.MeshBasicMaterial({ color: '#ff7a2a', side: THREE.DoubleSide })); fz.add(inner); R.inner = inner;
  const tor = (r, t, y, m) => { const x = add(new THREE.TorusGeometry(r, t, 12, 96), m); x.rotation.x = Math.PI / 2; x.position.y = y; return x; };
  tor(1.13, 0.055, 2.7, gold); tor(1.53, 0.035, 2.24, gold); tor(1.42, 0.04, 1.24, gold);
  /* 肩上的乳釘 */
  const studs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.062, 14, 10), gold, 32); studs.castShadow = true;
  for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; m1.makeTranslation(Math.cos(a) * 1.35, 2.43, Math.sin(a) * 1.35); studs.setMatrixAt(i, m1); } fz.add(studs);
  /* 器腹八面卦象：立體圓框＋發光的爻 */
  R.runeM = new THREE.MeshStandardMaterial({ color: '#5a2008', emissive: '#ff7a28', emissiveIntensity: 1.6, roughness: 0.5 });
  const plateM = new THREE.MeshStandardMaterial({ color: '#4a2c18', metalness: 0.7, roughness: 0.5 });
  const bar = new THREE.BoxGeometry(1, 1, 1);
  TRI.forEach((t, i) => {
    const a = Math.PI / 2 - i / 8 * Math.PI * 2 , g = new THREE.Group(); g.position.set(Math.cos(a) * 1.665, 1.76, Math.sin(a) * 1.665); g.lookAt(Math.cos(a) * 5, 1.7, Math.sin(a) * 5); fz.add(g);
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.36, 0.09, 32), plateM); pl.rotation.x = Math.PI / 2; g.add(pl);
    const rg = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.042, 10, 40), gold); rg.position.z = 0.045; g.add(rg);
    t.forEach((on, k) => { (on ? [[0, 0.36]] : [[-0.105, 0.15], [0.105, 0.15]]).forEach(([x, w]) => { const m = new THREE.Mesh(bar, R.runeM); m.scale.set(w, 0.07, 0.05); m.position.set(x, (k - 1) * 0.13, 0.062); g.add(m); }); });
    const a2 = a + Math.PI / 8;                        // 扉棱
    const fl = add(taperTube([[Math.cos(a2) * 1.44, 1.3, Math.sin(a2) * 1.44], [Math.cos(a2) * 1.7, 1.72, Math.sin(a2) * 1.7], [Math.cos(a2) * 1.55, 2.2, Math.sin(a2) * 1.55]], u => 0.03 + 0.055 * Math.sin(u * Math.PI), 14, 8), bronze); fl.receiveShadow = false;
  });
  /* 三隻獸足 */
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group(); g.rotation.y = -Math.PI / 2 + Math.PI / 3 + i * Math.PI * 2 / 3; fz.add(g);
    const part = (ge, m, x, y, z, s) => { const o = new THREE.Mesh(ge, m); o.position.set(x, y, z); if (s) o.scale.set(...s); o.castShadow = o.receiveShadow = true; g.add(o); };
    part(taperTube([[1.02, 1.28, 0], [1.46, 1.02, 0], [1.5, 0.62, 0], [1.24, 0.32, 0], [1.36, 0.1, 0]], u => 0.29 - 0.17 * Math.sin(Math.min(1, u * 1.25) * Math.PI / 2) + (u > 0.8 ? (u - 0.8) * 0.4 : 0), 26, 16), bronze, 0, 0, 0);
    const sp = new THREE.SphereGeometry(1, 18, 12);
    [-0.13, 0, 0.13].forEach(z => part(sp, gold, 1.5, 0.085, z, [0.15, 0.085, 0.06]));
    part(new THREE.TorusGeometry(0.17, 0.035, 8, 24), gold, 1.62, 0.98, 0, null);
    part(sp, gold, 1.7, 0.98, 0, [0.07, 0.07, 0.07]);
  }
  /* 兩側卷耳 */
  [-1, 1].forEach(s => {
    add(taperTube([[s * 1.3, 2.62, 0], [s * 1.75, 2.66, 0], [s * 2.06, 2.98, 0], [s * 1.98, 3.42, 0], [s * 1.66, 3.5, 0], [s * 1.6, 3.24, 0], [s * 1.78, 3.2, 0]], u => 0.125 * (1 - u * 0.62), 44, 12), gold);
    add(taperTube([[s * 1.9, 2.8, 0], [s * 2.2, 2.86, 0], [s * 2.3, 3.1, 0]], u => 0.075 * (1 - u * 0.95), 14, 10), gold);
  });
  /* 石座與陣法 */
  const st = stoneTex(); st.repeat.set(5, 5);
  const stone = new THREE.MeshStandardMaterial({ color: '#55776a', map: st, bumpMap: st, bumpScale: 1.5, roughness: 0.82, metalness: 0.05 });
  const tier = (r, h, y) => { const x = add(new THREE.CylinderGeometry(r, r + 0.12, h, 8, 1), stone, false); x.rotation.y = Math.PI / 8; x.position.y = y - h / 2; const e = add(new THREE.TorusGeometry(r * 0.985, 0.028, 6, 8), gold, false); e.rotation.x = Math.PI / 2; e.rotation.z = Math.PI / 8; e.position.y = y - 0.01; };
  tier(3.05, 0.26, 0); tier(3.6, 0.4, -0.26);
  R.floorM = new THREE.MeshBasicMaterial({ color: '#ff9a4a', alphaMap: null, map: floorTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.7, toneMapped: false });
  const fl = new THREE.Mesh(new THREE.CircleGeometry(2.72, 64), R.floorM); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.012; scene.add(fl); R.floor = fl;

  /* 火焰 */
  R.flames = [];
  const fg = new THREE.PlaneGeometry(1, 1); fg.translate(0, 0.5, 0);
  const flame = (x, y, z, w, h, g) => {
    const m = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, heat: { value: 0.5 }, hue: { value: 0 }, seed: { value: Math.random() * 20 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: FLAME_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const o = new THREE.Mesh(fg, m); o.position.set(x, y, z); o.scale.set(w, h, 1); o.userData = { w, h, g }; scene.add(o); R.flames.push(o);
  };
  [[0, 0.02, 0.5, 1.5, 1.15], [-0.55, 0.02, 0.25, 1.1, 0.95], [0.58, 0.02, 0.2, 1.1, 1.0], [-0.25, 0.02, 0.85, 0.8, 0.72], [0.35, 0.02, 0.9, 0.75, 0.66]].forEach(a => flame(...a, 0));
  [[0, 2.8, -0.55, 2.3, 1.35], [-0.5, 2.78, 0.1, 1.3, 0.95], [0.5, 2.78, 0.15, 1.3, 1.0], [0, 2.76, 0.6, 1.4, 0.72]].forEach(a => flame(...a, 1));

  /* 核子：一個球形、兩批 instance（核內、飛行中） */
  const sph = new THREE.SphereGeometry(1, 22, 15);
  const nm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, metalness: 0.0, envMapIntensity: 0.75 });
  const inst = (g, m, n) => { const x = new THREE.InstancedMesh(g, m, n); x.instanceMatrix.setUsage(THREE.DynamicDrawUsage); x.setColorAt(0, new THREE.Color(1, 1, 1)); x.instanceColor.setUsage(THREE.DynamicDrawUsage); x.count = 0; x.frustumCulled = false; scene.add(x); return x; };
  R.nm = inst(sph, nm, 330); R.fm = inst(sph, nm, 420);
  R.em = inst(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25, emissive: '#1c86b8', emissiveIntensity: 1.1 }), 160);
  /* 電子殼層軌道 */
  R.rings = [];
  const tilt = [[0.42, 0.2], [-0.5, 0.35], [0.28, -0.5], [-0.32, -0.32], [0.5, 0.06], [-0.18, 0.46], [0.16, -0.16]];
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.0062, 6, 120), new THREE.MeshBasicMaterial({ color: '#7fdcff', transparent: true, opacity: 0, depthWrite: false }));
    m.geometry.rotateX(Math.PI / 2); m.userData = { q: new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt[i][0], 0, tilt[i][1])), r: 0.8, rt: 0.8, op: 0, w: (i % 2 ? -1 : 1) * (1.5 - i * 0.14) }; m.visible = false; scene.add(m); R.rings.push(m);
  }
  /* 三個材料甕 */
  R.vats = {};
  VK.forEach((k, vi) => {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); scene.add(g);
    const vm = new THREE.MeshStandardMaterial({ map: mapC, bumpMap: mapB, bumpScale: 3, metalness: 0.75, roughness: 0.4 });
    const o = (ge, m) => { const x = new THREE.Mesh(ge, m); body.add(x); return x; };
    o(lathe([[0.02, -0.86], [0.42, -0.84], [0.5, -0.74], [0.4, -0.64], [0.7, -0.42], [0.88, -0.06], [0.84, 0.18], [0.78, 0.26]], 48, 40), vm);
    const rm = o(new THREE.TorusGeometry(0.8, 0.075, 12, 48), new THREE.MeshStandardMaterial({ color: COL[k], metalness: 0.55, roughness: 0.28, emissive: COL[k], emissiveIntensity: 0.28 })); rm.rotation.x = Math.PI / 2; rm.position.y = 0.28;
    const ds = o(new THREE.CircleGeometry(0.76, 32), new THREE.MeshBasicMaterial({ color: c1.set(COL[k]).multiplyScalar(0.22).clone() })); ds.rotation.x = -Math.PI / 2; ds.position.y = 0.16;
    const bs = k === 'e' ? 0.15 : 0.25, list = [];
    const lay = k === 'e' ? [[12, 0.6, 0.24], [8, 0.38, 0.4], [4, 0.17, 0.56], [1, 0, 0.7]] : [[7, 0.5, 0.26], [4, 0.27, 0.56], [1, 0, 0.8]];
    lay.forEach(([n, r, y], li) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + li * 0.5; list.push([Math.cos(a) * r, y, Math.sin(a) * r]); } });
    const im = new THREE.InstancedMesh(sph, k === 'e' ? R.em.material : nm, list.length);
    list.forEach((p, i) => { m1.makeScale(bs, bs, bs).setPosition(...p); im.setMatrixAt(i, m1); im.setColorAt(i, k === 'p' ? CP : k === 'n' ? CN : CE); }); body.add(im);
    im.frustumCulled = false;
    R.vats[k] = { g, body, im, pop: 0, i: vi };
  });
  /* 光點（電子暈、火星、拖尾共用一批） */
  const MAX = R.pmax = 1500, pg = new THREE.BufferGeometry();
  R.pa = new Float32Array(MAX * 3); R.pb = new Float32Array(MAX * 4); R.ps = new Float32Array(MAX);
  pg.setAttribute('position', new THREE.BufferAttribute(R.pa, 3).setUsage(THREE.DynamicDrawUsage)); pg.setAttribute('col', new THREE.BufferAttribute(R.pb, 4).setUsage(THREE.DynamicDrawUsage)); pg.setAttribute('size', new THREE.BufferAttribute(R.ps, 1).setUsage(THREE.DynamicDrawUsage));
  R.pts = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: { k: { value: 500 } }, vertexShader: 'attribute vec4 col;attribute float size;uniform float k;varying vec4 c;void main(){c=col;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(size*k/-m.z,420.);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);a=a*a*.75+smoothstep(.34,.0,d)*.6;gl_FragColor=vec4(c.rgb,a*c.a);}', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  R.pts.frustumCulled = false; scene.add(R.pts);
  /* 衝擊波（球殼＋光環） */
  R.shock = [0, 1, 2, 3, 4, 5].map(() => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color() }, a: { value: 0 } }, vertexShader: 'varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=1.-abs(dot(n,normalize(-p.xyz)));gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;uniform float a;varying float f;void main(){gl_FragColor=vec4(c,a*(pow(f,3.5)+.05));}', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 90), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); r.geometry.rotateX(Math.PI / 2);
    m.visible = r.visible = false; scene.add(m, r); return { m, r, on: false };
  });
  initRays(scene);
}
/* ═════════ 輻射特效 ═════════
   規則：畫成「粒子」的東西，種類和數量完全照 Furnace.decay（一次 α 衰變就只有一個 α 粒子），每顆粒子後面接一條直的光尾。
   γ（波浪線）只出現在確定會有的地方：分裂的瞬間、正電子和電子互相消滅（剛好兩道、方向相反）。
   射程：α 很快停下、β 明顯比較遠、中子和 γ 穿出畫面。閃光、光芒、衝擊波、震動、爐口火花是特效，不代表粒子。
   光尾共用一個 instanced 緞帶（一次 draw call）。形狀 sh：0 直線、2 波浪。 */
const RMAX = 320, rays = [], emitters = [], smokes = [], SMAX = 70;
const calmFx = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
let radG = 0, flashA = 0, flashT = 9, flashK = 0, trefT = 9, trefK = 0, noteOn = null;
function initRays(scene) {
  const SEG = 56, g = new THREE.InstancedBufferGeometry(), v = [], ix = [];
  for (let i = 0; i <= SEG; i++) { v.push(i / SEG, -1, 0, i / SEG, 1, 0); if (i < SEG) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix);
  const at = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(RMAX * k), k).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  R.ra = { o: at('iO', 3), d: at('iD', 3), a: at('iA', 4), c: at('iC', 4), p: at('iP', 3) }; g.instanceCount = 0;
  R.rays = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 iO,iD,iP;attribute vec4 iA,iC;varying vec2 u;varying vec4 c;varying float sh;
void main(){float s=position.x,L=iA.x-iA.y*(1.-s),d=max(L,0.);sh=iA.w;u=vec2(s,position.y);c=iC;
vec4 q=modelViewMatrix*vec4(iO+iD*d,1.);vec3 t=normalize((modelViewMatrix*vec4(iD,0.)).xyz),e=normalize(-q.xyz),n=normalize(cross(t,e));
float k=iP.y,f=iP.x,A=iP.z*min(1.,d*.7),a=k*d-f;vec3 T=t;
if(sh>1.){q.xyz+=A*sin(a)*n;T=t+A*k*cos(a)*n;}
vec3 w=normalize(cross(normalize(T),e));float W=iA.z*(sh<.5?mix(.12,1.,s*s*(3.-2.*s)):1.);
q.xyz+=w*position.y*W;gl_Position=projectionMatrix*q;}`,
    fragmentShader: `varying vec2 u;varying vec4 c;varying float sh;
void main(){float v=abs(u.y),g=(1.-v)*(1.-v),h=1.-smoothstep(.1,.42,v),l;
if(sh<.5)l=smoothstep(0.,.4,u.x)*(1.-smoothstep(.93,1.,u.x));
else l=smoothstep(0.,.22,u.x)*(1.-smoothstep(.78,1.,u.x));
vec3 k=mix(c.rgb,vec3(1.,.98,.92),h*h*.55);gl_FragColor=vec4(k,clamp(g*.75+h*.75,0.,1.)*l*c.a);}` }));
  R.rays.frustumCulled = false; R.rays.renderOrder = 3; scene.add(R.rays);
  /* 單次閃光、綠色輝光、☢ 標誌：三張永遠面向鏡頭的圖 */
  const [gc, gx] = cv2(256, 256), G = gx.createRadialGradient(128, 128, 0, 128, 128, 128);
  G.addColorStop(0, 'rgba(255,255,255,1)'); G.addColorStop(0.18, 'rgba(255,255,255,.62)'); G.addColorStop(0.5, 'rgba(255,255,255,.2)'); G.addColorStop(1, 'rgba(255,255,255,0)'); gx.fillStyle = G; gx.fillRect(0, 0, 256, 256);
  const [tc, tx] = cv2(512, 512); tx.translate(256, 256); tx.fillStyle = tx.strokeStyle = '#fff'; tx.shadowColor = '#fff'; tx.shadowBlur = 16;
  tx.beginPath(); tx.arc(0, 0, 36, 0, 7); tx.fill();
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + Math.PI / 3 + i * Math.PI * 2 / 3, w = Math.PI / 6; tx.beginPath(); tx.arc(0, 0, 184, a - w, a + w); tx.arc(0, 0, 58, a + w, a - w, true); tx.closePath(); tx.fill(); }
  tx.lineWidth = 9; tx.beginPath(); tx.arc(0, 0, 222, 0, 7); tx.stroke();
  const [lc, lx] = cv2(512, 512); lx.translate(256, 256);                  // 光芒：寬而柔的光束，和細長的粒子尾巴分得開
  for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + rnd(-0.12, 0.12), w = rnd(0.07, 0.17), L = rnd(170, 254); for (let j = 1; j <= 7; j++) { const q = lx.createRadialGradient(0, 0, 0, 0, 0, L); q.addColorStop(0, 'rgba(255,255,255,.17)'); q.addColorStop(1, 'rgba(255,255,255,0)'); lx.fillStyle = q; lx.beginPath(); lx.moveTo(0, 0); lx.arc(0, 0, L, a - w * j / 7, a + w * j / 7); lx.closePath(); lx.fill(); } }
  const bill = (c, col, order, dt) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: col, transparent: true, opacity: 0, depthWrite: false, depthTest: dt, blending: THREE.AdditiveBlending, toneMapped: false })); m.position.copy(C0); m.visible = false; m.renderOrder = order; scene.add(m); return m; };
  R.glow = bill(gc, '#3fe06a', 0, true); R.flash = bill(gc, '#ffc27a', 4, false); R.tref = bill(tc, '#c8ff5a', 5, false); R.sun = bill(lc, '#ffd9a0', 0, false);
  /* 煙：一般混色，不發光 */
  const sg = new THREE.BufferGeometry(); R.sa = new Float32Array(SMAX * 3); R.sb = new Float32Array(SMAX * 4); R.ss = new Float32Array(SMAX);
  sg.setAttribute('position', new THREE.BufferAttribute(R.sa, 3).setUsage(THREE.DynamicDrawUsage)); sg.setAttribute('col', new THREE.BufferAttribute(R.sb, 4).setUsage(THREE.DynamicDrawUsage)); sg.setAttribute('size', new THREE.BufferAttribute(R.ss, 1).setUsage(THREE.DynamicDrawUsage)); sg.setDrawRange(0, 0);
  R.smoke = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: R.pts.material.uniforms, vertexShader: R.pts.material.vertexShader, fragmentShader: 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(c.rgb*(.75+.5*(1.-gl_PointCoord.y)),a*a*(3.-2.*a)*c.a);}', transparent: true, depthWrite: false }));
  R.smoke.frustumCulled = false; R.smoke.renderOrder = 1; scene.add(R.smoke);
}
/* 往畫面四周的方向：少往正下方（會被爐身擋住） */
function rayDir() { let a; do { a = Math.random() * 6.283; } while (Math.sin(a) < -0.62 && Math.random() < 0.75); const z = rnd(-0.3, 0.45), k = Math.sqrt(1 - z * z); return new THREE.Vector3(Math.cos(a) * k, Math.sin(a) * k, z); }
const RAYC = { alpha: [1, 0.66, 0.16], p: [1, 0.4, 0.16], n: [0.86, 0.92, 0.96], e: [0.2, 0.7, 1], ep: [1, 0.4, 0.68], nu: [0.5, 0.58, 0.55], g: [0.62, 1, 0.42] };
/* 光尾：粗細、長度 */
const TAIL = { alpha: [0.5, 3.2], p: [0.24, 3], n: [0.2, 6], e: [0.17, 5], ep: [0.17, 4], nu: [0.05, 5] };
function tail(kind, f, w = 1) { if (rays.length < RMAX) rays.push({ fl: f, o: f.p.clone(), d: f.v.clone().normalize(), sh: 0, w: TAIL[kind][0] * w, len: TAIL[kind][1], c: RAYC[kind], kk: 0, am: 0, f: 0, t: 0, fade: 0, al: kind === 'nu' ? 0.45 : 1 }); }
/* 各種粒子的射程（只表示誰比較遠，不照比例）：α 短、β 中、其他穿出畫面 */
function rangeOf(kind) { const side = R.right * 0.86; return kind === 'alpha' ? 2.75 * reach() : kind === 'p' ? 3 * reach() : kind === 'e' ? Math.min(5.7, side) : kind === 'ep' ? Math.min(4.3, side * 0.78) : R.far * 1.35; }
function shoot(kind, from, dir, o = {}) {
  const out = kind === 'n' || kind === 'nu', life = o.life || (out ? 1.25 : kind === 'ep' ? 1.25 : kind === 'e' ? 1.7 : 2.4), drag = out ? 0 : kind === 'ep' ? 0.9 : 1.7, L = o.range || rangeOf(kind);
  const f = eject(kind === 'alpha' ? 'p' : kind, from, dir, drag ? L * drag / (1 - Math.exp(-drag * life)) : L / life, { life, drag, trail: 0, r: { n: Math.max(nucS, 0.2), p: Math.max(nucS, 0.2), e: 0.19, ep: 0.19, nu: 0.07 }[kind], glow: kind === 'nu' ? 0.4 : 1, end: o.end, ...o.x });
  if (!o.noTail) tail(kind, f); return f;
}
/* γ：波浪線，穿出畫面 */
function gamma(at, dir) { rays.push({ o: at.clone(), d: dir.clone().normalize(), sh: 2, w: 0.13, len: 4.6, c: RAYC.g, kk: 3.4, am: 0.25, f: rnd(0, 6), t: 0, L: 1.25, far: R.far * 1.35, al: 1 }); }
/* 正電子遇到電子，互相消滅，變成兩道方向相反的 γ */
function annihilate(p) {
  const at = p.clone(), d = new THREE.Vector3(-0.5, 0.86, 0.12).normalize(); gamma(at, d); gamma(at, d.clone().negate());
  label(tr('和電子互相消滅 → 2 道 γ', 'meets an electron → 2 γ rays'), '#b6ff8a', () => at, 1.5);
  spark(at.x, at.y, at.z, 0, 0, 0, 0.5, 2.4, [1, 0.72, 0.86]); shock(at, 0.9, 0.5, 'pink', false, 0.7);
}
/* 一次事件的聲勢：閃光、光芒、衝擊波、震動、☢、爐口的火花和煙。全部不是粒子。plain＝和輻射無關（失敗的配方） */
function spectacle(k, o = {}) {
  if (!R) return; const at = (o.at || C0).clone(), big = k > 1.2, lite = k < 0.7, gl = o.plain ? 'gold' : 'rad';
  if (big) playBoom();
  [R.flash, R.tref, R.sun].forEach(m => m.position.copy(at)); if (!o.plain) { radG = Math.max(radG, big ? 1.3 : lite ? 0.5 : 0.9); trefT = 0; trefK = big ? 1 : lite ? 0.35 : 0.6; }
  flashT = 0; flashK = (big ? 0.85 : lite ? 0.25 : 0.5) * (calmFx ? 0.3 : 1); sunK = big ? 1 : lite ? 0.45 : 0.75; sunA = Math.random() * 6; boomL = Math.max(boomL, k);
  shake = calmFx ? 0 : Math.max(shake, big ? 0.3 : lite ? 0.05 : 0.13);
  shock(at, big ? 8.5 : lite ? 2.8 : 4.4, big ? 1.5 : 1, 'gold', true, 1, 0.25);
  if (big) { shock(at, 6.8, 2.1, gl, true, 0.95, 0.35); shock(at, 5, 2.6, 'coral', true, 0.9, 0.7); shock(new THREE.Vector3(0, 0.12, 0), 6, 1.7, gl, true, 0.7); emitters.push({ t: 0, dur: 1.9 }); }
  for (let i = 0; i < (big ? 190 : lite ? 24 : 70); i++) { const a = Math.random() * 6.28, q = Math.random(), v = big ? 1 : 0.7; spark(Math.cos(a) * q, 3, Math.sin(a) * q, Math.cos(a) * rnd(0.4, 3) * v, rnd(3, 8.2) * v, Math.sin(a) * rnd(0.3, 2.2) * v, rnd(1, 2.4), rnd(0.07, 0.17), i % 3 ? RGB.fire : RGB.gold, -4.6, 0.4); }
  if (big) for (let i = 0; i < 45; i++) { const a = Math.random() * 6.28, q = rnd(0.2, 1); spark(Math.cos(a) * q, 3.1, Math.sin(a) * q, Math.cos(a) * rnd(0.3, 1.6), rnd(0.5, 2.2), Math.sin(a) * 0.6, rnd(2.4, 3.8), rnd(0.08, 0.15), RGB.gold, 0.12, 0.9); }
}
let sunK = 0, sunA = 0;
/* 等待衰變的原子核什麼都不放出，只會發光、顫動（示意「不穩定」） */
function warn() {
  const on = ['long', 'short', 'decay', 'after', 'boil'].includes(phase) && nuc.length, i = on ? F.lookup(S.Z, S.N) : null, hot = !!(i && i.kind !== 'stable' && i.modes.length);
  if (hot) radG = Math.max(radG, (phase === 'boil' ? 0.55 : 0.28) + 0.08 * Math.sin(T * 2.4));
  const show = hot || (rays.length > 0 && !rays.quiet); if (show !== noteOn) { noteOn = show; $('.fz-note').classList.toggle('on', show); }
}
function updateFx(dt) {
  warn();
  for (let i = emitters.length - 1; i >= 0; i--) {
    const e = emitters[i]; e.t += dt; if (e.t >= e.dur) { emitters.splice(i, 1); continue; }
    if (Math.random() < dt * 34 && smokes.length < SMAX) { const a = Math.random() * 6.28; smokes.push({ x: Math.cos(a) * 0.7, y: 3.0, z: Math.sin(a) * 0.5, vx: Math.cos(a) * rnd(0.3, 1.5), vy: rnd(1, 2.4), t: 0, L: rnd(1.7, 2.8), s: rnd(0.9, 1.6) }); }
  }
  const A = R.ra; let n = 0;
  for (let i = rays.length - 1; i >= 0; i--) {
    const q = rays[i]; q.t += dt; if (q.fl && q.fl.t >= q.fl.life) q.fade += dt / 0.45; if (q.fl ? q.fade >= 1 : q.t >= q.L) { rays[i] = rays[rays.length - 1]; rays.pop(); }
  }
  for (const q of rays) {
    let h, al = q.al; if (q.fl) { h = v1.copy(q.fl.p).sub(q.o).length(); al *= (1 - q.fade) * clamp((q.fl.life - q.fl.t) / 0.7 + 0.25, 0, 1); } else { const u = q.t / q.L; h = q.far * u; }
    const len = Math.min(q.len, h) + 0.02;
    A.o.setXYZ(n, q.o.x, q.o.y, q.o.z); A.d.setXYZ(n, q.d.x, q.d.y, q.d.z); A.a.setXYZW(n, h + 0.02, len, q.w, q.sh); A.c.setXYZW(n, q.c[0], q.c[1], q.c[2], al); A.p.setXYZ(n, q.f + T * 9, q.kk, q.am); n++;
  }
  R.rays.geometry.instanceCount = n; R.rays.visible = n > 0; for (const k in A) A[k].needsUpdate = true;
  let m = 0;
  for (let i = smokes.length - 1; i >= 0; i--) { const q = smokes[i]; q.t += dt; if (q.t >= q.L) { smokes.splice(i, 1); continue; } q.vx *= Math.exp(-dt * 0.9); q.x += q.vx * dt; q.y += q.vy * dt; const u = q.t / q.L; R.sa.set([q.x, q.y, q.z], m * 3); R.sb.set([0.26, 0.36, 0.3, 0.42 * Math.min(1, u * 6) * (1 - u)], m * 4); R.ss[m++] = q.s * (1 + u * 1.7); }
  const sg = R.smoke.geometry; sg.setDrawRange(0, m); if (m) for (const k of ['position', 'col', 'size']) sg.attributes[k].needsUpdate = true;
  /* 每次事件只亮一下：0.07 秒升起、約 0.8 秒退去 */
  flashT += dt; flashA = flashT < 0.07 ? flashT / 0.07 : Math.max(0, 1 - (flashT - 0.07) / 0.8); flashA *= flashA * flashK;
  const face = (o, sc, al) => { o.visible = al > 0.005; o.material.opacity = al; o.scale.setScalar(sc); o.quaternion.copy(R.cam.quaternion); };
  face(R.flash, R.far * 2.1, flashA); radG *= Math.exp(-dt * 0.85); face(R.glow, 5 + 5 * Math.min(1, radG), Math.min(0.34, radG * 0.4));
  { const w = Math.min(1, flashT / 1.3); face(R.sun, R.far * (1.1 + 1.1 * w), sunK * (1 - w) * (1 - w) * Math.min(1, flashT * 14)); R.sun.rotateZ(sunA + flashT * 0.25); }
  trefT += dt; const u = trefT / (trefK > 0.8 ? 1.7 : 1.1); face(R.tref, (0.6 + (trefK > 0.8 ? 5.6 : 3.2) * (1 - Math.pow(1 - Math.min(1, u), 3))), u < 1 ? 0.8 * trefK * Math.min(1, u * 8) * (1 - u) : 0);
}
function clearFx() {
  stopBoom();
  flyers.length = rays.length = emitters.length = smokes.length = sparks.length = 0; radG = 0; flashT = trefT = 9; sunK = 0; shake = boomL = flameHue = 0; labs.forEach(l => l.el.remove()); labs.length = 0;
  if (R) R.shock.forEach(x => { x.on = x.m.visible = x.r.visible = false; });
}
function resize() {
  if (!R) return; const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  const pr = Math.min(2, (window.devicePixelRatio || 1) * zoomOf());
  if (w === W && h === H && pr === R.pr) return; W = w; H = h; R.pr = pr;
  R.renderer.setPixelRatio(pr); R.renderer.setSize(w, h, false);
  const cs = getComputedStyle(root), l = parseFloat(cs.getPropertyValue('--l')), r = parseFloat(cs.getPropertyValue('--r'));
  const view = parseFloat(cs.getPropertyValue('--view')) || 0, mid = w - l - r, cx = l + mid / 2, ppu = Math.min((view || h) / 7.95, mid / 4.35), tn = Math.tan(R.cam.fov * Math.PI / 360), D = h / (2 * tn * ppu), pit = 0.25;
  R.cam.aspect = w / h; R.cam.setViewOffset(w, h, w / 2 - cx, view ? (h - view) / 2 : 0, w, h);   // 手機：--view＝丹爐可用的上方高度，畫面往上移
  const ty = 3.42;
  R.camP = new THREE.Vector3(0, ty + Math.sin(pit) * D, Math.cos(pit) * D); R.camT = new THREE.Vector3(0, ty, 0);
  R.cam.position.copy(R.camP); R.cam.lookAt(R.camT); R.cam.updateMatrixWorld(); R.cam.updateProjectionMatrix();
  R.maxR = clamp(mid / ppu / 2 - 0.1, 1.9, 3.05); R.ppu = ppu; R.right = (w - cx) / ppu; R.far = Math.max(w - cx, cx, h * 0.75) / ppu * 1.05;
  R.pts.material.uniforms.k.value = h * pr / (2 * tn);
  const sr = stage.getBoundingClientRect(), z = zoomOf();
  VK.forEach(k => {
    const b = $(`.fz-vat[data-k=${k}] .fz-slot`).getBoundingClientRect(), V = R.vats[k], d = D * 0.72;
    const px = (b.left - sr.left + b.width / 2) / z, py = (b.top - sr.top + b.height / 2) / z, bw = b.width / z, bh = b.height / z;
    v1.set(px / w * 2 - 1, 1 - py / h * 2, 0.5).unproject(R.cam).sub(R.cam.position).normalize();
    R.cam.getWorldDirection(v2); V.g.position.copy(R.cam.position).addScaledVector(v1, d / v1.dot(v2));
    const pu = h / (2 * tn * d); V.s = Math.min(bw / 2.05, bh / 2.1, 62) / pu; V.g.scale.setScalar(V.s);
    const zz = v3.copy(R.cam.position).sub(V.g.position).normalize().clone(), yy = new THREE.Vector3().setFromMatrixColumn(R.cam.matrixWorld, 1).addScaledVector(zz, -zz.dot(v2.setFromMatrixColumn(R.cam.matrixWorld, 1))).normalize(), xx = yy.clone().cross(zz);
    V.g.quaternion.setFromRotationMatrix(m1.makeBasis(xx, yy, zz)).multiply(q1.setFromAxisAngle(v2.set(1, 0, 0), 0.36));
  });
  v1.set(0, C0Y, 0).project(R.cam); paintBackdrop((v1.x + 1) / 2 * w, (1 - v1.y) / 2 * h, Math.min(mid / 2 - 14, h * 0.4));
  R.renderer.shadowMap.needsUpdate = true;
}

/* ═════════ 時間排程（跟著主迴圈走，分頁關掉就暫停） ═════════ */
let tasks = [];
const tween = (dur, fn) => new Promise(res => tasks.push({ t: 0, dur, fn, res }));
const wait = s => tween(s, null);
const until = f => new Promise(res => tasks.push({ until: f, res }));
const ease = u => u * u * (3 - 2 * u);

/* ═════════ 粒子 ═════════ */
/* 依能階順序填電子，再按主殼層加總（K：2,8,8,1） */
const ORDER = [[1, 2], [2, 2], [2, 6], [3, 2], [3, 6], [4, 2], [3, 10], [4, 6], [5, 2], [4, 10], [5, 6], [6, 2], [4, 14], [5, 10], [6, 6], [7, 2], [5, 14], [6, 10], [7, 6]];
function shells(E) { const s = [0, 0, 0, 0, 0, 0, 0]; for (const [n, c] of ORDER) { const k = Math.min(E, c); s[n - 1] += k; E -= k; if (!E) break; } s[6] += E; return s; }
function layoutEls() {
  const sh = shells(els.length); let i = 0, used = 0;
  sh.forEach((c, k) => { if (c) used = k + 1; for (let j = 0; j < c; j++) { const e = els[i++]; e.k = k; e.at = j / c * Math.PI * 2; } });
  if (!R) return;
  const r0 = targetNucR() + 0.46, st = used > 1 ? Math.min(0.72, (R.maxR - r0) / (used - 1)) : 0;
  R.rings.forEach((m, k) => { m.userData.rt = r0 + st * k; m.userData.on = k < used; });
}
const targetNucR = () => (nuc.length ? 0.33 * Math.pow(nuc.length, 0.235) : 0.3);
function wakeNuc() { calm = 0; }
const newNucleon = (t, x, y, z) => ({ t, x, y, z, m: t === 'p' ? 0 : 1, g: 0, gl: 0, ao: 1, ph: Math.random() * 6.28 });
function addNucleon(t) {
  const n = nuc.length, r = 1.15 * Math.cbrt(n + 1) + 0.8, a = Math.random() * 6.28, u = rnd(-1, 1), s = Math.sqrt(1 - u * u);
  const o = newNucleon(t, r * s * Math.cos(a), r * u, r * s * Math.sin(a)); o.gl = 0.7; nuc.push(o);
  if (n > 3) { const j = nuc[Math.floor(Math.random() * n)]; if (j.t !== o.t && Math.random() < 0.75) { const q = j.t; j.t = o.t; o.t = q; o.m = o.t === 'p' ? 0 : 1; } }   // 和裡面的交換，讓質子中子混勻
  wakeNuc();
}
function toWorld(o, out) { return out.set(o.x, o.y, o.z).multiplyScalar(nucS).applyQuaternion(atomQ).add(C0); }
function vatPos(k, out) { const V = R.vats[k]; return out.copy(V.g.position).add(v3.set(0, V.s * 0.7, 0)); }
function launch(k, delay) {
  if (!R) return;
  flights.push({ k, t: -delay, dur: 0.95 + rnd(0, 0.1), j: [rnd(-0.35, 0.35), rnd(-0.2, 0.2), rnd(-0.3, 0.3)], started: false });
}
function flightPath(f) {
  const a = vatPos(f.k, new THREE.Vector3());
  f.c = new THREE.CatmullRomCurve3([a, new THREE.Vector3(a.x * 0.55, Math.max(a.y, 4.2) + 0.9 + f.j[1], a.z * 0.55 + 0.4), new THREE.Vector3(-0.35 + f.j[0], 3.7, 0.75 + f.j[2]), new THREE.Vector3(f.j[0] * 0.8, 3.12, f.j[2]), new THREE.Vector3(0, 4.1, 0.2), C0.clone()], false, 'centripetal');
}
function landed(f) { if (f.k === 'e') { els.push({ k: 0, at: 0, a: Math.random() * 6.28, p: C0.clone(), gl: 1 }); layoutEls(); } else { addNucleon(f.k); layoutEls(); } }
function spark(x, y, z, vx, vy, vz, life, size, col, g = 0, drag = 0.6) { if (sparks.length < 900) sparks.push({ x, y, z, vx, vy, vz, l: life, L: life, s: size, c: col, g, d: drag }); }
const RGB = { fire: [1, 0.5, 0.16], gold: [1, 0.82, 0.32], jade: [0.3, 0.95, 0.66], rad: [0.45, 1, 0.32], blue: [0.3, 0.8, 1], coral: [1, 0.42, 0.24], grey: [0.7, 0.8, 0.8], pink: [1, 0.5, 0.68] };
function shock(p, to, dur, col, ring = true, al = 0.9, tilt = 0) { if (!R) return; const s = R.shock.find(x => !x.on) || R.shock[0]; Object.assign(s, { on: true, t: 0, dur, to, al, ring }); s.m.position.copy(p); s.r.position.copy(p); s.r.rotation.set(tilt * 1.32, 0, tilt * 0.12); s.m.material.uniforms.c.value.setRGB(...RGB[col]); s.r.material.color.setRGB(...RGB[col]); }
function label(html, col, get, life) {
  const el = document.createElement('div'); el.className = 'fz-lab'; el.innerHTML = html; el.style.color = col; el.style.opacity = 0; labels.appendChild(el);
  labs.push({ el, get, t: 0, life, w: 0 });
}
/* 射出去的東西：kind p/n/e/ep/nu */
function eject(kind, from, dir, sp, o = {}) {
  const f = { kind, p: from.clone(), v: dir.clone().normalize().multiplyScalar(sp), t: 0, life: o.life || 2.1, drag: o.drag === undefined ? 1.5 : o.drag, m: kind === 'n' ? 1 : 0, r: o.r || (kind === 'p' || kind === 'n' ? nucS : kind === 'nu' ? 0.05 : 0.1), glow: o.glow === undefined ? 1 : o.glow, trail: o.trail === undefined ? 1 : o.trail, end: o.end };
  flyers.push(f); return f;
}
function pickNear(type, dirW, n) {        // 靠近指定方向表面的核子
  v1.copy(dirW).normalize().applyQuaternion(q1.copy(atomQ).invert()); const d = v1.clone();
  return nuc.filter(o => o.t === type).sort((a, b) => (b.x * d.x + b.y * d.y + b.z * d.z) - (a.x * d.x + a.y * d.y + a.z * d.z)).slice(0, n);
}
function takeOut(o) { const i = nuc.indexOf(o); if (i >= 0) nuc.splice(i, 1); wakeNuc(); }

/* 直接擺好一組配方（回到剛才的配方、測試用） */
function populate(z, n, e) {
  Object.assign(S, { Z: z, N: n, E: e }); nuc.length = 0; els.length = 0; flights.length = 0;
  const kinds = []; for (let i = 0; i < z + n; i++) kinds.push(i < z ? 'p' : 'n'); for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  kinds.forEach((t, i) => { const r = 1.5 * Math.cbrt(i + 0.5), a = i * 2.39996, u = rnd(-1, 1), s = Math.sqrt(1 - u * u); nuc.push(newNucleon(t, r * s * Math.cos(a), r * u, r * s * Math.sin(a))); });
  for (let i = 0; i < e; i++) els.push({ k: 0, at: 0, a: Math.random() * 6.28, p: C0.clone(), gl: 1 });
  layoutEls(); wakeNuc(); paintAll();
}

/* ═════════ 衰變動畫 ═════════ */
const DL = new THREE.Vector3(-0.9, 0.42, 0.45), DR = new THREE.Vector3(0.88, 0.5, 0.45), DD = new THREE.Vector3(0.86, -0.5, 0.3), DD2 = new THREE.Vector3(-0.86, -0.5, 0.3), DU = new THREE.Vector3(-0.35, 0.75, 0.55);
const reach = () => (R ? R.maxR / 3 : 1);
const LAB = { alpha: 'α', e: 'e⁻', ep: 'e⁺', nu: 'ν', p: 'p', n: 'n' };
function emitLabel(kind, f) {
  const names = { alpha: ['α 粒子', 'α particle'], e: ['電子', 'electron'], ep: ['正電子', 'positron'], nu: ['微中子', 'neutrino'], anu: ['反微中子', 'antineutrino'], p: ['質子', 'proton'], n: ['中子', 'neutron'] };
  const c = { alpha: '#ffe066', e: COL.e, ep: COL.ep, nu: '#a3b8b0', anu: '#a3b8b0', p: COL.p, n: '#d3dcde' }[kind];
  label(kind === 'alpha' ? tr(...names[kind]) : `${LAB[kind] ? LAB[kind] + ' ' : ''}${tr(...names[kind])}`, c, () => f.p, Math.max(1.6, f.life));
}
async function convert(type, count, dir) {     // 中子↔質子，先發亮再變色
  const picks = pickNear(type, dir, count); wakeNuc();
  await tween(0.45, u => picks.forEach(o => { o.gl = u * 1.2; o.big = u; }));
  picks.forEach(o => { o.t = type === 'n' ? 'p' : 'n'; });
  await tween(0.4, u => picks.forEach(o => { o.gl = 1.2; o.big = 1; }));
  picks.forEach(o => { o.big = 0; });
  const o = picks[0]; return o ? toWorld(o, new THREE.Vector3()) : C0.clone();
}
function throwNucleons(type, count, dir) {
  pickNear(type, dir, count).forEach((o, i) => { const w = toWorld(o, new THREE.Vector3()); takeOut(o); const f = shoot(type, w, dir.clone().add(v1.set(0, (i - (count - 1) / 2) * 0.55, 0))); if (!i) emitLabel(type, f); });
}
async function animDecay(s, k) {      // k：爆的力道
  const w0 = wob; await tween(0.45, u => { wob = Math.max(w0, u * 0.22); heatTo = 1 + u * 0.4; });
  if (s.mode === 'SF') return animFission(s, k);
  if (s.mode === 'A') {
    const c = new THREE.Vector3(), list = [...pickNear('p', DR, 2), ...pickNear('n', DR, 2)]; list.forEach(o => c.add(toWorld(o, v1))); c.multiplyScalar(1 / list.length);
    list.forEach(takeOut); const off = [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]], rr = Math.max(nucS, 0.19);
    let lead; list.forEach((o, i) => { const f = shoot('alpha', c.clone().add(v1.set(...off[[0, 2, 1, 3][i]]).multiplyScalar(rr * 0.62)), DR, { noTail: true, x: { r: rr } }); f.kind = o.t; f.m = o.t === 'n' ? 1 : 0; if (!i) lead = f; });
    const mid = eject('nu', c, DR, lead.v.length(), { life: lead.life, drag: lead.drag, trail: 0, glow: 0, r: 0.001 }); tail('alpha', mid); emitLabel('alpha', mid); spectacle(k);
  } else if (/^2?B-$/.test(s.mode)) {
    const c = s.mode === 'B-' ? 1 : 2, w = await convert('n', c, new THREE.Vector3(0.3, 0.1, 1)); spectacle(k);
    for (let i = 0; i < c; i++) { const f = shoot('e', w, i ? DD2 : DD), g = shoot('nu', w, i ? DU : DL); if (!i) { emitLabel('e', f); emitLabel('anu', g); } }
  } else if (/^2?B\+$/.test(s.mode)) {
    const c = s.mode === 'B+' ? 1 : 2, w = await convert('p', c, new THREE.Vector3(0.3, 0.1, 1)); spectacle(k);
    for (let i = 0; i < c; i++) { const f = shoot('ep', w, i ? DD2 : DD, { end: annihilate }), g = shoot('nu', w, i ? DU : DL); if (!i) { emitLabel('ep', f); emitLabel('nu', g); } }
  } else if (s.mode === 'EC') {
    const e = els.length ? els.shift() : null, a = e ? e.p.clone() : DR.clone().multiplyScalar(2).add(C0), f = { kind: 'e', p: a.clone(), v: new THREE.Vector3(), t: 0, life: 99, drag: 0, m: 0, r: 0.1, glow: 1.4, trail: 1 };
    flyers.push(f); label(`e⁻ ${tr('掉進原子核', 'falls in')}`, COL.e, () => f.p, 1.2); layoutEls();
    await tween(1.05, u => { const q = u * u; f.p.copy(a).lerp(C0, q); f.p.y += Math.sin(u * Math.PI) * 0.35; }); flyers.splice(flyers.indexOf(f), 1);
    const w = await convert('p', 1, new THREE.Vector3(0.3, 0.1, 1)); spectacle(k); emitLabel('nu', shoot('nu', w, DL));
  } else {
    const t = s.mode.slice(-1), c = +(s.mode.slice(0, -1) || 1); throwNucleons(t, c, DR); spectacle(k);
  }
  if (s.delayed) { await wait(0.35); throwNucleons(s.delayed, 1, DL); }
}
const split = [new THREE.Vector3(), new THREE.Vector3()];
async function animFission(s, k) {
  const ax = new THREE.Vector3(1, 0.16, 0.12).normalize(), L = ax.clone().applyQuaternion(q1.copy(atomQ).invert()), dot = o => o.x * L.x + o.y * L.y + o.z * L.z;
  const [a, b] = s.to, P = nuc.filter(o => o.t === 'p').sort((x, y) => dot(x) - dot(y)), N = nuc.filter(o => o.t === 'n').sort((x, y) => dot(x) - dot(y)), nu = N.length - a.N - b.N;
  P.forEach((o, i) => { o.g = i < a.Z ? 1 : 2; }); N.forEach((o, i) => { o.g = i < a.N ? 1 : i < a.N + nu ? 3 : 2; });
  const rL = 1.12 * Math.cbrt(nuc.length);
  await tween(1.7, u => { const e = ease(u), d = rL * (0.12 + 0.72 * e); split[0].copy(L).multiplyScalar(-d); split[1].copy(L).multiplyScalar(d * 1.12); calm = 0; wob = 0.14 + 0.1 * u; });
  spectacle(1.35);
  for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * 6.283 + rnd(-0.2, 0.2); gamma(C0, v1.set(Math.cos(a), Math.sin(a), rnd(0, 0.3))); }     // 分裂瞬間一定伴隨 γ（條數示意）
  { const g = rays.slice(-6).reduce((a, b) => (b.d.y - b.d.x > a.d.y - a.d.x ? b : a)); label('γ', '#b6ff8a', () => v2.copy(g.o).addScaledVector(g.d, Math.min(3.4, g.t * 6)), 1.4); }
  const rest = nuc.filter(o => o.g === 2), free = nuc.filter(o => o.g === 3);
  let lead = null;
  rest.forEach((o, i) => { const f = eject(o.t, toWorld(o, new THREE.Vector3()), ax.clone(), 4.2 * reach(), { life: 2.6, drag: 1.7, glow: 0, trail: 0 }); f.m = o.m; if (!i) lead = f; });
  const cen = new THREE.Vector3(); rest.forEach(o => cen.add(toWorld(o, v1))); cen.multiplyScalar(1 / Math.max(1, rest.length));
  const off = lead ? cen.clone().sub(lead.p) : cen, bz = b;
  if (lead) label(isEn() ? `${sym(bz.Z)}-${bz.Z + bz.N}` : iso(bz.Z, bz.N), '#ffe066', () => v1.copy(lead.p).add(off), 2.5);
  free.forEach((o, i) => { const f = shoot('n', toWorld(o, new THREE.Vector3()), new THREE.Vector3([0.45, -0.6, -0.35, 0.7][i % 4], [0.9, -0.55, 0.9, -0.5][i % 4], 0.4)); if (i === Math.min(1, free.length - 1)) emitLabel('n', f); });
  for (let i = nuc.length - 1; i >= 0; i--) if (nuc[i].g !== 1) nuc.splice(i, 1);
  const s0 = split[0].clone(); nuc.forEach(o => { o.g = 1; });
  tween(1.7, u => { const out = Math.sin(Math.min(1, u * 1.0) * Math.PI) * rL * 0.7; split[0].copy(s0).multiplyScalar(1 - ease(u)).addScaledVector(L, -out); calm = 0; if (u >= 1) nuc.forEach(o => { o.g = 0; }); });
}

/* ═════════ 爆炸音效（只有炸爐和分裂會響；音檔由老師提供，2026-12-24） ═════════ */
const SND_URL = 'assets/atomics/boom_1224_v1.mp3', SND_KEY = 'pb_fz_mute';
let ac = null, boomBuf = null, boomSrc = null, muted = false;
try { muted = localStorage.getItem(SND_KEY) === '1'; } catch (e) { /* 沒有儲存空間就算了 */ }
/* iPad Safari 規定聲音要由點擊啟動，所以放在點擊事件裡呼叫 */
function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  if (!ac) { ac = new AC(); fetch(SND_URL).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(b => { boomBuf = b; }).catch(e => console.warn('[創世丹爐] 音效', e)); }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
function stopBoom() { if (boomSrc) { try { boomSrc.stop(); } catch (e) { /* 已經停了 */ } boomSrc = null; } }
function playBoom() {
  if (muted || !ac || !boomBuf || !visible()) return;
  stopBoom(); boomSrc = ac.createBufferSource(); boomSrc.buffer = boomBuf; boomSrc.connect(ac.destination); boomSrc.start();
}
function paintSnd() { const b = $('.fz-snd'); b.textContent = muted ? tr('🔇 音效關', '🔇 Sound off') : tr('🔊 音效開', '🔊 Sound on'); b.setAttribute('aria-pressed', String(!muted)); }

/* ═════════ 遊戲流程 ═════════ */
function resetTo(ph) { phase = ph; paintBtns(); }
function showBanner(z, e, col) { banner.textContent = tr(z, e); banner.classList.toggle('en', isEn()); banner.style.setProperty('--b', col); banner.classList.remove('go'); void banner.offsetWidth; banner.classList.add('go'); }
function change(k, d) {
  if (busy) return; const key = k === 'p' ? 'Z' : k === 'n' ? 'N' : 'E';
  if (d > 0) { d = Math.min(d, LIM[k] - S[key]); for (let i = 0; i < d; i++) launch(k, i * 0.055); S[key] += d; if (R) R.vats[k].pop = 1; }
  else {
    d = Math.min(-d, S[key]); S[key] -= d;
    for (let i = 0; i < d; i++) {
      const fi = flights.findIndex(f => f.k === k); if (fi >= 0) { flights.splice(fi, 1); continue; }
      let w; if (k === 'e') { const e = els.pop(); if (!e) continue; w = e.p.clone(); layoutEls(); } else { const o = pickNear(k, DL, 1)[0]; if (!o) continue; w = toWorld(o, new THREE.Vector3()); takeOut(o); layoutEls(); }
      if (R) { const to = vatPos(k, new THREE.Vector3()); const f = eject(k, w, DL, 0, { life: 0.6, drag: 0, r: k === 'e' ? 0.1 : nucS, trail: 0.5 }); f.v.copy(to).sub(w).divideScalar(0.6); }
    }
  }
  if (phase !== 'idle') chain = []; phase = 'idle'; capFn = actsFn = null; paintAll();
}
function clearAll() {
  clearFx(); C0.y = C0Y;
  tasks = []; auto = false; timeScale = 1; clockEl.classList.remove('on'); split[0].set(0, 0, 0); split[1].set(0, 0, 0);
  nuc.forEach(o => { const w = toWorld(o, new THREE.Vector3()); const f = eject(o.t, w, new THREE.Vector3(rnd(-0.5, 0.5), rnd(-1, 0.2), rnd(-0.2, 0.6)), rnd(1, 2.4), { life: 0.75, glow: 0, trail: 0 }); f.m = o.m; f.g = -7; });
  nuc.length = els.length = flights.length = 0; Object.assign(S, { Z: 0, N: 0, E: 0 }); chain = []; phase = 'idle'; capFn = actsFn = null; layoutEls(); wob = 0; heatTo = 0.45; busy = false; paintAll();
}
function restore() { if (!lastRecipe || busy) return; const r = lastRecipe; phase = 'idle'; chain = []; capFn = actsFn = null; populate(r.Z, r.N, r.E); }
const backAct = () => ['↩ 回到剛才的配方', '↩ Bring back my mix', restore];
async function countdown(sec, t) {
  const arc = clockEl.querySelector('.arc'), num = clockEl.querySelector('.num'); clockEl.classList.add('on');
  const paint = () => { clockEl.querySelector('.tx').innerHTML = `${tr('半衰期', 'Half-life')} ${hl(t)}<small>${tr('時間快轉中', 'fast-forwarding')}</small>`; }; clockEl._p = paint; paint();
  await tween(sec, u => { arc.style.strokeDashoffset = 138.2 * u; num.textContent = Math.max(1, Math.ceil(sec * (1 - u))); });
  clockEl.classList.remove('on');
}
/* 只有輕的核（Z≤20）才說「黏不住」；重的、以及只有理論預測的，只說沒有人見過 */
const unseen = (Z, k) => k === 'unmade' || (k === 'none' && Z > 20);
function explainFail(Z, N) {
  if (N === 0) return tr('質子都帶正電，互相<b>排斥</b>。沒有中子幫忙，黏不起來。', 'Protons are all positive and <b>repel</b> each other. Without neutrons they cannot stick.');
  if (Z === 0) return tr('只有中子，<b>黏不成</b>原子核，還需要質子。', 'Neutrons alone <b>do not</b> stick into a nucleus. You need protons too.');
  const b = best(Z); return b && N < b.lo ? tr('中子<b>太少</b>了，質子互相排斥，這個原子核黏不住。', 'Far <b>too few</b> neutrons: the protons repel and the nucleus cannot hold together.') : tr('中子<b>太多</b>了，這個原子核黏不住。', 'Far <b>too many</b> neutrons for the nucleus to hold.');
}
/* 失敗的配方：把學生放進去的粒子全部炸出爐口（沒有形成原子核，所以不呼叫 Furnace.decay） */
function flingAll(at) {
  const nn = nuc.length, sp = nn > 30 ? [5, 13] : [4, 8], seen = {};
  const out = (kind, p, m, a, b, o) => { const d = p.clone().sub(at).normalize().multiplyScalar(0.7).add(rayDir()); d.y += 0.45; const f = eject(kind, p, d, rnd(a, b), { trail: 0, ...o }); f.m = m; tail(kind, f, nn > 60 ? 0.35 : nn > 20 ? 0.6 : 1); if (!seen[kind]) { seen[kind] = 1; emitLabel(kind, f); } };
  nuc.forEach(o => out(o.t, toWorld(o, new THREE.Vector3()), o.m, sp[0], sp[1], { life: rnd(1.7, 2.3), drag: o.t === 'n' ? 0.1 : 0.9, r: Math.max(nucS, 0.15), glow: nn > 60 ? 0.4 : 1 }));
  els.forEach(e => out('e', e.p.clone(), 0, ...(nn ? [1.6, 3.4] : [4, 8]), { life: rnd(1.8, 2.4), drag: 0.8, r: nn > 60 ? 0.08 : 0.14, glow: nn > 60 ? 0.4 : 1 }));
  nuc.length = els.length = 0; Object.assign(S, { Z: 0, N: 0, E: 0 }); layoutEls(); wob = 0; paintCard();
}
async function failBlast(Z, N, k) {
  phase = 'crush'; showBanner('炸爐！', 'Furnace blast!', '#ff9d6b'); heatTo = 1.6;
  await tween(0.75, u => { C0.y = C0Y - 1.05 * ease(u); wob = 0.18 + 0.3 * u; });     // 沉進爐口再炸開
  const at = C0.clone(), A = Z + N; spectacle(1.35, { at, plain: true });
  rays.quiet = !A; flingAll(at); C0.y = C0Y; heatTo = 0.7;
  const cap = () => { const h = tr('<b>炸爐！</b>', '<b>Furnace blast!</b> ');
    if (!A) return h + tr('只有電子，沒有原子核。電子都帶負電，互相<b>排斥</b>，所以散開了。', 'Electrons only, no nucleus. Electrons are all negative, so they <b>repel</b> each other and scatter.');
    return h + (unseen(Z, k) ? tr(`科學家<b>從來沒有</b>做出或觀察到 ${iso(Z, N)}。`, `Scientists have <b>never</b> made or observed ${iso(Z, N)}.`) : explainFail(Z, N)) + `<small>${tr('粒子飛散是遊戲表示失敗的方式。質子、中子如果真的高速飛出來，本身就是一種輻射。', 'The scattering is the game’s way of showing a failure. If protons or neutrons really fly out fast, they are themselves radiation.')}</small>`; };
  setCap(cap); await wait(2.6); phase = 'fail'; heatTo = 0.45; setCap(cap, () => [backAct()]); setBusy(false);
}
async function ignite() {
  rays.quiet = false;
  if (busy || (!S.Z && !S.N && !S.E)) return;
  setBusy(true); $('.fz-hint').style.display = 'none'; chain = []; paintChain(); phase = 'judge'; paintBtns();
  setCap(() => tr('開爐！爐火正在把材料壓在一起……', 'Igniting! The fire squeezes everything together…'));
  await until(() => !flights.length);
  const k0 = F.lookup(S.Z, S.N), fail = k0.kind === 'empty' || k0.kind === 'none' || (k0.kind === 'unmade' && k0.predicted), extra = S.E - S.Z; let shed = 0;
  heatTo = 1.6; await tween(1.15, u => { wob = 0.05 + 0.13 * u; if (Math.random() < 0.6) { const a = Math.random() * 6.28; spark(Math.cos(a) * 2.4, 3.2 + rnd(0, 3), Math.sin(a) * 2.4, -Math.cos(a) * 2.2, rnd(0, 1), -Math.sin(a) * 2.2, 0.9, 0.14, RGB.gold); } });
  if (!fail && S.Z && extra > 3) { shed = extra; for (let i = 0; i < extra; i++) { const e = els.pop(); if (e) eject('e', e.p, e.p.clone().sub(C0), 1.4, { life: 1.1, glow: 0.3, trail: 0, r: 0.07 }); } S.E = S.Z; layoutEls(); }
  const { Z, N, E } = S; lastRecipe = { Z, N, E }; const info = F.lookup(Z, N), k = info.kind;
  const shedTx = () => (shed ? tr(`<small>原子核抓不住那麼多電子，多的 ${shed} 個飛走了。</small>`, `<small>The nucleus cannot hold that many electrons: ${shed} flew away.</small>`) : '');
  if (fail) return failBlast(Z, N, k);
  chain = [{ Z, N }]; checkMissions(Z, N, E, k); if (Z) unlock(Z, N, k === 'unmade' ? 'flash' : k);
  const q = Z - E, eTx = () => (!Z ? '' : `<small>${q === 0 ? tr(`${E} 個電子剛好和質子一樣多，是電中性的原子。`, `${E} electrons match the protons: a neutral atom.`) : E === 0 ? tr('沒有電子，是一顆光溜溜的原子核。', 'No electrons: a bare nucleus.') : q > 0 ? tr(`電子少 ${q} 個，是帶正電的離子 `, `${q} electron${q > 1 ? 's' : ''} short: a positive ion `) + symQ(Z, q) : tr(`電子多 ${-q} 個，是帶負電的離子 `, `${-q} extra electron${q < -1 ? 's' : ''}: a negative ion `) + symQ(Z, q)}${info.abundance ? tr(`　自然界的${elName(Z)}有 ${info.abundance}% 是這一種。`, `　${info.abundance}% of natural ${elName(Z).toLowerCase()} is this kind.`) : ''}</small>`);
  if (k === 'stable' || k === 'long') {
    showBanner('鍊成成功', 'Forged!', k === 'stable' ? '#ffe066' : '#7ff0c4'); success(k); paintCard(true); wob = k === 'long' ? 0.045 : 0; phase = k; heatTo = 0.6;
    if (k === 'stable') setCap(() => `<b>${tr('鍊成成功！', 'Forged! ')}${iso(Z, N)}</b>${info.nearlyStable && info.modes.length ? tr('，半衰期遠遠超過宇宙的年齡，可以當作穩定。', ': its half-life is far longer than the age of the universe, so it counts as stable.') : tr(' 很穩定，不會衰變。', ' is stable and does not decay.')}${shedTx() || eTx()}`);
    else setCap(() => `<b>${tr('鍊成成功！', 'Forged! ')}${iso(Z, N)} ☢</b>${tr(` 有放射性，半衰期 <b>${hl(info.t)}</b>。快轉時間，看它衰變。`, ` is radioactive, half-life <b>${hl(info.t)}</b>. Fast-forward time to watch it decay.`)}${shedTx() || eTx()}`, () => [['快轉時間 ⏩', 'Fast-forward ⏩', () => step(false), 1]]);
    setBusy(false); return;
  }
  if (k === 'short') {
    paintCard(true); success('short'); phase = 'short'; wob = 0.08;
    setCap(() => `<b>${tr('鍊成了 ', 'You made ')}${iso(Z, N)}</b>${tr(`，可是它<b>不穩定</b>，半衰期只有 <b>${hl(info.t)}</b>……`, `, but it is <b>unstable</b>: half-life only <b>${hl(info.t)}</b>…`)}${shedTx() || eTx()}`);
    await countdown(4, info.t); await decayOnce(1, ''); return finishStep();
  }
  /* flash，以及少數「見過但還沒量到半衰期」的核種：馬上爆，照資料衰變 */
  showBanner('炸爐！', 'Furnace blast!', '#ff9d6b');
  phase = 'boil'; await tween(0.8, u => { wob = 0.18 + 0.26 * u; heatTo = 1.6; });
  const pre = () => (k === 'unmade' ? tr(`<b>炸爐！</b>科學家見過 ${iso(Z, N)}，可是它的半衰期還沒量出來。`, `<b>Blast!</b> ${iso(Z, N)} has been observed, but its half-life has not been measured. `) : tr(`<b>炸爐！</b>${iso(Z, N)} 的半衰期${info.t === null ? hl(null) : (/^不/.test(hl(info.t)) ? '' : '只有 ') + hl(info.t)}，一出現就衰變。`, `<b>Blast!</b> ${iso(Z, N)}: half-life ${hl(info.t)}. It decays at once. `));
  await decayOnce(1.35, pre); finishStep();
}
function success() {
  /* 金色噴泉從爐口往上噴、光環貼著地面；原子核本身不射出任何東西，免得和輻射混淆 */
  const g = ['gold', 'fire']; heat = 1.6; shock(new THREE.Vector3(0, 0.1, 0), 3.6, 1.2, 'gold', true, 0.6);
  for (let i = 0; i < 110; i++) { const a = Math.random() * 6.28, r = Math.random() * 0.9; spark(Math.cos(a) * r, 3, Math.sin(a) * r, Math.cos(a) * rnd(0.3, 1.7), rnd(3, 6.4), Math.sin(a) * rnd(0.3, 1.7), rnd(0.9, 1.7), rnd(0.08, 0.2), RGB[g[i % 2]], -4.5, 0.5); }
}
/* 衰變一次：動畫＋更新數字 */
let stepInfo = null;
async function decayOnce(k, pre) {
  const { Z, N } = S, info = F.lookup(Z, N), s = F.decay(Z, N); if (!s) return false;
  const q = Z - S.E, bare = S.E === 0;
  await animDecay(s, k);
  if (s.mode === 'EC') { if (!bare) S.E -= 1; }
  const d = s.to[0]; S.Z = d.Z; S.N = d.N;
  let note = null;
  if (s.mode === 'EC') { if (bare) note = () => tr('（這顆原子核沒有電子，從旁邊抓了一個。）', '(This bare nucleus grabbed a passing electron.)'); }
  else if (!bare) {
    const want = Math.max(0, d.Z - (s.mode === 'SF' ? 0 : q)), diff = want - S.E;
    if (diff < 0) { for (let i = 0; i < -diff; i++) { const e = els.pop(); if (!e) continue;
      if (s.mode === 'SF') { const u = rnd(-1, 1), a = Math.random() * 6.28, q = Math.sqrt(1 - u * u); eject('e', C0.clone().add(v1.set(1.1 + q * Math.cos(a), 0.15 + u, q * Math.sin(a))), new THREE.Vector3(1, 0.16, 0.12), 4.2 * reach(), { life: 2.6, drag: 1.7, glow: 0.25, trail: 0, r: 0.06 }); }   // 跟著另一塊碎片走
      else eject('e', e.p, e.p.clone().sub(C0), 0.45, { life: 0.9, glow: 0.2, trail: 0, r: 0.06 }); } if (s.mode !== 'SF') note = () => tr(`多出來的 ${-diff} 個電子飄走了。`, `${-diff} extra electron${diff < -1 ? 's' : ''} drift${diff < -1 ? '' : 's'} away.`); }
    else if (diff > 0) { for (let i = 0; i < diff; i++) els.push({ k: 6, at: 0, a: Math.random() * 6.28, p: C0.clone().add(v1.set(rnd(-3, 3), rnd(0.5, 2), -2)), gl: 1 }); note = () => tr(`質子多了 ${diff} 個，從旁邊補進 ${diff} 個電子。`, `One more proton, so the atom picks up ${diff} electron${diff > 1 ? 's' : ''} from its surroundings.`); }
    S.E = want;
  }
  layoutEls(); wob = 0.05; heatTo = 0.8;
  chain.push({ Z: d.Z, N: d.N, lab: () => modeLab(s.mode) }); paintCard(true); paintChain();
  stepInfo = { Z, N, s, note, pre: typeof pre === 'function' ? pre : null, pred: info.kind === 'unmade' && info.predicted, bare };
  setCap(() => stepText(), () => (auto ? [['停止', 'Stop', () => { auto = false; paintCap(); }]] : []));
  await wait(k > 1.2 || s.mode === 'SF' ? 2.9 : k < 0.7 ? 1.4 : 2.1); return true;
}
function stepText() {
  const { Z, N, s, note, pre, pred, bare } = stepInfo, a = iso(Z, N), d = s.to[0], b = iso(d.Z, d.N), m = s.mode; let x;
  const O = { A: ['α 衰變', 'Alpha decay', '放出 1 個 α 粒子（2 質子＋2 中子）', 'emits 1 alpha particle (2 p + 2 n)'], 'B-': ['β⁻ 衰變', 'Beta-minus decay', '1 個中子變成質子，放出 1 個電子和 1 個反微中子', 'a neutron turns into a proton, emitting an electron and an antineutrino'], '2B-': ['雙 β⁻ 衰變', 'Double beta decay', '2 個中子變成質子，放出 2 個電子', '2 neutrons turn into protons, emitting 2 electrons'], 'B+': ['β⁺ 衰變', 'Beta-plus decay', '1 個質子變成中子，放出 1 個正電子和 1 個微中子', 'a proton turns into a neutron, emitting a positron and a neutrino'], '2B+': ['雙 β⁺ 衰變', 'Double beta-plus decay', '2 個質子變成中子', '2 protons turn into neutrons'], EC: ['電子捕獲', 'Electron capture', `原子核抓進 1 個${bare ? '' : '內層'}電子，1 個質子變成中子`, 'the nucleus captures an electron and a proton turns into a neutron'] };
  if (m === 'SF') { const f = s.to[1], n = s.emit[0].count; x = tr(`<b>自發分裂</b>：${a} → ${b}＋${iso(f.Z, f.N)}＋${n} 個中子。`, `<b>Spontaneous fission</b>: ${a} → ${b} + ${iso(f.Z, f.N)} + ${n} neutrons.`); }
  else {
    let o = O[m]; if (!o) { const c = +(m.slice(0, -1) || 1), p = m.slice(-1) === 'p'; o = p ? ['質子發射', 'Proton emission', `丟出 ${c} 個質子`, `throws out ${c} proton${c > 1 ? 's' : ''}`] : ['中子發射', 'Neutron emission', `丟出 ${c} 個中子`, `throws out ${c} neutron${c > 1 ? 's' : ''}`]; }
    x = tr(`<b>${o[0]}</b>：${a} → <b>${b}</b>，${o[2]}`, `<b>${o[1]}</b>: ${a} → <b>${b}</b>; ${o[3]}`);
    if (s.delayed) x += tr(`，接著又丟出 1 個${s.delayed === 'n' ? '中子' : '質子'}`, `, then throws out a ${s.delayed === 'n' ? 'neutron' : 'proton'}`); x += tr('。', '.');
  }
  const i = F.lookup(S.Z, S.N), nx = i.kind === 'stable' ? tr(`${b} 很穩定，衰變結束。`, `${b} is stable. The decay ends here.`) : i.kind === 'none' ? tr(`資料裡沒有 ${b}，先停在這裡。`, `No data for ${b}, so we stop here.`) : tr(`${b} 還不穩定，半衰期 ${hl(i.t)}。`, `${b} is still unstable, half-life ${hl(i.t)}.`);
  if (m === 'SF') { const y = i.t === 0 || i.kind === 'stable' ? tr('，它很穩定。', ', which is stable.') : i.t === null ? tr('。', '.') : tr(`，半衰期 ${hl(i.t)}。`, `, half-life ${hl(i.t)}.`); return (pre ? pre() : '') + (pred ? tr('依照預測：', 'Predicted: ') : '') + x + `<small>${tr(`每次分裂的碎片不一樣（示意）。接下來追蹤較重的 ${b}`, `Fragments differ every time (illustration). We follow the heavier ${b}`)}${y}</small>`; }
  return (pre ? pre() : '') + (pred ? tr('依照預測：', 'Predicted: ') : '') + x + `<small>${nx}${note ? ' ' + note() : ''}</small>`;
}
function finishStep() {
  timeScale = 1; auto = false; phase = 'after'; const i = F.lookup(S.Z, S.N), more = i.kind !== 'stable' && i.modes.length; wob = more ? 0.05 : 0; heatTo = 0.55;
  if (i.kind === 'stable' && chain.length > 1) success('stable');
  setCap(() => stepText(), () => (more ? [['繼續衰變', 'Decay again', () => step(false), 1], ['自動衰變到穩定', 'Auto-decay to stable', () => step(true)]] : [backAct()]));
  setBusy(false);
}
async function step(all) {
  if (busy) return; setBusy(true); banner.classList.remove('go'); auto = all; phase = 'decay'; const keep = capFn; setCap(keep, () => (auto ? [['停止', 'Stop', () => { auto = false; paintCap(); }]] : []));
  if (all) timeScale = 1.35;
  for (let i = 0; i < 80; i++) {
    const f = F.lookup(S.Z, S.N); if (f.kind === 'stable' || !f.modes.length) break;
    await countdown(all ? 0.9 : 2.4, f.t); if (!await decayOnce(all ? 0.55 : 0.85)) break; if (!auto) break;
  }
  finishStep();
}

/* ═════════ 任務與圖鑑 ═════════ */
const KEY = 'pb.fz.1224';
let save = { b: {}, m: {} };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.b && s.m) save = s; } catch (e) { /* 沒有儲存空間就算了 */ }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* 同上 */ } };
const NOBLE = [2, 10, 18, 36, 54, 86, 118];
const MIS = [
  ['α 粒子（氦原子核）', 'Alpha particle (He nucleus)', (z, n, e) => z === 2 && n === 2 && e === 0, '提示：2 個質子、2 個中子，一個電子都不要。', 'Hint: 2 protons, 2 neutrons, no electrons at all.'],
  ['碳-12 原子', 'Carbon-12 atom', (z, n, e) => z === 6 && n === 6 && e === 6, '提示：碳是 6 號元素，12 是質子加中子的總數。原子是電中性的。', 'Hint: carbon is element 6, and 12 counts protons plus neutrons. Atoms are neutral.'],
  ['碳-14 原子 ☢', 'Carbon-14 atom ☢', (z, n, e) => z === 6 && n === 8 && e === 6, '提示：和碳-12 是同位素，只有中子的數目不一樣。', 'Hint: an isotope of carbon-12. Only the number of neutrons differs.'],
  ['鈉離子 Na⁺', 'Sodium ion Na⁺', (z, n, e) => z === 11 && n === 12 && e === 10, '提示：鈉-23 有 11 個質子。帶 1 個正電，電子要比質子少 1 個。', 'Hint: sodium-23 has 11 protons. A 1+ charge means one electron fewer than protons.'],
  ['氯離子 Cl⁻', 'Chloride ion Cl⁻', (z, n, e) => z === 17 && (n === 18 || n === 20) && e === 18, '提示：氯有 17 個質子，中子放 18 個或 20 個都穩定。電子要多 1 個。', 'Hint: chlorine has 17 protons; 18 or 20 neutrons are both stable. Add one extra electron.'],
  ['一個鈍氣原子', 'Any noble-gas atom', (z, n, e, k) => NOBLE.includes(z) && e === z && ['stable', 'long', 'short'].includes(k), '提示：週期表最右邊那一排，例如氦、氖、氬。電子要和質子一樣多。', 'Hint: the far-right column, such as helium, neon or argon. Electrons must equal protons.'],
  ['黃金 金-197', 'Gold-197', (z, n, e) => z === 79 && n === 118 && e === 79, '煉丹家的夢想！金有 79 個質子，197－79 就是中子數。用 +10 比較快。', 'The alchemist’s dream! Gold has 79 protons; 197 − 79 gives the neutrons. Use +10 to go faster.'],
  ['鈾-238 ☢', 'Uranium-238 ☢', (z, n) => z === 92 && n === 146, '提示：鈾有 92 個質子。鍊成之後，快轉時間看它一路變成鉛。', 'Hint: uranium has 92 protons. After forging it, fast-forward and watch it turn into lead.']
];
let misSel = -1, bookSel = 0, wipeArm = false;
function checkMissions(z, n, e, k) { MIS.forEach((m, i) => { if (!save.m[i] && m[2](z, n, e, k)) { save.m[i] = 1; misSel = -1; } }); store(); paintMis(); }
const RANK = { stable: 3, long: 2, short: 1, flash: 1 };
function unlock(Z, N, k) { const r = RANK[k]; if (!r) return; const o = save.b[Z]; if (!o || o[0] < r) save.b[Z] = [r, Z + N]; store(); paintBook(); }
function paintMis() {
  const n = MIS.filter((m, i) => save.m[i]).length; $('.fz-mh').textContent = tr(`煉丹任務　${n} / ${MIS.length}`, `Missions　${n} / ${MIS.length}`);
  const box = $('.fz-ms'); box.innerHTML = '';
  MIS.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = (save.m[i] ? 'ok' : '') + (misSel === i ? ' sel' : ''); b.innerHTML = `<i>✓</i><span style="font-size:20px">${tr(m[0], m[1])}</span>`; b.onclick = () => { misSel = misSel === i ? -1 : i; paintMis(); }; box.appendChild(b); });
  $('.fz-tip').textContent = misSel >= 0 ? tr(MIS[misSel][3], MIS[misSel][4]) : n === MIS.length ? tr('全部完成，你是真正的煉丹大師！', 'All done. You are a true furnace master!') : tr('點一個任務看提示。', 'Tap a mission for a hint.');
}
function cellPos(z) {
  if (z === 1) return [1, 1]; if (z === 2) return [1, 18];
  if (z >= 57 && z <= 71) return [9, z - 57 + 3]; if (z >= 89 && z <= 103) return [10, z - 89 + 3];
  const st = [[3, 2], [11, 3], [19, 4], [37, 5], [55, 6], [87, 7]]; let r, z0; for (const [a, b] of st) if (z >= a) { z0 = a; r = b; }
  let c = z - z0 + 1; if (r <= 3 && c > 2) c += 10; if (r >= 6 && c > 2) c -= 14; return [r, c];
}
function paintBook() {
  const n = Object.keys(save.b).length; $('.fz-bar .cnt').innerHTML = `${tr('已鍊成', 'Forged')} <b>${n}</b> / 118`;
  const on = $('.fz-book').classList.contains('on'); $('.fz-open').textContent = on ? tr('收起圖鑑', 'Close the collection') : tr('📖 打開元素圖鑑', '📖 Open the collection'); $('.fz-open').setAttribute('aria-expanded', on);
  $('.fz-wipe').textContent = wipeArm ? tr('再點一次就清除', 'Tap again to erase') : tr('清除紀錄', 'Erase records');
  if (!on) return;
  const box = $('.fz-pt');
  if (!box.childElementCount) {
    for (let z = 1; z <= 118; z++) { const b = document.createElement('button'), [r, c] = cellPos(z); b.type = 'button'; b.dataset.z = z; b.style.gridRow = r === 9 ? 9 : r === 10 ? 10 : r; b.style.gridColumn = c; b.onclick = () => { bookSel = bookSel === z ? 0 : z; paintBook(); }; box.appendChild(b); }
    const gap = document.createElement('div'); gap.style.cssText = 'grid-row:8;grid-column:1/-1;height:8px'; box.appendChild(gap);
  }
  box.querySelectorAll('button').forEach(b => { const z = +b.dataset.z, o = save.b[z]; b.className = (o ? 'k' + o[0] : '') + (bookSel === z ? ' sel' : ''); b.innerHTML = `<u>${z}</u>${sym(z)}${o && o[0] === 2 ? '<s>☢</s>' : ''}`; b.setAttribute('aria-label', elName(z)); });
  $('.fz-leg').innerHTML = [['#f0c558', '穩定', 'Stable'], ['#4cc79a', '☢ 有放射性，半衰期 1 年以上', '☢ Radioactive, half-life over 1 year'], ['#ee8a58', '只存在一下子就衰變', 'Decayed soon after forming']].map(a => `<span><i style="background:${a[0]}"></i>${tr(a[1], a[2])}</span>`).join('');
  const o = save.b[bookSel];
  $('.fz-btip').textContent = !bookSel ? tr('點一格看看是什麼元素。', 'Tap a cell to see the element.') : `${bookSel}　${sym(bookSel)}　${elName(bookSel)}：` + (o ? tr(`鍊成過 ${elName(bookSel)}-${o[1]}`, `you forged ${elName(bookSel)}-${o[1]}`) : tr(`還沒鍊成，需要 ${bookSel} 個質子。`, `not forged yet. It needs ${bookSel} proton${bookSel > 1 ? 's' : ''}.`));
}
function paintStatic() {
  paintSnd();
  const nm = { p: ['質子', 'Proton'], n: ['中子', 'Neutron'], e: ['電子', 'Electron'] };
  VK.forEach(k => { const v = $(`.fz-vat[data-k=${k}]`), t = tr(...nm[k]); v.querySelector('.fz-vh span').textContent = t; v.querySelector('.fz-vh span').style.fontSize = '22px'; v.querySelector('.fz-slot').setAttribute('aria-label', tr('加入一個' + t, 'Add one ' + t.toLowerCase())); });
  $('.fz-clear').textContent = tr('清空丹爐', 'Empty the furnace'); $('.fz-fire').innerHTML = tr('開爐<br>鍊成！', 'Ignite!'); $('.fz-note').textContent = tr('☢ 真的輻射看不見，這是特效', '☢ Real radiation is invisible: this is an effect');
  $('.fz-truth').textContent = tr('☢ 真實的輻射用眼睛看不見，一個原子衰變也不會真的爆炸。閃光、震動和光的尾巴都是特效，大小和距離沒有照比例。', '☢ Real radiation is invisible, and one atom decaying does not actually explode. The flash, shake and glowing trails are visual effects, not to scale.');
  $('.fz-hint').textContent = tr('左右拖曳可以旋轉', 'Drag sideways to rotate');
}
function paintAll() { paintCard(); paintBtns(); paintCap(); paintChain(); }
function relang() { banner.classList.remove('go'); paintStatic(); paintAll(); paintMis(); paintBook(); if (clockEl._p) clockEl._p(); }

/* ═════════ 每一格的更新 ═════════ */
let T = 0;
function simNuc(dt) {
  calm += dt; if (calm > 3.2) return; const n = nuc.length, pull = (calm < 0.8 ? 9 : 9 * Math.max(0.12, 1 - (calm - 0.8) / 1.6)) * dt;
  for (let i = 0; i < n; i++) { const o = nuc[i], c = o.g === 1 ? split[0] : o.g === 2 ? split[1] : null, cx = c ? c.x : 0, cy = c ? c.y : 0, cz = c ? c.z : 0, dx = cx - o.x, dy = cy - o.y, dz = cz - o.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-4, k = Math.min(1, pull * (1 + d * 0.35) / d); if (o.g === 3) continue; o.x += dx * k; o.y += dy * k; o.z += dz * k; }
  const D = 1.82, D2 = D * D;
  for (let it = 0; it < (n > 140 ? 1 : 2); it++) for (let i = 0; i < n; i++) { const a = nuc[i]; for (let j = i + 1; j < n; j++) { const b = nuc[j], dx = b.x - a.x; if (dx > D || dx < -D) continue; const dy = b.y - a.y; if (dy > D || dy < -D) continue; const dz = b.z - a.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= D2) continue; const d = Math.sqrt(d2) || 1e-3, k = (D - d) / d * 0.42, ex = d2 < 1e-6 ? 0.01 : dx; a.x -= ex * k; a.y -= dy * k; a.z -= dz * k; b.x += ex * k; b.y += dy * k; b.z += dz * k; } }
  let mr = 1; if (!nuc.some(o => o.g)) { let sx = 0, sy = 0, sz = 0; nuc.forEach(o => { sx += o.x; sy += o.y; sz += o.z; }); if (n) { sx /= n; sy /= n; sz /= n; } nuc.forEach(o => { o.x -= sx; o.y -= sy; o.z -= sz; mr = Math.max(mr, o.x * o.x + o.y * o.y + o.z * o.z); }); mr = Math.sqrt(mr); nuc.forEach(o => { o.ao = n < 5 ? 1 : 0.42 + 0.58 * Math.pow(Math.min(1, Math.sqrt(o.x * o.x + o.y * o.y + o.z * o.z) / mr), 2.2); }); }
}
let pc = 0;
function P(x, y, z, r, g, b, s, a) { if (pc >= R.pmax) return; const i = pc++; R.pa[i * 3] = x; R.pa[i * 3 + 1] = y; R.pa[i * 3 + 2] = z; R.pb[i * 4] = r; R.pb[i * 4 + 1] = g; R.pb[i * 4 + 2] = b; R.pb[i * 4 + 3] = a; R.ps[i] = s; }
function update(dt0) {
  const dt = dt0 * timeScale; T += dt; pc = 0;
  /* 排程 */
  for (const k of tasks.slice()) {
    if (k.until) { if (k.until()) { tasks.splice(tasks.indexOf(k), 1); k.res(); } continue; }
    k.t += dt; const u = Math.min(1, k.t / k.dur); if (k.fn) k.fn(u); if (u >= 1) { const i = tasks.indexOf(k); if (i >= 0) { tasks.splice(i, 1); k.res(); } }
  }
  heat += (heatTo - heat) * Math.min(1, dt * 3); if (phase === 'idle' && !busy) { const k = F.lookup(S.Z, S.N).kind; heatTo = { empty: 0.45, stable: 0.55, long: 0.7, short: 0.85, flash: 1.05, unmade: 1.05, none: 0.6 }[k]; wob += (({ long: 0.03, short: 0.06, flash: 0.1, unmade: 0.1, none: 0.08 }[k] || 0) - wob) * Math.min(1, dt * 4); }
  else if (!busy && phase === 'fail') wob = 0;
  flameHue += (clamp(radG * 1.1 - 0.12, 0, 1) - flameHue) * Math.min(1, dt * 5); shake *= Math.exp(-dt * 4.2); boomL *= Math.exp(-dt * 3.4);
  /* 旋轉 */
  if (!drag) { q1.setFromAxisAngle(v1.set(0, 1, 0), dt * 0.32); atomQ.premultiply(q1).normalize(); }
  simNuc(dt);
  const tr0 = targetNucR(); nucR += (tr0 - nucR) * Math.min(1, dt * 5); nucS = nuc.length ? nucR / (nuc.length === 1 ? 1 : 0.98 * Math.cbrt(nuc.length) + 0.55) : 0.3;
  /* 核子 */
  let i = 0; const nm = R.nm;
  for (const o of nuc) {
    o.m += ((o.t === 'p' ? 0 : 1) - o.m) * Math.min(1, dt * 6); if (!o.big) o.gl = Math.max(0, o.gl - dt * 1.6);
    const w = wob * 0.9 * nucS; toWorld(o, v1); if (w > 0) { v1.x += Math.sin(T * 31 + o.ph) * w; v1.y += Math.sin(T * 27 + o.ph * 2.3) * w; v1.z += Math.sin(T * 34 + o.ph * 3.1) * w; }
    const s = nucS * (1 + (o.big || 0) * 0.35); m1.makeScale(s, s, s).setPosition(v1); nm.setMatrixAt(i, m1);
    c1.copy(CP).lerp(CN, o.m).multiplyScalar(o.ao * (1 + o.gl * 0.7)); nm.setColorAt(i, c1); if (o.big) P(v1.x, v1.y, v1.z + 0.1, 1, 0.75, 0.35, nucS * 7 * o.big, 0.55); i++;
  }
  nm.count = i; nm.instanceMatrix.needsUpdate = nm.instanceColor.needsUpdate = true;
  if (nuc.length) P(C0.x, C0.y, C0.z - 0.5, 1, 0.6, 0.28, nucR * 5.6, 0.13 + 0.13 * Math.min(1, wob * 5));
  /* 飛進丹爐的材料 */
  let fi = 0, ei = 0; const fm = R.fm, em = R.em;
  const putF = (p, s, c) => { if (fi < 420) { m1.makeScale(s, s, s).setPosition(p); fm.setMatrixAt(fi, m1); fm.setColorAt(fi, c); fi++; } }, putE = (p, s, c) => { if (ei < 160) { m1.makeScale(s, s, s).setPosition(p); em.setMatrixAt(ei, m1); em.setColorAt(ei, c); ei++; } };
  for (let k = flights.length - 1; k >= 0; k--) {
    const f = flights[k]; f.t += dt; if (f.t < 0) continue; if (!f.c) { flightPath(f); f.a0 = R.vats[f.k].s; } const u = Math.min(1, f.t / f.dur);
    f.c.getPoint(u, v1); const c = f.k === 'p' ? CP : f.k === 'n' ? CN : CE;
    if (f.k === 'e') { putE(v1, 0.1, c); P(v1.x, v1.y, v1.z, 0.3, 0.8, 1, 0.6, 0.7); } else { const s = f.a0 * 0.25 * (1 - u) + nucS * u; putF(v1, s, c); P(v1.x, v1.y, v1.z, ...(f.k === 'p' ? [1, 0.5, 0.2] : [0.6, 0.7, 0.72]), 0.7, 0.4); }
    if (!f.sp && u > 0.6) { f.sp = 1; for (let j = 0; j < 7; j++) spark(v1.x, 3.1, v1.z, rnd(-1, 1), rnd(1, 3), rnd(-1, 1), 0.6, 0.12, RGB.fire, -4); }
    if (Math.random() < 0.6) spark(v1.x, v1.y, v1.z, 0, 0, 0, 0.35, 0.16, f.k === 'p' ? RGB.fire : f.k === 'n' ? RGB.grey : RGB.blue);
    if (u >= 1) { flights.splice(k, 1); landed(f); }
  }
  /* 射出去的粒子 */
  for (let k = flyers.length - 1; k >= 0; k--) {
    const f = flyers[k]; f.t += dt; if (f.t >= f.life) { flyers.splice(k, 1); if (f.end) f.end(f.p); continue; }
    if (f.g) f.v.y += f.g * dt; f.v.multiplyScalar(Math.exp(-f.drag * dt)); f.p.addScaledVector(f.v, dt); const fade = Math.min(1, (f.life - f.t) / 0.4), s = f.r * fade;
    if (f.kind === 'p' || f.kind === 'n') { c1.copy(CP).lerp(CN, f.m); putF(f.p, s, c1); if (f.glow) P(f.p.x, f.p.y, f.p.z - 0.05, ...(f.kind === 'p' ? [1, 0.55, 0.22] : [0.7, 0.75, 0.7]), s * 5, 0.35 * fade); }
    else { c1.set(f.kind === 'ep' ? COL.ep : f.kind === 'nu' ? '#8fa49c' : COL.e); (f.kind === 'e' ? putE : putF)(f.p, s, c1); const g = f.kind === 'ep' ? RGB.pink : f.kind === 'nu' ? RGB.grey : RGB.blue; P(f.p.x, f.p.y, f.p.z, g[0], g[1], g[2], s * 8, 0.8 * f.glow * fade); }
    if (f.trail && f.v.lengthSq() > 0.3 && Math.random() < f.trail) spark(f.p.x, f.p.y, f.p.z, 0, 0, 0, 0.55, f.kind === 'p' || f.kind === 'n' ? 0.3 : 0.24, f.kind === 'e' ? RGB.blue : f.kind === 'ep' ? RGB.pink : f.kind === 'nu' ? [0.3, 0.36, 0.34] : f.kind === 'n' ? [0.5, 0.5, 0.42] : RGB.fire);
  }
  /* 電子與軌道 */
  R.rings.forEach(m => { const u = m.userData; u.r += (u.rt - u.r) * Math.min(1, dt * 5); u.op += ((u.on ? 0.5 : 0) - u.op) * Math.min(1, dt * 5); m.visible = u.op > 0.01; m.material.opacity = u.op; m.position.copy(C0); m.scale.setScalar(u.r); m.quaternion.copy(atomQ).multiply(u.q); });
  for (const e of els) {
    const g = R.rings[e.k].userData, d = Math.atan2(Math.sin(e.at - e.a), Math.cos(e.at - e.a)); e.a += d * Math.min(1, dt * 4);
    const a = e.a + T * g.w * 0.55; v1.set(Math.cos(a) * g.r, 0, Math.sin(a) * g.r).applyQuaternion(g.q).applyQuaternion(atomQ).add(C0); e.p.lerp(v1, 1 - Math.exp(-dt * 11));
    const s = els.length > 60 ? 0.062 : els.length > 24 ? 0.075 : 0.092; putE(e.p, s, CE); P(e.p.x, e.p.y, e.p.z, 0.25, 0.75, 1, s * 5.5, 0.5);
  }
  fm.count = fi; fm.instanceMatrix.needsUpdate = fm.instanceColor.needsUpdate = true; em.count = ei; em.instanceMatrix.needsUpdate = em.instanceColor.needsUpdate = true;
  /* 火星 */
  if (Math.random() < dt * (10 + heat * 22)) { const m = Math.random() < 0.5, a = Math.random() * 6.28, r = Math.random() * (m ? 0.9 : 1.1); spark(Math.cos(a) * r, m ? 3 : 0.2, Math.sin(a) * r + (m ? 0 : 0.4), rnd(-0.25, 0.25), rnd(0.7, 1.9), rnd(-0.2, 0.3), rnd(0.9, 2), rnd(0.05, 0.1), flameHue > 0.3 ? RGB.jade : RGB.fire, 0.3, 0.3); }
  for (let k = sparks.length - 1; k >= 0; k--) { const s = sparks[k]; s.l -= dt; if (s.l <= 0) { sparks[k] = sparks[sparks.length - 1]; sparks.pop(); continue; } s.vy += s.g * dt; const q = Math.exp(-s.d * dt); s.vx *= q; s.vy *= q; s.vz *= q; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; const a = Math.min(1, s.l / s.L * 1.6); P(s.x, s.y, s.z, s.c[0], s.c[1], s.c[2], s.s * (0.5 + 0.5 * a) * 1.8, a * 0.9); }
  updateFx(dt);
  const g = R.pts.geometry; g.setDrawRange(0, pc); g.attributes.position.needsUpdate = g.attributes.col.needsUpdate = g.attributes.size.needsUpdate = true;
  /* 衝擊波 */
  R.shock.forEach(s => { if (!s.on) return; s.t += dt; const u = s.t / s.dur; if (u >= 1) { s.on = s.m.visible = s.r.visible = false; return; } const e = 1 - Math.pow(1 - u, 2.6), a = s.al * (1 - u) * (1 - u); s.m.visible = true; s.r.visible = s.ring; s.m.scale.setScalar(0.2 + s.to * e); s.r.scale.setScalar(0.2 + s.to * e * 1.05); s.m.material.uniforms.a.value = a * (s.to > 4 ? 0.6 : 1); s.r.material.opacity = a * 0.8; });
  /* 爐火、陣法、燈 */
  const fk = 0.88 + 0.12 * Math.sin(T * 9.1) * Math.sin(T * 13.7);
  R.flames.forEach(o => { const u = o.material.uniforms, d = o.userData; u.t.value = T; u.hue.value = flameHue; const h = heat * (d.g ? 0.75 : 1.1) + 0.32; u.heat.value = h * 1.05; o.scale.y = d.h * (0.62 + h * 0.42); });
  R.fireL.intensity = 16 * heat * fk + 6; R.mouthL.intensity = (12 * heat + 5) * fk + boomL * 26; R.mouthL.color.setRGB(1 - 0.6 * flameHue, 0.5 + 0.35 * flameHue, 0.2 + 0.3 * flameHue);
  R.inner.material.color.setRGB(1.1 * (1 - 0.6 * flameHue), 0.32 + 0.4 * flameHue, 0.07 + 0.3 * flameHue).multiplyScalar(0.55 + 0.45 * heat * fk);
  R.runeM.emissiveIntensity = (0.75 + heat * 1.5) * (0.92 + 0.08 * Math.sin(T * 2.2)); R.runeM.emissive.setRGB(1 - 0.75 * flameHue, 0.3 + 0.5 * flameHue, 0.06 + 0.35 * flameHue);
  R.floor.rotation.z = T * 0.07; R.floorM.opacity = 0.32 + 0.38 * heat; R.floorM.color.setRGB(1 - 0.7 * flameHue, 0.56 + 0.3 * flameHue, 0.26 + 0.35 * flameHue);
  R.fz.rotation.y = yaw;
  VK.forEach(k => { const V = R.vats[k]; V.pop = Math.max(0, V.pop - dt * 3.2); const b = Math.sin(V.pop * Math.PI) * 0.12; V.body.scale.set(1 + b, 1 - b * 0.8, 1 + b); V.im.rotation.y += dt * 0.25; });
  R.cam.position.copy(R.camP); if (shake > 0.002) { R.cam.position.x += Math.sin(T * 47) * shake; R.cam.position.y += Math.sin(T * 39 + 1) * shake; }
  R.cam.lookAt(R.camT); R.cam.updateMatrixWorld();
  /* 標籤 */
  for (let k = labs.length - 1; k >= 0; k--) {
    const l = labs[k]; l.t += dt; if (l.t > l.life) { l.el.remove(); labs.splice(k, 1); continue; }
    v2.copy(l.get()).project(R.cam); if (!l.w) l.w = l.el.offsetWidth; const lw = l.w, L = R.lim || (R.lim = lims());
    const x = clamp((v2.x + 1) / 2 * W - lw / 2, L[0], Math.max(L[0], L[1] - lw)), y = clamp((1 - v2.y) / 2 * H - 62, 8, H - 50); l.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; l.el.style.opacity = Math.min(1, l.t * 6, (l.life - l.t) * 3).toFixed(2);
  }
}
function lims() { const c = getComputedStyle(root); return [parseFloat(c.getPropertyValue('--l')) + 2, W - parseFloat(c.getPropertyValue('--r')) - 2]; }

/* ═════════ 主迴圈：只有這個分頁看得到時才跑 ═════════ */
let raf = 0, last = 0, hold = false, dead = false, drag = null;
const panel = document.getElementById('fz-panel') || root;
const visible = () => !document.hidden && panel.classList.contains('active');
function frame(now) { raf = 0; if (!visible() || hold || !R) return; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; update(dt); R.renderer.render(R.scene, R.cam); raf = requestAnimationFrame(frame); }
function wake() {
  if (!visible() || dead) { stopBoom(); if (raf) { cancelAnimationFrame(raf); raf = 0; } return; }
  if (!R) { try { init3D(); } catch (e) { dead = true; R = null; console.warn('[創世丹爐] WebGL', e); setCap(() => tr('這台裝置無法顯示 3D 畫面，請換一台裝置或更新瀏覽器。', 'This device cannot show the 3-D scene. Please try another device or update the browser.')); busy = true; paintBtns(); return; } layoutEls(); }
  R.lim = null; resize(); if (!raf && !hold) { last = performance.now(); raf = requestAnimationFrame(frame); }
}
if ('ResizeObserver' in window) new ResizeObserver(() => { if (R && visible()) { R.lim = null; resize(); layoutEls(); } }).observe(stage);
window.addEventListener('resize', () => { if (R && visible()) { R.lim = null; resize(); layoutEls(); } });
window.addEventListener('pb:tab', wake); document.addEventListener('visibilitychange', wake); window.addEventListener('pb:lang', relang);

/* ═════════ 操作 ═════════ */
$$('.fz-vat').forEach(v => v.querySelectorAll('button').forEach(b => b.addEventListener('click', () => change(v.dataset.k, +(b.dataset.d || 1)))));
$('.fz-clear').addEventListener('click', clearAll); $('.fz-fire').addEventListener('click', ignite);
root.addEventListener('click', unlockAudio, true);
$('.fz-snd').addEventListener('click', () => { muted = !muted; if (muted) stopBoom(); try { localStorage.setItem(SND_KEY, muted ? '1' : '0'); } catch (e) { /* 同上 */ } paintSnd(); });
$('.fz-open').addEventListener('click', () => { $('.fz-book').classList.toggle('on'); paintBook(); });
$('.fz-wipe').addEventListener('click', () => { if (!wipeArm) { wipeArm = true; paintBook(); setTimeout(() => { wipeArm = false; paintBook(); }, 3000); return; } wipeArm = false; save = { b: {}, m: {} }; store(); paintBook(); paintMis(); });
const dz = $('.fz-drag');
dz.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; try { dz.setPointerCapture(e.pointerId); } catch (x) { /* 舊瀏覽器 */ } });
dz.addEventListener('pointermove', e => { if (!drag || !R) return; $('.fz-hint').style.display = 'none'; const dx = (e.clientX - drag.x) * 0.009 / zoomOf(), dy = (e.clientY - drag.y) * 0.009 / zoomOf(); drag = { x: e.clientX, y: e.clientY }; yaw += dx; atomQ.premultiply(q1.setFromAxisAngle(v1.set(0, 1, 0), dx)).premultiply(q1.setFromAxisAngle(v1.set(1, 0, 0), dy)).normalize(); R.renderer.shadowMap.needsUpdate = true; });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => dz.addEventListener(n, () => { drag = null; }));

atomQ.setFromEuler(new THREE.Euler(0.15, 0.4, 0));
relang(); wake();
/* 測試用掛勾：hold 停住畫面迴圈、adv 手動推進時間、shot 畫一張 */
window.__fz = {
  S, set: populate, ignite, step, clear: clearAll, get phase() { return phase; }, get busy() { return busy; }, get chain() { return chain.map(c => c.Z + ',' + c.N); }, get save() { return save; }, get counts() { return { flying: flyers.filter(f => f.r > 0.01 && f.glow > 0.3).map(f => f.kind).join(), gammas: rays.filter(q => !q.fl).length, rays: rays.length, emit: emitters.length, sparks: sparks.length, nuc: nuc.length, p: nuc.filter(o => o.t === 'p').length, els: els.length, raf: !!raf, calls: R && R.renderer.info.render.calls, tris: R && R.renderer.info.render.triangles }; },
  hold(b) { hold = b; if (!b) wake(); }, async adv(sec, h = 1 / 30) { for (let t = 0; t < sec; t += h) { update(h); await new Promise(r => setTimeout(r, 0)); } }, shot() { R.renderer.render(R.scene, R.cam); }
};
}
