/* Administrative navigation and direct record actions. Server permissions still apply. */
(() => {
'use strict';
const destinations=[['directory','Igrejas'],['assibrece','Irmãos / ASSIBRECE'],['services','Produtos e Serviços'],['donations','Doações'],['events','Eventos']];
function sync(){
 const enabled=typeof adminToken!=='undefined'&&!!adminToken;
 document.querySelectorAll('main .view').forEach(view=>{
  let bar=view.querySelector(':scope > .admin-module-tools');
  if(!bar){bar=document.createElement('div');bar.className='admin-module-tools';bar.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:12px;border:1px solid var(--line);border-radius:12px;margin:0 0 14px';bar.innerHTML='<strong>Administrador · Gerenciar cadastros:</strong>'+destinations.map(([id,label])=>'<button type="button" class="btn" data-admin-module="'+id+'">'+label+'</button>').join('');view.prepend(bar);}
  if(bar.hidden===enabled)bar.hidden=!enabled;
 });
 document.querySelectorAll('[data-edit],[data-service-edit],[data-donation-edit]').forEach(edit=>{
  const kind=edit.hasAttribute('data-service-edit')?'service':edit.hasAttribute('data-donation-edit')?'donation':'church';
  // Only the primary church directory uses data-edit; other modules own their handlers.
  if(kind==='church'&&!edit.closest('#cards'))return;
  const id=edit.getAttribute(kind==='church'?'data-edit':'data-'+kind+'-edit');
  let del=edit.parentElement.querySelector('[data-admin-delete="'+kind+'"]');
  if(!del){del=document.createElement('button');del.type='button';del.className='btn danger admin-only';del.textContent='Excluir';del.dataset.adminDelete=kind;del.dataset.recordId=id;edit.after(del);}
  if(del.hidden===enabled)del.hidden=!enabled;
 });
}
const style=document.createElement('style');style.textContent='.admin-module-tools[hidden]{display:none!important}';document.head.append(style);
document.addEventListener('click',async e=>{
 const nav=e.target.closest('[data-admin-module]');
 if(nav){if(!adminToken)return;const target=nav.dataset.adminModule;goView(target);if(target==='services'){await serviceLoad();document.querySelector('.sp-portal [data-sp="all"]')?.click();}return;}
 const del=e.target.closest('[data-admin-delete]');if(!del||!adminToken)return;
 del.disabled=true;
 try{const id=del.dataset.recordId;if(del.dataset.adminDelete==='service')await serviceDeleteById(id);else if(del.dataset.adminDelete==='church'){openEdit(id);document.getElementById('deleteChurch').click();}else{donationOpen(id);document.getElementById('deleteDonation').click();}}finally{del.disabled=false;}
});
let queued=false;const schedule=()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;sync();});};
new MutationObserver(schedule).observe(document.querySelector('main'),{childList:true,subtree:true});
window.addEventListener('admin-state-changed',schedule);sync();
})();
