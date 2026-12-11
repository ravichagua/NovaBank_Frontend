const { AndroidConfig, withAndroidManifest } = require('expo/config-plugins');

module.exports = ({ config }) => {
  if (process.env.NOVABANK_RELEASE === '1') {
    let apiUrl;
    try {
      apiUrl = new URL(process.env.EXPO_PUBLIC_API_URL);
    } catch {
      throw new Error('Configura EXPO_PUBLIC_API_URL antes de compilar NovaBank.');
    }
    if (apiUrl.protocol !== 'https:' || apiUrl.username || apiUrl.password || apiUrl.search || apiUrl.hash) {
      throw new Error('Configura EXPO_PUBLIC_API_URL como una dirección HTTPS sin credenciales, consultas ni fragmentos.');
    }
    config = withAndroidManifest(config, (mod) => {
      const app = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
      app.$['android:usesCleartextTraffic'] = 'false';
      app.$['android:allowBackup'] = 'false';
      return mod;
    });
  }
  return config;
};
