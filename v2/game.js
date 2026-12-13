import {createScene} from './systems/scene.js';
import {createCharacters} from './systems/characters.js';
import {toggleSound,playCue} from './systems/audio.js';
import {bindControls} from './systems/controls.js';
const $=id=>document.getElementById(id);
const story=window.STORY_V2;
if(!story||!story.chapters?.[0]?.beats?.length)throw new Error('Story data missing');
const world=createScene(),cast=createCharacters(world.scene);
let beat=0,started=false,choiceDone=false,playing=false,t=0;
function showBeat(){
 const item=story.chapters[0].beats[beat];$('speaker').textContent=item.speaker;$('line').textContent=item.text;
 if(item.action==='khalid_wave')$('remoteCall').classList.add('speaking');
 if(item.action==='khalid_play'||item.action==='start_match')playing=true;
 if(beat===7)$('objective').textContent='خالد وفهد يلعبان الآن — شاهد شاشة التلفزيون';
 $('next').textContent=beat===story.chapters[0].beats.length-1?'عرض الاختيارات':'متابعة ←';playCue();
}
function showChoices(){
 if(choiceDone)return;choiceDone=true;const panel=$('subtitle');
 panel.innerHTML='<div class="speaker">قرار فهد</div><p>كيف ينهي فهد الجلسة؟</p><div class="actions" id="choices"></div>';
 story.chapters[0].choices.forEach(choice=>{const button=document.createElement('button');button.textContent=choice.text;button.addEventListener('click',()=>{
  try{localStorage.setItem('lastOfUsV2',JSON.stringify(choice.effects))}catch(e){}
  $('speaker').textContent='الراوي';$('line').textContent='اختيارك سُجّل. هذه بداية الحكاية، وستُبنى الفصول التالية على أثر قراراتك.';$('objective').textContent='انتهى المشهد التأسيسي';$('choices').replaceChildren();playCue();
 });$('choices').append(button)});
}
function advance(){if(!started)return;if(beat<story.chapters[0].beats.length-1){beat++;world.setCloseup(false);showBeat()}else showChoices()}
function begin(){if(started)return;started=true;const title=$('titleScreen');title?.classList.add('leaving');world.setCloseup(true);showBeat();setTimeout(()=>title?.remove(),1400)}
window.startGame=begin;
bindControls({next:$('next'),interact:$('interact'),sound:$('sound'),onNext:advance,onInteract:advance,onSound:toggleSound});
function frame(){requestAnimationFrame(frame);t+=.016;if(playing){cast.fahd.arms[0].rotation.x=-1.35+Math.sin(t*7.5)*.07;cast.fahd.arms[1].rotation.x=-1.35+Math.cos(t*8)*.07}world.render()}
frame();
$('loading').style.opacity='0';setTimeout(()=>$('loading')?.remove(),800);
window.addEventListener('error',e=>{if(e.message)console.error('Game runtime:',e.message)});
