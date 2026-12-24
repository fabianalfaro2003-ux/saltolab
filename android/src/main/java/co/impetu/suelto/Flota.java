package co.impetu.suelto;

import android.animation.ValueAnimator;
import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ApplicationInfo;
import android.content.pm.ServiceInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Point;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Log;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.VelocityTracker;
import android.view.View;
import android.view.ViewConfiguration;
import android.view.WindowManager;
import android.view.animation.DecelerateInterpolator;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Locale;
import org.json.JSONObject;

/** Brinco encima de las otras apps: una ventana transparente del tamaño del robot, su globo y el sitio para guardarlo. */
public class Flota extends Service {
  static Flota yo; static boolean dentro;   // dentro: la app está a la vista
  private static final String CASA = "https://brinco.local/", CANAL = "brinco_suelto", GUARDA = "guarda";
  private WindowManager wm; private WebView web; private LinearLayout globo; private TextView dice, meta;
  private WindowManager.LayoutParams pw, pg, pm; private int W, H, ancho, alto, ranura; private boolean listo, coge, encima, apagada, ttsListo; private TextToSpeech tts; private JSONObject cfg = new JSONObject(); private ValueAnimator va;
  private final Handler h = new Handler(Looper.getMainLooper());
  private final Runnable quita = this::sinGlobo, pasea = this::paseo;
  private final BroadcastReceiver pantalla = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent i) { apagada = Intent.ACTION_SCREEN_OFF.equals(i.getAction()); if (web == null) return; if (apagada) { js("B.calla()"); callaTts(); sinGlobo(); h.removeCallbacks(pasea); web.onPause(); } else { web.onResume(); luego(); } } };

  @Override public IBinder onBind(Intent i) { return null; }
  private int dp(float v) { return Math.round(v * getResources().getDisplayMetrics().density); }
  private String txt(String k, String si) { JSONObject t = cfg.optJSONObject("txt"); return t == null ? si : t.optString(k, si); }

  @Override public int onStartCommand(Intent i, int f, int id) {
    try { cfg = new JSONObject(BrincoSueltoPlugin.pref(this).getString("cfg", "{}")); } catch (Exception e) { Log.w("Brinco", e); }
    if (i != null && GUARDA.equals(i.getAction())) { stopSelf(); return START_NOT_STICKY; }
    aviso(); if (dentro || !Settings.canDrawOverlays(this)) { stopSelf(); return START_NOT_STICKY; }   // volvió a la app antes de que saliera
    if (web == null) sale(); return START_NOT_STICKY;
  }
  private void aviso() {
    if (Build.VERSION.SDK_INT >= 26) getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel(CANAL, txt("canal", "Brinco fuera de la app"), NotificationManager.IMPORTANCE_LOW));
    PendingIntent g = PendingIntent.getService(this, 1, new Intent(this, Flota.class).setAction(GUARDA), PendingIntent.FLAG_IMMUTABLE), a = PendingIntent.getActivity(this, 2, abre(), PendingIntent.FLAG_IMMUTABLE);
    Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CANAL) : new Notification.Builder(this); Notification n = nb.setSmallIcon(R.drawable.brinco_barras).setColor(0xFF73E2A7).setContentTitle(txt("aviso", "Brinco está en tu pantalla")).setContentText(txt("cuerpo", "Toca «Guardar» cuando no lo quieras fuera.")).setContentIntent(a).setOngoing(true).addAction(new Notification.Action.Builder(null, txt("guardar", "Guardar"), g).build()).build();
    if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE); else startForeground(1, n);
  }
  private Intent abre() { Intent i = getPackageManager().getLaunchIntentForPackage(getPackageName()); return (i == null ? new Intent() : i).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); }
  @SuppressWarnings("deprecation") private WindowManager.LayoutParams ventana(int w, int hh, int mas) {
    WindowManager.LayoutParams p = new WindowManager.LayoutParams(w, hh, Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE, WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS | ((getApplicationInfo().flags & ApplicationInfo.FLAG_HARDWARE_ACCELERATED) != 0 ? WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED : 0) | mas, PixelFormat.TRANSLUCENT);
    p.gravity = Gravity.TOP | Gravity.START; if (Build.VERSION.SDK_INT >= 28) p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
    if (Build.VERSION.SDK_INT >= 30) p.setFitInsetsTypes(0); return p;   // el origen es la esquina de la pantalla, no debajo de la barra de arriba
  }
  private void mide() { Point p = new Point(); wm.getDefaultDisplay().getRealSize(p); ancho = p.x; alto = p.y; }

  @SuppressLint({"SetJavaScriptEnabled", "ClickableViewAccessibility"})
  private void sale() {
    yo = this; wm = getSystemService(WindowManager.class); ranura = ViewConfiguration.get(this).getScaledTouchSlop(); mide(); W = dp(132); H = dp(152);
    apagada = !getSystemService(PowerManager.class).isInteractive(); web = new WebView(this); web.resumeTimers(); web.setBackgroundColor(Color.TRANSPARENT); web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false); web.setOverScrollMode(View.OVER_SCROLL_NEVER); web.setContentDescription(txt("desc", "Brinco. Toca para que hable, arrastra para moverlo."));
    web.getSettings().setJavaScriptEnabled(true); web.getSettings().setMediaPlaybackRequiresUserGesture(false); web.getSettings().setAllowFileAccess(false); web.getSettings().setAllowContentAccess(false);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {   // todo sale de la propia app; no hay internet
        String u = r.getUrl().toString(); if (!u.startsWith(CASA)) return new WebResourceResponse("text/plain", "utf-8", 403, "No", null, new ByteArrayInputStream(new byte[0]));
        String f = r.getUrl().getPath().substring(1); try { return new WebResourceResponse(f.endsWith(".js") ? "text/javascript" : f.endsWith(".mp3") ? "audio/mpeg" : "text/html", f.endsWith(".mp3") ? null : "utf-8", getAssets().open("brinco/" + f)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "No", null, new ByteArrayInputStream(new byte[0])); }
      }
      @android.annotation.TargetApi(26) @Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) { Log.w("Brinco", "el teléfono cerró su dibujo"); stopSelf(); return true; }   // sin esto se cerraría la app entera
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
      @Override public void onPageFinished(WebView v, String u) { if (listo) return; listo = true; js("B.config(" + cfg + ")"); luego(); cae(); }
    });
    web.setWebChromeClient(new WebChromeClient() { @Override public boolean onConsoleMessage(ConsoleMessage m) { Log.i("Brinco", m.message() + " " + m.sourceId() + ":" + m.lineNumber()); return true; } });
    web.addJavascriptInterface(new Object() { @JavascriptInterface public void globo(String t) { h.post(() -> conGlobo(t)); } @JavascriptInterface public void di(String t) { h.post(() -> habla(t)); } }, "Nat");
    web.setOnTouchListener(new Dedo());
    pw = ventana(W, H, 0); pw.x = ancho - W - dp(8); pw.y = -H; wm.addView(web, pw); web.loadUrl(CASA + "index.html");
    if (Log.isLoggable("Brinco", Log.DEBUG)) h.post(new Runnable() { @Override public void run() { if (web == null) return; Log.i("Brinco", "POS " + (pw.x + W / 2) + " " + (pw.y + H * 6 / 10)); h.postDelayed(this, 400); } });   // solo para las pruebas
    IntentFilter f = new IntentFilter(Intent.ACTION_SCREEN_OFF); f.addAction(Intent.ACTION_SCREEN_ON); registerReceiver(pantalla, f);
  }
  private void js(String s) { if (web != null && listo) web.evaluateJavascript(s, null); }

  // ---------- la voz del teléfono, para quien la eligió o usa la app en otro idioma ----------
  private void habla(String t) {
    if (web == null) return; if (tts == null) { tts = new TextToSpeech(this, ok -> h.post(() -> { ttsListo = ok == TextToSpeech.SUCCESS; if (ttsListo) { tts.setLanguage(Locale.forLanguageTag(cfg.optString("voz", "es-US"))); suelta(t); } })); tts.setOnUtteranceProgressListener(new UtteranceProgressListener() { @Override public void onStart(String i) {} @Override public void onDone(String i) {} @Override public void onError(String i) {} }); }
    else suelta(t);
  }
  private void suelta(String t) { if (ttsListo && web != null) tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, "b"); }
  private void callaTts() { if (tts != null && ttsListo) tts.stop(); }

  // ---------- moverse ----------
  private void pon(float x, float y) { if (web == null) return; pw.x = Math.round(Math.max(-W * .25f, Math.min(ancho - W * .75f, x))); pw.y = Math.round(Math.max(-H, Math.min(alto - H - dp(12), y))); wm.updateViewLayout(web, pw); if (globo != null) junto(); }
  private void para() { if (va != null) { va.cancel(); va = null; } }
  private void anima(long ms, android.animation.TimeInterpolator t, java.util.function.Consumer<Float> f) { para(); va = ValueAnimator.ofFloat(0, 1); va.setDuration(ms); if (t != null) va.setInterpolator(t); va.addUpdateListener(a -> f.accept((Float) a.getAnimatedValue())); va.start(); }
  private void cae() { float y1 = alto * .62f; anima(900, new android.view.animation.BounceInterpolator(), t -> pon(pw.x, -H + (y1 + H) * t)); h.postDelayed(() -> js("B.llega()"), 950); luego(); }
  private void luego() { h.removeCallbacks(pasea); if (web != null && !apagada && cfg.optBoolean("paseo", true)) h.postDelayed(pasea, 9000 + (long) (Math.random() * 14000)); }
  // un paseo: de uno a tres brincos hacia donde haya sitio
  private void paseo() {
    if (web == null || coge || globo != null) { luego(); return; } int n = 1 + (int) (Math.random() * 3), d = pw.x + W / 2 < ancho * .3 ? 1 : pw.x + W / 2 > ancho * .7 ? -1 : Math.random() < .5 ? 1 : -1;
    for (int i = 0; i < n; i++) h.postDelayed(() -> brinco(d), i * 2650L); h.postDelayed(this::luego, n * 2650L);
  }
  private void brinco(int d) { if (web == null || coge || globo != null) return; js("B.haz('normal');B.salta()"); h.postDelayed(() -> { if (web == null || coge || globo != null) return; float x0 = pw.x, y0 = pw.y, dx = d * dp(74); anima(720, null, t -> pon(x0 + dx * t, y0 - (float) Math.sin(Math.PI * t) * dp(20))); }, 480); }

  private class Dedo implements View.OnTouchListener {
    float x0, y0; int px, py; VelocityTracker v;
    @SuppressLint("ClickableViewAccessibility") @Override public boolean onTouch(View w, MotionEvent e) {
      MotionEvent r = MotionEvent.obtain(e); r.setLocation(e.getRawX(), e.getRawY()); if (v == null) v = VelocityTracker.obtain(); v.addMovement(r); r.recycle(); float dx = e.getRawX() - x0, dy = e.getRawY() - y0;
      switch (e.getActionMasked()) {
        case MotionEvent.ACTION_DOWN: para(); x0 = e.getRawX(); y0 = e.getRawY(); px = pw.x; py = pw.y; coge = false; return true;
        case MotionEvent.ACTION_MOVE: if (!coge && Math.hypot(dx, dy) > ranura) { coge = true; sinGlobo(); js("B.calla();B.agarra()"); callaTts(); conMeta(); } if (coge) { pon(px + dx, py + dy); cerca(); } return true;
        case MotionEvent.ACTION_UP: v.computeCurrentVelocity(1000); float vx = v.getXVelocity(), vy = v.getYVelocity(); v.recycle(); v = null;
          if (!coge) { if (globo != null) { js("B.calla()"); callaTts(); sinGlobo(); } else js("B.toca()"); luego(); return true; }
          coge = false; boolean g = encima; sinMeta(); if (g) { stopSelf(); return true; }
          js("B.suelta()"); float a = pw.x, b = pw.y, fx = vx * .16f, fy = vy * .16f; if (Math.hypot(vx, vy) > dp(250)) anima(420, new DecelerateInterpolator(1.8f), t -> pon(a + fx * t, Math.max(dp(24), b + fy * t))); else pon(a, Math.max(dp(24), b)); luego(); return true;
        case MotionEvent.ACTION_CANCEL: if (v != null) { v.recycle(); v = null; } coge = false; sinMeta(); luego(); return true;
      }
      return true;
    }
  }

  // ---------- su globo ----------
  private GradientDrawable caja(int c, int borde, float r) { GradientDrawable g = new GradientDrawable(); g.setColor(c); g.setCornerRadius(dp(r)); if (borde != 0) g.setStroke(dp(1), borde); return g; }
  private void conGlobo(String t) {
    if (web == null) return; sinGlobo(); globo = new LinearLayout(this); globo.setOrientation(LinearLayout.VERTICAL); globo.setBackground(caja(0xFF16211F, 0xFF3F7F64, 18)); globo.setPadding(dp(14), dp(11), dp(14), dp(9));
    dice = new TextView(this); dice.setText(t); dice.setTextColor(Color.WHITE); dice.setTextSize(15); dice.setMaxWidth(dp(230)); dice.setLineSpacing(0, 1.1f); globo.addView(dice, new LinearLayout.LayoutParams(-2, -2));
    Button b = new Button(this); b.setText(txt("abrir", "Abrir Ímpetu")); b.setAllCaps(false); b.setTextSize(14); b.setTextColor(0xFF73E2A7); b.setBackground(null); b.setMinHeight(0); b.setMinimumHeight(0); b.setMinWidth(0); b.setMinimumWidth(0); b.setPadding(0, dp(9), dp(12), dp(5));
    b.setOnClickListener(x -> { js("B.calla()"); sinGlobo(); try { startActivity(abre()); } catch (Exception e) { Log.w("Brinco", e); } }); globo.addView(b, new LinearLayout.LayoutParams(-2, -2));
    globo.measure(View.MeasureSpec.makeMeasureSpec(ancho - dp(24), View.MeasureSpec.AT_MOST), View.MeasureSpec.UNSPECIFIED); pg = ventana(globo.getMeasuredWidth(), globo.getMeasuredHeight(), 0); sitio(); wm.addView(globo, pg); globo.setAlpha(0); globo.animate().alpha(1).setDuration(160);
    if (Log.isLoggable("Brinco", Log.DEBUG)) Log.i("Brinco", "ABRIR " + (pg.x + dp(56)) + " " + (pg.y + pg.height - dp(24)));
    h.removeCallbacks(quita); h.postDelayed(quita, 6500);
  }
  private void sitio() { int gw = pg.width, gh = pg.height, y = pw.y + dp(22) - gh; pg.x = Math.max(dp(8), Math.min(ancho - gw - dp(8), pw.x + W / 2 - gw / 2)); pg.y = y < dp(48) ? pw.y + H : y; }
  private void junto() { sitio(); wm.updateViewLayout(globo, pg); }
  private void sinGlobo() { h.removeCallbacks(quita); if (globo != null) { wm.removeView(globo); globo = null; } }

  // ---------- el sitio para guardarlo ----------
  private void conMeta() { sinMeta(); meta = new TextView(this); meta.setText(txt("guardar", "Guardar")); meta.setTextColor(Color.WHITE); meta.setTextSize(15); meta.setGravity(Gravity.CENTER); meta.setBackground(caja(0xE616211F, 0xFF73E2A7, 26)); pm = ventana(dp(150), dp(52), WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE); pm.x = (ancho - pm.width) / 2; pm.y = alto - dp(120); wm.addView(meta, pm); encima = false; }
  private void cerca() { if (meta == null) return; boolean d = Math.abs(pw.x + W / 2 - ancho / 2) < dp(95) && pw.y + H * .75f > pm.y - dp(30); if (d == encima) return; encima = d; meta.setBackground(caja(d ? 0xFFE8552B : 0xE616211F, d ? 0xFFFFAE8C : 0xFF73E2A7, 26)); meta.setText(d ? txt("aqui", "Suéltalo aquí") : txt("guardar", "Guardar")); }
  private void sinMeta() { if (meta != null) { wm.removeView(meta); meta = null; } encima = false; }

  @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); if (web == null) return; para(); mide(); pon(pw.x, pw.y); }
  @Override public void onDestroy() {
    h.removeCallbacksAndMessages(null); para(); if (web != null) { sinGlobo(); sinMeta(); unregisterReceiver(pantalla); wm.removeView(web); web.destroy(); web = null; } if (tts != null) { tts.shutdown(); tts = null; } yo = null; super.onDestroy();
  }
}
