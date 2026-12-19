// medición de rapidez (solo rama de vista previa): marca el momento en que el navegador llega a esta línea
(function () {
  var n = (document.currentScript && document.currentScript.src.split('?')[1]) || '?';
  performance.mark('m:' + n);
  if (n === 'inicio' && window.PerformanceObserver) {
    window.__lt = []; window.__lcp = 0;
    try { new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }); }).observe({ type: 'longtask', buffered: true }); } catch (e) {}
    try { new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { window.__lcp = Math.round(e.startTime); }); }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) {}
  }
})();
// al terminar el último archivo: informe en pantalla (solo vista previa)
if ((document.currentScript && document.currentScript.src.split('?')[1]) === 'fin') setTimeout(function () {
  var p = performance, nav = p.getEntriesByType('navigation')[0] || {}, r = Math.round, fcp = (p.getEntriesByName('first-contentful-paint')[0] || {}).startTime || 0;
  var res = p.getEntriesByType('resource').filter(function (e) { return /\.(js|woff2|css2)/.test(e.name) && !/m\.js/.test(e.name); }).map(function (e) { return e.name.split('/').pop().split('?')[0] + '@' + r(e.startTime) + '-' + r(e.responseEnd); });
  var d = document.createElement('pre'); d.id = 'medirInf';
  d.style.cssText = 'position:fixed;left:0;top:0;right:0;z-index:99999;background:#fff;color:#000;font:11px monospace;white-space:pre-wrap;margin:0;padding:4px';
  d.textContent = 'INFORME html ' + r(nav.responseEnd) + ' DCL ' + r(nav.domContentLoadedEventEnd) + ' FCP ' + r(fcp) + ' marcas ' + p.getEntriesByType('mark').map(function (m) { return m.name.slice(2) + '=' + r(m.startTime); }).join(' ') + '\n' + res.join(' ') + '\nFUN ' + Object.entries(self.__T||{}).sort(function(a,b){return b[1][1]-a[1][1]}).slice(0,30).map(function(e){return e[0]+':'+e[1][0]+'x'+Math.round(e[1][1])}).join(' ');
  document.body.append(d);
}, 3000);
