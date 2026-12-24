#!/bin/bash
# Compila la app sin Gradle, con las herramientas del SDK de Android. Deja sal/brinco-sin-firma.apk y sal/brinco-pruebas.apk (llave de usar y tirar)
set -euo pipefail
cd "$(dirname "$0")"
BT=$(ls -d "$ANDROID_HOME"/build-tools/3[5-9]* | sort -V | tail -1); PL=$(ls -d "$ANDROID_HOME"/platforms/android-3[5-9]* | sort -V | head -1)/android.jar; echo "$BT $PL"
mkdir -p obra/assets/voces/christian obra/gen obra/clases sal
cp web/* ../brinco.js ../brinco-voz.js obra/assets/; cp ../voces/christian/*.mp3 obra/assets/voces/christian/
"$BT/aapt2" compile --dir res -o obra/res.zip
"$BT/aapt2" link -o obra/base.apk -I "$PL" --manifest AndroidManifest.xml -A obra/assets --java obra/gen --min-sdk-version 26 --target-sdk-version 35 obra/res.zip
javac -encoding UTF-8 -source 11 -target 11 -Xlint:-options -classpath "$PL" -d obra/clases $(find src obra/gen -name '*.java')
"$BT/d8" --lib "$PL" --min-api 26 --output obra $(find obra/clases -name '*.class')
(cd obra && zip -q base.apk classes.dex)
"$BT/zipalign" -f -p 4 obra/base.apk sal/brinco-sin-firma.apk
keytool -genkeypair -keystore obra/usar-y-tirar.jks -storepass prueba123 -alias p -keyalg RSA -validity 30 -dname CN=prueba 2>/dev/null
"$BT/apksigner" sign --ks obra/usar-y-tirar.jks --ks-pass pass:prueba123 --out sal/brinco-pruebas.apk sal/brinco-sin-firma.apk
cp "$BT/lib/apksigner.jar" sal/; ls -l sal
