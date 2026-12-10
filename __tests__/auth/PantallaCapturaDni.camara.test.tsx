import React from 'react';
import { screen } from '@testing-library/react-native';
import PantallaCapturaDni from '../../src/pantallas/auth/PantallaCapturaDni';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockEstado = crearEstadoAppMock();
const mockRequestPermission = jest.fn(async () => ({ granted: true }));

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), replace: jest.fn() }),
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

jest.mock('expo-camera', () => ({
  CameraView: () => null,
  useCameraPermissions: () => [{ granted: true }, mockRequestPermission],
}));

describe('<PantallaCapturaDni /> cámara concedida', () => {
  test('muestra instrucciones de frente y tomar foto', async () => {
    await renderConProveedores(<PantallaCapturaDni />);
    expect(await screen.findByText(/Coloca el frente de tu DNI/)).toBeTruthy();
    expect(screen.getByText('Tomar foto')).toBeTruthy();
  });
});
