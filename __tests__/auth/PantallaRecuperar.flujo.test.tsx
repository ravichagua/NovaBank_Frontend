import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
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
  const { authApi } = require('../../src/libreria/api');
  authApi.requestPasswordReset.mockReset();
  authApi.requestPasswordReset.mockResolvedValue(undefined);
  mockEstado.iniciarRecuperacion.mockClear();
  const view = await renderConProveedores(<PantallaRecuperar />);
  expect(await screen.findByText('¿Olvidaste tu contraseña?')).toBeTruthy();
  return view;
}

async function escribirCorreo(valor: string) {
  fireEvent.changeText(screen.getByPlaceholderText('tucorreo@gmail.com'), valor);
  expect(await screen.findByDisplayValue(valor)).toBeTruthy();
}

describe('<PantallaRecuperar /> flujo', () => {
  test('sin correo no llama API', async () => {
    const { authApi } = require('../../src/libreria/api');
    await renderRecuperar();
    fireEvent.press(screen.getByText('Enviar código'));
    expect(authApi.requestPasswordReset).not.toHaveBeenCalled();
  });

  test('correo inválido no llama API', async () => {
    const { authApi } = require('../../src/libreria/api');
    await renderRecuperar();
    await escribirCorreo('no-es-correo');
    fireEvent.press(screen.getByText('Enviar código'));
    expect(authApi.requestPasswordReset).not.toHaveBeenCalled();
  });

  test('correo válido solicita reset', async () => {
    const { authApi } = require('../../src/libreria/api');
    await renderRecuperar();
    await escribirCorreo('ana@email.com');
    fireEvent.press(screen.getByText('Enviar código'));
    await waitFor(() => expect(authApi.requestPasswordReset).toHaveBeenCalledWith('ana@email.com'));
  });

  test('avanza a paso 2', async () => {
    await renderRecuperar();
    await escribirCorreo('ana@email.com');
    fireEvent.press(screen.getByText('Enviar código'));
    expect(await screen.findByText('Ingresa el código')).toBeTruthy();
  });

  test('paso 2 menciona 6 dígitos', async () => {
    await renderRecuperar();
    await escribirCorreo('ana@email.com');
    fireEvent.press(screen.getByText('Enviar código'));
    expect(await screen.findByText(/código de 6 dígitos/)).toBeTruthy();
  });

  test('iniciarRecuperacion tras ok', async () => {
    await renderRecuperar();
    await escribirCorreo('ana@email.com');
    fireEvent.press(screen.getByText('Enviar código'));
    await waitFor(() => expect(mockEstado.iniciarRecuperacion).toHaveBeenCalledWith('ana@email.com'));
  });

  test('normaliza a minúsculas', async () => {
    const { authApi } = require('../../src/libreria/api');
    await renderRecuperar();
    await escribirCorreo('Ana@Email.COM');
    fireEvent.press(screen.getByText('Enviar código'));
    await waitFor(() => expect(authApi.requestPasswordReset).toHaveBeenCalledWith('ana@email.com'));
  });

  test('muestra error ApiError', async () => {
    const { authApi, ApiError } = require('../../src/libreria/api');
    await renderRecuperar();
    authApi.requestPasswordReset.mockRejectedValueOnce(new ApiError('falló'));
    await escribirCorreo('ana@email.com');
    fireEvent.press(screen.getByText('Enviar código'));
    expect(await screen.findByText('falló')).toBeTruthy();
  });

  test('muestra error reserva', async () => {
    const { authApi } = require('../../src/libreria/api');
    await renderRecuperar();
    authApi.requestPasswordReset.mockRejectedValueOnce(new Error('x'));
    await escribirCorreo('ana@email.com');
    fireEvent.press(screen.getByText('Enviar código'));
    expect(await screen.findByText(/No se pudo enviar el código/)).toBeTruthy();
  });

  test('no avanza si falla', async () => {
    const { authApi } = require('../../src/libreria/api');
    await renderRecuperar();
    authApi.requestPasswordReset.mockRejectedValueOnce(new Error('x'));
    await escribirCorreo('ana@email.com');
    fireEvent.press(screen.getByText('Enviar código'));
    await screen.findByText(/No se pudo enviar el código/);
    expect(screen.getByText('¿Olvidaste tu contraseña?')).toBeTruthy();
  });
});
