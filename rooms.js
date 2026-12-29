// Six interiors. Each draws its own environment and registers tappable objects.
(()=>{const T=Math.PI*2,M=['What bullying is','When joking crosses a line','Online behaviour','Exclusion and rumours','Seeing their side','Safe bystanding','Getting help','Repairing harm','Leading by example','Creating change'];
const S={ideas:new Set(),towers:[2,3,1,4],lit:new Set(),pulse:[],arcs:[],mod:-1};
const sky=[['#031a22','#050508'],['#160b2e','#050508'],['#2a0718','#050508'],['#1c1418','#050508'],['#04202a','#0b0716'],['#000004','#12061c']];
const intro=['Workshop: tap the floor pads to plant ideas and watch them link.','Lab: tap a rung of the helix to scan a draft module.','Venture yard: tap a tower to build it, floor by floor.','Hall: tap a seat to light a lantern and bring someone in.','Signal room: tap a node and watch the message travel.','Orbit: tap a point to open a link across the globe. Illustrative only.'];
let hits=[];
function draw(i,c,w,h,age,t,mx){hits=[];const k=Math.min(w/360,h/430),e=1-Math.pow(1-Math.min(1,age/1.8),3),turn=mx*.6+Math.sin(t*.25)*.1;
const P=(X,Y,Z)=>{const a=X*Math.cos(turn)-Z*Math.sin(turn),b=X*Math.sin(turn)+Z*Math.cos(turn),f=460/(460+b)*k;return[w/2+a*f,h*.56-(Y+b*.3)*f,f]};
const L=(pts,col,al=1,lw=1,fill)=>{c.beginPath();pts.forEach((p,j)=>{const q=P(...p);j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});if(fill){c.fillStyle=col;c.globalAlpha=al*fill;c.fill()}c.strokeStyle=col;c.globalAlpha=al;c.lineWidth=lw;c.stroke();c.globalAlpha=1};
const D=(p,r,col,al=1)=>{const q=P(...p);c.fillStyle=col;for(const[m,o]of[[3,.14],[1,1]]){c.globalAlpha=al*o;c.beginPath();c.arc(q[0],q[1],r*m*q[2],0,T);c.fill()}c.globalAlpha=1};
const hit=(p,r,fn)=>{const q=P(...p);hits.push({x:q[0],y:q[1],r:r*q[2],fn})};
const text=(s,p,col)=>{const q=P(...p);c.fillStyle=col;c.font='600 13px system-ui';c.textAlign='center';c.fillText(s,q[0],q[1])};
const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,sky[i][0]);g.addColorStop(1,sky[i][1]);c.fillStyle=g;c.fillRect(0,0,w,h);
for(let n=0;n<40;n++)D([(n*97%400)-200,((n*53+t*(i===2?0:9))%300)-130,(n*61%240)-60],.9,'#F5F5F7',.25);
if(i===0){for(let n=-4;n<=4;n++){const end=[n*44,120+(n&1)*45+Math.sin(t+n)*5,70];L([[n*44,300,70],end],'#9696A3',.4*e);D(end,5,n&1?'#FF2E93':'#00F5FF',e)}
 for(let y=-60;y<=90;y+=50)L([[-190,y,170],[190,y,170]],'#00F5FF',.14*e);for(let x=-190;x<=190;x+=76)L([[x,-90,170],[x,100,170]],'#00F5FF',.14*e);
 for(let n=-4;n<=4;n++){L([[n*40,-90,-160],[n*40,-90,-160+320*e]],'#00F5FF',.3);L([[-160,-90,n*40],[-160+320*e,-90,n*40]],'#00F5FF',.3)}
 for(const[r,y,d]of[[60,110,1],[36,135,-1.6]])L(Array.from({length:25},(_,j)=>{const a=j/24*T+t*.4*d,s=r+(j%2)*9;return[Math.cos(a)*s,y,Math.sin(a)*s]}),'#00F5FF',.6*e,2);
 const on=[];for(let n=0;n<12;n++){const x=(n%4-1.5)*70,z=((n/4|0)-1)*75,p=[x,-90,z];L([[x-22,-90,z-22],[x+22,-90,z-22],[x+22,-90,z+22],[x-22,-90,z+22],[x-22,-90,z-22]],'#00F5FF',.7*e,1,.12);
  if(S.ideas.has(n)){const b=[x,-30+Math.sin(t*2+n)*7,z];L([p,b],'#F5F5F7',.4);D(b,8,'#00F5FF');on.push(b)}hit(p,30,()=>{S.ideas.has(n)?S.ideas.delete(n):S.ideas.add(n);return S.ideas.size+' ideas planted. Ideas grow when they connect.'})}
 if(on.length>1)L(on,'#FF2E93',.9,2)}
if(i===1){for(let y=-130;y<=140;y+=90)L(Array.from({length:41},(_,j)=>[Math.cos(j/40*T)*130,y,Math.sin(j/40*T)*130]),'#8B5CF6',.3*e);
 for(let n=0;n<10*e;n++){const y=-110+n*25,a=t*.5+n*.65,A=[Math.cos(a)*75,y,Math.sin(a)*75],B=[-A[0],y,-A[2]],s=S.mod===n;L([A,B],s?'#00F5FF':'#8B5CF6',s?1:.6,s?4:2);D(A,6,'#00F5FF');D(B,6,'#FF2E93');hit(A,22,()=>{S.mod=n;return'Module '+(n+1)+': '+M[n]+' (lessons not written yet).'});hit(B,22,hits[hits.length-1].fn)}
 const y=((t*60)%280)-130;L([[-130,y,0],[130,y,0]],'#00F5FF',.5,2)}
if(i===2){for(let n=0;n<13;n++){const x=-270+n*42,y=-100+(70+n*67%150)*e;L([[x,-100,180],[x,y,180],[x+30,y,180],[x+30,-100,180]],'#8B5CF6',.45,1,.3);for(let v=-80;v<y-10;v+=24)D([x+8+(v+n&1)*14,v,180],1.5,'#F5F5F7',.6)}
 for(let z=-90;z<=180;z+=54)L([[-200,-100,z],[200,-100,z]],'#FF2E93',.2);['Idea','Test','Team','Launch'].forEach((name,n)=>{const x=(n-1.5)*78,floors=1+S.towers[n];for(let f=0;f<floors;f++){const y=-100+f*42*e,r=28-f*2,box=yy=>[[x-r,yy,-r],[x+r,yy,-r],[x+r,yy,r],[x-r,yy,r],[x-r,yy,-r]];L(box(y),'#FF2E93',.9,1,.25);L(box(y+36),'#FF2E93',.9,1.5,.35);for(const[a,b]of[[-r,-r],[r,-r],[r,r]])L([[x+a,y,b],[x+a,y+36,b]],'#FF2E93',.7);D([x+Math.sin(t+f+n)*r*.6,y+13,-r],2.5,'#F5F5F7')}text(name,[x,-128,-30],'#F5F5F7');hit([x,-100+floors*21,0],55,()=>{S.towers[n]=(S.towers[n]+1)%6;return name+': '+(S.towers[n]+1)+' floors. Small steps build a venture.'})})}
if(i===3){for(let n=0;n<4;n++){const R=130+n*38,z=40+n*45,A=Array.from({length:25},(_,j)=>{const a=j/24*Math.PI;return[Math.cos(a)*R,-95+Math.sin(a)*R*1.3*e,z]});L(A,n&1?'#FF2E93':'#F5F5F7',.35,3);A.forEach((p,j)=>j%3==1&&D(p,2.5,'#F5F5F7',.5+.4*Math.sin(t*2+j+n)))}
 L(Array.from({length:33},(_,j)=>[Math.cos(j/32*T)*45,-105,Math.sin(j/32*T)*45]),'#F5F5F7',.9,2,.12);D([0,-60+Math.sin(t)*5,0],12,'#FF2E93');
 for(let r=0;r<4*e;r++)for(let n=0;n<9;n++){const a=Math.PI*(n/8),R=85+r*34,p=[Math.cos(a)*R,-95+r*28,Math.sin(a)*R],id=r*9+n,on=S.lit.has(id);if(on){L([p,[0,-60,0]],'#FFB0D3',.25);D(p,7,n%2?'#00F5FF':'#FF2E93')}else D(p,3.5,'#9696A3',.7);hit(p,17,()=>{on?S.lit.delete(id):S.lit.add(id);return S.lit.size+' lanterns lit on this screen. Who would you invite?'})}}
if(i>3){const N=i===4?42:16,R=115,spin=t*.18,at=n=>{const y=1-2*(n+.5)/N,r=Math.sqrt(1-y*y),a=n*2.4+spin;return[Math.cos(a)*r*R,y*R,Math.sin(a)*r*R]};
 if(i===4){S.pulse=S.pulse.filter(p=>t-p.at<3);for(let n=0;n<N*e;n++){const p=at(n),lit=S.pulse.some(u=>Math.abs(Math.hypot(...at(u.n).map((v,j)=>v-p[j]))-(t-u.at)*120)<35);L([p,at((n+8)%N)],'#00F5FF',lit?.9:.18,lit?2:1);D(p,lit?9:4,lit?'#FF2E93':'#00F5FF');hit(p,22,()=>{S.pulse.push({n,at:t});return'Signal sent. One message can reach many people.'})}}
 else{for(let m=0;m<6;m++){const a=m*Math.PI/6+spin;L(Array.from({length:37},(_,j)=>[Math.cos(j/36*T)*Math.cos(a)*R,Math.sin(j/36*T)*R,Math.cos(j/36*T)*Math.sin(a)*R]),'#8B5CF6',.45*e)}
  for(const y of[-70,0,70]){const r=Math.sqrt(R*R-y*y);L(Array.from({length:37},(_,j)=>[Math.cos(j/36*T)*r,y,Math.sin(j/36*T)*r]),'#8B5CF6',.45*e)}
  L(Array.from({length:49},(_,j)=>[Math.cos(j/48*T)*165,Math.sin(j/48*T+t*.3)*35,Math.sin(j/48*T)*165]),'#F5F5F7',.3);
  S.arcs.forEach(([a,b,s])=>{const A=at(a),B=at(b),q=Math.min(1,(t-s)/1.2);L(Array.from({length:25},(_,j)=>{const u=j/24*q,lift=1+Math.sin(u*Math.PI)*.5;return A.map((v,d)=>(v+(B[d]-v)*u)*lift)}),'#FF2E93',.95,2.5)});
  for(let n=0;n<N;n++){const p=at(n);D(p,5,'#00F5FF',e);hit(p,24,()=>{S.arcs.push([n,(n+5+S.arcs.length)%N,t]);S.arcs=S.arcs.slice(-8);return'Link opened. Collaboration starts with one hello.'})}}}
}
let cycle=0;
window.NJJRooms={intro,draw,tap:(x,y)=>{let best,d=1e9;hits.forEach(o=>{const q=Math.hypot(o.x-x,o.y-y);if(q<Math.max(24,o.r)&&q<d){d=q;best=o}});return best?.fn()},next:()=>hits.length?hits[(cycle+=7)%hits.length].fn():''}})();
