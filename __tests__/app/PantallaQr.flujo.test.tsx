import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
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
  useCameraPermissions: () => [{ granted: true }, mockRequestPermission],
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

describe('<PantallaQr /> flujo pago', () => {
  test('con cámara concedida muestra pista', async () => {
    await renderConProveedores(<PantallaQr />);
    expect(await screen.findByText(/Apunta al QR/)).toBeTruthy();
  });

  test('pago manual confirma', async () => {
    mockEstado.pagarQr.mockResolvedValue({
      ok: true,
      receipt: { transactionId: 'q1', merchant: 'Café', amount: 12, createdAt: new Date().toISOString() },
    });
    await renderConProveedores(<PantallaQr />);
    fireEvent.press(await screen.findByText('Código'));
    expect(await screen.findByText('Pagar con QR')).toBeTruthy();
    fireEvent.changeText(screen.getByPlaceholderText('0.00'), '12');
    expect(await screen.findByDisplayValue('12')).toBeTruthy();
    fireEvent.press(screen.getByText('Confirmar pago'));
    await waitFor(() => expect(mockEstado.pagarQr).toHaveBeenCalled());
    expect(await screen.findByText('Pago realizado')).toBeTruthy();
  });

  test('galería sin permiso muestra error', async () => {
    await renderConProveedores(<PantallaQr />);
    fireEvent.press(await screen.findByText('Desde galería'));
    expect(await screen.findByText(/Necesitamos acceso a tus fotos/)).toBeTruthy();
  });
});
