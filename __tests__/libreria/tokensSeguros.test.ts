const mockSetItemAsync = jest.fn((..._args: unknown[]) => Promise.resolve());
const mockGetItemAsync = jest.fn((..._args: unknown[]) => Promise.resolve(null as string | null));
const mockDeleteItemAsync = jest.fn((..._args: unknown[]) => Promise.resolve());

jest.mock('expo-secure-store', () => ({
  setItemAsync: (...args: unknown[]) => mockSetItemAsync(...args),
  getItemAsync: (...args: unknown[]) => mockGetItemAsync(...args),
  deleteItemAsync: (...args: unknown[]) => mockDeleteItemAsync(...args),
}));

const tokens = jest.requireActual('../../src/libreria/tokensSeguros') as typeof import('../../src/libreria/tokensSeguros');

describe('libreria/tokensSeguros', () => {
  beforeEach(() => {
    mockSetItemAsync.mockClear();
    mockGetItemAsync.mockClear();
    mockDeleteItemAsync.mockClear();
    mockGetItemAsync.mockResolvedValue(null);
  });

  test('guardarTokens guarda access y refresh', async () => {
    await tokens.guardarTokens('a', 'r');
    expect(mockSetItemAsync).toHaveBeenCalledWith('novabank_access_token', 'a');
    expect(mockSetItemAsync).toHaveBeenCalledWith('novabank_refresh_token', 'r');
  });

  test('obtenerTokenAcceso lee secure store', async () => {
    mockGetItemAsync.mockResolvedValueOnce('tok');
    await expect(tokens.obtenerTokenAcceso()).resolves.toBe('tok');
  });

  test('obtenerTokenRefresco lee secure store', async () => {
    mockGetItemAsync.mockResolvedValueOnce('ref');
    await expect(tokens.obtenerTokenRefresco()).resolves.toBe('ref');
  });

  test('limpiarTokens borra ambos', async () => {
    await tokens.limpiarTokens();
    expect(mockDeleteItemAsync).toHaveBeenCalledWith('novabank_access_token');
    expect(mockDeleteItemAsync).toHaveBeenCalledWith('novabank_refresh_token');
  });

  test('guardarUltimoCorreo', async () => {
    await tokens.guardarUltimoCorreo('ana@email.com');
    expect(mockSetItemAsync).toHaveBeenCalledWith('novabank_last_email', 'ana@email.com');
  });

  test('obtenerUltimoCorreo', async () => {
    mockGetItemAsync.mockResolvedValueOnce('ana@email.com');
    await expect(tokens.obtenerUltimoCorreo()).resolves.toBe('ana@email.com');
  });

  test('guardarUltimaCuenta', async () => {
    await tokens.guardarUltimaCuenta('ana@email.com', 'Ana Torres');
    expect(mockSetItemAsync).toHaveBeenCalledWith('novabank_last_email', 'ana@email.com');
    expect(mockSetItemAsync).toHaveBeenCalledWith('novabank_last_name', 'Ana Torres');
  });

  test('obtenerUltimaCuenta null si falta dato', async () => {
    mockGetItemAsync.mockResolvedValueOnce('ana@email.com');
    mockGetItemAsync.mockResolvedValueOnce(null);
    await expect(tokens.obtenerUltimaCuenta()).resolves.toBeNull();
  });

  test('obtenerUltimaCuenta retorna objeto', async () => {
    mockGetItemAsync.mockResolvedValueOnce('ana@email.com');
    mockGetItemAsync.mockResolvedValueOnce('Ana Torres');
    await expect(tokens.obtenerUltimaCuenta()).resolves.toEqual({
      email: 'ana@email.com',
      fullName: 'Ana Torres',
    });
  });

  test('limpiarUltimaCuenta', async () => {
    await tokens.limpiarUltimaCuenta();
    expect(mockDeleteItemAsync).toHaveBeenCalledWith('novabank_last_email');
    expect(mockDeleteItemAsync).toHaveBeenCalledWith('novabank_last_name');
  });
});
