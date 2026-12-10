import { jest } from '@jest/globals';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn<() => Promise<string | null>>().mockResolvedValue(null),
    setItem: jest.fn<() => Promise<void>>().mockResolvedValue(undefined),
    removeItem: jest.fn<() => Promise<void>>().mockResolvedValue(undefined),
  },
}));

jest.mock('expo-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    LinearGradient: ({ children, ...props }: { children?: React.ReactNode }) => React.createElement(View, props, children),
  };
});

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: require('react').useEffect,
  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
  }),
}));

jest.mock('expo-haptics', () => ({
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
  impactAsync: jest.fn<() => Promise<void>>().mockResolvedValue(undefined),
}));

jest.mock('expo-camera', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    CameraView: ({ onBarcodeScanned }: { onBarcodeScanned?: (result: { data: string }) => void }) =>
      React.createElement(View, { testID: 'camera-view', onBarcodeScanned }),
    useCameraPermissions: () => [{ granted: false }, jest.fn()],
    scanFromURLAsync: jest.fn<() => Promise<unknown[]>>().mockResolvedValue([]),
  };
});

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn<() => Promise<{ granted: boolean }>>().mockResolvedValue({ granted: true }),
  launchImageLibraryAsync: jest.fn<() => Promise<{ canceled: boolean; assets: never[] }>>().mockResolvedValue({ canceled: true, assets: [] }),
}));

jest.mock('react-native-qrcode-svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  return ({ value }: { value: string }) => React.createElement(View, { testID: 'qr-code', accessibilityLabel: value });
});

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    MaterialIcons: ({ name }: { name: string }) => React.createElement(Text, null, name),
  };
});
