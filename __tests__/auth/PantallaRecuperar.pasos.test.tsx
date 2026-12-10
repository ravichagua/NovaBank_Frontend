import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaRecuperar from '../../src/pantallas/auth/PantallaRecuperar';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockReplace = jest.fn();
const mockEstado = crearEstadoAppMock({ otpRestante: 0 });
const mockRequestPasswordReset = jest.fn((..._args: unknown[]) => Promise.resolve());
const mockConfirmPasswordReset = jest.fn((..._args: unknown[]) => Promise.resolve());

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), replace: mockReplace }),
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

jest.mock('../../src/libreria/api', () => ({
  ApiError: class ApiError extends Error {},
  authApi: {
    requestPasswordReset: (...a: unknown[]) => mockRequestPasswordReset(...a),
    confirmPasswordReset: (...a: unknown[]) => mockConfirmPasswordReset(...a),
  },
}));

describe('<PantallaRecuperar /> paso 2 OTP', () => {
  test('OTP avanza a crear clave', async () => {
    mockRequestPasswordReset.mockClear();
    await renderConProveedores(<PantallaRecuperar />);
    fireEvent.changeText(screen.getByPlaceholderText('tucorreo@gmail.com'), 'ana@email.com');
    expect(await screen.findByDisplayValue('ana@email.com')).toBeTruthy();
    fireEvent.press(screen.getByText('Enviar código'));
    expect(await screen.findByText('Ingresa el código')).toBeTruthy();
    const inputs = screen.getAllByDisplayValue('');
    fireEvent.changeText(inputs[inputs.length - 1], '123456');
    expect(await screen.findByText('Crea una nueva clave')).toBeTruthy();
    expect(screen.getByText('Al menos 10 caracteres')).toBeTruthy();
    expect(screen.getByText('Guardar contraseña')).toBeTruthy();
  });
});
