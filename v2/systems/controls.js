export function bindControls({next,interact,sound,onNext,onInteract,onSound}){
 // A single click listener is intentional: mobile browsers synthesize click after touch.
 const bind=(element,callback)=>{
  if(!element)return;
  element.addEventListener('click',event=>{
   event.preventDefault();
   if(element.disabled)return;
   callback();
  });
  element.addEventListener('keydown',event=>{
   if((event.key==='Enter'||event.key===' ')&&element.tagName!=='BUTTON'){
    event.preventDefault();callback();
   }
  });
 };
 bind(next,onNext);bind(interact,onInteract);
 if(sound)bind(sound,()=>{const enabled=onSound();sound.textContent=enabled?'♫':'♪'});
}
