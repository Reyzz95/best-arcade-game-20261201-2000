// Small oscillator envelopes: audio failure never propagates into game logic.
import {EVENT} from './world.js';
export function createAudio(){let context=null,muted=false;
 function unlock(){try{context??=new (window.AudioContext||window.webkitAudioContext)();context.resume()?.catch(()=>{});}catch{}}
 function tone(freq,duration,type='sine',delay=0,volume=.04){if(muted||!context||context.state!=='running')return;try{const o=context.createOscillator(),g=context.createGain(),t=context.currentTime+delay;o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*.65,t+duration);g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(context.destination);o.start(t);o.stop(t+duration);}catch{}}
 return{unlock,toggle(){muted=!muted;return muted;},play(events){if(events&EVENT.SHOOT)tone(520,.055,'triangle',0,.012);if(events&EVENT.PICKUP)tone(1100,.09);if(events&EVENT.KILL)tone(130,.1,'sawtooth',0,.018);if(events&EVENT.HIT)tone(70,.35,'sawtooth',0,.08);if(events&EVENT.WAVE)tone(220,.35,'square',0,.025);if(events&EVENT.CLEAR)[440,554,659,880].forEach((f,i)=>tone(f,.16,'triangle',i*.09));}};
}
