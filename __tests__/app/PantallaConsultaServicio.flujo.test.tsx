import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import PantallaConsultaServicio from '../../src/pantallas/app/PantallaConsultaServicio';
import { crearEstadoAppMock, serviciosMock } from '../../test-utils/mockEstadoApp';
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

describe('<PantallaConsultaServicio /> flujo', () => {
  beforeEach(() => {
    mockEstado.afiliarServicio.mockReset();
    mockEstado.pagarRecibo.mockReset();
  });

  test('consulta y paga pendiente', async () => {
    mockEstado.afiliarServicio.mockResolvedValue({ ok: true, bill: { ...serviciosMock[0], paid: false } });
    mockEstado.pagarRecibo.mockResolvedValue({ ok: true });
    await renderConProveedores(<PantallaConsultaServicio />);
    fireEvent.changeText(screen.getByPlaceholderText('123456789'), '999888');
    expect(await screen.findByDisplayValue('999888')).toBeTruthy();
    fireEvent.press(screen.getByText('Consultar'));
    await waitFor(() => expect(mockEstado.afiliarServicio).toHaveBeenCalledWith('luz-del-sur', '999888'));
    expect(await screen.findByText('Monto pendiente')).toBeTruthy();
    fireEvent.press(screen.getByText(/Pagar /));
    expect(await screen.findByText('Recibo pagado')).toBeTruthy();
  });

  test('recibo ya pagado', async () => {
    mockEstado.afiliarServicio.mockResolvedValue({ ok: true, bill: { ...serviciosMock[0], paid: true } });
    await renderConProveedores(<PantallaConsultaServicio />);
    fireEvent.changeText(screen.getByPlaceholderText('123456789'), '111222');
    expect(await screen.findByDisplayValue('111222')).toBeTruthy();
    fireEvent.press(screen.getByText('Consultar'));
    expect(await screen.findByText('Estás al día')).toBeTruthy();
  });

  test('error de afiliación', async () => {
    mockEstado.afiliarServicio.mockResolvedValue({ ok: false, message: 'No encontrado' });
    await renderConProveedores(<PantallaConsultaServicio />);
    fireEvent.changeText(screen.getByPlaceholderText('123456789'), '000111');
    expect(await screen.findByDisplayValue('000111')).toBeTruthy();
    fireEvent.press(screen.getByText('Consultar'));
    expect(await screen.findByText('No encontrado')).toBeTruthy();
  });
});
