let enabled=false,ctx=null;
export function toggleSound(){enabled=!enabled;return enabled}
export function playCue(){if(!enabled)return;try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=68;g.gain.value=.018;o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.13)}catch(e){console.warn('Audio unavailable',e)}}
