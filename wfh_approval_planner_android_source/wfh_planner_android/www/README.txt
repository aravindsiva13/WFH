WFH APPROVAL PLANNER v1.6 — SETUP
1. Upload the contents of this folder to a static HTTPS host (GitHub Pages, Netlify or Cloudflare Pages).
2. Open the hosted URL in Chrome/Edge on Android and choose Install app from the browser menu.
3. After first load, the service worker caches the app shell for offline reopening.
4. Data is stored in the current browser profile. Export backups regularly.
5. Use Settings > Export plan to calendar (.ics) to import milestones into Google Calendar, Apple Calendar or Outlook.

NOTIFICATION LIMIT: Scheduled reminders work while the page is active. The service worker can display a push notification when a push event is delivered, but this package has no push server, VAPID keys, subscription storage or scheduler. It cannot wake itself to send timed alerts while the browser is closed.
HAPTICS: Uses navigator.vibrate where supported; native Android haptics are not bundled.
CALENDAR: .ics export is implemented. Google Calendar API OAuth integration is not configured.
SYNC: No cloud sync; use export/import backups to move data between devices.
