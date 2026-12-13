import {createScene} from './systems/scene.js';
import {createCharacters} from './systems/characters.js';
import {toggleSound,playCue} from './systems/audio.js';
import {bindControls} from './systems/controls.js';
const $=id=>document.getElementById(id);
const story=window.STORY_V2;
if(!story||!story.chapters?.[0]?.beats?.length)throw new Error('Story data missing');
const world=createScene(),cast=createCharacters(world.scene);
let beat=0,started=false,choiceDone=false,lastTime=0;
const beats=story.chapters[0].beats;
function showBeat(){
 const item=beats[beat];
 $('speaker').textContent=item.speaker;$('line').textContent=item.text;
 $('next').textContent=beat===beats.length-1?'عرض الاختيارات':'متابعة ←';
 $('remoteCall').classList.toggle('speaking',item.speaker==='خالد');
 cast.perform(item.speaker,item.text,item.action);
 if(item.horror){world.setHorror(true);world.flash();$('weather').classList.add('horror-vignette')}
 else if(beat<4){world.setHorror(false)}
 if(item.action==='khalid_play'||item.action==='start_match')$('objective').textContent='خالد وفهد يلعبان الآن — شاهد شاشة التلفزيون';
 if(item.speaker==='رسالة مجهولة'){$('objective').textContent='رسالة جديدة — لا ترد قبل أن تفهم ما يحدث';world.flash()}
 playCue();
}
function showChoices(){
 if(choiceDone)return;choiceDone=true;
 const panel=$('subtitle');panel.replaceChildren();
 const name=document.createElement('div');name.className='speaker';name.textContent='قرار فهد';
 const prompt=document.createElement('p');prompt.textContent='بعد الرسالة… ماذا يفعل فهد؟';
 const actions=document.createElement('div');actions.className='actions';actions.id='choices';
 panel.append(name,prompt,actions);
 const options=[['يفتح الباب بحذر','brave'],['يتصل بمحمد أولًا','careful'],['يتجاهل الرسالة ويعود للتلفزيون','deny']];
 for(const [label,value] of options){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>{try{localStorage.setItem('lastOfUsV2',JSON.stringify({choice:value,beat}))}catch(e){};prompt.textContent='سمع فهد صوتًا خلفه… لم تكن الغرفة كما كانت قبل دقائق.';actions.replaceChildren();$('objective').textContent='اختيارك سيؤثر في الأحداث القادمة';cast.perform('الراوي','تردد فهد قبل أن يقرر.','flinch');world.flash();});actions.append(b)}
}
function advance(){if(!started||choiceDone)return;if(beat<beats.length-1){beat++;showBeat()}else showChoices()}
function begin(){if(started)return;started=true;$('titleScreen')?.classList.add('leaving');$('loading')?.remove();world.setCloseup(true);showBeat();setTimeout(()=>$('titleScreen')?.remove(),1300)}
window.startGame=begin;
bindControls({next:$('next'),interact:$('interact'),sound:$('sound'),onNext:advance,onInteract:advance,onSound:toggleSound});
function frame(now){requestAnimationFrame(frame);const dt=lastTime?Math.min((now-lastTime)/1000,.05):.016;lastTime=now;cast.update(dt);world.render(dt)}
requestAnimationFrame(frame);
$('loading').style.opacity='0';setTimeout(()=>$('loading')?.remove(),900);
window.addEventListener('error',e=>{if(e.message)console.error('Game runtime:',e.message)});
