const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const M=[['What bullying is','Tell conflict, teasing and bullying apart.'],['When joking crosses a line','Look at repetition, power and impact.'],['Online behaviour','Think before sharing, tagging or reacting.'],['Exclusion and rumours','Spot harm that makes no noise.'],['Seeing their side','Practise empathy and perspective.'],['Safe bystanding','Help without putting yourself at risk.'],['Getting help','Know who to tell and what to say.'],['Repairing harm','Own a mistake and make it better.'],['Leading by example','Set the tone in your group.'],['Creating change','Turn what you’ve learned into a campaign.']];
M.forEach((m,i)=>{const b=document.createElement('button');b.textContent=m[0];b.onclick=()=>{$$('#path button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#mod .big').textContent=i+1;$('#mod h3').textContent=m[0];$('#mod p').textContent=m[1]};$('#path').append(b);if(!i)b.click()});
[['Post a mild one','Even a mild one tells Alex that one more person is in on it.'],['Stay quiet','You add nothing, but Alex may read silence as agreement. A private check-in could help.'],['Check on Alex privately','Alex knows someone is on their side. Tell a trusted adult too, especially if it continues.'],['Say “not funny”','This can break the momentum. Do it only if it feels safe, and still tell a trusted adult.']].forEach(([t,r])=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{$('#mine').textContent=t;$('#result').textContent=r;$('#mine').hidden=$('#result').hidden=false};$('#choices').append(b)});
let d={};try{d=JSON.parse(localStorage.getItem('njj2'))||{}}catch(e){}
function poster(){$$('input[data-k]').forEach(i=>$('[data-o='+i.dataset.k+']').textContent=d[i.dataset.k]||i.placeholder)}
$$('input[data-k]').forEach(i=>{i.value=d[i.dataset.k]||'';i.oninput=()=>{d[i.dataset.k]=i.value;try{localStorage.setItem('njj2',JSON.stringify(d))}catch(e){}poster()}});poster();
['check on someone','not share it','invite someone to join us','tell a trusted adult'].forEach(t=>{const b=document.createElement('button');b.textContent='I’ll '+t;b.setAttribute('aria-pressed',false);b.onclick=()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');const s=$$('#chips [aria-pressed=true]').map(x=>x.textContent.slice(5));$('#pledge').innerHTML=s.length?'This week I’ll <em>'+s.join('</em> and <em>')+'</em>.':'Pick what you’ll do this week.'};$('#chips').append(b)});
$('#pledge').textContent='Pick what you’ll do this week.';
function route(){const h=location.hash.slice(1),v=['academy','lab','campaign','community'].includes(h)?h:'';$$('[data-v]').forEach(s=>s.hidden=v&&s.dataset.v!==v);$$('nav a').forEach(a=>a.hash==='#'+(v||'home')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded',false);scrollTo({top:0,behavior:'instant'})}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('#nav').classList.toggle('open'));
addEventListener('hashchange',()=>{route();window.ScrollTrigger&&ScrollTrigger.refresh()});route();
let turn=0;const faces=$$('#prism article');
function face(){$('#prism').style.transform='translateZ(-150px) rotateY('+-turn*120+'deg)';faces.forEach((f,i)=>f.setAttribute('aria-hidden',i!==turn%3))}
$('#turn').onclick=()=>{turn++;face()};face();
$('#skip').onclick=()=>$('#s-academy').scrollIntoView();
$$('.m3').forEach(m=>{m.onclick=()=>m.classList.toggle('no');m.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();m.click()}}});
$$('#pick button').forEach(b=>b.onclick=()=>{$$('#pick button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#echo').textContent=b.dataset.r});
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,small=innerWidth<760,view=$('#view');let t=0;
if(!still&&window.gsap&&window.ScrollTrigger){
gsap.registerPlugin(ScrollTrigger);$('#world').classList.add('cine');
const sc=$$('.sc'),tl=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{trigger:'#world',start:'top top',end:'bottom bottom',scrub:.6},onUpdate(){t=this.time()}});
sc.forEach((e,i)=>{if(i)tl.fromTo(e,{autoAlpha:0,z:-700},{autoAlpha:1,z:0,duration:.4},i-.3);if(i<5)tl.to(e,{autoAlpha:0,z:450,duration:.35},i+.55)});
tl.from('.m3',{z:-900,y:120,opacity:0,stagger:.1,duration:.3},.65).from('.w3',{rotationX:-85,x:i=>i%2?200:-200,opacity:0,stagger:.08,duration:.3},1.4).to(view,{'--tint':'#24041a',duration:.6},1.6).to(view,{'--tint':'#02191d',duration:.8},3.6).set({},{},5.6);
const h=$('.sc h1');h.setAttribute('aria-label','It’s not just a joke.');$$('.sc h1 span').forEach(e=>{e.setAttribute('aria-hidden',true);e.innerHTML=[...e.textContent].map(c=>c===' '?' ':'<i>'+c+'</i>').join('')});
const rnd=a=>()=>(Math.random()-.5)*a;tl.to('.sc h1 i',{x:rnd(700),y:rnd(600),z:rnd(900),rotationX:rnd(360),rotationY:rnd(360),opacity:0,duration:.6,stagger:.008},.2);
gsap.from('.sc h1 span',{z:-1400,rotationX:70,opacity:0,stagger:.18,duration:1.3,ease:'expo.out'});}
view.onpointermove=e=>{const r=view.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5;view.style.setProperty('--lx',(mx+.5)*100+'%');view.style.setProperty('--ly',(my+.5)*100+'%')};
var mx=0,my=0;
try{const T=THREE,R=new T.WebGLRenderer({canvas:$('#gl'),alpha:true,antialias:!small}),S=new T.Scene(),C=new T.PerspectiveCamera(65,1,.1,400),N=small?1800:4500,K=small?90:180;
R.setPixelRatio(Math.min(devicePixelRatio,small?1.5:2));
const cyan=new T.Color(0x00f5ff),pink=new T.Color(0xff2e93),white=new T.Color(0xf5f5f7),cl=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=cl(x))*x*(3-2*x),rn=a=>(Math.random()-.5)*a;
const env=new T.Scene();[[cyan,-8,3,0],[pink,8,-2,0],[white,0,9,2],[white,3,0,-9]].forEach(([c,x,y,z])=>{const m=new T.Mesh(new T.BoxGeometry(5,5,5),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);env.add(m)});
S.environment=new T.PMREMGenerator(R).fromScene(env,.04).texture;
const l1=new T.PointLight(cyan,2,120),l2=new T.PointLight(pink,2,120);S.add(l1,l2,new T.AmbientLight(0xffffff,.15));
const word=(txt,w)=>{const c=document.createElement('canvas');c.width=300;c.height=100;const x=c.getContext('2d');x.font='900 92px Anybody,system-ui';x.textAlign='center';x.fillText(txt,150,84,292);const d=x.getImageData(0,0,300,100).data,p=[];for(let i=3;i<d.length;i+=4)if(d[i]>128){const j=i>>2;p.push([(j%300-150)*w/300,(50-(j/300|0))*w/300])}const o=[];for(let i=0;i<N;i++){const q=p[Math.random()*p.length|0]||[0,0];o.push(q[0],q[1],rn(3))}return o};
let HA=word('HA HA',innerWidth<760?46:90),NJ=word('NJJ',34);document.fonts&&document.fonts.ready.then(()=>{HA=word('HA HA',innerWidth<760?46:90);NJ=word('NJJ',34);still&&draw(0)});
const chaos=[],ball=[],P=new Float32Array(N*3);for(let i=0;i<N;i++){chaos.push(rn(100),rn(80),rn(90)-10);const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),g=i*2.39996;ball.push(Math.cos(g)*r*19,y*19,Math.sin(g)*r*19)}
const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));
const dots=new T.Points(G,new T.PointsMaterial({size:.32,transparent:true,depthWrite:false}));dots.frustumCulled=false;S.add(dots);
const shards=new T.InstancedMesh(new T.TetrahedronGeometry(2.4),new T.MeshStandardMaterial({metalness:1,roughness:.12,transparent:true,opacity:.7,flatShading:true}),K),D=new T.Object3D(),W=[];shards.frustumCulled=false;S.add(shards);
for(let i=0;i<K;i++)W.push({a:[(i%10-4.5)*4.4,((i/10|0)-K/20)*(small?5:2.8),-22],b:[rn(90),rn(80),rn(70)],r:rn(6),a2:i/K*Math.PI*2});
const rings=[];for(let i=0;i<14;i++){const r=new T.Mesh(new T.TorusGeometry(24,.12,6,i%2?6:48),new T.MeshBasicMaterial({color:i%3?pink:white,transparent:true,depthWrite:false}));rings.push(r);S.add(r)}
const geo=new T.IcosahedronGeometry(3.6,1),base=geo.attributes.position.array.slice(),me=new T.Mesh(geo,new T.MeshStandardMaterial({metalness:.95,roughness:.15,flatShading:true}));me.add(new T.Mesh(geo,new T.MeshBasicMaterial({wireframe:true,color:white,transparent:true,opacity:.25})));S.add(me);
const beams=[-1,1].map((d,i)=>{const b=new T.Mesh(new T.ConeGeometry(16,90,24,1,true),new T.MeshBasicMaterial({color:i?pink:cyan,transparent:true,opacity:.045,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));b.position.set(d*22,20,-20);S.add(b);return b});
const ribbons=[0,1,2,3,4,5].map(i=>{const a=i*1.047,pts=[[Math.cos(a)*55,Math.sin(a)*45,-20],[Math.cos(a+1)*26,Math.sin(a+1)*22,10],[Math.cos(a+2)*10,Math.sin(a+2)*8-8,-6],[0,-18,0]].map(p=>new T.Vector3(...p));const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),80,i%2?.16:.3,5);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:i%2?white:cyan,transparent:true,opacity:.8}));S.add(m);return m});
let ch=-1,shock=0,grow=0;
$$('#pick button').forEach((b,i)=>b.addEventListener('click',()=>{ch=i;shock=i?(i>1?1.6:.5):0}));
view.addEventListener('click',e=>{if(!e.target.closest('button,a,.msg'))shock=1});
const size=()=>{const w=view.clientWidth,h=Math.min(view.clientHeight,innerHeight);R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()};size();addEventListener('resize',size);
let seen=true;new IntersectionObserver(e=>seen=e[0].isIntersecting).observe($('#world'));
function draw(ms){const time=still?0:ms/1000,tall=C.aspect<1,z=tall?64:48,m=ease((t-3.3)/1.1),fin=ease((t-4.5)/.7),boom=ease((t-.3)/.7),hurt=cl((t-1.4)/.6)*(1-m),dim=ch===0&&t>2.6&&t<3.6?1:0,ly=z*.637*.55;
shock*=.94;grow+=((t>2.6&&ch===1?1:m)-grow)*.06;
for(let i=0;i<N*3;i++){const k=i%3;let v=HA[i]+(chaos[i]-HA[i])*boom;if(k===2)v-=18*(1-boom);if(k===1)v+=ly*.75*(1-boom);v+=Math.sin(time*(1+hurt*5)+i)*(.15+hurt)*(1-m);v+=(ball[i]-v)*m;v+=(NJ[i]+(k===1?ly:0)-v)*fin;if(k<2)v*=1+shock*.25*Math.sin(i);P[i]=v}
G.attributes.position.needsUpdate=true;dots.material.color.copy(white).lerp(pink,hurt).lerp(cyan,m);dots.material.opacity=.5+.5*cl(boom+fin)-dim*.4;
const wall=ease((t-.6)/.5),br=ease((t-1.65)/.55);
W.forEach((w,i)=>{const rx=(tall?17:36)+i%3*2,ring=[Math.cos(w.a2+time*.15)*rx,Math.sin(w.a2+time*.15)*rx*(tall?1.6:.75),-14+i%5*2];D.position.set(...[0,1,2].map(k=>{const v=w.a[k]+(w.b[k]-w.a[k])*br*(1+dim*.4);return v+(ring[k]-v)*m}));D.rotation.set(w.r*br*(1-m)+time*.2*br,w.r*br+m*w.a2,0);D.scale.setScalar(wall*(1-fin*.55)*(.45+(i%4)*.15));D.updateMatrix();shards.setMatrixAt(i,D.matrix)});shards.instanceMatrix.needsUpdate=true;
const tun=cl((t-1.5)/.5)*cl((3-t)/.6);rings.forEach((r,i)=>{r.position.z=(i*12+t*70+time*5)%168-130;r.rotation.z=i*.4+time*.2*(i%2?1:-1);r.material.opacity=tun*.6;r.visible=tun>0});
const p=geo.attributes.position.array;for(let i=0;i<p.length;i+=3){const d=1+hurt*.4*Math.sin(base[i]*3+time*5)*Math.sin(base[i+1]*4+base[i+2]*2);for(let k=0;k<3;k++)p[i+k]=base[i+k]*d}geo.attributes.position.needsUpdate=true;
me.position.y=-(tall?22:18)-m*4;me.scale.setScalar(1-hurt*.3+m*.25+(ch===1&&t>2.6?.35:0)-dim*.35+shock*.15);me.rotation.set(time*.3,time*(.4+hurt*2),0);
ribbons.forEach((r,i)=>{r.geometry.setDrawRange(0,Math.floor(cl(grow*1.6-i*.1)*80)*30);r.scale.setScalar(1-fin*.1);r.material.opacity=.8*(1-fin*.75)});
beams.forEach((b,i)=>{b.rotation.z=(i?-1:1)*.5+Math.sin(time*.4+i*2)*.15});
l1.position.set(mx*60-20,-my*40+10,22);l2.position.set(-mx*60+20,my*40-15,18);l1.intensity=2+m*2-dim*1.7;l2.intensity=2+hurt*3-dim*1.7;
const orbit=Math.sin(t*1.1)*.22*(1-fin)+(still?0:mx*.18),dist=z-Math.sin(cl(t/3.3)*Math.PI/2)*16*(1-m);
C.position.set(Math.sin(orbit)*dist,still?0:-my*6+Math.sin(t*2)*2*(1-fin),Math.cos(orbit)*dist);C.lookAt(0,0,0);C.rotation.z+=Math.sin(t*4)*.05*hurt;R.render(S,C)}
if(still)draw(0);else(function loop(ms){if(seen&&!document.hidden)draw(ms||0);requestAnimationFrame(loop)})();
}catch(e){console.error(e);$('#gl').remove()}

