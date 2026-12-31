/* The room: where things stand and how they are drawn. One room pixel is K screen pixels. */
const view=$('room'),c=view.getContext('2d'),bg=document.createElement('canvas'),bc=bg.getContext('2d');
let K=3,RW=125,RH=216,L={},bgKey='';
function layout(){
 const r=view.parentElement.getBoundingClientRect();
 K=Math.max(2,Math.floor(Math.min(r.width/125,r.height/108)));RW=Math.ceil(r.width/K);RH=Math.ceil(r.height/K);
 view.width=bg.width=RW;view.height=bg.height=RH;view.style.width=RW*K+'px';view.style.height=RH*K+'px';
 const wide=RW>165,tall=RH>160,m=RW>>1,floor=RH-Math.min(66,Math.round(RH*.42)),base=floor+(tall?20:14),top=tall?Math.max(4,Math.min(64,floor-72)):3;
 L={wide,tall,floor,base,front:RH-(tall?12:4),bed:{x:3,w:54,cx:30},desk:{x:RW-59,w:56,cx:RW-31},
  win:wide?{x:m-17,y:top}:{x:7,y:top},clock:wide?{x:m-31,y:top+11}:{x:RW-17,y:top+11},shelf:wide?{x:m+23,y:top+24}:{x:49,y:top+(tall?30:24)}};
 L.hoop={x:RW>230?62:2,y:L.front-56};const tx=RW>230?RW-108:RW-39;L.chess={x:tx,w:36,cx:tx+18,top:L.front-26,y:L.front-10};L.right=RW>230?RW-24:tx-19; // as far right as he walks
 const bx=wide?(RW>230?m-52:m-34):45;L.box={x:bx,cx:bx+26,y:L.base+10,top:L.base-43,h:40};
 bgKey='';
}
const R=(x,k,y,w,h,col)=>{k.fillStyle=col;k.fillRect(x,y,w,h)};
function slab(k,x,y,w,h,r,i=2){R(x-1,k,y-1,w+2,h+2,INK);R(x,k,y,w,h,r[i]);R(x,k,y,w,1,r[i+1]);R(x,k,y,1,h,r[i+1]);R(x,k,y+h-2,w,2,r[i-1]);R(x+w-1,k,y,1,h,r[i-1])}
function disc(k,x,y,r,col){k.fillStyle=col;for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r+r*.6-j*j));k.fillRect(x-w,y+j,w*2+1,1)}}
function ray(k,x,y,a,len,col){k.fillStyle=col;for(let i=0;i<=len;i++)k.fillRect(Math.round(x+Math.sin(a)*i),Math.round(y-Math.cos(a)*i),1,1)}
const SKY=h=>h<5||h>=21?['#2b3048','#38405c']:h<8?['#a98a92','#d3ad95']:h<17?['#93abb0','#b4c4bd']:['#8a6a7c','#c98f74'];
function backdrop(h){
 const k=bc,F=L.floor;R(0,k,0,RW,F,'#8f9a94');for(let x=4;x<RW;x+=10)R(x,k,0,3,F,'#89948e');
 R(0,k,F-6,RW,6,CR[1]);R(0,k,F-6,RW,1,CR[2]);R(0,k,F-1,RW,1,INK);
 R(0,k,F,RW,RH-F,'#8c7462');for(let y=F,i=0;y<RH;y+=9,i++){R(0,k,y+8,RW,1,'#735d50');for(let x=(i%2)*22+8;x<RW;x+=44)R(x,k,y,1,8,'#735d50')}
 const rx=RW>>1,ry=L.front-4;for(let j=-8;j<=8;j++){const w=Math.floor(46*Math.sqrt(1-(j/8.6)**2));R(rx-w,k,ry+j,w*2,1,Math.abs(j)>6?PLUM[0]:Math.abs(j)===4?CR[2]:PLUM[1])}
 /* window */
 const w=L.win,s=SKY(h);slab(k,w.x,w.y,34,31,CR,2);R(w.x+3,k,w.y+3,28,25,s[0]);R(w.x+3,k,w.y+16,28,12,s[1]);
 if(h<5||h>=21){for(const[a,b]of[[6,6],[13,10],[9,17],[20,5],[27,20],[17,22]])R(w.x+a,k,w.y+b,1,1,WH);disc(k,w.x+25,w.y+9,3,CR[3]);R(w.x+23,k,w.y+7,2,3,s[0])}
 else disc(k,w.x+(h<12?24:10),w.y+(h<8||h>=17?18:9),3,h<17&&h>=8?WH:'#e0b07f');
 L.sky=s;
 /* shelf: books, radio, ball */
 const q=L.shelf;slab(k,q.x,q.y,33,2,RUST,2);[[RUST[2],8],[MOSS[2],10],[CR[2],7],[PLUM[2],9]].forEach(([col,t],i)=>{R(q.x+1+i*3,k,q.y-1-t,3,t,INK);R(q.x+1+i*3,k,q.y-t,2,t-1,col)});
 slab(k,q.x+15,q.y-9,11,7,GREY,2);disc(k,q.x+18,q.y-5,1,INK);R(q.x+21,k,q.y-7,4,1,CR[3]);R(q.x+21,k,q.y-4,4,1,INK);
 slab(k,q.x+28,q.y-4,4,2,RUST,2);for(const[a,b]of[[0,4],[2,6],[4,4]]){R(q.x+27+a,k,q.y-4-b,2,b-1,MOSS[2]);R(q.x+27+a,k,q.y-4-b,1,1,MOSS[4])}
}
function clock(d){const{x,y}=L.clock;disc(c,x,y,9,INK);disc(c,x,y,8,RUST[2]);disc(c,x,y,6,CR[3]);for(const[a,b]of[[0,-5],[5,0],[0,5],[-5,0]])R(x+a,c,y+b,1,1,CR[0]);
 const mi=d.getMinutes()/60,hr=(d.getHours()%12+mi)/12;ray(c,x,y,hr*2*Math.PI,3,INK);ray(c,x,y,mi*2*Math.PI,5,INK)}
function bed(who,t){
 const{x}=L.bed,b=L.base,top=b-19+(who&&t%16<8?1:0);slab(c,x,b-37,54,36,RUST,2);R(x+4,c,b-33,46,2,RUST[1]);slab(c,x+8,b-31,38,16,CR,2);
 if(who)who(L.bed.cx,top+11);
 slab(c,x+1,top,52,b-top-1,MOSS,2);R(x+1,c,top,52,4,CR[3]);R(x+1,c,top+4,52,1,CR[1]);
 for(let i=0;i<5;i++)for(let j=0;j<2;j++)if((i+j)%2)R(x+4+i*10,c,top+7+j*6,7,4,PLUM[1+j]);
 R(x-1,c,b-6,56,6,INK);R(x,c,b-5,54,4,RUST[1])}
function desk(who,t,on){
 const{x,cx}=L.desk,b=L.base,top=b-22;if(who)who(cx,top+9);
 R(x+1,c,top,54,b-top,INK);R(x+19,c,top+5,30,b-top-5,'#403038');slab(c,x+2,top+5,15,b-top-6,RUST,2);for(const y of[top+7,top+14]){R(x+4,c,y,11,5,RUST[1]);R(x+8,c,y+2,3,1,CR[2])}slab(c,x+50,top+5,3,b-top-6,RUST,2);
 slab(c,x,top,56,4,RUST,3);
 /* lamp */
 R(x+3,c,top-3,8,2,INK);R(x+6,c,top-14,2,12,INK);slab(c,x+2,top-19,10,5,PLUM,2);if(on)R(x+3,c,top-14,8,1,'#f0d39a');
 /* books and open notebook */
 [[RUST,0],[MOSS,3],[CR,6]].forEach(([r,o])=>{R(x+44,c,top-3-o,11,3,INK);R(x+45,c,top-3-o,9,2,r[2])});
 const f=on&&t%70<4;R(x+17,c,top-3,23,4,INK);R(x+18,c,top-3,10,3,WH);R(x+29,c,top-3,10,3,WH);if(f)R(x+27,c,top-7,2,5,WH);for(const a of[20,31])R(x+a,c,top-2,6,1,GREY[4]);
 if(who){const p=on&&!calm.matches?[0,1,2,1][t%4]:0,hx=x+34+p,hy=top-1;for(const[a,y]of[[x+18,top],[hx,hy]]){disc(c,a,y,3,INK);disc(c,a,y,2,CR[3])}ray(c,hx+1,hy-2,.5,6,RUST[4])}}
function hoop(){const{x,y}=L.hoop,b=L.front-2;R(x,c,y-16,4,b-y+16,INK);R(x+1,c,y-15,2,b-y+14,GREY[2]);slab(c,x,b-3,14,3,GREY,2);R(x+3,c,y-17,4,20,INK);R(x+4,c,y-16,2,18,WH);R(x+4,c,y-7,2,4,RUST[3])}
/* the bag hangs from the ceiling, so its lower end swings the widest */
function punchBag(){
 const{x,top,h}=L.box,end=top+h,off=y=>Math.round(Math.sin(bag.a)*30*y/end),C=['#6d3038','#96434a','#b9615f'];
 for(let y=0;y<top-7;y++)R(x+off(y)-(y>>1&1),c,y,2,1,y%4<2?INK:GREY[3]);
 for(let i=0;i<7;i++){const y=top-7+i,o=x+off(y);R(o-i,c,y,1,1,INK);R(o+i,c,y,1,1,INK)}
 for(let i=0;i<h;i++){const y=top+i,o=x+off(y),e=i<2||i>h-3?1:0,band=i>5&&i<9||i>h-9&&i<h-5;R(o-8+e,c,y,17-e*2,1,INK);if(i&&i<h-1){R(o-7+e,c,y,15-e*2,1,band?CR[2]:C[1]);R(o-6+e,c,y,2,1,band?CR[3]:C[2]);R(o+4-e,c,y,4,1,band?CR[0]:C[0])}}
 if(bag.hit>0){const o=x+off(top+32);for(const[a,b]of[[9,-3],[11,1],[9,5]])R(o+a,c,top+31+b,2,1,WH)}}
function net(){const{x,y}=L.hoop;R(x+6,c,y,13,2,INK);R(x+7,c,y,11,1,RUST[3]);for(let j=0;j<8;j++)for(let i=0;i<11;i++){const n=j>>2;if(i>=n&&i<11-n&&((i+j)%4===0||(i-j+16)%4===0))R(x+7+i,c,y+2+j,1,1,WH)}}
function drawBall(){const x=Math.round(ball.x),y=Math.round(ball.y),r=Math.round(ball.x/5)&1;disc(c,x,y,4,INK);disc(c,x,y,3,RUST[3]);if(r)R(x,c,y-3,1,7,RUST[1]);else R(x-3,c,y,7,1,RUST[1]);R(x-1,c,y-2,1,1,RUST[4])}
/* pieces are 2 wide and stand up out of their square: taller means more important */
const TALL={p:2,n:3,b:3,r:3,q:4,k:5};
function table(who){
 const{x,top}=L.chess,b=L.front+4;if(who)who(L.chess.cx,top+10);
 for(const a of[x+2,x+31]){R(a-1,c,top+18,5,b-top-18,INK);R(a,c,top+18,3,b-top-19,RUST[2])}
 slab(c,x,top,36,20,RUST,2);
 for(let i=0;i<64;i++){const q=i%8,r=i>>3;R(x+2+q*4,c,top+1+r*2,4,2,(q+r)%2?MOSS[2]:CR[2])}
 if(lastMove)for(const q of[lastMove.f,lastMove.t])R(x+2+q%8*4,c,top+1+(q>>3)*2,4,2,'#c98f74');
 if(who)for(const a of[x+5,x+31]){disc(c,a,top,3,INK);disc(c,a,top,2,CR[3])}
 for(let i=0;i<64;i++){const p=game.b[i];if(p==='.')continue;const h=TALL[p.toLowerCase()],lift=lastMove&&lastMove.t===i&&moveAge<8?Math.min(4,8-moveAge):0,X=x+3+i%8*4,Y=top+3+(i>>3)*2-lift,w=p<'a';
  R(X,c,Y-h,2,h,w?WH:INK);if(w)R(X+1,c,Y-1,1,1,CR[1]);if(p.toLowerCase()==='n')R(X+(w?1:0),c,Y-h,1,1,w?CR[1]:GREY[2])
  if(lift&&who){disc(c,X+1,Y-h-2,3,INK);disc(c,X+1,Y-h-2,2,CR[3])}}
}
function book(x,y,t){const f=t%60<4;R(x-13,c,y-9,27,12,INK);R(x-12,c,y-8,25,10,PLUM[1]);R(x-11,c,y-9,11,9,WH);R(x+1,c,y-9,11,9,WH);if(f)R(x-1,c,y-13,3,12,WH);for(let j=0;j<3;j++){R(x-9,c,y-7+j*2,7,1,GREY[4]);R(x+3,c,y-7+j*2,7,1,GREY[4])}for(const a of[x-13,x+13]){disc(c,a,y-2,3,INK);disc(c,a,y-2,2,CR[3])}}
/* everything, back to front. a = Rocky: {place,x,y} */
function paint(a,t,o){
 const d=new Date(),h=d.getHours(),key=h+'|'+RW+'|'+RH;if(key!==bgKey){backdrop(h);bgKey=key}
 c.drawImage(bg,0,0);
 if(h>=5&&h<21){const w=L.win,p=(t>>3)%44-12;c.save();c.beginPath();c.rect(w.x+3,w.y+3,28,25);c.clip();R(w.x+p,c,w.y+12,11,3,WH);R(w.x+p+3,c,w.y+10,5,2,WH);c.restore()}
 const w=L.win;R(w.x+16,c,w.y+3,2,25,CR[2]);R(w.x+3,c,w.y+15,28,1,CR[2]);R(w.x-2,c,w.y-3,38,3,INK);R(w.x-1,c,w.y,6,29,PLUM[1]);R(w.x+29,c,w.y,6,29,PLUM[1]);R(w.x+1,c,w.y,1,29,PLUM[2]);R(w.x+31,c,w.y,1,29,PLUM[2]);
 clock(d);
 if(o.music){const q=L.shelf;SYM.note.forEach((r,j)=>[...r].forEach((v,i)=>v==='#'&&R(q.x+16+i+(t>>2&1)*4,c,q.y-18+j-(t>>2&1)*2,1,1,INK)))}
 const put=(x,y)=>c.drawImage(cv,Math.round(x)-25,Math.round(y)-52);
 bed(a.place==='bed'&&put,t);desk(a.place==='desk'&&put,t,o.study);punchBag();if(a.place==='box')put(L.box.cx,L.box.y);hoop();if(a.place==='floor')put(a.x,a.y+(o.read?4:0));if(a.place==='floor'&&o.read)book(Math.round(a.x),Math.round(a.y)-2,t);drawBall();net();table(a.place==='chess'&&put);
 const dark=o.sleep?.52:h>=20||h<6?.2:0;if(dark){c.fillStyle=`rgba(30,30,62,${dark})`;c.fillRect(0,0,RW,RH)}
 if(o.study){c.save();c.globalAlpha=.06;for(const r of[34,25,16])disc(c,L.desk.x+14,L.base-26,r,'#ffdf9e');c.restore()}
 if(o.sleep)for(let i=0;i<=(t%24>>3);i++)SYM.z.forEach((r,j)=>[...r].forEach((v,n)=>v==='#'&&R(L.bed.cx+15+i*5+n,c,L.base-52-i*7+j,1,1,WH)))
}
function what(x,y,a){
 const hit=(l,t,w,h)=>x>=l&&x<l+w&&y>=t&&y<t+h,b=L.base;
 const at=a.place==='bed'?[L.bed.cx,b-8]:a.place==='desk'?[L.desk.cx,b-13]:a.place==='box'?[L.box.cx,L.box.y]:a.place==='chess'?[L.chess.cx,L.chess.top+9]:[a.x,a.y];
 const onRock=hit(at[0]-21,at[1]-42,42,a.place==='floor'?44:31);if(onRock&&a.place!=='floor')return'rock';
 if(hit(L.chess.x-1,L.chess.top-4,38,L.front+5-L.chess.top))return'chess';if(onRock)return'rock';
 if(hit(L.hoop.x-2,L.hoop.y-18,23,22)||hit(L.hoop.x-2,L.hoop.y,8,60)||hit(ball.x-8,ball.y-8,16,16))return'ball';
 if(hit(L.box.x-9,L.box.top-8,18,L.box.h+10))return'bag';
 if(hit(L.shelf.x+27,L.shelf.y-14,10,18))return'plant';if(hit(L.shelf.x,L.shelf.y-14,28,20))return'radio';
 if(hit(L.clock.x-11,L.clock.y-11,22,22))return'clock';if(hit(L.win.x-3,L.win.y-3,40,38))return'window';
 if(hit(L.bed.x,b-38,54,40))return'bed';if(hit(L.desk.x,b-42,56,44))return'desk';return y>L.floor?'floor':'wall'}
