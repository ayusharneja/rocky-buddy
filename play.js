/* What Rocky does by himself: basketball, chess, reading and dancing. Positions are in room pixels, one step every 50 ms. */
M.dribble={...M.calm,eyes:'open',hide:1};
M.shoot={...M.calm,eyes:'wide',mouth:'o',arms:'up',moss:1,hide:1};
M.moves={...M.happy,fast:1,hop:0,hide:1};
/* ---- the ball: it always obeys gravity, whether he plays or not ---- */
const G=.5,ball={x:0,y:0,vx:0,vy:0,how:'lie',a:0,air:0};
const ground=()=>L.front-5,rim=()=>({x:L.hoop.x+12,y:L.hoop.y});
function ballHome(){Object.assign(ball,{x:L.hoop.x+20,y:ground(),vx:0,vy:0,how:'lie'})}
function throwBall(x,y,good){const r=rim(),n=22,tx=good?r.x:r.x+(Math.random()<.5?6:-6);Object.assign(ball,{x,y,vx:(tx-x)/n,vy:(r.y-2-y-.5*G*n*n)/n,how:'shot',good,air:n})}
function ballStep(){ // gives back 'in' or 'out' at the moment a shot is decided
 if(ball.how==='lie'||ball.how==='held')return;
 ball.vy+=G;ball.x+=ball.vx;ball.y+=ball.vy;
 if(ball.how==='shot'&&--ball.air<=0){const r=rim();ball.how='loose';
  if(ball.good){ball.x=r.x;ball.y=r.y;ball.vx=.25;ball.vy=1.5;Sound.play('swish');return'in'}
  ball.vx=1.2+Math.random()*1.2;ball.vy=-3;Sound.play('clank');return'out'}
 if(ball.y>=ground()&&ball.how==='loose'){ball.y=ground();if(ball.vy>1.6){ball.vy*=-.62;ball.vx*=.8;Sound.play('dribble')}else{ball.vy=0;ball.vx*=.9;if(Math.abs(ball.vx)<.1)ball.how='lie'}}
 if(ball.x<L.hoop.x+4){ball.x=L.hoop.x+4;ball.vx=Math.abs(ball.vx)}const far=L.right-17;if(ball.x>far){ball.x=far;ball.vx=-Math.abs(ball.vx)*.5}
}
/* ---- the chess game: it stays on the table, also after a restart ---- */
let game=(()=>{try{const g=JSON.parse(localStorage.rockyChess);if(g.b.length===64&&!Chess.over(g))return g}catch(e){}return Chess.fresh()})(),lastMove=null,moveAge=99;
function chessMove(){
 const was=game,m=Chess.choose(game);if(!m)return'draw';
 game=Chess.move(game,m);lastMove=m;moveAge=0;Sound.play('clack');
 const end=Chess.over(game);try{localStorage.rockyChess=JSON.stringify(game)}catch(e){}
 return end||(Chess.check(game)?'check':game.took&&was.b[m.t].toLowerCase()==='q'?'queen':game.took?'took':'')}
const newGame=()=>{game=Chess.fresh();lastMove=null;moveAge=99};
/* ---- what he says ---- */
const SAY={
 in:['Yes! In!','Swish! Good word. Swish.','Parabola! I love you, parabola!','Two point for rock!'],
 out:['Miss. Wind did it.','Rim is bad at math.','Almost! Almost is also a number.','Hm. More angle.'],
 end:(a,b)=>a===b?`${a} of ${b}! All of them! Who is watching? You watching?`:a?`${a} of ${b} go in. The rest was science.`:`Zero of ${b}. We tell nobody.`,
 chess:['I play me. One of us will win.','Chess time. Other me is very good. Careful.','My move. Then my move. Fair.'],
 took:['Eat! Sorry, me.','I take that. Thank you, me.','Ow. I not see that. But I also did it.'],
 queen:['The queen! No! Yes! Both!'],check:['Check! Oh no. Oh yes.','Check. King is nervous.'],
 mate:['Checkmate! I win! Also I lose. Confusing day.'],draw:['Draw. I and me are same smart.'],
 stop:['Pause. Nobody move piece. I know where they are.','Later we finish. Do not help other me.'],
 book:['Book say light is wave and also piece. Light must pick!','Good chapter. The rock was hero. I add that part.','Octopus has three heart. I have zero. We average fine.','Book say you are mostly water. You hide it good.'],
 dance:['Moss is dancing. I only hold it.','Good beat! Four, four, four!']};
