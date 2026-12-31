/* You against Rocky: a big board, with him on the other side of it. */
{
const ART={ // one pixel per letter, only the shape. Shading and outline are added below
p:['....##....','...####...','...####...','....##....','...####...','....##....','...####...','..######..','..######..'],
r:['##..##..##','##########','.########.','..######..','..######..','..######..','..######..','.########.','##########','##########'],
n:['...#.#....','..######..','.########.','.##o######','##########','.##..#####','....#####.','...#####..','..#######.','.########.','.########.'],
b:['....##....','...####...','..###o##..','..##o###..','..######..','...####...','....##....','...####...','..######..','.########.','.########.'],
q:['#...##...#','##..##..##','##.####.##','##########','.########.','.########.','..######..','..######..','.########.','.########.','##########'],
k:['....##....','..######..','....##....','.###..###.','##########','##########','.########.','..######..','.########.','##########','##########']};
const NAME={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'},LEVEL=['Easy','Medium','Hard'],pic={};
for(const[k,rows]of Object.entries(ART))for(const w of[true,false]){
 const e=document.createElement('canvas');e.width=e.height=14;const x=e.getContext('2d'),oy=13-rows.length,at=(i,j)=>(rows[j]?.[i]??'.')!=='.';
 const C=w?['#b5a99a','#f7f0df','#ffffff']:['#38304a','#5a4f68','#8a7f92'];
 for(let j=-1;j<=rows.length;j++)for(let i=-1;i<=10;i++){let col='';
  if(at(i,j))col=rows[j][i]==='o'?INK:!at(i+1,j)||j===rows.length-1?C[0]:!at(i-1,j)||!at(i,j-1)?C[2]:C[1];
  else if(at(i+1,j)||at(i-1,j)||at(i,j+1)||at(i,j-1))col=w?INK:'#1a1522';
  if(col){x.fillStyle=col;x.fillRect(i+2,j+oy,1,1)}}
 pic[w?k.toUpperCase():k]=`url(${e.toDataURL()})`}
const SAYS={
 start:['You and me. I am ready. Are you ready?','Good. I sit. You think. Then I win, maybe.','No touching my moss during game.'],
 mine:['I eat this. Crunch.','Thank you for piece!','Oh! Free snack?','I take. Is not personal. Is chess.'],
 yours:['Hey! I was using that!','Ow. Good one. Rude, but good.','Hm. You see that. I hoped you not see that.'],
 queen:['MY QUEEN! No, no, no!','Queen is gone. I need one minute.'],yourqueen:['Your queen! Mine now! Ha!','Big snack!'],
 check:['Check! King must move his feet.','Check. I say it nice.'],checked:['Check? On me? Hmph.','Eep. My king is sweating.'],
 won:['Checkmate! I win! You play good. I play gooder.','Checkmate! Rock beat human. Tell newspaper.'],
 lost:['Checkmate... You win! How? I am proud. And a little mad.','You beat me! Okay. Again. Now. Please.'],
 draw:['Draw! We are same smart. Is nice.','Nobody win. Nobody lose. We are friends.'],
 king:['King is in danger! Fix that first.'],stuck:['That one cannot move. It is stuck. Like me, usually.'],back:['Okay, we pretend that not happen.'],
 bye:['We finish later. I guard the board.','Pause! I remember every piece.']};
const el=$('duel'),grid=$('squares'),face=$('face').getContext('2d'),any=a=>a[Math.random()*a.length|0];
let d=null,on=false,from=-1,thinking=false,turn=0,askTo=-1,worker=null,job=0;
try{const x=JSON.parse(localStorage.rockyDuel);if(x.past.length&&x.past.every(s=>s.b.length===64))d=x}catch(e){}
const now=()=>d.past[d.past.length-1],keep=()=>{try{localStorage.rockyDuel=JSON.stringify(d)}catch(e){}};
const same=s=>s.b+s.w+s.c+s.e,result=()=>Chess.over(now(),false)||(d.past.filter(s=>same(s)===same(now())).length>2?'draw':'');
const sq=i=>d.white?i:63-i,where=i=>'abcdefgh'[i%8]+(8-(i>>3));
grid.innerHTML='<button type="button"></button>'.repeat(64);const cells=[...grid.children];
/* thinking happens beside the page, so his face keeps moving */
function think(s,level){return new Promise(ok=>{const id=++job,direct=()=>setTimeout(()=>ok(Chess.choose(s,Math.min(1,level))),60);
 try{worker??=new Worker('chess.js');worker.onmessage=e=>{if(e.data.id===id)ok(e.data.m)};worker.onerror=()=>{worker=null;direct()};worker.postMessage({id,s,level})}catch(e){direct()}})}
function paintBoard(){
 const s=now(),end=result(),mine=s.w===d.white&&!thinking&&!end,to=from>=0?Chess.moves(s).filter(m=>m.f===from).map(m=>m.t):[],l=d.last||{};
 const bad=Chess.check(s)?s.b.indexOf(s.w?'K':'k'):-1;
 cells.forEach((c,v)=>{const i=sq(v),p=s.b[i];c.style.backgroundImage=p==='.'?'none':pic[p];
  c.className=((v%8+(v>>3))%2?'dk':'')+(i===l.f||i===l.t?' last':'')+(i===from?' pick':'')+(to.includes(i)?p==='.'&&!(i===s.e&&s.b[from].toLowerCase()==='p')?' dot':' take':'')+(i===bad?' bad':'');
  c.setAttribute('aria-label',where(i)+(p==='.'?'':', '+(p<'a'?'white ':'black ')+NAME[p.toLowerCase()])+(to.includes(i)?', can move here':''))});
 $('d-turn').textContent=end?'Game over':thinking?'He thinks':mine?'Your move':'';$('d-back').disabled=thinking||d.past.length<(d.white?3:4);
 $('d-new').textContent=end?'Again!':'New'}
function size(){if(!on)return;const w=el.clientWidth,h=el.clientHeight,wide=w>h,q=Math.floor(Math.min((wide?w*.62:w)-22,wide?h-22:h-222)/8);el.style.setProperty('--q',Math.max(20,q)+'px');el.style.setProperty('--p',Math.max(1,Math.floor(Math.max(20,q)/14))*14+'px')}
const pause=ms=>new Promise(r=>setTimeout(r,ms));
/* what he feels about the move that was just made. by = 'me' (Rocky) or 'you' */
function react(before,m,by){
 const s=now(),end=result(),lost=before.b[m.t].toLowerCase();
 const go=(face,k,hold=6)=>{Rocky.mood(face,hold);Rocky.say(any(SAYS[k]))};
 if(end==='mate'){Sound.play('bell');return by==='me'?go('proud','won',0):go('shock','lost',0)}
 if(end)return go('love','draw',0);
 if(lost==='q')return by==='me'?go('laugh','yourqueen'):go('shock','queen');
 if(Chess.check(s))return by==='me'?go('idea','check'):go('confused','checked');
 if(s.took&&Math.random()<.5)return by==='me'?go('happy','mine'):go(any(['angry','sad']),'yours',4)}
function make(m,by){const b=now();d.past.push(Chess.move(b,m));d.last=m;from=-1;askTo=-1;$('promo').hidden=true;keep();Sound.play('clack');react(b,m,by);paintBoard()}
async function his(){
 if(!on||result()||now().w===d.white)return;const my=++turn;thinking=true;paintBoard();
 await pause(700);if(my!==turn)return;if(Rocky.is('calm'))Rocky.mood('think',0);
 const[m]=await Promise.all([think(now(),d.level),pause(700+Math.random()*900)]);if(my!==turn||!on)return;
 thinking=false;if(Rocky.is('think'))Rocky.mood('calm',0);if(m)make(m,'me')}
function yours(m){make(m,'you');his()}
grid.onclick=e=>{const v=cells.indexOf(e.target);if(v<0||thinking||result())return;const i=sq(v),s=now();if(s.w!==d.white)return;
 const ms=Chess.moves(s),hit=ms.filter(m=>m.f===from&&m.t===i),mine=s.b[i]!=='.'&&(s.b[i]<'a')===d.white;$('promo').hidden=true;
 if(hit.length>1){askTo=i;$('promo').hidden=false;return}
 if(hit.length)return yours(hit[0]);
 if(mine&&i!==from){if(ms.some(m=>m.f===i)){from=i;Sound.play('tick')}else{from=-1;Rocky.say(any(SAYS[Chess.check(s)?'king':'stuck']))}}
 else{if(from>=0&&!mine&&Chess.check(s))Rocky.say(any(SAYS.king));from=-1}
 paintBoard()};
$('promo').onclick=e=>{const z=e.target.dataset.z;if(z&&askTo>=0)yours(Chess.moves(now()).find(m=>m.f===from&&m.t===askTo&&m.z===z))};
$('d-back').onclick=()=>{ // back to your previous turn
 do d.past.pop();while(now().w!==d.white);d.last=null;from=-1;$('promo').hidden=true;keep();Rocky.mood('calm',0);Rocky.say(any(SAYS.back));paintBoard()};
$('d-new').onclick=()=>{result()?start(d.level,d.white):setup()};
$('d-leave').onclick=()=>leave();
function start(level,white){turn++;thinking=false;d={level,white,past:[Chess.fresh()],last:null};from=-1;keep();enter();Rocky.mood('happy',4);Rocky.say(any(SAYS.start));his()}
function enter(){$('p-chess').hidden=true;$('promo').hidden=true;on=true;el.hidden=false;Rocky.sit();$('d-say').append($('say'));size();paintBoard();his()}
function leave(quiet){if(!on)return;on=false;turn++;thinking=false;el.hidden=true;$('top').append($('say'));Rocky.free();if(!quiet)Rocky.say(any(SAYS.bye))}
/* the little menu before a game */
let level=d?.level??0,white=d?.white??true;
const marks=()=>{document.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.level===level));document.querySelectorAll('[data-side]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.side==='w')===white))};
function setup(){leave(true);marks();$('c-go').hidden=!d||!!result();$('c-start').textContent=$('c-go').hidden?'Start':'New game';Rocky.open('p-chess')}
$('p-chess').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.level){level=+b.dataset.level;marks()}if(b.dataset.side){white=b.dataset.side==='w';marks()}
 if(b.id==='c-start'){Rocky.open('');start(level,white)}if(b.id==='c-go'){Rocky.open('');enter()}if(b.id==='c-watch'){Rocky.open('');Rocky.play('chess')}};
addEventListener('resize',()=>requestAnimationFrame(size));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&on)leave()});
/* his face is the same drawing as in the room */
setInterval(()=>{if(on&&!document.hidden){face.clearRect(0,0,50,46);face.drawImage(cv,0,0)}},100);
window.Duel={setup,get on(){return on}};
}
