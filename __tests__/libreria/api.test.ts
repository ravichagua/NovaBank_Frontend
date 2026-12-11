process.env.EXPO_PUBLIC_API_URL = 'https://api.test';

const mockGuardarTokens = jest.fn((..._args: unknown[]) => Promise.resolve());
const mockObtenerTokenAcceso = jest.fn((..._args: unknown[]) => Promise.resolve<string | null>('access-token'));
const mockObtenerTokenRefresco = jest.fn((..._args: unknown[]) => Promise.resolve<string | null>('refresh-token'));
const mockLimpiarTokens = jest.fn((..._args: unknown[]) => Promise.resolve());

jest.mock('../../src/libreria/tokensSeguros', () => ({
  guardarTokens: (...a: unknown[]) => mockGuardarTokens(...a),
  obtenerTokenAcceso: (...a: unknown[]) => mockObtenerTokenAcceso(...a),
  obtenerTokenRefresco: (...a: unknown[]) => mockObtenerTokenRefresco(...a),
  limpiarTokens: (...a: unknown[]) => mockLimpiarTokens(...a),
  obtenerUltimaCuenta: jest.fn(() => Promise.resolve(null)),
  limpiarUltimaCuenta: jest.fn(() => Promise.resolve()),
}));

jest.mock('expo-device', () => ({
  manufacturer: 'TestCo',
  modelName: 'ModelX',
  deviceName: 'Phone',
}));

jest.mock('expo-constants', () => ({
  expoConfig: { version: '1.2.3' },
}));

const {
  ApiError,
  SessionExpiredError,
  accountApi,
  auditApi,
  authApi,
  billsApi,
  dniApi,
  notificationsApi,
  payeesApi,
  profileApi,
  qrApi,
  securityApi,
  statementsApi,
  transactionsApi,
  transfersApi,
  verificationApi,
  withdrawalsApi,
  withTimeout,
}: typeof import('../../src/libreria/api') = require('../../src/libreria/api');

function jsonResponse(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => 'application/json' },
    json: async () => body,
  } as unknown as Response;
}

describe('libreria/api', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockObtenerTokenAcceso.mockResolvedValue('access-token');
    mockObtenerTokenRefresco.mockResolvedValue('refresh-token');
    global.fetch = jest.fn();
  });

  test('ApiError guarda status y details', () => {
    const err = new ApiError(400, 'malo', { field: 'email' });
    expect(err.status).toBe(400);
    expect(err.message).toBe('malo');
    expect(err.details).toEqual({ field: 'email' });
  });

  test('SessionExpiredError es Error', () => {
    expect(new SessionExpiredError('x')).toBeInstanceOf(Error);
  });

  test('withTimeout resuelve a tiempo', async () => {
    await expect(withTimeout(Promise.resolve(7), 1000)).resolves.toBe(7);
  });

  test('withTimeout rechaza por timeout', async () => {
    await expect(withTimeout(new Promise(() => {}), 20)).rejects.toThrow('timeout');
  });

  test('dniApi.lookup', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce(jsonResponse(200, { dni: '12345678', fullName: 'Ana' }));
    await expect(dniApi.lookup('12345678')).resolves.toMatchObject({ dni: '12345678' });
  });

  test('rawRequest lanza ApiError', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce(jsonResponse(400, { error: 'bad' }));
    await expect(dniApi.lookup('x')).rejects.toBeInstanceOf(ApiError);
  });

  test('verificationApi request/verify/faceMatch', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(jsonResponse(200, { matched: true, confidence: 0.9, threshold: 0.7 }));
    await verificationApi.requestRegisterOtp('a@b.com');
    await verificationApi.verifyRegisterOtp('a@b.com', '123456');
    await expect(verificationApi.faceMatch({ dni: '1', selfie: 's', dniPhoto: 'd' })).resolves.toMatchObject({ matched: true });
  });

  test('accountApi get/block/pay/cvv', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce(jsonResponse(200, { accountNumber: '1', availableBalance: 10 }))
      .mockResolvedValueOnce(jsonResponse(200, { cardBlocked: true }))
      .mockResolvedValueOnce(jsonResponse(200, { accountNumber: '1' }))
      .mockResolvedValueOnce(jsonResponse(200, { cvv: '999' }));
    await expect(accountApi.get()).resolves.toMatchObject({ accountNumber: '1' });
    await expect(accountApi.setCardBlocked(true)).resolves.toEqual({ cardBlocked: true });
    await accountApi.pagarTarjeta(50);
    await expect(accountApi.revelarCvv('123456')).resolves.toEqual({ cvv: '999' });
  });

  test('transactionsApi.list', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce(jsonResponse(200, { items: [{ id: '1' }] }));
    await expect(transactionsApi.list(10)).resolves.toEqual([{ id: '1' }]);
  });

  test('notificationsApi', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce(jsonResponse(200, { items: [] }))
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(jsonResponse(200, {}));
    await expect(notificationsApi.list()).resolves.toEqual([]);
    await notificationsApi.markAllRead();
    await notificationsApi.markRead('n1');
    await notificationsApi.deleteAll();
  });

  test('payeesApi', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce(jsonResponse(200, { items: [{ id: 'p1' }] }))
      .mockResolvedValueOnce(jsonResponse(200, { id: 'p2', name: 'X', bank: 'BCP', accountNumber: '1', initials: 'X', inactive: false }));
    await expect(payeesApi.list()).resolves.toHaveLength(1);
    await expect(payeesApi.create({ name: 'X', bank: 'BCP', accountNumber: '1' })).resolves.toMatchObject({ id: 'p2' });
  });

  test('transfersApi', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(jsonResponse(200, { transactionId: 't1', amount: 10, concept: 'x', payee: { name: 'A', bank: 'B', accountNumber: '1' }, reference: 'R', createdAt: 'now' }));
    await transfersApi.requestOtp();
    await expect(transfersApi.execute({ payeeId: 'p', amount: 10, concept: 'x', otpCode: '123456' })).resolves.toMatchObject({ transactionId: 't1' });
  });

  test('profileApi', async () => {
    const user = { id: 'u', email: 'a@b.com', fullName: 'Ana', phone: null, dni: null };
    (fetch as jest.Mock)
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(jsonResponse(200, { user }))
      .mockResolvedValueOnce(jsonResponse(200, { user }))
      .mockResolvedValueOnce(jsonResponse(200, {}));
    await profileApi.requestOtp();
    await expect(profileApi.updateEmail('n@b.com', '123456')).resolves.toEqual(user);
    await expect(profileApi.updatePhone('999', '123456')).resolves.toEqual(user);
    await profileApi.updatePassword('old', 'newpass123', '123456');
  });

  test('securityApi', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce(jsonResponse(200, { compra: true, retiro: true, login: true, promo: false }))
      .mockResolvedValueOnce(jsonResponse(200, { compra: false, retiro: true, login: true, promo: false }))
      .mockResolvedValueOnce(jsonResponse(200, { limitOnline: 1, limitAtm: 2, geoPeru: true, geoIntl: false }))
      .mockResolvedValueOnce(jsonResponse(200, { limitOnline: 3, limitAtm: 2, geoPeru: true, geoIntl: false }))
      .mockResolvedValueOnce(jsonResponse(200, { items: [{ id: 's1', device: 'x', ip: null, createdAt: 'n', current: true }] }))
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(jsonResponse(200, {}));
    await securityApi.getAlerts();
    await securityApi.updateAlerts({ compra: false, retiro: true, login: true, promo: false });
    await securityApi.getLimits();
    await securityApi.updateLimits({ limitOnline: 3, limitAtm: 2, geoPeru: true, geoIntl: false });
    await expect(securityApi.listSessions('r')).resolves.toHaveLength(1);
    await securityApi.revocarSesion('s1');
    await securityApi.revocarOtrasSesiones('r');
  });

  test('statementsApi/billsApi/withdrawalsApi/qrApi/auditApi', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(jsonResponse(200, { items: [] }))
      .mockResolvedValueOnce(jsonResponse(200, { items: [{ key: 'luz', name: 'Luz', category: 'luz', icon: 'bolt', iconBg: '#fff', iconFg: '#000', fieldLabel: 'Suministro', fieldPlaceholder: '123' }] }))
      .mockResolvedValueOnce(jsonResponse(200, { id: 'b1' }))
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(jsonResponse(200, { id: 'b1', suspended: true }))
      .mockResolvedValueOnce(jsonResponse(200, { id: 'b1', suspended: false }))
      .mockResolvedValueOnce(jsonResponse(200, { id: 'w1', code: '123', amount: 50, expiresAt: 'x' }))
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(jsonResponse(200, { id: 'w1', code: '999', amount: 50, expiresAt: 'y' }))
      .mockResolvedValueOnce(jsonResponse(200, { transactionId: 'q1', merchant: 'Cafe', amount: 5, createdAt: 'n' }))
      .mockResolvedValueOnce(jsonResponse(200, {}));
    await statementsApi.send(1, 2026, 'Clave-PDF-2026');
    await billsApi.list();
    await billsApi.catalog();
    await billsApi.affiliate('luz', '123');
    await billsApi.pay('b1');
    await billsApi.suspend('b1');
    await billsApi.resume('b1');
    await withdrawalsApi.create(50);
    await withdrawalsApi.cancel('w1');
    await withdrawalsApi.renew('w1');
    await qrApi.pay('Cafe', 5);
    await auditApi.sendEvents([{ action: 'tap' }]);
  });

  test('authApi register/login/face/me/reset/logout', async () => {
    const user = { id: 'u', email: 'a@b.com', fullName: 'Ana', phone: null, dni: null };
    const auth = { user, accessToken: 'a', refreshToken: 'r' };
    (fetch as jest.Mock)
      .mockResolvedValueOnce(jsonResponse(200, auth))
      .mockResolvedValueOnce(jsonResponse(200, auth))
      .mockResolvedValueOnce(jsonResponse(200, auth))
      .mockResolvedValueOnce(jsonResponse(200, user))
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(jsonResponse(200, {}));
    await expect(authApi.register({ email: 'a@b.com', password: 'x', fullName: 'Ana', otpCode: '123456' })).resolves.toEqual(user);
    expect(mockGuardarTokens).toHaveBeenCalled();
    await authApi.iniciarSesion({ email: 'a@b.com', password: 'x' });
    await authApi.faceLogin({ email: 'a@b.com', selfie: 's' });
    await expect(authApi.me()).resolves.toEqual(user);
    await authApi.requestPasswordReset('a@b.com');
    await authApi.confirmPasswordReset({ email: 'a@b.com', code: '123456', newPassword: 'NuevaClave1' });
    await authApi.cerrarSesion();
    expect(mockLimpiarTokens).toHaveBeenCalled();
  });

  test('authedRequest refresca en 401', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce(jsonResponse(401, { error: 'expired' }))
      .mockResolvedValueOnce(jsonResponse(200, { accessToken: 'new', refreshToken: 'newr', user: { id: 'u', email: 'a', fullName: 'A', phone: null, dni: null } }))
      .mockResolvedValueOnce(jsonResponse(200, { accountNumber: '1' }));
    await expect(accountApi.get()).resolves.toMatchObject({ accountNumber: '1' });
    expect(mockGuardarTokens).toHaveBeenCalled();
  });

  test('refresh sin token lanza SessionExpiredError', async () => {
    mockObtenerTokenAcceso.mockResolvedValueOnce('old');
    mockObtenerTokenRefresco.mockResolvedValueOnce(null);
    (fetch as jest.Mock).mockResolvedValueOnce(jsonResponse(401, { error: 'expired' }));
    await expect(accountApi.get()).rejects.toBeInstanceOf(SessionExpiredError);
  });

  test('logout sin refresh no llama API', async () => {
    mockObtenerTokenRefresco.mockResolvedValueOnce(null);
    await authApi.cerrarSesion();
    expect(fetch).not.toHaveBeenCalled();
  });
});
