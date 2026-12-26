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
