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

async function renderLogin() {
  mockNavigate.mockReset();
  mockEstado.iniciarSesion.mockReset();
  mockEstado.iniciarSesion.mockResolvedValue({ ok: true });
  mockEstado.bloqueadoHasta = null;
  mockEstado.tiempoBloqueoRestante = 0;
  const view = await renderConProveedores(<PantallaIniciarSesion />);
  expect(await screen.findByText('NovaBank')).toBeTruthy();
  return view;
}

async function escribirCampo(placeholder: string, valor: string) {
  fireEvent.changeText(screen.getByPlaceholderText(placeholder), valor);
  expect(await screen.findByDisplayValue(valor)).toBeTruthy();
}

describe('<PantallaIniciarSesion /> formulario', () => {
  test('permite escribir correo', async () => {
    await renderLogin();
    await escribirCampo('tucorreo@gmail.com', 'ana@email.com');
  });

  test('permite escribir contraseña', async () => {
    await renderLogin();
    await escribirCampo('Tu contraseña', 'ClaveSegura1');
  });

  test('ingresar llama iniciarSesion', async () => {
    await renderLogin();
    await escribirCampo('tucorreo@gmail.com', 'ana@email.com');
    await escribirCampo('Tu contraseña', 'ClaveSegura1');
    fireEvent.press(screen.getByText('Ingresar'));
    await waitFor(() => {
      expect(mockEstado.iniciarSesion).toHaveBeenCalledWith('ana@email.com', 'ClaveSegura1');
    });
  });

  test('muestra error de login', async () => {
    await renderLogin();
    mockEstado.iniciarSesion.mockResolvedValueOnce({ ok: false, message: 'Credenciales inválidas' });
    await escribirCampo('tucorreo@gmail.com', 'ana@email.com');
    await escribirCampo('Tu contraseña', 'mala');
    fireEvent.press(screen.getByText('Ingresar'));
    expect(await screen.findByText('No se pudo iniciar sesión')).toBeTruthy();
    expect(await screen.findByText('Credenciales inválidas')).toBeTruthy();
  });

  test('muestra error default', async () => {
    await renderLogin();
    mockEstado.iniciarSesion.mockResolvedValueOnce({ ok: false });
    await escribirCampo('tucorreo@gmail.com', 'ana@email.com');
    await escribirCampo('Tu contraseña', 'mala');
    fireEvent.press(screen.getByText('Ingresar'));
    expect(await screen.findByText(/Verifica tus credenciales/)).toBeTruthy();
  });
});
