import { Capacitor, registerPlugin } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Browser } from '@capacitor/browser';

const WFHMedia = registerPlugin('WFHMedia');
window.WFHNative = {
  isNative: Capacitor.isNativePlatform(),
  LocalNotifications,
  Media: WFHMedia,
  async openUrl(url) {
    if (Capacitor.isNativePlatform()) return Browser.open({ url, presentationStyle: 'fullscreen' });
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};
