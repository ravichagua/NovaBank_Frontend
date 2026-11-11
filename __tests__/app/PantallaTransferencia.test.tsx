import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaTransferencia from '../../src/pantallas/app/PantallaTransferencia';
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

describe('<PantallaTransferencia />', () => {
  test('muestra formulario base', async () => {
    await renderConProveedores(<PantallaTransferencia />);
    expect(await screen.findByText('Transferir')).toBeTruthy();
    expect(screen.getByText('Destinatario')).toBeTruthy();
    expect(screen.getByText('Carlos Ruiz')).toBeTruthy();
    expect(screen.getByText('Monto')).toBeTruthy();
    expect(screen.getByText('Concepto')).toBeTruthy();
    expect(screen.getByText('Continuar')).toBeTruthy();
  });

  test('lista destinatarios', async () => {
    await renderConProveedores(<PantallaTransferencia />);
    expect(await screen.findByText(/BCP/)).toBeTruthy();
  });

  test('abre agregar destinatario', async () => {
    await renderConProveedores(<PantallaTransferencia />);
    fireEvent.press(await screen.findByText('Agregar cuenta de otro banco'));
    expect(await screen.findByPlaceholderText('Nombre del titular')).toBeTruthy();
    expect(screen.getByPlaceholderText('Cuenta o CCI')).toBeTruthy();
  });
});
