#!/bin/bash
# En el teléfono simulado: instala, da el permiso, saca a Brinco, lo toca, lo arrastra, lo deja pasear y lo guarda. Guarda capturas y el registro
cd "$(dirname "$0")"; mkdir -p cap; A="timeout 25 $ANDROID_HOME/platform-tools/adb"; foto() { $A exec-out screencap -p > cap/$1.png; }
lee() { read X Y < <($A logcat -d -s Brinco | grep -o "POS .*" | tail -1 | cut -c5- | tr -d '\r'); echo "$1: $X $Y"; }
ventanas() { echo "$1: ventanas flotantes $($A shell dumpsys window windows | grep -c 'ty=APPLICATION_OVERLAY.*')"; }
sleep 8; $A install -r sal/brinco-pruebas.apk; $A logcat -c; $A shell setprop log.tag.Brinco DEBUG
$A shell appops set co.impetu.brinco SYSTEM_ALERT_WINDOW allow; $A shell pm grant co.impetu.brinco android.permission.POST_NOTIFICATIONS
$A shell am start -W -n co.impetu.brinco/.Inicio; sleep 3
$A shell input tap 540 978; sleep 1; $A shell input keyevent HOME; for i in $(seq 12); do $A logcat -d -s Brinco | grep -q "voz {" && break; sleep 1; done; foto 03-saluda; lee saluda; sleep 7
lee antes; $A shell input tap $X $Y; sleep 1; foto 05-habla; sleep 1; foto 06-habla; sleep 7; lee otra; $A shell input tap $X $Y; sleep 1; foto 065-frase-larga; sleep 7
lee antes; $A shell input swipe $X $Y 330 800 900; sleep 1; foto 07-movido; lee arrastrado
for i in 1 2 3 4 5 6; do sleep 4; lee paseo$i; done
$A shell am start -a android.intent.action.VIEW -d content://media/internal/images/media; sleep 1; $A shell monkey -p com.google.android.apps.photos -c android.intent.category.LAUNCHER 1 > /dev/null; sleep 5; foto 09-sobre-otra-app
$A shell input keyevent HOME; sleep 1; $A shell input keyevent POWER; sleep 2; $A shell input keyevent POWER; sleep 1; $A shell wm dismiss-keyguard; sleep 2; foto 10-vuelve; ventanas "tras apagar la pantalla"
lee antes; $A shell input motionevent DOWN $X $Y; for i in 1 2 3 4 5 6; do $A shell input motionevent MOVE $(( X + (540-X)*i/6 )) $(( Y + (2140-Y)*i/6 )); done; sleep 1; foto 11-guardar; $A shell input motionevent UP 540 2140; sleep 2; foto 12-guardado; ventanas guardado
$A shell dumpsys activity services co.impetu.brinco | grep -c "ServiceRecord" | sed 's/^/servicios vivos: /'
$A logcat -d -s Brinco AndroidRuntime:E | tail -40
