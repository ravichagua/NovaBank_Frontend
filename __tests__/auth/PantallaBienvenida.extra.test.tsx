import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaBienvenida from '../../src/pantallas/auth/PantallaBienvenida';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));

async function renderBienvenida() {
  mockNavigate.mockReset();
  const view = await renderConProveedores(<PantallaBienvenida />);
  expect(screen.getByText('NOVABANK')).toBeTruthy();
  return view;
}

describe('<PantallaBienvenida /> contenido', () => {
  test('feature QR', async () => {
    await renderBienvenida();
    expect(screen.getByText('Pagos QR en 3 segundos')).toBeTruthy();
  });

  test('feature interbancarias', async () => {
    await renderBienvenida();
    expect(screen.getByText('Interbancarias sin comisión')).toBeTruthy();
  });

  test('feature bloqueo', async () => {
    await renderBienvenida();
    expect(screen.getByText('Bloqueo de tarjeta instantáneo')).toBeTruthy();
  });

  test('íconos features', async () => {
    await renderBienvenida();
    expect(screen.getByLabelText('icon-qr_code_2')).toBeTruthy();
    expect(screen.getByLabelText('icon-swap_horiz')).toBeTruthy();
    expect(screen.getByLabelText('icon-shield_lock')).toBeTruthy();
  });

  test('selector ES', async () => {
    await renderBienvenida();
    expect(screen.getByText('ES')).toBeTruthy();
  });

  test('footer SBS', async () => {
    await renderBienvenida();
    expect(screen.getByText(/Supervisado por la SBS/)).toBeTruthy();
  });

  test('subcopy QR', async () => {
    await renderBienvenida();
    expect(screen.getByText(/Paga con QR/)).toBeTruthy();
  });

  test('headline', async () => {
    await renderBienvenida();
    expect(screen.getByText(/Banca privada/)).toBeTruthy();
  });

  test('CTAs visibles', async () => {
    await renderBienvenida();
    expect(screen.getByText('Crear cuenta')).toBeTruthy();
    expect(screen.getByText('Ya tengo cuenta')).toBeTruthy();
  });

  test('sin navegación inicial', async () => {
    await renderBienvenida();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});

describe('<PantallaBienvenida /> navegación', () => {
  test('crear cuenta → DniCapture', async () => {
    await renderBienvenida();
    fireEvent.press(screen.getByText('Crear cuenta'));
    expect(mockNavigate).toHaveBeenCalledWith('DniCapture');
  });

  test('ya tengo cuenta → Login', async () => {
    await renderBienvenida();
    fireEvent.press(screen.getByText('Ya tengo cuenta'));
    expect(mockNavigate).toHaveBeenCalledWith('Login');
  });

  test('doble tap crear cuenta', async () => {
    await renderBienvenida();
    fireEvent.press(screen.getByText('Crear cuenta'));
    fireEvent.press(screen.getByText('Crear cuenta'));
    expect(mockNavigate).toHaveBeenCalledTimes(2);
  });
});
