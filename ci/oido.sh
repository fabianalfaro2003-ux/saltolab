#!/bin/bash
# ¿Oye Brinco su nombre dentro de la app de Android? Instalación limpia, permiso, voz de verdad por el micrófono del teléfono simulado
cd "$(dirname "$0")"; mkdir -p cap; ADB=$ANDROID_HOME/platform-tools/adb; A="timeout 25 $ADB"; P=co.impetu.app.prueba; foto() { $A exec-out screencap -p > cap/$1.png; }
js() { timeout 25 node cdp.mjs "$1" 2>&1 | head -c 2500; echo; }
toca() { $A shell uiautomator dump /sdcard/u.xml > /dev/null; $A shell cat /sdcard/u.xml > cap/u.xml; python3 - "$1" <<'PY'
import re,sys
x=open('cap/u.xml',encoding='utf8').read()
for n in re.findall(r'<node [^>]*>',x):
    if re.search(sys.argv[1],n): a=list(map(int,re.findall(r'\d+',re.search(r'bounds="([^"]*)"',n)[1]))); print((a[0]+a[2])//2,(a[1]+a[3])//2); break
PY
}
une() { sleep ${1:-9}; $A forward --remove-all; $A forward tcp:9333 localabstract:webview_devtools_remote_$($A shell pidof $P | tr -d '\r'); }
EST="JSON.stringify({hay:OIDO.hay(),nat:!!OIDO.nat(),puede:LLAMA.puede(),oye:MAS.cfg.oye??'sin preguntar',falta:llaFalta(),toca:!!LLAMA.toca(),on:LLAMA.on,est:LLAMA.est,yendo:LLAMA.yendo,ac:LLAMA.st?.ac?.state??(LLAMA.st?'directo':'-'),son:Math.round(performance.now()-LLAMA.son),ult:Math.round(performance.now()-LLAMA.ult),marca:document.querySelector('.masOidoP')?.className??'ninguna',globo:document.querySelector('#masGlobo p')?.textContent??'-',charla:!!document.querySelector('#chaDlg[open]'),st:CHA.st,act:navigator.userActivation?.hasBeenActive,habla:BVOZ.habla,LOG:window.__L})"
PERM="(async()=>JSON.stringify({consulta:navigator.permissions?await navigator.permissions.query({name:'microphone'}).then(p=>p.state,e=>e.name+' '+e.message):'no existe',mstp:typeof MediaStreamTrackProcessor,ua:navigator.userAgent.match(/Chrome\S+/)[0]}))()"
ESPIA="(()=>{window.__L=[];const d=(...a)=>__L.push((performance.now()/1000|0)+' '+a.join(' '));const o=LLAMA.oyo,n=LLAMA.nota,g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);LLAMA.oyo=()=>{d('OYÓ');o()};LLAMA.nota=q=>{d('nota',q);n(q)};navigator.mediaDevices.getUserMedia=async c=>{d('pide micro');try{const s=await g(c);d('micro abierto');return s}catch(e){d('micro',e.name,e.message);throw e}};LLAMA.ve=p=>{if(p>(window.__P??0))window.__P=p};const X=OIDO.oye;OIDO.oye=c=>X({parcial:t=>{d('parcial',t);c.parcial(t)},fin:t=>{d('fin',t);c.fin(t)},falla:q=>{d('falla',q);c.falla(q)}});return 'espía'})()"
di() { paplay -d micro voz/$1.wav & }

rel() { $A shell am force-stop $P; $A shell am start -W -n $P/.MainActivity > /dev/null; une ${1:-10}; }
# lo que llega por el micrófono de verdad: nivel cada medio segundo
NIV="(async()=>{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}}),a=new AudioContext(),n=a.createAnalyser();n.fftSize=2048;a.createMediaStreamSource(s).connect(n);const x=new Float32Array(2048),L=[];for(let i=0;i<16;i++){await new Promise(r=>setTimeout(r,500));n.getFloatTimeDomainData(x);L.push(Math.max(...x.map(Math.abs)).toFixed(3))}s.getTracks()[0].stop();a.close();return L.join(' ')})()"
# el micrófono cambiado por una grabación, por si el teléfono simulado no deja pasar el sonido
FALSO="(()=>{const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async c=>{(await g(c)).getTracks().forEach(t=>t.stop());const a=new AudioContext(),b=await a.decodeAudioData(await(await fetch('./ci_brinco.wav')).arrayBuffer()),d=a.createMediaStreamDestination(),s=a.createBufferSource();s.buffer=b;s.loop=true;s.connect(d);s.start(a.currentTime+2);return d.stream};LLAMA.suelta();LLAMA.est='';LLAMA.luego=0;LLAMA.mira();return 'micrófono de grabación'})()"
VEL="(async()=>{const w=await LLAMA.red();const m=w.onmessage;w.postMessage({nuevo:1,ver:true});const t=performance.now();for(let i=0;i<125;i++){const x=new Float32Array(1280);for(let k=0;k<1280;k++)x[k]=(Math.random()-.5)*.05;w.postMessage(x)}await new Promise(r=>{let u=performance.now();const h=setInterval(()=>{if(performance.now()-u>1500){clearInterval(h);window.__v=u-t;r()}},50);w.onmessage=e=>{u=performance.now()}});w.onmessage=m;return '10 s de sonido en '+Math.round(window.__v)+' ms'})()"
sleep 5; echo "_ --disable-webgl --disable-webgl2 --disable-3d-apis" > /tmp/wv; $A push /tmp/wv /data/local/tmp/webview-command-line > /dev/null; $A shell chmod 644 /data/local/tmp/webview-command-line
$ADB emu avd hostmicon; $A shell dumpsys package com.google.android.webview | grep -m1 versionName; echo "reconocedor: $($A shell settings get secure voice_recognition_service)"
timeout 90 $ADB install -r ../app.apk; $A shell am start -W -n $P/.MainActivity > /dev/null; une 12
js "(()=>{const now=Date.now();localStorage.saltolab_masc=JSON.stringify({on:true,habla:true,voz:'christian',bienV:true,hola:'2026-12-24',turno:5});localStorage.saltolab_perfil='atleta';localStorage.saltolab_lang='es';localStorage.saltolab_rcOff='1';localStorage.saltolab_noacc='1';localStorage.saltolab_tourI='done';localStorage.saltolab_obj=JSON.stringify({role:'atleta',goals:['sport'],sport:'futbol',focus:{},done:1});localStorage.saltolab=JSON.stringify({athletes:[{id:'A',name:'Alex Ruiz',sex:'M',age:21,kg:70,cm:175,sport:'futbol',u:now}],jumps:[],sprints:[],sessions:[],wellness:[],tests:[{id:'pq',u:now,athlete:'A',date:new Date(now-864e5).toISOString(),test:'parq',ok:true}],injuries:[],plans:[],events:[],groups:[]});return 'datos'})()"; sleep 1
echo "--- 1. quien ya tenía la app anterior abre la nueva"; rel 10; js "$PERM"; js "$ESPIA"; js "$EST"; foto 01
echo "--- 2. «Sí, contéstame» y permiso del teléfono"; js "(()=>{const b=document.querySelector('#masGlobo [data-mop=\"0\"]');const t=b?.textContent;if(/ontést/.test(t??''))b.click();else llaEnciende();return t??'sin globo'})()"; sleep 3; read X Y < <(toca 'permission_allow_foreground_only_button|permission_allow_button'); echo "permiso en $X $Y"; [ -n "$X" ] && $A shell input tap $X $Y; sleep 7
js "$PERM"; js "$EST"; foto 02; sleep 8; js "$EST"; foto 03
echo "--- 3. cierra y vuelve a abrir, sin tocar"; rel 11; js "$ESPIA"; js "$EST"; foto 04
echo "--- 4. ¿llega sonido de fuera?"; (sleep 2; di brinco) & js "$NIV"; js "$EST"
echo "--- 5. con la grabación en lugar del micrófono"; js "$FALSO"; sleep 11; js "$EST"; foto 05; sleep 6; js "$EST"; foto 06
echo "--- 6. la prueba «me oye», con la grabación"; js "(()=>{document.querySelector('#chaDlg[open]')?.close();masVe('oirme');return 'abre'})()"; sleep 11; js "JSON.stringify([document.querySelector('#llaT')?.textContent,document.querySelector('#llaS')?.textContent,document.querySelector('#llaD')?.textContent,__L.slice(-6)])"; foto 07
echo "--- 7. rapidez"; js "(()=>{MAS.dlg.close();LLAMA.suelta();MAS.cfg.oye=undefined;return 1})()"; js "$VEL"
$A logcat -d | grep -iE "SpeechRecog|FATAL|AudioRecord.*(err|fail)" | tail -12 | cut -c1-220
