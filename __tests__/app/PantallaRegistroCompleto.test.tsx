import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaRegistroCompleto from '../../src/pantallas/auth/PantallaRegistroCompleto';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockEstado = crearEstadoAppMock();

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

describe('<PantallaRegistroCompleto />', () => {
  test('muestra título y saludo', async () => {
    await renderConProveedores(<PantallaRegistroCompleto />);
    expect(await screen.findByText('¡Tu cuenta está lista!')).toBeTruthy();
    expect(screen.getByText(/Hola Ana/)).toBeTruthy();
  });

  test('muestra cuenta y CCI', async () => {
    await renderConProveedores(<PantallaRegistroCompleto />);
    expect(await screen.findByText('Cuenta de ahorros')).toBeTruthy();
    expect(screen.getByText(mockEstado.usuario.accountNumber)).toBeTruthy();
    expect(screen.getByText('CCI interbancario')).toBeTruthy();
    expect(screen.getByText(mockEstado.usuario.cci)).toBeTruthy();
  });

  test('CTA activa sesión', async () => {
    mockEstado.setSesion.mockClear();
    mockEstado.tocar.mockClear();
    await renderConProveedores(<PantallaRegistroCompleto />);
    fireEvent.press(await screen.findByText('Ir a mi cuenta'));
    expect(mockEstado.setSesion).toHaveBeenCalledWith('in');
    expect(mockEstado.tocar).toHaveBeenCalled();
  });
});
