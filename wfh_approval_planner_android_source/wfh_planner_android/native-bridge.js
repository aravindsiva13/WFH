import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Browser } from '@capacitor/browser';

window.WFHNative = {
  isNative: Capacitor.isNativePlatform(),
  LocalNotifications,
  async openUrl(url) {
    if (Capacitor.isNativePlatform()) {
      return Browser.open({ url, presentationStyle: 'fullscreen' });
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};
