/* App da TV: canais, guia, jogos, gravações e assistente. Vídeo desenhado em canvas no simulador; na TV entra o player nativo. */
const TV=(()=>{
const REAL=!!window.REAL; /* true na TV; false no simulador */
{const u=document.querySelector('#ui');u.className='ly';for(const id of ['up','gl']){const d=document.createElement('div');d.id=id;d.className='ly';u.after(d)}}
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),MIN=6e4;
const PAL={
 grafite:{n:'Grafite',b:'#1b1c1f',p:'#2c2e33',l:'#4a4d55',t:'#f6f6f4',m:'#b4b7bd',a:'#ffffff'},
 petroleo:{n:'Petróleo',b:'#0b2a33',p:'#154049',l:'#2d5f69',t:'#effafa',m:'#a5c9cd',a:'#86ead9'},
 vinho:{n:'Vinho',b:'#2b0f1b',p:'#451c2d',l:'#6d3349',t:'#fff3ef',m:'#dcb2b6',a:'#ff9a80'},
 gramado:{n:'Gramado',b:'#0d2b20',p:'#194435',l:'#326250',t:'#f4faf2',m:'#afd0be',a:'#f5eeb0'},
 claro:{n:'Claro',b:'#f4f2ee',p:'#e2dfd8',l:'#c2beb4',t:'#191a1c',m:'#56575b',a:'#b3122e'}};
const DES={cinema:{n:'Cinema',pal:'grafite',font:'Archivo',corner:'suave'},grade:{n:'Grade',pal:'petroleo',font:'Barlow Semi Condensed',corner:'reto'},lista:{n:'Lista',pal:'vinho',font:'Red Hat Display',corner:'redondo'}};
const FN={imagem:'Trocar imagem',jogo:'Modo jogo',guia:'Abrir o guia',menu:'Abrir os canais',ia:'Assistente',gravar:'Gravar agora',ultimo:'Canal anterior',lib:'Gravações e alertas',opt:'Opções',versao:'Escolher a versão',pausa:'Pausar'};if(REAL)['imagem','ia','gravar'].forEach(k=>delete FN[k]);FN.lib=REAL?'Alertas':FN.lib;
const DEF={design:'cinema',pal:'grafite',accent:'',font:'Archivo',size:1,corner:'suave',clock:true,dim:'medio',res:'auto',qual:'equil',ups:'tv',upd:'manual',ver:'1.0',org:{fav:[],hid:[],hg:[],ver:{}},anim:true,start:'canal',zap:4,name:'Minha TV',map:{up:'imagem',down:'jogo',left:'ultimo',right:'ia',guide:'guia',play:'pausa'}};
if(REAL)Object.assign(DEF.map,{up:'guia',right:'versao'});
let C=JSON.parse(JSON.stringify(DEF));
const CH=[[101,'Arena Um','esporte'],[102,'Arena Dois','esporte'],[103,'Boleiro TV','esporte'],[110,'Jornal 24','noticia'],[111,'Fronteira Notícias','noticia'],[120,'Cine Noite','filme'],[121,'Cine Clássico','filme'],[130,'Canal Séries','serie'],[131,'Maratona','serie'],[140,'Planeta Vivo','doc'],[141,'História Viva','doc'],[150,'Turminha','kids'],[160,'Palco','musica']].map(([n,name,g])=>({n,name,g,v:['4K','Full HD','HD','SD'].slice(n%3?1:0).map(q=>({q}))}));
const PR={
 esporte:[['Futebol ao vivo',120,'Transmissão completa da rodada, com narração e lances repetidos.'],['Mesa redonda',45,'Os lances da rodada comentados por quem jogou.'],['Clássico ao vivo',120,'Rivalidade antiga, estádio cheio e transmissão sem intervalo comercial.'],['Futebol feminino ao vivo',120,'Partida decisiva do campeonato, com pré-jogo.'],['Gols da rodada',30,'Todos os gols em meia hora.']],
 noticia:[['Jornal da hora',60,'As principais notícias, atualizadas a cada bloco.'],['Entrevista do dia',45,'Uma conversa longa sobre o assunto da semana.'],['Mercado e economia',30,'Câmbio, preços e o que muda no bolso.'],['Tempo e estradas',15,'Previsão para amanhã e situação das rodovias.']],
 filme:[['O último trem do sul',115,'Um maquinista faz a viagem final antes de a linha fechar.'],['Noite de temporal',100,'Cinco desconhecidos presos em um posto de estrada.'],['A travessia',130,'Dois irmãos cruzam a serra a pé para voltar para casa.']],
 serie:[['Plantão central',50,'A equipe da noite recebe um caso que ninguém explica.'],['Rua dos fundos',45,'Uma vizinhança inteira guarda o mesmo segredo.'],['Cidade acesa',55,'Uma investigadora segue pistas que só aparecem à noite.']],
 doc:[['Gigantes do oceano',60,'A rota das baleias, do gelo ao trópico.'],['Impérios de pedra',50,'Como se construía sem máquinas.'],['Rios que voam',55,'A água que viaja pelo céu da floresta.']],
 kids:[['Balão e companhia',25,'Uma turma viaja o mundo pelo ar.'],['Oficina maluca',30,'Invenções que quase dão certo.'],['Hora da história',20,'Um conto novo antes de dormir.']],
 musica:[['Concerto da noite',90,'Orquestra completa, gravada ao vivo.'],['Grandes vozes da ópera',75,'Árias célebres e seus intérpretes.'],['Ensaio aberto',40,'O que acontece antes da cortina subir.']]};
const day0=new Date();day0.setHours(0,0,0,0);
CH.forEach((c,i)=>{c.pg=[];let t=day0.getTime()-(i*17%50)*MIN,k=i;while(t<day0.getTime()+74*60*MIN){const p=PR[c.g][k++%PR[c.g].length];c.pg.push({id:c.n+'-'+c.pg.length,ch:c,t:p[0],d:p[2],s:t,e:t+p[1]*MIN});t+=p[1]*MIN}});
let OFF=0;const now=()=>Date.now()+OFF,at=(c,t)=>c.pg.find(p=>p.s<=t&&p.e>t)||c.ng||c.pg[0],cur=c=>at(c,now()),aft=p=>p.nog?p.ch.pg.find(x=>!x.nog&&x.s>now()):p.ch.pg[p.ch.pg.indexOf(p)+1],next=c=>aft(cur(c));
/* listas M3U: junta as resoluções do mesmo canal e lê filmes e séries em qualquer formato */
const SAMPLE=CH.slice(),EXF=[['O último trem do sul','mkv','Drama'],['Noite de temporal','mp4','Suspense'],['A travessia','avi','Aventura'],['Farol velho','mkv','Drama'],['Sete dias de chuva','mp4','Romance'],['Mapa partido','mov','Aventura'],['O violinista','ts','Música'],['Maré alta','mkv','Ação'],['Linha de fundo','mp4','Esporte'],['Terra vermelha','wmv','Faroeste'],['Hora extra','flv','Comédia'],['A última sessão','mpg','Suspense'],['Vento norte','webm','Ação'],['Quarto 12','mkv','Terror'],['Bairro novo','mp4','Comédia']].map(([t,x,g])=>({t,x,g}));
const EXS=[['Plantão central','mkv','Drama',24],['Rua dos fundos','mp4','Suspense',16],['Cidade acesa','mkv','Policial',10],['Oficina maluca','avi','Infantil',52]].map(([t,x,g,n])=>({t,x,g,n}));
const L={films:EXF,series:EXS,lists:[],ext:{}};
const nrm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),VID=/^(mp4|mkv|avi|mov|wmv|flv|mpe?g|m4v|webm|vob|3gp|m2ts|mts|divx|asf|rmvb?|ogv|ogm|f4v|tp|trp|svi|vro)$/,DIRETO=/^(avi|mkv|asf|wmv|mp4|mov|3gp|vro|mpe?g|ts|tp|trp|flv|vob|svi|m2ts|mts)$/;
const QS=['4K','Full HD','HD','SD'],qOf=n=>/\b(4k|uhd|2160p?)\b/i.test(n)?'4K':/\b(fhd|full ?hd|1080p?)\b/i.test(n)?'Full HD':/\b(hd|720p?)\b/i.test(n)?'HD':/\b(sd|480p?)\b/i.test(n)?'SD':'',base=n=>n.replace(/[\[(]?\b(4k|uhd|2160p?|fhd|full ?hd|1080p?|hd|720p?|sd|480p?|h\.?26[45]|hevc)\b[\])]?/gi,' ').replace(/[²³¹★●•]/g,' ').replace(/^\W*(?:br|pt-br)\s*[:|\-]\s*/i,'').replace(/[\[(]\s*(?:alt|alternativo|backup|leg|dub|opcao|opção)[^\])]*[\])]|\b(?:alt|alternativo|backup)\b/gi,' ').replace(/\s+/g,' ').replace(/[\s|\-]+$/,'').trim();
const gen=t=>/esport|sport|futebol/.test(t)?'esporte':/noticia|news|jornal/.test(t)?'noticia':/filme|cine/.test(t)?'filme':/serie/.test(t)?'serie':/infant|kids|desenho/.test(t)?'kids':/music/.test(t)?'musica':/document|natureza|histor/.test(t)?'doc':['serie','doc','noticia'][t.length%3];
function parse(txt){const o={live:[],films:[],series:[],ext:{}},ser=new Map();let i=null;for(let l of txt.split(/\r?\n/)){l=l.trim();if(!l)continue;if(l.startsWith('#EXTINF')){const q=l.lastIndexOf('",'),c=q>=0?q+1:l.indexOf(',');i={t:l.slice(c+1).trim(),g:(l.match(/group-title="([^"]*)"/i)||[])[1]||'Sem grupo'};continue}if(l[0]==='#'||!i)continue;
 const path=l.split(/[?#]/)[0],x=((path.split('/').pop().match(/\.([a-z0-9]{2,5})$/i)||[])[1]||'').toLowerCase(),se=i.t.match(/^(.*?)[\s\-|.]*\bs(\d{1,2})\s*\.?e(\d{1,3})\b/i),k=/\/series\//i.test(path)||(se&&VID.test(x))?'s':/\/movie\//i.test(path)||VID.test(x)?'f':'l';
 if(k==='l')o.live.push({...i,x,u:l});else{o.ext[x||'sem extensão']=(o.ext[x||'sem extensão']||0)+1;if(k==='f')o.films.push({...i,x,u:l});else{const n=(se&&se[1].trim())||i.t,e=ser.get(n);if(e)e.n++;else ser.set(n,{t:n,g:i.g,x,n:1})}}i=null}
 o.series=[...ser.values()];return o}
const ABERTO=[[/^(tv |rede )?globo(?! ?(news|play|sat|esporte|rural))\b/,'Globo'],[/^sbt(?! ?news)\b/,'SBT'],[/^(tv |rede )?band(eirantes)?(?! ?(news|sports?|kids))\b/,'Band'],[/^(tv |rede )?record( ?tv)?(?! ?news)\b/,'Record'],[/^rede ?tv\b/,'RedeTV!']];
const SEC=[['Canais abertos',ABERTO.map(x=>x[0])],
 ['Principais de notícias',[/globo ?news/,/^cnn/,/band ?news/,/record ?news/,/jovem pan/,/sbt ?news/,/\bnews\b|noticias/]],
 ['Principais de esportes',[/^spor ?tv/,/^espn/]],
 ['Documentários',[/^discovery(?!.*kids)/,/^(the )?history|^h2\b/,/^nat(ional)? ?geo/,/^animal planet/,/^(tlc|id\b|investigation|hgtv|food network|smithsonian|bbc earth|love nature|curta)/]],
 ['Principais de filmes',[/^tnt(?! ?sports?)\b/,/^mega ?pix/,/^space\b/,/^paramount.*(premium|movie|film|cine)/,/^sony/,/telecine/,/^hbo/,/^(cinemax|amc|studio universal|universal|warner|axn|star|fx|film ?& ?arts|syfy|a&e|cinecanal|prime box|golden)/]],
 ['Mais esportes',[/premiere/,/caze/,/^ge ?tv/,/tnt sports?/,/band ?sports?/,/sporty? ?net/,/nosso futebol|xsports|goat|conmebol|fox sports|\bsports?\b|combate/]]];
const FORA=/portugal|usa|eua|latino|espan|argent|paragua|mexic|radio|adult|xxx|24 ?h/;
function lugar(h){const t=nrm(h.name);if(FORA.test(nrm(h.gr))||/\b24 ?h/.test(t))return null;for(let a=0;a<SEC.length;a++){const b=SEC[a][1].findIndex(x=>x.test(t));if(b>=0)return[a,b]}return null}
function rebuild(){const E=L.lists;CH.length=0;L.ext={};if(!E.length){CH.push(...SAMPLE);L.films=EXF;L.series=EXS}else{const m=new Map();for(const e of E){for(const c of e.d.live){let b=base(c.t)||c.t;if(!FORA.test(nrm(c.g))){const ab=ABERTO.find(x=>x[0].test(nrm(b)));if(ab)b=ab[1]}const k=nrm(b);let h=m.get(k);if(!h){h={name:b,gr:c.g,g:gen(nrm(c.g+' '+b)),v:[],src:new Set()};m.set(k,h)}h.v.push({t:c.t,q:qOf(c.t),u:c.u,id:c.id,l:e});h.src.add(e.name)}for(const x in e.d.ext)L.ext[x]=(L.ext[x]||0)+e.d.ext[x]}
 const pr=[],re=[];for(const h of m.values()){const l=lugar(h);if(l){h.gr=SEC[l[0]][0];h.l=l;pr.push(h)}else re.push(h)}pr.sort((a,b)=>a.l[0]-b.l[0]||a.l[1]-b.l[1]||a.name.localeCompare(b.name,'pt',{numeric:true}));
 let n=0;for(const h of [...pr,...re]){n++;h.n=n;h.pg=[{id:n+'-0',ch:h,nog:1,t:h.name,d:'A programação aparece aqui quando o servidor ler o guia da sua lista.',s:day0.getTime(),e:day0.getTime()+99*60*MIN}];h.ng=h.pg[0];if(REAL)h.ng.d='';h.uid=n;CH.push(h)}
 L.films=E.flatMap(e=>e.d.films);L.series=E.flatMap(e=>e.d.series);if(!CH.length)CH.push(...SAMPLE)}
 if(REAL&&!E.length){L.films=[];L.series=[]}
 ALL=CH.slice();S.ch=S.i=0;organiza();S.fs=true;S.ci={film:0,serie:0};
 Object.assign(S,{ch:0,last:Math.min(1,CH.length-1),i:0,gi:0,gm:0,fi:0,fs:true,ci:{film:0,serie:0},fq:'',sched:{},dlg:null})}
const GN={esporte:'Esportes',noticia:'Notícias',filme:'Filmes',serie:'Séries',doc:'Documentários',kids:'Infantil',musica:'Música'},grp=c=>c.gr||GN[c.g];
CH.forEach(c=>c.n0=c.n);let ALL=CH.slice();
function organiza(){const o=C.org,a=CH[S.ch],b=CH[S.i],k=c=>nrm(c.name),pos=new Map(o.fav.map((f,i)=>[f,i])),hid=new Set(o.hid),hg=new Set(o.hg);
 const fav=ALL.filter(c=>pos.has(k(c))).sort((x,y)=>pos.get(k(x))-pos.get(k(y))),rest=ALL.filter(c=>!pos.has(k(c))&&!hid.has(k(c))&&!hg.has(grp(c)));let l=[...fav,...rest];if(!l.length)l=ALL.slice();
 CH.length=0;CH.push(...l);if(REAL||fav.length)CH.forEach((c,i)=>c.n=i+1);const f=c=>Math.max(0,CH.indexOf(c));S.ch=f(a);S.i=S.gi=b&&CH.includes(b)?CH.indexOf(b):S.ch;S.last=Math.min(S.last,CH.length-1)}
const grupos=()=>[...new Set(ALL.map(grp))];
function verDlg(c){const k=nrm(c.name),v=(c.v||[]).filter(x=>x.t);if(v.length<2){toast('Só há uma versão deste canal');return}const e=esco(c);S.dlg={h:esc(c.name),sub:'Escolha a versão',o:[['Automática'+(e?'':', em uso'),()=>{delete C.org.ver[k];cfg();tune(CH.indexOf(c))}],...v.map(x=>[esc(x.t)+(x===e?', em uso':''),()=>{C.org.ver={...C.org.ver,[k]:x.t};cfg();tune(CH.indexOf(c))}])]};S.di=e?v.indexOf(e)+1:0}
function catDlg(f){const g=[...new Set(CH.map(grp))],a=grp(CH[S[f]]);S.dlg={h:'Categorias',sub:`${g.length} categorias`,o:g.map(x=>[esc(x),()=>{S[f]=CH.findIndex(c=>grp(c)===x);S.gt=now();S.dlg=null}])};S.di=Math.max(0,g.indexOf(a))}
function orgDlg(c){const o=C.org,k=nrm(c.name),i=o.fav.indexOf(k),fim=()=>{organiza();cfg();S.dlg=null};S.dlg={h:esc(c.name),sub:`Canal ${c.n}, ${esc(grp(c))}`,txt:'Os favoritos ficam no começo, na ordem em que você escolher.',o:[
 i<0?['Favorito: vira o canal '+(o.fav.length+1),()=>{o.fav.push(k);fim();toast('Favorito',esc(c.name))}]:['Tirar dos favoritos',()=>{o.fav.splice(i,1);fim()}],
 ...(i>0?[['Subir uma posição',()=>{o.fav.splice(i,1);o.fav.splice(i-1,0,k);organiza();cfg();S.i=CH.indexOf(c);orgDlg(c)}]]:[]),
 ...((c.v||[]).filter(x=>x.t).length>1?[['Escolher a versão',()=>verDlg(c)]]:[]),
 ['Esconder este canal',()=>{if(i>=0)o.fav.splice(i,1);o.hid.push(k);fim();toast('Canal escondido',esc(c.name))}],
 ['Esconder tudo de '+esc(grp(c)),()=>{o.hg.push(grp(c));fim();toast('Categoria escondida','Para voltar: Opções, Canais')}],['Fechar',()=>{S.dlg=null}]]};S.di=0}
function addList(name,txt){const d=parse(txt);if(!d.live.length&&!d.films.length&&!d.series.length)return null;L.lists=L.lists.filter(l=>l.name!==name);L.lists.push({name,d});rebuild();toast('Lista adicionada',name);TV.show('home');return info()}
const info=()=>({ls:L.lists,lists:L.lists.map(l=>l.name),live:CH.length,multi:CH.filter(c=>c.v&&c.v.length>1).length,films:L.films.length,series:L.series.length,ext:L.ext});
const esco=c=>c.v&&c.v.find(v=>v.t&&v.t===(C.org.ver||{})[nrm(c.name)]);
const pick=c=>{const e=esco(c);if(e)return e.q;const v=(c.v||[]).map(v=>v.q);if(!v.some(Boolean))return'';if(C.res==='auto')return QS.find(q=>v.includes(q));const i=QS.indexOf(C.res);return QS.slice(i).find(q=>v.includes(q))||QS.slice(0,i).reverse().find(q=>v.includes(q))};
const hm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const pct=p=>Math.max(0,Math.min(100,(now()-p.s)/(p.e-p.s)*100));
const PIC=[['Padrão','none'],['Futebol','saturate(1.3) contrast(1.08) brightness(1.06)'],['Cinema','sepia(.14) saturate(.92) brightness(.92)'],['Videogame','contrast(1.16) saturate(1.1)'],['Noite','brightness(.6) sepia(.18)']];
const S={on:true,boot:false,scr:'live',nav:false,ni:0,ch:0,last:1,i:0,gi:0,gt:now(),ov:null,pic:0,paused:false,route:0,fs:true,ci:{film:0,serie:0},routes:[['Rota A',82],['Rota B',96],['Rota C',61]],test:false,gm:0,fi:0,fq:'',oc:0,ol:0,oi:0,up:'nada',upp:0,mode:'vivo',li:0,di:0,ai:0,vol:18,toast:null,
 log:[['ia','Oi! Diga o que quer ver, ou escolha uma sugestão.']],rec:REAL?[]:[{k:'pronta',t:'Futebol ao vivo',c:'Arena Um',w:'Gravado ontem'},{k:'pronta',t:'Gigantes do oceano',c:'Planeta Vivo',w:'Gravado na segunda-feira'}],sched:{}};
const SUG=['Coloca o futebol','O que está passando agora?','Grava o próximo programa','Imagem de cinema','Me avisa do próximo filme'];
let zt,tt,tmr=[];const later=(f,ms)=>tmr.push(setTimeout(f,ms));
const NAV=()=>[...(C.design==='grade'?[]:[['home','Canais']]),['guide','Guia'],['game','Jogos'],['film','Filmes'],['serie','Séries'],...(REAL?[['lib','Alertas']]:[['lib','Gravações'],['ai','Assistente']]),['opt','Opções']];
const homeScr=()=>C.design==='grade'?'guide':'home';
function toast(a,b,x){S.toast={a,b,x};clearTimeout(tt);tt=setTimeout(()=>{S.toast=null;draw()},x?3200:3800)}
function zap(){S.ov='zap';clearTimeout(zt);if(C.zap)zt=setTimeout(()=>{if(S.ov==='zap'){S.ov=null;draw()}},C.zap*1000)}
function tune(i){i=(i+CH.length)%CH.length;if(i!==S.ch)S.last=S.ch;S.ch=S.i=S.gi=i;S.paused=false;S.scr='live';S.nav=false;S.dlg=null;zap();if(TV.ontune)TV.ontune(CH[i])}
function go(s){clearTimeout(zt);S.ov=null;S.nav=false;S.scr=s;S.i=S.gi=S.ch;S.gt=now();S.li=0;S.gm=0;S.ai=0;S.ol=S.oi=0;S.fi=0;S.fq='';S.eps=null;S.fs=true;if(TV.ongo)TV.ongo(s);const k=NAV().findIndex(n=>n[0]===s);S.ni=Math.max(0,k)}
function sched(p,k){const v=S.sched[p.id];if(v&&v.k===k){delete S.sched[p.id];toast(k==='rec'?'Gravação cancelada':'Alerta cancelado',p.t)}else{S.sched[p.id]={k,p};toast(k==='rec'?(p.s<=now()?'Gravando agora':'Gravação agendada'):'Alerta criado',esc(p.t)+(p.nog?'':', '+hm(p.s)))}}
function pic(n){S.pic=n===undefined?(S.pic+1)%PIC.length:n;toast('Imagem: '+PIC[S.pic][0],'',1)}
function fn(f){({imagem:pic.bind(null,undefined),jogo:()=>go('game'),guia:()=>go('guide'),menu:()=>go(homeScr()),ia:()=>go('ai'),gravar:()=>sched(cur(CH[S.ch]),'rec'),ultimo:()=>tune(S.last),lib:()=>go('lib'),opt:()=>go('opt'),versao:()=>verDlg(CH[S.ch]),pausa:()=>{S.paused=!S.paused;if(TV.onpause)TV.onpause(S.paused);toast(S.paused?'Pausado':'Continuando')}})[f]()}
function play(i){if(REAL){tune(i);return}S.test=true;S.route=-1;draw();later(()=>{S.test=false;S.route=S.routes.reduce((b,r,k,a)=>r[1]>a[b][1]?k:b,0);tune(i);S.pic=1;toast('Jogo na '+S.routes[S.route][0],(S.mode==='vivo'?'Ao vivo, com o menor atraso':'Estável, com mais proteção contra travadas')+'. Imagem: Futebol');draw()},1300)}
function drop(){if(!S.on||S.boot)return;const r=Math.max(0,S.route);S.froze=true;S.routes[r][1]=22;toast('Sinal instável na '+S.routes[r][0],'Procurando outra rota');draw();later(()=>{S.froze=false;S.route=S.routes.reduce((b,x,k,a)=>x[1]>a[b][1]?k:b,0);toast('Trocado para a '+S.routes[S.route][0],'O canal continua de onde estava');draw();later(()=>{S.routes[r][1]=80},9000)},1400)}
function remind(){if(!S.on||S.boot)return;const p=next(CH[0]);if(!p){toast('Sem programação','Os alertas precisam do guia');return draw()}S.dlg={p,h:'Vai começar',o:[['Assistir',()=>tune(0)],['Agora não',()=>{S.dlg=null}]]};S.di=0;draw()}
function power(){tmr.forEach(clearTimeout);tmr=[];S.test=S.froze=false;S.up='nada';S.dlg=S.toast=S.ov=null;if(S.on){S.on=false;draw();return}S.on=true;S.boot=true;S.scr='live';S.nav=false;draw();later(()=>{S.boot=false;if(C.start==='canal')zap();else go(homeScr());draw()},1700)}
function ask(q){if(!S.on||S.boot)return;if(S.scr!=='ai')go('ai');const t=q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');let r,after;
 const bq=t.match(/^(?:procur|busc|ach|abr)\w* (?:o |a )?(?:(filme|serie)s? )?(.+)/);if(bq){const w=bq[2].trim(),inF=L.films.some(f=>nrm(f.t).includes(w)),inS=L.series.some(f=>nrm(f.t).includes(w));if(inF||inS){go(bq[1]==='serie'&&inS||!inF?'serie':'film');S.fq=w;return draw()}}
 const find=w=>CH.findIndex(c=>c.g===w&&(w!=='esporte'||/vivo/.test(cur(c).t))),any=w=>{const i=find(w);return i<0?CH.findIndex(c=>c.g===w):i};
 const G=[['esporte',/fute|jogo|esport|bola/],['noticia',/noticia|jornal/],['filme',/filme|cinema/],['serie',/serie/],['doc',/document|baleia|histori/],['kids',/crianca|infantil|desenho/],['musica',/musica|opera|concerto/]].find(g=>g[1].test(t));
 const byName=CH.findIndex(c=>t.includes(String(c.n))||t.includes(c.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')));
 const pm=PIC.findIndex(p=>t.includes(p[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')));
 if(/imagem|modo (cin|noi|fut|vid|pad)/.test(t)&&pm>=0){pic(pm);r=`Pronto, imagem no modo ${PIC[pm][0]}.`}
 else if(/grava/.test(t)){const c=byName>=0?CH[byName]:G?CH[any(G[0])]:CH[S.ch],p=/proxim/.test(t)&&next(c)||cur(c);S.sched[p.id]={k:'rec',p};r=`Vou gravar ${p.t}${p.nog?'':`, das ${hm(p.s)} às ${hm(p.e)}, no ${c.name}`}.`}
 else if(/avis|lembr|alert/.test(t)){const c=byName>=0?CH[byName]:G?CH[any(G[0])]:CH[S.ch],p=next(c);if(p){S.sched[p.id]={k:'avi',p};r=`Combinado. Aviso quando ${p.t} for começar, às ${hm(p.s)}.`}else r='Este canal ainda não tem programação.'}
 else if(/passando|agora na/.test(t)){r=CH.filter((c,i)=>[0,3,5,7].includes(i)).map(c=>`${c.name}: ${cur(c).t}`).join('. ')+'.'}
 else if(byName>=0||G){const i=byName>=0?byName:any(G[0]);r=`Colocando ${CH[i].name}: ${cur(CH[i]).t}.`;after=()=>{if(S.scr==='ai'){tune(i);draw()}}}
 else r='Nesta demonstração entendo canais, gêneros, gravar, avisar e modos de imagem.';
 S.log.push(['me',q],['ia',r]);S.log=S.log.slice(-4);draw();if(after)later(after,1500)}
function options(p){const c=CH.indexOf(p.ch),v=S.sched[p.id],live=p.s<=now()&&p.e>now(),o=[];
 if(live)o.push(['Assistir agora',()=>tune(c)]);
 if(!REAL&&p.e>now())o.push([v&&v.k==='rec'?'Cancelar gravação':live?'Gravar o que falta':'Gravar',()=>{sched(p,'rec');S.dlg=null}]);
 if(p.s>now())o.push([v&&v.k==='avi'?'Cancelar alerta':'Avisar quando começar',()=>{sched(p,'avi');S.dlg=null}]);
 o.push(['Fechar',()=>{S.dlg=null}]);S.dlg={p,o};S.di=0}
const libs=()=>[...Object.values(S.sched).map(v=>({v,k:v.k==='rec'?(v.p.s<=now()?'Gravando':'Vai gravar'):'Alerta',t:esc(v.p.t),c:esc(v.p.ch.name),w:v.p.nog?'Ao vivo':hm(v.p.s)+' às '+hm(v.p.e)})),...S.rec];
function libOpen(x){const o=x.v?[[x.v.k==='rec'?'Cancelar gravação':'Cancelar alerta',()=>{delete S.sched[x.v.p.id];S.dlg=null;S.li=0}]]:[['Assistir',()=>{S.dlg=null;toast('Abrindo a gravação',x.t)}],['Apagar',()=>{S.rec=S.rec.filter(r=>r!==x);S.dlg=null;S.li=0}]];o.push(['Fechar',()=>{S.dlg=null}]);S.dlg={h:x.t,sub:`${x.c}, ${x.w}`,o};S.di=0}
/* jogos de verdade: canais de futebol e partidas achadas pelo nome no guia */
const CJ=/spor ?tv|espn|premiere|caze|\bcase ?tv|tnt sports?|band ?sports|\bge ?tv\b|nosso futebol|goat|paramount|dazn|\bglobo\b|conmebol|fox sports|xsports|sportynet/,NJ=/\bvt\b|reprise|compacto|melhores momentos|os gols|gols d|pos[- ]?jogo|pre[- ]?jogo|resenha|debate|bate[- ]?bola|mesa|central|redacao|troca de passes|sportscenter|linha de passe|noticias|jornal|documentario/,VS=/[a-z0-9.)]\s+(x|vs\.?|versus)\s+[a-z0-9(]/;
const BR=/brasileir|copa do brasil|carioca|paulist|mineiro|gaucho|libertadores|sul-?americana|copa do nordeste|supercopa|flamengo|vasco|fluminense|botafogo|palmeiras|corinthians|sao paulo|santos|gremio|internacional|cruzeiro|atletico|bahia|vitoria|fortaleza|ceara|sport recife|bragantino|athletico|coritiba|goias|juventude|mirassol|remo|chapecoense/;
const canalJogo=c=>CJ.test(nrm(c.name)),ehJogo=p=>{const t=nrm(p.t);return !p.nog&&!NJ.test(t)&&(VS.test(t)||/(futebol|brasileirao|libertadores|sul-?americana|copa do brasil|campeonato).*(ao vivo|rodada|final|jogo)/.test(t)||/^futebol( ao vivo)?$/.test(t))};
function jogos(){const o=[],n=now();CH.forEach((c,i)=>{if(!canalJogo(c))return;for(const p of c.pg)if(ehJogo(p)&&p.e>n&&p.s<n+6*60*MIN)o.push({i,p,v:p.s<=n,b:BR.test(nrm(p.t+' '+p.d))?0:1})});return o.sort((a,b)=>b.v-a.v||(a.v?a.b-b.b||a.i-b.i:a.p.s-b.p.s||a.b-b.b))}
function gameR(){const g=jogos(),n=g.length;S.gm=Math.max(0,Math.min(S.gm,n-1));const g0=Math.max(0,Math.min(n-9,S.gm-4));return `<div class="sR"></div><div class="sT"></div><div class="side in" style="width:900px"><h2>Jogos</h2>${g.slice(g0,g0+9).map((x,j)=>{const i=g0+j,c=CH[x.i];return `<div class="li ${!S.nav&&i===S.gm?'f':x.v?'':'mu'}" data-c="m${i}"><strong>${c.n}</strong><div><div class="cut">${esc(x.p.t)}</div><div class="pr cut mu">${esc(c.name)}</div></div><em>${x.v?'<span class="pill">Agora</span>':hm(x.p.s)}</em></div>`}).join('')}${S.gb?`<h3>Procurando partidas nos canais de futebol, faltam ${S.gb}</h3>`:n?'':'<h3>Nenhuma partida no guia agora nem nas próximas 6 horas.</h3>'}</div>${nav()}`}
const games=()=>CH.map((c,i)=>i).filter(i=>CH[i].g==='esporte').slice(0,60);
function key(k){
 if(k==='power')return power();if(TV.onkey&&TV.onkey(k))return;if(!S.on||S.boot||S.test)return;
 if(k==='vol+'||k==='vol-'){S.vol=Math.max(0,Math.min(100,S.vol+(k==='vol+'?1:-1)));toast('Volume '+S.vol);return draw()}
 if(S.dlg){const n=S.dlg.o.length;if(k==='up')S.di=(S.di+n-1)%n;if(k==='down')S.di=(S.di+1)%n;if(k==='ok')S.dlg.o[S.di][1]();if(k==='back')S.dlg=null;return draw()}
 if((k==='ch+'||k==='ch-')&&(S.scr==='film'||S.scr==='serie')){catGo(k==='ch+'?1:-1);return draw()}
 if(k==='play'&&S.scr==='home'){orgDlg(CH[S.i]);return draw()}
 if((k==='ch+'||k==='ch-')&&(S.scr==='home'||S.scr==='guide')){const d=k==='ch+'?1:-1,f=S.scr==='home'?'i':'gi';let i=S[f];while(CH[i]&&grp(CH[i])===grp(CH[S[f]]))i+=d;if(CH[i]){if(d<0)while(CH[i-1]&&grp(CH[i-1])===grp(CH[i]))i--;S[f]=i;S.gt=now()}return draw()}
 if(k==='play'&&S.scr==='guide'){catDlg('gi');return draw()}
 if(k==='ch+'||k==='ch-'){tune(S.ch+(k==='ch+'?1:-1));return draw()}
 if(k==='voice'&&!REAL){go('ai');return draw()}
 if(k==='home'){S.scr==='live'?go(homeScr()):(S.scr='live',S.nav=false);return draw()}
 if(k==='guide'||k==='play'){if(k==='guide'&&S.scr==='guide')S.scr='live';else fn(C.map[k]);return draw()}
 if(S.scr==='live'){if(k==='ok')go(homeScr());else if(k==='back'){S.ov=S.ov?null:(zap(),'zap')}else if(C.map[k])fn(C.map[k]);return draw()}
 if(S.scr==='opt'&&!S.nav&&k!=='up'&&k!=='down'){if(S.up==='instalando')return;if(optKey(k))return draw()}
 if(k==='back'&&S.eps&&S.scr==='serie'){S.eps=null;S.fi=S.efi||0;return draw()}
 if(k==='back'&&(S.scr==='film'||S.scr==='serie')&&lado()&&!S.fs&&!S.nav){S.fs=true;return draw()}
 if(k==='back'){S.scr='live';S.nav=false;return draw()}
 if(S.nav){const N=NAV();if(k==='left')S.ni=(S.ni+N.length-1)%N.length;if(k==='right')S.ni=(S.ni+1)%N.length;if(k==='down')S.nav=false;if(k==='ok')go(N[S.ni][0]);return draw()}
 const up=()=>{S.nav=true;S.ni=Math.max(0,NAV().findIndex(n=>n[0]===S.scr))},mv=(f,n)=>{if(k==='up')S[f]?S[f]--:up();if(k==='down')S[f]=Math.min(n-1,S[f]+1)};
 if(S.scr==='home'){if(C.design==='cinema'){if(k==='left')S.i=Math.max(0,S.i-1);if(k==='right')S.i=Math.min(CH.length-1,S.i+1);if(k==='up')up();if(k==='down')catDlg('i')}else{mv('i',CH.length);if(k==='right')options(cur(CH[S.i]));if(k==='left')catDlg('i')}if(k==='ok')S.i===S.ch&&REAL&&CH[S.i].v.length>1?verDlg(CH[S.i]):tune(S.i)}
 else if(S.scr==='film'||S.scr==='serie'){const a=lib2(),n=a.length;if(S.fs&&lado()){if(k==='up')S.ci[S.scr]?catGo(-1):up();if(k==='down')catGo(1);if((k==='right'||k==='ok')&&n)S.fs=false}else{if(k==='left')S.fi%6?S.fi--:lado()&&(S.fs=true);if(k==='right')S.fi=Math.min(n-1,S.fi+1);if(k==='up')S.fi>=6?S.fi-=6:up();if(k==='down')S.fi=Math.min(Math.max(0,n-1),S.fi+6);if(k==='ok'&&a[S.fi])filmOpen(a[S.fi])}}
 else if(S.scr==='guide'){const p=at(CH[S.gi],S.gt);if(k==='left'&&p.s>now())S.gt=Math.max(now(),p.nog?0:p.s-1);if(k==='right'&&aft(p))S.gt=aft(p).s+1;mv('gi',CH.length);if(k==='ok')options(p)}
 else if(S.scr==='game'&&REAL){const g=jogos();mv('gm',Math.max(1,g.length));const x=g[S.gm];if(k==='ok'&&x)x.v?tune(x.i):options(x.p)}
 else if(S.scr==='game'){const g=games(),n=g.length;if(S.gm<n)mv('gm',REAL?n:n+1);else if(k==='up')S.gm=n-1;if(S.gm>=n){if(k==='right')S.gm=n+1;if(k==='left')S.gm=n}if(k==='ok'){if(S.gm<n)play(g[S.gm]);else S.mode=S.gm===n?'vivo':'estavel'}}
 else if(S.scr==='lib'){const l=libs();mv('li',Math.max(1,l.length));if(k==='ok'&&l[S.li])libOpen(l[S.li])}
 else if(S.scr==='opt'){if(S.up==='instalando')return;if(S.ol){const n=items().length;if(k==='up')S.oi=(S.oi+n-1)%n;if(k==='down')S.oi=(S.oi+1)%n}else{mv('oc',CAT.length);S.oi=0}}
 else if(S.scr==='ai'){mv('ai',SUG.length);if(k==='ok')return ask(SUG[S.ai])}
 draw()}
/* opções: aparência, botões, início e atualização */
const CAT=['Aparência','Botões do controle','Ao ligar','Atualização','Vídeo','Listas','Canais'],ACC=[['','Do tema'],['#ffffff','Branco'],['#e9c987','Champanhe'],['#ff9a80','Coral'],['#86ead9','Menta'],['#8fc1ff','Azul'],['#f0a6c8','Rosa']];
const BT={up:'Cima',down:'Baixo',left:'Esquerda',right:'Direita',guide:'Guia',play:'Pausa'},SN=[[true,'Sim'],[false,'Não']],NOVA='1.1';
function setDesign(d){const x=DES[d];Object.assign(C,{design:d,pal:x.pal,font:x.font,corner:x.corner,accent:''})}
const it=(n,o,g,s,hx)=>({n,o,g,s,hx});
const items=()=>S.oc===0?[it('Design',Object.keys(DES).map(k=>[k,DES[k].n]),()=>C.design,setDesign),it('Cores',Object.keys(PAL).map(k=>[k,PAL[k].n]),()=>C.pal,v=>{C.pal=v;C.accent=''},()=>PAL[C.pal].p),it('Destaque',ACC,()=>C.accent,v=>C.accent=v,()=>C.accent||PAL[C.pal].a),it('Vídeo atrás do guia',[['claro','Mais visível'],['medio','Equilibrado'],['escuro','Mais discreto']],()=>C.dim,v=>C.dim=v),it('Letra',['Archivo','Barlow Semi Condensed','Red Hat Display'].map(f=>[f,f]),()=>C.font,v=>C.font=v),it('Tamanho do texto',[[1,'Normal'],[1.12,'Grande']],()=>C.size,v=>C.size=v),it('Cantos',[['reto','Retos'],['suave','Suaves'],['redondo','Redondos']],()=>C.corner,v=>C.corner=v),it('Animações',SN,()=>C.anim,v=>C.anim=v),it('Mostrar relógio',SN,()=>C.clock,v=>C.clock=v)]
 :S.oc===1?[...Object.keys(BT).map(b=>it(BT[b],Object.entries(FN),()=>C.map[b],v=>C.map[b]=v)),{n:'Voltar ao padrão',go:()=>{C.map={...DEF.map};toast('Botões no padrão')}}]
 :S.oc===2?[it('Abrir em',[['canal','Último canal'],['menu','Tela de canais']],()=>C.start,v=>C.start=v),it('Faixa do canal some em',[[2,'2 segundos'],[4,'4 segundos'],[8,'8 segundos']],()=>C.zap,v=>C.zap=v)]
 :S.oc===4?[it('Resolução',[['auto','A melhor disponível'],...QS.map(q=>[q,q])],()=>C.res,v=>C.res=v),it('Prioridade',[['estavel','Não travar'],['equil','Equilibrada'],['max','Imagem máxima']],()=>C.qual,v=>C.qual=v),...(REAL?[it('Acerto do horário do guia',[-3,-2,-1,0,1,2,3].map(h=>[h,h?`${h>0?'+':'-'}${Math.abs(h)} h`:'Normal']),()=>C.gh||0,v=>{C.gh=v;TV.onhora()})]:[it('Melhorar a imagem',[['nao','Desligado'],['tv','Pela TV'],['pc','Pelo computador']],()=>C.ups,v=>C.ups=v)])]
 :S.oc===6?[...(C.org.hid.length?[{n:`Mostrar os ${C.org.hid.length} canais escondidos`,go:()=>{C.org.hid=[];organiza();cfg()}}]:[]),...(C.org.fav.length?[{n:'Apagar os favoritos',go:()=>{C.org.fav=[];if(!REAL)ALL.forEach((c,i)=>c.n=c.n0||c.n);organiza();cfg()}}]:[]),...grupos().map(g=>it(esc(g),[[true,'Mostrar'],[false,'Esconder']],()=>!C.org.hg.includes(g),v=>{C.org.hg=C.org.hg.filter(x=>x!==g);if(!v)C.org.hg.push(g);organiza()}))]
 :S.oc===5?[{n:'Adicionar lista',go:()=>{if(TV.onadd)TV.onadd()}},...L.lists.map(l=>({n:'Remover '+esc(l.name),go:()=>{if(TV.ondel)TV.ondel(l);L.lists=L.lists.filter(x=>x!==l);rebuild();S.oi=0;toast('Lista removida');if(TV.onlist)TV.onlist()}}))]
 :[S.up==='tem'?{n:'Instalar a versão '+(S.nv||NOVA),go:install}:{n:S.up==='busca'?'Procurando...':'Procurar atualização',go:check},it('Instalar novidades',[['manual','Quando eu mandar'],['auto',REAL?'Sozinho, na próxima abertura':'Sozinho, ao desligar']],()=>C.upd,v=>C.upd=v),...(REAL?(TV.up&&TV.up.old()?[{n:'Voltar para a versão anterior',go:()=>TV.up.back()}]:[]):C.ver===NOVA?[{n:'Voltar para a versão 1.0',go:()=>{C.ver='1.0';S.up='nada';toast('Versão 1.0 de volta');cfg()}}]:[])];
function check(){if(S.up==='busca')return;S.up='busca';if(REAL){TV.up.check();return}later(()=>{S.up=C.ver===NOVA?'ok':'tem';draw()},1300)}
function install(){S.up='instalando';S.upp=REAL?60:0;if(REAL){draw();TV.up.install();return}const st=()=>{S.upp+=10;if(S.upp<=100){draw();later(st,170)}else{C.ver=NOVA;S.up='nada';S.boot=true;cfg();later(()=>{S.boot=false;go('opt');S.oc=3;toast('Versão '+NOVA+' instalada','Suas escolhas foram mantidas');draw()},1700)}};st()}
const cfg=()=>{if(TV.oncfg)TV.oncfg(C)};
function optKey(k){if(!S.ol){if(k==='ok'||k==='right'){S.ol=1;S.oi=0;return 1}return 0}
 if(k==='back'){S.ol=0;return 1}const x=items()[S.oi];if(x.go){if(k==='ok')x.go();if(k==='left')S.ol=0;return 1}
 const i=x.o.findIndex(o=>o[0]===x.g()),n=x.o.length;x.s(x.o[(Math.max(0,i)+(k==='left'?n-1:1))%n][0]);cfg();return 1}
/* desenho das telas */
const mark=p=>{const v=S.sched[p.id];return v?` <span class="pill">${v.k==='rec'?'Gravar':'Alerta'}</span>`:''};
const bar=p=>`<div class="bar"><i style="width:${pct(p)}%"></i></div>`;
const nav=()=>`<div class="nav"><b>${esc(C.name)}</b>${NAV().map((n,i)=>`<span data-c="nav${i}" class="${S.nav&&S.ni===i?'f':n[0]===S.scr?'on':''}">${n[1]}</span>`).join('')}${C.clock?`<time>${hm(now())}</time>`:''}</div>`;
const falta=p=>{const m=(p.s-now())/MIN;return m<1?'Começa em instantes':m<60?`Começa em ${Math.ceil(m)} min, às ${hm(p.s)}`:`Começa às ${hm(p.s)}`};
const falta2=p=>{const m=Math.ceil((p.e-now())/MIN);return m>=60?`Faltam ${Math.floor(m/60)} h${m%60?' '+m%60+' min':''}`:m>1?`Faltam ${m} min`:'Terminando'};
const tag=c=>{const q=pick(c);return q?` <small>${q}</small>`:''};
const hero=(p,st,nx)=>!p?'':`<div class="hero ${nx?'dim':now()-p.s<1800?'lit':''}" style="${st}"><div class="mu cut">${nx?'A seguir':`${p.ch.n} ${esc(p.ch.name)}${tag(p.ch)}${S.scr==='home'||S.scr==='guide'?' <small>'+esc(grp(p.ch))+'</small>':''}${mark(p)}`}</div><h1 class="cut">${esc(p.t)}</h1><div class="meta">${p.nog?'<span>Ao vivo</span>':nx||p.s>now()?`<span>${falta(p)}</span>`:`<span>${hm(p.s)} às ${hm(p.e)}</span>${bar(p)}<span class="mu">${falta2(p)}</span>`}</div><p class="mu">${p.d}</p></div>`;

function guide(){const T0=Math.floor((Math.max(now(),S.gt-60*MIN)-20*MIN)/(30*MIN))*30*MIN,nx=340+(now()-T0)/(150*MIN)*1420,W=1420,span=150*MIN,x=t=>340+(t-T0)/span*W,top=Math.max(0,Math.min(CH.length-6,S.gi-2)),f=at(CH[S.gi],S.gt);let h=`<div class="sG"></div>${nav()}${hero(f,'top:290px;width:840px')}${hero(aft(f),'top:290px;left:1000px;width:840px',1)}<div class="gh">${[0,1,2,3,4].map(i=>{const a=x(T0+i*30*MIN);return Math.abs(a-nx)<110?'':`<span style="left:${a}px">${hm(T0+i*30*MIN)}</span>`}).join('')}</div>`;
 for(let r=0;r<6;r++){const c=CH[top+r];h+=`<div class="gr" style="top:${584+r*70}px"><div class="gc"><b>${c.n}</b>${esc(c.name)}</div>${c.pg.filter(p=>p.e>T0&&p.s<T0+span).map(p=>{const a=Math.max(340,x(p.s)),b=Math.min(1760,x(p.e)-4);return b-a<12?'':`<div data-c="g${p.id}" class="${!S.nav&&p===f?'f':p.s<=now()&&p.e>now()?'on':''}" style="left:${a}px;width:${b-a}px;${b-a<70?'padding:0;':''}">${p.s<=now()&&p.e>now()&&!p.nog?`<i class="foi" style="width:${Math.max(0,nx-a)}px"></i>`:''}${b-a<70?'':esc(p.t)+mark(p)}</div>`}).join('')}</div>`}
 return h+(nx>=340&&nx<1760?`<div class="agora" style="left:${80+nx}px">${hm(now())}</div>`:'')}
function home(){const p=cur(CH[S.i]),n=aft(p),M=CH.length;if(C.design==='cinema'){const off=Math.max(0,Math.min(M-5.8,S.i-2))*302,lo=Math.max(0,S.i-9);return `<div class="sT"></div><div class="sB"></div>${nav()}${hero(p,'bottom:158px;width:840px')}${hero(n,'bottom:158px;left:1000px;width:840px',1)}<div class="row" style="transform:translateX(${-off}px)"><i style="width:${lo*302}px;flex:none"></i>${CH.slice(lo,S.i+10).map((c,j)=>{const i=lo+j;return `<div class="tile ${!S.nav&&i===S.i?'f':''}" data-c="h${i}"><div><b>${c.n}</b><span class="mu">${esc(c.name)}</span></div>${cur(c).nog?'':bar(cur(c))}</div>`}).join('')}</div>`}
 const off=Math.max(0,Math.min(M-11,S.i-5))*80,lo=Math.max(0,S.i-14);return `<div class="sL"></div><div class="sT"></div><div class="sB" style="height:760px"></div>${nav()}<div class="vlist"><div class="vin" style="transform:translateY(${-off}px)"><i style="display:block;height:${lo*80}px"></i>${CH.slice(lo,S.i+15).map((c,j)=>{const i=lo+j,q=cur(c);return `<div class="li ${!S.nav&&i===S.i?'f':''}" data-c="h${i}"><strong>${c.n}</strong><div><div class="cut">${esc(c.name)}</div><div class="pr cut mu">${q.nog?esc(c.gr):q.t}</div></div><em class="mu">${q.nog?pick(c)||'':'até '+hm(q.e)}</em></div>`}).join('')}</div></div>${hero(p,`left:900px;bottom:${n?290:64}px;width:940px;--fx:0px;--fy:226px`)}${hero(n,'left:900px;bottom:64px;width:940px',1)}`}
const catsOf=s=>REAL?(L.cats||{})[s]||[]:['Todos',...new Set((s==='film'?L.films:L.series).map(f=>f.g))];
const lib2=()=>{if(S.eps&&S.scr==='serie')return S.eps;let a=S.scr==='film'?L.films:L.series;if(S.fq)return a.filter(f=>nrm(f.t).includes(S.fq));if(!REAL&&S.ci[S.scr]){const g=catsOf(S.scr)[S.ci[S.scr]];a=a.filter(f=>f.g===g)}return a};
function catGo(d){const s=S.scr,n=catsOf(s).length;if(!n||S.eps||S.fq)return;S.ci[s]=Math.max(0,Math.min(n-1,S.ci[s]+d));S.fi=0;if(TV.oncat)TV.oncat(s)}
const lado=()=>!S.eps&&!S.fq;
const TOM=['#5b3a46','#2f4d5c','#54502f','#3d4a6b','#6a4630','#2f5747','#584069','#6b3535'];
function film(){const a=lib2(),f=a[S.fi],c=catsOf(S.scr),ci=S.ci[S.scr],c0=Math.max(0,Math.min(c.length-12,ci-5)),q=S.fq?`Busca: ${esc(S.fq)}`:S.eps?'Episódios':esc(c[ci]||'');
 return `<div class="sA"></div>${nav()}<div class="cats">${lado()?c.slice(c0,c0+12).map((n,j)=>{const i=c0+j;return `<div class="li ${i===ci?(S.fs&&!S.nav?'f':'on'):'mu'}" data-c="c${i}"><div class="cut">${esc(n)}</div></div>`}).join(''):f&&f.cp?`<img class="big" src="${esc(f.cp)}">`:''}</div>${f?`<div class="hero" style="left:520px;top:128px;width:1120px"><div class="mu cut">${q}</div><h1 class="cut" style="font-size:1.6em">${esc(f.t)}</h1><div class="meta"><span class="mu">${[f.n?f.n+' episódios':'',+f.r?'Nota '+f.r:'',(f.x||'').toUpperCase()].filter(Boolean).join(', ')}</span></div></div><div class="fcnt mu">${(S.fi+1).toLocaleString('pt-BR')} de ${a.length.toLocaleString('pt-BR')}</div>`:`<div class="hero" style="left:520px;top:160px"><h1>${S.wait||'Nada encontrado'}</h1></div>`}`}
/* as capas ficam em uma camada própria e só mudam de lugar, para não piscar */
const GD=new Map(),capa=u=>u.replace(/(image\.tmdb\.org\/t\/p\/)[^/]+/,'$1w342');
function grade(){const vis=S.on&&!S.boot&&(S.scr==='film'||S.scr==='serie'),a=vis?lib2():[],r0=Math.max(0,Math.floor(S.fi/6)-1),w=a.slice(r0*6,r0*6+18),keep=new Set(w),G=$('#gl');for(const [x,e] of GD)if(!keep.has(x)){e.remove();GD.delete(x)}
 w.forEach((x,j)=>{const i=r0*6+j;let e=GD.get(x);if(!e){e=document.createElement('div');e.style.backgroundColor=TOM[(x.t.length*3+x.t.charCodeAt(0))%8];const b=document.createElement('b');b.textContent=x.t;e.append(b);if(x.c){const m=new Image();m.onload=()=>e.classList.add('ok');m.onerror=()=>m.remove();m.src=capa(x.c);e.append(m)}GD.set(x,e);G.append(e)}
  e.dataset.c='v'+i;e.className='cap'+(!S.nav&&!(S.fs&&lado())&&i===S.fi?' cf':'')+(e.classList.contains('ok')?' ok':'');e.style.left=520+j%6*222+'px';e.style.top=300+(j/6|0)*322+'px'})}
function filmOpen(f){if(TV.onfilm&&TV.onfilm(f))return;S.dlg={h:esc(f.t),txt0:1,sub:`${f.n?f.n+' episódios':esc(f.g)}, formato ${(f.x||'não informado').toUpperCase()}`,txt:DIRETO.test(f.x)?REAL?'':'A TV deve abrir este formato direto. Se o áudio não for compatível, o servidor converte só o som.':REAL?'A TV pode não abrir este formato.':'A TV pode não abrir este formato. O servidor converte enquanto você assiste.',o:[['Assistir',()=>{S.dlg=null;if(TV.onplay)TV.onplay(f);else toast('Abrindo',esc(f.t))}],['Fechar',()=>{S.dlg=null}]]};S.di=0}
function game(){const g=games(),n=g.length,g0=Math.max(0,Math.min(n-3,S.gm-1)),md=(k,a,b,i)=>`<div class="li ${!S.nav&&S.gm===i?'f':''}" data-c="m${i}" ><b>${a}${S.mode===k?' <span class="pill">Em uso</span>':''}</b><div class="mu" style="margin-top:6px;font-size:.86em">${b}</div></div>`;
 return `<div class="sR"></div><div class="sT"></div>${`<div class="side in"><h2>Esportes agora</h2>${g.slice(g0,g0+3).map((c,j)=>{const i=g0+j,q=cur(CH[c]);return `<div class="li ${!S.nav&&S.gm===i?'f':''}" data-c="m${i}"><strong>${CH[c].n}</strong><div><div class="cut">${esc(q.t)}</div><div class="pr cut mu">${q.nog?esc(CH[c].gr):CH[c].name+', até '+hm(q.e)}</div></div></div>`}).join('')}${REAL?'':`<h3>Como assistir</h3><div class="two">${md('vivo','Ao vivo','Menos atraso',n)}${md('estavel','Estável','Menos travadas',n+1)}</div><h3>${S.test?'Testando as rotas':'Qualidade das rotas'}</h3>${S.routes.map((r,i)=>`<div class="rt"><b>${r[0]}</b><div class="bar"><i style="width:${S.test?8:r[1]}%"></i></div><em class="mu">${S.test?'testando':i===Math.max(0,S.route)?'em uso':r[1]>70?'boa':'fraca'}</em></div>`).join('')}`}</div>`}${nav()}`}
function lib(){const l=libs();return `<div class="sA"></div>${nav()}<div class="lib"><h2>Gravações e alertas</h2><div class="vin">${l.length?l.map((x,i)=>`<div class="li ${!S.nav&&i===S.li?'f':''}" data-c="l${i}"><div><div class="nm cut">${x.t}</div><div class="pr mu cut">${x.c}</div></div><em>${x.w}</em>${x.k==='pronta'?'':`<em><span class="pill">${x.k}</span></em>`}</div>`).join(''):'<p class="mu">Nada por aqui. No guia, escolha um programa e aperte OK para gravar ou criar um alerta.</p>'}</div></div>`}
const ai=()=>`<div class="sR"></div><div class="sT"></div><div class="side in"><h2>Assistente</h2>${S.log.map(m=>`<div class="say ${m[0]==='me'?'me':''}">${esc(m[1])}</div>`).join('')}<h3>Experimente</h3>${SUG.slice(0,S.log.length>2?3:5).map((s,i)=>`<div class="li ${!S.nav&&i===S.ai?'f':''}" data-c="a${i}" >${s}</div>`).join('')}</div>${nav()}`;
const REM={guide:[70,20,60,28],up:[82,72,36,26],left:[42,112,26,36],right:[132,112,26,36],down:[82,162,36,26],play:[70,214,60,28]};
const remote=b=>`<svg class="rem" viewBox="0 0 200 420"><rect x="18" y="2" width="164" height="416" rx="60" fill="var(--w1)"/><circle cx="100" cy="130" r="66" fill="var(--w1)"/><circle cx="100" cy="130" r="24" fill="var(--w2)"/>${Object.entries(REM).map(([k,[x,y,w,h]])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="13" fill="${k===b?'var(--a)':'var(--w2)'}"/>`).join('')}<rect x="42" y="272" width="40" height="96" rx="20" fill="var(--w2)"/><rect x="118" y="272" width="40" height="96" rx="20" fill="var(--w2)"/></svg>`;
function opt(){const L=items(),i0=Math.max(0,Math.min(L.length-11,S.oi-5)),val=(x,on)=>{const o=x.o.find(o=>o[0]===x.g())||x.o[0];return `<em class="${on?'':'mu'}">${on?'<u>‹</u>':''}${x.hx?`<i class="dot" style="background:${x.hx()}"></i>`:''}${o[1]}${on?'<u>›</u>':''}</em>`};
 let foot='';if(S.oc===3){const u=S.up;foot=`<div class="oh"><b>Versão ${C.ver}</b><div class="mu">${u==='busca'?'Procurando uma versão nova.':u==='ok'?'Você já está na versão mais nova.':u==='erro'?'Não consegui falar com o endereço de atualização. Ele pode ainda não estar pronto.':u==='instalando'?'Instalando. Não desligue a TV.':u==='tem'?'A versão '+(S.nv||NOVA)+' está pronta. O que muda'+(REAL?':':', como exemplo:'):'Suas escolhas, gravações e alertas ficam guardados ao atualizar.'}</div>${u==='tem'?'<ul class="mu">'+(S.nn||['Troca de canal mais rápida','Guia com busca por nome']).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':u==='instalando'?`<div class="bar"><i style="width:${S.upp}%"></i></div>`:''}</div>`}
 else if(S.oc===4)foot=REAL?'<div class="oh mu">A resolução vale na próxima troca de canal. Se o guia mostrar programas adiantados ou atrasados, use o acerto do horário.</div>':`<div class="oh mu">${{nao:'O vídeo aparece como chega.',tv:'A própria TV amplia para 4K. Não pesa e não atrasa.',pc:'O computador recria os detalhes antes de mandar para a TV. Precisa ficar ligado e aumenta o atraso.'}[C.ups]}</div>`;
 else if(S.oc===5){const n=info();foot=`<div class="oh"><b>${n.lists.length?n.live.toLocaleString('pt-BR')+' canais':(REAL?'Nenhuma lista ainda':'Usando os exemplos')}</b><div class="mu">${n.lists.length?(REAL?'':n.films.toLocaleString('pt-BR')+' filmes e '+n.series.toLocaleString('pt-BR')+' séries. ')+n.multi.toLocaleString('pt-BR')+' canais com mais de uma opção de sinal.'+(REAL&&n.lists.length?n.ls.map(l=>`<br><br><b>${esc(l.name)}</b><br>Telas ao mesmo tempo: ${l.a.max||'não informado'}<br>Canais com replay no fornecedor: ${l.rep||0}`).join(''):''):'Quando duas listas têm o mesmo canal, uma vira reserva da outra.'}</div></div>`}
 else if(S.oc===6)foot=L.length>11?'':'<div class="oh mu">Na tela de canais, aperte Pausa em um canal para colocar nos favoritos ou esconder.</div>';
 else if(S.oc===1)foot='<div class="oh mu">Vale enquanto você assiste a um canal. Nos menus, as setas continuam navegando.</div>';
 return `<div class="sA" style="background:var(--b8)"></div><div class="sL" style="width:1920px"></div>${nav()}<div class="oc">${CAT.map((c,i)=>`<div class="li ${i===S.oc?(!S.nav&&!S.ol?'f':'on'):'mu'}" data-c="o${i}">${c}</div>`).join('')}</div><div class="oi">${L.slice(i0,i0+11).map((x,j)=>{const i=i0+j,on=S.ol&&!S.nav&&i===S.oi;return `<div class="li ${on?'f':''}" data-c="i${i}">${x.n}${x.go?'':val(x,on)}</div>`}).join('')}${foot}</div>${S.oc===1?remote(S.ol?Object.keys(BT)[S.oi]:''):''}`}
function live(){if(S.ov!=='zap')return '';const c=CH[S.ch],p=cur(c),n=next(c);return `<div class="sB" style="height:360px"></div><div class="zap in"><strong>${c.n}</strong><div class="z1 ${now()-p.s<1800?'lit':''}"><div class="mu cut">${esc(c.name)}${tag(c)}</div><div class="tt cut">${esc(p.t)}${mark(p)}</div>${p.nog?'':bar(p)+`<div class="mu" style="margin-top:10px">${hm(p.s)} às ${hm(p.e)}. ${falta2(p)}</div>`}</div>${n?`<div class="z1 dim"><div class="mu cut">A seguir</div><div class="tt cut">${esc(n.t)}</div><div>${falta(n)}</div></div>`:''}</div>`}
const seg=t=>{t=Math.max(0,Math.floor(t/1000));const h=Math.floor(t/3600),m=Math.floor(t/60)%60,x=t%60,z=n=>String(n).padStart(2,'0');return h?h+':'+z(m)+':'+z(x):m+':'+z(x)};
function vod(){const v=S.vod;return !v||!v.show?'':`<div class="sB" style="height:360px"></div><div class="zap"><div class="z1"><div class="mu">${v.msg||(S.paused?'Pausado':'Assistindo')}</div><div class="tt cut">${esc(v.t)}</div><div class="bar" style="height:6px"><i style="width:${v.dur?v.cur/v.dur*100:0}%"></i></div><div class="mu" style="margin-top:10px">${seg(v.cur)}${v.dur?' de '+seg(v.dur):''}</div></div></div>`}
let was='';
function draw(){if(!REAL)$('#vid').style.filter=PIC[S.pic][1];
 let u='',h='';if(!S.on)h='<div class="off"></div>';else if(S.boot)h=`<div class="boot"><b>${esc(C.name)}</b><div class="bar"><i></i></div></div>`;
 else{h=({live,home,guide,game:REAL?gameR:game,lib,ai,opt,film,serie:film,vod})[S.scr]();if(S.toast)u+=`<div class="toast ${S.scr==='game'||S.scr==='ai'?'tl':S.scr==='lib'||S.scr==='opt'?'tb':''} in">${S.toast.a}${S.toast.b?`<small>${S.toast.b}</small>`:''}${S.toast.x?`<div class="modes">${PIC.map((p,i)=>`<span class="${i===S.pic?'f':''}">${p[0]}</span>`).join('')}</div>`:''}</div>`;
 if(S.dlg){const d=S.dlg,p=d.p;u+=`<div class="veil"></div><div class="dlg in"><h2>${d.h||esc(p.t)}</h2><div class="mu">${d.sub||(d.h?p.t+', ':'')+esc(p.ch.name)+(p.nog?', ao vivo':', '+hm(p.s)+' às '+hm(p.e))}</div>${p&&!d.h?`<p>${p.d}</p>`:`<p>${d.txt||''}</p>`}${(()=>{const a=Math.max(0,Math.min(d.o.length-7,S.di-3));return d.o.slice(a,a+7).map((o,j)=>`<div class="li ${a+j===S.di?'f':''}" data-c="d${a+j}"><div class="cut">${o[0]}</div></div>`).join('')+(d.o.length>7?`<div class="mu" style="margin:12px 24px 0">${S.di+1} de ${d.o.length}</div>`:'')})()}</div>`}}
 const sig=[S.scr,S.ov,!!S.dlg,S.toast&&S.toast.a].join();const sig0=sig===was;if(sig===was)h=h.replace(/ in"/g,'"');was=sig;$('#ui').innerHTML=h;$('#up').innerHTML=u.replace(/^(.*)$/s,sig0?m=>m.replace(/ in"/g,'"'):'$1');grade();if(TV.onchange)TV.onchange(S)}
function click(id){if(!id||!S.on)return;const k=id[0],i=+id.slice(1);if(id.startsWith('nav')){go(NAV()[+id.slice(3)][0]);return draw()}
 if(k==='d'){S.di=i;return key('ok')}if(S.dlg||S.up==='instalando')return;S.nav=false;if(k==='o'){S.oc=i;S.ol=1;S.oi=0;return draw()}if(k==='c'){S.fs=true;catGo(i-S.ci[S.scr]);return draw()}if(k==='i'){S.ol=1;S.oi=i;return key('ok')}
 if(k==='g'){const p=CH.flatMap(c=>c.pg).find(p=>p.id===id.slice(1));S.gi=CH.indexOf(p.ch);S.gt=Math.max(now(),p.s+1);options(p);return draw()}
 const f={h:'i',m:'gm',l:'li',a:'ai',v:'fi'}[k];if(k==='v')S.fs=false;S[f]=i;key('ok')}
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
function style(c){C=c;const p=PAL[c.pal],a=c.accent||p.a,s=$('#tv').style,L=lum(a);for(const k of 'bpltm')s.setProperty('--'+k,p[k]);const q=[1,3,5].map(i=>parseInt(p.b.substr(i,2),16)).join(),w=[1,3,5].map(i=>parseInt(p.t.substr(i,2),16)).join();[['0',0],['4',.42],['7',.72],['8',.84],['9',.95]].forEach(([n,v])=>s.setProperty('--b'+n,`rgba(${q},${v})`));s.setProperty('--gd',`rgba(${q},${{claro:.72,medio:.84,escuro:.95}[c.dim]||.84})`);s.setProperty('--w1',`rgba(${w},.09)`);s.setProperty('--w2',`rgba(${w},.2)`);s.setProperty('--a',a);s.setProperty('--oa',(1.05/(L+.05))>(L+.05)/.055?'#ffffff':'#141416');s.setProperty('--r',{reto:'2px',suave:'10px',redondo:'34px'}[c.corner]);s.setProperty('--k',c.size);s.setProperty('--f',`"${c.font}"`);$('#tv').classList.toggle('anim',c.anim);if(S.scr==='home')S.scr=homeScr();draw()}
/* cenas */
const cv=$('#vid')||document.createElement('canvas'),g=cv.getContext('2d'),W=960,H=540,R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},O=(x,y,r,c,ry)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry||r,0,0,7);g.fill()},P=(c,...a)=>{g.fillStyle=c;g.beginPath();a.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill()},Gr=(a,b,y0=0,y1=H)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
const SC={
 esporte(t){const v=Math.sin(t*.25)*90;R(0,0,W,H,Gr('#0d131d','#1a2432',0,130));for(let y=0;y<11;y++)for(let x=0;x<98;x++){const z=(x*7+y*13+(x*y)%5)%7;if(z)O(((x*11-v*.3+(y%2)*5)%1078+1078)%1078-40,10+y*10.5,3.4,['','#3b4350','#6a5a50','#54343a','#7b7670','#2d3c55','#46525f'][z])}R(0,122,W,24,'#12181f');for(let i=0;i<6;i++)R(((i*230-v)%1380+1380)%1380-200,129,120,9,['#5d7fa8','#b9c2c9'][i%2]);
  for(let i=-3;i<13;i++)P(i%2?'#2c6b38':'#317540',[i*90-v*.6+80,148],[(i+1)*90-v*.6+80,148],[(i+1)*150-v-200,H],[i*150-v-200,H]);
  g.strokeStyle='rgba(235,245,235,.75)';g.lineWidth=2;g.beginPath();g.moveTo(480-v*.6,148);g.lineTo(480-v,H);g.stroke();g.beginPath();g.ellipse(480-v*.8,320,130,56,0,0,7);g.stroke();
  const pl=[];for(let i=0;i<16;i++)pl.push([90+(i*227%800)+Math.sin(t*.7+i*2)*46-v,190+(i*97%310)+Math.cos(t*.5+i)*20,i%2,i]);pl.sort((a,b)=>a[1]-b[1]);
  const k=Math.floor(t/1.6)%16,k2=(k+5)%16,u=(t/1.6)%1,A=pl.find(p=>p[3]===k),B=pl.find(p=>p[3]===k2);
  pl.forEach(([x,y,m,i])=>{const s=.36+y/900,st=Math.sin(t*8+i)*7*s;O(x+8*s,y+2,15*s,'rgba(10,50,20,.4)',5*s);P(m?'#1d2433':'#fff',[x-7*s,y-26*s],[x+7*s,y-26*s],[x+6*s+st*.3,y-14*s],[x-6*s-st*.3,y-14*s]);g.strokeStyle='#b98a68';g.lineWidth=4*s;g.beginPath();g.moveTo(x-4*s,y-16*s);g.lineTo(x-4*s-st,y);g.moveTo(x+4*s,y-16*s);g.lineTo(x+4*s+st,y);g.stroke();P(m?'#a8322e':'#e9e4d4',[x-9*s,y-46*s],[x+9*s,y-46*s],[x+7*s,y-24*s],[x-7*s,y-24*s]);O(x,y-53*s,6.5*s,['#7b5138','#d2a17c','#4b3022'][i%3])});
  O(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-Math.sin(u*3.14)*34,3.6,'#fff');const vg=g.createRadialGradient(480,300,200,480,300,640);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,8,6,.6)');R(0,0,W,H,vg)},
 noticia(t){R(0,0,W,H,Gr('#143d66','#0d2744'));for(let i=0;i<9;i++)R(i*120-(t*8)%120,0,56,H,'rgba(255,255,255,.04)');R(90,70,360,220,'#dfe9f0');g.strokeStyle='#2c6ea6';g.lineWidth=7;g.beginPath();for(let i=0;i<10;i++)g.lineTo(110+i*36,220-i*9+Math.sin(i*1.7+t*.6)*24);g.stroke();O(650,190,48,'#c99270',58);P('#2a1c17',[600,190],[604,140],[650,118],[698,142],[702,196],[688,160],[618,158]);P('#22293a',[530,400],[560,280],[628,250],[672,250],[744,280],[772,400]);P('#fff',[628,250],[672,250],[650,320]);P('#a92b35',[644,262],[656,262],[660,330],[650,342],[640,330]);O(650,216+Math.abs(Math.sin(t*6))*2,11,'#8e4a40',3+Math.abs(Math.sin(t*6))*4);P('#e9eef2',[380,392],[930,392],[960,H],[340,H]);R(380,392,550,12,'#b3262f')},
 filme(t){R(0,0,W,H,Gr('#38335e','#f0936a',0,360));O(690,250,54,'#ffe3b0');[['#6b4a72',.2,250,70],['#4b3459',.5,300,60],['#2f2442',1,360,50]].forEach(([c,s,y,a])=>{g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=20)g.lineTo(x,y+Math.sin((x+t*24*s)*.008+s*9)*a+Math.sin((x+t*24*s)*.021)*a*.25);g.lineTo(W,H);g.fill()});R(0,440,W,100,'#1a1428');R(0,436,W,6,'#5b4668');const x=(t*60)%1700-600;for(let i=0;i<5;i++){R(x+i*112,384,106,50,i===4?'#8d2f38':'#2b2134');for(let j=0;j<4;j++)R(x+i*112+10+j*24,394,16,16,'#ffd992');O(x+i*112+22,436,9,'#0c0912');O(x+i*112+84,436,9,'#0c0912')}},
 serie(t){R(0,0,W,H,Gr('#1a2450','#8a4a7a'));for(let l=0;l<3;l++)for(let i=0;i<12;i++){const w=70+l*22,x=((i*(w+14)-t*(6+l*9))%(12*(w+14))+12*(w+14))%(12*(w+14))-w,h=170+(i*67+l*41)%190-l*30;R(x,H-h,w,h,['#3b3568','#28264f','#151531'][l]);for(let a=0;a<4+l;a++)for(let b=0;b<h/26-1;b++)if((i*3+a*5+b*7+l)%4<1+l%2)R(x+8+a*14,H-h+12+b*26,7,12,'#ffd27a')}O(760,100,34,'#f6ecd8')},
 doc(t){R(0,0,W,H,Gr('#1f86a8','#06273f'));for(let i=0;i<6;i++)P('rgba(200,245,255,.08)',[i*180+Math.sin(t*.3+i)*30,0],[i*180+70+Math.sin(t*.3+i)*30,0],[i*180-60,H],[i*180-220,H]);const x=480+Math.sin(t*.12)*160,y=270+Math.sin(t*.5)*18,q=Math.sin(t*1.1)*26;g.fillStyle='#123c56';g.beginPath();g.moveTo(x-250,y+10);g.bezierCurveTo(x-210,y-100,x+60,y-96,x+260,y-6+q*.4);g.lineTo(x+340,y-44+q);g.lineTo(x+318,y+q*.8);g.lineTo(x+346,y+40+q);g.lineTo(x+250,y+22+q*.4);g.bezierCurveTo(x+60,y+76,x-190,y+84,x-250,y+10);g.fill();g.fillStyle='#b9d8e0';g.beginPath();g.moveTo(x-246,y+16);g.bezierCurveTo(x-180,y+82,x-20,y+76,x+90,y+50);g.bezierCurveTo(x-40,y+48,x-170,y+40,x-246,y+16);g.fill();P('#0d3048',[x-70,y+40],[x-10,y+36],[x-20,y+130+q]);O(x-180,y-4,5,'#eaf6f8');for(let i=0;i<30;i++)O((i*83+t*10)%W,(i*137-t*18%H+H*3)%H,1+i%3,'rgba(230,250,255,.5)')},
 kids(t){R(0,0,W,H,Gr('#7fd0f2','#e5f6e9'));for(let i=0;i<4;i++){const x=(i*290+t*12)%1160-100;O(x,90+i%2*60,50,'#fff',26);O(x+42,80+i%2*60,36,'#fff',26)}O(200,620,420,'#8fcf6a',220);O(760,650,480,'#64b558',250);const x=500+Math.sin(t*.4)*130,y=200+Math.sin(t*.8)*16;for(let i=0;i<5;i++)O(x,y,100-i*0,['#f05d4e','#ffd04d','#f05d4e','#ffd04d','#f05d4e'][i],100),g.save(),g.restore();O(x,y,100,'#f05d4e');O(x,y,66,'#ffd04d',100);O(x,y,28,'#f05d4e',100);g.strokeStyle='#8a5a34';g.lineWidth=3;g.beginPath();g.moveTo(x-50,y+86);g.lineTo(x-24,y+142);g.moveTo(x+50,y+86);g.lineTo(x+24,y+142);g.stroke();R(x-28,y+140,56,36,'#b9793f');O(x-10,y+134,11,'#7b4d33');O(x+13,y+132,11,'#f0c49c')},
 musica(t){R(0,0,W,H,'#3a0d18');for(let i=0;i<16;i++)R(i*64,0,30,400,'#5a1523');[[230,.5],[480,.8],[730,.6]].forEach(([x,s])=>P('rgba(255,226,170,.16)',[x-14,0],[x+14,0],[480+Math.sin(t*s)*90+130,430],[480+Math.sin(t*s)*90-130,430]));P('#7a4a2b',[0,400],[W,400],[W,H],[0,H]);O(480,440,190,'#d99a58',34);P('#efe3e0',[440,440],[462,280],[498,280],[522,440]);const a=Math.sin(t*1.2)*24;g.strokeStyle='#efc3a2';g.lineWidth=12;g.beginPath();g.moveTo(464,294);g.lineTo(410,310-a);g.moveTo(496,294);g.lineTo(552,300+a);g.stroke();O(480,256,20,'#efc3a2',24);O(480,244,23,'#2a1310',18);O(480,266,5,'#7b2b2b',3+Math.abs(Math.sin(t*2))*4);for(let i=0;i<12;i++)O(i*88,H+10,36,'#1b070c',44)}};
let vt=20,lt=0;function frame(ts){if(ts-lt>40){const d=Math.min(.1,(ts-lt)/1000);lt=ts;if(S.on&&!S.boot&&!document.hidden){if(!S.paused&&!S.froze)vt+=d;SC[CH[S.ch].g==='esporte'&&cur(CH[S.ch]).t==='Mesa redonda'?'noticia':CH[S.ch].g](vt+S.ch*9)}}requestAnimationFrame(frame)}
setInterval(()=>{if(S.on&&!S.boot)draw()},20000);
let pv='';setInterval(()=>{const k=cur(CH[S.ch]).id,c=S.ch+':';if(pv.startsWith(c)&&pv!==c+k&&S.on&&!S.boot){if(S.scr==='live')zap();draw()}pv=c+k},500);
function skip(){if(!S.on||S.boot)return;const p=cur(CH[S.ch]);if(p.nog){toast('Sem programação','Este canal ainda não tem guia');return draw()}if(p.e>day0.getTime()+60*60*MIN)OFF=0;OFF+=cur(CH[S.ch]).e-now()-3500;S.dlg=null;if(S.scr!=='home'){S.scr='live';S.ov='zap';clearTimeout(zt)}else S.i=S.ch;draw()}
return{S,esco,canalJogo,organiza,catGo,C:()=>C,CH,L,rebuild,go,tune,toast,cur,next,at,zap,later,esc,hm,addList,info,skip,clearLists(){L.lists=[];rebuild();draw()},setDesign,PAL,DES,FN,DEF,key,click,ask,drop,remind,style,draw,start(){requestAnimationFrame(frame)},show(s){S.dlg=null;S.on=true;S.boot=false;s==='live'?(S.scr='live',zap()):go(s==='home'?homeScr():s);draw()}}
})();

/* Parte da TV: conta IPTV (Xtream), programação, player nativo, controle remoto e atualização. */
{const S=TV.S,L=TV.L,CH=TV.CH,$=s=>document.querySelector(s);
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
let C=JSON.parse(JSON.stringify(TV.DEF));{const o=ls('cfg')||null;if(o){o.org={fav:[],hid:[],hg:[],ver:{},...o.org};if(!o.v11&&o.map&&o.map.right==='menu')o.map.right='versao';o.v11=1};if(o&&TV.DES[o.design]&&TV.PAL[o.pal]){C={...C,...o,map:{...C.map,...o.map}};for(const k in C.map)if(!TV.FN[C.map[k]])C.map[k]=TV.DEF.map[k]}}
C.ver=BASE.v;TV.oncfg=()=>{ls('cfg',C);TV.style(C)};
const css=document.createElement('style');css.textContent='.app{background:transparent!important}#lg{position:absolute;left:0;top:0;width:1920px;height:1080px;background:var(--b);z-index:5;padding:150px 0 0 560px;font-size:calc(28px*var(--k))}#lg h1{font-size:1.9em;font-weight:650;margin-bottom:10px}#lg p{width:800px;line-height:1.4;margin-bottom:26px}#lg label{display:block;margin:0 0 8px}#lg input{display:block;width:800px;height:74px;margin-bottom:22px;padding:0 24px;font:inherit;color:var(--t);background:var(--w1);border:3px solid transparent;border-radius:var(--r);outline:0}#lg .on{border-color:var(--a)}#lg .b{display:inline-block;padding:16px 34px;margin-right:12px;border-radius:var(--r);background:var(--w1)}#lg .b.on{background:var(--a);color:var(--oa)}#lg i{display:block;font-style:normal;margin-top:24px;min-height:1.4em}';document.head.appendChild(css);

/* ---- conta Xtream ---- */
let ACC=ls('contas')||(window.CONTA0?[window.CONTA0]:[]);
const get=(u,t=30000)=>new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open('GET',u);x.timeout=t;x.onload=()=>{if(x.status!==200)return no(Error(x.status));try{ok(JSON.parse(x.responseText))}catch(e){no(Error('formato'))}};x.onerror=()=>no(Error('rede'));x.ontimeout=()=>no(Error('demora'));x.send()});
const E=encodeURIComponent,api=(a,q='')=>get(`${a.h}/player_api.php?username=${E(a.u)}&password=${E(a.p)}${q}`,60000);
const url=(a,k,id,x)=>`${a.h}/${k}/${E(a.u)}/${E(a.p)}/${id}${x?'.'+x:''}`;
async function carregar(a){const i=await api(a);if(!i.user_info||String(i.user_info.auth)==='0')throw Error('login');
 const [cat,st]=[await api(a,'&action=get_live_categories'),await api(a,'&action=get_live_streams')];
 if(!Array.isArray(st))throw Error('formato');const G={};(Array.isArray(cat)?cat:[]).forEach(c=>G[c.category_id]=c.category_name);
 a.max=+i.user_info.max_connections||0;
 return{name:a.n,a,rep:st.filter(s=>+s.tv_archive===1).length,d:{films:[],series:[],ext:{},live:st.map(s=>({t:String(s.name||'Canal'),g:G[s.category_id]||'Sem grupo',id:s.stream_id,u:url(a,'live',s.stream_id,'ts')}))}}}
async function abrirTudo(){const ruim=[];L.lists=[];for(const a of ACC){try{L.lists.push(await carregar(a))}catch(e){ruim.push([a.n,e.message])}}TV.rebuild();return ruim}
const erro=m=>m==='login'?'Usuário ou senha não conferem.':m==='formato'?'O servidor respondeu de um jeito que não reconheço.':/^\d+$/.test(m)?'O servidor recusou o pedido (código '+m+').':'Não consegui falar com o servidor. Confira o endereço e a internet.';

/* ---- tela de entrada ---- */
let lg=null;
function login(msg=''){if(lg)lg.remove();lg=document.createElement('div');lg.id='lg';lg.innerHTML='<h1>Sua lista</h1><p class="mu">Use os dados do seu fornecedor. Eles ficam guardados só nesta TV. Aperte OK em um campo para digitar.</p><label for="l0">Endereço do servidor</label><input id="l0" class="c"><label for="l1">Usuário</label><input id="l1" class="c"><label for="l2">Senha</label><input id="l2" class="c" type="password"><span class="b c">Entrar</span><span class="b c">Cancelar</span><i></i>';$('#tv').appendChild(lg);lg.k=0;lg.querySelector('i').textContent=msg;foco()}
const foco=()=>lg.querySelectorAll('.c').forEach((e,i)=>e.classList.toggle('on',i===lg.k));
async function entrar(){let [h,u,p]=[0,1,2].map(i=>$('#l'+i).value.trim());const m=h.match(/^(.*?)\/(?:get|player_api|xmltv)\.php\?(.*)$/i);if(m){h=m[1];const q=new URLSearchParams(m[2]);u=u||q.get('username')||'';p=p||q.get('password')||''}
 h=h.replace(/\/+$/,'');if(h&&!/^https?:\/\//i.test(h))h='http://'+h;const i=lg.querySelector('i');if(!h||!u||!p){i.textContent='Preencha os três campos.';return}
 i.textContent='Entrando...';lg.busy=1;const a={h,u,p,n:h.replace(/^https?:\/\//i,'').replace(/[:/].*/,'')};
 try{const l=await carregar(a);ACC=ACC.filter(x=>!(x.h===h&&x.u===u));ACC.push(a);ls('contas',ACC);L.lists=L.lists.filter(x=>!(x.a.h===h&&x.a.u===u));L.lists.push(l);limpa();TV.rebuild();lg.remove();lg=null;TV.toast('Lista pronta',CH.length.toLocaleString('pt-BR')+' canais');TV.tune(0);TV.show('home')}catch(e){lg.busy=0;i.textContent=erro(e.message)}}
function lgKey(k){if(lg.busy)return;const t=document.activeElement;if(t&&t.tagName==='INPUT'){if(k==='ok'||k==='up'||k==='down'||k==='back')t.blur();if(k==='back')return}
 if(k==='down')lg.k=Math.min(4,lg.k+1);if(k==='up')lg.k=Math.max(0,lg.k>=3?2:lg.k-1);if(k==='left'&&lg.k===4)lg.k=3;if(k==='right'&&lg.k===3)lg.k=4;
 if(k==='ok'){if(lg.k<3)$('#l'+lg.k).focus();else if(lg.k===3)entrar();else sair()}if(k==='back')sair();if(lg)foco()}
function sair(){if(!L.lists.length&&!ACC.length){lg.querySelector('i').textContent='Preciso de uma lista para mostrar os canais.';return}lg.remove();lg=null;TV.draw()}
TV.onadd=()=>login();TV.ondel=l=>{limpa();ACC=ACC.filter(a=>a!==l.a);ls('contas',ACC);setTimeout(()=>{if(L.lists.length)TV.tune(0);else{parar();login()}},0)};

/* ---- programação ---- */
const b64=t=>{try{return decodeURIComponent(escape(atob(t))).trim()}catch(e){return String(t||'')}};
const fila=[];let ocup=0;
function precisa(c){if(!c||!c.v||!c.v[0].l||(c.eg&&Date.now()-c.eg<9e5))return;c.eg=Date.now();fila.unshift(c);if(fila.length>12)fila.pop().eg=0;roda()}
async function guia(c){try{const v=c.v[0],r=await api(v.l.a,`&action=get_short_epg&stream_id=${v.id}&limit=8`),a=(r.epg_listings||[]).map((e,i)=>({id:c.uid+'-'+e.start_timestamp,ch:c,t:b64(e.title)||c.name,d:TV.esc(b64(e.description)),s:e.start_timestamp*1000+(C.gh||0)*36e5,e:e.stop_timestamp*1000+(C.gh||0)*36e5})).filter(p=>p.e>p.s&&p.e>Date.now()-36e5).sort((x,y)=>x.s-y.s);if(a.length){c.pg=a;agenda()}}catch(e){c.eg=Date.now()-84e4}}
async function roda(){if(ocup>=2||!fila.length)return;ocup++;await guia(fila.shift());ocup--;roda()}
let bj=0;async function buscaJogos(){if(bj)return;const l=CH.filter(c=>TV.canalJogo(c)&&!(c.eg&&Date.now()-c.eg<9e5));if(!l.length)return;bj=1;S.gb=l.length;TV.draw();const um=async()=>{while(l.length){if(S.scr!=='game'){l.length=0;break}const c=l.shift();c.eg=Date.now();await guia(c);S.gb=l.length;agenda()}};await Promise.all([um(),um(),um()]);S.gb=0;bj=0;TV.draw()}
let th;TV.onhora=()=>{clearTimeout(th);th=setTimeout(()=>{CH.forEach(c=>{c.eg=0;if(c.ng)c.pg=[c.ng]});TV.draw()},600)};
let ag;const agenda=()=>{clearTimeout(ag);ag=setTimeout(()=>{if(!lg)TV.draw()},120)};
let nt;TV.onchange=()=>{clearTimeout(nt);nt=setTimeout(()=>{if(!L.lists.length)return;const n=S.scr==='guide'?CH.slice(Math.max(0,Math.min(CH.length-6,S.gi-2)),Math.max(0,Math.min(CH.length-6,S.gi-2))+6):S.scr==='home'?[CH[S.i]]:[];n.reverse().forEach(precisa);precisa(CH[S.ch])},250)};
setInterval(()=>{for(const id in S.sched){const v=S.sched[id],d=v.p.s-Date.now();if(d<6e4){delete S.sched[id];if(d>-3e5&&!S.dlg&&!lg&&S.scr!=='vod'){const i=CH.indexOf(v.p.ch);S.dlg={p:v.p,h:'Vai começar',o:[['Assistir',()=>TV.tune(i)],['Agora não',()=>{S.dlg=null}]]};S.di=0;TV.draw()}else if(d>-3e5)TV.toast('Vai começar',TV.esc(v.p.t)+', '+TV.esc(v.p.ch.name)),TV.draw()}}},5000);

/* ---- player nativo com religação automática ---- */
const av=()=>webapis.avplay;let P={id:0};
function parar(){P.id++;clearTimeout(P.t);P.on=false;try{av().stop()}catch(e){}try{av().close()}catch(e){}}
function abrir(us,vod){parar();const id=P.id;P={id,us,vod,k:0,f:0,on:false,last:Date.now()};tentar(id)}
function tentar(id){if(id!==P.id)return;const u=P.us[P.k%P.us.length];P.on=false;P.last=Date.now();
 const cai=()=>{if(id!==P.id||P.espera)return;P.espera=1;P.on=false;P.f++;P.k++;try{av().stop();av().close()}catch(e){}
  if(P.vod?P.f>2:P.f>=8){P.espera=0;P.morto=1;if(P.vod){S.vod.msg='Não consegui abrir este arquivo';S.vod.show=1}else TV.toast('Canal sem sinal','Escolha outro canal ou aperte OK para tentar de novo');TV.draw();return}
  if(P.f===2&&!P.vod){TV.toast(P.us.length>1?'Trocando de sinal':'Sinal caiu','Religando o canal');TV.draw()}
  P.t=setTimeout(()=>{P.espera=0;tentar(id)},Math.min(4000,300*P.f))};
 P.cai=cai;
 try{const a=av();a.open(u);a.setDisplayRect(0,0,1920,1080);try{a.setDisplayMethod('PLAYER_DISPLAY_MODE_LETTER_BOX')}catch(e){}try{a.setTimeoutForBuffering(10)}catch(e){}
  if(!P.vod&&C.qual!=='equil')try{const s=C.qual==='estavel'?8:3;a.setBufferingParam('PLAYER_BUFFER_FOR_PLAY','PLAYER_BUFFER_SIZE_IN_SECOND',s);a.setBufferingParam('PLAYER_BUFFER_FOR_RESUME','PLAYER_BUFFER_SIZE_IN_SECOND',s)}catch(e){}
  a.setListener({onbufferingstart(){},onbufferingcomplete(){P.last=Date.now()},
   oncurrentplaytime(ms){if(id!==P.id)return;if(ms!==P.ms){P.ms=ms;P.last=Date.now();if(Date.now()-P.ini>20000)P.f=0}if(P.vod&&S.vod){S.vod.cur=ms}},
   onstreamcompleted(){if(id!==P.id)return;if(P.vod)fimVod();else cai()},onerror(){cai()}});
  a.prepareAsync(()=>{if(id!==P.id)return;try{a.play();P.on=true;P.ini=P.last=Date.now();if(P.vod){S.vod.dur=a.getDuration();S.vod.msg='';TV.draw()}try{webapis.appcommon.setScreenSaver(webapis.appcommon.AppCommonScreenSaverState.SCREEN_SAVER_OFF)}catch(e){}}catch(e){cai()}},cai)}catch(e){cai()}}
setInterval(()=>{if(P.us&&!P.espera&&!P.morto&&!S.paused&&!document.hidden&&Date.now()-P.last>(P.on?9000:20000))P.cai&&P.cai()},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){try{av().suspend()}catch(e){}}else if(P.us){if(P.vod){try{av().restore()}catch(e){tentar(P.id)}P.last=Date.now()}else{P.f=0;P.espera=0;P.morto=0;abrir(P.us)}}});

let tz;TV.ontune=c=>{ls('ultimo',c.name);clearTimeout(tz);S.vod=null;const ord=['4K','Full HD','HD','SD'],q=C.res==='auto'?0:ord.indexOf(C.res),nota=v=>{const i=ord.indexOf(v.q);return i<0?1.5:i>=q?i-q:10+q-i};const us=(c.v||[]).slice().sort((a,b)=>nota(a)-nota(b)).map(v=>v.u).filter(Boolean);const e=TV.esco(c);if(e){us.splice(us.indexOf(e.u),1);us.unshift(e.u)}parar();if(us.length)tz=setTimeout(()=>abrir(us),180)};
TV.onpause=p=>{try{p?av().pause():av().play()}catch(e){}P.last=Date.now()};

/* ---- filmes e séries, uma categoria por vez ---- */
const K={film:{c:'get_vod_categories',s:'get_vod_streams'},serie:{c:'get_series_categories',s:'get_series'}};let cat={},guard=new Map(),cq=0,ct;
const limpa=()=>{cat={};guard.clear();L.cats={}};
async function categoria(s){const n=++cq,al=s==='film'?'films':'series';L[al]=[];S.wait='Carregando...';TV.draw();
 try{if(!cat[s]){const o=[];for(const l of L.lists){const r=await api(l.a,'&action='+K[s].c);if(Array.isArray(r))r.forEach(c=>o.push({a:l.a,id:c.category_id,n:String(c.category_name||'Sem nome')}))}cat[s]=o;L.cats={...L.cats,[s]:o.map(c=>c.n)}}
  const c=cat[s][S.ci[s]];if(!c)throw Error('vazio');const gk=s+S.ci[s];let l=guard.get(gk);
  if(!l){const r=await api(c.a,`&action=${K[s].s}&category_id=${E(c.id)}`);const nota=f=>{const v=parseFloat(f.rating);return v>0?v.toFixed(1).replace('.',','):''},im=u=>/^https?:/.test(u||'')?u:'';
   l=(Array.isArray(r)?r:[]).map(f=>s==='film'?{t:String(f.name||'Filme'),x:String(f.container_extension||'').toLowerCase(),g:c.n,id:f.stream_id,a:c.a,c:im(f.stream_icon),r:nota(f)}:{t:String(f.name||'Série'),x:'',g:c.n,id:f.series_id,a:c.a,se:1,c:im(f.cover),r:nota(f)});guard.set(gk,l);if(guard.size>8)guard.delete(guard.keys().next().value)}
  if(n!==cq)return;L[al]=l;S.wait=l.length?'':'Nada nesta categoria'}
 catch(e){if(n!==cq)return;S.wait=e.message==='vazio'?'Nada nesta lista':'Não consegui carregar'}
 TV.draw()}
TV.ongo=s=>{if(s==='game')setTimeout(buscaJogos,0);if(K[s]&&L.lists.length)setTimeout(()=>{if(S.scr===s)categoria(s)},0)};
TV.oncat=s=>{L[s==='film'?'films':'series']=[];S.wait='Carregando...';cq++;clearTimeout(ct);ct=setTimeout(()=>{if(S.scr===s)categoria(s)},300)};
TV.onfilm=f=>{if(!f.se)return false;S.efi=S.fi;S.eps=[];S.fs=false;S.fi=0;S.wait='Carregando...';TV.draw();api(f.a,'&action=get_series_info&series_id='+f.id).then(r=>{const o=[],e=r.episodes||{};Object.keys(e).sort((a,b)=>a-b).forEach(t=>(Array.isArray(e[t])?e[t]:Object.values(e[t])).forEach(x=>o.push({t:`T${t} E${x.episode_num} ${x.title||''}`,x:String(x.container_extension||'').toLowerCase(),g:f.t,id:x.id,a:f.a,ep:1,c:/^https?:/.test((x.info||{}).movie_image||'')?x.info.movie_image:f.c,cp:f.c})));S.wait='';if(S.eps){S.eps=o;TV.draw()}}).catch(()=>{S.wait='Não consegui carregar';TV.draw()});return true};
let vt;const mostra=()=>{S.vod.show=1;clearTimeout(vt);vt=setTimeout(()=>{if(S.vod&&!S.paused&&!P.morto){S.vod.show=0;TV.draw()}},4000)};
TV.onplay=f=>{clearTimeout(tz);S.vod={t:f.t,cur:0,dur:0,de:S.scr,fi:S.fi,eps:S.eps,msg:'Abrindo...'};S.paused=false;S.scr='vod';mostra();abrir([url(f.a,f.ep?'series':'movie',f.id,f.x||'mp4')],1)};
function fimVod(){const v=S.vod;if(!v)return;parar();S.scr=v.de;S.fi=v.fi;S.eps=v.eps;S.fs=false;S.vod=null;S.paused=false;TV.draw();const c=CH[S.ch];if(c)TV.ontune(c)}
setInterval(()=>{if(S.vod&&S.vod.show&&S.scr==='vod')TV.draw()},1000);
function vodKey(k){if(k==='back'||k==='home'){fimVod();return}if(k==='ok'||k==='play'){if(!P.on)return;S.paused=!S.paused;TV.onpause(S.paused);mostra()}else if((k==='left'||k==='right')&&P.on){try{k==='left'?av().jumpBackward(30000):av().jumpForward(30000)}catch(e){}P.last=Date.now()+15000;mostra()}else mostra();TV.draw()}
TV.onkey=k=>{if(lg){lgKey(k);return true}if(S.scr==='vod'&&!S.dlg){vodKey(k);return true}if(S.scr==='live'&&k==='ok'&&P.morto&&!S.dlg){TV.ontune(CH[S.ch]);TV.toast('Tentando de novo');TV.draw();return true}return false};

/* ---- controle ---- */
const KM={13:'ok',37:'left',38:'up',39:'right',40:'down',10009:'back',427:'ch+',428:'ch-',458:'guide',10073:'guide',10252:'play',415:'play',19:'play',65376:'imeok',65385:'imeok'};
['ChannelUp','ChannelDown','Guide','ChannelList','MediaPlayPause','MediaPlay','MediaPause','0','1','2','3','4','5','6','7','8','9'].forEach(n=>{try{tizen.tvinputdevice.registerKey(n)}catch(e){}});
let dig='',dt;
document.addEventListener('keydown',e=>{const c=e.keyCode,k=KM[c],inp=document.activeElement&&document.activeElement.tagName==='INPUT';
 if(k==='imeok'){if(inp)document.activeElement.blur();if(lg&&c===65376&&lg.k<3){lg.k++;foco()}return}
 if(inp&&(k==='left'||k==='right'))return;
 if(!inp&&!lg&&c>=48&&c<=57&&S.scr!=='vod'){dig=(dig+(c-48)).slice(-5);clearTimeout(dt);TV.toast('Canal '+dig);TV.draw();dt=setTimeout(()=>{const i=CH.findIndex(x=>x.n===+dig);dig='';if(i>=0)TV.tune(i);else TV.toast('Esse número não existe');TV.draw()},1500);return}
 if(k){e.preventDefault();TV.key(k)}});

/* ---- atualização ---- */
TV.up={old:()=>BASE.anterior(),back:()=>BASE.voltar(),
 check(){BASE.procurar((r,m)=>{S.up=r==='base'?'erro':r;if(m){S.nv=m.versao;S.nn=m.novidades}TV.draw()})},
 install(){BASE.baixar(r=>{if(r==='feito')location.reload();else{S.up='erro';TV.draw()}})}};

/* ---- começo ---- */
S.boot=true;TV.style(C);window.APPOK=true;
(async()=>{setTimeout(()=>BASE.pronto(),5000);let ruim=[];if(ACC.length)ruim=await abrirTudo();S.boot=false;
 if(!L.lists.length){S.scr='live';TV.draw();login(ACC.length?erro(ruim[0][1]):'');if(ACC.length){['h','u','p'].forEach((k,i)=>$('#l'+i).value=ACC[0][k])}}
 else{const u=ls('ultimo'),i=Math.max(0,CH.findIndex(c=>c.name===u));TV.tune(i);if(C.start==='menu')TV.show('home');TV.draw();if(ruim.length){TV.toast('Uma lista não abriu',TV.esc(ruim[0][0]));TV.draw()}}
 if(!C.dica&&L.lists.length){C.dica=1;TV.oncfg();TV.toast('Organize do seu jeito','Na tela de canais, aperte Pausa em um canal');TV.draw()}
 BASE.procurar((r,m)=>{if(r!=='tem')return;S.up='tem';S.nv=m.versao;S.nn=m.novidades;if(C.upd==='auto')BASE.baixar(()=>{});else{TV.toast('Versão '+TV.esc(m.versao)+' disponível','Abra Opções, Atualização');TV.draw()}})})()}
