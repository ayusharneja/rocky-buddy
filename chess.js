/* Real chess rules and a small opponent. Squares are 0 (a8) to 63 (h1). White pieces are capitals. */
const Chess=(()=>{
 const START='rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR',VAL={p:100,n:320,b:330,r:500,q:900,k:0};
 const fresh=()=>({b:START,w:true,c:'KQkq',e:-1,h:0,n:0});
 const up=p=>p!=='.'&&p<'a',DIAG=[[1,1],[1,-1],[-1,1],[-1,-1]],LINE=[[1,0],[-1,0],[0,1],[0,-1]],JUMP=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
 const WAYS={n:JUMP,b:DIAG,r:LINE,q:[...DIAG,...LINE],k:[...DIAG,...LINE]};
 const at=(x,y)=>x>=0&&x<8&&y>=0&&y<8?y*8+x:-1;
 function hit(b,q,white){ // is square q attacked by that side?
  const x=q%8,y=q>>3,mine=p=>white?p.toUpperCase():p,d=white?1:-1;
  for(const a of[-1,1]){const s=at(x+a,y+d);if(s>=0&&b[s]===mine('p'))return true}
  for(const k of['n','k'])for(const[a,c]of WAYS[k]){const s=at(x+a,y+c);if(s>=0&&b[s]===mine(k))return true}
  for(const[dirs,k]of[[DIAG,'b'],[LINE,'r']])for(const[a,c]of dirs)for(let i=1;;i++){const s=at(x+a*i,y+c*i);if(s<0)break;if(b[s]!=='.'){if(b[s]===mine(k)||b[s]===mine('q'))return true;break}}
  return false}
 function raw(s){
  const out=[],{b,w}=s;
  for(let f=0;f<64;f++){const p=b[f];if(p==='.'||up(p)!==w)continue;const k=p.toLowerCase(),x=f%8,y=f>>3;
   if(k==='p'){const d=w?-1:1,add=t=>{if(t>>3===(w?0:7))for(const z of'qrbn')out.push({f,t,z});else out.push({f,t})},one=at(x,y+d);
    if(b[one]==='.'){add(one);const two=at(x,y+2*d);if(y===(w?6:1)&&b[two]==='.')add(two)}
    for(const a of[-1,1]){const t=at(x+a,y+d);if(t>=0&&(b[t]!=='.'&&up(b[t])!==w||t===s.e))add(t)}continue}
   for(const[a,c]of WAYS[k])for(let i=1;;i++){const t=at(x+a*i,y+c*i);if(t<0||b[t]!=='.'&&up(b[t])===w)break;out.push({f,t});if(b[t]!=='.'||k==='n'||k==='k')break}
   if(k==='k'&&!hit(b,f,!w)){
    if(s.c.includes(w?'K':'k')&&b[f+1]==='.'&&b[f+2]==='.'&&!hit(b,f+1,!w))out.push({f,t:f+2});
    if(s.c.includes(w?'Q':'q')&&b[f-1]==='.'&&b[f-2]==='.'&&b[f-3]==='.'&&!hit(b,f-1,!w))out.push({f,t:f-2})}}
  return out}
 function move(s,m){
  const b=[...s.b],p=b[m.f],k=p.toLowerCase();let e=-1,c=s.c;
  const took=b[m.t]!=='.'||k==='p'&&m.t===s.e;if(k==='p'&&m.t===s.e)b[m.t+(s.w?8:-8)]='.';
  b[m.t]=m.z?(s.w?m.z.toUpperCase():m.z):p;b[m.f]='.';
  if(k==='p'&&Math.abs(m.t-m.f)===16)e=(m.f+m.t)/2;
  if(k==='k'&&Math.abs(m.t-m.f)===2){const r=m.t>m.f?m.t+1:m.t-2;b[(m.f+m.t)/2]=b[r];b[r]='.'}
  for(const[q,x]of[[60,'KQ'],[4,'kq'],[63,'K'],[56,'Q'],[7,'k'],[0,'q']])if(m.f===q||m.t===q)for(const z of x)c=c.replace(z,'');
  return{b:b.join(''),w:!s.w,c,e,h:k==='p'||took?0:s.h+1,n:s.n+1,took}}
 const check=(s,w=s.w)=>hit(s.b,s.b.indexOf(w?'K':'k'),!w);
 const moves=s=>raw(s).filter(m=>!check(move(s,m),s.w));
 function over(s){if(!moves(s).length)return check(s)?'mate':'draw';return s.h>=100||s.n>=240||/^[.kK]*$/.test(s.b)?'draw':''}
 function worth(s){let v=0;for(let i=0;i<64;i++){const p=s.b[i];if(p==='.')continue;const k=p.toLowerCase(),w=up(p),x=i%8,y=i>>3,mid=6-Math.abs(x-3.5)-Math.abs(y-3.5);
   v+=(w?1:-1)*(VAL[k]+(k==='p'?(w?6-y:y-1)*6+mid:k==='k'?0:mid*4))}return s.w?v:-v}
 function dig(s,d,a,z){const ms=moves(s);if(!ms.length)return check(s)?-9e4-d:0;if(!d)return worth(s);
  ms.sort((p,q)=>(s.b[q.t]!=='.')-(s.b[p.t]!=='.'));for(const m of ms){const v=-dig(move(s,m),d-1,-z,-a);if(v>=z)return z;if(v>a)a=v}return a}
 function choose(s,depth=1){let best=null,top=-1e9;for(const m of moves(s)){const v=-dig(move(s,m),depth,-1e6,1e6)+Math.random()*25;if(v>top){top=v;best=m}}return best}
 return{fresh,moves,move,check,over,choose}
})();
