package co.impetu.suelto;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import android.util.Log;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/** El puente con la app: si la persona lo activó y dio el permiso, Brinco sale al dejar la app y se guarda al volver. */
@CapacitorPlugin(name = "BrincoSuelto", permissions = @Permission(alias = "avisos", strings = { Manifest.permission.POST_NOTIFICATIONS }))
public class BrincoSueltoPlugin extends Plugin {
  static SharedPreferences pref(Context c) { return c.getSharedPreferences("brinco_suelto", Context.MODE_PRIVATE); }
  private boolean puede() { return Settings.canDrawOverlays(getContext()); }
  private JSObject como() { return new JSObject().put("permiso", puede()).put("activo", pref(getContext()).getBoolean("activo", false)).put("fuera", Flota.yo != null); }

  @PluginMethod public void estado(PluginCall c) { c.resolve(como()); }

  /** Lleva a «Mostrar sobre otras apps» y responde cuando la persona vuelve. */
  @PluginMethod public void permiso(PluginCall c) {
    if (puede()) { c.resolve(como()); return; }
    try { startActivityForResult(c, new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getContext().getPackageName())), "volvio"); }
    catch (Exception e) { startActivityForResult(c, new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION), "volvio"); }
  }
  @ActivityCallback private void volvio(PluginCall c, ActivityResult r) { if (c != null) c.resolve(como()); }

  /** El aviso fijo con «Guardar» (Android 13 o más). Si dice que no, Brinco sale igual. */
  @PluginMethod public void avisos(PluginCall c) {
    if (Build.VERSION.SDK_INT < 33 || getPermissionState("avisos") == PermissionState.GRANTED) { c.resolve(como()); return; }
    getActivity().getWindow().getDecorView().postDelayed(() -> requestPermissionForAlias("avisos", c, "contesto"), 700);   // recién vuelta de los ajustes, Android descarta la pregunta sin mostrarla
  }
  @PermissionCallback private void contesto(PluginCall c) { c.resolve(como()); }

  /** activo: sale o no al dejar la app. cfg: voz, idioma, frases, recordatorios y letreros, en JSON. */
  @PluginMethod public void ajusta(PluginCall c) {
    SharedPreferences.Editor e = pref(getContext()).edit(); Boolean a = c.getBoolean("activo"); JSObject o = c.getObject("cfg");
    if (a != null) e.putBoolean("activo", a); if (o != null) e.putString("cfg", o.toString()); e.apply(); c.resolve(como());
  }

  @Override protected void handleOnStart() { Flota.dentro = true; if (Flota.yo != null) Flota.yo.stopSelf(); }
  @Override protected void handleOnStop() {
    if (getActivity().isChangingConfigurations()) return; Flota.dentro = false; Context x = getContext();
    if (!pref(x).getBoolean("activo", false) || !puede() || !x.getSystemService(PowerManager.class).isInteractive()) return;
    try { Intent i = new Intent(x, Flota.class); if (Build.VERSION.SDK_INT >= 26) x.startForegroundService(i); else x.startService(i); } catch (Exception e) { Log.w("Brinco", "no salió", e); }
  }
}
