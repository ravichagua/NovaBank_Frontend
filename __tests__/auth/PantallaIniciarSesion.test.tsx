import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import PantallaIniciarSesion from '../../src/pantallas/auth/PantallaIniciarSesion';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockNavigate = jest.fn();
const mockEstado = crearEstadoAppMock();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

async function renderLogin(overrides: Record<string, unknown> = {}) {
  mockNavigate.mockReset();
  mockEstado.iniciarSesion.mockReset();
  mockEstado.iniciarSesion.mockResolvedValue({ ok: true });
  mockEstado.bloqueadoHasta = null;
  mockEstado.tiempoBloqueoRestante = 0;
  Object.assign(mockEstado, overrides);
  const view = await renderConProveedores(<PantallaIniciarSesion />);
  expect(await screen.findByText('NovaBank')).toBeTruthy();
  return view;
}

describe('<PantallaIniciarSesion /> UI', () => {
  test('muestra saludo', async () => {
    await renderLogin();
    expect(screen.getByText('Hola de vuelta,')).toBeTruthy();
  });

  test('muestra subtítulo', async () => {
    await renderLogin();
    expect(screen.getByText(/correo electrónico registrado/)).toBeTruthy();
  });

  test('muestra campos', async () => {
    await renderLogin();
    expect(screen.getByText('Correo electrónico')).toBeTruthy();
    expect(screen.getByText('Contraseña')).toBeTruthy();
  });

  test('muestra CTA Ingresar', async () => {
    await renderLogin();
    expect(screen.getByText('Ingresar')).toBeTruthy();
  });

  test('muestra olvidaste', async () => {
    await renderLogin();
    expect(screen.getByText('¿La olvidaste?')).toBeTruthy();
  });

  test('muestra selector idioma', async () => {
    await renderLogin();
    expect(screen.getByText('ES')).toBeTruthy();
  });

  test('placeholders visibles', async () => {
    await renderLogin();
    expect(screen.getByPlaceholderText('tucorreo@gmail.com')).toBeTruthy();
    expect(screen.getByPlaceholderText('Tu contraseña')).toBeTruthy();
  });

  test('toggle visibilidad existe', async () => {
    await renderLogin();
    expect(screen.getByLabelText('icon-visibility')).toBeTruthy();
  });

  test('olvidaste navega a Recover', async () => {
    await renderLogin();
    fireEvent.press(screen.getByText('¿La olvidaste?'));
    expect(mockNavigate).toHaveBeenCalledWith('Recover');
  });

  test('estado bloqueado', async () => {
    await renderLogin({ bloqueadoHasta: Date.now() + 60000, tiempoBloqueoRestante: 45 });
    expect(screen.getByText('Cuenta bloqueada')).toBeTruthy();
    expect(screen.getByText('0:45')).toBeTruthy();
  });

  test('bloqueo ofrece recuperar', async () => {
    await renderLogin({ bloqueadoHasta: Date.now() + 60000, tiempoBloqueoRestante: 30 });
    fireEvent.press(screen.getByText('Recuperar contraseña ahora →'));
    expect(mockNavigate).toHaveBeenCalledWith('Recover');
  });

  test('bloqueo oculta Ingresar', async () => {
    await renderLogin({ bloqueadoHasta: Date.now() + 60000, tiempoBloqueoRestante: 20 });
    expect(screen.queryByText('Ingresar')).toBeNull();
  });

  test('marca NovaBank visible', async () => {
    await renderLogin();
    expect(screen.getByText('NovaBank')).toBeTruthy();
  });

  test('saludo visible', async () => {
    await renderLogin();
    expect(screen.getByText('Hola de vuelta,')).toBeTruthy();
  });

  test('toggle ojo cambia ícono', async () => {
    await renderLogin();
    fireEvent.press(screen.getByLabelText('icon-visibility'));
    await waitFor(() => {
      expect(screen.getByLabelText('icon-visibility_off')).toBeTruthy();
    });
  });
});
