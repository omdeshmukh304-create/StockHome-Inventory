import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.inventorymanager.stockroom',
  appName: 'stockroom',
  webDir: 'www',
  server: {
    url: 'https://stock-home-inventory-9rj1.vercel.app/',
    cleartext: false
  }
};

export default config;