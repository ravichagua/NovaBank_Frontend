import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaPerfil from '../../src/pantallas/app/PantallaPerfil';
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

describe('<PantallaPerfil />', () => {
  test('muestra datos del usuario', async () => {
    await renderConProveedores(<PantallaPerfil />);
    expect((await screen.findAllByText('Ana Torres')).length).toBeGreaterThan(0);
    expect(screen.getByText('Identidad verificada')).toBeTruthy();
    expect(screen.getByText('Nombre completo')).toBeTruthy();
    expect(screen.getByText('DNI')).toBeTruthy();
    expect(screen.getByText('12345678')).toBeTruthy();
    expect(screen.getByText('Correo electrónico')).toBeTruthy();
  });

  test('muestra Face ID inactivo por defecto', async () => {
    await renderConProveedores(<PantallaPerfil />);
    expect(await screen.findByText('Face ID')).toBeTruthy();
    expect(await screen.findByText('No activa')).toBeTruthy();
  });

  test('abre cambiar contraseña', async () => {
    await renderConProveedores(<PantallaPerfil />);
    fireEvent.press(await screen.findByText('Cambiar contraseña'));
    expect(await screen.findByText('Contraseña actual')).toBeTruthy();
    expect(screen.getByText('Al menos 10 caracteres')).toBeTruthy();
  });

  test('cerrar sesión', async () => {
    mockEstado.cerrarSesion.mockClear();
    await renderConProveedores(<PantallaPerfil />);
    fireEvent.press(await screen.findByText('Cerrar sesión'));
    expect(mockEstado.cerrarSesion).toHaveBeenCalled();
  });

  test('muestra correo y teléfono', async () => {
    await renderConProveedores(<PantallaPerfil />);
    expect(await screen.findByText('ana.torres@email.com')).toBeTruthy();
    expect(screen.getByText(/\+51 999888777/)).toBeTruthy();
  });
});
