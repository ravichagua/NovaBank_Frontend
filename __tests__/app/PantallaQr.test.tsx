import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaQr from '../../src/pantallas/app/PantallaQr';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockNavigate = jest.fn();
const mockEstado = crearEstadoAppMock();
const mockRequestPermission = jest.fn(async () => ({ granted: true }));

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, goBack: jest.fn() }),
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

jest.mock('expo-camera', () => ({
  CameraView: () => null,
  useCameraPermissions: () => [{ granted: false }, mockRequestPermission],
  scanFromURLAsync: jest.fn(async () => []),
}));

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(async () => ({ granted: false })),
  launchImageLibraryAsync: jest.fn(async () => ({ canceled: true })),
}));

jest.mock('react-native-qrcode-svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  return ({ value }: { value: string }) => React.createElement(View, { accessibilityLabel: `qr-${value}` });
});

describe('<PantallaQr />', () => {
  test('muestra tabs y pide cámara', async () => {
    await renderConProveedores(<PantallaQr />);
    expect(await screen.findByText('Escanear')).toBeTruthy();
    expect(screen.getByText('Mi QR')).toBeTruthy();
    expect(screen.getByText(/Activa la cámara/)).toBeTruthy();
    expect(screen.getByText('Activar cámara')).toBeTruthy();
  });

  test('tab Mi QR muestra cuenta', async () => {
    await renderConProveedores(<PantallaQr />);
    fireEvent.press(await screen.findByText('Mi QR'));
    expect(await screen.findByText('Ana Torres')).toBeTruthy();
    expect(screen.getByText(/Cuenta /)).toBeTruthy();
  });

  test('abre hoja código manual', async () => {
    await renderConProveedores(<PantallaQr />);
    fireEvent.press(await screen.findByText('Código'));
    expect(await screen.findByText('Pagar con QR')).toBeTruthy();
    expect(screen.getByText('Monto a pagar')).toBeTruthy();
  });

  test('lista pagos QR recientes', async () => {
    await renderConProveedores(<PantallaQr />);
    expect(await screen.findByText('Últimos pagos QR')).toBeTruthy();
    expect(screen.getByText('Pago QR Café')).toBeTruthy();
  });
});
