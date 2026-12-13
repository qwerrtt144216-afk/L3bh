export function bindControls({next,interact,sound,onNext,onInteract,onSound}){
 const activate=(el,fn)=>{if(!el)return;let last=0;const run=e=>{const now=Date.now();if(now-last<350)return;last=now;e?.preventDefault?.();fn()};el.addEventListener('click',run);el.addEventListener('touchend',run,{passive:false});el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();run(e)}})};
 activate(next,onNext);activate(interact,onInteract);
 if(sound){activate(sound,()=>{const on=onSound();sound.textContent=on?'♫':'♪'})}
}