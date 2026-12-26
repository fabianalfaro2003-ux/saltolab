// SOLO VISTA PREVIA: panel para ver cada aviso, dentro de la app y como notificación de verdad
(() => {
  const d = new Date(); d.setDate(d.getDate() + 21); const f = [d.getDate(), d.getMonth() + 1].map(x => String(x).padStart(2, 0)).join('/') + '/' + d.getFullYear();
  const A = { 'Sesión': [{ tipo: 'plan', titulo: 'Tu plan', cuerpo: 'Tu entrenador cambió la sesión de hoy: Fuerza · 60 min · esfuerzo 7 de 10.', ir: 'plan', tag: 'plan' }], 'Competencia': [{ tipo: 'evento', titulo: 'Competición nueva', cuerpo: `Copa Bogotá el ${f}.`, ir: 'compe', tag: 'evento:1' }],
    'Nombre largo': [{ tipo: 'evento', titulo: 'Competición nueva', cuerpo: `Campeonato Nacional Interclubes Sub-20 de Voleibol Femenino el ${f}.`, ir: 'compe', tag: 'evento:2' }], 'Comentario': [{ tipo: 'red', titulo: 'Comunidad', cuerpo: 'Valentina comentó tu foto: ¡Qué salto!', ir: 'red', tag: 'cmt:1' }],
    'Recordatorio': [{ tipo: 'mascota', titulo: 'Brinco', cuerpo: 'Hoy toca Fuerza, 60 min. ¿Empezamos?', ir: 'plan', tag: 'rec:ses:' + Date.now() }] };
  A['Varios'] = [...A['Comentario'], ...A['Sesión'], ...A['Competencia'], { tipo: 'video', titulo: 'Vídeo nuevo', cuerpo: 'Andrés te envió un vídeo.', ir: 'videos', tag: 'v' }];
  const p = document.createElement('div'); p.id = 'demoAv'; p.setAttribute('translate', 'no'); p.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:9990;background:#101817;color:#f3f7f5;border-top:2px solid #73e2a7;padding:8px 10px calc(8px + env(safe-area-inset-bottom));font:13px system-ui';
  let cel = false; const mini = 'min-height:36px;padding:5px 10px;margin:3px;font:600 13px system-ui;border-radius:10px;background:#22302c;color:#f3f7f5;border:1px solid #3b5049';
  p.innerHTML = `<div><b>Vista previa de los avisos</b> <button data-c style="${mini}">Ver en: la app</button></div><div>${[...Object.keys(A), 'Logro'].map(k => `<button data-k="${k}" style="${mini}">${k}</button>`).join('')}</div><div id="demoMsg" style="color:#a9c4b9;min-height:17px"></div>`;
  const msg = t => p.querySelector('#demoMsg').textContent = t;
  p.querySelector('[data-c]').onclick = async e => { if (!cel) { if (typeof Notification === 'undefined' || !navigator.serviceWorker) return msg('Este navegador no permite notificaciones. En iPhone, añade primero la página a la pantalla de inicio.'); const r = await Notification.requestPermission(); if (r !== 'granted') return msg('Sin permiso para notificaciones (' + r + ').'); } cel = !cel; e.target.textContent = 'Ver en: ' + (cel ? 'el teléfono' : 'la app'); msg(cel ? 'Toca un aviso y sal de la app: llega en 8 segundos.' : ''); };
  p.querySelectorAll('[data-k]').forEach(b => b.onclick = async () => { const k = b.dataset.k; b.blur();
    if (k === 'Logro') return celebra('¡Objetivo cumplido!', { dato: fx(38, 1), uni: 'cm', det: T('Salto CMJ') });
    if (cel) { const r = await navigator.serviceWorker.ready; r.active.postMessage({ avDemo: A[k] }); return msg('Listo. Sal de la app: llega en 8 segundos.'); } avisoLlega(A[k].map(x => ({ ...x }))); });
  document.body.append(p); document.head.insertAdjacentHTML('beforeend', `<style>#masFab, #masGlobo { margin-bottom:${p.offsetHeight - 60}px !important; }</style>`);   // que el panel no tape a Brinco
  navigator.serviceWorker?.addEventListener('message', e => { if (e.data?.demo) msg(e.data.demo); });
  const k = new URLSearchParams(location.search).get('k'); if (k) modsCarga().then(() => setTimeout(() => { document.querySelectorAll('dialog[open]').forEach(x => x.close()); p.querySelector(`[data-k="${k}"]`)?.click(); }, 1500));
})();
