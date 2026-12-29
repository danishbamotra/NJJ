// Community spaces behind the six campus interiors. Uses helpers from platform.js.
const SPACES={hub:['Innovation Hub','Idea board and project showcase','What is the idea, who does it help, and what do you need?'],
lab:['Research Lab','Research projects open to collaborators','Your question, your method, and who you are looking for.'],
venture:['Entrepreneurship Centre','Venture profiles from young founders','The problem, your solution, your stage, and what help you want.'],
hall:['Community Hall','Announcements, events and discussions','Start a discussion.'],
global:['Global Collaboration','Team formation and project rooms','The project, the roles you need, and time zones. No contact details.']};
const staff=async()=>(await run(sb.from('user_roles').select('role').eq('user_id',user.id))).map(r=>r.role);

async function space(id){
 const [name,sub,hint]=SPACES[id];el('div').className='banner b-'+id;el('p',sub).className='tag';
 if(!user)return html('<p>Spaces are for signed-in members. <a href="#account"><u>Log in or register</u></a></p>');
 const roles=await staff();
 const [posts,mine,joined]=await Promise.all([run(sb.from('community_posts').select('id,title,body,kind,event_at,profiles!community_posts_author_id_fkey(display_name)').eq('space',id).eq('status','approved').order('created_at',{ascending:false}).limit(30)),
  run(sb.from('community_posts').select('title,status,moderator_reason').eq('space',id).eq('author_id',user.id).neq('status','approved')),run(sb.from('post_interest').select('post_id').eq('user_id',user.id))]);
 const list=el('div');if(!posts.length)el('p','Nothing approved here yet. Yours could be the first.',list);
 posts.sort((a,b)=>(a.kind==='post')-(b.kind==='post')).forEach(p=>{const d=el('details','',list);el('summary',p.title,d);
  el('p',[p.kind!=='post'&&p.kind.toUpperCase(),p.event_at&&new Date(p.event_at).toLocaleString(),p.profiles?.display_name].filter(Boolean).join(' · '),d).className='tag';el('p',p.body,d);
  let on=joined.some(j=>j.post_id===p.id);const b=el('button','',d),label=async()=>{const n=await run(sb.rpc('interest_count',{p:p.id}));b.textContent=(on?'✓ ':'')+(p.kind==='event'?'Register':'I want to join')+' · '+n};
  b.onclick=async()=>{b.disabled=true;await run(on?sb.from('post_interest').delete().eq('post_id',p.id).eq('user_id',user.id):sb.from('post_interest').insert({post_id:p.id}));on=!on;await label();b.disabled=false;say(on?'Added. A moderator can connect the team.':'Removed.')};
  const talk=el('div','',d),f=html('<form><input name="body" required maxlength="1000" placeholder="Add to the discussion"><button>Send for review</button></form>',d).firstChild;
  onSubmit(f,async v=>{await run(sb.from('community_comments').insert({post_id:p.id,body:v.body}));f.reset();say('Comment sent for review.')});
  const r=html('<form><input name="reason" required minlength="3" maxlength="1000" placeholder="Report a problem with this post"><button>Report</button></form>',d).firstChild;
  onSubmit(r,async v=>{await run(sb.from('community_reports').insert({post_id:p.id,reason:v.reason}));r.reset();say('Report sent to moderators.')});
  d.ontoggle=async()=>{if(!d.open||d.dataset.done)return;d.dataset.done=1;label();(await run(sb.from('community_comments').select('body,profiles(display_name)').eq('post_id',p.id).eq('status','approved').order('created_at'))).forEach(c=>el('p',(c.profiles?.display_name||'Member')+': '+c.body,talk))}});
 if(mine.length){el('h2','Your submissions');mine.forEach(m=>el('p',m.title+': '+m.status+(m.moderator_reason?' ('+m.moderator_reason+')':'')))}
 el('h2','Share something');const f=html('<form><input name="title" required minlength="3" maxlength="120" placeholder="Title"><textarea name="body" required maxlength="4000" rows="4"></textarea><button>Submit for review</button></form>').firstChild;f.body.placeholder=hint;
 if(id==='hall'&&roles.includes('admin'))f.insertAdjacentHTML('afterbegin','<select name="kind"><option value="post">Discussion</option><option value="announcement">Announcement</option><option value="event">Event</option></select><input name="event_at" type="datetime-local" aria-label="Event date">');
 onSubmit(f,async v=>{await run(sb.from('community_posts').insert({space:id,title:v.title,body:v.body,...(v.kind&&{kind:v.kind,event_at:v.event_at?new Date(v.event_at).toISOString():null})}));f.reset();say('Sent. It appears after a moderator approves it.')});
 if(roles.some(r=>r==='admin'||r==='moderator'))html('<p><a href="#moderate"><u>Open the moderation queue</u></a></p>')}

async function network(){
 el('div').className='banner b-network';el('p','Published ambassador profiles only, with consent. No contact details.').className='tag';
 const all=await run(sb.from('leader_profiles').select('display_name,role_title,region,bio').eq('kind','ambassador').eq('published',true));
 if(!all.length)return html('<p>No ambassadors published yet. <a href="#ambassadors"><u>Learn about the role</u></a></p>');
 const s=el('select');s.ariaLabel='Region';['All regions',...new Set(all.map(a=>a.region).filter(Boolean))].forEach(x=>el('option',x,s));const box=el('div');
 const draw=()=>{box.textContent='';all.filter(a=>s.selectedIndex===0||a.region===s.value).forEach(a=>{const d=el('details','',box);el('summary',a.display_name,d);el('p',[a.role_title,a.region].filter(Boolean).join(' · '),d).className='tag';el('p',a.bio,d)})};s.onchange=draw;draw()}

async function moderate(){
 if(!user||!(await staff()).some(r=>r==='admin'||r==='moderator'))return el('p','Moderators only.');
 const [posts,comments,reports]=await Promise.all([run(sb.from('community_posts').select('id,title,body,space,kind').eq('status','pending')),run(sb.from('community_comments').select('id,body').eq('status','pending')),run(sb.from('community_reports').select('id,reason,post_id,community_posts(title,body)').eq('resolved',false))]);
 const card=(text,actions)=>{const d=el('form');el('p',text,d);const why=el('input','',d);why.placeholder='Reason shown to the author';actions.forEach(([label,fn])=>{const b=el('button',label,d);b.type='button';b.onclick=async()=>{b.disabled=true;await fn(why.value||null);d.remove();say(label+': done.')}})};
 const decide=(table,id)=>[['Approve','approved'],['Reject','rejected']].map(([l,status])=>[l,why=>run(sb.from(table).update({status,moderator_reason:why}).eq('id',id))]);
 el('h2','Posts waiting: '+posts.length);posts.forEach(p=>card(`[${p.space} ${p.kind}] ${p.title}: ${p.body}`,decide('community_posts',p.id)));
 el('h2','Comments waiting: '+comments.length);comments.forEach(c=>card(c.body,decide('community_comments',c.id)));
 el('h2','Open reports: '+reports.length);reports.forEach(r=>{const done=()=>run(sb.from('community_reports').update({resolved:true}).eq('id',r.id));card('Report: '+r.reason+' | '+(r.community_posts?.title||'comment'),[['Remove post',async why=>{await run(sb.from('community_posts').update({status:'removed',moderator_reason:why}).eq('id',r.post_id));await done()}],['Dismiss',done]])})}

for(const id in SPACES)views[id]=[SPACES[id][0],()=>space(id)];
views.network=['Ambassador Network',network];views.moderate=['Moderation',moderate];
if(location.hash.slice(1) in views&&!ready)show();
