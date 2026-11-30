/* Interactive service directory; reads public records only. */
(() => {
'use strict';
const host=document.getElementById('services');if(!host)return;
const categories=[
['Pedreiro','pedreir|alvenaria'],['Pintor','pintor|pintura'],['Eletricista','eletricista|eletrica|eletrico'],['Bombeiro Hidráulico','encanador|hidraulic|bombeiro'],
['Metalurgia e Esquadria','metalurg|esquadria|serralheir|soldador|solda'],['Mecânico Carro e Moto','mecanic|automotiv|conserto de moto'],['Técnico TV, PC e Eletro','tecnico.*(tv|televis|comput|informat|eletro)|conserto.*(tv|televis|comput|eletro)|manutencao.*(comput|eletro)|informatica|refrigeracao'],['Motorista de App','motorista|uber|99|transporte de passageiros'],
['Advogados','advog|advocacia|juridic'],['Serviços de Contabilidade','contador|contabil|contabilidade'],['Consultoria Financeira','consultor.*financ|consultoria.*financ|planejamento financeiro'],['Construção de Sites e App','desenvolv.*(site|app|software|web)|programador|programacao|criacao de site|construcao de site|web design'],
['Gráfica, Banner e Brindes','grafica|grafico|banner|brinde|impressao|personaliz'],['Reforço Escolar','professor|reforco escolar|aula particular|pedagog'],['Salão de Cabelo','cabeleireir|salao|barbeir|barbearia|cabelo'],['Doces e Salgados','doce|salgado|bolo|confeit|brigadeiro']
];
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const matches=(row,index)=>new RegExp(categories[index][1]).test(norm([row.profession,row.service_description,row.category,row.title,row.description].filter(Boolean).join(' ')));
const escape=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const legacy=document.createElement('div');legacy.className='sp-legacy';while(host.firstChild)legacy.append(host.firstChild);legacy.hidden=true;host.append(legacy);
const portal=document.createElement('div');portal.className='sp-portal';host.prepend(portal);
const style=document.createElement('style');style.textContent=`.sp-legacy[hidden],.sp-portal[hidden]{display:none!important}.sp-legacy{display:grid;gap:14px}.sp-banner{position:relative;max-width:850px;margin:auto}.sp-banner img{width:100%;height:auto;display:block;border-radius:16px}.sp-hotspot{position:absolute;background:transparent;border:2px solid transparent;border-radius:12px;cursor:pointer;color:transparent}.sp-hotspot:hover,.sp-hotspot:focus-visible{background:#ffd56622;border-color:#ffda73;outline:3px solid #173780}.sp-tools{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0}.sp-note{text-align:center}.sp-results{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))}.sp-results article{background:var(--panel,#fff);border:1px solid var(--line);border-radius:14px;padding:18px;overflow-wrap:anywhere}.sp-results h3{margin:0 0 10px}.sp-results p{line-height:1.5}.sp-results a{display:inline-flex;align-items:center;text-decoration:none}.sp-title:focus{outline:none}.sp-choices{display:flex;flex-wrap:wrap;gap:8px}.sp-choices button{min-height:44px;font-size:1rem}`;document.head.append(style);
let selected=null,requestId=0;
const fields='id,name,phone,church,profession,service_description,offers_services';
async function readRows(table,select,extra=''){
 const all=[];
 for(let offset=0;;offset+=500){const res=await api('/rest/v1/'+table+'?select='+select+extra+'&order=id.asc&limit=500&offset='+offset);if(!res.ok)throw Error('directory');const batch=await res.json();if(!Array.isArray(batch))throw Error('directory');all.push(...batch);if(batch.length<500)return all;}
}
function actions(){return '<div class="sp-tools"><button class="btn" data-sp="home">Voltar às profissões</button><button class="btn" data-sp="all">Todos os produtos e serviços</button><button class="btn primary" data-sp="submit">Enviar meu cadastro</button></div>';}
function showHome(){selected=null;requestId++;legacy.hidden=true;portal.hidden=false;
 portal.innerHTML='<p class="sp-note">Toque na imagem da profissão para consultar os irmãos cadastrados.</p><div class="sp-banner"><img src="assets/servicos-assibrece-banner.svg" width="1529" height="2048" alt="ASSIBRECE — Juntos em Cristo, somos mais que vencedores! Divulgue seu trabalho ou produto e vamos crescer juntos.">'+categories.map(([label],i)=>{const col=i%4,row=Math.floor(i/4),left=[9.8,30.5,51.1,72.1][col],top=[29.1,43.0,58.1,75.2][row],height=[13.3,13.8,16.3,17.0][row];return '<button type="button" class="sp-hotspot" style="left:'+left+'%;top:'+top+'%;width:19%;height:'+height+'%" data-sp-category="'+i+'" aria-label="Ver irmãos: '+escape(label)+'" title="'+escape(label)+'"></button>';}).join('')+'</div><div class="sp-tools"><button class="btn" data-sp="all">Todos os produtos e serviços / Outras profissões</button><button class="btn primary" data-sp="submit">Enviar meu cadastro</button></div><details><summary>Escolher profissão pelo nome</summary><div class="sp-choices">'+categories.map(([label],i)=>'<button class="btn" data-sp-category="'+i+'">'+escape(label)+'</button>').join('')+'</div></details>';
}
function card(x){let phone=String(x.phone||x.whatsapp||'').replace(/\D/g,'');if(phone.length===10||phone.length===11)phone='55'+phone;return '<article><h3>'+escape(x.name||x.owner_name||'Irmão cadastrado')+'</h3><p><b>Profissão / atividade:</b> '+escape(x.profession||x.title||x.category)+'</p><p><b>Igreja:</b> '+escape(x.church||x.church_name||'Não informada')+'</p>'+(x.city?'<p><b>Cidade:</b> '+escape(x.city)+'</p>':'')+'<p>'+escape(x.service_description||x.description)+'</p>'+(phone?'<p><b>Contato:</b> '+escape(x.phone||x.whatsapp)+'</p><a class="btn primary" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+phone+'">Conversar pelo WhatsApp</a>':'<p>Contato não informado. Contate o administrador.</p>')+'</article>';}
async function choose(index){selected=index;const current=++requestId;legacy.hidden=true;portal.hidden=false;portal.innerHTML=actions()+'<h2 class="sp-title" tabindex="-1">'+escape(categories[index][0])+'</h2><div class="sp-status" role="status">Carregando cadastros…</div><div class="sp-results"></div>';portal.querySelector('h2').focus();
 const results=await Promise.allSettled([readRows('assibrece_directory',fields),readRows('brother_services','id,owner_name,title,category,description,church_name,city,whatsapp','&status=eq.approved')]);if(current!==requestId)return;
 const members=results[0].status==='fulfilled'?results[0].value.filter(x=>matches(x,index)):[];
 const listings=results[1].status==='fulfilled'?results[1].value.filter(x=>matches(x,index)):[];
 const rows=[...members,...listings.filter(x=>!members.some(m=>norm(m.name)===norm(x.owner_name)&&String(m.phone||'').replace(/\D/g,'')===String(x.whatsapp||'').replace(/\D/g,'')))];
 const failed=results.some(x=>x.status==='rejected');portal.querySelector('.sp-status').textContent=failed?'Não foi possível consultar todos os cadastros. Tente novamente.':rows.length?rows.length+' cadastro(s) encontrado(s).':'Nenhum irmão cadastrado neste serviço. Contate o administrador.';
 if(failed){const retry=document.createElement('button');retry.className='btn';retry.textContent='Tentar novamente';retry.onclick=()=>choose(index);portal.querySelector('.sp-status').append(retry);}
 portal.querySelector('.sp-results').innerHTML=rows.map(card).join('');
}
portal.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.spCategory!==undefined)return choose(Number(b.dataset.spCategory));if(b.dataset.sp==='home')showHome();if(b.dataset.sp==='all'){requestId++;portal.hidden=true;legacy.hidden=false;serviceLoad().then(serviceRender);}if(b.dataset.sp==='submit')document.getElementById('submitService')?.click();});
const back=document.createElement('button');back.className='btn';back.textContent='Voltar às profissões';back.onclick=showHome;legacy.prepend(back);
document.addEventListener('click',e=>{if(e.target.closest('[data-view="services"],[data-go-view="services"]'))showHome();});
new MutationObserver(()=>{if(!host.hidden)showHome();}).observe(host,{attributes:true,attributeFilter:['hidden']});
showHome();
})();
