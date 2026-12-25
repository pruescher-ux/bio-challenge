(function(){
var root=document.getElementById('bcv');
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
function add(p){for(var i=1;i<arguments.length;i++)if(arguments[i])p.appendChild(arguments[i]);return p;}
function path(u){return (u||'').replace(/^\//,'');}
function web(u){return /^https?:\/\//.test(u||'')?u:'';}
function band(title,text,extra){return add(el('div','titelband'),add(el('div','breit'),el('h2','',title),el('p','',text),extra));}
function teil(){var d=el('div','teil breit');for(var i=0;i<arguments.length;i++)add(d,arguments[i]);return d;}
function load(name,id,render){
  var s=root.querySelector('#bcv-'+id);
  fetch('content/'+name+'.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json();})
  .then(function(d){render(s,d);}).catch(function(){s.textContent='';add(s,teil(el('p','','Inhalt konnte nicht geladen werden.')));});
}
// Zeilen wie "Ort: BG Feldkirch" werden als Bezeichnung + Wert dargestellt
function karten(list,cls){
  var g=el('div','karten '+cls);
  (list||[]).forEach(function(m){
    var k=add(el('div','karte'),el('h3','',m.titel));
    (m.details||'').split('\n').forEach(function(z){
      var t=z.match(/^([A-Za-zÄÖÜäöüß]+(?: \d+)?): (.+)$/);
      add(k,t?add(el('div','zeile'),el('b','',t[1]),el('span','',t[2])):el('div','frei',z));
    });
    add(g,k);
  });
  return g;
}
load('challenge','challenge',function(s,d){
  root.querySelector('button[data-t="challenge"]').textContent=d.titel;
  var mehr;
  if(web(d.link)){var a=el('a','',d.link.replace(/^https?:\/\//,''));a.href=d.link;a.target='_blank';a.rel='noopener';mehr=add(el('p','mehr','Mehr Infos: '),a);}
  add(s,band(d.titel,d.einleitung,d.anmeldung&&el('p','frist',d.anmeldung)),
    teil(el('h3','zwischen','Module'),karten(d.module,''),el('p','hinweis',d.modulhinweis),el('h3','zwischen','Wiederholungstag & Wettbewerbe'),karten(d.termine,'drei'),mehr));
});
load('team','team',function(s,d){
  var g=el('div','team');
  (d.personen||[]).forEach(function(m){
    var ini=(m.name||'').split(/\s+/).map(function(w){return w.charAt(0);}).join('').slice(0,2);
    var f=el('div','foto',ini);
    if(m.foto){var i=el('img');i.src=path(m.foto);i.alt='Foto '+m.name;i.loading='lazy';i.onerror=function(){i.remove();};add(f,i);}
    add(g,add(el('article','person'),f,el('h3','',m.name),el('small','',m.schule),el('p','',m.text)));
  });
  add(s,band('Team Vorarlberg',d.einleitung),teil(g));
});
load('fame','fame',function(s,d){
  var t=teil();
  (d.jahre||[]).forEach(function(y){
    var ol=el('ol');['platz1','platz2','platz3'].forEach(function(k,n){if(y[k])add(ol,add(el('li'),el('span','',['🥇','🥈','🥉'][n]),document.createTextNode(y[k])));});
    add(t,add(el('div','jahr'),el('b','',String(y.jahr||'')),ol));
  });
  add(s,band('Hall of Fame',d.einleitung),t);
});
load('sponsoren','sponsor',function(s,d){
  var g=el('div','sponsoren');
  (d.sponsoren||[]).forEach(function(m){
    var k;
    if(web(m.link)){k=el('a','sponsor');k.href=m.link;k.target='_blank';k.rel='noopener';}else k=el('div','sponsor');
    if(m.logo){var i=el('img');i.src=path(m.logo);i.alt=m.name;add(k,i);}else k.textContent=m.name;
    add(g,k);
  });
  add(s,band('Sponsoren',d.einleitung),teil(g));
});
var btns=[].slice.call(root.querySelectorAll('nav button'));
function show(name){
  if(!btns.some(function(b){return b.dataset.t===name;}))name='start';
  btns.forEach(function(b){
    var on=b.dataset.t===name;
    b.classList.toggle('on',on);
    if(on){b.setAttribute('aria-current','page');}else b.removeAttribute('aria-current');
    root.querySelector('#bcv-'+b.dataset.t).classList.toggle('on',on);
  });
  menu(false);
  window.scrollTo(0,0);
}
// Aufklappmenü für schmale Bildschirme
var kopf=root.querySelector('.kopf'),knopf=root.querySelector('.menue');
function menu(offen){kopf.classList.toggle('offen',offen);knopf.setAttribute('aria-expanded',String(offen));}
knopf.addEventListener('click',function(){menu(!kopf.classList.contains('offen'));});
document.addEventListener('click',function(e){if(!kopf.contains(e.target))menu(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&kopf.classList.contains('offen')){menu(false);knopf.focus();}});
btns.forEach(function(b){b.addEventListener('click',function(){location.hash=b.dataset.t;show(b.dataset.t);});});
window.addEventListener('hashchange',function(){show(location.hash.slice(1));});
show(location.hash.slice(1)||'start');
})();
