// The integration suite uses lightweight fetch mocks whose runtime shape is
// intentionally narrower than the React Native Request/Response types.
// @ts-nocheck
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

const mockTokens = {
  access: 'access-token',
  refresh: 'refresh-token',
};

jest.mock('../../src/libreria/tokensSeguros', () => ({
  limpiarTokens: jest.fn().mockResolvedValue(undefined),
  obtenerTokenAcceso: jest.fn<() => Promise<string | null>>().mockResolvedValue(mockTokens.access),
  obtenerTokenRefresco: jest.fn<() => Promise<string | null>>().mockResolvedValue(mockTokens.refresh),
  guardarTokens: jest.fn().mockResolvedValue(undefined),
}));

function respuesta(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => 'application/json' },
    json: jest.fn().mockResolvedValue(body),
  };
}

describe('interoperabilidad entre la app y la API REST', () => {
  let fetchMock: jest.Mock;
  let api: typeof import('../../src/libreria/api');

  beforeEach(async () => {
    process.env.EXPO_PUBLIC_API_URL = 'https://api.test';
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
    jest.resetModules();
    api = require('../../src/libreria/api') as typeof import('../../src/libreria/api');
  });

  it('envía un pago QR con el contrato JSON esperado y procesa el recibo', async () => {
    fetchMock.mockResolvedValue(
      respuesta({ transactionId: 'tx-qr-1', merchant: 'Cafetería Nova', amount: 35, createdAt: '2026-11-04T20:00:00Z' }),
    );

    const recibo = await api.qrApi.pay('Cafetería Nova', 35);

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.test/api/qr/pay',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ merchant: 'Cafetería Nova', amount: 35 }),
        headers: expect.objectContaining({
          Authorization: 'Bearer access-token',
          'Content-Type': 'application/json',
          'X-Platform': expect.any(String),
        }),
      }),
    );
    expect(recibo).toEqual(expect.objectContaining({ transactionId: 'tx-qr-1', amount: 35 }));
  });

  it('afilia un servicio y envía el pago al endpoint correspondiente', async () => {
    fetchMock
      .mockResolvedValueOnce(respuesta({ id: 'bill-1', billerKey: 'luz-sur', supplyNumber: 'SUM-456', amount: 40 }))
      .mockResolvedValueOnce(respuesta(null));

    const bill = await api.billsApi.affiliate('luz-sur', 'SUM-456');
    await api.billsApi.pay(bill.id);

    expect(fetchMock.mock.calls[0][0]).toBe('https://api.test/api/bills/affiliate');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body as string)).toEqual({
      billerKey: 'luz-sur',
      supplyNumber: 'SUM-456',
    });
    expect(fetchMock.mock.calls[1][0]).toBe('https://api.test/api/bills/bill-1/pay');
    expect(fetchMock.mock.calls[1][1]).toEqual(
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer access-token' }),
      }),
    );
  });

  it('solicita OTP y ejecuta una transferencia con destinatario, monto y código', async () => {
    fetchMock
      .mockResolvedValueOnce(respuesta(null))
      .mockResolvedValueOnce(
        respuesta({
          transactionId: 'tx-transfer-1',
          amount: 125,
          concept: 'Ahorro',
          payee: { name: 'Ana Torres', bank: 'Banco Nova', accountNumber: '****1234' },
          reference: 'REF-001',
          createdAt: '2026-11-04T20:00:00Z',
        }),
      );

    await api.transfersApi.requestOtp();
    const comprobante = await api.transfersApi.execute({
      payeeId: 'payee-1',
      amount: 125,
      concept: 'Ahorro',
      otpCode: '123456',
    });

    expect(fetchMock.mock.calls[0][0]).toBe('https://api.test/api/transfers/otp/request');
    expect(fetchMock.mock.calls[1][0]).toBe('https://api.test/api/transfers');
    expect(JSON.parse(fetchMock.mock.calls[1][1].body as string)).toEqual({
      payeeId: 'payee-1',
      amount: 125,
      concept: 'Ahorro',
      otpCode: '123456',
    });
    expect(comprobante.reference).toBe('REF-001');
  });

  it('renueva el access token ante un 401 y reintenta la solicitud protegida', async () => {
    fetchMock
      .mockResolvedValueOnce(respuesta({ error: 'No autenticado' }, 401))
      .mockResolvedValueOnce(respuesta({ accessToken: 'new-access', refreshToken: 'new-refresh', user: {} }))
      .mockResolvedValueOnce(respuesta({ accountNumber: '191-7734-2201', availableBalance: 500 }));

    const cuenta = await api.accountApi.get();

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[1][0]).toBe('https://api.test/api/auth/refresh');
    expect(JSON.parse(fetchMock.mock.calls[1][1].body as string)).toEqual({ refreshToken: 'refresh-token' });
    expect(fetchMock.mock.calls[2][1].headers).toEqual(expect.objectContaining({ Authorization: 'Bearer new-access' }));
    expect(cuenta.availableBalance).toBe(500);
  });

  it('convierte respuestas HTTP no exitosas en ApiError con estado y mensaje', async () => {
    fetchMock.mockResolvedValue(respuesta({ error: 'Saldo insuficiente' }, 400));

    await expect(api.qrApi.pay('Comercio', 9999)).rejects.toMatchObject({
      name: 'Error',
      status: 400,
      message: 'Saldo insuficiente',
      details: { error: 'Saldo insuficiente' },
    });
  });

  it('conserva los tokens cuando la renovación falla temporalmente', async () => {
    fetchMock
      .mockResolvedValueOnce(respuesta({ error: 'Token inválido o expirado' }, 401))
      .mockResolvedValueOnce(respuesta({ error: 'Servicio no disponible' }, 503));
    const { limpiarTokens } = require('../../src/libreria/tokensSeguros');

    await expect(api.accountApi.get()).rejects.toMatchObject({ status: 503 });
    expect(limpiarTokens).not.toHaveBeenCalled();
  });
});
