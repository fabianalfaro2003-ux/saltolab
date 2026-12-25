#!/bin/bash
# En el teléfono simulado, con Ímpetu de verdad (Capacitor) y la pieza: activa el interruptor, sale de la app, y comprueba a Brinco fuera
cd "$(dirname "$0")"; mkdir -p cap; A="timeout 25 $ANDROID_HOME/platform-tools/adb"; P=co.impetu.app.prueba; foto() { $A exec-out screencap -p > cap/$1.png; }
donde() { read X Y < <($A logcat -d -s Brinco | grep -o "$1 .*" | tail -1 | cut -d' ' -f2- | tr -d '\r'); echo "$2 $1: $X $Y"; }
ve() { echo "$1: ventanas $($A shell dumpsys window windows | grep -c 'ty=APPLICATION_OVERLAY'), servicio $($A shell dumpsys activity services $P | grep -c 'ServiceRecord.*Flota'), delante $($A shell dumpsys activity activities | grep -m1 -o 'ResumedActivity.*' | cut -c1-90)"; }
muerte() { $A logcat -d -b crash,main,system | grep -E "FATAL|AndroidRuntime|Process $P|$P.* (died|kill)|Killing.*$P|RenderProcessGone|render process|lowmemorykiller.*impetu|ForegroundService|DEBUG  *: (pid|Abort|signal|  *#0[0-4])" | tail -${1:-14} | cut -c1-230; }
js() { timeout 25 node cdp.mjs "$1" 2>&1 | head -5; }
vivo() { $A get-state > /dev/null 2>&1 || { echo "EL TELÉFONO SIMULADO SE CAYÓ: $1"; exit 1; }; }
toca() { $A shell uiautomator dump /sdcard/u.xml > /dev/null; $A shell cat /sdcard/u.xml > cap/u.xml; python3 - "$1" <<'PY'
import re,sys
x=open('cap/u.xml',encoding='utf8').read()
for n in re.findall(r'<node [^>]*>',x):
    if re.search(sys.argv[1],n): a=list(map(int,re.findall(r'\d+',re.search(r'bounds="([^"]*)"',n)[1]))); print((a[0]+a[2])//2,(a[1]+a[3])//2); break
PY
}
sleep 6; echo "_ --disable-webgl --disable-webgl2 --disable-3d-apis" > /tmp/wv; $A push /tmp/wv /data/local/tmp/webview-command-line > /dev/null; $A shell chmod 644 /data/local/tmp/webview-command-line   # el dibujo 3D de Hoy tumba el teléfono simulado (no tiene tarjeta gráfica)
$A install -r ../app.apk; $A logcat -c; $A shell setprop log.tag.Brinco DEBUG; $A shell am start -W -n $P/.MainActivity; sleep 12; $A forward tcp:9333 localabstract:webview_devtools_remote_$($A shell pidof $P | tr -d '\r')
js "location.href+' '+Object.keys(Capacitor.Plugins).join()"
js "JSON.stringify({enlaces:appUrl(),vieja:mudVieja(),aviso:!!document.querySelector('#mudV'),traer:[...document.querySelectorAll('button')].filter(b=>b.onclick===mudEntra).length,google:getComputedStyle(document.querySelector('#accGoogleRow')).display,correo:!!document.querySelector('#accSend').offsetParent,entrada:document.querySelector('#loginDlg').open})"; foto 01-entrada
js "(()=>{const now=Date.now();localStorage.saltolab_perfil='atleta';localStorage.saltolab_lang='es';localStorage.saltolab_rcOff='1';localStorage.saltolab_noacc='1';localStorage.saltolab_tourI='done';localStorage.saltolab_obj=JSON.stringify({role:'atleta',goals:['sport'],sport:'futbol',focus:{},done:1});localStorage.saltolab=JSON.stringify({athletes:[{id:'A',name:'Alex Ruiz',sex:'M',age:21,kg:70,cm:175,sport:'futbol',u:now}],jumps:[],sprints:[],sessions:[],wellness:[],tests:[{id:'pq',u:now,athlete:'A',date:new Date(now-864e5).toISOString(),test:'parq',ok:true}],injuries:[],plans:[],events:[],groups:[]});setTimeout(()=>location.reload(),300);return 'datos'})()"; sleep 9; foto 01-impetu; vivo inicio
(timeout 175 $ANDROID_HOME/platform-tools/adb shell screenrecord --time-limit 170 --bit-rate 3000000 --size 720x1600 /sdcard/v.mp4 &) ; sleep 1
js "(async()=>{masAbre();masOpV();const s=document.querySelector('#masOSu');if(!s)return 'NO SALE EL INTERRUPTOR';s.scrollIntoView({block:'center'});return JSON.stringify(await masSu.P.estado())})()"; sleep 2; foto 02-interruptor; vivo interruptor
js "document.querySelector('#masOSu').click()"; sleep 4; foto 03-permiso; vivo permiso; ve "tras pedir permiso"
read TX TY < <(toca 'text="Ímpetu .prueba."'); $A shell input tap $TX $TY; sleep 2; read TX TY < <(toca 'text="Allow display over'); echo "permiso: $TX $TY"; [ -n "$TX" ] && $A shell input tap 940 $TY; sleep 2; foto 04-permiso-dado
$A shell appops get $P SYSTEM_ALERT_WINDOW; for i in 1 2 3; do $A shell dumpsys activity activities | grep -m1 'ResumedActivity' | grep -q "$P" && break; $A shell input keyevent BACK; sleep 2; done
sleep 3; foto 05-avisos; read TX TY < <(toca 'permission_allow_button'); echo "avisos: $TX $TY"; [ -n "$TX" ] && $A shell input tap $TX $TY; sleep 3; foto 06-activo; vivo activo; js "(async()=>JSON.stringify([MAS.cfg.suelto,document.querySelector('#masSuMsg').textContent,await masSu.P.estado()]))()"
js "masGuarda({pasea:false,traje:BRINCO.viste('heroe')});BRINCO.traje"; $A shell dumpsys package $P | grep 'POST_NOTIFICATIONS: granted'; ve "dentro de la app"; $A shell input keyevent HOME; for i in $(seq 12); do $A logcat -d -s Brinco | grep -q "voz {" && break; sleep 1; done; foto 07-sale; vivo sale; ve "fuera de la app"; sleep 7
donde POS antes; $A shell input tap $X $Y; sleep 2; foto 08-habla; ve "hablando"; sleep 6
$A shell cmd statusbar expand-notifications; sleep 2; foto 09-aviso; $A shell pidof $P || muerte; $A shell cmd statusbar collapse; sleep 1
donde POS antes; $A shell input swipe $X $Y 330 900 900; sleep 2; foto 10-movido
sleep 9; donde POS antes; $A shell input motionevent DOWN $X $Y; for i in 1 2 3 4 5 6 7 8; do $A shell input motionevent MOVE $(( X + 20*i )) $(( Y - 25*i )); sleep .4; done; $A shell input motionevent UP $(( X + 160 )) $(( Y - 200 )); sleep 2; foto 10b-suelto; sleep 7
donde POS antes; $A shell input tap $X $Y; sleep 2; donde ABRIR boton; $A shell input tap $X $Y; sleep 5; foto 11-abre-impetu; ve "tras Abrir Ímpetu"
$A shell input keyevent HOME; sleep 6; ve "vuelve a salir"; for n in 1 2 3; do $A shell am start -n $P/.MainActivity > /dev/null; $A shell input keyevent HOME; done; sleep 5; ve "entrar y salir rápido"
sleep 3; donde POS antes; $A shell input motionevent DOWN $X $Y; for i in 1 2 3 4 5 6; do $A shell input motionevent MOVE $(( X + (540-X)*i/6 )) $(( Y + (2140-Y)*i/6 )); done; sleep 1; foto 12-guardar; $A shell input motionevent UP 540 2140; sleep 2; foto 13-guardado; ve "guardado"
$A shell am start -W -n $P/.MainActivity > /dev/null; sleep 2; js "masGuarda({pasea:true,traje:BRINCO.viste('navidad')});BRINCO.traje"; $A shell input keyevent HOME; for i in 1 2 3 4 5 6 7; do sleep 4; donde POS paseo$i; done; foto 14-paseo; $A shell am start -W -n $P/.MainActivity > /dev/null; sleep 2; ve "de vuelta en la app"; js "masGuarda({suelto:false});'apagado'"; sleep 1; $A shell input keyevent HOME; sleep 4; ve "con el interruptor apagado"
$A shell pkill -INT screenrecord; sleep 3; $A pull /sdcard/v.mp4 cap/video.mp4; $A logcat -d -s Brinco AndroidRuntime:E | grep -v 'POS ' | tail -25; muerte 30
