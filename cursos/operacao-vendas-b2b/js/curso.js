const K='euexec_vendas_v1',N=7;
const S=()=>{try{return JSON.parse(sessionStorage.getItem(K))||{}}catch(e){return{}}};
const W=s=>{try{sessionStorage.setItem(K,JSON.stringify(s))}catch(e){}};
const $=q=>document.querySelector(q);
const num=v=>{v=String(v).replace(/[\sR$%]/g,'');if(v.includes(','))v=v.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(v))v=v.replace(/\./g,'');return parseFloat(v)};
function save(n,o){const s=S();s['m'+n]=Object.assign(s['m'+n]||{},o);W(s)}
function modulo(){
 const M=window.MOD,st=(S()['m'+M.n]||{});
 $('#quiz').innerHTML=M.quiz.map((x,i)=>`<div class="q card"><h4>${i+1}. ${x.q}</h4>`+x.o.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"> ${o}</label>`).join('')+`<p class="fb" id="f${i}"></p></div>`).join('')+'<button id="bq">Corrigir quiz</button> <span id="rq" class="mu"></span>';
 $('#bq').onclick=()=>{let ok=0;M.quiz.forEach((x,i)=>{const c=document.querySelector(`input[name=q${i}]:checked`),h=c&&+c.value===x.a;if(h)ok++;$('#f'+i).innerHTML=(h?'<b class="ok">✅ Correto.</b> ':'<b class="er">❌ Revise.</b> ')+x.e});$('#rq').textContent=`Acertos: ${ok} de ${M.quiz.length} (mínimo para concluir: 3).`;save(M.n,{quiz:ok});fim()};
 $('#campos').innerHTML=M.caso.campos.map((c,i)=>`<p><label>${c.l} <input type="text" id="c${i}" placeholder="${c.u||''}"></label> <span id="r${i}"></span></p>`).join('')+'<button id="bc">Conferir cálculos</button>';
 $('#bc').onclick=()=>{let tudo=true,ok=0;M.caso.campos.forEach((c,i)=>{const v=num($('#c'+i).value);if(isNaN(v)){tudo=false;$('#r'+i).innerHTML='<span class="er">preencha</span>';return}const h=Math.abs(v-c.v)<=c.t;if(h)ok++;$('#r'+i).innerHTML=h?'<span class="ok">✅</span>':'<span class="er">❌</span>'});if(!tudo)return;$('#gab').classList.remove('hid');save(M.n,{caso:ok});fim()};
 $('#bf').onclick=()=>{save(M.n,{done:1});fim()};fim();
 function fim(){const s=(S()['m'+M.n]||{});$('#bf').disabled=!(s.quiz>=3&&s.caso!==undefined);$('#st').textContent=s.done?'✅ Módulo concluído.':'Conclua o quiz (3 acertos ou mais) e o estudo de caso para liberar a conclusão.'}
}
function inicio(){
 const s=S();let d=0;
 $('#lista').innerHTML=window.MODS.map((t,i)=>{const m=s['m'+(i+1)]||{};if(m.done)d++;return `<div class="card"><b>Módulo ${i+1}</b> — <a href="modulos/modulo${i+1}.html">${t}</a><br><span class="mu">${m.done?'✅ Concluído':(m.quiz!==undefined?'Em andamento':'Não iniciado')}${m.quiz!==undefined?' · quiz '+m.quiz+'/5':''}</span></div>`}).join('');
 $('#pg').style.width=Math.round(d/N*100)+'%';$('#pt').textContent=d+' de '+N+' módulos concluídos';
 const ok=d===N&&s.auto1&&s.auto2;$('#cert').classList.toggle('hid',!ok);$('#cmsg').classList.toggle('hid',!!ok);
}
