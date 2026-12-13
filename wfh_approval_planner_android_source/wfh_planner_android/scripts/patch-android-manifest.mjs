import fs from 'node:fs';
import path from 'node:path';

const manifestPath = path.resolve('android/app/src/main/AndroidManifest.xml');
if (!fs.existsSync(manifestPath)) {
  console.error('AndroidManifest.xml not found. Run npx cap add android first.');
  process.exit(1);
}
let xml = fs.readFileSync(manifestPath, 'utf8');
const permissions = [
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.SCHEDULE_EXACT_ALARM',
  'android.permission.RECEIVE_BOOT_COMPLETED',
  'android.permission.VIBRATE'
];
for (const permission of permissions) {
  const tag = '<uses-permission android:name="' + permission + '" />';
  if (!xml.includes(permission)) {
    const appIndex = xml.indexOf('<application');
    if (appIndex < 0) throw new Error('Could not find application element in AndroidManifest.xml');
    xml = xml.slice(0, appIndex) + '    ' + tag + '\n    ' + xml.slice(appIndex);
  }
}
fs.writeFileSync(manifestPath, xml);
console.log('Android notification, exact alarm, reboot and vibration permissions verified.');
