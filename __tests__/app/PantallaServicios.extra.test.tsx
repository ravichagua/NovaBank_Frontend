import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import PantallaServicios from '../../src/pantallas/app/PantallaServicios';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockNavigate = jest.fn();
const mockEstado = crearEstadoAppMock({
  servicios: [
    {
      id: 'bill3',
      billerKey: 'movistar',
      supplyNumber: '999',
      name: 'Movistar',
      meta: 'Plan',
      icon: 'smartphone',
      amount: 60,
      dueDate: '10 nov',
      consumption: null,
      paid: false,
      suspended: true,
    },
  ],
});

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, goBack: jest.fn() }),
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

describe('<PantallaServicios /> suspendido', () => {
  test('muestra suspendido y reanuda', async () => {
    mockEstado.reanudarRecibo.mockResolvedValue({
      ok: true,
      bill: { ...mockEstado.servicios[0], suspended: false },
    });
    await renderConProveedores(<PantallaServicios />);
    fireEvent.press(await screen.findByText('Movistar'));
    expect(await screen.findByText(/está suspendido/i)).toBeTruthy();
    fireEvent.press(screen.getByText('Reactivar este servicio'));
    await waitFor(() => expect(mockEstado.reanudarRecibo).toHaveBeenCalled());
  });
});
