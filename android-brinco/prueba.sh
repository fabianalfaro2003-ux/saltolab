#!/bin/bash
# En el teléfono simulado: instala, da el permiso, saca a Brinco, lo toca, lo arrastra, lo deja pasear y lo guarda. Guarda capturas y el registro
cd "$(dirname "$0")"; mkdir -p cap; A="timeout 25 $ANDROID_HOME/platform-tools/adb"; foto() { $A exec-out screencap -p > cap/$1.png; }
pos() { $A shell dumpsys window windows | grep -A 12 "co.impetu.brinco}" | grep -o "Requested w=[0-9]* h=[0-9]*\|frame=\[[-0-9,]*\]\[[-0-9,]*\]" | tr '\n' ' '; echo " <- $1"; }
sleep 12; $A install -r sal/brinco-pruebas.apk; $A logcat -c
$A shell am start -W -n co.impetu.brinco/.Inicio; sleep 4; foto 01-inicio-sin-permiso
$A shell appops set co.impetu.brinco SYSTEM_ALERT_WINDOW allow; $A shell pm grant co.impetu.brinco android.permission.POST_NOTIFICATIONS
$A shell input keyevent HOME; sleep 2; $A shell am start -W -n co.impetu.brinco/.Inicio; sleep 3; foto 02-inicio-con-permiso
read X Y < <($A exec-out uiautomator dump /dev/tty | grep -o 'text="Sacar a Brinco"[^>]*bounds="\[[0-9]*,[0-9]*\]\[[0-9]*,[0-9]*\]"' | grep -o 'bounds=.*' | tr -c '0-9\n' ' ' | awk '{print int(($1+$3)/2), int(($2+$4)/2)}'); echo "boton $X $Y"
$A shell input tap $X $Y; sleep 0.6; $A shell input keyevent HOME; sleep 2; foto 03-cae; sleep 2; foto 04-saluda; pos saluda
$A shell dumpsys activity services co.impetu.brinco | head -30
sleep 7; pos reposo; R=$($A shell dumpsys window windows | grep -A 14 "co.impetu.brinco}" | grep -o " frame=\[[-0-9]*,[-0-9]*\]\[[0-9]*,[0-9]*\]" | head -1 | tr -c '0-9\n-' ' '); read a b c d <<< "$R"; echo "marco $a $b $c $d"; CX=$(( (a+c)/2 )); CY=$(( (b+d)/2 + 20 ))
$A shell input tap $CX $CY; sleep 0.9; foto 05-habla; sleep 0.4; foto 06-habla; sleep 7
$A shell input swipe $CX $CY 400 900 900; sleep 1; pos arrastrado; foto 07-movido
for i in 1 2 3 4 5 6 7 8; do sleep 3; pos paseo$i; done; foto 08-paseo
$A shell am start -a android.settings.SETTINGS; sleep 3; foto 09-sobre-ajustes
$A shell cmd statusbar expand-notifications; sleep 2; foto 10-aviso; $A shell cmd statusbar collapse; sleep 1
$A shell input keyevent POWER; sleep 2; $A shell input keyevent POWER; sleep 1; $A shell wm dismiss-keyguard; sleep 2; pos vuelve
R=$($A shell dumpsys window windows | grep -A 14 "co.impetu.brinco}" | grep -o " frame=\[[-0-9]*,[-0-9]*\]\[[0-9]*,[0-9]*\]" | head -1 | tr -c '0-9\n-' ' '); read a b c d <<< "$R"; CX=$(( (a+c)/2 )); CY=$(( (b+d)/2 + 20 ))
$A shell input motionevent DOWN $CX $CY; for i in 1 2 3 4 5 6; do $A shell input motionevent MOVE $(( CX + (540-CX)*i/6 )) $(( CY + (2120-CY)*i/6 )); done; sleep 1; foto 11-guardar; $A shell input motionevent UP 540 2120; sleep 2; foto 12-guardado; pos guardado
$A logcat -d | grep -i "Brinco\|AndroidRuntime\|chromium" | tail -80 > cap/registro.txt; $A shell dumpsys audio | grep -i "brinco" | tail -5 >> cap/registro.txt; cat cap/registro.txt
