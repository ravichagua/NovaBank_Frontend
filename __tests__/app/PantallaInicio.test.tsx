import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaInicio from '../../src/pantallas/app/PantallaInicio';
import { crearEstadoAppMock, transaccionesMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockNavigate = jest.fn();
const mockEstado = crearEstadoAppMock();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

describe('<PantallaInicio />', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockEstado.tarjetaBloqueada = false;
    mockEstado.transacciones = [...transaccionesMock];
  });

  test('muestra nombre del usuario', async () => {
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText('Ana Torres')).toBeTruthy();
  });

  test('muestra iniciales', async () => {
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText('AT')).toBeTruthy();
  });

  test('muestra etiqueta banca privada', async () => {
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText('Banca privada')).toBeTruthy();
  });

  test('muestra saldo disponible', async () => {
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText('Saldo disponible')).toBeTruthy();
    expect(screen.getByText(/3,250\.75/)).toBeTruthy();
  });

  test('muestra número de cuenta', async () => {
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText(/191-2345678-0/)).toBeTruthy();
  });

  test('muestra saldo retenido', async () => {
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText('Saldo retenido')).toBeTruthy();
  });

  test('muestra línea de crédito', async () => {
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText('Línea de crédito')).toBeTruthy();
  });

  test('muestra pago mínimo', async () => {
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText('Pago mínimo')).toBeTruthy();
  });

  test('muestra fecha de corte', async () => {
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText('Fecha de corte')).toBeTruthy();
    expect(screen.getByText('28 oct')).toBeTruthy();
  });

  test('muestra acceso rápido QR', async () => {
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText('Pagar con QR')).toBeTruthy();
  });

  test('navega a Qr desde acceso rápido', async () => {
    await renderConProveedores(<PantallaInicio />);
    fireEvent.press(screen.getByText('Pagar con QR'));
    expect(mockNavigate).toHaveBeenCalledWith('Qr');
  });

  test('muestra acceso rápido servicios', async () => {
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText('Pagar servicios')).toBeTruthy();
  });

  test('navega a Services', async () => {
    await renderConProveedores(<PantallaInicio />);
    fireEvent.press(screen.getByText('Pagar servicios'));
    expect(mockNavigate).toHaveBeenCalledWith('Services');
  });

  test('muestra resumen de tarjeta', async () => {
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText(/NovaBank Visa/)).toBeTruthy();
    expect(screen.getByText(/4321/)).toBeTruthy();
  });

  test('navega a Card', async () => {
    await renderConProveedores(<PantallaInicio />);
    fireEvent.press(screen.getByText(/NovaBank Visa/));
    expect(mockNavigate).toHaveBeenCalledWith('Card');
  });

  test('muestra últimos movimientos', async () => {
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText('Últimos movimientos')).toBeTruthy();
    expect(screen.getByText('Supermercado')).toBeTruthy();
    expect(screen.getByText('Transferencia recibida')).toBeTruthy();
  });

  test('oculta saldo al pulsar el ojo', async () => {
    await renderConProveedores(<PantallaInicio />);
    fireEvent.press(screen.getByLabelText('icon-visibility'));
    expect(await screen.findByLabelText('icon-visibility_off')).toBeTruthy();
    expect(screen.getAllByText(/•/).length).toBeGreaterThan(0);
  });

  test('muestra estado activa de tarjeta', async () => {
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText(/Activa/)).toBeTruthy();
  });

  test('muestra estado bloqueada cuando aplica', async () => {
    mockEstado.tarjetaBloqueada = true;
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText(/Bloqueada/)).toBeTruthy();
  });

  test('muestra vacío sin movimientos', async () => {
    mockEstado.transacciones = [];
    await renderConProveedores(<PantallaInicio />);
    expect(screen.getByText('Sin movimientos recientes')).toBeTruthy();
  });
});
