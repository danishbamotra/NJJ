(()=>{const sec=document.querySelector('#world-map');if(!sec)return;
const cv=sec.querySelector('canvas'),x=cv.getContext('2d'),stage=sec.querySelector('.stage3d'),panel=sec.querySelector('.wpanel'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const C='#00F5FF',P='#FF2E93',W='#F5F5F7',V='#8B5CF6';
const L=[['Innovation Hub','Hub',C,'Turn an idea into action.',[['Campaign Builder','#campaign'],['Scenario Lab','#lab']]],
['Research Lab','Lab',V,'Study the draft learning path.',[['Virtual Academy','#academy']]],
['Entrepreneurship Centre','Ventures',P,'Explore initiatives as they are published.',[['Initiatives','platform.html#initiatives']]],
['Community Hall','Hall',W,'Choose what you will do this week.',[['Community','#community']]],
['Ambassador Network','Network',C,'Learn about the role and apply when it opens.',[['Youth Ambassadors','platform.html#ambassadors']]],
['Global Collaboration Zone','Global',P,'Meet the captains once profiles are approved.',[['Captains','platform.html#captains']]]];
let w=0,h=0,yaw=.4,goal=null,sel=-1,drag=null,seen=false,zoom=1;
const pos=i=>{const a=i*Math.PI/3;return[Math.sin(a)*100,Math.cos(a)*100]};
const stars=Array.from({length:70},()=>[(Math.random()-.5)*340,40+Math.random()*130,(Math.random()-.5)*340]);
const pins=L.map((l,i)=>{const b=document.createElement('button');b.className='pin';b.style.setProperty('--k',l[2]);b.setAttribute('aria-label',l[0]);b.textContent=innerWidth<700?l[1]:l[0];b.onclick=()=>pick(i);stage.append(b);return b});
let room=null,born=0,mx=0,vel=0,dive=-1,last=0;const touches=new Map();
const hud=document.createElement('div');hud.className='hud';hud.hidden=true;hud.innerHTML='<p aria-live="polite"></p><button class="cta">Try an object</button><button class="cta">Back to campus</button><a class="cta solid">Open this space</a>';stage.after(hud);
const say=m=>m&&(hud.firstChild.textContent=m),[,tryB,outB]=hud.children;
tryB.onclick=()=>{say(NJJRooms.next());still&&draw(0)};outB.onclick=()=>{room=null;hud.hidden=true;panel.hidden=false;stage.classList.remove('inside');zoom=still?1:2.4;draw(performance.now());pins[sel].focus({preventScroll:true})};
function enter(i){hud.lastElementChild.href='platform.html#'+['hub','lab','venture','hall','network','global'][i];const go=()=>{room=i;born=still?-9:performance.now()/1000;hud.hidden=false;panel.hidden=true;stage.classList.add('inside');say(NJJRooms.intro[i]);dive=-1;draw(performance.now());tryB.focus({preventScroll:true})};if(still)return go();dive=i;stage.classList.remove('flash');void stage.offsetWidth;stage.classList.add('flash');setTimeout(go,650)}
function pick(i){sel=i;goal=i*Math.PI/3-Math.PI;while(goal-yaw>Math.PI)goal-=2*Math.PI;while(yaw-goal>Math.PI)goal+=2*Math.PI;if(still)yaw=goal;
const l=L[i];panel.style.setProperty('--k',l[2]);panel.innerHTML=`<h3>${l[0]}</h3><p>${l[3]}</p><div class="row"><button class="cta solid">Step inside</button>${l[4].map(a=>`<a class="cta" href="${a[1]}">Enter ${a[0]}</a>`).join('')}</div>`;panel.querySelector('button').onclick=()=>enter(i);panel.classList.remove('in');void panel.offsetWidth;panel.classList.add('in');pins.forEach((p,j)=>p.setAttribute('aria-pressed',i===j));still&&draw(0)}
function pr(X,Y,Z){const c=Math.cos(yaw),s=Math.sin(yaw),a=X*c-Z*s,b=X*s+Z*c,p=.55,d=340/zoom+b*Math.cos(p)-Y*Math.sin(p),f=340*Math.min(w*.4,h*.62)/100/d*.95;return[w/2+a*f,h*.51-(Y*Math.cos(p)+b*Math.sin(p))*f,d]}
const line=(pts,col,al=1,lw=1)=>{x.beginPath();pts.forEach((p,i)=>{const q=pr(...p);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.strokeStyle=col;x.globalAlpha=al;x.lineWidth=lw;x.stroke();x.globalAlpha=1};
const ring=(cx,y,cz,r,n,rot=0)=>Array.from({length:n+1},(_,i)=>{const a=i/n*2*Math.PI+rot;return[cx+Math.cos(a)*r,y,cz+Math.sin(a)*r]});
function prism(cx,cz,n,levels,col,t){let prev;levels.forEach(([y,r],k)=>{const g=ring(cx,y,cz,r,n,t*(k%2?1:-1)*.3);x.beginPath();g.forEach((p,i)=>{const q=pr(...p);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.fillStyle=col;x.globalAlpha=.1;x.fill();line(g,col,.95,1.5);prev&&g.forEach((p,i)=>{if(!i)return;const face=[prev[i-1],prev[i],p,g[i-1]],q=face.map(v=>pr(...v));x.beginPath();q.forEach((v,j)=>j?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1]));x.closePath();
x.fillStyle='#0c0c14';x.globalAlpha=.55;x.fill();x.fillStyle=col;x.globalAlpha=.08+.3*Math.max(0,Math.cos(i/n*6.283+yaw+1));x.fill();x.globalAlpha=1;line([prev[i],p],col,.5);
if(n>3)for(let k=1;k<4;k++){const u=q[0].map((v,d)=>(v+q[1][d])/2),v=q[3].map((v,d)=>(v+q[2][d])/2);x.fillStyle=W;x.globalAlpha=Math.sin(t*1.3+i*7+k*3)>.1?.85:.15;x.fillRect(u[0]+(v[0]-u[0])*k/4-1,u[1]+(v[1]-u[1])*k/4-1,2,3)}x.globalAlpha=1});prev=g})}
function build(i,t){const[cx,cz]=pos(i),c=L[i][2],up=sel===i?1.2:1,S=levels=>levels.map(([y,r])=>[y*up,r]);
if(i===0)prism(cx,cz,4,S([[0,18],[22,11],[46,15],[64,3]]),c,t);
if(i===1)prism(cx,cz,4,S([[2,1],[26,20],[50,1]]),c,t*2);
if(i===2)prism(cx,cz,4,S([[0,22],[12,22],[12,15],[28,15],[28,8],[46,8]]),c,0);
if(i===3)prism(cx,cz,6,S([[0,23],[16,23],[30,15],[38,3]]),c,0);
if(i===4){const o=ring(cx,30,cz,20,5,t);o.forEach(p=>{line([[cx,44*up,cz],p,[cx,0,cz]],c,.5);prism(p[0],p[2],3,[[27,3],[34,1]],c,t)});line(o,c)}
if(i===5){const r=22,y=30;line(ring(cx,y,cz,r,30),c);for(let k=0;k<3;k++){const a=k*1.05+t*.5;line(Array.from({length:31},(_,j)=>{const b=j/30*2*Math.PI;return[cx+Math.cos(a)*Math.cos(b)*r,y+Math.sin(b)*r,cz+Math.sin(a)*Math.cos(b)*r]}),c,.8)}}}
function draw(ms){const t=still?0:ms/1000;if(room!==null){NJJRooms.draw(room,x,w,h,still?9:t-born,t,mx);return}
if(!drag&&Math.abs(vel)>.0005){yaw+=vel;vel*=.93}if(goal!==null){yaw+=(goal-yaw)*.07;if(Math.abs(goal-yaw)<.002)goal=null}else if(!still&&sel<0&&!drag)yaw+=.0015;
zoom+=((dive>=0?3.4:sel<0?1:1.12)-zoom)*(dive>=0?.09:.06);x.clearRect(0,0,w,h);
for(const r of[40,70,100,135])line(ring(0,0,0,r,60),V,r===100?.55:.22);
stars.forEach((s,i)=>{const q=pr(...s);x.fillStyle=i%9?W:C;x.globalAlpha=.35+.3*Math.sin(t*2+i);x.fillRect(q[0],q[1],2,2);x.globalAlpha=1;if(i%4===0&&i+1<70)line([s,stars[i+1]],W,.07)});
L.forEach((l,i)=>{const[a,b]=pos(i),q=pr(a,0,b),r=Math.max(1,w*.13*340/q[2]),g=x.createRadialGradient(q[0],q[1],0,q[0],q[1],r);g.addColorStop(0,l[2]+(sel===i?'66':'33'));g.addColorStop(1,l[2]+'00');x.fillStyle=g;x.fillRect(q[0]-r,q[1]-r,r*2,r*2);
line(ring(a,0,b,30,6,.5),l[2],.6,2);const s=t*.6+i;line([[a,0,b],[a+Math.sin(s)*30,150,b+Math.cos(s)*30]],l[2],.13,9);
for(let k=0;k<3;k++){const u=pr(a+Math.cos(t*1.4+k*2.1)*34,20+k*14,b+Math.sin(t*1.4+k*2.1)*34);x.fillStyle=W;x.fillRect(u[0],u[1],2.5,2.5)}});
L.forEach((l,i)=>{const[a,b]=pos(i),[c,d]=pos((i+1)%6),arc=(p,q,y)=>Array.from({length:21},(_,j)=>{const k=j/20;return[p[0]+(q[0]-p[0])*k,Math.sin(k*Math.PI)*y,p[1]+(q[1]-p[1])*k]});
[arc([0,0],[a,b],26),arc([a,b],[c,d],14)].forEach((path,n)=>{line(path,l[2],sel===i?.9:.3,sel===i?2:1);const q=pr(...path[((t*7+i*4+n*9)|0)%21]);x.fillStyle=l[2];x.beginPath();x.arc(q[0],q[1],2.6,0,7);x.fill()})});
prism(0,0,8,[[0,14],[10+Math.sin(t)*3,8],[24+Math.sin(t)*3,1]],P,t);
L.map((_,i)=>[i,pr(pos(i)[0],0,pos(i)[1])[2]]).sort((a,b)=>b[1]-a[1]).forEach(([i])=>build(i,t));
pins.forEach((p,i)=>{const[a,b]=pos(i),q=pr(a,i===4||i===5?62:72,b);p.style.left=Math.max(p.offsetWidth/2+4,Math.min(w-p.offsetWidth/2-4,q[0]))+'px';p.style.top=q[1]+'px';p.style.zIndex=1000-q[2]|0})}
const size=()=>{const d=Math.min(devicePixelRatio,1.5);w=stage.clientWidth;h=stage.clientHeight;cv.width=w*d;cv.height=h*d;x.setTransform(d,0,0,d,0,0);w&&draw(0)};
new ResizeObserver(size).observe(stage);
let start=0,moved=0,pinch=0;
cv.onpointerdown=e=>{touches.set(e.pointerId,[e.clientX,e.clientY]);drag=e.clientX;start=e.clientX;moved=0;vel=0;goal=null;pinch=0;cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{const r=cv.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;if(!touches.has(e.pointerId))return;touches.set(e.pointerId,[e.clientX,e.clientY]);
if(touches.size===2){const[a,b]=[...touches.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);moved=99;if(pinch&&d>pinch*1.3&&room===null&&sel>=0){pinch=1e9;enter(sel)}else pinch=pinch||d;return}
if(drag===null)return;moved+=Math.abs(e.clientX-drag);if(room===null){vel=(e.clientX-drag)*.008;yaw+=vel}drag=e.clientX;still&&draw(0)};
cv.onpointerup=e=>{touches.delete(e.pointerId);drag=null;if(moved>8)return;const r=cv.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top;
if(room!==null){say(NJJRooms.tap(X,Y));still&&draw(0);return}
let n=-1,d=70;L.forEach((_,i)=>{const[a,b]=pos(i),q=pr(a,25,b),m=Math.hypot(q[0]-X,q[1]-Y);if(m<d){d=m;n=i}});if(n>=0)n===sel?enter(n):pick(n)};
cv.onpointercancel=e=>{touches.delete(e.pointerId);drag=null};
new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(stage);
if(!still)(function loop(ms){seen&&!document.hidden&&draw(ms||0);requestAnimationFrame(loop)})();
// hero headline leans toward the pointer; magnetic buttons and tilting objects
if(still)return;const h1=document.querySelector('.sc h1');
document.querySelector('#view').addEventListener('pointermove',e=>h1.style.transform=`rotateY(${(e.clientX/innerWidth-.5)*16}deg) rotateX(${(.5-e.clientY/innerHeight)*12}deg)`);
document.querySelectorAll('.cta,#mod,.phone').forEach(el=>{const big=!el.classList.contains('cta');el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),a=(e.clientX-r.left)/r.width-.5,b=(e.clientY-r.top)/r.height-.5;el.style.transform=big?`perspective(900px) rotateY(${a*9}deg) rotateX(${-b*9}deg)`:`translate(${a*10}px,${b*10}px)`});el.addEventListener('pointerleave',()=>el.style.transform='')})})();
