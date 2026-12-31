/* Rocky himself: his expressions, his lines, and how each pixel of him is drawn. */
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)');
const cv=document.createElement('canvas');cv.width=50;cv.height=54;const g=cv.getContext('2d');
const INK='#241f2b',WH='#f7f0df',PINK='#c47a6e';
const CR=['#8a7560','#b59f80','#d3bf9c','#e8dabb'],GREY=['#40384a','#5f5566','#7f7382','#a09399','#bfb3b1'],RUST=['#5a3230','#87493a','#a9654a','#c38560','#d8a67c'],MOSS=['#263d47','#38585f','#4f7677','#6f958d','#95b3a3'],PLUM=['#5c3a4a','#865663','#a9727a','#c69391','#dcb3aa'];

/* ---- Expressions: change these to change his personality ----
   eyes: open wide half closed happy squint heart odd down | brow: none angry sad up one
   mouth: smile grin flat frown o smirk wobble teeth small  | arms: rest wave up hips chin
   moss: how high his moss sits (-1 droops, 2 stands up)    | fx: little symbols around him */
const M={
 calm:{t:'Calm',eyes:'open',mouth:'smile',arms:'rest',say:['I am rock. I am good at waiting.','You work. I sit. Good team.','Is quiet. I like quiet.']},
 happy:{t:'Happy',eyes:'happy',mouth:'grin',arms:'wave',moss:1,fx:'note',say:['Happy, happy! You here, I here!','Today is good day. I do math. Is good.','You are favorite human. I check all of them.']},
 laugh:{t:'Laughing',eyes:'squint',mouth:'grin',arms:'up',moss:1,fast:1,say:['Ha! Ha! Rock joke! Very hard joke!','You trip on nothing! Gravity is so funny!','Stop, stop! My moss is falling off!']},
 love:{t:'Loved',eyes:'heart',mouth:'smile',arms:'rest',moss:1,blush:1,fx:'heart',say:['Pat, pat. More pat, please?','Heart rate up. I have no heart. Strange!','You soft. I not soft. We friend anyway.']},
 think:{t:'Thinking',eyes:'up',brow:'one',mouth:'flat',arms:'chin',fx:'dots',say:['Thinking, thinking. Do not poke brain.','Big problem is many small problem. Cut, cut, cut!','I carry the two... yes. Yes!']},
 idea:{t:'Got it!',eyes:'wide',brow:'up',mouth:'grin',arms:'up',moss:2,hop:1,fx:'spark',say:['I know! I know! I am so smart!','Answer found! It hide behind wrong answer!','Venus day longer than Venus year. True! Look up!']},
 confused:{t:'Confused',eyes:'odd',brow:'one',mouth:'wobble',arms:'rest',fx:'quest',say:['What is this? Why human do this?','Banana is berry. Strawberry not berry. Who decide this?','I not understand. Say again, more slow?']},
 shock:{t:'Shocked',eyes:'wide',brow:'up',mouth:'o',arms:'up',moss:2,hop:1,fx:'bang',say:['WHAT! What, what, what?','You scare me! I almost jump! I have no knees!','Too loud! Too sudden! Bad!']},
 angry:{t:'Grumpy',eyes:'open',brow:'angry',mouth:'teeth',arms:'hips',shake:1,fx:'steam',say:['No poke! Bad poke! I am not button!','I am old four billion year. Show respect.','Hmph. I turn to stone now. Oh wait.']},
 sad:{t:'Sad',eyes:'down',brow:'sad',mouth:'frown',arms:'rest',moss:-1,fx:'tear',say:['You go away? I wait here. Always wait here.','Small sad. Not big sad. You stay, okay?','My feeling is heavy. Also I am heavy.']},
 proud:{t:'Smug',eyes:'half',mouth:'smirk',arms:'hips',moss:1,fx:'spark',say:['I win. You try good. But I win.','Easy, easy. I do this while sleeping.','Smartest rock on desk. Only rock on desk.']},
 sleep:{t:'Asleep',eyes:'closed',mouth:'small',arms:'rest',moss:-1,slow:1,fx:'zzz',say:['Zzz... seven times eight... fifty six... zzz','Zzz... no, my pebble... zzz','Sleep now. You sleep too. Brain need it.']}
};

/* ---- Pixel drawing ---- */
const SW=50,SH=54,OX=3,OY=11; let px;
const dot=(c,...q)=>q.forEach(([x,y])=>px.set(x+','+y,c)), run=(a,b,y)=>{const o=[];for(let x=a;x<=b;x++)o.push([x,y]);return o};
const pair=(c,...q)=>q.forEach(([x,y])=>dot(c,[x,y],[43-x,y]));
function ell(cx,cy,rx,ry){const o=[];for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)o.push([x,y]);return o}
function poly(p){const o=[];for(let y=0;y<44;y++)for(let x=0;x<44;x++){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j],v=y+.01;if((b>v)!==(e>v)&&x<(d-a)*(v-b)/(e-b)+a)c=!c}if(c)o.push([x,y])}return o}
function part(m,r){
 const S=new Set(m.map(q=>q+'')),X=m.map(q=>q[0]),Y=m.map(q=>q[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),k=r.length-1;
 for(const[x,y]of m)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=(x+a)+','+(y+b);if(!S.has(q)&&px.has(q))px.set(q,r[0])}
 for(const[x,y]of m){const a=(x-(x0+x1)/2)/((x1-x0+1)/2),b=(y-(y0+y1)/2)/((y1-y0+1)/2),z=Math.sqrt(Math.max(0,1-a*a-b*b));
  const l=-.45*a-.62*b+.55*z+.07*((x+y&1)*2-1);px.set(x+','+y,r[Math.max(k>3?1:0,Math.min(k,Math.floor(1+(l+.42)/1.1*k)))])}}
function line(a,b){const n=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]),1);for(let i=0;i<=n;i++){const x=Math.round(a[0]+(b[0]-a[0])*i/n),y=Math.round(a[1]+(b[1]-a[1])*i/n);dot(INK,[x,y],[x+1,y])}}

/* left eye box is x 15-18; pair() mirrors it to 25-28 */
function eyes(kind,y,gx,gy,shut){
 const full=(x,o=0)=>{for(let i=0;i<4;i++)for(let j=o;j<5;j++)if(!((i===0||i===3)&&(j===0||j===4)))dot(INK,[x+i,y+j])};
 const open=x=>{full(x);dot(WH,[x+1,y+1],[x+2,y+1],[x+1,y+2])};
 const wide=(x,a=0,b=0)=>{dot(INK,...ell(x+1.5,y+2,3.3,3.6));dot(WH,...ell(x+1.5,y+2,2.4,2.7));dot(INK,[x+1+a,y+1+b],[x+2+a,y+1+b],[x+1+a,y+2+b],[x+2+a,y+2+b])};
 const half=x=>{full(x,2);dot(INK,...run(x-1,x+4,y+2));dot(WH,[x+1,y+3])};
 if(shut||kind==='closed')return pair(INK,[15,y+3],[16,y+4],[17,y+4],[18,y+3]);
 if(kind==='happy')return pair(INK,[14,y+3],[15,y+2],[16,y+1],[17,y+1],[18,y+2],[19,y+3],[15,y+3],[18,y+3],[16,y+2],[17,y+2]);
 if(kind==='squint')return pair(INK,[14,y],[15,y],[16,y+1],[17,y+1],[18,y+2],[19,y+2],[16,y+3],[17,y+3],[14,y+4],[15,y+4]);
 if(kind==='heart')return pair('#a94f55',[14,y],[15,y],[18,y],[17,y],...run(13,19,y+1).slice(0),...run(13,19,y+2),...run(14,18,y+3),...run(15,17,y+4),[16,y+5]),pair(WH,[14,y+1]);
 if(kind==='wide'){wide(15,gx,gy);wide(25,gx,gy);return}
 if(kind==='half'){half(15);half(25);return}
 if(kind==='odd'){wide(15,gx,0);half(25);return}
 const a=kind==='up'?1:gx,b=kind==='up'?-1:kind==='down'?1:gy; y+=b; open(15+a);open(25+a);
}
function brows(k,y){
 if(k==='angry')pair(INK,[13,y-3],[14,y-3],[14,y-2],[15,y-2],[16,y-2],[16,y-1],[17,y-1],[18,y-1],[18,y],[19,y]);
 if(k==='sad')pair(INK,[13,y-1],[14,y-1],[15,y-2],[16,y-2],[17,y-3],[18,y-3]);
 if(k==='up')pair(INK,[14,y-4],...run(15,17,y-5),[18,y-4]);
 if(k==='one')dot(INK,[14,y-3],...run(15,17,y-4),[18,y-3],...run(25,28,y-1));
}
function mouth(k,y,t){
 const r=(a,b,j)=>dot(INK,...run(a,b,y+j));
 ({smile(){dot(INK,[19,y],[24,y]);r(20,23,1);dot(PINK,[21,y+2],[22,y+2])},
 grin(){r(18,25,0);r(18,25,1);r(19,24,2);r(20,23,3);dot(WH,...run(20,23,y));dot(PINK,[21,y+2],[22,y+2],[21,y+3],[22,y+3])},
 flat(){r(20,24,1)},small(){dot(INK,[21,y+1],[22,y+1]);if(t%4<2)dot(INK,[21,y+2],[22,y+2])},
 frown(){r(20,23,1);dot(INK,[19,y+2],[24,y+2])},
 o(){dot(INK,...ell(21.5,y+2,2.6,3));dot(PINK,[21,y+4],[22,y+4])},
 smirk(){r(19,22,2);dot(INK,[23,y+1],[24,y+1],[25,y],[25,y-1])},
 wobble(){for(let x=18;x<26;x++)dot(INK,[x,y+1+(x>>1&1)])},
 teeth(){r(18,25,0);r(18,25,1);r(18,25,2);r(18,25,3);for(const x of[19,20,22,23])dot(WH,[x,y+1],[x,y+2]);dot(WH,[24,y+1],[24,y+2])}})[k]()}
const SYM={heart:['#.#','###','.#.'],quest:['###','..#','.#.','...','.#.'],bang:['#','#','#','.','#'],z:['###','.#.','###'],Z:['####','..#.','.#..','####'],note:['.##','.#.','.#.','##.','##.'],spark:['.#.','###','.#.'],puff:['.##.','####','.##.'],drop:['.#','##','##']};
function draw(m,t,s){
 px=new Map; const beat=m.fast?1:m.slow?5:3,b=calm.matches?0:Math.floor(t/beat)%2,air=[];
 if(!s.sit){part(ell(14.5,39.3-(s.step===1?2:0),3.4,1.9),RUST);part(ell(27.5,39.3-(s.step===2?2:0),3.4,1.9),RUST);for(const x of[15,26])line([x,34],[x,37])}
 const j=calm.matches?0:b, A={rest:[[4,32],[40,32]],wave:[[4,32],[40,18+j*3]],up:[[3,15-j],[41,15-j]],hips:[[2,29],[42,29]],chin:[[4,32],[29,33+b]],box:s.punch===1?[[1,21],[31,29+b]]:s.punch===2?[[10,29+b],[3,24]]:[[9,28+b],[31,28+b]]}[m.arms];
 if(!s.sit&&m.arms!=='box'){line([8,27+b],A[0]);line([34,27+b],m.arms==='chin'?[38,31]:A[1]);
 part(ell(...A[0],2.4,2.4),CR); if(m.arms!=='chin')part(ell(...A[1],2.4,2.4),CR)}
 const body=poly([[6,30+b],[8,20+b],[13,11+b],[21,7+b],[29,9+b],[35,16+b],[38,27+b],[37,34],[31,37],[11,37],[7,35]]);part(body,GREY);
 dot(GREY[1],[34,20+b],[35,21+b],[35,22+b],[36,23+b],[10,31+b],[11,32+b],[12,32+b],[13,33+b],[30,33+b],[31,32+b],[32,32+b]);
 dot(GREY[4],[12,16+b],[13,15+b],[28,34+b],[11,33+b]);
 /* moss hair */
 const L=m.moss||0,fr=[0,1,3,2,0,1,2,0],ms=new Set;
 for(const[x,y]of body)if(x<31&&y<=12+b-(L>0?1:0)+(L<0?2:0)+fr[x%8])ms.add(x+','+y);
 for(const[x,h]of[[14,2],[16,3],[18,4],[20,3],[22,5],[24,4],[26,3],[28,2]]){const n=Math.max(0,Math.round(h*(L+1)/2)),top=body.filter(q=>q[0]===x).reduce((a,q)=>Math.min(a,q[1]),99);for(let k=1;k<=n;k++){ms.add(x+','+(top-k));if(k<n)ms.add((x+1)+','+(top-k))}}
 for(const q of ms){const[x,y]=q.split(',').map(Number);px.set(q,MOSS[y<10+b?4:(x+y)%3?3:2])}
 for(const q of ms){const[x,y]=q.split(',').map(Number),u=x+','+(y+1);if(!ms.has(u)&&px.has(u))px.set(u,MOSS[1])}
 /* face */
 const y=19+b; pair(PINK,[13,y+6],[14,y+6]); if(m.blush)pair(PINK,[12,y+6],[12,y+7],[13,y+7],[14,y+7]);
 brows(m.brow,y);eyes(m.eyes,y,s.gx,s.gy,s.shut);mouth(m.mouth,y+7,t);
 if(m.arms==='chin'&&!s.sit){dot(INK,...ell(...A[1],3.7,3.5));dot(CR[3],...ell(...A[1],2.7,2.5));dot(CR[2],[A[1][0]+2,A[1][1]+1],[A[1][0]+1,A[1][1]+2],[A[1][0]+1,A[1][1]+1])}
 /* boxing: a headband, and red gloves in front of him */
 if(m.arms==='box'){for(const[x,y]of body)if(y===14+b||y===15+b)px.set(x+','+y,y===14+b?'#c4615c':'#96434a');for(const h of s.punch===1?[A[1],A[0]]:[A[0],A[1]]){dot(INK,...ell(...h,4.4,4.2));dot('#a94f55',...ell(...h,3.4,3.2));dot('#d98a80',[h[0]-1,h[1]-2],[h[0]-2,h[1]-1]);dot(WH,[h[0]+2,h[1]+2],[h[0]+1,h[1]+2])}}
 /* outline */
 const out=[];for(const[q,c]of px)if(c!==INK){const[x,y]=q.split(',').map(Number);for(const[a,d]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=(x+a)+','+(y+d);if(!px.has(u))out.push(u)}}
 out.forEach(u=>px.set(u,INK));
 /* symbols */
 const sym=(n,x,y,c)=>SYM[n].forEach((r,j)=>[...r].forEach((v,i)=>v==='#'&&air.push([x+i,y+j,c]))),k=calm.matches?2:t%12,f=m.fx;
 if(f==='heart'){sym('heart',36,8-(k>>1),'#a94f55');sym('heart',4,10-((k+6)%12>>1),PINK)}
 if(f==='note'){sym('note',2,6+(k>>2&1),INK);sym('note',30,-3-(k>>2&1),INK)}
 if(f==='quest')sym('quest',36,3+(k>>2&1),WH);
 if(f==='bang'){sym('bang',36,-1,WH);sym('bang',38,-1,WH)}
 if(f==='dots')for(let i=0;i<=(k>>2);i++)air.push([33+i*3,8-i*3,WH],[34+i*3,8-i*3,WH],[33+i*3,7-i*3,WH],[34+i*3,7-i*3,WH]);
 if(f==='zzz'){sym('z',33,7,WH);if(k>3)sym('z',36,2,WH);if(k>7)sym('Z',40,-4,WH)}
 if(f==='steam'){sym('puff',2,10-(k>>1),WH);sym('puff',37,10-((k+5)%12>>1),WH)}
 if(f==='spark'){if(k%6<4)sym('spark',3,5,WH);if(k%6>1)sym('spark',36,2,WH)}
 if(f==='tear')dot(WH,...[[13,0],[14,0],[15,0],[13,1],[14,1],[15,1],[14,-1],[14,2]].map(([x,d])=>[x,y+6+(k>>1)+d]));
 g.clearRect(0,0,SW,SH);
 const age=t-s.t0,dy=calm.matches||!m.hop?0:[-2,-5,-6,-4,-1][age]||0,dx=calm.matches||!m.shake?0:t%2;
 if(!s.sit){g.fillStyle='#241f2b55';g.fillRect(OX+8,OY+40,28,3)}
 for(const[q,c]of px){const[x,y]=q.split(',');g.fillStyle=c;g.fillRect(+x+OX+dx,+y+OY+dy,1,1)}
 for(const[x,y,c]of air){g.fillStyle=c;g.fillRect(x+OX,y+OY+dy,1,1)}
}
