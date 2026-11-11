import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import PantallaRegistro from '../../src/pantallas/auth/PantallaRegistro';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockNavigate = jest.fn();
const mockEstado = crearEstadoAppMock({
  dniEscaneado: {
    dni: '87654321',
    nombres: 'LUIS',
    apellidoPaterno: 'RAMOS',
    apellidoMaterno: 'DIAZ',
    fullName: 'LUIS RAMOS DIAZ',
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

describe('<PantallaRegistro /> extra', () => {
  test('precarga identidad y muestra reglas', async () => {
    await renderConProveedores(<PantallaRegistro />);
    expect(await screen.findByDisplayValue('LUIS')).toBeTruthy();
    expect(screen.getByDisplayValue('87654321')).toBeTruthy();
    expect(screen.getAllByText(/Al menos 10/).length).toBeGreaterThan(0);
  });

  test('muestra CTA continuar', async () => {
    await renderConProveedores(<PantallaRegistro />);
    expect(await screen.findByText('Continuar')).toBeTruthy();
    expect(screen.getByText(/Acepto/)).toBeTruthy();
  });
});
