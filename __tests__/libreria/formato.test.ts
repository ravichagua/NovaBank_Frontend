import { dinero, enmascararCorreo, enmascararTelefono, mmss } from '../../src/libreria/formato';

describe('libreria/formato', () => {
  test('dinero formatea enteros con dos decimales', () => {
    expect(dinero(10)).toBe('S/ 10.00');
  });

  test('dinero formatea montos con centavos', () => {
    expect(dinero(3250.75)).toContain('3');
    expect(dinero(3250.75)).toContain('250.75');
    expect(dinero(3250.75).startsWith('S/ ')).toBe(true);
  });

  test('dinero formatea cero', () => {
    expect(dinero(0)).toBe('S/ 0.00');
  });

  test('dinero formatea montos negativos', () => {
    expect(dinero(-15.5)).toContain('-');
    expect(dinero(-15.5)).toContain('15.50');
  });

  test('mmss formatea menos de un minuto', () => {
    expect(mmss(9)).toBe('0:09');
  });

  test('mmss formatea un minuto exacto', () => {
    expect(mmss(60)).toBe('1:00');
  });

  test('mmss formatea minutos y segundos', () => {
    expect(mmss(125)).toBe('2:05');
  });

  test('mmss formatea cero', () => {
    expect(mmss(0)).toBe('0:00');
  });

  test('enmascararCorreo deja dominio visible', () => {
    expect(enmascararCorreo('ana.torres@email.com')).toBe('ana.···@email.com');
  });

  test('enmascararCorreo con correo corto', () => {
    expect(enmascararCorreo('ab@x.com')).toBe('ab···@x.com');
  });

  test('enmascararCorreo sin dominio retorna el valor original', () => {
    expect(enmascararCorreo('sin-arroba')).toBe('sin-arroba');
  });

  test('enmascararTelefono muestra últimos 3 dígitos', () => {
    expect(enmascararTelefono('999888777')).toBe('+51 ··· 777');
  });

  test('enmascararTelefono con número corto', () => {
    expect(enmascararTelefono('12')).toBe('+51 ··· 12');
  });

  test('dinero no pierde precisión en dos decimales', () => {
    expect(dinero(1.999)).toMatch(/2\.00$/);
  });

  test('mmss rellena segundos con cero a la izquierda', () => {
    expect(mmss(61)).toBe('1:01');
  });

  test('enmascararCorreo conserva el dominio completo', () => {
    expect(enmascararCorreo('usuario@novabank.pe').endsWith('@novabank.pe')).toBe(true);
  });

  test('dinero antepone símbolo soles', () => {
    expect(dinero(1).startsWith('S/')).toBe(true);
  });

  test('mmss con valor grande', () => {
    expect(mmss(600)).toBe('10:00');
  });

  test('enmascararTelefono siempre usa prefijo +51', () => {
    expect(enmascararTelefono('900111222').startsWith('+51')).toBe(true);
  });

  test('enmascararCorreo muestra primeros 4 caracteres del local', () => {
    expect(enmascararCorreo('correo.largo@dom.com').startsWith('corr')).toBe(true);
  });
});
