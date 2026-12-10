import React from 'react';
import { Share } from 'react-native';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import PantallaTransacciones from '../../src/pantallas/app/PantallaTransacciones';
import { transaccionesMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const pagina = {
  items: transaccionesMock.map((tx) => ({ ...tx, createdAt: new Date().toISOString() })),
  nextCursor: null,
};
const mockPagina = jest.fn<Promise<typeof pagina>, [string, string?]>();

jest.mock('../../src/libreria/api', () => ({
  ...jest.requireActual('../../src/libreria/api'),
  transactionsApi: { page: (period: string, cursor?: string) => cursor ? mockPagina(period, cursor) : mockPagina(period) },
}));

describe('<PantallaTransacciones />', () => {
  beforeEach(() => { mockPagina.mockResolvedValue(pagina); });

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
    await waitFor(() => expect(mockPagina).toHaveBeenCalledWith('7d'));
  });

  test('abre detalle al pulsar tx', async () => {
    await renderConProveedores(<PantallaTransacciones />);
    fireEvent.press(await screen.findByText('Supermercado'));
    expect(await screen.findByText('Completada')).toBeTruthy();
  });

  test('refrescar consulta de nuevo el historial', async () => {
    await renderConProveedores(<PantallaTransacciones />);
    await screen.findByText('Supermercado');
    mockPagina.mockClear();
    fireEvent.press(screen.getByText('Actualizar'));
    await waitFor(() => expect(mockPagina).toHaveBeenCalledWith('30d'));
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
