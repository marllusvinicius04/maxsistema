'use strict';
const MAX_LOGO = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMTAgNjAiIHJvbGU9ImltZyIgYXJpYS1sYWJlbD0iTUFYIj48cGF0aCBkPSJNMyAyMFY0aDE3TTE5MCA0aDE3djE2TTIwNyA0MHYxNmgtMTdNMjAgNTZIM1Y0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDAwIiBzdHJva2Utd2lkdGg9IjQiLz48cGF0aCBkPSJNMzEgNDZWMTVoNmwxNyAxOCAxNy0xOGg2djMxaC03VjI3TDU0IDQ0IDM4IDI3djE5em00OCAwIDE2LTMxaDhsMTYgMzFoLThsLTQtOEg5MWwtNCA4em0xNS0xNWgxMGwtNS0xMHptMjkgMTUgMTQtMTYtMTMtMTVoOWw5IDEwIDktMTBoOWwtMTMgMTUgMTQgMTZoLTlsLTEwLTExLTEwIDExeiIgZmlsbD0iIzAwMCIvPjxjaXJjbGUgY3g9IjE3OSIgY3k9IjIwIiByPSI1IiBmaWxsPSIjZjUyYzM0Ii8+PC9zdmc+';
const DEFAULT_ENDPOINT = window.MAX_ENDPOINT;
const SCHEMA = 1;
const STORAGE = 'max-sistema-novo-connection-v1';
const COLLECTIONS = ['companies','activities','cards','plans','reports','training','documents','ideas'];
const STATUS = {
  'Tarefa':['A fazer','Em andamento','Concluído'],
  'Captação':['A fazer','Agendada','Realizada'],
  'Publicação':['A fazer','Em aprovação','Aprovada','Programada','Publicada']
};
const POSTING_WINDOWS = [
  ['Manhã',['08:00','09:00','11:00']],
  ['Tarde',['12:00','15:00','17:00']],
  ['Noite',['18:00','19:00','20:30']]
];
const GOALS = ['Engajamento','Autoridade','Vendas','Posicionamento'];
const LINES = ['Humor','Educacional','Vendas','Bastidores','Institucional','Relacionamento','Interação','Produto','Sazonal','Universal'];
const PHASES = ['Captação, edição e publicação','Otimização e rotina de escritório','Captação, edição e publicação','Otimização e virada do mês'];
const METRICS = ['Visualizações','Alcance','Impressões','Novos seguidores','Interações','Curtidas','Comentários','Compartilhamentos','Salvamentos','Visitas ao perfil','Cliques no link','Contatos recebidos','Conversões'];
const GROUPS = [
  ['Operação',[['home','Visão geral','M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z'],['agenda','Agenda operacional','M3 5h18v16H3zM7 2v6m10-6v6M3 10h18'],['board','Planejamento semanal','M3 4h18v16H3zM9 4v16m6-16v16'],['editorial','Calendário editorial','M4 4h16v16H4zM7 8h10m-10 4h10m-10 4h6']]],
  ['Clientes',[['aprova','Aprova Aí','M4 4h16v13H8l-4 4V4zm4 6 3 3 5-5'],['companies','Empresas','M4 21V4h11v17m0-11h5v11M2 21h20M7 8h5m-5 4h5m-5 4h5'],['plans','PAM mensal','M5 3h10l4 4v14H5zM8 12h8m-8 4h8'],['reports','Relatórios','M3 3v18h18M7 17v-5m5 5V8m5 9V5']]],
  ['Materiais',[['ideas','Banco de ideias','M8 16c0-3-3-3-3-7a7 7 0 0 1 14 0c0 4-3 4-3 7m-8 2h8m-6 3h4'],['training','Treinamentos','M2 8l10-5 10 5-10 5zM6 10v7l6 3 6-3v-7'],['documents','Documentos','M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h8'],['guide','Guia operacional','M4 4h7v16H4zm9 0h7v16h-7z'],['settings','Dados e integração','M4 7h16M4 12h16M4 17h16M8 5v4m8 1v4m-5 1v4']]]
];
const PAGES = GROUPS.flatMap(group => group[1]);
const $ = id => document.getElementById(id);
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const today = () => new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const monthLabel = value => new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric'}).format(new Date(value+'-01T12:00'));
const dateLabel = value => validDate(value) ? value.split('-').reverse().join('/') : 'Sem prazo';
const validMonth = value => typeof value==='string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
const validDate = value => typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && validMonth(value.slice(0,7)) && Number(value.slice(-2))>=1 && Number(value.slice(-2))<=dayCount(value.slice(0,7));
const dateFrom = (reference,day) => reference+'-'+String(day).padStart(2,'0');
const dayCount = reference => {const [year,month] = reference.split('-').map(Number);return new Date(year,month,0).getDate();};
const uid = () => crypto.randomUUID();
const emptyData = () => Object.assign({schema:SCHEMA},Object.fromEntries(COLLECTIONS.map(name => [name,[]])));
const optionList = (items,value) => items.map(item => {
  const [key,label] = Array.isArray(item) ? item : [item,item];
  return '<option value="'+escape(key)+'" '+(String(key)===String(value)?'selected':'')+'>'+escape(label)+'</option>';
}).join('');
function blocks(reference){
  const weekday = new Date(reference+'-01T12:00').getDay();
  const second = 1+(8-weekday)%7+(weekday===0||weekday>=5?7:0);
  const start = second===1?8:second;
  return [[1,start-1],[start,start+6],[start+7,start+13],[start+14,dayCount(reference)]];
}
function blockIndex(date){
  return Math.max(0,blocks(date.slice(0,7)).findIndex(([a,b])=>Number(date.slice(-2))>=a&&Number(date.slice(-2))<=b));
}
let data = emptyData(), session = null, revision = 0, page = 'home', reference = today().slice(0,7);
let selectedCompany = '', week = blockIndex(today()), selectedDay = today(), editing = null;
let pending = null, busy = false, toastTimer, ideaQuery = '', ideaFolder = '';
function validEndpoint(value){
  try {
    const url = new URL(value);
    return url.origin==='https://script.google.com' && /^\/macros\/s\/[\w-]+\/exec\/?$/.test(url.pathname) && !url.search && !url.hash;
  } catch { return false; }
}
async function api(connection,action,values={}){
  let result;
  try {
    const response = await fetch(connection.endpoint,{method:'POST',body:JSON.stringify({action,key:connection.key,...values}),credentials:'omit',signal:AbortSignal.timeout(45000)});
    if(!response.ok) throw new Error();
    result = await response.json();
  } catch {
    throw new Error('A conexão não respondeu. Confira a URL /exec, a implantação e o acesso “Qualquer pessoa”.');
  }
  if(!result.ok) throw Object.assign(new Error(result.message||'Operação rejeitada.'),{code:result.code});
  return result;
}
function validate(value){
  const checks={
    companies:row=>typeof row.name==='string',
    activities:row=>validDate(row.date)&&Object.hasOwn(STATUS,row.kind)&&STATUS[row.kind].includes(row.status),
    cards:row=>validDate(row.date)&&LANES.includes(row.status)&&Array.isArray(row.checklist)&&row.checklist.every(item=>item&&typeof item.text==='string'),
    plans:row=>validMonth(row.month)&&Array.isArray(row.goals)&&row.goals.length===4&&row.goals.every(Array.isArray),
    reports:row=>validMonth(row.month)&&Array.isArray(row.metrics)
  };
  if(!value || value.schema!==SCHEMA || !COLLECTIONS.every(name=>{
    const rows=value[name], check=checks[name]||(()=>true);
    return Array.isArray(rows)&&rows.every(row=>row&&typeof row.id==='string'&&!row.id.includes(':')&&check(row))
      && new Set(rows.map(row=>row.id)).size===rows.length;
  })) throw new Error('Este arquivo não é um backup válido do MAX Studio.');
  return value;
}
function notify(message){
  $('toast').textContent=message;
  $('toast').hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('toast').hidden=true,4500);
}
function showApp(connection,value,version){
  approvalItems=[];approvalError='';approvalCompany='';approvalWeek=0;session=connection;data=value;revision=version;page='home';selectedCompany='';pending=null;ideaQuery='';ideaFolder='';
  $('login').hidden=true;$('app').hidden=false;
  $('loginForm').elements.key.value='';
  render();
}
function remember(connection,enabled){
  try {
    if(enabled) localStorage.setItem(STORAGE,JSON.stringify(connection));
    else localStorage.removeItem(STORAGE);
  } catch { notify('O navegador bloqueou o salvamento da sessão.'); }
}
async function connect(connection,save){
  if(!validEndpoint(connection.endpoint)){
    $('loginError').textContent='Informe a URL de implantação terminada em /exec.';
    return;
  }
  const form=$('loginForm');
  const buttons=[...form.querySelectorAll('button')];
  buttons.forEach(button=>button.disabled=true);
  $('loginError').textContent='Conectando…';
  try{
    const result=await api(connection,'load');
    const existing=result.data?validate(result.data):emptyData();
    showApp(connection,existing,result.revision);
    remember(connection,save);
    $('loginError').textContent='';
  }catch(error){
    $('loginError').textContent=error.message;
    if(error.code==='AUTH') remember(null,false);
  }finally{buttons.forEach(button=>button.disabled=false);}
}
function busyState(value){
  busy=value;
  $('exit').disabled=value;
  $('month').disabled=value;
  $('company').disabled=value;
  $('dialog').querySelectorAll('button,input,select,textarea').forEach(control=>control.disabled=value);
}
function showError(message){
  const error=$('dialog').querySelector('.formerror');
  if($('dialog').open && error) error.textContent=message;
  else notify(message);
}
async function persist(next){
  if(busy) return false;
  if(session.demo){data=next;return true;}
  if(pending && pending.next!==next) {
    showError('Há um salvamento em aberto. Use Dados e integração para tentar novamente ou atualizar a base.');
    return false;
  }
  if(JSON.stringify(next).length>500000){showError('A base atingiu o limite de 500 mil caracteres.');return false;}
  pending ||= {next,operation:uid()};
  busyState(true);
  try{
    const result=await api(session,'save',{revision,operation:pending.operation,data:pending.next});
    revision=result.revision; data=result.data || pending.next;pending=null;
    return true;
  }catch(error){
    if(error.code && error.code!=='SERVER' && error.code!=='BUSY') pending=null;
    showError(error.message+(pending?' Você pode repetir em Dados e integração.':''));
    return false;
  }finally{busyState(false);}
}
async function mutate(change,message){
  const next=structuredClone(data);
  change(next);
  if(!await persist(next)) return;
  if($('dialog').open) $('dialog').close();
  render();
  notify(message);
}
const companyName = id => data.companies.find(company=>company.id===id)?.name || 'MAX · Interno';
const companyOptions = () => data.companies.map(company=>[company.id,company.name]);
const scoped = rows => rows.filter(row=>!selectedCompany || row.company===selectedCompany);
const recordMonth = row => row.date?.slice(0,7);
const inMonth = rows => scoped(rows).filter(row=>recordMonth(row)===reference);
const done = row => STATUS[row.kind]?.at(-1)===row.status;
const sorted = rows => [...rows].sort((a,b)=>(a.date+(a.time||'23:59')).localeCompare(b.date+(b.time||'23:59')));
const monthRows = () => sorted(inMonth(data.activities));
const icon = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="'+path+'"/></svg>';
const button = (label,action,value='',extra='') => '<button type="button" class="btn '+extra+'" data-action="'+action+'" data-value="'+escape(value)+'">'+label+'</button>';
const chip = (label,style='') => '<span class="chip '+style+'">'+escape(label)+'</span>';
const empty = text => '<p class="empty">'+text+'</p>';
const heading = (title,description,actions='') => '<div class="pagehead"><div><h1>'+title+'</h1><p>'+description+'</p></div><div class="actions">'+actions+'</div></div>';
const field = (name,label,value='',type='text',extra='') => '<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+escape(value)+'" '+extra+'></label>';
const area = (name,label,value='') => '<label class="wide">'+label+'<textarea name="'+name+'">'+escape(value)+'</textarea></label>';
const select = (name,label,items,value,extra='') => '<label>'+label+'<select name="'+name+'" '+extra+'>'+optionList(items,value)+'</select></label>';
const companyField = (row,required=false) => select('company','Empresa',[[ '',required?'Selecione uma empresa':'MAX · Interno'],...companyOptions()],row.company??selectedCompany,required?'required':'');
function activeDate(){
  return selectedDay.startsWith(reference)?selectedDay:dateFrom(reference,blocks(reference)[week][0]);
}
function weekPicker(){
  return '<div class="weekstrip" aria-label="Semanas operacionais">'+blocks(reference).map(([a,b],index)=>button('Semana '+(index+1)+' · '+a+'–'+b,'week',index,index===week?'active':'')).join('')+'</div>';
}
function activityList(rows){
  if(!rows.length) return empty('Nenhuma atividade neste recorte.');
  return rows.map(row=>'<article class="entry"><div><h3>'+escape(row.title)+'</h3><p>'+escape(companyName(row.company))+' · '+dateLabel(row.date)+' '+escape(row.time||'')+' · '+escape(row.channel||row.kind)+'</p><div class="chips">'+chip(row.status,done(row)?'ok':row.date<today()?'warn':'')+'</div></div><div class="actions">'+button('Abrir','edit','activities:'+row.id)+(!done(row)?button(row.kind==='Publicação'?'Confirmar':'Concluir','finish',row.id):'')+'</div></article>').join('');
}
const publicationClock=new Intl.DateTimeFormat('en-CA',{
  timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
});
function publicationNow(now=new Date()){
  const values=Object.fromEntries(publicationClock.formatToParts(now).map(({type,value})=>[type,value]));
  return {date:values.year+'-'+values.month+'-'+values.day,time:values.hour+':'+values.minute};
}
function isOverdue(row,now){
  return !done(row) && (row.date<now.date || row.date===now.date && !!row.time && row.time<now.time);
}
function publicationTotals(month,company,period='Mensal',now=publicationNow()){
  const posts=data.activities.filter(row=>{
    if(row.kind!=='Publicação' || row.company!==company || recordMonth(row)!==month)return false;
    const day=Number(row.date.slice(-2));
    return period==='1ª quinzena'?day<=15:period==='2ª quinzena'?day>=16:true;
  });
  const published=posts.filter(done).length,late=posts.filter(row=>isOverdue(row,now)).length;
  return {total:posts.length,published,late,pending:posts.length-published-late};
}
function publicationSummary(month,company,period){
  const stats=publicationTotals(month,company,period);
  return [{label:'Total planejado',value:stats.total},{label:'Postadas',value:stats.published},{label:'Em atraso',value:stats.late},{label:'Aguardando prazo',value:stats.pending}];
}
const monthPicker=()=>field('scheduleMonth','Escolher mês',reference,'month','id="scheduleMonth"');
function home(){
  const rows=monthRows(),posts=rows.filter(row=>row.kind==='Publicação'),now=publicationNow();
  const dates=new Map();
  for(const row of posts){
    if(!dates.has(row.date))dates.set(row.date,[]);
    dates.get(row.date).push(row);
  }
  const stats=[['Postagens no mês',posts.length],['Postadas',posts.filter(done).length],
    ['Captações previstas',rows.filter(row=>row.kind==='Captação').length],['Postagens em atraso',posts.filter(row=>isOverdue(row,now)).length]];
  return '<section class="hero"><h1>Visão geral</h1><p>'+escape(monthLabel(reference))+'</p>'+button('Nova atividade','new','activities','primary')+'</section><div class="grid metrics">'+
    stats.map(([label,count])=>'<div class="metric"><span>'+label+'</span><strong>'+count+'</strong></div>').join('')+'</div>'+
    '<div class="grid split"><section class="panel"><div class="sectionhead"><h2>Calendário de postagens</h2>'+monthPicker()+'</div>'+
    ([...dates].map(([date,items])=>'<section class="posting-day"><h3>'+escape(new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'2-digit',month:'long'}).format(new Date(date+'T12:00')))+'</h3><div class="posting-list">'+items.map(row=>{
      const posted=done(row),late=isOverdue(row,now);
      const label='<i class="fa-brands fa-instagram" aria-hidden="true"></i><span><strong>'+escape(companyName(row.company))+' · '+escape(row.time||'Sem horário')+'</strong><small>'+escape(row.title)+'</small></span><span class="posting-status">'+(posted?'Postada':late?'Atrasada':'A publicar')+'</span>';
      return posted?'<div class="posting-card posted">'+label+'</div>':button(label,'finish',row.id,'posting-card'+(late?' late':''));
    }).join('')+'</div></section>').join('')||empty('Nenhuma postagem no calendário editorial deste mês.'))+
    '</section><section class="panel"><div class="sectionhead"><h2>Agenda operacional</h2>'+button('Abrir agenda','page','agenda')+'</div>'+calendar(rows)+'</section></div>';
}
function calendar(rows){
  const first=(new Date(reference+'-01T12:00').getDay()+6)%7;
  const counts={};
  rows.forEach(row=>counts[row.date]=(counts[row.date]||0)+1);
  const cells=Array.from({length:dayCount(reference)},(_,index)=>{
    const day=dateFrom(reference,index+1);
    return '<button type="button" class="day '+(blockIndex(day)%2?'office ':'')+(day===selectedDay?'selected ':'')+(day===today()?'today':'')+'" data-action="day" data-value="'+day+'" aria-label="'+dateLabel(day)+' · '+(counts[day]||0)+' atividades">'+(index+1)+(counts[day]?'<span>'+counts[day]+'</span>':'')+'</button>';
  });
  return '<div class="calendar">'+['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(label=>'<b>'+label+'</b>').join('')+'<span></span>'.repeat(first)+cells.join('')+'</div>';
}
function agenda(){
  const rows=monthRows();
  const publications=rows.filter(row=>row.kind==='Publicação'&&!done(row));
  return heading('Agenda operacional','Captações, tarefas e publicações por data.',button('Nova captação','new','activities:Captação')+button('Nova atividade','new','activities','primary'))+
    '<div class="grid split"><section class="panel"><div class="sectionhead"><h2>'+monthLabel(reference)+'</h2>'+monthPicker()+'</div>'+calendar(rows)+'<div class="sectionhead"><h2>'+dateLabel(activeDate())+'</h2></div>'+activityList(rows.filter(row=>row.date===activeDate()))+'</section><section class="panel"><h2>Publicações a fazer</h2>'+activityList(publications)+'</section></div>';
}
const LANES=['A fazer','Em andamento','Concluído'];
function nextMonth(value){
  const [year,month]=value.split('-').map(Number);
  return month===12?(year+1)+'-01':year+'-'+String(month+1).padStart(2,'0');
}
function workingDeadline(last){
  for(let day=last;day>0;day--){
    const candidate=dateFrom(reference,day), weekday=new Date(candidate+'T12:00').getDay();
    if(weekday>0&&weekday<6&&!candidate.endsWith('-01-01')&&!candidate.endsWith('-12-25')) return candidate;
  }
  return dateFrom(reference,last);
}
function suggestedWork(){
  const milestones=[
    ['Entregar relatório do mês anterior','Enviar lote 1 para aprovação'],
    ['Executar otimizações da semana 2','Agendar a próxima captação'],
    ['Enviar lote 2 e reserva para aprovação','Captar conteúdos para a primeira semana do próximo mês','Deixar os conteúdos da primeira semana editados e prontos para publicar'],
    ['Executar otimizações da semana 4','Agendar a primeira captação do próximo mês']
  ];
  const entries=[];
  const companies=data.companies.filter(row=>!selectedCompany||row.id===selectedCompany);
  for(const company of companies){
    milestones[week].forEach((title,i)=>entries.push({company:company.id,title,date:workingDeadline(blocks(reference)[week][1]),key:reference+'~'+company.id+'~'+week+'~'+i}));
    if(blockIndex(dateFrom(reference,26))===week){
      const plan=data.plans.find(row=>row.company===company.id&&row.month===nextMonth(reference));
      if(plan?.status!=='Entregue') entries.push({company:company.id,title:'Preparar e entregar o PAM do próximo mês',date:workingDeadline(26),plan});
    }
  }
  return entries;
}
function weeklyOperations(first,last){
  const tasks=monthRows().filter(row=>row.kind==='Tarefa'&&row.date<=dateFrom(reference,last)&&(row.date>=dateFrom(reference,first)||!done(row)));
  const suggestions=suggestedWork().map((item,index)=>{
    if(item.key&&data.activities.some(row=>row.milestone===item.key)) return '';
    const action=item.key?button('Incluir na agenda','milestone',index):button('Abrir PAM','next-plan',index);
    return '<article class="entry"><div><h3>'+escape(item.title)+'</h3><p>'+escape(companyName(item.company))+' · '+dateLabel(item.date)+'</p></div>'+action+'</article>';
  }).join('');
  return '<section class="panel" style="margin-top:14px"><h2>Rotina da semana</h2>'+(suggestions||'')+activityList(tasks)+'</section>';
}

function board(){
  const [first,last]=blocks(reference)[week];
  const rows=scoped(data.cards).filter(row=>row.date>=dateFrom(reference,first)&&row.date<=dateFrom(reference,last));
  return heading('Planejamento semanal',PHASES[week],button('Novo card','new','cards','primary'))+weekPicker()+
    '<div class="grid board">'+LANES.map(lane=>'<section class="lane" data-lane="'+lane+'"><div class="sectionhead"><h2>'+lane+'</h2>'+chip(rows.filter(row=>row.status===lane).length)+'</div>'+rows.filter(row=>row.status===lane).map(row=>{
      const list=row.checklist||[];
      return '<article class="tile" draggable="true" data-card="'+escape(row.id)+'"><h3>'+escape(row.title)+'</h3><small>'+escape(companyName(row.company))+' · '+dateLabel(row.date)+'</small>'+list.map((item,index)=>'<label class="inline"><input type="checkbox" data-check="'+escape(row.id)+'" data-index="'+index+'" '+(item.done?'checked':'')+'>'+escape(item.text)+'</label>').join('')+
      '<div class="actions">'+button('Editar','edit','cards:'+row.id)+select('laneSelect','Mover card',LANES,row.status,'data-move="'+escape(row.id)+'"')+'</div></article>';
    }).join('')+'</section>').join('')+'</div>'+weeklyOperations(first,last);
}
function editorial(){
  const publications=monthRows().filter(row=>row.kind==='Publicação');
  const plan=data.plans.find(row=>row.company===selectedCompany&&row.month===reference);
  return heading('Calendário editorial','Organize conteúdos, formatos, roteiros e objetivos por semana.',button('Exportar HTML','export-calendar','html')+button('Imprimir / PDF','export-calendar','print')+button('Nova publicação','new','activities:Publicação','primary'))+
    '<div class="grid split">'+blocks(reference).map(([a,b],index)=>'<section class="panel"><div class="sectionhead"><h2>Semana '+(index+1)+' · '+a+'–'+b+'</h2>'+button('+ Publicação','week-publication',index)+'</div><div class="chips">'+(plan?.goals?.[index]||[]).map(goal=>chip(goal)).join('')+'</div>'+activityList(publications.filter(row=>blockIndex(row.date)===index))+'</section>').join('')+'</div>';
}
const MODULES={
  companies:{title:'Empresas',singular:'empresa',description:'Perfis, objetivos e frequência de entrega por cliente.',
    fields:[['responsible','Responsável'],['contact','Contato'],['goal','Objetivo da empresa','area'],['situation','Situação atual','area'],['pain','Principais dores','area'],['reels','Reels por semana','number'],['posts','Posts por semana','number'],['stories','Stories por semana','number']]},
  reports:{title:'Relatórios',singular:'relatório',description:'Resumo mensal ou quinzenal de resultados por empresa.',
    fields:[['month','Competência','month'],['period','Período',['Mensal','1ª quinzena','2ª quinzena']],['notes','Análise dos resultados','area'],['next','Próximas ações','area']]},
  ideas:{title:'Banco de ideias',singular:'ideia',description:'Organize referências, ganchos e roteiros por pasta.',
    fields:[['folder','Pasta'],['theme','Tema'],['format','Formato',['Reels','Feed','Carrossel','Stories','Outro']],['line','Linha editorial',LINES],['hook','Gancho','area'],['body','Roteiro','area'],['link','Link de referência','url']]},
  training:{title:'Treinamentos',singular:'treinamento',description:'Banco de materiais para vincular ao PAM de cada empresa.',
    fields:[['summary','Resumo','area'],['body','Material e exercícios','area'],['link','Link do material','url']]},
  documents:{title:'Documentos',singular:'documento',description:'Crie documentos e exporte em HTML ou pelo menu de impressão.',
    fields:[['body','Texto do documento','area']]}
};
const PLAN_FIELDS=[['diagnosis','Diagnóstico e posicionamento'],['campaign','Ações e campanhas'],['optimization','Otimizações de marketing'],['trainingNotes','Orientações do treinamento']];
function plans(){
  const rows=scoped(data.plans).filter(row=>row.month===reference);
  return heading('PAM mensal','Planejamento de Assessoria Mensal por empresa.',button('Novo PAM','new','plans','primary'))+
    (rows.length?'<div class="grid tiles">'+rows.map(row=>'<article class="tile"><h2>'+escape(companyName(row.company))+'</h2><small>'+monthLabel(row.month)+' · '+escape(row.status)+'</small><p>'+escape(row.diagnosis||'')+'</p><div class="actions">'+button('Editar','edit','plans:'+row.id)+button('HTML','export','plans:html:'+row.id)+button('PDF','export','plans:print:'+row.id)+'</div></article>').join('')+'</div>':empty('Nenhum PAM cadastrado neste mês.'));
}
function resource(name){
  const module=MODULES[name];
  let rows=name==='reports'?scoped(data.reports).filter(row=>row.month===reference):name==='companies'&&selectedCompany?data.companies.filter(row=>row.id===selectedCompany):data[name];
  let filters='';
  if(name==='ideas'){
    const folders=[...new Set(rows.map(row=>row.folder).filter(Boolean))].sort();
    filters='<div class="fields panel" style="margin-bottom:14px">'+field('ideaQuery','Buscar ideia',ideaQuery,'search','id="ideaQuery"')+select('ideaFolder','Pasta',[['','Todas as pastas'],...folders],ideaFolder,'id="ideaFolder"')+'</div>';
    rows=rows.filter(row=>(!ideaFolder||row.folder===ideaFolder)&&[row.title,row.theme,row.hook,row.body].some(value=>String(value||'').toLocaleLowerCase().includes(ideaQuery.toLocaleLowerCase())));
  }
  const automatic=name==='reports'?'<section class="panel publication-report"><h2>Acompanhamento editorial · '+escape(monthLabel(reference))+'</h2>'+
    (scoped(data.companies.map(company=>({...company,company:company.id}))).map(company=>
      '<article class="entry"><h3>'+escape(company.name)+'</h3><div class="chips">'+publicationSummary(reference,company.id).map(({label,value})=>chip(label+' '+value)).join('')+'</div></article>'
    ).join('')||empty('Cadastre uma empresa para acompanhar as publicações.'))+'</section>':'';
  return heading(module.title,module.description,button('Nova entrada','new',name,'primary'))+filters+automatic+
    (rows.length?'<div class="grid tiles">'+rows.map(row=>{
      const meta=name==='companies'?row.responsible:name==='reports'?companyName(row.company)+' · '+row.period:row.folder||'';
      const summary=row.goal||row.summary||row.notes||row.hook||row.theme||'';
      const exports=['reports','training','documents'].includes(name);
      return '<article class="tile"><h2>'+escape(row.name||row.title)+'</h2>'+(meta?'<small>'+escape(meta)+'</small>':'')+(summary?'<p>'+escape(summary)+'</p>':'')+(name==='reports'?'<div class="chips">'+publicationSummary(row.month,row.company,row.period).map(({label,value})=>chip(label+' '+value)).join('')+'</div>':'')+'<div class="actions">'+button('Editar','edit',name+':'+row.id)+(name==='companies'?button('Copiar dados','copy',row.id):'')+(exports?button('HTML','export',name+':html:'+row.id)+button('PDF','export',name+':print:'+row.id):'')+'</div></article>';
    }).join('')+'</div>':empty('Nenhum registro neste recorte.'));
}
function guide(){
  const items=[
    'Publique os conteúdos preparados na Semana 03 do mês anterior e faça as novas captações. Agende as gravações com uma semana de antecedência.',
    'Revise o posicionamento, otimize canais e acompanhe as campanhas em andamento.',
    'Na segunda captação do mês, grave também os conteúdos que serão publicados na primeira semana do mês seguinte. Edite, aprove e deixe essas publicações prontas já na Semana 03. Assim, a primeira semana começa com conteúdo pronto enquanto você faz as novas captações.',
    'Acompanhe resultados, organize entregas e deixe o planejamento do mês seguinte pronto até o dia 26.'
  ];
  return heading('Guia operacional','Rotina de captação, produção, publicação e planejamento.')+
    '<div class="grid split">'+PHASES.map((phase,i)=>'<section class="tile">'+chip('Semana '+(i+1))+'<h2>'+phase+'</h2><p>'+items[i]+'</p></section>').join('')+
    '<section class="tile wide"><h2>Metodologia MAX</h2><p>Posicionar, atrair e converter. As publicações seguem a data, o horário e o canal da agenda em todas as semanas.</p></section></div>';
}
function settings(){
  return heading('Dados e integração','Gerencie a conexão e as cópias dos dados.')+
    '<div class="grid split"><section class="tile"><h2>Conexão</h2><p>'+escape(session.demo?'Demonstração. As mudanças desta sessão são temporárias.':'Apps Script conectado · revisão '+revision)+'</p>'+
    (!session.demo?'<small>'+escape(session.endpoint)+'</small><div class="actions">'+button('Atualizar da nuvem','reload')+(pending?button('Repetir salvamento','retry','','primary'):'')+'</div>':'')+
    '</section><section class="tile"><h2>Backup JSON</h2><p>A restauração substitui o conteúdo da base aberta.</p><div class="actions">'+button('Exportar backup','backup')+'<label class="btn">Restaurar backup <input id="backupFile" type="file" accept=".json,application/json" aria-label="Selecionar backup JSON" style="width:185px;padding:2px"></label></div></section></div>';
}
function render(){
  $('nav').innerHTML=GROUPS.map(([name,items])=>'<div class="navgroup"><small>'+name+'</small>'+items.map(([key,label,path])=>'<button type="button" data-action="page" data-value="'+key+'" '+(key===page?'aria-current="page"':'')+'>'+icon(path)+label+'</button>').join('')+'</div>').join('');
  $('crumb').textContent=PAGES.find(item=>item[0]===page)[1];
  $('month').value=reference;
  $('company').innerHTML=optionList([['','Todas as empresas'],...companyOptions()],selectedCompany);
  $('connection').textContent=session.demo?'● Demonstração':'● Conectado ao Google';
  const views={home,agenda,board,editorial,plans,guide,settings,aprova};
  $('main').innerHTML=views[page]?views[page]():resource(page);
}
let approvalCompany='',approvalWeek=0,approvalItems=[],approvalLoading=false,approvalError='';
function aprova(){
  const company=approvalCompany || selectedCompany || data.companies[0]?.id || '';
  const rows=sorted(data.activities.filter(row=>row.kind==='Publicação' && row.company===company &&
    recordMonth(row)===reference && blockIndex(row.date)===approvalWeek));
  const delivery=row=>approvalItems.find(item=>item.activity===row.id&&item.company===company);
  const counts=['Pendente','Aprovado','Recusado'].map(status=>chip(status+' · '+rows.filter(row=>delivery(row)?.status===status).length, status==='Aprovado'?'ok':status==='Recusado'?'warn':''));
  return heading('Aprova Aí','Envie os conteúdos da semana e acompanhe as decisões da empresa.',button('Atualizar decisões','approval-refresh'))+
    '<section class="panel editor"><div class="fields">'+select('approvalCompany','Empresa', [['','Escolher empresa'],...companyOptions()],company,'id="approvalCompany"')+
    select('approvalWeek','Semana de conteúdo',blocks(reference).map(([start,end],index)=>[index,'Semana '+(index+1)+' · '+start+' a '+end]),approvalWeek,'id="approvalWeek"')+
    '</div><div class="chips">'+counts.join('')+'</div>'+
    (approvalLoading?'<p role="status">Consultando aprovações…</p>':'')+(approvalError?'<p class="formerror">'+escape(approvalError)+'</p>':'')+
    (rows.length?rows.map(row=>{
      const sent=delivery(row);
      return '<article class="entry"><div><h3>'+escape(row.title)+'</h3><p>'+escape(row.format||'Publicação')+' · '+dateLabel(row.date)+'</p>'+
      (sent?chip(sent.status,sent.status==='Aprovado'?'ok':sent.status==='Recusado'?'warn':''):'<small>Preparar envio</small>')+
      (sent?.reason?'<p>'+escape(sent.reason)+'</p>':'')+'</div><div class="actions">'+button(sent?'Reenviar conteúdo':'Preparar conteúdo','approval-compose',row.id)+
      (sent?button('Baixar cliente','approval-invite',company,'primary'):'')+'</div></article>';
    }).join(''):empty('Nenhuma publicação editorial para essa empresa e semana.'))+'</section>';
}
async function refreshApproval(){
  if(!session || session.demo || approvalLoading)return;
  const connection=session;
  approvalLoading=true;approvalError='';if(page==='aprova'&&!$('dialog').open)render();
  try{const result=await api(connection,'approval:list');if(session===connection)approvalItems=result.items;}
  catch(error){if(session===connection)approvalError=error.message;}
  finally{approvalLoading=false;if(session===connection&&page==='aprova'&&!$('dialog').open)render();}
}
function openApproval(id){
  if(session.demo){notify('Conecte a base para enviar conteúdos.');return;}
  const row=data.activities.find(item=>item.id===id && item.kind==='Publicação');
  if(!row)return;
  if(!data.companies.find(company=>company.id===row.company)?.approvalHash){notify('Cadastre a chave do Aprova Aí em Empresas → Editar.');return;}
  const previous=approvalItems.find(item=>item.activity===id&&item.company===row.company);
  const dialog=$('dialog');
  dialog.innerHTML='<div class="sectionhead"><h2 id="modalTitle">'+escape(row.title)+'</h2>'+button('Fechar','close')+'</div>'+
    '<form class="editor" id="approvalForm" data-id="'+escape(id)+'"><label>Imagens ou vídeo<input type="file" name="media" accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/quicktime" multiple required></label>'+
    '<small>Até 10 arquivos de 18 MB cada. Para Reels, prefira MP4.</small>'+area('caption','Legenda (opcional)',previous?.caption)+
    (previous?'<p>Um novo envio substitui a versão anterior e volta para Pendente.</p>':'')+
    '<p class="formerror" role="status"></p><button type="submit" class="btn primary">Enviar e baixar cliente</button></form>';
  dialog.showModal();
}
function readApprovalFile(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result).split(',')[1]);
    reader.onerror=()=>reject(new Error('Falha ao ler '+file.name+'.'));
    reader.readAsDataURL(file);
  });
}
async function sendApproval(form){
  const row=data.activities.find(item=>item.id===form.dataset.id);
  const caption=form.elements.caption.value.trim(),files=[...form.elements.media.files];
  if(!row || !files.length || files.length>10 || files.some(file=>!file.size||file.size>18*1024*1024)||caption.length>6500){
    showError('Confira os limites de arquivos e legenda antes de enviar.');return;
  }
  busyState(true);
  try{
    const ids=[];
    for(const [index,file] of files.entries()){
      showError('Enviando '+(index+1)+'/'+files.length+' · '+file.name);
      const {file:uploaded}=await api(session,'approval:stage',{name:file.name,type:file.type,base64:await readApprovalFile(file)});
      ids.push(uploaded.id);
    }
    const {item}=await api(session,'approval:send',{activity:row.id,caption,files:ids});
    approvalItems=[...approvalItems.filter(entry=>entry.activity!==item.activity || entry.company!==item.company),item];
    $('dialog').close();render();downloadApprovalInvite(item.company);notify('Conteúdo disponível no painel da empresa.');
  }catch(error){showError(error.message);}
  finally{busyState(false);}
}
function downloadApprovalInvite(company){
  const url=new URL('./aprova.html',location.href).href;
  const name=companyName(company);
  const html='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aprova Aí · MAX</title>'+
    '<main style="max-width:520px;margin:10vh auto;padding:24px;font:17px system-ui"><img src="'+MAX_LOGO+'" alt="MAX" width="144"><h1>Aprova Aí</h1><p>'+escape(name)+', seu conteúdo está pronto para revisão.</p><p>Use a chave que a equipe MAX enviou para visualizar e responder.</p><a style="display:inline-block;padding:12px 18px;background:#f52c34;color:#000;border-radius:8px" href="'+escape(url)+'">Abrir painel de aprovação</a></main></html>';
  download('Aprova-Ai-'+name.replace(/[^\p{L}\p{N}-]+/gu,'-')+'.html',html,'text/html;charset=utf-8');
}
function postingTimeFields(value){
  const groups=POSTING_WINDOWS.map(([label,times])=>
    '<optgroup label="'+label+'">'+optionList(times,'')+'</optgroup>').join('');
  return '<label>Horários sugeridos<select id="postingTimePreset"><option value="">Escolher horário</option>'+groups+
    '</select><small>Horários de Brasília para testar com o público da empresa.</small></label>'+
    field('time','Horário da publicação',value,'time','id="postingTime"');
}
function activityFields(row){
  const kind=row.kind||'Tarefa';
  const fieldsByKind={
    'Tarefa':select('format','Tipo de tarefa',['Edição','Otimização','Pesquisa','Impulsionamento','Campanha','Outro'],row.format),
    'Captação':field('place','Local da captação',row.place),
    'Publicação':select('format','Formato',['Reels','Feed','Carrossel','Stories','Outro'],row.format)+
      select('channel','Canal',['Instagram','Facebook','TikTok','WhatsApp','YouTube','Google','Outro'],row.channel)+select('line','Linha editorial',LINES,row.line)
  };
  return select('kind','Atividade',Object.keys(STATUS),kind,'id="activityKind"')+companyField(row)+
    field('date','Prazo',row.date||activeDate(),'date','required')+
    (kind==='Publicação'?postingTimeFields(row.time):field('time','Horário',row.time,'time'))+
    select('status','Situação',STATUS[kind],row.status)+fieldsByKind[kind]+field('link','Link',row.link,'url')+area('notes',kind==='Publicação'?'Legenda e roteiro':'Anotações',row.notes);
}
function planFields(row){
  return companyField(row,true)+field('month','Competência',row.month||reference,'month','required')+
    select('status','Situação',['Rascunho','Pronto','Entregue'],row.status)+
    select('training','Treinamento do mês',[['','Sem treinamento'],...data.training.map(item=>[item.id,item.title])],row.training)+
    PLAN_FIELDS.map(([name,label])=>area(name,label,row[name])).join('')+
    blocks(row.month||reference).map((_,i)=>'<fieldset class="wide"><legend>Objetivos · semana '+(i+1)+'</legend><div class="goals">'+GOALS.map(goal=>'<label class="inline"><input type="checkbox" name="goals'+i+'" value="'+goal+'" '+(row.goals?.[i]?.includes(goal)?'checked':'')+'>'+goal+'</label>').join('')+'</div></fieldset>').join('');
}
function moduleFields(name,row){
  const regular=MODULES[name].fields.map(([key,label,type])=>{
    if(type==='area') return area(key,label,row[key]);
    if(Array.isArray(type)) return select(key,label,type,row[key]);
    return field(key,label,row[key]??(key==='month'?reference:''),type||'text',type==='number'?'min="0" step="1"':type==='month'?'required':'');
  }).join('');
  if(name!=='reports') return regular;
  return companyField(row,true)+regular+METRICS.map((metric,i)=>field('metric'+i,metric,row.metrics?.[i],'number','min="0" step="1"')).join('');
}
function openEditor(name,row={}){
  editing={name,id:row.id||'',previous:row};
  const singular=MODULES[name]?.singular||{activities:'atividade',cards:'card',plans:'PAM'}[name];
  const title=(row.id?'Editar ':'Cadastrar ')+singular;
  let content;
  if(name==='activities') content=activityFields(row);
  else if(name==='plans') content=planFields(row);
  else if(name==='cards') content=companyField(row)+field('date','Prazo',row.date||dateFrom(reference,blocks(reference)[week][0]),'date','required')+
    select('status','Coluna',LANES,row.status)+area('notes','Descrição',row.notes)+area('items','Checklist · um item por linha',(row.checklist||[]).map(item=>item.text).join('\n'));
  else content=moduleFields(name,row);
  if(name==='companies'){
    content+=field('newApprovalKey','Chave do Aprova Aí','','password','autocomplete="new-password"')+
      '<p class="muted wide">'+(row.approvalHash?'Chave cadastrada. Deixe em branco para mantê-la.':'Defina uma chave e repasse à empresa separadamente.')+'</p>';
  }
  const titleField=name==='plans'?'':field(name==='companies'?'name':'title',name==='companies'?'Nome da empresa':'Título',row.name||row.title,'text','required maxlength="180"');
  $('dialog').innerHTML='<div class="sectionhead"><h2 id="modalTitle">'+title+'</h2>'+button('Fechar','close')+'</div><form class="editor" id="editor"><div class="fields">'+titleField+content+'</div><p class="formerror" role="alert"></p><div class="actions"><button class="btn primary">Salvar</button>'+(row.id?button('Excluir','delete','','danger'):'')+'</div></form>';
  if(!$('dialog').open) $('dialog').showModal();
}
async function saveEditor(form){
  const {name,id,previous}=editing;
  const fields=new FormData(form);
  const row={...Object.fromEntries(fields),id:id||uid()};
  for(const key of Object.keys(row)) if(typeof row[key]==='string' && key!=='newApprovalKey') row[key]=row[key].trim();
  if(name!=='plans'&&!(row.title||row.name)){showError('Preencha o nome ou título.');return;}
  if((name==='activities'||name==='cards')&&!validDate(row.date)){showError('Informe uma data válida.');return;}
  if((name==='plans'||name==='reports')&&!validMonth(row.month)){showError('Informe uma competência válida.');return;}
  if(name==='activities'&&previous.milestone) row.milestone=previous.milestone;
  if(name==='activities'&&row.kind==='Publicação'&&row.status==='Publicada')row.postedAt=previous.postedAt || new Date().toISOString();
  if(name==='cards'){
    const items=[...new Set(row.items.split(/\r?\n/).map(line=>line.trim()).filter(Boolean))];
    row.checklist=items.map(text=>({text,done:previous.checklist?.some(item=>item.text===text&&item.done)||false}));
    delete row.items;
  }
  if(name==='plans'){
    if(data.plans.some(item=>item.id!==id&&item.month===row.month&&item.company===row.company)){showError('Já existe um PAM para essa empresa e competência.');return;}
    row.goals=Array.from({length:4},(_,i)=>fields.getAll('goals'+i));
    row.goals.forEach((_,i)=>delete row['goals'+i]);
  }
  if(name==='reports'){
    row.metrics=METRICS.map((_,i)=>row['metric'+i]);
    METRICS.forEach((_,i)=>delete row['metric'+i]);
  }
  await mutate(next=>{
    if(id) next[name]=next[name].map(item=>item.id===id?row:item);
    else next[name].push(row);
  },'Registro salvo.');
}
async function deleteEditor(){
  const {name,id}=editing;
  if(name==='companies'&&['activities','cards','plans','reports'].some(key=>data[key].some(row=>row.company===id))){
    showError('Esta empresa está vinculada a outros registros. Reatribua ou remova esses registros antes de excluí-la.');
    return;
  }
  if(!confirm('Excluir este registro?')) return;
  await mutate(next=>{
    next[name]=next[name].filter(row=>row.id!==id);
    if(name==='training') next.plans.forEach(row=>{if(row.training===id) row.training='';});
  },'Registro excluído.');
  if(name==='companies'&&selectedCompany===id&&!data.companies.some(row=>row.id===id)){selectedCompany='';render();}
}
function download(filename,content,type){
  const url=URL.createObjectURL(new Blob([content],{type}));
  const link=document.createElement('a');
  link.href=url;link.download=filename;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
const PRINT_STYLE = `
  :root{--red:#f52c34;--red-dark:#000000;--tint:#fff3f3;--line:#e2e5ec;--ink:#000000;--muted:#555e6d}
  *{box-sizing:border-box}
  body{margin:0;background:#f7f7f7;color:var(--ink);font:15px/1.55 system-ui,sans-serif}
  main{max-width:900px;margin:24px auto;background:#fff;box-shadow:0 12px 42px #00000014}
  .doc-header{background:#fff;color:#000;text-align:center;padding:28px 22px 30px;border-bottom:5px solid var(--red)}
  .doc-header img{width:142px;height:auto;display:block;margin:0 auto 12px}
  .doc-header h1{font-size:clamp(23px,5vw,34px);letter-spacing:-.04em;margin:0;line-height:1.15}
  .doc-body{padding:28px 36px}
  .doc-body section{margin:0 0 22px}
  h2,h3,h4,p,dl{margin:0}
  h2,h3,h4{break-after:avoid}
  h2{font-size:21px;line-height:1.25;margin-bottom:8px}
  h3{font-size:16px;line-height:1.3;margin-bottom:5px}
  p{white-space:pre-wrap;overflow-wrap:anywhere;orphans:3;widows:3}
  li{margin:4px 0}a{color:var(--red)}
  .pam-cover{background:#fff;min-height:500px;padding:54px 42px 38px;display:grid;align-content:center;gap:25px;border-bottom:1px solid var(--line)}
  .eyebrow{color:var(--red);font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
  .cover-client{font-size:clamp(32px,7vw,66px);font-weight:800;line-height:1.05;letter-spacing:-.055em;overflow-wrap:anywhere}
  .cover-period{font-size:19px;color:var(--muted)}
  .cover-note{border-top:2px solid var(--red);padding-top:12px;color:var(--muted)}
  .section-title{padding-bottom:10px;border-bottom:2px solid var(--red);margin-bottom:15px}
  .section-title .eyebrow{display:block;margin-bottom:4px}
  .pam-part{margin-bottom:26px}
  .pam-block{margin-bottom:12px;border-left:3px solid var(--red);padding:10px 13px;background:var(--tint)}
  .weeks-export{display:grid;gap:12px}
  .week-export{border:1px solid var(--line);padding:13px;border-radius:8px}
  .week-title{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:5px}
  .meta{font-size:.84em;color:var(--muted)}
  .goals-export{display:flex;gap:5px;flex-wrap:wrap;margin:7px 0}
  .goal-export{background:var(--tint);color:var(--red-dark);font-weight:700;font-size:.8em;padding:3px 7px;border-radius:4px}
  .post-export{padding:9px 0;border-top:1px solid var(--line);margin-top:5px}
  .post-export h4{font-size:1em}.post-export p+p{margin-top:5px}
  .doc-footer{padding:13px 36px;border-top:1px solid var(--line);color:var(--muted);font-size:12px}
  @media(max-width:600px){main{margin:0}.doc-body,.pam-cover,.doc-footer{padding-inline:19px}.pam-cover{min-height:370px}}
  @page{size:A4;margin:14mm}
  @media print{
    *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
    body{background:#fff;font-size:10.5pt}
    main{max-width:none;margin:0;box-shadow:none}
    .doc-header{padding:6mm 5mm 7mm;break-inside:avoid}
    .doc-header img{width:34mm}
    .doc-header h1{font-size:23pt}
    .doc-body,.doc-footer{padding-inline:0}
    .doc-body{padding-top:7mm;padding-bottom:4mm}
    .pam-cover{min-height:163mm;break-after:page;padding:10mm 5mm}
    .cover-client{font-size:38pt}
    .day-range{white-space:nowrap}
    .section-title,.week-title{break-after:avoid}
    .weeks-export{display:block}
    .week-export{margin-bottom:3mm}
    .doc-footer{break-inside:avoid}
  }
`;
function exportDoc(title,body,mode,options={}){
  const heading=options.heading||title;
  const cover=options.cover||'';
  const html='<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(title)+'</title><style>'+PRINT_STYLE+'</style></head><body><main><header class="doc-header"><img src="'+MAX_LOGO+'" alt="MAX Assessoria de Marketing"><h1>'+escape(heading)+'</h1></header>'+cover+'<div class="doc-body">'+body+'</div><footer class="doc-footer">MAX Assessoria de Marketing e Crescimento</footer></main></body></html>';
  if(mode==='print'){
    const frame=document.createElement('iframe');
    frame.title='Documento para impressão';
    frame.style.cssText='position:fixed;width:1px;height:1px;opacity:0;pointer-events:none';
    frame.onload=()=>{
      const view=frame.contentWindow;
      view.addEventListener('afterprint',()=>frame.remove(),{once:true});
      view.focus();view.print();
    };
    frame.srcdoc=html;document.body.append(frame);
    return;
  }
  const filename=title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  download((filename||'max-studio')+'.html',html,'text/html;charset=utf-8');
}
const segment=(title,value)=>value?'<section><h2>'+escape(title)+'</h2><p>'+escape(value)+'</p></section>':'';
const safeLink=value=>/^https?:\/\//i.test(value||'')?'<p><a href="'+escape(value)+'" rel="noopener noreferrer">Abrir material</a></p>':'';
function calendarExport(reference,company,plan){
  const posts=sorted(data.activities.filter(row=>recordMonth(row)===reference&&row.kind==='Publicação'&&(!company||company===row.company)));
  return '<div class="weeks-export">'+blocks(reference).map(([first,last],i)=>{
    const weekPosts=posts.filter(row=>blockIndex(row.date)===i);
    const goals=(plan?.goals?.[i]||[]).map(goal=>'<span class="goal-export">'+escape(goal)+'</span>').join('');
    const content=weekPosts.map(row=>{
      const details=[dateLabel(row.date),row.time,row.format,row.channel,!company?companyName(row.company):''].filter(Boolean).join(' · ');
      return '<article class="post-export"><h4>'+escape(row.title)+'</h4><p class="meta">'+escape(details)+'</p>'+
        (row.notes?'<p>'+escape(row.notes)+'</p>':'')+'</article>';
    }).join('');
    return '<article class="week-export"><div class="week-title"><h3>Semana '+(i+1)+'</h3><span class="meta day-range">'+dateLabel(dateFrom(reference,first))+' a '+dateLabel(dateFrom(reference,last))+'</span></div>'+
      (goals?'<div class="goals-export" aria-label="Objetivos da semana">'+goals+'</div>':'')+
      (content||'<p class="meta">Sem publicações cadastradas.</p>')+'</article>';
  }).join('')+'</div>';
}
function pamSection(label,title,content){
  return '<section class="pam-part"><div class="section-title"><span class="eyebrow">'+escape(label)+'</span><h2>'+escape(title)+'</h2></div>'+content+'</section>';
}
function pamBlock(label,value){
  return value?'<article class="pam-block"><h3>'+escape(label)+'</h3><p>'+escape(value)+'</p></article>':'';
}
function exportPam(row,mode){
  const client=companyName(row.company);
  const period=monthLabel(row.month);
  const course=data.training.find(item=>item.id===row.training);
  const cover='<div class="pam-cover"><span class="eyebrow">Planejamento mensal</span><p class="cover-client">'+escape(client)+'</p><p class="cover-period">'+escape(period)+'</p><p class="cover-note">MAX Assessoria de Marketing e Crescimento</p></div>';
  const strategy=pamBlock('Diagnóstico e posicionamento',row.diagnosis)+pamBlock('Ações e campanhas',row.campaign)+pamBlock('Otimizações de marketing',row.optimization);
  const training=course?pamBlock(course.title,course.summary||row.trainingNotes||'Treinamento selecionado para o mês.')+safeLink(course.link):'';
  const trainingNotes=row.trainingNotes&&(!course||course.summary)?pamBlock('Orientações do treinamento',row.trainingNotes):'';
  const body=pamSection('Estratégia','Prioridades do mês',strategy||'<p class="meta">Planejamento estratégico a definir.</p>')+
    pamSection('Conteúdo','Calendário editorial',calendarExport(row.month,row.company,row))+
    (training||trainingNotes?pamSection('Desenvolvimento','Treinamento do mês',training+trainingNotes):'');
  exportDoc('PAM · '+client+' · '+period,body,mode,{heading:'Planejamento de Assessoria Mensal',cover});
}
function exportRecord(name,mode,id){
  const row=data[name].find(item=>item.id===id);
  if(!row) return;
  if(name==='plans'){
    exportPam(row,mode);
  }else if(name==='reports'){
    const metrics=METRICS.map((label,i)=>row.metrics?.[i]!==undefined&&row.metrics[i]!==''?'<li>'+escape(label)+': '+escape(row.metrics[i])+'</li>':'').join('');
    const range=row.period==='1ª quinzena'?'01–15':row.period==='2ª quinzena'?'16–'+dayCount(row.month):'01–'+dayCount(row.month);
    exportDoc(row.title,segment('Empresa e período',companyName(row.company)+' · '+monthLabel(row.month)+' · '+range)+
      '<section><h2>Publicações do período</h2><ul>'+publicationSummary(row.month,row.company,row.period).map(({label,value})=>'<li>'+escape(label)+' · '+value+'</li>').join('')+'</ul></section>'+
      (metrics?'<section><h2>Indicadores</h2><ul>'+metrics+'</ul></section>':'')+segment('Análise',row.notes)+segment('Próximas ações',row.next),mode);
  }else{
    exportDoc(row.title,segment('Resumo',row.summary)+segment(name==='training'?'Material e exercícios':'Conteúdo',row.body)+safeLink(row.link),mode);
  }
}
function copyCompany(id){
  const row=data.companies.find(item=>item.id===id);
  const details=[row.name,...MODULES.companies.fields.map(([key,label])=>row[key]?label+': '+row[key]:'').filter(Boolean)];
  navigator.clipboard.writeText(details.join('\n')).then(()=>notify('Dados copiados.')).catch(()=>notify('O navegador bloqueou o acesso à área de transferência.'));
}
async function reload(){
  if(session.demo||busy) return;
  if(pending&&!confirm('Carregar a versão da nuvem e limpar a tentativa de gravação pendente?')) return;
  busyState(true);
  try{
    const result=await api(session,'load');
    data=result.data?validate(result.data):emptyData();revision=result.revision;pending=null;
    if(selectedCompany&&!data.companies.some(row=>row.id===selectedCompany)) selectedCompany='';
    render();notify('Base atualizada.');
  }catch(error){notify(error.message);}
  finally{busyState(false);}
}
async function restore(file){
  if(!file||busy) return;
  try{
    if(file.size>2100000) throw new Error('O arquivo ultrapassa o tamanho permitido.');
    const restored=validate(JSON.parse(await file.text()));
    if(!confirm('Substituir os dados da base aberta por este backup?')) return;
    if(await persist(restored)){selectedCompany='';ideaFolder='';render();notify('Backup restaurado.');}
  }catch(error){notify(error.message);}
}
function setPage(value){
  page=value;
  $('sidebar').classList.remove('open');
  $('menu').setAttribute('aria-expanded','false');
  render();window.scrollTo(0,0);
}
function moveCard(id,status){
  if(!LANES.includes(status)) return;
  const card=data.cards.find(row=>row.id===id);
  if(card&&card.status!==status) return mutate(next=>{next.cards.find(row=>row.id===id).status=status;},'Card movido.');
}
function demoData(){
  const value=emptyData();
  value.companies=[{id:'demo-c',name:'Casa Aurora',responsible:'Equipe Aurora',goal:'Aumentar pedidos pelo WhatsApp',reels:'2',posts:'1',stories:'3'}];
  const date=today();
  value.activities=[
    {id:'demo-a',title:'Captação · campanha de produto',company:'demo-c',kind:'Captação',status:'Agendada',date,time:'09:30'},
    {id:'demo-b',title:'Reels · bastidores da campanha',company:'demo-c',kind:'Publicação',status:'Programada',format:'Reels',channel:'Instagram',date,time:'18:00'},
    {id:'demo-d',title:'Revisar roteiro e aprovar criativo',company:'demo-c',kind:'Tarefa',status:'Em andamento',format:'Edição',date}
  ];
  value.cards=[{id:'demo-k',title:'Campanha de produto',company:'demo-c',date,status:'Em andamento',checklist:[{text:'Escrever roteiro',done:true},{text:'Editar vídeo',done:false}]}];
  value.ideas=[{id:'demo-i',title:'Do pedido à entrega',folder:'Bastidores',hook:'Você sabe o que acontece depois do seu pedido?',format:'Reels'}];
  return value;
}
document.addEventListener('click',async event=>{
  const control=event.target.closest('button[data-action]');
  if(!control||busy) return;
  const {action,value}=control.dataset;
  if(action==='page'){setPage(value);if(value==='aprova')void refreshApproval();}
  if(action==='approval-refresh')await refreshApproval();
  if(action==='approval-compose')openApproval(value);
  if(action==='approval-invite')downloadApprovalInvite(value);
  if(action==='week'){week=Number(value);render();}
  if(action==='day'){selectedDay=value;setPage('agenda');}
  if(action==='close') $('dialog').close();
  if(action==='new'){const [name,kind]=value.split(':');openEditor(name,kind?{kind}:{});}
  if(action==='milestone'||action==='next-plan'){
    const item=suggestedWork()[Number(value)];
    if(item&&action==='milestone') openEditor('activities',{kind:'Tarefa',date:item.date,company:item.company,title:item.title,milestone:item.key});
    if(item&&action==='next-plan') openEditor('plans',item.plan||{company:item.company,month:nextMonth(reference)});
  }
  if(action==='week-publication') openEditor('activities',{kind:'Publicação',date:dateFrom(reference,blocks(reference)[Number(value)][0])});
  if(action==='edit'){
    const separator=value.indexOf(':');
    const name=value.slice(0,separator);
    const row=data[name].find(item=>item.id===value.slice(separator+1));
    if(row) openEditor(name,row);
  }
  if(action==='delete') await deleteEditor();
  if(action==='finish'){
    const row=data.activities.find(item=>item.id===value);
    if(row&&!done(row)&&confirm(row.kind==='Publicação'?'Gostaria de confirmar a publicação de “'+row.title+'” para '+companyName(row.company)+'?':'Marcar “'+row.title+'” como '+STATUS[row.kind].at(-1).toLowerCase()+'?')){
      await mutate(next=>{
        const activity=next.activities.find(item=>item.id===value);
        activity.status=STATUS[row.kind].at(-1);
        if(row.kind==='Publicação')activity.postedAt=new Date().toISOString();
      },row.kind==='Publicação'?'Publicação registrada.':'Atividade atualizada.');
    }
  }
  if(action==='export') exportRecord(...value.split(':'));
  if(action==='export-calendar'){
    const plan=data.plans.find(row=>row.company===selectedCompany&&row.month===reference);
    exportDoc('Calendário editorial · '+monthLabel(reference),calendarExport(reference,selectedCompany,plan),value);
  }
  if(action==='copy') copyCompany(value);
  if(action==='backup') download('MAX-Backup-'+today()+'.json',JSON.stringify(data,null,2),'application/json');
  if(action==='reload') await reload();
  if(action==='retry'&&pending&&await persist(pending.next)){render();notify('Gravação concluída.');}
});
document.addEventListener('change',event=>{
  const control=event.target;
  if(busy) return;
  if(control.id==='approvalCompany'){approvalCompany=control.value;render();}
  if(control.id==='approvalWeek'){approvalWeek=Number(control.value);render();}
  if(control.id==='scheduleMonth')changeReference(control.value);
  if(control.id==='ideaQuery'||control.id==='ideaFolder'){
    if(control.id==='ideaQuery') ideaQuery=control.value;
    else ideaFolder=control.value;
    render();
  }
  if(control.id==='backupFile') restore(control.files[0]);
  if(control.id==='postingTimePreset'&&control.value){
    $('postingTime').value=control.value;
    control.value='';
  }
  if(control.id==='activityKind'){
    const fields=Object.fromEntries(new FormData(control.form));
    openEditor('activities',{...editing.previous,...fields,id:editing.id,kind:control.value,status:STATUS[control.value][0],format:''});
    $('activityKind').focus();
  }
  if(control.dataset.move){
    const row=data.cards.find(item=>item.id===control.dataset.move);
    const status=control.value;
    if(row) control.value=row.status;
    moveCard(control.dataset.move,status);
  }
  if(control.dataset.check){
    const id=control.dataset.check,index=Number(control.dataset.index),checked=control.checked;
    control.checked=!checked;
    mutate(next=>{next.cards.find(item=>item.id===id).checklist[index].done=checked;},'Checklist atualizado.');
  }
});
document.addEventListener('dragstart',event=>{
  const card=event.target.closest('[data-card]');
  if(card&&!busy) event.dataTransfer.setData('text/plain',card.dataset.card);
});
document.addEventListener('dragover',event=>{
  const lane=event.target.closest('[data-lane]');
  if(lane&&!busy){event.preventDefault();lane.classList.add('over');}
});
document.addEventListener('dragleave',event=>{
  const lane=event.target.closest('[data-lane]');
  if(lane&&!lane.contains(event.relatedTarget)) lane.classList.remove('over');
});
document.addEventListener('drop',event=>{
  const lane=event.target.closest('[data-lane]');
  if(lane){event.preventDefault();lane.classList.remove('over');if(!busy) moveCard(event.dataTransfer.getData('text/plain'),lane.dataset.lane);}
});
document.addEventListener('submit',event=>{
  if(event.target.id==='approvalForm'){event.preventDefault();if(!busy)void sendApproval(event.target);}
  if(event.target.id==='editor'){event.preventDefault();if(!busy) saveEditor(event.target);}
});
$('dialog').addEventListener('cancel',event=>{if(busy) event.preventDefault();});
function changeReference(value){
  if(validMonth(value)){
    reference=value;selectedDay=value===today().slice(0,7)?today():dateFrom(value,1);week=blockIndex(selectedDay);
  }
  render();
}
$('month').addEventListener('change',()=>changeReference($('month').value));
$('company').addEventListener('change',()=>{selectedCompany=$('company').value;render();});
$('menu').addEventListener('click',()=>{
  const open=$('sidebar').classList.toggle('open');$('menu').setAttribute('aria-expanded',String(open));
});
$('exit').addEventListener('click',()=>{
  if(busy) return;
  if(pending&&!confirm('Sair e descartar a tentativa de gravação pendente?')) return;
  remember(null,false);session=null;pending=null;data=emptyData();
  $('toast').hidden=true;$('app').hidden=true;$('main').replaceChildren();$('dialog').replaceChildren();$('login').hidden=false;
  $('loginForm').elements.remember.checked=false;$('loginForm').elements.key.focus();
});
$('demo').addEventListener('click',()=>showApp({demo:true},demoData(),0));
$('loginForm').addEventListener('submit',event=>{
  event.preventDefault();
  const inputs=event.target.elements;
  connect({endpoint:DEFAULT_ENDPOINT,key:inputs.key.value.trim()},inputs.remember.checked);
});
try{
  const saved=JSON.parse(localStorage.getItem(STORAGE));
  if(saved&&saved.key&&saved.endpoint===DEFAULT_ENDPOINT){
    $('loginForm').elements.remember.checked=true;
    connect({endpoint:DEFAULT_ENDPOINT,key:saved.key},true);
  }
}catch{}
