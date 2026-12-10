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

describe('<PantallaBienvenida /> i18n', () => {
  test('CTA create account EN', async () => {
    await renderBienvenida();
    fireEvent.press(screen.getByText('ES'));
    expect(await screen.findByText('Create account')).toBeTruthy();
  });

  test('CTA have account EN', async () => {
    await renderBienvenida();
    fireEvent.press(screen.getByText('ES'));
    expect(await screen.findByText('I already have an account')).toBeTruthy();
  });

  test('headline EN', async () => {
    await renderBienvenida();
    fireEvent.press(screen.getByText('ES'));
    expect(await screen.findByText(/Private banking/)).toBeTruthy();
  });

  test('Create account navega DniCapture', async () => {
    await renderBienvenida();
    fireEvent.press(screen.getByText('ES'));
    fireEvent.press(await screen.findByText('Create account'));
    expect(mockNavigate).toHaveBeenCalledWith('DniCapture');
  });

  test('feature EN', async () => {
    await renderBienvenida();
    fireEvent.press(screen.getByText('ES'));
    expect(await screen.findByText('QR payments in 3 seconds')).toBeTruthy();
  });

  test('Login EN navega Login', async () => {
    await renderBienvenida();
    fireEvent.press(screen.getByText('ES'));
    fireEvent.press(await screen.findByText('I already have an account'));
    expect(mockNavigate).toHaveBeenCalledWith('Login');
  });

  test('wordmark permanece', async () => {
    await renderBienvenida();
    expect(screen.getByText('NOVABANK')).toBeTruthy();
  });
});
