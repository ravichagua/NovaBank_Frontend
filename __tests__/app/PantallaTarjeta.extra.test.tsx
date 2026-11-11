import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import PantallaTarjeta from '../../src/pantallas/app/PantallaTarjeta';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockEstado = crearEstadoAppMock();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn() }),
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

describe('<PantallaTarjeta /> bloqueo y CVV', () => {
  beforeEach(() => {
    mockEstado.tarjetaBloqueada = false;
    mockEstado.solicitarBloqueoTarjeta.mockClear();
    mockEstado.solicitarOtpPerfil.mockReset();
    mockEstado.solicitarOtpPerfil.mockResolvedValue({ ok: true });
    mockEstado.revelarCvv.mockReset();
    mockEstado.revelarCvv.mockResolvedValue({ ok: true, cvv: '123' });
  });

  test('muestra control de bloqueo', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    expect(await screen.findByText('Bloquear tarjeta')).toBeTruthy();
  });

  test('abre verificación CVV y solicita OTP', async () => {
    await renderConProveedores(<PantallaTarjeta />);
    fireEvent.press(await screen.findByText('Ver CVV'));
    expect(await screen.findByText('Verifica tu identidad')).toBeTruthy();
    await waitFor(() => expect(mockEstado.solicitarOtpPerfil).toHaveBeenCalled());
    expect(screen.getByText('Verificar')).toBeTruthy();
  });

  test('estado bloqueada', async () => {
    mockEstado.tarjetaBloqueada = true;
    await renderConProveedores(<PantallaTarjeta />);
    expect(await screen.findByText('Tu tarjeta está bloqueada')).toBeTruthy();
  });
});
