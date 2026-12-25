(function(){
var root=document.getElementById('bcv');
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
function add(p){for(var i=1;i<arguments.length;i++)if(arguments[i])p.appendChild(arguments[i]);return p;}
function path(u){return (u||'').replace(/^\//,'');}
function web(u){return /^https?:\/\//.test(u||'')?u:'';}
function box(title,text){return add(el('div','bcv-box'),el('h2','',title),el('p','',text));}
function load(name,id,render){
  var s=root.querySelector('#bcv-'+id);
  fetch('content/'+name+'.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json();})
  .then(function(d){render(s,d);}).catch(function(){s.textContent='Inhalt konnte nicht geladen werden.';});
}
function tiles(list){var g=el('div','bcv-grid');(list||[]).forEach(function(m){add(g,add(el('div','bcv-tile'),el('h3','',m.titel),el('p','',m.details)));});return g;}
load('challenge','challenge',function(s,d){
  root.querySelector('button[data-t="challenge"]').textContent=d.titel;
  var b=box(d.titel,d.einleitung);add(b,add(el('p'),el('b','',d.anmeldung)));
  add(s,b,el('h3','','Module'),tiles(d.module),add(el('p'),el('small','',d.modulhinweis)),el('h3','','Wiederholungstag & Wettbewerbe'),tiles(d.termine));
  if(web(d.link)){var a=el('a','',d.link.replace(/^https?:\/\//,''));a.href=d.link;a.target='_blank';a.rel='noopener';var p=el('p','','Mehr Infos: ');p.style.marginTop='14px';add(s,add(p,a));}
});
load('team','team',function(s,d){
  var g=el('div','bcv-grid');
  (d.personen||[]).forEach(function(m){
    var ini=(m.name||'').split(/\s+/).map(function(w){return w.charAt(0);}).join('').slice(0,2);
    var ph=el('div','bcv-photo',ini);
    if(m.foto){var i=el('img');i.src=path(m.foto);i.alt='Foto '+m.name;i.loading='lazy';i.onerror=function(){i.remove();};add(ph,i);}
    add(g,add(el('article','bcv-person'),ph,add(el('div','t'),el('h3','',m.name),el('small','',m.schule),el('p','',m.text))));
  });
  add(s,box('Team Vorarlberg',d.einleitung),g);
});
load('fame','fame',function(s,d){
  add(s,box('Hall of Fame',d.einleitung));
  (d.jahre||[]).forEach(function(y){
    var ol=el('ol');['platz1','platz2','platz3'].forEach(function(k,n){if(y[k])add(ol,add(el('li'),el('span','bcv-medal',['🥇','🥈','🥉'][n]),document.createTextNode(y[k])));});
    add(s,add(el('div','bcv-year'),el('b','',String(y.jahr||'')),add(el('div'),ol)));
  });
});
load('sponsoren','sponsor',function(s,d){
  var g=el('div','bcv-grid');
  (d.sponsoren||[]).forEach(function(m){
    var inner;
    if(web(m.link)){inner=el('a');inner.href=m.link;inner.target='_blank';inner.rel='noopener';}else inner=el('span');
    if(m.logo){var i=el('img');i.src=path(m.logo);i.alt=m.name;add(inner,i);}else inner.textContent=m.name;
    add(g,add(el('div','bcv-tile bcv-sp'),inner));
  });
  add(s,box('Sponsoren',d.einleitung),g);
});
var btns=[].slice.call(root.querySelectorAll('nav button'));
function show(name){
  var hit=btns.some(function(b){return b.dataset.t===name;});
  if(!hit)name='start';
  btns.forEach(function(b){
    var on=b.dataset.t===name;
    b.classList.toggle('on',on);
    if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    root.querySelector('#bcv-'+b.dataset.t).classList.toggle('on',on);
  });
}
btns.forEach(function(b){b.addEventListener('click',function(){location.hash=b.dataset.t;show(b.dataset.t);});});
window.addEventListener('hashchange',function(){show(location.hash.slice(1));});
show(location.hash.slice(1)||'start');
})();
