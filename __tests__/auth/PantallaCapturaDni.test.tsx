import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaCapturaDni from '../../src/pantallas/auth/PantallaCapturaDni';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockGoBack = jest.fn();
const mockEstado = crearEstadoAppMock();
const mockRequestPermission = jest.fn(async () => ({ granted: true }));

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn(), goBack: mockGoBack, replace: jest.fn() }),
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

jest.mock('expo-camera', () => ({
  CameraView: () => null,
  useCameraPermissions: () => [{ granted: false }, mockRequestPermission],
}));

describe('<PantallaCapturaDni />', () => {
  test('muestra pantalla de permiso', async () => {
    await renderConProveedores(<PantallaCapturaDni />);
    expect(await screen.findByText('Necesitamos tu cámara')).toBeTruthy();
    expect(screen.getByText('Dar permiso')).toBeTruthy();
    expect(screen.getByText('Cancelar')).toBeTruthy();
  });

  test('cancelar vuelve', async () => {
    mockGoBack.mockClear();
    await renderConProveedores(<PantallaCapturaDni />);
    fireEvent.press(await screen.findByText('Cancelar'));
    expect(mockGoBack).toHaveBeenCalled();
  });

  test('solicita permiso', async () => {
    mockRequestPermission.mockClear();
    await renderConProveedores(<PantallaCapturaDni />);
    fireEvent.press(await screen.findByText('Dar permiso'));
    expect(mockRequestPermission).toHaveBeenCalled();
  });
});
