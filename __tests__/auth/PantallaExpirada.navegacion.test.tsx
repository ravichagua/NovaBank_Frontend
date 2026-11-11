import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaExpirada from '../../src/pantallas/auth/PantallaExpirada';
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

async function renderExpirada() {
  mockNavigate.mockReset();
  mockEstado.setExpirado.mockReset();
  const view = await renderConProveedores(<PantallaExpirada />);
  // Asegura que el árbol quedó montado antes de interactuar.
  expect(screen.getByText('Tu sesión expiró')).toBeTruthy();
  return view;
}

describe('<PantallaExpirada /> navegación', () => {
  test('login navega a Login', async () => {
    await renderExpirada();
    fireEvent.press(screen.getByText('Iniciar sesión de nuevo'));
    expect(mockNavigate).toHaveBeenCalledWith('Login');
    expect(mockEstado.setExpirado).toHaveBeenCalledWith(false);
  });

  test('inicio navega a Welcome', async () => {
    await renderExpirada();
    fireEvent.press(screen.getByText('Ir al inicio'));
    expect(mockNavigate).toHaveBeenCalledWith('Welcome');
    expect(mockEstado.setExpirado).toHaveBeenCalledWith(false);
  });

  test('Login recibe un solo argumento', async () => {
    await renderExpirada();
    fireEvent.press(screen.getByText('Iniciar sesión de nuevo'));
    expect(mockNavigate.mock.calls[0]).toEqual(['Login']);
  });

  test('Welcome recibe un solo argumento', async () => {
    await renderExpirada();
    fireEvent.press(screen.getByText('Ir al inicio'));
    expect(mockNavigate.mock.calls[0]).toEqual(['Welcome']);
  });

  test('CTA login clickable', async () => {
    await renderExpirada();
    fireEvent.press(screen.getByText('Iniciar sesión de nuevo'));
    expect(mockNavigate).toHaveBeenCalledTimes(1);
  });

  test('CTA inicio clickable', async () => {
    await renderExpirada();
    fireEvent.press(screen.getByText('Ir al inicio'));
    expect(mockNavigate).toHaveBeenCalledTimes(1);
  });

  test('setExpirado se invoca en login', async () => {
    await renderExpirada();
    fireEvent.press(screen.getByText('Iniciar sesión de nuevo'));
    expect(mockEstado.setExpirado).toHaveBeenCalledTimes(1);
  });

  test('setExpirado se invoca en inicio', async () => {
    await renderExpirada();
    fireEvent.press(screen.getByText('Ir al inicio'));
    expect(mockEstado.setExpirado).toHaveBeenCalledTimes(1);
  });

  test('título sigue visible tras montar', async () => {
    await renderExpirada();
    expect(screen.getByText('Iniciar sesión de nuevo')).toBeTruthy();
  });

  test('enlace inicio visible tras montar', async () => {
    await renderExpirada();
    expect(screen.getByText('Ir al inicio')).toBeTruthy();
  });
});
