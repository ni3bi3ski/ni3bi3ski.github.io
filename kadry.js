(function () {
  'use strict';
  var css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = '/kadry.css'; document.head.appendChild(css);
  var style = document.createElement('style');
  style.textContent = '.kadry-filters{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 24px}.kadry-filters button{font:inherit;padding:10px 16px;border:1px solid var(--border,#666);border-radius:24px;background:transparent;color:inherit;cursor:pointer}.kadry-filters button[aria-pressed=true]{background:var(--accent,#c8a352);color:#111}.kadry-filters button:focus-visible{outline:2px solid currentColor;outline-offset:3px}.kadry-status{margin-bottom:16px}.kadry{scroll-margin-top:90px}';
  document.head.appendChild(style);
  var labels = {'portrety':'Portrety','koncerty':'Koncerty','sport':'Sport','reportaz':'Reportaż','street':'Street','dokumenty-spoleczne':'Dokumenty społeczne','produkty':'Produkty','wnetrza':'Wnętrza','moda-i-lookbook':'Moda i lookbook'};
  fetch('/kadry.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(data){
    var items=[];
    if(Array.isArray(data)){items=data.filter(function(p){return p&&p.src;});}
    else{Object.keys(labels).forEach(function(cat){(data[cat]||[]).forEach(function(name,i){items.push({src:'/kadry/'+cat+'/'+encodeURIComponent(name),category:cat,alt:labels[cat]+' — fotografia '+(i+1)});});});}
    if(!items.length)return;
    for(var i=items.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=items[i];items[i]=items[j];items[j]=t;}
    var anchor=document.querySelector('.split');if(!anchor)return;
    var sec=document.createElement('section');sec.className='kadry';sec.id='kadry';sec.setAttribute('aria-labelledby','kadry-title');
    sec.innerHTML='<p class="sec-label">Portfolio</p><h2 class="sec-title" id="kadry-title">Wybrane kadry</h2><div class="kadry-filters" role="group" aria-label="Kategorie zdjęć"></div><p class="kadry-status" role="status" aria-live="polite"></p><div class="kadry-grid"></div>';
    var filters=sec.querySelector('.kadry-filters'),grid=sec.querySelector('.kadry-grid'),status=sec.querySelector('.kadry-status');
    function render(cat){grid.replaceChildren();var selected=items.filter(function(p){return cat==='all'||p.category===cat;});selected.forEach(function(p){var fig=document.createElement('figure'),img=document.createElement('img');img.src=p.src;img.alt=p.alt||'';img.loading='lazy';img.decoding='async';if(p.width&&p.height){img.width=p.width;img.height=p.height;}fig.appendChild(img);grid.appendChild(fig);});status.textContent='Liczba zdjęć: '+selected.length;Array.prototype.forEach.call(filters.children,function(b){b.setAttribute('aria-pressed',String(b.dataset.category===cat));});}
    function button(cat,label){var b=document.createElement('button');b.type='button';b.dataset.category=cat;b.textContent=label;b.setAttribute('aria-pressed','false');b.addEventListener('click',function(){render(cat);});filters.appendChild(b);}
    button('all','Wszystkie');Object.keys(labels).forEach(function(cat){if(items.some(function(p){return p.category===cat;}))button(cat,labels[cat]);});
    anchor.parentNode.insertBefore(sec,anchor);render('all');
  }).catch(function(e){console.warn('Kadry: nie można załadować',e);});
})();
