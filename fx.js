(()=>{const cv=document.createElement('canvas');cv.id='sky';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);const x=cv.getContext('2d');if(!x)return;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,N=innerWidth<700?90:180,T=Math.PI*2;
const col={account:'#00F5FF',ambassadors:'#FF2E93',captains:'#F5F5F7',initiatives:'#8B5CF6'};
// each view is a different 3D formation; nodes glide from one to the next
const form={account:i=>{const r=[90,150,210][i%3],a=i/N*T*3;return[Math.cos(a)*r,Math.sin(a)*r,(i%3)*70-70]},
ambassadors:i=>{const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),g=i*2.4;return[Math.cos(g)*r*190,y*190,Math.sin(g)*r*190]},
captains:i=>{const k=i%5,s=(i/N-.5)*2;return[s*260,Math.abs(s)*150-k*70+100,(k-2)*50]},
initiatives:i=>{const k=i%4,a=i/N*T*4,r=60+k*55;return[Math.cos(a)*r,Math.sin(a+k)*r*.35+(k-1.5)*40,Math.sin(a)*r]}};
const P=Array.from({length:N},()=>[(Math.random()-.5)*900,(Math.random()-.5)*900,(Math.random()-.5)*600]);let w,h,k='account',px=0,py=0;
function view(){const hs=location.hash.slice(1);k={hub:'captains',lab:'ambassadors',venture:'initiatives',network:'ambassadors',global:'ambassadors'}[hs]||(form[hs]?hs:'account');document.body.style.setProperty('--a',col[k]);const a=document.querySelector('main');a.classList.remove('in');void a.offsetWidth;a.classList.add('in');still&&draw(0)}
function draw(ms){const t=still?0:ms/6000,c=Math.cos(t+px),s=Math.sin(t+px),q=[];x.clearRect(0,0,w,h);x.fillStyle=x.strokeStyle=col[k];
P.forEach((p,i)=>{const g=form[k](i);for(let j=0;j<3;j++)p[j]+=(g[j]-p[j])*(still?1:.045);const X=p[0]*c-p[2]*s,Z=p[0]*s+p[2]*c,f=500/(620+Z)*Math.max(.8,Math.min(w,h)/500);q.push([w/2+X*f,h*.45+(p[1]+py*80)*f,f])});
q.forEach(([a,b,f],i)=>{x.globalAlpha=.55;x.fillRect(a,b,f*2.6,f*2.6);const n=q[(i+3)%N];if(Math.hypot(n[0]-a,n[1]-b)<130){x.globalAlpha=.14;x.beginPath();x.moveTo(a,b);x.lineTo(n[0],n[1]);x.stroke()}})}
const size=()=>{w=cv.width=innerWidth;h=cv.height=innerHeight;still&&draw(0)};addEventListener('resize',size);size();addEventListener('hashchange',view);view();
addEventListener('pointermove',e=>{px=(e.clientX/w-.5)*.7;py=e.clientY/h-.5});
if(!still)(function loop(ms){document.hidden||draw(ms||0);requestAnimationFrame(loop)})()})();
