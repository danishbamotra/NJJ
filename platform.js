const $=s=>document.querySelector(s),app=$('#app'),say=t=>$('#msg').textContent=t||'';
const el=(tag,text,parent=app)=>{const e=document.createElement(tag);if(text)e.textContent=text;parent.append(e);return e};
const html=(h,parent=app)=>{const d=el('div','',parent);d.innerHTML=h;return d};
const ready=NJJ.url&&NJJ.key,sb=ready&&supabase.createClient(NJJ.url,NJJ.key,{auth:{flowType:'pkce'}});
const run=async q=>{const {data,error}=await q;if(error){say(error.code==='23505'?'You have already applied.':error.message);throw error}return data};
const onSubmit=(form,fn)=>form.onsubmit=async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;say('Working…');try{await fn(Object.fromEntries(new FormData(form)),b.value)}catch(x){say(x.message)}b.disabled=false};
let user=null,recovering=false;

async function account(){
 if(recovering){const f=html('<form><input name="password" type="password" minlength="8" required placeholder="New password"><button>Save password</button></form>').firstChild;
  return onSubmit(f,async v=>{await run(sb.auth.updateUser(v));recovering=false;await show();say('Password updated.')})}
 if(!user){const f=html('<form><input name="email" type="email" required placeholder="Email"><input name="password" type="password" minlength="8" placeholder="Password (8+ characters)"><input name="name" maxlength="40" placeholder="Display name (new accounts; not your full name)"><button value="in">Log in</button><button value="up">Register</button><button value="reset">Forgot password</button></form>').firstChild;
  const back=location.href.split(/[?#]/)[0];
  return onSubmit(f,async({email,password,name},a)=>{
   if(a==='reset'){await run(sb.auth.resetPasswordForEmail(email,{redirectTo:back}));return say('If that account exists, a reset email is on its way.')}
   if(a==='up'){if(name.trim().length<2)return say('Enter a display name.');const d=await run(sb.auth.signUp({email,password,options:{data:{display_name:name.trim()},emailRedirectTo:back}}));if(!d.session)say('Check your email to confirm your account.')}
   else{await run(sb.auth.signInWithPassword({email,password}));say('')}})}
 const [p,d,apps,notes]=await Promise.all([run(sb.from('profiles').select('display_name').eq('id',user.id).single()),run(sb.from('student_details').select('*').eq('user_id',user.id).maybeSingle()),run(sb.from('student_applications').select('status,submitted_at,opportunities(title)').eq('user_id',user.id)),run(sb.from('notifications').select('body').order('created_at',{ascending:false}).limit(5))]);
 el('h2','Hello, '+p.display_name);
 const f=html('<form><input name="display_name" required minlength="2" maxlength="40" aria-label="Display name"><input name="school_level" maxlength="60" placeholder="School level or field of study"><input name="interests" maxlength="300" placeholder="Interests and areas to explore"><input name="skills" maxlength="300" placeholder="Skills"><button>Save profile</button></form>').firstChild;
 for(const i of f.querySelectorAll('input'))i.value={...d,...p}[i.name]||'';
 onSubmit(f,async({display_name,...rest})=>{await run(sb.from('profiles').update({display_name}).eq('id',user.id));await run(sb.from('student_details').upsert(rest,{onConflict:'user_id'}));say('Profile saved.')});
 el('h2','My applications');if(!apps.length)el('p','None yet.');
 apps.forEach(a=>el('p',a.opportunities.title+': '+({submitted:'Submitted',under_review:'Under review',accepted:'Accepted',declined:'Rejected',draft:'Draft'})[a.status]));
 el('h2','Notifications');if(!notes.length)el('p','Nothing new.');notes.forEach(n=>el('p',n.body));
 el('button','Log out').onclick=async()=>{await run(sb.auth.signOut());say('Logged out.')}}

function applyForm(o,parent){
 el('h3',o.title,parent);if(o.requirements)el('p',o.requirements,parent);
 if(!user)return html('<p><a href="#account"><u>Log in or register to apply</u></a></p>',parent);
 const f=html('<form><textarea name="why" required maxlength="1500" placeholder="Why do you want to take part?"></textarea><textarea name="experience" maxlength="1500" placeholder="Relevant experience and what you’d contribute. No phone numbers or addresses."></textarea><label><input type="checkbox" name="age" required>I meet the age requirement</label><label><input type="checkbox" name="guardian">My parent or guardian agrees</label><button>Submit application</button></form>',parent).firstChild;
 onSubmit(f,async v=>{await run(sb.from('student_applications').insert({opportunity_id:o.id,answers:{why:v.why,experience:v.experience},age_confirmed:!!v.age,guardian_consent:!!v.guardian,status:'submitted'}));f.replaceWith('Application submitted. Track it under My NJJ.');say('Submitted.')})}
async function leaders(kind){
 const list=await run(sb.from('leader_profiles').select('*').eq('kind',kind).eq('published',true));
 if(!list.length)return el('p','No profiles published yet.');
 const s=el('input');s.placeholder='Search by name, role or region';const box=el('div');
 const draw=()=>{box.textContent='';list.filter(l=>[l.display_name,l.role_title,l.region].join(' ').toLowerCase().includes(s.value.toLowerCase())).forEach(l=>{const d=el('details','',box);el('summary',l.display_name,d);el('p',[l.role_title,l.region].filter(Boolean).join(' · '),d).className='tag';el('p',l.bio,d)})};s.oninput=draw;draw()}

async function ambassadors(){
 html('<p>Draft wording: review before launch.</p><details open><summary>The programme</summary><p>Ambassadors help spread NJJ’s mission of turning awareness into action, welcome new members and support campaigns with adult guidance. They build leadership and communication skills.</p></details><details><summary>Eligibility and selection</summary><p>Each open role lists its requirements. The team reviews applications, and your status appears under My NJJ.</p></details><details><summary>Do I need experience?</summary><p>Tell us what you care about and how you’d like to help.</p></details>');
 el('h2','Apply now');const o=await run(sb.from('opportunities').select('*').eq('kind','ambassador').eq('is_open',true));
 if(!o.length)el('p','Applications are closed at the moment.');o.forEach(x=>applyForm(x,app));
 el('h2','Current ambassadors');await leaders('ambassador')}
async function initiatives(){
 const [list,opps]=await Promise.all([run(sb.from('initiatives').select('*').eq('status','published')),run(sb.from('opportunities').select('*').eq('kind','initiative'))]);
 if(!list.length)return el('p','No initiatives published yet.');
 const s=el('select');s.ariaLabel='Category';['All',...new Set(list.map(i=>i.category))].forEach(c=>el('option',c,s));const box=el('div');
 const draw=()=>{box.textContent='';list.filter(i=>s.value==='All'||i.category===s.value).forEach(i=>{const d=el('details','',box);el('summary',i.title,d);const mine=opps.filter(o=>o.initiative_id===i.id&&o.is_open);el('p',i.category+' · '+(mine.length?'Open':'Closed'),d).className='tag';[['',i.description],['Objective',i.objective],['Eligibility',i.eligibility],['Duration',i.duration],['Requirements',i.requirements]].forEach(([k,v])=>v&&el('p',(k?k+': ':'')+v,d));
  d.ontoggle=async()=>{if(!d.open||d.dataset.done)return;d.dataset.done=1;if(user)el('p','Participants: '+await run(sb.rpc('participant_count',{i:i.id})),d);mine.forEach(o=>applyForm(o,d))}})};s.onchange=draw;draw()}

const views={account:['My NJJ',account],ambassadors:['Youth Ambassadors',ambassadors],captains:['Captains',()=>leaders('captain')],initiatives:['Initiatives and cohorts',initiatives]};
async function show(){const k=views[location.hash.slice(1)]?location.hash.slice(1):'account';app.textContent='';say('');$('#title').textContent=views[k][0];document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(!ready)return say('Not connected yet. Add your Supabase URL and anon key in js/config.js.');
 try{await views[k][1]()}catch(e){say(e.message)}}
addEventListener('hashchange',show);
if(ready)sb.auth.onAuthStateChange((ev,session)=>{const id=user?.id;user=session?.user||null;if(ev==='PASSWORD_RECOVERY')recovering=true;if(ev==='INITIAL_SESSION'||ev==='PASSWORD_RECOVERY'||id!==user?.id)setTimeout(show)});else show();
