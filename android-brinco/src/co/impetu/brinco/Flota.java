package co.impetu.brinco;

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
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Point;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.provider.Settings;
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

/** Brinco encima de las otras apps: una ventana transparente del tamaño del robot, su globo y el sitio para guardarlo. */
public class Flota extends Service {
  static Flota yo;
  private static final String CASA = "https://brinco.local/", CANAL = "brinco", GUARDA = "guarda", APP = "https://fabianalfaro2003-ux.github.io/saltolab/";
  private WindowManager wm; private WebView web; private LinearLayout globo; private TextView dice, meta;
  private WindowManager.LayoutParams pw, pg, pm; private int W, H, ancho, alto, ranura; private boolean listo, coge, dentro, apagada; private ValueAnimator va;
  private final Handler h = new Handler(Looper.getMainLooper());
  private final Runnable quita = this::sinGlobo, pasea = this::paseo;
  private final BroadcastReceiver pantalla = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent i) { apagada = Intent.ACTION_SCREEN_OFF.equals(i.getAction()); if (web == null) return; if (apagada) { js("B.calla()"); sinGlobo(); h.removeCallbacks(pasea); web.onPause(); } else { web.onResume(); luego(); } } };

  @Override public IBinder onBind(Intent i) { return null; }
  private int dp(float v) { return Math.round(v * getResources().getDisplayMetrics().density); }
  private SharedPreferences pref() { return getSharedPreferences("b", MODE_PRIVATE); }

  @Override public int onStartCommand(Intent i, int f, int id) {
    if (i != null && GUARDA.equals(i.getAction())) { stopSelf(); return START_NOT_STICKY; }
    aviso(); if (!Settings.canDrawOverlays(this)) { stopSelf(); return START_NOT_STICKY; }
    if (web == null) sale(); return START_NOT_STICKY;
  }
  private void aviso() {
    NotificationManager nm = getSystemService(NotificationManager.class); nm.createNotificationChannel(new NotificationChannel(CANAL, "Brinco fuera de la app", NotificationManager.IMPORTANCE_LOW));
    PendingIntent g = PendingIntent.getService(this, 1, new Intent(this, Flota.class).setAction(GUARDA), PendingIntent.FLAG_IMMUTABLE), a = PendingIntent.getActivity(this, 2, new Intent(this, Inicio.class), PendingIntent.FLAG_IMMUTABLE);
    Notification n = new Notification.Builder(this, CANAL).setSmallIcon(R.drawable.barras).setColor(0xFF73E2A7).setContentTitle("Brinco está en tu pantalla").setContentText("Toca «Guardar» cuando no lo quieras fuera.").setContentIntent(a).setOngoing(true).addAction(new Notification.Action.Builder(null, "Guardar", g).build()).build();
    if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE); else startForeground(1, n);
  }
  private WindowManager.LayoutParams ventana(int w, int hh, int mas) {
    WindowManager.LayoutParams p = new WindowManager.LayoutParams(w, hh, WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY, WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS | WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED | mas, PixelFormat.TRANSLUCENT);
    p.gravity = Gravity.TOP | Gravity.START; return p;
  }
  private void mide() { Point p = new Point(); wm.getDefaultDisplay().getRealSize(p); ancho = p.x; alto = p.y; }

  @SuppressLint({"SetJavaScriptEnabled", "ClickableViewAccessibility"})
  private void sale() {
    yo = this; wm = getSystemService(WindowManager.class); ranura = ViewConfiguration.get(this).getScaledTouchSlop(); mide(); W = dp(132); H = dp(152);
    web = new WebView(this); web.setBackgroundColor(Color.TRANSPARENT); web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false); web.setOverScrollMode(View.OVER_SCROLL_NEVER); web.setContentDescription("Brinco. Toca para que hable, arrastra para moverlo.");
    web.getSettings().setJavaScriptEnabled(true); web.getSettings().setMediaPlaybackRequiresUserGesture(false); web.getSettings().setAllowFileAccess(false); web.getSettings().setAllowContentAccess(false);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {   // todo sale de la propia app; no hay internet
        String u = r.getUrl().toString(); if (!u.startsWith(CASA)) return new WebResourceResponse("text/plain", "utf-8", 403, "No", null, new ByteArrayInputStream(new byte[0]));
        String f = r.getUrl().getPath().substring(1); try { return new WebResourceResponse(f.endsWith(".js") ? "text/javascript" : f.endsWith(".mp3") ? "audio/mpeg" : "text/html", f.endsWith(".mp3") ? null : "utf-8", getAssets().open(f)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "No", null, new ByteArrayInputStream(new byte[0])); }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
      @Override public void onPageFinished(WebView v, String u) { if (listo) return; listo = true; ajustes(); cae(); }
    });
    web.setWebChromeClient(new WebChromeClient() { @Override public boolean onConsoleMessage(ConsoleMessage m) { Log.i("Brinco", m.message() + " " + m.sourceId() + ":" + m.lineNumber()); return true; } });
    web.addJavascriptInterface(new Object() { @JavascriptInterface public void globo(String t) { h.post(() -> conGlobo(t)); } }, "Nat");
    web.setOnTouchListener(new Dedo());
    pw = ventana(W, H, 0); pw.x = ancho - W - dp(8); pw.y = -H; wm.addView(web, pw); web.loadUrl(CASA + "index.html");
    IntentFilter f = new IntentFilter(Intent.ACTION_SCREEN_OFF); f.addAction(Intent.ACTION_SCREEN_ON); registerReceiver(pantalla, f);
  }
  private void js(String s) { if (web != null && listo) web.evaluateJavascript(s, null); }
  void ajustes() { js("B.voz(" + pref().getBoolean("voz", true) + ")"); luego(); }

  // ---------- moverse ----------
  private void pon(float x, float y) { if (web == null) return; pw.x = Math.round(Math.max(-W * .25f, Math.min(ancho - W * .75f, x))); pw.y = Math.round(Math.max(-H, Math.min(alto - H - dp(12), y))); wm.updateViewLayout(web, pw); if (globo != null) junto(); }
  private void para() { if (va != null) { va.cancel(); va = null; } }
  private void anima(long ms, android.animation.TimeInterpolator t, java.util.function.Consumer<Float> f) { para(); va = ValueAnimator.ofFloat(0, 1); va.setDuration(ms); if (t != null) va.setInterpolator(t); va.addUpdateListener(a -> f.accept((Float) a.getAnimatedValue())); va.start(); }
  private void cae() { float y1 = alto * .62f; anima(900, new android.view.animation.BounceInterpolator(), t -> pon(pw.x, -H + (y1 + H) * t)); h.postDelayed(() -> js("B.llega()"), 950); luego(); }
  private void luego() { h.removeCallbacks(pasea); if (web != null && Log.isLoggable("Brinco", Log.DEBUG)) Log.i("Brinco", "POS " + (pw.x + W / 2) + " " + (pw.y + H * 6 / 10)); if (web != null && !apagada && pref().getBoolean("paseo", true)) h.postDelayed(pasea, 9000 + (long) (Math.random() * 14000)); }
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
        case MotionEvent.ACTION_MOVE: if (!coge && Math.hypot(dx, dy) > ranura) { coge = true; sinGlobo(); js("B.calla();B.agarra()"); conMeta(); } if (coge) { pon(px + dx, py + dy); cerca(); } return true;
        case MotionEvent.ACTION_UP: v.computeCurrentVelocity(1000); float vx = v.getXVelocity(), vy = v.getYVelocity(); v.recycle(); v = null;
          if (!coge) { if (globo != null) { js("B.calla()"); sinGlobo(); } else js("B.toca()"); luego(); return true; }
          coge = false; boolean g = dentro; sinMeta(); if (g) { stopSelf(); return true; }
          js("B.suelta()"); float a = pw.x, b = pw.y, fx = vx * .16f, fy = vy * .16f; if (Math.hypot(vx, vy) > dp(250)) anima(420, new DecelerateInterpolator(1.8f), t -> pon(a + fx * t, Math.max(0, b + fy * t))); else pon(a, Math.max(0, b)); luego(); return true;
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
    Button b = new Button(this); b.setText("Abrir Ímpetu"); b.setAllCaps(false); b.setTextSize(14); b.setTextColor(0xFF73E2A7); b.setBackground(null); b.setMinHeight(0); b.setMinimumHeight(0); b.setMinWidth(0); b.setMinimumWidth(0); b.setPadding(0, dp(9), dp(12), dp(5));
    b.setOnClickListener(x -> { js("B.calla()"); sinGlobo(); try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(APP)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { Log.w("Brinco", e); } }); globo.addView(b, new LinearLayout.LayoutParams(-2, -2));
    globo.measure(View.MeasureSpec.makeMeasureSpec(ancho - dp(24), View.MeasureSpec.AT_MOST), View.MeasureSpec.UNSPECIFIED); pg = ventana(globo.getMeasuredWidth(), globo.getMeasuredHeight(), 0); sitio(); wm.addView(globo, pg); globo.setAlpha(0); globo.animate().alpha(1).setDuration(160);
    h.removeCallbacks(quita); h.postDelayed(quita, 6500);
  }
  private void sitio() { int gw = pg.width, gh = pg.height, y = pw.y + dp(22) - gh; pg.x = Math.max(dp(8), Math.min(ancho - gw - dp(8), pw.x + W / 2 - gw / 2)); pg.y = y < dp(30) ? pw.y + H : y; }
  private void junto() { sitio(); wm.updateViewLayout(globo, pg); }
  private void sinGlobo() { h.removeCallbacks(quita); if (globo != null) { wm.removeView(globo); globo = null; } }

  // ---------- el sitio para guardarlo ----------
  private void conMeta() { sinMeta(); meta = new TextView(this); meta.setText("Guardar"); meta.setTextColor(Color.WHITE); meta.setTextSize(15); meta.setGravity(Gravity.CENTER); meta.setBackground(caja(0xE616211F, 0xFF73E2A7, 26)); pm = ventana(dp(150), dp(52), WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE); pm.x = (ancho - pm.width) / 2; pm.y = alto - dp(120); wm.addView(meta, pm); dentro = false; }
  private void cerca() { if (meta == null) return; boolean d = Math.abs(pw.x + W / 2 - ancho / 2) < dp(95) && pw.y + H * .75f > pm.y - dp(30); if (d == dentro) return; dentro = d; meta.setBackground(caja(d ? 0xFFE8552B : 0xE616211F, d ? 0xFFFFAE8C : 0xFF73E2A7, 26)); meta.setText(d ? "Suéltalo aquí" : "Guardar"); }
  private void sinMeta() { if (meta != null) { wm.removeView(meta); meta = null; } dentro = false; }

  @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); if (web == null) return; para(); mide(); pon(pw.x, pw.y); }
  @Override public void onDestroy() {
    h.removeCallbacksAndMessages(null); para(); if (web != null) { sinGlobo(); sinMeta(); unregisterReceiver(pantalla); wm.removeView(web); web.destroy(); web = null; } yo = null; super.onDestroy();
  }
}
