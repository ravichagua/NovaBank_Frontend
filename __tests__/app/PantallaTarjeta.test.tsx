import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaTarjeta from '../../src/pantallas/app/PantallaTarjeta';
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

describe('<PantallaTarjeta />', () => {
  beforeEach(() => {
    mockEstado.tarjetaBloqueada = false;
    mockEstado.solicitarOtpPerfil.mockClear();
    mockEstado.solicitarBloqueoTarjeta.mockClear();
  });

  test('muestra título Mi tarjeta', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    expect(screen.getByText('Mi tarjeta')).toBeTruthy();
  });

  test('muestra marca NovaBank en plástica', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    expect(screen.getByText('NovaBank')).toBeTruthy();
  });

  test('muestra Visa Infinite', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    expect(screen.getByText('Visa Infinite')).toBeTruthy();
  });

  test('muestra estado ACTIVA', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    expect(screen.getByText('ACTIVA')).toBeTruthy();
  });

  test('muestra estado BLOQUEADA', async () => {
    mockEstado.tarjetaBloqueada = true;
    await renderConProveedores(<PantallaTarjeta />);
    expect(screen.getByText('BLOQUEADA')).toBeTruthy();
  });

  test('muestra control Cambiar PIN', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    expect(screen.getByText('Cambiar PIN')).toBeTruthy();
  });

  test('muestra descripción de PIN', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    expect(screen.getByText('Actualízalo desde un cajero NovaBank')).toBeTruthy();
  });

  test('muestra control Ver CVV', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    expect(screen.getByText('Ver CVV')).toBeTruthy();
  });

  test('muestra descripción de CVV', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    expect(screen.getByText('Requiere verificación adicional')).toBeTruthy();
  });

  test('abre sheet de PIN', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    fireEvent.press(screen.getByText('Cambiar PIN'));
    expect(await screen.findByText('Cambiar tu PIN')).toBeTruthy();
  });

  test('sheet PIN muestra cuerpo de instrucciones', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    fireEvent.press(screen.getByText('Cambiar PIN'));
    expect(await screen.findByText(/cajero NovaBank o Global Net/)).toBeTruthy();
  });

  test('sheet PIN tiene botón Entendido', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    fireEvent.press(screen.getByText('Cambiar PIN'));
    expect(await screen.findByText('Entendido')).toBeTruthy();
  });

  test('al ver CVV solicita OTP de perfil', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    fireEvent.press(screen.getByText('Ver CVV'));
    expect(mockEstado.solicitarOtpPerfil).toHaveBeenCalled();
  });

  test('al ver CVV abre verificación', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    fireEvent.press(screen.getByText('Ver CVV'));
    expect(await screen.findByText('Verifica tu identidad')).toBeTruthy();
  });

  test('muestra nombre del titular', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    expect(screen.getByText(/ANA TORRES|Ana Torres/i)).toBeTruthy();
  });

  test('muestra etiqueta TITULAR', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    expect(screen.getByText('TITULAR')).toBeTruthy();
  });

  test('muestra acción de bloqueo cuando está activa', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    expect(screen.getByText('Bloquear tarjeta')).toBeTruthy();
  });

  test('muestra copy de bloqueo', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    expect(screen.getByText(/Rechaza compras, QR y retiros/)).toBeTruthy();
  });

  test('cuando está bloqueada muestra título bloqueada', async () => {
    mockEstado.tarjetaBloqueada = true;
    await renderConProveedores(<PantallaTarjeta />);
    expect(screen.getByText('Tu tarjeta está bloqueada')).toBeTruthy();
  });

  test('selector de idioma visible en header', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    expect(screen.getByText('ES')).toBeTruthy();
  });
});
