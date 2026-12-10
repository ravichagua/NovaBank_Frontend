import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { ProveedorIdioma } from '../../src/i18n/ContextoIdioma';
import { ProveedorTema } from '../../src/tema/ContextoTema';
import PantallaQr from '../../src/pantallas/app/PantallaQr';
import PantallaCatalogoServicios from '../../src/pantallas/app/PantallaCatalogoServicios';
import PantallaConsultaServicio from '../../src/pantallas/app/PantallaConsultaServicio';

const mockUseEstadoApp = jest.fn();
const mockNavigate = jest.fn();
const mockBiller = {
  key: 'luz-sur',
  category: 'luz' as const,
  name: 'Luz del Sur',
  fieldLabel: 'Número de suministro',
  fieldPlaceholder: 'Ingresa tu suministro',
  icon: 'lightbulb',
  iconBg: '#fff',
  iconFg: '#000',
};

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockUseEstadoApp(),
}));

jest.mock('../../src/libreria/api', () => ({
  billsApi: {
    catalog: jest.fn<() => Promise<unknown[]>>().mockResolvedValue([
      {
        key: 'luz-sur',
        category: 'luz',
        name: 'Luz del Sur',
        fieldLabel: 'Número de suministro',
        fieldPlaceholder: 'Ingresa tu suministro',
        icon: 'lightbulb',
        iconBg: '#fff',
        iconFg: '#000',
      },
      {
        key: 'agua-norte',
        category: 'agua',
        name: 'Agua Norte',
        fieldLabel: 'Número de suministro',
        fieldPlaceholder: 'Ingresa tu suministro',
        icon: 'water',
        iconBg: '#fff',
        iconFg: '#000',
      },
    ]),
  },
}));

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, goBack: jest.fn() }),
  useRoute: () => ({ params: { biller: mockBiller } }),
}));

jest.mock('../../src/componentes/HojaInferior', () => {
  const React = require('react');
  const { View } = require('react-native');
  return ({ visible, children }: { visible: boolean; children: React.ReactNode }) =>
    visible ? React.createElement(View, null, children) : null;
});

const recibo = {
  id: 'bill-qr-1',
  billerKey: mockBiller.key,
  supplyNumber: 'SUM-456',
  name: mockBiller.name,
  meta: 'Suministro SUM-456',
  icon: mockBiller.icon,
  amount: 40,
  due: 'Vence pronto',
  dueColor: 'warn' as const,
  period: 'Septiembre 2026',
  expiry: '30/09/2026',
  consumption: '90 kWh',
  paid: false,
  suspended: false,
};

function providers(element: React.ReactElement) {
  return render(
    <ProveedorTema>
      <ProveedorIdioma>{element}</ProveedorIdioma>
    </ProveedorTema>,
  );
}

describe('historias funcionales HU-06 y consulta de servicios HU-07', () => {
  beforeEach(() => {
    mockUseEstadoApp.mockReset();
    mockNavigate.mockClear();
  });

  it('muestra el QR propio con la cuenta del usuario', () => {
    mockUseEstadoApp.mockReturnValue({
      usuario: { accountNumber: '191-7734-2201', name: 'Ana Quispe' },
      disponible: 500,
      pagarQr: jest.fn(),
      transacciones: [],
    });

    providers(<PantallaQr />);
    fireEvent.press(screen.getByText('Mi QR'));

    expect(screen.getByTestId('qr-code').props.accessibilityLabel).toBe('NOVABANK|191-7734-2201|Ana Quispe');
    expect(screen.getByText('Ana Quispe')).toBeTruthy();
  });

  it('permite ingresar manualmente un QR y procesar su pago', async () => {
    const pagarQr = jest.fn<() => Promise<{ ok: boolean }>>().mockResolvedValue({ ok: true });
    mockUseEstadoApp.mockReturnValue({
      usuario: { accountNumber: '191-7734-2201', name: 'Ana Quispe' },
      disponible: 500,
      pagarQr,
      transacciones: [],
    });

    providers(<PantallaQr />);
    fireEvent.press(screen.getByText('Código'));
    await waitFor(() => expect(screen.getByText('Pagar con QR')).toBeTruthy());
    fireEvent.changeText(screen.getByPlaceholderText('0.00'), '35');
    fireEvent.press(screen.getByRole('button', { name: 'Confirmar pago' }));

    await waitFor(() => expect(pagarQr).toHaveBeenCalledWith('MANUAL', 35));
    expect(screen.getByText('Pago realizado')).toBeTruthy();
  });

  it('filtra el catálogo y navega al formulario del proveedor', async () => {
    mockUseEstadoApp.mockReturnValue({ servicios: [] });
    providers(<PantallaCatalogoServicios />);

    await waitFor(() => expect(screen.getByText('Luz del Sur')).toBeTruthy());
    fireEvent.changeText(screen.getByPlaceholderText('Buscar empresa'), 'agua');

    expect(screen.getByText('Agua Norte')).toBeTruthy();
    expect(screen.queryByText('Luz del Sur')).toBeNull();
    fireEvent.press(screen.getByText('Agua Norte'));

    expect(mockNavigate).toHaveBeenCalledWith('ServiceLookup', {
      biller: expect.objectContaining({ name: 'Agua Norte' }),
    });
  });

  it('consulta un suministro y permite pagar el recibo devuelto', async () => {
    const afiliarServicio = jest.fn<() => Promise<{ ok: boolean; bill: typeof recibo }>>().mockResolvedValue({ ok: true, bill: recibo });
    const pagarRecibo = jest.fn<() => Promise<{ ok: boolean }>>().mockResolvedValue({ ok: true });
    mockUseEstadoApp.mockReturnValue({ disponible: 500, afiliarServicio, pagarRecibo });

    providers(<PantallaConsultaServicio />);
    fireEvent.changeText(screen.getByPlaceholderText('Ingresa tu suministro'), ' SUM-456 ');
    fireEvent.press(screen.getByRole('button', { name: 'Consultar' }));

    await waitFor(() => expect(afiliarServicio).toHaveBeenCalledWith('luz-sur', 'SUM-456'));
    fireEvent.press(screen.getByRole('button', { name: 'Pagar S/ 40.00' }));

    await waitFor(() => expect(pagarRecibo).toHaveBeenCalledWith('bill-qr-1'));
    expect(screen.getByText('Recibo pagado')).toBeTruthy();
  });
});
