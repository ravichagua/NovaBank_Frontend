import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import PantallaServicios from '../../src/pantallas/app/PantallaServicios';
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

describe('<PantallaServicios />', () => {
  test('muestra título y recibos', async () => {
    await renderConProveedores(<PantallaServicios />);
    expect(await screen.findByText('Pagar servicios')).toBeTruthy();
    expect(screen.getByText('Tus recibos')).toBeTruthy();
    expect(screen.getByText('Luz del Sur')).toBeTruthy();
  });

  test('navega a catálogo', async () => {
    mockNavigate.mockClear();
    await renderConProveedores(<PantallaServicios />);
    fireEvent.press(await screen.findByText('Afiliar un nuevo servicio'));
    expect(mockNavigate).toHaveBeenCalledWith('ServiceCatalog');
  });

  test('abre detalle y paga', async () => {
    mockEstado.pagarRecibo.mockClear();
    mockEstado.pagarRecibo.mockResolvedValue({ ok: true });
    await renderConProveedores(<PantallaServicios />);
    fireEvent.press(await screen.findByText('Luz del Sur'));
    expect(await screen.findByText('Total a pagar')).toBeTruthy();
    fireEvent.press(screen.getByText(/Pagar /));
    await waitFor(() => expect(mockEstado.pagarRecibo).toHaveBeenCalledWith('bill1'));
    expect(await screen.findByText('Recibo pagado')).toBeTruthy();
  });

  test('muestra recibo pagado en lista', async () => {
    await renderConProveedores(<PantallaServicios />);
    expect(await screen.findByText('Sedapal')).toBeTruthy();
  });
});
