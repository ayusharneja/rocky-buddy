/* Every sound is made on the spot, so there are no audio files. */
const Sound=(()=>{
 let ac,fx,mus,amb,noise,timer,next=0,beat=0,ambOn=null;
 const st={sfx:true,music:false,amb:true};
 try{Object.assign(st,JSON.parse(localStorage.rockySound||'{}'))}catch(e){}
 const save=()=>{try{localStorage.rockySound=JSON.stringify(st)}catch(e){}};
 const bus=v=>{const n=ac.createGain();n.gain.value=v;n.connect(ac.destination);return n};
 /* iPhones only allow sound that starts from a finished tap, and often break it after the microphone or a trip
    to the background, while still claiming that it plays. So sound is only built inside a tap, it is built again
    after anything that may have broken it, and a check twice a second notices when it does not really run. */
 let stale=false,away=true,mics=0,lastTime=-1,stuck=0,retry=0;
 const session=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch(e){}};
 const quietWav=()=>{const n=800,b=new DataView(new ArrayBuffer(44+n)),w=(o,t)=>[...t].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));
  w(0,'RIFF');b.setUint32(4,36+n,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,8000,true);b.setUint32(28,8000,true);b.setUint16(32,1,true);b.setUint16(34,8,true);w(36,'data');b.setUint32(40,n,true);for(let i=0;i<n;i++)b.setUint8(44+i,128);
  return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))};
 let opener=null;
 function build(){
  if(ac){clearInterval(timer);ac.close().catch(()=>{});ac=null}
  try{opener??=new Audio(quietWav());opener.currentTime=0;opener.play().catch(()=>{})}catch(e){} // a moment of silence, which opens the speaker again
  ac=new(window.AudioContext||webkitAudioContext);stale=away=false;next=0;ambOn=null;lastTime=-1;stuck=0;
  fx=bus(1);mus=bus(.55);amb=bus(.5);
  noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  timer=setInterval(loop,120)}
 function wake(tap){try{
  if(!mics)session('playback');
  if(tap&&!mics&&(!ac||stale||ac.state==='closed')){build();clearTimeout(retry);retry=setTimeout(()=>{if(ac&&!mics&&ac.state!=='running'&&!document.hidden)build()},700)}
  if(ac&&ac.state!=='running')ac.resume().catch(()=>{})}catch(e){}}
 const badge=document.getElementById('hushed');
 setInterval(()=>{
  if(document.hidden)return;
  if(ac&&!mics){if(ac.state!=='running'||ac.currentTime===lastTime)stuck++;else stuck=0;lastTime=ac.currentTime;if(stuck>2)stale=away=true}
  badge.hidden=!(st.sfx||st.music||st.amb)||mics>0||!(away||!ac)},500);
 function tone(f,at,len,vol,{type='triangle',to=f,out=fx,a=.012,cut}={}){
  const o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),at+len);
  v.gain.setValueAtTime(.0001,at);v.gain.linearRampToValueAtTime(vol,at+a);v.gain.exponentialRampToValueAtTime(.0001,at+len);
  let n=o;if(cut){const l=ac.createBiquadFilter();l.frequency.value=cut;o.connect(l);n=l}n.connect(v).connect(out);o.start(at);o.stop(at+len+.02)}
 function hiss(at,len,vol,f,q=1,out=fx,type='bandpass'){
  const s=ac.createBufferSource(),b=ac.createBiquadFilter(),v=ac.createGain();s.buffer=noise;b.type=type;b.frequency.value=f;b.Q.value=q;
  v.gain.setValueAtTime(.0001,at);v.gain.linearRampToValueAtTime(vol,at+len*.2);v.gain.exponentialRampToValueAtTime(.0001,at+len);
  s.connect(b).connect(v).connect(out);s.start(at,Math.random());s.stop(at+len+.02)}
 const FX={
  step:t=>{tone(95,t,.07,.22,{to:55,type:'sine'});hiss(t,.04,.05,900)},
  pop:t=>tone(300,t,.09,.12,{to:620}),
  thump:t=>{tone(110,t,.2,.3,{to:45,type:'sine'});hiss(t,.18,.1,400)},
  scratch:t=>{for(let i=0;i<3;i++)hiss(t+i*.11,.08,.05,3200+i*500,2)},
  page:t=>hiss(t,.28,.12,2200,.7),
  snore:t=>{tone(75,t,.9,.09,{to:105,type:'sawtooth',cut:320,a:.4});tone(210,t+1.1,.6,.025,{to:150,type:'sine',a:.2})},
  bell:t=>[784,988,1175,1568].forEach((f,i)=>tone(f,t+i*.16,1.1,.13,{type:'sine'})),
  tick:t=>tone(1300,t,.03,.05,{type:'square'}),
  listen:t=>{tone(440,t,.08,.07);tone(660,t+.08,.1,.07)},
  bounce:t=>[0,.28,.48,.6].forEach((d,i)=>tone(150,t+d,.09,.24/(i+1),{to:80,type:'sine'})),
  dribble:t=>tone(130,t,.08,.1,{to:75,type:'sine'}),
  swish:t=>hiss(t,.22,.09,3000,.6),
  clank:t=>{tone(620,t,.16,.05,{to:560});tone(930,t,.1,.03)},
  punch:t=>{tone(140,t,.12,.26,{to:55,type:'sine'});hiss(t,.06,.14,700,.8);tone(1900,t+.05,.05,.012)},
  clack:t=>{hiss(t,.03,.1,1500,2);tone(420,t,.04,.06,{to:260})},
  send:t=>{tone(520,t,.07,.08);tone(780,t+.07,.09,.08)}};
 /* listening: hands over small blocks of microphone sound until told to stop */
 async function mic(onBlock){
  wake();mics++;session('play-and-record');let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){mics=Math.max(0,mics-1);session('playback');throw e}
  await ac.resume();const src=ac.createMediaStreamSource(stream),p=ac.createScriptProcessor(4096,1,1),mute=ac.createGain();mute.gain.value=0;
  p.onaudioprocess=e=>onBlock(new Float32Array(e.inputBuffer.getChannelData(0)),ac.sampleRate);src.connect(p).connect(mute).connect(ac.destination);
  return()=>{p.onaudioprocess=null;src.disconnect();p.disconnect();mute.disconnect();stream.getTracks().forEach(t=>t.stop());mics=Math.max(0,mics-1);stale=true;session('playback');if(ac)ac.resume().catch(()=>{})}}
 const left=()=>{stale=away=true;mics=0},back=()=>{if(ac)ac.resume().catch(()=>{})};
 document.addEventListener('visibilitychange',()=>document.hidden?left():back());addEventListener('pagehide',left);addEventListener('pageshow',back);
 for(const e of['touchend','click','keydown'])addEventListener(e,()=>wake(true),true); // iPhones only allow sound from a finished tap
 const hush=on=>{if(ac)for(const[b,v]of[[mus,.55],[amb,.5]])b.gain.setTargetAtTime(on?0:v,ac.currentTime,.05)};
 const play=n=>{if(!ac||!st.sfx)return;if(ac.state==='running')return FX[n](ac.currentTime+.01);const a=ac,at=Date.now();a.resume().then(()=>{if(a===ac&&Date.now()-at<900)FX[n](a.currentTime+.01)},()=>{})};
 const VOICE={sad:220,sleep:180,angry:160,shock:520,idea:480,laugh:460,happy:420,love:400};
 function chirp(mood){if(!ac||!st.sfx||ac.state!=='running')return;const f=(VOICE[mood]||320)*[1,1.25,1.5,1.12,1.33][Math.random()*5|0],t=ac.currentTime+.01;
  tone(f,t,.1,.11,{to:f*(mood==='sad'?.85:1.08)});tone(f*1.5,t+.01,.09,.045,{to:f*1.55,type:'sine'})}
 /* sleepy music: four soft chords, a slow beat and a wandering tune */
 const CH=[[174.6,220,261.6,329.6],[164.8,196,246.9,293.7],[146.8,174.6,220,261.6],[130.8,164.8,196,246.9]],TUNE=[523.3,587.3,659.3,784,880];
 function loop(){
  if(st.music&&ac.state==='running'){const q=60/70/2;if(next<ac.currentTime)next=ac.currentTime+.05;
   while(next<ac.currentTime+.4){const n=beat%8,c=CH[(beat>>3)%4];
    if(n===0)c.forEach((f,i)=>tone(f,next+i*.03,q*7.5,.07,{out:mus,cut:900,a:.08}));
    if(n===0||n===5)tone(100,next,.18,.3,{to:42,type:'sine',out:mus});
    if(n===2||n===6)hiss(next,.12,.07,1800,.8,mus);
    if(n%2)hiss(next,.04,.025,7000,1,mus,'highpass');
    if(Math.random()<.32)tone(TUNE[Math.random()*5|0],next,.7,.05,{type:'sine',out:mus});
    next+=q;beat++}}
  const h=new Date().getHours(),night=h>=20||h<6;
  if(st.amb&&ac.state==='running'&&(!ambOn||ac.currentTime>ambOn)){const t=ac.currentTime+.05;
   if(night){for(let i=0;i<4;i++)tone(4300,t+i*.055,.04,.022,{type:'sine',out:amb});ambOn=t+1+Math.random()*2.2}
   else{const f=2300+Math.random()*900;for(let i=0;i<2+Math.random()*3;i++)tone(f,t+i*.13,.09,.022,{to:f*1.25,type:'sine',out:amb});ambOn=t+4+Math.random()*9}}}
 return{st,wake,play,mic,hush,chirp,toggle(k){st[k]=!st[k];save();return st[k]}}
})();
