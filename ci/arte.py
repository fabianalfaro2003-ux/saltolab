# icono, pantalla de entrada y permisos del proyecto de Android recién creado
import re, sys
from pathlib import Path
from PIL import Image
R = Path('app/android/app/src/main'); m = Image.open('maskable-512.png').convert('RGB'); F = m.getpixel((2, 2)); hexa = '#%02X%02X%02X' % F
for d, s in dict(mdpi=1, hdpi=1.5, xhdpi=2, xxhdpi=3, xxxhdpi=4).items():
    c = Image.new('RGB', (round(108 * s),) * 2, F); l = round(84 * s); c.paste(m.resize((l, l), Image.LANCZOS), ((c.width - l) // 2,) * 2); c.save(R / f'res/mipmap-{d}/ic_launcher_foreground.png')
    for n in ('ic_launcher', 'ic_launcher_round'): m.resize((round(48 * s),) * 2, Image.LANCZOS).save(R / f'res/mipmap-{d}/{n}.png')
for p in R.glob('res/values/ic_launcher_background.xml'): p.write_text(re.sub(r'#[0-9A-Fa-f]{6,8}', hexa, p.read_text()))
for p in R.glob('res/drawable*/splash.png'):
    w, h = Image.open(p).size; c = Image.new('RGB', (w, h), F); l = round(min(w, h) * .4); c.paste(m.resize((l, l), Image.LANCZOS), ((w - l) // 2, (h - l) // 2)); c.save(p)
s = R / 'res/values/styles.xml'; t = s.read_text(); t = re.sub(r'(<style name="AppTheme.NoActionBar"[^>]*>)', r'\1\n        <item name="android:windowBackground">@color/ic_launcher_background</item>', t); s.write_text(t)
P = R / 'AndroidManifest.xml'; t = P.read_text(); per = ['CAMERA', 'RECORD_AUDIO', 'MODIFY_AUDIO_SETTINGS', 'ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION', 'VIBRATE']
t = t.replace('</manifest>', ''.join(f'    <uses-permission android:name="android.permission.{x}" />\n' for x in per) + ''.join(f'    <uses-feature android:name="android.hardware.{x}" android:required="false" />\n' for x in ('camera', 'microphone', 'location.gps')) + '</manifest>'); P.write_text(t)
(R / 'res/raw').mkdir(exist_ok=True); (R / 'res/raw/impetu_aviso.wav').write_bytes(Path('sonidos/impetu_aviso.wav').read_bytes())
g = Path('app/android/app/build.gradle'); t = g.read_text(); g.write_text(re.sub(r'versionCode \d+', 'versionCode 4', re.sub(r'versionName "[^"]*"', 'versionName "0.254"', t)))
# Google no vuelve a la app después de entrar (abre el navegador): dentro de la app se entra con el código del correo
for p in (Path('app/www/index.html'), R / 'assets/public/index.html'):
    h = p.read_text(); assert h.count('</head>') == 1; p.write_text(h.replace('</head>', '<style>#accGoogleRow{display:none!important}</style></head>'))
print(hexa, s.read_text())
