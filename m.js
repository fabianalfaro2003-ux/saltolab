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
