import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaRegistroRostro from '../../src/pantallas/auth/PantallaRegistroRostro';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockEstado = crearEstadoAppMock({
  usuarioPendiente: { email: 'ana@email.com', dni: '12345678', fullName: 'Ana Torres' },
  fotoFrenteDni: 'base64foto',
});
const mockRequestPermission = jest.fn(async () => ({ granted: true }));

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), replace: jest.fn() }),
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

jest.mock('expo-camera', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    CameraView: React.forwardRef((props: unknown, ref: unknown) => {
      React.useImperativeHandle(ref, () => ({
        takePictureAsync: jest.fn(async () => ({ uri: 'file://x', base64: 'abc' })),
      }));
      return React.createElement(View, { accessibilityLabel: 'camera' });
    }),
    useCameraPermissions: () => [{ granted: true }, mockRequestPermission],
  };
});

jest.mock('../../src/libreria/deteccionRostro', () => ({
  ejecutarChequeoRostro: jest.fn(async () => ({ ok: false, reason: 'no-face' })),
  mensajeFalloRostro: () => 'No detectamos un rostro',
}));

jest.mock('../../src/libreria/api', () => ({
  ApiError: class ApiError extends Error {},
  verificationApi: { faceMatch: jest.fn() },
}));

describe('<PantallaRegistroRostro /> cámara concedida', () => {
  test('iniciar escaneo cambia a scanning/checking/fail', async () => {
    await renderConProveedores(<PantallaRegistroRostro />);
    fireEvent.press(await screen.findByText('Escanear rostro'));
    expect(await screen.findByText(/Mantén tu rostro|Verificando|No pudimos verificarte|No detectamos/)).toBeTruthy();
  });
});
