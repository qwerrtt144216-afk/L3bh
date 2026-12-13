import {createScene} from './systems/scene.js';
import {createCharacters} from './systems/characters.js';
import {toggleSound,playCue} from './systems/audio.js';
import {bindControls} from './systems/controls.js';
const $=id=>document.getElementById(id);
const story=window.STORY_V2;
if(!story||!story.chapters?.[0]?.beats?.length)throw new Error('Story data missing');
const world=createScene(),cast=createCharacters(world.scene);
let beat=0,started=false,choiceDone=false,lastTime=0,selectedChoice='';
const beats=story.chapters[0].beats;
function showBeat(){
 const item=beats[beat];
 $('speaker').textContent=item.speaker;$('line').textContent=item.text;
 $('next').textContent=beat===beats.length-1?'عرض الاختيارات':'متابعة ←';
 $('remoteCall').classList.toggle('speaking',item.speaker==='خالد');
 cast.perform(item.speaker,item.text,item.action);
 $('weather').classList.toggle('horror-vignette',!!item.horror);
 world.setHorror(!!item.horror);
 if(item.horror)world.flash();
 if(beat===0){$('objective').textContent='القصيم · 12:18 ظهرًا';}
 if(item.action==='khalid_play'||item.action==='start_match')$('objective').textContent='خالد في حائل — متصل عبر البلايستيشن';
 if(item.speaker==='رسالة مجهولة'){$('objective').textContent='رسالة جديدة · رقم غير محفوظ';world.flash()}
 playCue();
}
function showChoices(){
 if(choiceDone)return;choiceDone=true;
 const panel=$('subtitle');panel.replaceChildren();
 const name=document.createElement('div');name.className='speaker';name.textContent='قرار فهد';
 const prompt=document.createElement('p');prompt.textContent='وصلت الرسالة المجهولة. وش يسوي فهد؟';
 const actions=document.createElement('div');actions.className='actions';actions.id='choices';
 panel.append(name,prompt,actions);
 const options=[['يفتح الباب بحذر','brave'],['يتصل بمحمد أولًا','careful'],['يتجاهل الرسالة','deny']];
 for(const [label,value] of options){
  const b=document.createElement('button');b.type='button';b.textContent=label;
  b.addEventListener('click',event=>{
   event.preventDefault();if(selectedChoice)return;selectedChoice=value;
   try{localStorage.setItem('lastOfUsV2',JSON.stringify({choice:value,beat}))}catch(e){}
   actions.replaceChildren();
   const result={
    brave:'اقترب فهد من الباب ومد يده للمقبض… وقبل أن يلمسه، انطفأ الضوء خلفه.',
    careful:'أمسك فهد هاتفه واتصل بمحمد. ظل الخط يرن، بينما سمع حركة بطيئة في الممر.',
    deny:'أبعد فهد الهاتف عنه وعاد ينظر إلى التلفزيون. ظهرت علامة N مرة أخرى، أقرب هذه المرة.'
   };
   prompt.textContent=result[value];
   $('objective').textContent='تم حفظ قرارك — سيؤثر في مسار الحكاية';
   cast.perform('الراوي',result[value],value==='brave'?'gesture':'flinch');world.flash();
   const cont=document.createElement('button');cont.type='button';cont.textContent='متابعة';cont.addEventListener('click',()=>{
    prompt.textContent='انتهى هذا المشهد التجريبي. ستُبنى الفصول التالية على قرارك.';
    cont.disabled=true;
   });actions.append(cont);
  });
  actions.append(b);
 }
}
function advance(){if(!started||choiceDone)return;if(beat<beats.length-1){beat++;showBeat()}else showChoices()}
function begin(){if(started)return;started=true;$('titleScreen')?.classList.add('leaving');$('loading')?.remove();world.setCloseup(true);showBeat();setTimeout(()=>$('titleScreen')?.remove(),1300)}
window.startGame=begin;
bindControls({next:$('next'),interact:$('interact'),sound:$('sound'),onNext:advance,onInteract:advance,onSound:toggleSound});
const sarahPreview=$('previewSarah');
if(sarahPreview)sarahPreview.addEventListener('click',()=>{const visible=cast.toggleSarahPreview();sarahPreview.textContent=visible?'إخفاء سارة':'معاينة سارة';});
function frame(now){requestAnimationFrame(frame);const dt=lastTime?Math.min((now-lastTime)/1000,.05):.016;lastTime=now;cast.update(dt);world.render(dt)}
requestAnimationFrame(frame);
$('loading').style.opacity='0';setTimeout(()=>$('loading')?.remove(),900);
window.addEventListener('error',e=>{if(e.message)console.error('Game runtime:',e.message)});
