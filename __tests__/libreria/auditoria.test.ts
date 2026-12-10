import {
  detenerSeguimientoAuditoria,
  iniciarSeguimientoAuditoria,
  rastrearEvento,
} from '../../src/libreria/auditoria';

describe('libreria/auditoria', () => {
  test('rastrearEvento no lanza', () => {
    expect(() => rastrearEvento('login', { screen: 'Login', success: true })).not.toThrow();
  });

  test('iniciarSeguimientoAuditoria no lanza', () => {
    expect(() => iniciarSeguimientoAuditoria()).not.toThrow();
  });

  test('detenerSeguimientoAuditoria no lanza', () => {
    expect(() => detenerSeguimientoAuditoria()).not.toThrow();
  });
});
