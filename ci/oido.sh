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
PERM="(async()=>JSON.stringify({consulta:await navigator.permissions.query({name:'microphone'}).then(p=>p.state,e=>e.name+' '+e.message),mstp:typeof MediaStreamTrackProcessor,ua:navigator.userAgent.match(/Chrome\S+/)[0]}))()"
ESPIA="(()=>{window.__L=[];const d=(...a)=>__L.push((performance.now()/1000|0)+' '+a.join(' '));const o=LLAMA.oyo,n=LLAMA.nota,g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);LLAMA.oyo=()=>{d('OYÓ');o()};LLAMA.nota=q=>{d('nota',q);n(q)};navigator.mediaDevices.getUserMedia=async c=>{d('pide micro');try{const s=await g(c);d('micro abierto');return s}catch(e){d('micro',e.name,e.message);throw e}};LLAMA.ve=p=>{if(p>(window.__P??0))window.__P=p};const X=OIDO.oye;OIDO.oye=c=>X({parcial:t=>{d('parcial',t);c.parcial(t)},fin:t=>{d('fin',t);c.fin(t)},falla:q=>{d('falla',q);c.falla(q)}});return 'espía'})()"
di() { paplay -d micro voz/$1.wav & }
sleep 5; echo "_ --disable-webgl --disable-webgl2 --disable-3d-apis" > /tmp/wv; $A push /tmp/wv /data/local/tmp/webview-command-line > /dev/null; $A shell chmod 644 /data/local/tmp/webview-command-line
$ADB emu avd hostmicon; $A shell dumpsys package com.google.android.webview | grep -m1 versionName; echo "reconocedor: $($A shell settings get secure voice_recognition_service)"
timeout 90 $ADB install -r ../app.apk; $A logcat -c; $A shell am start -W -n $P/.MainActivity > /dev/null; une 12
js "(()=>{const now=Date.now();localStorage.saltolab_perfil='atleta';localStorage.saltolab_lang='es';localStorage.saltolab_rcOff='1';localStorage.saltolab_noacc='1';localStorage.saltolab_tourI='done';localStorage.saltolab_obj=JSON.stringify({role:'atleta',goals:['sport'],sport:'futbol',focus:{},done:1});localStorage.saltolab=JSON.stringify({athletes:[{id:'A',name:'Alex Ruiz',sex:'M',age:21,kg:70,cm:175,sport:'futbol',u:now}],jumps:[],sprints:[],sessions:[],wellness:[],tests:[{id:'pq',u:now,athlete:'A',date:new Date(now-864e5).toISOString(),test:'parq',ok:true}],injuries:[],plans:[],events:[],groups:[]});setTimeout(()=>location.reload(),300);return 'datos'})()"; sleep 9
echo "--- 1. primera vez que abre, sin tocar nada"; js "$EST"; js "$PERM"; foto 01; di brinco; sleep 8; js "$EST"
echo "--- 2. segunda vez"; $A shell am force-stop $P; $A shell am start -W -n $P/.MainActivity > /dev/null; une; js "$EST"; foto 02
echo "--- 3. tercera vez"; $A shell am force-stop $P; $A shell am start -W -n $P/.MainActivity > /dev/null; une; js "$EST"; foto 03
echo "--- 4. dice que sí y da el permiso"; js "$ESPIA"; js "(()=>{const b=document.querySelector('#masGlobo [data-mop=\"0\"]');const t=b?.textContent;if(/ontést/.test(t??''))b.click();else llaEnciende();return t??'sin globo'})()"; sleep 3; foto 04; read X Y < <(toca 'permission_allow_foreground_only_button|permission_allow_button'); echo "permiso en $X $Y"; [ -n "$X" ] && $A shell input tap $X $Y; sleep 6
js "$PERM"; js "$EST"; foto 05; di brinco; sleep 9; js "$EST"; foto 06
echo "--- 5. la prueba «me oye»"; js "(()=>{document.querySelector('#chaDlg[open]')?.close();masVe('oirme');return 'abre'})()"; sleep 4; di brinco; sleep 9; js "JSON.stringify([document.querySelector('#llaT')?.textContent,document.querySelector('#llaS')?.textContent,document.querySelector('#llaD')?.textContent,__L])"; foto 07
echo "--- 6. sin preguntar a permissions.query"; js "(()=>{MAS.dlg.close();navigator.permissions.query=async()=>({state:'granted'});LLAMA.est='';LLAMA.luego=0;__L.length=0;LLAMA.mira();return 'va'})()"; sleep 6; js "$EST"; di brinco; sleep 9; js "$EST"; foto 08; sleep 3; di frase; sleep 6; js "$EST"; foto 09
echo "--- 7. el reconocedor de la app"; js "(async()=>{const N=OIDO.nat();return JSON.stringify([await N.checkPermissions(),await N.available()])})()"
$A shell dumpsys audio | grep -iE "rec (start|stop)|src:" | tail -12; $A logcat -d | grep -iE "chromium.*(error|permission|audio)|SpeechRecog|Capacitor/Console.*(E|error)" | tail -30 | cut -c1-260
