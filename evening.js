(()=>{
const screen=$('#evening'),main=$('main'),radio=$('#radio')
let ctx,interval,bus,next,bar=0
function note(n,time,dur,gain,type='sine',drop=0){
let osc=ctx.createOscillator(),vol=ctx.createGain();osc.type=type
osc.frequency.value=440*2**((n-69)/12)
if(drop)osc.frequency.exponentialRampToValueAtTime(drop,time+.15)
vol.gain.setValueAtTime(.0001,time);vol.gain.linearRampToValueAtTime(gain,time+.018);vol.gain.exponentialRampToValueAtTime(.0001,time+dur)
osc.connect(vol).connect(bus);osc.start(time);osc.stop(time+dur+.03)
}
function schedule(){
if(next<ctx.currentTime-.3)next=ctx.currentTime+.05;while(next<ctx.currentTime+.3){
let beat=60/74,ch=[[41,53,57,60,64,67],[40,52,55,59,62,67],[38,50,53,57,60,64],[36,48,52,55,59,62]][bar%4]
let melody=[[76,79,81],[74,71,67],[69,72,76],[74,72,67],[81,79,76],[79,76,71],[72,69,64],[67,71,72]][bar%8]
ch.forEach((n,i)=>note(n,next+i*.026,i?3.9:2.5,i?.065:.14,i?'triangle':'sine'))
melody.forEach((n,i)=>note(n,next+beat*[.62,1.5,3.1][i],1.5,.072))
for(let b of [0,2.55])note(43,next+beat*b,.34,.18,'sine',38)
for(let b of [1,3])note(60,next+beat*b,.14,.034,'triangle',125)
next+=beat*4;bar++
}}

function labels(){
 let on=!!ctx&&!muted
 radio.setAttribute('aria-pressed',String(on))
 radio.querySelector('em').textContent=on?'Выключить lo-fi':'Включить lo-fi'
 $('#sound').textContent=on?'♫ Звук вкл.':'♫ Звук выкл.'
 $('#music').textContent=on?'♫':'♩̸'
}
window.playTheme=()=>{
 if(muted)return
 if(!ctx){
 let Engine=window.AudioContext||window.webkitAudioContext
 if(!Engine)return
 ctx=new Engine();bus=ctx.createGain();bus.gain.value=.38;bus.connect(ctx.destination)
 next=ctx.currentTime+.06;schedule();interval=setInterval(schedule,120)
 }
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
 labels()
}
radio.onclick=$('#music').onclick=$('#sound').onclick=()=>{
 muted=!!ctx&&!muted
 if(muted)ctx.suspend();else play()
 labels()
}
for(const btn of document.querySelectorAll('[data-role]'))btn.onclick=()=>{
 avatar=btn.dataset.role;screen.hidden=true;main.inert=false;prev=performance.now()/1000;play()
 if(ready)requestAnimationFrame(frame)
}
$('#home').onclick=()=>{main.inert=true;keys={};goal=null;screen.hidden=false}
labels()
})()
