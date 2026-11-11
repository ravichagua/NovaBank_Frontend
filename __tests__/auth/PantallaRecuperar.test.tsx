import React from 'react';
import { screen } from '@testing-library/react-native';
import PantallaRecuperar from '../../src/pantallas/auth/PantallaRecuperar';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockNavigate = jest.fn();
const mockEstado = crearEstadoAppMock();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, goBack: jest.fn() }),
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

jest.mock('../../src/libreria/api', () => ({
  ApiError: class ApiError extends Error {
    details: unknown;
    constructor(message: string, details?: unknown) {
      super(message);
      this.details = details;
    }
  },
  authApi: {
    requestPasswordReset: jest.fn(() => Promise.resolve()),
    confirmPasswordReset: jest.fn(() => Promise.resolve()),
  },
}));

async function renderRecuperar() {
  const view = await renderConProveedores(<PantallaRecuperar />);
  expect(screen.getByText('¿Olvidaste tu contraseña?')).toBeTruthy();
  return view;
}

describe('<PantallaRecuperar /> UI', () => {
  test('muestra subtítulo', async () => {
    await renderRecuperar();
    expect(screen.getByText(/te enviamos un código/)).toBeTruthy();
  });

  test('muestra label correo', async () => {
    await renderRecuperar();
    expect(screen.getByText('Correo electrónico')).toBeTruthy();
  });

  test('muestra CTA', async () => {
    await renderRecuperar();
    expect(screen.getByText('Enviar código')).toBeTruthy();
  });

  test('muestra nota seguridad', async () => {
    await renderRecuperar();
    expect(screen.getByText(/Si no reconoces esta solicitud/)).toBeTruthy();
  });

  test('placeholder visible', async () => {
    await renderRecuperar();
    expect(screen.getByPlaceholderText('tucorreo@gmail.com')).toBeTruthy();
  });

  test('sin paso 2 al inicio', async () => {
    await renderRecuperar();
    expect(screen.queryByText('Ingresa el código')).toBeNull();
  });

  test('sin crear clave al inicio', async () => {
    await renderRecuperar();
    expect(screen.queryByText('Crea una nueva clave')).toBeNull();
  });

  test('título paso 1', async () => {
    await renderRecuperar();
    expect(screen.getByText('¿Olvidaste tu contraseña?')).toBeTruthy();
  });

  test('CTA visible', async () => {
    await renderRecuperar();
    expect(screen.getByText('Enviar código')).toBeTruthy();
  });

  test('ícono lock_reset', async () => {
    await renderRecuperar();
    expect(screen.getByLabelText('icon-lock_reset')).toBeTruthy();
  });
});
