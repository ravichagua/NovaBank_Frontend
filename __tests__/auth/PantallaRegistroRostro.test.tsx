import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaRegistroRostro from '../../src/pantallas/auth/PantallaRegistroRostro';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockNavigate = jest.fn();
const mockEstado = crearEstadoAppMock({
  usuarioPendiente: { email: 'ana@email.com', dni: '12345678', fullName: 'Ana Torres' },
  fotoFrenteDni: 'base64foto',
});
const mockRequestPermission = jest.fn(async () => ({ granted: false }));

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, goBack: jest.fn(), replace: jest.fn() }),
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

jest.mock('expo-camera', () => ({
  CameraView: () => null,
  useCameraPermissions: () => [{ granted: false }, mockRequestPermission],
}));

jest.mock('../../src/libreria/api', () => ({
  ApiError: class ApiError extends Error {},
  verificationApi: { faceMatch: jest.fn() },
}));

describe('<PantallaRegistroRostro />', () => {
  test('muestra idle', async () => {
    await renderConProveedores(<PantallaRegistroRostro />);
    expect(await screen.findByText('Verificación de titularidad')).toBeTruthy();
    expect(screen.getByText('Escanear rostro')).toBeTruthy();
    expect(screen.getByText(/Tu selfie se compara/)).toBeTruthy();
  });

  test('pide permiso al escanear', async () => {
    mockRequestPermission.mockClear();
    await renderConProveedores(<PantallaRegistroRostro />);
    fireEvent.press(await screen.findByText('Escanear rostro'));
    expect(mockRequestPermission).toHaveBeenCalled();
  });
});
