import React from 'react';
import { screen } from '@testing-library/react-native';
import PantallaConsultaServicio from '../../src/pantallas/app/PantallaConsultaServicio';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockNavigate = jest.fn();
const mockEstado = crearEstadoAppMock();
const biller = {
  key: 'luz-del-sur',
  name: 'Luz del Sur',
  category: 'luz' as const,
  icon: 'bolt',
  iconBg: '#fff',
  iconFg: '#000',
  fieldLabel: 'Número de suministro',
  fieldPlaceholder: '123456789',
};

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, goBack: jest.fn() }),
  useRoute: () => ({ params: { biller } }),
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

describe('<PantallaConsultaServicio />', () => {
  test('muestra biller y campo', async () => {
    await renderConProveedores(<PantallaConsultaServicio />);
    expect(await screen.findByText('Luz del Sur')).toBeTruthy();
    expect(screen.getByText('Número de suministro')).toBeTruthy();
    expect(screen.getByText('Consultar')).toBeTruthy();
    expect(screen.getByPlaceholderText('123456789')).toBeTruthy();
  });

  test('muestra CTA consultar', async () => {
    await renderConProveedores(<PantallaConsultaServicio />);
    expect(await screen.findByText('Consultar')).toBeTruthy();
  });
});
