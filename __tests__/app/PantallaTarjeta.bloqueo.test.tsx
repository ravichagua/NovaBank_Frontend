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

describe('<PantallaTarjeta /> bloqueo', () => {
  test('interruptor abre confirmación y bloquea', async () => {
    mockEstado.tarjetaBloqueada = false;
    mockEstado.solicitarBloqueoTarjeta.mockClear();
    await renderConProveedores(<PantallaTarjeta />);
    fireEvent.press(await screen.findByLabelText('interruptor'));
    expect(await screen.findByText('¿Bloquear tu tarjeta?')).toBeTruthy();
    fireEvent.press(screen.getByText('Sí, bloquear tarjeta'));
    await waitFor(() => expect(mockEstado.solicitarBloqueoTarjeta).toHaveBeenCalledWith(true));
  });

  test('desbloqueo cuando está bloqueada', async () => {
    mockEstado.tarjetaBloqueada = true;
    mockEstado.solicitarBloqueoTarjeta.mockClear();
    await renderConProveedores(<PantallaTarjeta />);
    expect(await screen.findByText('Tu tarjeta está bloqueada')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('interruptor'));
    await waitFor(() => expect(mockEstado.solicitarBloqueoTarjeta).toHaveBeenCalledWith(false));
  });
});
