import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaRegistro from '../../src/pantallas/auth/PantallaRegistro';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockNavigate = jest.fn();
const mockEstado = crearEstadoAppMock({
  dniEscaneado: {
    dni: '12345678',
    nombres: 'ANA',
    apellidoPaterno: 'TORRES',
    apellidoMaterno: 'QUISPE',
    fullName: 'ANA TORRES QUISPE',
  },
});

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, goBack: jest.fn() }),
  useFocusEffect: (cb: () => void) => {
    const React = require('react');
    React.useEffect(() => {
      const cleanup = cb();
      return typeof cleanup === 'function' ? cleanup : undefined;
    }, []);
  },
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

jest.mock('../../src/libreria/api', () => ({
  ApiError: class ApiError extends Error {},
  verificationApi: {
    requestRegisterOtp: jest.fn(() => Promise.resolve()),
    verifyRegisterOtp: jest.fn(() => Promise.resolve()),
  },
}));

describe('<PantallaRegistro />', () => {
  test('muestra título y campos', async () => {
    await renderConProveedores(<PantallaRegistro />);
    expect(await screen.findByText('Crea tu cuenta')).toBeTruthy();
    expect(screen.getByText('Correo electrónico')).toBeTruthy();
    expect(screen.getByText('Contraseña')).toBeTruthy();
    expect(screen.getByText('Continuar')).toBeTruthy();
  });

  test('precarga datos del DNI escaneado', async () => {
    await renderConProveedores(<PantallaRegistro />);
    expect(await screen.findByDisplayValue('ANA')).toBeTruthy();
    expect(screen.getByDisplayValue('12345678')).toBeTruthy();
  });

  test('muestra términos', async () => {
    await renderConProveedores(<PantallaRegistro />);
    expect(await screen.findByText(/Términos/)).toBeTruthy();
  });

  test('permite escribir correo', async () => {
    await renderConProveedores(<PantallaRegistro />);
    fireEvent.changeText(await screen.findByPlaceholderText('tucorreo@gmail.com'), 'ana@email.com');
    expect(await screen.findByDisplayValue('ana@email.com')).toBeTruthy();
  });
});
