const ADMIN_PIN='GA-2026',KEY='gideon_lab_records_v2';
// r = what each teacher handles: subject -> '*' (all grades) or a list of grades
const TEACHERS=[
 {id:'ict',name:'Ms. Krizia May Mendoza',role:'ICT · Pre-K to Grade 12',r:{ICT:'*'}},
 {id:'k1',name:'Ms. Dashelle Elizabeth S. Alfonso',role:'KOOBITS · Grade 1',r:{KOOBITS:['1']}},
 {id:'k24',name:'Ms. Jisalyn M. Gonzales',role:'KOOBITS · Grades 2 and 4',r:{KOOBITS:['2','4']}},
 {id:'k356',name:'Ms. Jibelyn G. Reyes',role:'KOOBITS · Grades 3, 5 and 6',r:{KOOBITS:['3','5','6']}},
 {id:'l356',name:'Ms. Rica Blanca M. Seco',role:'Library Time · Grades 3, 5 and 6',r:{'LIBRARY TIME':['3','5','6']}},
 {id:'l4',name:'Ms. Ray Joanna S. Cabides',role:'Library Time · Grade 4',r:{'LIBRARY TIME':['4']}}];
const SUB={I:'ICT',K:'KOOBITS',L:'LIBRARY TIME'};
// day(1=Mon)|start|end|subject|grade (P=Pre-K,K=Kinder)|section — from the uploaded Com Lab schedule
const RAW=`1|07:45|08:35|K|4|Isaiah;1|09:00|09:40|I|P|Faith;1|09:40|10:20|I|P|Hope;1|12:20|13:05|K|4|Jeremiah;1|13:15|14:00|K|3|Micah;1|14:00|14:45|K|3|Hosea;1|14:55|15:45|I|10|;1|15:45|16:35|I|8|;
2|07:45|08:20|I|K|Peace;2|08:20|08:55|I|K|Grace;2|10:25|11:10|K|6|Zechariah;2|12:00|12:50|K|2|Elisha;2|12:50|13:30|L|3|Hosea;2|13:50|14:40|K|2|Elijah;2|15:20|16:10|I|7|;
3|08:35|09:25|I|4|Jeremiah;3|09:40|10:25|L|5|Ezekiel;3|10:25|11:15|I|5|Ezekiel;3|11:15|12:05|I|5|Daniel;3|13:25|14:15|I|4|Isaiah;3|14:50|15:50|I|12|;
4|07:45|08:35|K|1|Joel;4|08:35|09:25|K|1|Jonah;4|09:40|10:30|I|1|Joel;4|10:30|11:10|L|4|Isaiah;4|11:10|12:00|I|6|;4|12:50|13:40|I|1|Jonah;4|13:40|14:15|L|5|Daniel;4|15:15|16:00|L|6|Zechariah;
5|07:45|08:35|I|9|;5|08:35|09:25|I|2|Elisha;5|09:40|10:25|L|4|Jeremiah;5|10:30|11:20|I|2|Elijah;5|12:00|12:45|L|3|Micah;5|12:45|13:30|K|5|Daniel/Ezekiel;5|13:40|14:25|I|3|Micah;5|14:25|15:10|I|3|Hosea`;
const SCH=RAW.replace(/\n/g,'').split(';').map((r,i)=>{const a=r.split('|');return{i,d:+a[0],s:a[1],e:a[2],sub:SUB[a[3]],g:a[4],sec:a[5]}});
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const $=s=>document.querySelector(s),esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const gl=g=>g=='P'?'Pre-K':g=='K'?'Kinder':'Grade '+g,ord=g=>g=='P'?-1:g=='K'?0:+g;
const f12=t=>{const a=t.split(':'),h=+a[0];return (h%12||12)+':'+a[1]+(h>=12?' PM':' AM')};
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Manila'}).format(new Date());
const dowOf=d=>new Date(d+'T12:00:00').getDay();
let admin=false;
let RECS=[],DB=null;
function lload(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
function lsave(a){try{localStorage.setItem(KEY,JSON.stringify(a));return true}catch(e){return false}}
RECS=lload();
const load=()=>RECS;
function msg(t){$('#out').insertAdjacentHTML('afterbegin','<p class="bad">'+esc(t)+'</p>')}
function setStat(on){const e=$('#stat');if(e)e.textContent=on?'● Synced across devices':'Saved on this device only'}
function refresh(){document.querySelector('section.on').id=='rec'?renderRec():renderLog()}
// shared records (database) when available, otherwise this browser only
async function put(r){if(DB){try{await DB.doc('records/'+r.id).set(r)}catch(e){msg('Could not save to the shared records. '+(e&&e.code=='invalid_argument'?'Your account may not be allowed to add records.':'Please try again.'));return false}RECS=RECS.filter(x=>x.id!=r.id).concat(r);return true}
 RECS=RECS.filter(x=>x.id!=r.id).concat(r);return lsave(RECS)}
async function rm(id){if(DB){try{await DB.doc('records/'+id).delete()}catch(e){msg('Could not delete that record.');return}}RECS=RECS.filter(x=>String(x.id)!=String(id));if(!DB)lsave(RECS)}
(async()=>{setStat(false);try{if(!(window.claude&&claude.use))return;DB=await claude.use('db');if(!DB)return;
 DB.collection('records').onSnapshot(sn=>{RECS=sn.docs.map(d=>d.data());setStat(true);refresh()},()=>{DB=null;RECS=lload();setStat(false)})}catch(e){DB=null}})();
const teacher=()=>TEACHERS.find(x=>x.id==$('#tch').value);
function mine(t){return SCH.filter(s=>{const r=t.r[s.sub];return r&&(r=='*'||r.includes(s.g))})}
// ---- tabs
function show(n){document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id==n));document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.t==n));if(n=='rec')renderRec();else renderLog()}
$('#nav').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.t)};
// ---- log attendance
$('#tch').innerHTML='<option value="">Choose teacher…</option>'+TEACHERS.map(t=>`<option value="${t.id}">${esc(t.name)} — ${esc(t.role)}</option>`).join('');
$('#dt').value=today();
function fillGrades(){const t=teacher();$('#gr').innerHTML=t?'<option value="">Choose grade…</option>'+[...new Set(mine(t).map(s=>s.g))].sort((a,b)=>ord(a)-ord(b)).map(g=>`<option value="${g}">${gl(g)}</option>`).join(''):'<option value="">Choose a teacher first</option>'}
$('#tch').onchange=()=>{fillGrades();renderLog()};$('#gr').onchange=renderLog;$('#dt').onchange=renderLog;
function renderLog(){const t=teacher(),g=$('#gr').value,date=$('#dt').value,o=$('#out');
 if(!t||!g||!date){o.innerHTML='<div class="card mu">Pick the teacher, the grade and the date to see the schedule.</div>';return}
 const dow=dowOf(date),L=mine(t).filter(s=>s.g==g&&s.d==dow).sort((a,b)=>a.s.localeCompare(b.s)),done=load();
 if(!L.length){const all=mine(t).filter(s=>s.g==g).sort((a,b)=>a.d-b.d||a.s.localeCompare(b.s));
  o.innerHTML=`<div class="card"><b>${gl(g)} has no scheduled ${esc(t.role.split(' · ')[0])} class on ${DAYS[dow]}.</b><p class="mu">Scheduled days for ${gl(g)}:</p>${all.map(s=>`<div class="mu">${DAYS[s.d]} · ${esc(s.sub)}${s.sec?' · '+esc(s.sec):''} · ${f12(s.s)} – ${f12(s.e)}</div>`).join('')}<p class="mu">Change the date to the right day to log it.</p></div>`;return}
 o.innerHTML=`<h3>${DAYS[dow]}, ${esc(date)}</h3>`+L.map(s=>{const lg=done.some(r=>r.tid==t.id&&r.date==date&&r.i==s.i);
  return `<div class="ses"><div><b>${gl(s.g)}${s.sec?' – '+esc(s.sec):''}</b><div class="mu">${esc(s.sub)} · ${esc(t.name)}</div><div>Time in: <b>${f12(s.s)}</b> &nbsp; Time out: <b>${f12(s.e)}</b></div></div>${lg?'<span class="tag now">Logged ✓</span>':`<button class="p" data-log="${s.i}">Log attendance</button>`}</div>`}).join('')}
$('#out').onclick=e=>{const b=e.target.closest('[data-log]');if(!b)return;const t=teacher(),s=SCH[+b.dataset.log],date=$('#dt').value;
 if(RECS.some(r=>r.tid==t.id&&r.date==date&&r.i==s.i))return;b.disabled=true;
 put({id:t.id+'_'+date+'_'+s.i,i:s.i,date,tid:t.id,teacher:t.name,sub:s.sub,grade:gl(s.g),sec:s.sec,tin:s.s,tout:s.e}).then(refresh)};
// ---- records
function fill(){const a=load(),ys=[...new Set(a.map(r=>r.date.slice(0,4)).concat([today().slice(0,4)]))].sort().reverse(),y=$('#fy').value,m=$('#fm').value,t=$('#ft').value;
 $('#fy').innerHTML='<option value="">All years</option>'+ys.map(v=>`<option>${v}</option>`).join('');
 $('#fm').innerHTML='<option value="">All months</option>'+MON.map((v,i)=>`<option value="${String(i+1).padStart(2,'0')}">${v}</option>`).join('');
 $('#ft').innerHTML='<option value="">All teachers</option>'+TEACHERS.map(v=>`<option value="${v.id}">${esc(v.name)}</option>`).join('');$('#fy').value=y;$('#fm').value=m;$('#ft').value=t}
function filt(){const y=$('#fy').value,m=$('#fm').value,t=$('#ft').value;return load().filter(r=>(!y||r.date.slice(0,4)==y)&&(!m||r.date.slice(5,7)==m)&&(!t||r.tid==t)).sort((a,b)=>(b.date+b.tin).localeCompare(a.date+a.tin))}
function groups(L){const g={};L.forEach(r=>{(g[r.date.slice(0,7)]=g[r.date.slice(0,7)]||[]).push(r)});return Object.keys(g).sort().reverse().map(k=>({k,t:MON[+k.slice(5)-1]+' '+k.slice(0,4),L:g[k]}))}
function tbl(L,del){return `<div class="wrap"><table><tr><th>Date</th><th>Day</th><th>Teacher</th><th>Subject</th><th>Grade / Section</th><th>Time in</th><th>Time out</th>${del?'<th></th>':''}</tr>${L.map(r=>`<tr><td>${r.date}</td><td>${DAYS[dowOf(r.date)]}</td><td>${esc(r.teacher)}</td><td>${esc(r.sub)}</td><td>${esc(r.grade)}${r.sec?' – '+esc(r.sec):''}</td><td>${f12(r.tin)}</td><td>${f12(r.tout)}</td>${del?`<td><button class="del" data-del="${r.id}">Delete</button></td>`:''}</tr>`).join('')}</table></div>`}
function renderRec(){fill();const G=groups(filt());$('#ast').textContent=admin?'Admin unlocked: delete is enabled.':'';
 $('#rl').innerHTML=G.length?G.map(g=>`<div class="card"><h2>${g.t} <span class="mu">· ${g.L.length} session${g.L.length>1?'s':''}</span></h2>${tbl(g.L,admin)}</div>`).join(''):'<div class="card mu">No records for this selection yet.</div>'}
['fy','fm','ft'].forEach(i=>$('#'+i).onchange=renderRec);
$('#apin').onclick=()=>{admin=$('#pin').value==ADMIN_PIN;$('#pin').value='';renderRec();if(!admin)$('#ast').textContent='Incorrect PIN.'};
$('#rl').onclick=e=>{const b=e.target.closest('[data-del]');if(!b)return;if(!b.dataset.sure){b.textContent='Tap again to confirm';b.dataset.sure=1;return}rm(b.dataset.del).then(refresh)};
async function dl(name,data,type){const b=data instanceof Blob?data:new Blob([data],{type});let x=null;try{if(window.claude&&claude.use)x=await claude.use('downloads')}catch(e){}
 if(x){try{await x.save({filename:name,data:b})}catch(e){}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
$('#csv').onclick=()=>{const L=filt().slice().reverse(),q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
 dl('computer-lab-records.csv','\ufeff'+[['Date','Day','Teacher','Subject','Grade','Section','Time in','Time out']].concat(L.map(r=>[r.date,DAYS[dowOf(r.date)],r.teacher,r.sub,r.grade,r.sec,f12(r.tin),f12(r.tout)])).map(r=>r.map(q).join(',')).join('\r\n'),'text/csv')};
$('#rep').onclick=()=>{const G=groups(filt()),y=$('#fy').value,m=$('#fm').value,t=TEACHERS.find(x=>x.id==$('#ft').value),sub=[m?MON[+m-1]:'All months',y||'all years'].join(', ');
 const body=G.map(g=>`<h2>${g.t} (${g.L.length})</h2>${tbl(g.L,false)}`).join('')||'<p>No records.</p>';
 dl('computer-lab-report.html',`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Computer Lab Records</title><style>body{font:13px Arial,sans-serif;margin:24px;color:#000}h1,h2,p{margin:4px 0}h2{margin-top:18px;font-size:15px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #888;padding:4px 6px;text-align:left;font-size:12px}th{background:#eee}.sig{margin-top:40px;display:flex;gap:60px}.sig div{border-top:1px solid #000;width:220px;padding-top:4px}@media print{h2{page-break-after:avoid}tr{page-break-inside:avoid}}</style></head><body><h1>GIDEON ACADEMY – Computer Laboratory Records</h1><p>School Year 2026 – 2027 · ${esc(sub)}${t?' · '+esc(t.name):''}</p><p>Printed: ${today()}</p>${body}<div class="sig"><div>Computer Lab In-charge</div><div>Principal</div></div></body></html>`,'text/html')};
renderLog();
