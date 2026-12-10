import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaBienvenida from '../../src/pantallas/auth/PantallaBienvenida';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

describe('<PantallaBienvenida />', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  test('renderiza marca, copy de bienvenida y CTAs principales', async () => {
    await renderConProveedores(<PantallaBienvenida />);

    expect(screen.getByText('NOVABANK')).toBeTruthy();
    expect(screen.getByText(/Banca privada/)).toBeTruthy();
    expect(
      screen.getByText(
        'Paga con QR, transfiere a cualquier banco y controla tu tarjeta con la discreción que esperas.',
      ),
    ).toBeTruthy();
    expect(screen.getByText('Pagos QR en 3 segundos')).toBeTruthy();
    expect(screen.getByText('Interbancarias sin comisión')).toBeTruthy();
    expect(screen.getByText('Bloqueo de tarjeta instantáneo')).toBeTruthy();
    expect(screen.getByText('Crear cuenta')).toBeTruthy();
    expect(screen.getByText('Ya tengo cuenta')).toBeTruthy();
    expect(screen.getByText('Supervisado por la SBS · NOVABANK S.A.C.')).toBeTruthy();
  });

  test('al pulsar Crear cuenta navega a captura de DNI', async () => {
    await renderConProveedores(<PantallaBienvenida />);

    fireEvent.press(screen.getByText('Crear cuenta'));

    expect(mockNavigate).toHaveBeenCalledWith('DniCapture');
  });

  test('al pulsar Ya tengo cuenta navega al login', async () => {
    await renderConProveedores(<PantallaBienvenida />);

    fireEvent.press(screen.getByText('Ya tengo cuenta'));

    expect(mockNavigate).toHaveBeenCalledWith('Login');
  });
});
