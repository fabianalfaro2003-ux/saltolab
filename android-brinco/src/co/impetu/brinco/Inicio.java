package co.impetu.brinco;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.Gravity;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Switch;
import android.widget.TextView;

/** La única pantalla: dar el permiso, sacar a Brinco y guardarlo. */
public class Inicio extends Activity {
  private Button b; private TextView nota; private boolean pidio;
  private int dp(float v) { return Math.round(v * getResources().getDisplayMetrics().density); }

  @Override protected void onCreate(Bundle s) {
    super.onCreate(s);
    LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); l.setGravity(Gravity.CENTER_HORIZONTAL); l.setPadding(dp(24), dp(56), dp(24), dp(32));
    ImageView im = new ImageView(this); im.setImageResource(R.mipmap.icono); l.addView(im, new LinearLayout.LayoutParams(dp(120), dp(120)));
    l.addView(texto("Brinco fuera de la app", 24, Color.WHITE, 12));
    l.addView(texto("Se queda encima de tus otras apps, sin recuadro. Es una prueba aparte: no cambia nada en Ímpetu.", 16, 0xFFB9C9C4, 8));
    b = new Button(this); b.setAllCaps(false); b.setTextSize(17); b.setTextColor(0xFF06231A); GradientDrawable g = new GradientDrawable(); g.setColor(0xFF73E2A7); g.setCornerRadius(dp(14)); b.setBackground(g); b.setOnClickListener(v -> pulsa());
    LinearLayout.LayoutParams pb = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(56)); pb.topMargin = dp(24); l.addView(b, pb);
    nota = texto("", 14, 0xFFB9C9C4, 10); l.addView(nota);
    l.addView(opcion("Que pasee solo de vez en cuando", "paseo")); l.addView(opcion("Que hable en voz alta", "voz"));
    TextView t = texto("• Arrástralo para moverlo a donde quieras.\n• Tócalo para que hable.\n• Para guardarlo, llévalo abajo, a «Guardar», o hazlo desde aquí.", 15, Color.WHITE, 20); t.setGravity(Gravity.START); l.addView(t);
    ScrollView sc = new ScrollView(this); sc.addView(l); setContentView(sc);
  }
  private TextView texto(String s, int sp, int c, int arriba) { TextView t = new TextView(this); t.setText(s); t.setTextSize(sp); t.setTextColor(c); t.setGravity(Gravity.CENTER); t.setLineSpacing(0, 1.15f); t.setPadding(0, dp(arriba), 0, 0); t.setLayoutParams(new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT)); return t; }
  private Switch opcion(String s, String k) {
    SharedPreferences p = getSharedPreferences("b", MODE_PRIVATE); Switch w = new Switch(this); w.setText(s); w.setTextSize(16); w.setTextColor(Color.WHITE); w.setChecked(p.getBoolean(k, true)); w.setPadding(0, dp(16), 0, 0);
    w.setOnCheckedChangeListener((x, on) -> { p.edit().putBoolean(k, on).apply(); if (Flota.yo != null) Flota.yo.ajustes(); }); return w;
  }
  @Override protected void onResume() { super.onResume(); pinta(); }
  private void pinta() {
    boolean per = Settings.canDrawOverlays(this);
    b.setText(!per ? "Dar permiso" : Flota.yo != null ? "Guardar a Brinco" : "Sacar a Brinco");
    nota.setText(per ? "" : "Android pide que actives «Mostrar sobre otras apps» para Brinco (prueba). Después vuelve aquí.");
  }
  private void pulsa() {
    if (!Settings.canDrawOverlays(this)) { startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName()))); return; }
    if (Flota.yo != null) { stopService(new Intent(this, Flota.class)); b.postDelayed(this::pinta, 300); return; }
    if (Build.VERSION.SDK_INT >= 33 && !pidio && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != 0) { pidio = true; requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1); return; }   // el aviso fijo con «Guardar»; si dice que no, Brinco sale igual
    startForegroundService(new Intent(this, Flota.class)); b.postDelayed(this::pinta, 500);
  }
  @Override public void onRequestPermissionsResult(int r, String[] p, int[] g) { if (Settings.canDrawOverlays(this) && Flota.yo == null) pulsa(); }
}
