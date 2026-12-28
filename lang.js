(function () {   // tema claro u oscuro, antes de pintar nada
  var t = localStorage.getItem('saltolab_tema') || 'oscuro';
  if (t === 'claro' || t === 'auto' && matchMedia('(prefers-color-scheme: light)').matches) document.documentElement.dataset.tema = 'claro';
})();
var LANG = localStorage.getItem('saltolab_lang') || (/^pt/i.test(navigator.language) ? 'pt' : /^es/i.test(navigator.language) ? 'es' : 'en'), LOC = { es: 'es', en: 'en', pt: 'pt-BR' }[LANG] || 'es';
if (LANG !== 'es') document.documentElement.style.visibility = 'hidden';
// Menús «popover»: Safari de iPhone anterior a iOS 17 no los conoce y los dejaba siempre abiertos, con el botón ⚙ sin hacer nada.
// Aquí se imitan con una clase (.popAb); el estilo que los esconde está en index.html (html.sinPop).
var popAbierto = function (no) { try { return document.querySelector(':popover-open' + (no || '')); } catch (e) { return document.querySelector('.popAb' + (no || '')); } };
if (!('popover' in HTMLElement.prototype)) (function () {
  document.documentElement.classList.add('sinPop');
  var P = HTMLElement.prototype, suyo = function (x) { return x.getAttribute('popover') !== 'manual'; },
    ev = function (el, t, o, n) { var e = new Event(t); e.oldState = o; e.newState = n; el.dispatchEvent(e); },
    abiertos = function () { return [].slice.call(document.querySelectorAll('.popAb')); };
  P.showPopover = function () {
    if (this.classList.contains('popAb')) return; var yo = this;
    if (suyo(this)) abiertos().forEach(function (x) { if (x !== yo && suyo(x)) x.hidePopover(); });
    ev(this, 'beforetoggle', 'closed', 'open'); this.classList.add('popAb'); ev(this, 'toggle', 'closed', 'open');
  };
  P.hidePopover = function () { if (!this.classList.contains('popAb')) return; ev(this, 'beforetoggle', 'open', 'closed'); this.classList.remove('popAb'); ev(this, 'toggle', 'open', 'closed'); };
  P.togglePopover = function () { if (this.classList.contains('popAb')) this.hidePopover(); else this.showPopover(); };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[popovertarget]');
    if (b) { var t = document.getElementById(b.getAttribute('popovertarget')), a = b.getAttribute('popovertargetaction'); if (t) { if (a === 'hide') t.hidePopover(); else if (a === 'show') t.showPopover(); else t.togglePopover(); } return; }
    abiertos().forEach(function (x) { if (suyo(x) && !x.contains(e.target)) x.hidePopover(); });   // tocar fuera lo cierra
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') abiertos().forEach(function (x) { if (suyo(x)) x.hidePopover(); }); });
})();
