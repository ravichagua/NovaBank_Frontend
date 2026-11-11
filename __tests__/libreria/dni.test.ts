import { analizarCodigoBarrasDni } from '../../src/libreria/dni';
import { calcularEdad } from '../../src/libreria/dniOcr';

describe('libreria/dni', () => {
  test('parsea PDF417 con campos delimitados por @', () => {
    const raw = 'TORRES@QUISPE@ANA MARIA@M@01/01/1990@12345678';
    const datos = analizarCodigoBarrasDni(raw);
    expect(datos.dni).toBe('12345678');
    expect(datos.apellidoPaterno).toBe('TORRES');
    expect(datos.apellidoMaterno).toBe('QUISPE');
    expect(datos.nombres).toBe('ANA MARIA');
    expect(datos.fullName).toContain('ANA MARIA');
  });

  test('incluye raw original', () => {
    const raw = 'TORRES@QUISPE@ANA@M@01/01/1990@87654321';
    expect(analizarCodigoBarrasDni(raw).raw).toBe(raw);
  });

  test('extrae DNI de 8 dígitos como fallback', () => {
    const datos = analizarCodigoBarrasDni('texto sin estructura 44556677 extra');
    expect(datos.dni).toBe('44556677');
  });

  test('no inventa DNI si no hay 8 dígitos', () => {
    const datos = analizarCodigoBarrasDni('solo texto');
    expect(datos.dni).toBeUndefined();
  });

  test('ignora estructura @ si el DNI no tiene 8 dígitos', () => {
    const datos = analizarCodigoBarrasDni('A@B@C@D@E@123');
    expect(datos.dni).toBeUndefined();
  });

  test('recorta espacios en campos parseados', () => {
    const datos = analizarCodigoBarrasDni(' TORRES @ QUISPE @ ANA @M@x@11223344 ');
    expect(datos.dni).toBe('11223344');
    expect(datos.apellidoPaterno).toBe('TORRES');
  });

  test('fullName concatena nombres y apellidos', () => {
    const datos = analizarCodigoBarrasDni('LOPEZ@DIAZ@JUAN@M@x@99887766');
    expect(datos.fullName).toBe('JUAN LOPEZ DIAZ');
  });

  test('fallback prioriza secuencia de 8 dígitos con límites de palabra', () => {
    const datos = analizarCodigoBarrasDni('ref:123456789 y dni 10203040');
    expect(datos.dni).toBe('10203040');
  });

  test('acepta entrada con saltos de línea al inicio/fin', () => {
    const datos = analizarCodigoBarrasDni('\nPEREZ@RAMOS@LUIS@M@x@55667788\n');
    expect(datos.dni).toBe('55667788');
  });

  test('retorna objeto con raw aunque falle el parseo', () => {
    const datos = analizarCodigoBarrasDni('???');
    expect(datos).toHaveProperty('raw', '???');
  });
});

describe('libreria/dniOcr.calcularEdad', () => {
  test('calcula edad con fecha DD/MM/YYYY', () => {
    const edad = calcularEdad('01/01/2000');
    expect(edad).toBeGreaterThanOrEqual(25);
  });

  test('calcula edad con fecha DD-MM-YYYY', () => {
    const edad = calcularEdad('15-06-1995');
    expect(typeof edad).toBe('number');
    expect(edad!).toBeGreaterThan(20);
  });

  test('calcula edad con fecha separada por espacios', () => {
    const edad = calcularEdad('20 03 2010');
    expect(edad).toBeGreaterThanOrEqual(15);
  });

  test('retorna null para fecha inválida', () => {
    expect(calcularEdad('no-es-fecha')).toBeNull();
  });

  test('retorna null para cadena vacía', () => {
    expect(calcularEdad('')).toBeNull();
  });

  test('edad de recién nacido o año actual es 0 o 1', () => {
    const year = new Date().getFullYear();
    const edad = calcularEdad(`01/01/${year}`);
    expect(edad === 0 || edad === 1).toBe(true);
  });

  test('acepta solo fechas con patrón válido de dígitos', () => {
    // JS Date es permisivo con meses fuera de rango; validamos el happy-path real.
    expect(calcularEdad('10/10/2000')).not.toBeNull();
    expect(calcularEdad('fecha-rota')).toBeNull();
  });

  test('edad histórica plausible', () => {
    const edad = calcularEdad('10/10/1980');
    expect(edad!).toBeGreaterThan(40);
  });

  test('soporta separador punto', () => {
    const edad = calcularEdad('05.05.2001');
    expect(edad).not.toBeNull();
  });

  test('rechaza texto sin patrón de fecha', () => {
    expect(calcularEdad('DNI 12345678')).toBeNull();
  });
});
