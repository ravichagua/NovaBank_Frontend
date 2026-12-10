import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaIniciarSesion from '../../src/pantallas/auth/PantallaIniciarSesion';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockNavigate = jest.fn();
const mockEstado = crearEstadoAppMock();
const mockObtenerUltimaCuenta = jest.fn((..._args: unknown[]) => Promise.resolve({ email: 'ana@email.com', fullName: 'Ana Torres' }));
const mockLimpiarUltimaCuenta = jest.fn((..._args: unknown[]) => Promise.resolve());

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

jest.mock('../../src/libreria/tokensSeguros', () => ({
  obtenerUltimaCuenta: (...a: unknown[]) => mockObtenerUltimaCuenta(...a),
  limpiarUltimaCuenta: (...a: unknown[]) => mockLimpiarUltimaCuenta(...a),
}));

jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(() => Promise.resolve(true)),
  isEnrolledAsync: jest.fn(() => Promise.resolve(true)),
  authenticateAsync: jest.fn(() => Promise.resolve({ success: false })),
}));

describe('<PantallaIniciarSesion /> cuenta recordada', () => {
  test('saluda por nombre y ofrece otra cuenta', async () => {
    await renderConProveedores(<PantallaIniciarSesion />);
    expect(await screen.findByText(/Ana/)).toBeTruthy();
    expect(screen.getByText('Usar otra cuenta')).toBeTruthy();
  });

  test('muestra desbloqueo rápido', async () => {
    await renderConProveedores(<PantallaIniciarSesion />);
    expect(await screen.findByText('Desbloqueo rápido')).toBeTruthy();
  });

  test('usar otra cuenta limpia recuerdo', async () => {
    await renderConProveedores(<PantallaIniciarSesion />);
    fireEvent.press(await screen.findByText('Usar otra cuenta'));
    expect(mockLimpiarUltimaCuenta).toHaveBeenCalled();
  });
});
