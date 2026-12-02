// Pointer coordinates are transformed through the same letterbox as the canvas.
export function createInput(canvas) {
 const keys=new Set(),actions=new Set();let held=false,touch=null,origin=null,aim={x:640,y:180};
 const point=e=>{const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/1280,r.height/720);return {x:(e.clientX-r.left-(r.width-1280*scale)/2)/scale,y:(e.clientY-r.top-(r.height-720*scale)/2)/scale};};
 window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Enter','KeyP','KeyR','KeyM','KeyW','KeyA','KeyS','KeyD'].includes(e.code)){e.preventDefault();keys.add(e.code);if(!e.repeat){if(e.code==='Enter'||e.code==='Space')actions.add('confirm');if(e.code==='KeyR')actions.add('restart');if(e.code==='KeyP')actions.add('pause');if(e.code==='KeyM')actions.add('mute');if(e.code.startsWith('Shift'))actions.add('dash');}}});
 window.addEventListener('keyup',e=>keys.delete(e.code));
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);aim=point(e);actions.add('confirm');if(e.button===2)actions.add('dash');else held=true;if(e.pointerType==='touch'){touch=point(e);origin=touch;}});
 canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch'){if(touch)touch=point(e);}else aim=point(e);});
 const release=()=>{held=false;touch=null;origin=null;};
 canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);window.addEventListener('blur',()=>{keys.clear();release();});
 return {takeActions(){const result=new Set(actions);actions.clear();return result;},sample(state,dash=false){let x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),y=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));let target=aim;if(touch){x=(touch.x-origin.x)/55;y=(touch.y-origin.y)/55;target=state.enemies.reduce((best,e)=>!best||Math.hypot(e.x-state.player.x,e.y-state.player.y)<Math.hypot(best.x-state.player.x,best.y-state.player.y)?e:best,null)||{x:state.player.x,y:state.player.y-100};}return{x,y,aimX:target.x,aimY:target.y,shoot:held||keys.has('Space'),dash};}};
}
