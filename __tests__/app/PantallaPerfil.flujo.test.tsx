import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import PantallaPerfil from '../../src/pantallas/app/PantallaPerfil';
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

describe('<PantallaPerfil /> flujos edición', () => {
  test('abre hoja de contraseña con reglas', async () => {
    await renderConProveedores(<PantallaPerfil />);
    fireEvent.press(await screen.findByText('Cambiar contraseña'));
    expect(await screen.findByText('Contraseña actual')).toBeTruthy();
    expect(screen.getByText('Nueva contraseña')).toBeTruthy();
    expect(screen.getByText('Al menos 10 caracteres')).toBeTruthy();
    expect(screen.getByText('Continuar')).toBeTruthy();
    expect(screen.getByText('Cancelar')).toBeTruthy();
    fireEvent.press(screen.getByText('Cancelar'));
  });

  test('editar correo solicita otp', async () => {
    mockEstado.solicitarOtpPerfil.mockClear();
    mockEstado.solicitarOtpPerfil.mockResolvedValue({ ok: true });
    await renderConProveedores(<PantallaPerfil />);
    const edits = await screen.findAllByText('Editar');
    fireEvent.press(edits[0]);
    await waitFor(() => expect(mockEstado.solicitarOtpPerfil).toHaveBeenCalled());
  });
});
