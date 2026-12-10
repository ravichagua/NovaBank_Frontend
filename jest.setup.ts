import { cleanup } from '@testing-library/react-native';
import { Animated } from 'react-native';

function enableActEnvironment() {
  Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
    configurable: true,
    get: () => true,
    set: () => {
      // ignore attempts to disable it
    },
  });
}

enableActEnvironment();

beforeEach(() => {
  enableActEnvironment();
  jest.clearAllMocks();
});

afterEach(() => {
  cleanup();
});

Animated.loop = jest.fn(() => ({
  start: jest.fn(),
  stop: jest.fn(),
  reset: jest.fn(),
})) as unknown as typeof Animated.loop;

jest.spyOn(Animated, 'timing').mockImplementation((() => ({
  start: jest.fn((cb?: (result: { finished: boolean }) => void) => {
    if (cb) cb({ finished: true });
  }),
  stop: jest.fn(),
  reset: jest.fn(),
})) as unknown as typeof Animated.timing);

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'Light', Medium: 'Medium', Heavy: 'Heavy' },
}));

jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(() => Promise.resolve(false)),
  isEnrolledAsync: jest.fn(() => Promise.resolve(false)),
  authenticateAsync: jest.fn(() => Promise.resolve({ success: false })),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
  getAllKeys: jest.fn(() => Promise.resolve([])),
  multiGet: jest.fn(() => Promise.resolve([])),
  multiSet: jest.fn(() => Promise.resolve()),
  multiRemove: jest.fn(() => Promise.resolve()),
}));

jest.mock('./src/componentes/Icono', () => {
  const React = require('react');
  const { Text, View } = require('react-native');
  const MockIcono = ({ name }: { name: string }) =>
    React.createElement(View, { accessibilityLabel: `icon-${name}` }, React.createElement(Text, null, name));
  return { __esModule: true, default: MockIcono, simboloAGlifo: (n: string) => n };
});

jest.mock('./src/libreria/tokensSeguros', () => ({
  obtenerUltimaCuenta: jest.fn(() => Promise.resolve(null)),
  limpiaUltimaCuenta: jest.fn(() => Promise.resolve()),
  limpiarUltimaCuenta: jest.fn(() => Promise.resolve()),
}));
