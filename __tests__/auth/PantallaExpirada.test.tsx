import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaExpirada from '../../src/pantallas/auth/PantallaExpirada';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockNavigate = jest.fn();
const mockEstado = crearEstadoAppMock();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

async function renderExpirada() {
  mockNavigate.mockReset();
  mockEstado.setExpirado.mockReset();
  return renderConProveedores(<PantallaExpirada />);
}

describe('<PantallaExpirada /> UI', () => {
  test('muestra título', async () => {
    await renderExpirada();
    expect(screen.getByText('Tu sesión expiró')).toBeTruthy();
  });

  test('muestra cuerpo', async () => {
    await renderExpirada();
    expect(screen.getByText(/3 minutos sin actividad/)).toBeTruthy();
  });

  test('muestra CTA login', async () => {
    await renderExpirada();
    expect(screen.getByText('Iniciar sesión de nuevo')).toBeTruthy();
  });

  test('muestra ir al inicio', async () => {
    await renderExpirada();
    expect(screen.getByText('Ir al inicio')).toBeTruthy();
  });

  test('muestra ícono timer_off', async () => {
    await renderExpirada();
    expect(screen.getByLabelText('icon-timer_off')).toBeTruthy();
  });

  test('no muestra NOVABANK', async () => {
    await renderExpirada();
    expect(screen.queryByText('NOVABANK')).toBeNull();
  });

  test('body menciona seguridad', async () => {
    await renderExpirada();
    expect(screen.getByText(/Por seguridad/)).toBeTruthy();
  });

  test('título menciona sesión', async () => {
    await renderExpirada();
    expect(screen.getByText(/sesión expiró/i)).toBeTruthy();
  });

  test('ambos CTAs visibles', async () => {
    await renderExpirada();
    expect(screen.getByText('Iniciar sesión de nuevo')).toBeTruthy();
    expect(screen.getByText('Ir al inicio')).toBeTruthy();
  });

  test('no navega sin interacción', async () => {
    await renderExpirada();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
