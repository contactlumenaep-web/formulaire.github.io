/* LUMENA – parcours de test : choix → paiement (simulé) → fiche du pack choisi.
   Un seul pack est affiché à chaque étape, selon l’avancement de l’achat. */
(function () {
  'use strict';

  // Chemins relatifs : fonctionnent sur GitHub Pages quel que soit le nom du dépôt.
  var PACKS = {
    '72h':     { name: 'PACK 72 H',     price: '12 000 FCFA (environ 18 €)',   url: 'pack-72h.html' },
    'mensuel': { name: 'PACK MENSUEL',  price: '50 000 FCFA (environ 76 €)',   url: 'pack-mensuel.html' },
    'complet': { name: 'PACK COMPLET',  price: '120 000 FCFA (environ 183 €)', url: 'pack-complet.html' }
  };

  var $ = function (id) { return document.getElementById(id); };
  var sections = { choose: $('step-choose'), pay: $('step-pay'), done: $('step-done') };
  var dots = [$('s1'), $('s2'), $('s3')];
  var current = null;

  function show(step) {
    Object.keys(sections).forEach(function (k) { sections[k].hidden = (k !== step); });
    var idx = { choose: 0, pay: 1, done: 2 }[step];
    dots.forEach(function (d, i) { d.classList.toggle('on', i === idx); });
    window.scrollTo(0, 0);
  }

  function pick(key) {
    if (!PACKS[key]) return;
    current = key;
    $('pay-name').textContent = PACKS[key].name;
    $('pay-price').textContent = PACKS[key].price;
    show('pay');
  }

  document.querySelectorAll('[data-pack]').forEach(function (b) {
    b.addEventListener('click', function () { pick(b.getAttribute('data-pack')); });
  });

  $('back-btn').addEventListener('click', function () { current = null; show('choose'); });

  $('pay-btn').addEventListener('click', function () {
    if (!current) return;
    var p = PACKS[current];
    $('done-name').textContent = p.name;
    $('go-form').setAttribute('href', p.url);
    $('form-link').value = new URL(p.url, window.location.href.split('#')[0]).href;
    show('done');
  });

  $('copy-link').addEventListener('click', function () {
    var f = $('form-link');
    f.select();
    try { document.execCommand('copy'); this.textContent = 'Lien copié !'; } catch (e) { this.textContent = 'Copie le lien à la main'; }
  });

  // Affiche les trois liens complets en bas de page.
  var base = window.location.href.split('#')[0].split('?')[0].replace(/index\.html$/, '');
  $('all-links').innerHTML = Object.keys(PACKS).map(function (k) {
    return '<br><b>' + PACKS[k].name + '</b> : ' + base + PACKS[k].url;
  }).join('');

  // Lien direct possible : index.html#72h, #mensuel ou #complet ouvre l’étape de paiement du pack.
  var h = (location.hash || '').replace('#', '');
  if (PACKS[h]) pick(h);
})();
