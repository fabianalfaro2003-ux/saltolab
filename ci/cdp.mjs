// ejecuta JavaScript dentro de la app: node cdp.mjs "expresión"
const L = await (await fetch('http://127.0.0.1:9333/json')).json(), p = L.find(x => /localhost/.test(x.url)) ?? L[0], w = new WebSocket(p.webSocketDebuggerUrl);
await new Promise((ok, no) => { w.onopen = ok; w.onerror = no; });
const r = await new Promise(ok => { w.onmessage = m => ok(JSON.parse(m.data)); w.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: process.argv[2], awaitPromise: true, returnByValue: true, userGesture: true } })); setTimeout(() => ok({ tarde: 1 }), 20000); });
console.log(JSON.stringify(r.result?.result?.value ?? r)); process.exit();
