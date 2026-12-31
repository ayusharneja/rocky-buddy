/* What Rocky does: moods, walking, studying, sleeping and talking. */
{
const s={gx:0,gy:0,shut:0,t0:-99,step:0,sit:false},me={place:'floor',x:62,y:180,goal:null};
let words=[],live=false,feet=0;
let mood='calm',mode='hang',t=0,until=0,quiet=Date.now(),blinkAt=20,roam=90,pokes=[],pet=0,down=null,last={},studyEnd=0,typing=0,clearSay=0,busy=false;
const pick=a=>a[Math.random()*a.length|0],load=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch(e){return d}},keep=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch(e){}};

/* ---- speaking and moods ---- */
const cut=x=>x.split(/(?<=\s)/);
function speak(txt,loud=true,more=false){ // more = the rest of the sentence is still on its way
 clearInterval(typing);live=more;words=cut(txt);clearSay=0;if(!more)$('live').textContent=txt;const el=$('say');let i=0;el.textContent='';
 const put=()=>{if(i>=words.length){if(live)return;clearInterval(typing);clearSay=Date.now()+5000+words.length*330;return}el.textContent=words.slice(0,++i).join('');el.scrollTop=9999;if(loud)Sound.chirp(mood)};
 put();typing=setInterval(put,95)}
function set(k,{loud=false,talk=true,hold=9}={}){
 mood=k;s.t0=t;s.shut=2;s.gx=s.gy=0;until=hold?Date.now()+hold*1e3:0;
 document.querySelectorAll('#moods button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
 if(talk){const a=M[k].say;last[k]=((last[k]??-1)+1)%a.length;speak(a[last[k]],loud)}}
const rest=()=>mode==='sleep'?'sleep':mode==='study'?'study':'calm';
M.study={...M.calm,t:'Studying',eyes:'down',mouth:'flat',arms:'rest',say:['We study. I do big math. You do yours.']};
M.listen={...M.calm,t:'Listening',mouth:'small',moss:1,say:['I listen.']};

/* ---- moving around ---- */
function go(place,then,x){
 if(me.place===place&&place!=='floor')return then&&then();
 if(me.place!=='floor'){me.x=L[me.place].cx;me.y=L.base+8;me.place='floor';Sound.play('thump')}
 feet=0;const to=place==='floor'?[x??RW/2,L.front]:[L[place].cx,L.base+8];
 if(calm.matches){me.x=to[0];me.y=to[1];arrive(place,then)}else me.goal={x:to[0],y:to[1],place,then}}
function arrive(place,then){me.goal=null;s.step=0;if(place!=='floor'){me.place=place;Sound.play(place==='bed'?'thump':'page')}then&&then()}
function walk(){const a=me.goal;if(!a)return;const dx=a.x-me.x,dy=a.y-me.y,d=Math.hypot(dx,dy);if(d<3.4){me.x=a.x;me.y=a.y;return arrive(a.place,a.then)}
 me.x+=dx/d*3.4;me.y+=dy/d*3.4;feet++;s.step=(feet>>2)%2+1;if(feet%8===1)Sound.play('step')}

/* ---- modes ---- */
function hang(){mode='hang';studyEnd=0;keep('rockyStudy',0);$('hud').hidden=true;label();go('floor')}
function label(){$('b-talk').textContent=talking?'Done':'Talk';$('b-study').textContent=mode==='study'?'Stop':'Study';$('b-sleep').textContent=mode==='sleep'?'Wake':'Sleep'}
function study(min){mode='study';studyEnd=Date.now()+min*6e4;keep('rockyStudy',studyEnd);label();set('happy',{talk:false,hold:0});
 speak(pick(['Study time! You work, I work. No phone. Well... only me.','Okay! Small problem first. Then big problem. Go, go!',`${min} minute. Brain on. Mouth closed. We start!`]));go('desk',()=>set('study',{talk:false,hold:0}))}
function done(){mode='hang';studyEnd=0;keep('rockyStudy',0);$('hud').hidden=true;label();Sound.play('bell');go('floor',()=>{set('idea',{talk:false,hold:10});speak('Time is done! You did it! Drink water. Stretch. Then more brain.')})}
function sleep(){mode='sleep';studyEnd=0;keep('rockyStudy',0);$('hud').hidden=true;label();set('love',{talk:false,hold:0});speak(pick(['Goodnight. I keep the bed warm. For a rock.','Sleep now. Brain put away the things you learn today.','Night, night. If monster come, I am very heavy.']));go('bed',()=>set('sleep',{talk:false,hold:0}))}
function wakeUp(){const h=new Date().getHours();hang();set('shock',{talk:false,hold:4});speak(h>=5&&h<12?'Good morning! I dream about gravel. Good dream.':'I am awake! I was awake. Only eyes were asleep.')}

/* ---- touching things ---- */
function poke(){
 if(talking)return;
 const n=Date.now();pokes=pokes.filter(p=>n-p<4000);pokes.push(n);Sound.play('pop');
 if(mode==='sleep')return wakeUp();
 if(pokes.length>=5)return set('angry',{loud:true,hold:8});
 if(mode==='study')return set('think',{talk:false,hold:4}),speak(pick(['Shh. We study.','Back to work, you. I watch.','Stuck? Read it again, more slow. This work often.']));
 if(mood!=='angry')set(pick(['happy','laugh','confused','idea','calm','proud']),{loud:true})}
const DO={rock:poke,
 bed:()=>mode==='sleep'?wakeUp():sleep(), desk:()=>mode==='study'?poke():open('p-study'),
 radio:()=>{const on=Sound.toggle('music');toggles();if(mode!=='sleep')speak(on?'Music! My moss is dancing.':'Quiet now. Quiet is also music.')},
 ball:()=>{Sound.play('bounce');if(mode==='hang')set('happy',{talk:false}),speak('Ball! One day we have whole court. I will dunk. Slowly.')},
 clock:()=>{Sound.play('tick');speak('Is '+new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+'. Time go only one way. Rude.')},
 window:()=>{const h=new Date().getHours();if(mode!=='sleep')speak(h<5||h>=21?'Dark outside. Light from star is very old. Like me.':'Outside! Big. Bright. No desk there. Strange place.')},
 floor:x=>{if(mode==='hang')go('floor',null,Math.max(24,Math.min(RW-24,x)))},wall(){}};
const xy=e=>{const r=view.getBoundingClientRect();return[(e.clientX-r.left)/K,(e.clientY-r.top)/K]};
view.addEventListener('pointerdown',e=>{touch();const p=xy(e);down={p,on:what(...p,me)};pet=0;try{view.setPointerCapture(e.pointerId)}catch(_){}});
view.addEventListener('pointermove',e=>{if(!down)return;const p=xy(e);pet+=Math.hypot(p[0]-down.p[0],p[1]-down.p[1]);down.p=p;
 if(down.on==='rock'&&mode==='hang'&&pet>50&&mood!=='love')set('love',{loud:true});else if(mood==='love'&&until)until=Date.now()+4000});
view.addEventListener('pointerup',()=>{if(down&&pet<8)DO[down.on](down.p[0]);down=null});
view.addEventListener('pointercancel',()=>down=null);
view.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();touch();poke()}});
function touch(){quiet=Date.now();Sound.wake();stay()}

/* ---- buttons and panels ---- */
function open(id){for(const p of document.querySelectorAll('.panel'))p.hidden=p.id!==id;if(id==='p-menu')findBrain()}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.panel'))open('')});
document.addEventListener('keydown',e=>{if(e.key==='Escape')open('')});
document.addEventListener('click',e=>{if(e.target.closest('button'))touch()},true);
$('b-study').onclick=()=>mode==='study'?(hang(),set('calm',{talk:false}),speak('We stop? Okay. Small study is still study.')):open('p-study');
$('b-sleep').onclick=()=>mode==='sleep'?wakeUp():sleep();
$('b-menu').onclick=()=>open('p-menu');
$('p-study').onclick=e=>{const b=e.target.closest('[data-min]');if(b){open('');study(+b.dataset.min)}};
$('moods').innerHTML=Object.entries(M).filter(([k])=>k!=='study'&&k!=='listen').map(([k,m])=>`<button type="button" id="m-${k}" data-k="${k}">${m.t}</button>`).join('');
$('moods').onclick=e=>{const b=e.target.closest('button');if(b){open('');set(b.dataset.k,{loud:true})}};
const toggles=()=>{for(const k of['sfx','music','amb'])$('t-'+k).setAttribute('aria-pressed',Sound.st[k])};toggles();
for(const k of['sfx','music','amb'])$('t-'+k).onclick=()=>{Sound.toggle(k);toggles()};

/* ---- talking. You speak, he listens. His brain and ears run on your computer (see brain/). ---- */
let brain=null,chat=load('rockyChat',[]),deep=load('rockyDeep',false);
$('t-think').setAttribute('aria-pressed',deep);
$('t-think').onclick=()=>{deep=!deep;keep('rockyDeep',deep);$('t-think').setAttribute('aria-pressed',deep)};
$('forget').onclick=()=>{chat=[];keep('rockyChat',chat);open('');speak('Forget what? ...Exactly.')};
$('model').onchange=()=>{keep('rockyModel',$('model').value);post('api/warm',{model:$('model').value}).catch(()=>{})};
const post=(url,body,signal)=>fetch(url,{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
async function findBrain(){
 try{const r=await fetch('api/status',{cache:'no-store'});brain=r.ok?await r.json():null}catch(e){brain=null}
 const ok=!!brain?.models?.length,sel=$('model'),want=load('rockyModel','');$('brainrow').hidden=!ok;
 $('brain').textContent=ok?'His brain, on your computer:':brain?'Your computer is here, but no AI model is running. Open Ollama or LM Studio.':'No brain here. Run "Start Rocky" on your computer and open the address it shows.';
 if(ok){sel.replaceChildren(...brain.models.map(m=>new Option(m,m)));sel.value=brain.models.includes(want)?want:brain.model}
 return ok}
/* One turn: listen, understand, answer. Then he listens again, until you say nothing or tap Done. */
let ear=null,talking=false,finish=null;
const LINES={mic:'I cannot hear. Phone say no microphone. Go to Settings, Apps, Safari, Microphone. Say allow.',none:'My ears live on your computer. Open Start Rocky there, then visit me at the address it show.',lost:'I lose my brain! Is computer awake? Check the Start Rocky window.',slow:'I think too long. Brain is slow today. Try smaller model.'};
function listen(){return new Promise((ok,no)=>{ // gives back the sound of one sentence, or null if it stays quiet
 const parts=[];let rate=48000,floor=.004,loud=0,heard=false,still=0,sec=0,over=false;
 const end=v=>{if(over)return;over=true;finish=null;ear&&ear();ear=null;Sound.hush(false);level=0;$('ear').hidden=true;ok(v)};
 finish=()=>end(heard?pack():null);Sound.hush(true);
 const pack=()=>{const n=parts.reduce((a,b)=>a+b.length,0),all=new Float32Array(n);let o=0;for(const b of parts){all.set(b,o);o+=b.length}
  const k=rate/16000,out=new Int16Array(Math.floor(n/k));for(let i=0;i<out.length;i++){let v=0,c=0;for(let j=Math.floor(i*k);j<(i+1)*k&&j<n;j++){v+=all[j];c++}out[i]=Math.max(-1,Math.min(1,v/c))*32767}return out};
 Sound.mic((b,r)=>{if(over)return;rate=r;const d=b.length/r;let e=0;for(const x of b)e+=x*x;e=Math.sqrt(e/b.length);sec+=d;
  const talk=e>Math.max(.01,floor*3);if(!talk)floor=floor*.9+e*.1;level=talk?1:0;$('ear').className=talk?'loud':'';parts.push(b);
  if(talk){loud+=d;still=0;if(loud>.16)heard=true}else{still+=d;if(!heard)loud=0}
  if(!heard){while(parts.length>1&&parts.length*d>.6)parts.shift();if(sec>9)end(null)}
  else if(still>1.1||parts.length*d>28)end(pack())
 }).then(stop=>{if(over)stop();else{ear=stop;Sound.play('listen')}},e=>{if(!over){over=true;finish=null;Sound.hush(false);$('ear').hidden=true;no(e)}})})}
let level=0;
const said=()=>new Promise(r=>{const i=setInterval(()=>{if(!talking||!typing||(clearSay&&!live)){clearInterval(i);r()}},120)});
const note=x=>{clearInterval(typing);live=false;clearSay=0;$('say').textContent=x;$('live').textContent=x};
function stopTalk(){talking=false;busy=false;finish&&finish();label();if(mood==='listen'||mood==='think')set(rest(),{talk:false,hold:0})}
async function talk(){
 if(talking)return stopTalk();
 if(mode==='sleep')wakeUp();
 talking=busy=true;label();
 if(!await findBrain()&&!brain?.ears){stopTalk();return set('sad',{talk:false}),speak(LINES.none)}
 if(!isSecureContext||!navigator.mediaDevices||!brain.ears){stopTalk();if(brain.ears)location.href='setup.html';else set('sad',{talk:false}),speak(LINES.none);return}
 if(!brain.models?.length){stopTalk();set('sleep',{talk:false,hold:6});return speak('No brain is awake. Open Ollama or LM Studio on your computer. Then I think.')}
 post('api/warm',{model:$('model').value}).catch(()=>{});
 while(talking){
  busy=true;label();set('listen',{talk:false,hold:0});$('live').textContent='Listening';$('ear').hidden=false;let pcm,q='';
  try{pcm=await listen()}catch(e){stopTalk();set('sad',{talk:false});return speak(LINES.mic)}
  if(!talking)break;
  if(!pcm){stopTalk();break}
  quiet=Date.now();set('think',{talk:false,hold:0});note('...');label();
  try{const r=await fetch('api/hear',{method:'POST',headers:{'Content-Type':'audio/x-rocky'},body:pcm.buffer});if(!r.ok)throw 0;q=(await r.json()).text}catch(e){stopTalk();set('sad',{talk:false});return speak(LINES.lost)}
  if(!talking)break;
  if(!/[a-z0-9]/i.test(q)){set('confused',{talk:false,hold:0});speak('I hear noise, not words. Say again?');await said();continue}
  if(/^(good ?night|good ?bye|bye( bye)?|stop( listening)?|that'?s all)( rocky)?[.!]*$/i.test(q)){stopTalk();return/night/i.test(q)?sleep():(set('happy',{talk:false}),speak('Okay, bye! I sit here. As always.'))}
  note('You: '+q);
  if(!await answer(q)){stopTalk();return}
  await said();await new Promise(r=>setTimeout(r,350))}
 label()}
async function answer(q){
 let on=false,j=null;
 try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),200000);
  const r=await post('api/chat',{messages:[...chat,{role:'user',content:q}],model:$('model').value,think:deep,doing:mode,time:new Date().toLocaleString()},ctl.signal);
  if(!r.ok)throw Error('brain');
  const rd=r.body.getReader(),dec=new TextDecoder;let buf='';
  for(;;){const{done,value}=await rd.read();if(!talking){ctl.abort();clearTimeout(to);live=false;return false}if(done)break;buf+=dec.decode(value,{stream:true});const ls=buf.split('\n');buf=ls.pop();
   for(const l of ls){j=JSON.parse(l);if(!on&&!j.done){on=true;set(M[j.mood]?j.mood:'calm',{talk:false,hold:0});speak(j.text,true,true)}else if(on)words=cut(j.text)}}
  clearTimeout(to);live=false;if(!j?.done)throw Error('cut off');const m=M[j.mood]?j.mood:'calm';
  if(on)$('live').textContent=j.text;else{set(m,{talk:false,hold:0});speak(j.text)}
  chat=[...chat,{role:'user',content:q},{role:'assistant',content:`[${m}] ${j.text}`}].slice(-16);keep('rockyChat',chat);return true
 }catch(err){live=false;if(talking){set('sad',{talk:false});speak(err.name==='AbortError'?LINES.slow:LINES.lost)}return false}}
$('b-talk').onclick=talk;

/* ---- screen ---- */
let lock;async function stay(){if(lock||!navigator.wakeLock||document.hidden)return;try{lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null)}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&talking)stopTalk();stay()});
function fit(){$('app').style.height=innerHeight+'px';scrollTo(0,0)}
addEventListener('resize',fit);
function relay(){const f=RW?me.x/RW:.5;layout();if(me.place==='floor'&&!me.goal){me.x=Math.max(24,Math.min(RW-24,f*RW));me.y=L.front}else if(me.goal){const p=me.goal.place;me.goal.x=p==='floor'?RW/2:L[p].cx;me.goal.y=p==='floor'?L.front:L.base+8}show()}
function show(){s.sit=me.place!=='floor';const m=mood==='listen'?{...M.listen,moss:level?2:1,eyes:level?'wide':'open'}:M[mood];draw(me.place==='bed'||s.sit&&m.fx==='dots'?{...m,fx:''}:m,t,s);paint(me,t,{sleep:me.place==='bed'&&mode==='sleep',study:me.place==='desk',music:Sound.st.music})}
function tick(){
 t++;const n=Date.now();
 if(s.shut)s.shut--;else if(t>=blinkAt){s.shut=1;blinkAt=t+22+Math.random()*48|0}
 if(t%17===0&&M[mood].eyes==='open'){s.gx=pick([-1,0,0,1]);s.gy=pick([0,0,1])}
 if(until&&n>until&&!down)set(rest(),{talk:false,hold:0});
 if(clearSay&&n>clearSay){clearSay=0;$('say').textContent=''}
 if(mode==='study'){const left=Math.max(0,studyEnd-n),q=Math.ceil(left/1e3);$('hud').hidden=false;const x=(q/60|0)+':'+String(q%60).padStart(2,'0');if($('hud').textContent!==x)$('hud').textContent=x;if(!left)done();
  else if(me.place==='desk'){if(t%70===0)Sound.play('page');else if(t%23===0)Sound.play('scratch')}}
 if(mode==='sleep'&&me.place==='bed'&&t%45===0)Sound.play('snore');
 if(mode==='hang'&&!busy){const h=new Date().getHours(),idle=n-quiet;
  if(idle>180000&&(h>=23||h<7))sleep();
  else if(!me.goal&&!until&&t>=roam){roam=t+90+Math.random()*160|0;if(me.place==='floor'&&Math.random()<.7)go('floor',null,24+Math.random()*(RW-48));else set(pick(['think','happy','proud','confused']),{hold:7})}}
 show()}
fit();layout();me.x=RW/2;me.y=L.front;const ro=new ResizeObserver(relay);ro.observe($('scene'));
const old=load('rockyStudy',0);if(old>Date.now()){mode='study';studyEnd=old;me.place='desk';mood='study';label();speak('You are back. We still study. Go, go.',false)}else speak('Hello. This is my room now. Good room!',false);
findBrain();setInterval(()=>{if(!document.hidden)tick()},100);
setInterval(()=>{if(me.goal&&!document.hidden){walk();show()}},50); // walking runs smoother than the rest
}
