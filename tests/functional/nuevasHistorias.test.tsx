import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { describe, expect, it, jest } from '@jest/globals';
import { ProveedorIdioma } from '../../src/i18n/ContextoIdioma';
import { ProveedorTema } from '../../src/tema/ContextoTema';
import PantallaTransferencia from '../../src/pantallas/app/PantallaTransferencia';
import PantallaServicios from '../../src/pantallas/app/PantallaServicios';

const mockUseEstadoApp = jest.fn();

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockUseEstadoApp(),
}));

const destinatario = {
  id: 'payee-1',
  name: 'Ana Torres',
  bank: 'Banco Nova',
  account: '****1234',
  iniciales: 'AT',
};

const recibo = {
  id: 'bill-1',
  billerKey: 'luz',
  supplyNumber: 'SUM-123',
  name: 'Luz del Sur',
  meta: 'Suministro SUM-123',
  icon: 'lightbulb',
  amount: 85,
  due: 'Vence pronto',
  dueColor: 'warn' as const,
  period: 'Septiembre 2026',
  expiry: '30/09/2026',
  consumption: '120 kWh',
  paid: false,
  suspended: false,
};

function renderWithProviders(element: React.ReactElement) {
  return render(
    <ProveedorTema>
      <ProveedorIdioma>{element}</ProveedorIdioma>
    </ProveedorTema>,
  );
}

describe('historias funcionales HU-05 y HU-07', () => {
  it('solicita OTP antes de autorizar una transferencia', async () => {
    const solicitarOtpTransferencia = jest.fn<() => Promise<{ ok: boolean }>>().mockResolvedValue({ ok: true });
    const ejecutarTransferencia = jest.fn();
    mockUseEstadoApp.mockReturnValue({
      destinatarios: [destinatario],
      disponible: 500,
      solicitarOtpTransferencia,
      ejecutarTransferencia,
      agregarDestinatario: jest.fn(),
      otpRestante: 0,
    });

    renderWithProviders(<PantallaTransferencia />);

    fireEvent.press(screen.getByText('Ana Torres'));
    fireEvent.changeText(screen.getByPlaceholderText('0.00'), '125');
    fireEvent.changeText(screen.getByPlaceholderText('Alquiler, préstamo, regalo…'), 'Ahorro');
    fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));

    await waitFor(() => expect(solicitarOtpTransferencia).toHaveBeenCalledTimes(1));
    expect(screen.getByText('Confirma con tu token')).toBeTruthy();
    expect(ejecutarTransferencia).not.toHaveBeenCalled();
  });

  it('registra un destinatario nuevo con los datos ingresados', async () => {
    const agregarDestinatario = jest.fn<() => Promise<typeof destinatario>>().mockResolvedValue({
      id: 'payee-2',
      name: 'Carlos Ruiz',
      bank: 'Cuenta agregada',
      account: '···6789',
      iniciales: 'CR',
    });
    mockUseEstadoApp.mockReturnValue({
      destinatarios: [],
      disponible: 500,
      solicitarOtpTransferencia: jest.fn(),
      ejecutarTransferencia: jest.fn(),
      agregarDestinatario,
      otpRestante: 0,
    });

    renderWithProviders(<PantallaTransferencia />);

    fireEvent.press(screen.getByText('Agregar cuenta de otro banco'));
    fireEvent.changeText(screen.getByLabelText('Nombre del titular'), ' Carlos Ruiz ');
    fireEvent.changeText(screen.getByLabelText('Entidad financiera'), 'Banco Nova');
    fireEvent.changeText(screen.getByLabelText('Cuenta o CCI'), '123456789');
    fireEvent.press(screen.getByRole('button', { name: 'Guardar contacto' }));

    await waitFor(() =>
      expect(agregarDestinatario).toHaveBeenCalledWith({
        name: 'Carlos Ruiz',
        bank: 'Banco Nova',
        accountNumber: '123456789',
      }),
    );
  });

  it('paga un recibo y muestra la confirmación del pago', async () => {
    const pagarRecibo = jest.fn<() => Promise<{ ok: boolean }>>().mockResolvedValue({ ok: true });
    mockUseEstadoApp.mockReturnValue({
      servicios: [recibo],
      disponible: 500,
      pagarRecibo,
      suspenderRecibo: jest.fn(),
      reanudarRecibo: jest.fn(),
    });

    renderWithProviders(<PantallaServicios />);

    fireEvent.press(screen.getByText('Luz del Sur'));
    fireEvent.press(screen.getByRole('button', { name: 'Pagar S/ 85.00' }));

    await waitFor(() => expect(pagarRecibo).toHaveBeenCalledWith('bill-1'));
    expect(screen.getByText('Recibo pagado')).toBeTruthy();
  });

  it('permite suspender un servicio domiciliado', async () => {
    const suspenderRecibo = jest.fn<() => Promise<{ ok: boolean; bill: typeof recibo }>>().mockResolvedValue({
      ok: true,
      bill: { ...recibo, suspended: true },
    });
    mockUseEstadoApp.mockReturnValue({
      servicios: [recibo],
      disponible: 500,
      pagarRecibo: jest.fn(),
      suspenderRecibo,
      reanudarRecibo: jest.fn(),
    });

    renderWithProviders(<PantallaServicios />);

    fireEvent.press(screen.getByText('Luz del Sur'));
    fireEvent.press(screen.getByRole('button', { name: 'Suspender este servicio' }));

    await waitFor(() => expect(suspenderRecibo).toHaveBeenCalledWith('bill-1'));
    expect(screen.getByText(/está suspendido/i)).toBeTruthy();
  });
});
