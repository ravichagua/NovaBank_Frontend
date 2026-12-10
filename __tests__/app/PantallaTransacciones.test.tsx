import React from 'react';
import { Share } from 'react-native';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaTransacciones from '../../src/pantallas/app/PantallaTransacciones';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockEstado = crearEstadoAppMock();

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

describe('<PantallaTransacciones />', () => {
  test('muestra título y filtros', async () => {
    await renderConProveedores(<PantallaTransacciones />);
    expect(await screen.findByText('Movimientos')).toBeTruthy();
    expect(screen.getByText('7 días')).toBeTruthy();
    expect(screen.getByText('30 días')).toBeTruthy();
    expect(screen.getByText('90 días')).toBeTruthy();
    expect(screen.getByText('Todo')).toBeTruthy();
  });

  test('lista transacciones', async () => {
    await renderConProveedores(<PantallaTransacciones />);
    expect(await screen.findByText('Supermercado')).toBeTruthy();
    expect(screen.getByText('Transferencia recibida')).toBeTruthy();
  });

  test('cambia filtro', async () => {
    await renderConProveedores(<PantallaTransacciones />);
    fireEvent.press(await screen.findByText('7 días'));
    expect(screen.getByText('Supermercado')).toBeTruthy();
  });

  test('abre detalle al pulsar tx', async () => {
    await renderConProveedores(<PantallaTransacciones />);
    fireEvent.press(await screen.findByText('Supermercado'));
    expect(await screen.findByText('Completada')).toBeTruthy();
  });

  test('refrescar llama refrescarCuenta', async () => {
    mockEstado.refrescarCuenta.mockClear();
    await renderConProveedores(<PantallaTransacciones />);
    fireEvent.press(await screen.findByText('Actualizar'));
    expect(mockEstado.refrescarCuenta).toHaveBeenCalled();
  });

  test('compartir no rompe', async () => {
    const spy = jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.sharedAction } as never);
    await renderConProveedores(<PantallaTransacciones />);
    fireEvent.press(await screen.findByText('Supermercado'));
    fireEvent.press(await screen.findByText('Compartir'));
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
