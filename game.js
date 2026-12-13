(()=> {
 const $=id=>document.getElementById(id);
 const story=window.GAME_STORY;
 const state={node:story.start,flags:{},sound:true,history:[]};
 const saved=(()=>{try{return JSON.parse(localStorage.getItem("akhirManBaqiSave")||"null")}catch(e){return null}})();
 if(saved&&saved.node&&story.nodes[saved.node]){state.node=saved.node;state.flags=saved.flags||{};state.history=saved.history||[]}
 const stage=$("stage"),speaker=$("speaker"),dialogue=$("dialogue"),choices=$("choices"),next=$("nextBtn");
 let waiting=false;
 function render(){
  const n=story.nodes[state.node]; if(!n)return;
  $("chapterLabel").textContent=n.chapter||"آخر من بقي";
  $("timeLabel").textContent=n.time||"";
  $("ambient").textContent=n.ambient||"";
  stage.classList.remove("evening","night","rain");
  if(n.mood==="evening")stage.classList.add("evening");
  if(n.mood==="night")stage.classList.add("night");
  if(n.mood==="rain")stage.classList.add("rain");
  const hasCharacter=!!n.character;
  $("characterWrap").classList.toggle("hidden",!hasCharacter);
  $("characterName").textContent=n.character||"";
  $("character").className="character "+(n.character==="سارة"?"sara":n.character==="خالد"?"khalid":n.character==="رائد"?"raed":n.character==="نادر"?"nader":"");
  speaker.textContent=n.speaker||"الراوي";
  dialogue.textContent=n.text||"";
  $("lineCount").textContent=String(state.history.length+1).padStart(2,"0");
  choices.innerHTML="";
  waiting=!!n.choices;
  next.hidden=waiting||!!n.ending;
  next.disabled=waiting||!!n.ending;
  if(n.choices){
   n.choices.forEach((c,i)=>{
    const b=document.createElement("button");b.className="choice-btn";b.textContent=c.label;
    b.addEventListener("click",()=>choose(c));choices.appendChild(b);
   });
  }
  if(n.ending){
   const b=document.createElement("button");b.className="choice-btn";b.textContent="ابدأ الحكاية من جديد";
   b.addEventListener("click",restart);choices.appendChild(b);
   const replay=document.createElement("button");replay.className="choice-btn";replay.textContent="إعادة قراءة هذا الفصل لاحقًا";
   replay.addEventListener("click",()=>{b.textContent="تم حفظ نهايتك. يمكنك إعادة البداية متى أردت.";replay.disabled=true});choices.appendChild(replay);
  }
  save();
 }
 function save(){
  try{localStorage.setItem("akhirManBaqiSave",JSON.stringify({node:state.node,flags:state.flags,history:state.history}))}catch(e){}
  $("autosave").textContent="تقدمك محفوظ على هذا الجهاز";
 }
 function move(id){
  if(!story.nodes[id])return;
  state.history.push(state.node);state.node=id;render();
 }
 function choose(c){
  if(!waiting)return;
  state.flags[c.set]=true;
  choices.querySelectorAll("button").forEach(b=>b.disabled=true);
  move(c.to);
 }
 next.addEventListener("click",()=>{
  const n=story.nodes[state.node];if(n&&n.next)move(n.next);
 });
 function restart(){
  state.node=story.start;state.flags={};state.history=[];
  try{localStorage.removeItem("akhirManBaqiSave")}catch(e){}
  render();
 }
 $("restartBtn").addEventListener("click",()=>{
  if(confirm("تبي تبدأ القصة من البداية؟ راح ينمسح تقدمك الحالي."))restart();
 });
 $("soundBtn").addEventListener("click",()=>{
  state.sound=!state.sound;
  $("soundBtn").textContent=state.sound?"♫":"♪";
  $("soundBtn").title=state.sound?"الصوت مفعّل":"الصوت مكتوم";
 });
 render();
})();