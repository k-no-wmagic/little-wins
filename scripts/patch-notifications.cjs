const fs = require('fs');
const file = 'node_modules/@capacitor/local-notifications/android/src/main/kotlin/com/capacitorjs/plugins/localnotifications/LocalNotificationManager.kt';
let code = fs.readFileSync(file, 'utf8');
if (!code.includes('WinActionReceiver')) {
  const original = /val actionPendingIntent = PendingIntent\.getActivity\(\s*context,\s*id \+ \(notificationAction\.id\?\.hashCode\(\) \?: 0\),\s*actionIntent,\s*flags\s*\)/;
  if (!original.test(code)) throw new Error('Notification plugin changed; update scripts/patch-notifications.cjs');
  code = code.replace(original, `val requestCode = id + (notificationAction.id?.hashCode() ?: 0)
                val actionPendingIntent = if (actionTypeId == "task-actions") {
                    actionIntent.setClassName(context.packageName, "com.littlewins.app.WinActionReceiver")
                    actionIntent.flags = 0
                    PendingIntent.getBroadcast(context, requestCode, actionIntent, flags)
                } else {
                    PendingIntent.getActivity(context, requestCode, actionIntent, flags)
                }`);
  fs.writeFileSync(file, code);
}

let kotlin = fs.readFileSync(file, 'utf8');
if (!kotlin.includes('emojiBitmap')) {
  const icon = 'mBuilder.setLargeIcon(localNotification.resolveLargeIcon(context))';
  if (!kotlin.includes(icon)) throw new Error('Notification plugin changed; update the emoji patch');
  kotlin = kotlin.replace(icon, `val emoji = try {
            org.json.JSONObject(localNotification.source ?: "{}").optJSONObject("extra")?.optString("emoji").orEmpty()
        } catch (e: org.json.JSONException) { "" }
        val emojiBitmap = if (emoji.isEmpty()) null else android.graphics.Bitmap.createBitmap(128, 128, android.graphics.Bitmap.Config.ARGB_8888).also {
            val paint = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG)
            paint.textSize = 100f
            paint.textAlign = android.graphics.Paint.Align.CENTER
            android.graphics.Canvas(it).drawText(emoji, 64f, 64f - (paint.ascent() + paint.descent()) / 2, paint)
        }
        mBuilder.setLargeIcon(emojiBitmap ?: localNotification.resolveLargeIcon(context))`);
  fs.writeFileSync(file, kotlin);
}
