const $=s=>document.querySelector(s),V=$('#view'),T=$('#title'),B=$('#back');
let D,hist=[];const K='guiaTurquia.v1';
let S={status:{},fav:{},notas:{}};try{S=Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){alert('Falha ao salvar: armazenamento indisponível.')}};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ST=['pendente','concluido','nao_realizado'],SL={pendente:'Pendente',concluido:'Concluído',nao_realizado:'Não realizado'};
const st=a=>S.status[a.id]||'pendente';
function prog(list){const m=list.filter(a=>!a.opcional),o=list.filter(a=>a.opcional);
 const p=l=>l.length?Math.round(l.filter(a=>st(a)=='concluido').length/l.length*100):0;return{main:p(m),opt:p(o),hasO:o.length>0,hasM:m.length>0}}
function nav(fn,title){hist.push([fn,title]);go(fn,title)}
function go(fn,title){T.textContent=title||'Turquia em 10 dias';B.hidden=hist.length<2;fn();scrollTo(0,0)}
B.onclick=()=>{hist.pop();const[h,t]=hist[hist.length-1];go(h,t)};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{hist=[];document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x==b));const m={home,fav:()=>lista('Favoritos',D.atracoes.filter(a=>S.fav[a.id])),search,pend,offline}[b.dataset.go];hist.push([m,b.textContent]);go(m,b.textContent);document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x==b))});
function photo(a){const f=(a.fotos||[]).find(x=>x&&x.src);return f?`<img class=thumb loading=lazy src="${esc(f.src)}" alt="${esc(f.alt||a.nome)}">`:''}
function item(a){return `<button class="item ${a.opcional?'opt':''}" data-a="${a.id}">${photo(a)}<span class="item-copy">${S.fav[a.id]?'★ ':''}${esc(a.nome)}<small>${esc(a.cidade)} · ${esc(a.tipo)}${a.pendente?' · a confirmar':''} · ${SL[st(a)]}</small></span></button>`}
function bind(){V.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>nav(()=>ficha(D.atracoes.find(a=>a.id==b.dataset.a)),'Atração'));V.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>nav(()=>dia(+b.dataset.d),'Dia '+b.dataset.d))}
function home(){const p=prog(D.atracoes);const total=D.atracoes.length,done=D.atracoes.filter(a=>st(a)==='concluido').length;V.innerHTML=`<section class=home-intro><div class=eyebrow>ISTAMBUL · CAPADÓCIA · ÉFESO</div><h2>Uma viagem pela história, cultura e paisagens da Turquia.</h2><p>Seu roteiro de 10 dias, organizado para explorar cada lugar com contexto e profundidade.</p></section><div class=stats><div class=stat><strong>${done}/${total}</strong><span>Atrações concluídas</span></div><div class=stat><strong>${p.main}%</strong><span>Roteiro principal</span></div></div><div class=sub>Seu itinerário</div><div class=bar><i style="width:${p.main}%"></i></div><div class=day-grid>`+Object.entries(D.dias).map(([n,d])=>{const l=D.atracoes.filter(a=>a.dia==n);return `<button class="item day-card" data-d=${n}><span class=day-no>DIA ${String(n).padStart(2,'0')}</span><span class=day-name>${esc(d.nome)}</span><small>${l.length?l.length+' atrações no roteiro':'Sem passeio turístico programado'}</small></button>`}).join('')+'</div>';bind()}
function dia(n){const d=D.dias[n],l=D.atracoes.filter(a=>a.dia==n),p=prog(l);
 V.innerHTML=`<h2>Dia ${n} — ${esc(d.nome)}</h2><p>${esc(d.nota)}</p>`+(p.hasM?`<div class=bar><i style="width:${p.main}%"></i></div>`:'')+
 (l.length?`<h3>Incluídos</h3>${l.filter(a=>!a.opcional).map(item).join('')||'<p>Nenhum.</p>'}<h3>Opcionais</h3>${l.filter(a=>a.opcional).map(item).join('')||'<p>Nenhum.</p>'}<p class=warn>A ordem listada não indica a ordem de visita.</p>`:'<p>Nenhuma atração cadastrada para este dia.</p>');bind()}
function lista(t,l){V.innerHTML=`<h2>${t}</h2>`+(l.map(item).join('')||'<p>Nada por aqui ainda.</p>');bind()}
function ficha(a){const f=a.ficha||{},m=a.lat!==null&&a.lon!==null?`https://maps.google.com/?q=${a.lat},${a.lon}`:`https://maps.google.com/?q=${encodeURIComponent(a.nome+' '+a.cidade)}`;
 const section=(title,key)=>f[key]?`<details><summary>${title}</summary><p>${esc(f[key])}</p></details>`:'';
 const refs=(f.refs||[]).map(r=>`<p><a href="${esc(r[1])}" target="_blank" rel="noopener">${esc(r[0])}</a></p>`).join('')||'<p>Referências específicas pendentes.</p>';
 V.innerHTML=`<h2>${esc(a.nome)}</h2><div class=sub>${esc(a.original)} · ${esc(a.cidade)} · Dia ${a.dia}${a.opcional?' · opcional':''}</div>
<div class=seg>${ST.map(s=>`<button data-s=${s} class="${st(a)==s?'on':''}">${SL[s]}</button>`).join('')}</div><button class=btn id=fv>${S.fav[a.id]?'★ Favorito':'☆ Favoritar'}</button>
${a.pendente?`<p class=warn><b>Identificação a confirmar:</b> ${esc(a.pendente)}</p>`:''}
<details open><summary>Apresentação e história</summary><p>${esc(f.historia||'Ficha em elaboração.')}</p></details>
${section('Cronologia','cronologia')}${section('Arquitetura e elementos construtivos','arquitetura')}${section('Contexto cultural, religioso e histórico','contexto')}${section('O que observar durante a visita','observar')}${section('Curiosidades e leitura crítica','curiosidades')}
<details open><summary>Galeria de imagens</summary>${(a.fotos||[]).length?`<div class=gallery>${a.fotos.map(x=>`<figure><img loading=lazy src="${esc(x.src)}" alt="${esc(x.alt||a.nome)}"><figcaption>Foto: ${esc(x.credito||'Crédito não informado')} · ${esc(x.licenca||'Licença não informada')}<br><a href="${esc(x.origem||'#')}" target="_blank" rel="noopener">Fonte original</a> · <a href="${esc(x.licenca_url||'#')}" target="_blank" rel="noopener">Ver licença</a></figcaption></figure>`).join('')}</div>`:'<p>As fotografias desta atração ainda não foram adicionadas.</p>'}<p><a href="${esc(a.busca_imagens_commons||'#')}" target="_blank" rel="noopener">Encontrar fotos no Wikimedia Commons</a></p><p class=warn>Use apenas imagens com licença que permita reutilização e registre autor, licença e origem.</p></details>
<details><summary>Informações práticas</summary><p>${esc(f.pratica||a.pratica||'Confirmar antes da visita.')}</p></details>
<details><summary>Mapa e localização</summary><p>Coordenadas: ${a.lat!==null&&a.lon!==null?esc(a.lat+', '+a.lon):'não verificadas'}</p><a href="${m}" target="_blank" rel="noopener">Abrir busca no Google Maps</a><p><small>Sem coordenada verificada, o Google Maps abre uma busca pelo nome; confira o ponto antes de navegar.</small></p></details>
<details><summary>Referências e fontes</summary>${refs}</details>
<details open><summary>Minhas anotações</summary><textarea id=nt>${esc(S.notas[a.id]||'')}</textarea></details>
${f.verificar?`<p class=warn>${esc(f.verificar)}</p>`:''}`;
 V.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{S.status[a.id]=b.dataset.s;save();ficha(a)});
 $('#fv').onclick=()=>{S.fav[a.id]=!S.fav[a.id];save();ficha(a)};$('#nt').oninput=e=>{S.notas[a.id]=e.target.value;save()}}

function search(){V.innerHTML='<input type=search id=q placeholder="Nome, cidade, dia ou tipo"><div id=r></div>';const r=$('#r');
 $('#q').oninput=e=>{const q=e.target.value.toLowerCase().trim();r.innerHTML=q?D.atracoes.filter(a=>[a.nome,a.original,a.cidade,a.tipo,'dia '+a.dia,Object.values(a.ficha||{}).flat().join(' ')].join(' ').toLowerCase().includes(q)).map(item).join(''):'';bind()}}
function pend(){const l=D.atracoes.filter(a=>a.pendente);V.innerHTML='<h2>Identificações a confirmar</h2><p>Nenhuma correspondência foi inventada.</p>'+l.map(item).join('');bind()}
async function offline(){V.innerHTML=`<h2>Preparar para uso offline</h2><p id=oi>Verificando…</p><button class="btn pri" id=pb>Baixar recursos e imagens</button><h3>Backup</h3><button class=btn id=ex>Exportar JSON</button><br><br><input type=file id=im accept=.json>`;
 const est=navigator.storage?.estimate?await navigator.storage.estimate():null;
 const photoUrls=()=>[...new Set(D.atracoes.flatMap(a=>(a.fotos||[]).map(x=>x.src)))];
 const chk=async()=>{const c=await caches.open('guia-turquia-v4'),ks=await c.keys(),n=photoUrls().length;$('#oi').textContent=`${navigator.onLine?'Online':'Sem conexão'} · ${ks.length} recursos em cache · ${n} fotografias cadastradas`+(est?` · uso estimado ${(est.usage/1e6).toFixed(1)} MB`:'');};chk();
 $('#pb').onclick=async()=>{const fs=['./','index.html','css/app.css','js/app.js','data/roteiro.json','data/fontes.json','data/validacoes_pendentes.json','manifest.json','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];const c=await caches.open('guia-turquia-v4');let falhas=[];for(const f of fs){try{await c.add(f)}catch(e){falhas.push(f)}}const imgs=photoUrls();let ok=0;for(const u of imgs){try{const r=await fetch(u,{mode:'no-cors'});await c.put(u,r);ok++}catch(e){falhas.push(u)}}$('#oi').textContent=`Recursos essenciais salvos. Imagens armazenadas: ${ok}/${imgs.length}.`+(falhas.length?` Falhas: ${falhas.length}; tente novamente enquanto estiver conectado.`:' Agora abra o guia uma vez sem internet para conferir.');};
 $('#ex').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({formato:'guia-turquia-backup',versao:1,dados:S})],{type:'application/json'}));const l=document.createElement('a');l.href=u;l.download='backup-guia-turquia.json';l.click()};
 $('#im').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(j.formato!=='guia-turquia-backup'||j.versao!==1||typeof j.dados!=='object'||!j.dados.status||!j.dados.fav||!j.dados.notas)throw Error('estrutura inválida');S=j.dados;save();alert('Backup restaurado.')}catch(x){alert('Backup inválido: '+x.message+'. Nada foi alterado.')}}}
fetch('data/roteiro.json').then(r=>r.json()).then(j=>{D=j;hist=[[home,'Turquia em 10 dias']];go(home,'Turquia em 10 dias')}).catch(()=>V.innerHTML='<p class=warn>Falha ao carregar dados.</p>');
if('serviceWorker' in navigator)navigator.serviceWorker.register('service-worker.js');
