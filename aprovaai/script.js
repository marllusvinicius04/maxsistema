// Cole a URL /exec do Apps Script entre as aspas.
window.MAX_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxsgzLO7aSY0pzWYWSH1fCZI3pz1HFbQXPNfbQB90_vuXHqXVM2XhPV42nECBvo--_2/exec';

'use strict';
const $=id=>document.getElementById(id);
function el(tag,text,style){
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  if(style)node.className=style;
  return node;
}
function action(label,run,style='btn'){
  const button=el('button',label,style);button.type='button';button.onclick=run;return button;
}
let key='',chosen=null,generation=0;
const mediaUrls=new Set();
function clearMedia(){
  for(const url of mediaUrls)URL.revokeObjectURL(url);
  mediaUrls.clear();
}
async function api(action,fields={}){
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(window.MAX_ENDPOINT || ''))throw new Error('O painel ainda não foi conectado à implantação.');
  const response=await fetch(window.MAX_ENDPOINT,{method:'POST',body:JSON.stringify({action:'approval:'+action,key,...fields}),credentials:'omit',signal:AbortSignal.timeout(45000)});
  if(!response.ok)throw new Error('Não foi possível conectar. Tente novamente.');
  const result=await response.json();
  if(!result.ok)throw Object.assign(new Error(result.message || 'Operação indisponível.'),{code:result.code});
  return result;
}
function dateLabel(value){
  return new Intl.DateTimeFormat('pt-BR').format(new Date(value+'T12:00'));
}
async function loadAsset(item,file,button,frame){
  const session=generation;
  button.disabled=true;button.textContent='Carregando…';
  try{
    const {file:data}=await api('file',{item:item.id,file:file.id});
    if(session!==generation || !frame.isConnected)return;
    const bytes=Uint8Array.from(atob(data.base64),char=>char.charCodeAt(0));
    const url=URL.createObjectURL(new Blob([bytes],{type:data.type}));
    mediaUrls.add(url);
    const image=data.type.startsWith('image/'),preview=el(image?'img':'video');
    if(image)preview.alt=data.name;else{preview.controls=true;preview.playsInline=true;}
    preview.src=url;
    const link=el('a','Baixar arquivo','btn');link.href=url;link.download=data.name;
    frame.replaceChildren(preview,link);
  }catch(error){button.disabled=false;button.textContent='Tentar novamente';frame.querySelector('[role=status]').textContent=error.message;}
}
function card(item){
  const tile=el('article',null,'panel editor');
  const heading=el('div',null,'sectionhead');
  heading.append(el('h2',item.title),el('span',item.status,'chip '+(item.status==='Aprovado'?'ok':item.status==='Recusado'?'warn':'')));
  tile.append(heading,el('p',item.format+' · '+dateLabel(item.date)+(item.time?' às '+item.time:''),'muted'));
  for(const file of item.files){
    const frame=el('div',null,'approval-file');
    const status=el('small');status.setAttribute('role','status');
    const open=action(file.type.startsWith('video/')?'Carregar vídeo':'Carregar imagem',()=>loadAsset(item,file,open,frame));
    frame.append(el('small',file.name),open,status);tile.append(frame);
  }
  if(item.caption){
    const caption=el('section',null,'editor');
    const copyStatus=el('small');copyStatus.setAttribute('role','status');
    caption.append(el('h3','Legenda'),el('p',item.caption,'approval-caption'),action('Copiar legenda',async()=>{
      try{await navigator.clipboard.writeText(item.caption);copyStatus.textContent='Legenda copiada.';}
      catch{copyStatus.textContent='Selecione e copie o texto da legenda.';}
    }),copyStatus);tile.append(caption);
  }
  if(item.reason)tile.append(el('p','Motivo da recusa · '+item.reason,'approval-caption'));
  if(item.status==='Pendente'){
    const buttons=el('div',null,'actions');
    buttons.append(action('Aprovar',()=>openDecision(item,'Aprovado'),'btn primary'),action('Recusar · Não gostei',()=>openDecision(item,'Recusado'),'btn danger'));
    tile.append(buttons);
  }
  return tile;
}
async function load(){
  const current=key,token=++generation;
  const result=await api('list');
  if(current!==key || token!==generation)return;
  if(result.role!=='client')throw new Error('Use a chave da sua empresa.');
  clearMedia();
  $('clientName').textContent=result.company.name;
  const items=[...result.items].sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time));
  $('clientItems').replaceChildren(...(items.length?items.map(card):[el('p','Nenhum conteúdo enviado para esta empresa.','empty')]));
  $('approvalLogin').hidden=true;$('approvalWorkspace').hidden=false;$('approvalExit').hidden=false;
}
function openDecision(item,status){
  chosen={item,status};
  const rejected=status==='Recusado';
  $('decisionTitle').textContent=rejected?'Recusar conteúdo':'Confirmar aprovação';
  $('decisionNotice').textContent=rejected
    ?'Este conteúdo foi entregue para revisão conforme o planejamento. Dependendo do prazo, a recusa pode exigir ajustes ou reagendamento e afetar a frequência de postagens da sua conta. Se puder, diga o que precisa mudar.'
    :'Confirma que este conteúdo está pronto para publicação?';
  $('reasonField').hidden=!rejected;$('decisionReason').value='';$('decisionStatus').textContent='';
  $('decisionDialog').showModal();
}
$('decisionCancel').onclick=()=>$('decisionDialog').close();
$('decisionDialog').addEventListener('cancel',event=>{if($('decisionSubmit').disabled)event.preventDefault();});
$('decisionForm').onsubmit=async event=>{
  event.preventDefault();
  if(!chosen||$('decisionSubmit').disabled)return;
  $('decisionSubmit').disabled=$('decisionCancel').disabled=true;
  try{
    await api('decide',{item:chosen.item.id,status:chosen.status,reason:$('decisionReason').value});
    $('decisionDialog').close();
    try{await load();$('clientStatus').textContent='Decisão registrada.';}
    catch{$('clientStatus').textContent='Decisão registrada. Atualize a lista para consultar.';}
  }catch(error){$('decisionStatus').textContent=error.message;}
  finally{$('decisionSubmit').disabled=$('decisionCancel').disabled=false;}
};
$('clientLogin').onsubmit=async event=>{
  event.preventDefault();const button=event.target.querySelector('button');if(button.disabled)return;
  key=$('clientKey').value;button.disabled=true;$('clientError').textContent='Carregando seus conteúdos…';
  try{await load();$('clientKey').value='';$('clientError').textContent='';}
  catch(error){key='';$('clientError').textContent=error.message;}
  finally{button.disabled=false;}
};
$('clientRefresh').onclick=async()=>{
  const button=$('clientRefresh');button.disabled=true;$('clientStatus').textContent='Atualizando…';
  try{await load();$('clientStatus').textContent='';}
  catch(error){$('clientStatus').textContent=error.message;}
  finally{button.disabled=false;}
};
$('approvalExit').onclick=()=>{
  generation++;key='';chosen=null;clearMedia();$('clientItems').replaceChildren();$('clientStatus').textContent='';
  $('approvalWorkspace').hidden=true;$('approvalExit').hidden=true;$('approvalLogin').hidden=false;$('clientKey').focus();
};
