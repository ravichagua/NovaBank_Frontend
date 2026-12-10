import { crearEstadoAppMock, usuarioMock, transaccionesMock, serviciosMock, destinatariosMock } from '../../test-utils/mockEstadoApp';

describe('test-utils/mockEstadoApp', () => {
  test('expone usuario mock', () => {
    expect(usuarioMock.email).toContain('@');
    expect(usuarioMock.dni).toHaveLength(8);
  });

  test('expone transacciones mock', () => {
    expect(transaccionesMock.length).toBeGreaterThan(0);
    expect(transaccionesMock.some((t) => t.category === 'qr')).toBe(true);
  });

  test('expone servicios y destinatarios', () => {
    expect(serviciosMock[0].name).toBeTruthy();
    expect(destinatariosMock[0].bank).toBeTruthy();
  });

  test('crearEstadoAppMock aplica overrides', () => {
    const estado = crearEstadoAppMock({ disponible: 10, tarjetaBloqueada: true });
    expect(estado.disponible).toBe(10);
    expect(estado.tarjetaBloqueada).toBe(true);
  });

  test('invoca helpers de auth y sesión', async () => {
    const estado = crearEstadoAppMock();
    await expect(estado.iniciarSesion()).resolves.toEqual({ ok: true });
    await expect(estado.restaurarSesion()).resolves.toBe(true);
    estado.setExpirado();
    estado.iniciarRecuperacion();
    estado.reenviarOtp();
    estado.iniciarRegistro();
    estado.setDniEscaneado(null);
    estado.verificarCorreoRegistro();
    await expect(estado.cerrarSesion()).resolves.toBeUndefined();
    estado.setSesion('in');
    estado.tocar();
  });

  test('invoca helpers de tarjeta y cuenta', async () => {
    const estado = crearEstadoAppMock();
    await expect(estado.solicitarBloqueoTarjeta()).resolves.toEqual({ ok: true });
    await expect(estado.solicitarOtpPerfil()).resolves.toEqual({ ok: true });
    await expect(estado.revelarCvv()).resolves.toEqual({ ok: true, cvv: '123' });
    await expect(estado.refrescarCuenta()).resolves.toBeUndefined();
  });

  test('invoca helpers de servicios y qr', async () => {
    const estado = crearEstadoAppMock();
    await expect(estado.pagarRecibo()).resolves.toEqual({ ok: true });
    await expect(estado.afiliarServicio()).resolves.toMatchObject({ ok: true });
    await expect(estado.suspenderRecibo()).resolves.toEqual({ ok: true });
    await expect(estado.reanudarRecibo()).resolves.toEqual({ ok: true });
    await expect(estado.pagarQr()).resolves.toMatchObject({ ok: true });
  });

  test('invoca helpers de transferencia y perfil', async () => {
    const estado = crearEstadoAppMock();
    await expect(estado.solicitarOtpTransferencia()).resolves.toEqual({ ok: true });
    await expect(estado.ejecutarTransferencia()).resolves.toMatchObject({ ok: true });
    await expect(estado.agregarDestinatario()).resolves.toMatchObject({ ok: true });
    await expect(estado.confirmarCambioCorreo()).resolves.toEqual({ ok: true });
    await expect(estado.confirmarCambioTelefono()).resolves.toEqual({ ok: true });
    await expect(estado.cambiarContrasena()).resolves.toEqual({ ok: true });
  });

  test('invoca helpers de registro', async () => {
    const estado = crearEstadoAppMock();
    estado.setFotoFrenteDni('x');
    estado.setNumeroFrenteDni('12345678');
    estado.setSelfiePendiente('y');
    await expect(estado.completarRegistro()).resolves.toEqual({ ok: true });
  });
});
