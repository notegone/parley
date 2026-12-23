package app.parley;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.util.Calendar;

/** One quiet notification a day. Its text never includes anything you wrote. */
public class Reminder extends BroadcastReceiver {
    static final String FIRE = "app.parley.REMIND", CH = "daily";

    static void schedule(Context c) {
        SharedPreferences p = c.getSharedPreferences("shell", Context.MODE_PRIVATE);
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = PendingIntent.getBroadcast(c, 1, new Intent(c, Reminder.class).setAction(FIRE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(pi);
        if (!p.getBoolean("on", false)) return;
        Calendar t = Calendar.getInstance();
        t.set(Calendar.HOUR_OF_DAY, p.getInt("h", 20)); t.set(Calendar.MINUTE, p.getInt("m", 0)); t.set(Calendar.SECOND, 0);
        if (t.getTimeInMillis() <= System.currentTimeMillis() + 1000) t.add(Calendar.DAY_OF_YEAR, 1);
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), pi); // one-shot; re-armed each day so clock changes don't drift
    }

    @Override public void onReceive(Context c, Intent i) {
        if (FIRE.equals(i.getAction())) try { show(c); } catch (Exception e) { /* a missed reminder is harmless */ }
        schedule(c);
    }

    @SuppressWarnings("deprecation")
    private void show(Context c) throws Exception {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder b = new Notification.Builder(c);
        if (Build.VERSION.SDK_INT >= 26) { // by reflection: this project compiles against API 23
            Class<?> k = Class.forName("android.app.NotificationChannel");
            Object ch = k.getConstructor(String.class, CharSequence.class, int.class).newInstance(CH, "Daily reminder", 3);
            NotificationManager.class.getMethod("createNotificationChannel", k).invoke(nm, ch);
            Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, CH);
        }
        PendingIntent open = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        nm.notify(1, b.setSmallIcon(R.mipmap.ic_note).setContentTitle("Who’s here right now?").setContentText("Two minutes with Parley").setContentIntent(open).setAutoCancel(true).build());
    }
}
