const mockRecognize = jest.fn();

jest.mock('@react-native-ml-kit/text-recognition', () => ({
  __esModule: true,
  default: { recognize: (...args: unknown[]) => mockRecognize(...args) },
}));

import { analizarFrenteDni, calcularEdad } from '../../src/libreria/dniOcr';

function resultFromText(text: string, lines: string[] = text.split('\n')) {
  return {
    text,
    blocks: [
      {
        lines: lines.map((line) => ({ text: line })),
      },
    ],
  };
}

describe('libreria/dniOcr analizarFrenteDni', () => {
  beforeEach(() => {
    mockRecognize.mockReset();
  });

  test('extrae DNI con etiqueta y fecha de nacimiento antigua', async () => {
    const text = 'DNI 44556677\nNACIMIENTO 15/03/1990\nEMISION 01/01/2020\nVENCIMIENTO 01/01/2030';
    mockRecognize.mockResolvedValueOnce(resultFromText(text));
    const res = await analizarFrenteDni('file://dni.jpg');
    expect(res.dni).toBe('44556677');
    expect(res.birthDate).toBe('15/03/1990');
    expect(res.age).toBeGreaterThan(18);
  });

  test('acepta fechas con espacios', async () => {
    const text = 'CUI 11223344\n01 02 1985\n10 10 2018\n10 10 2028';
    mockRecognize.mockResolvedValueOnce(resultFromText(text));
    const res = await analizarFrenteDni('file://dni.jpg');
    expect(res.dni).toBe('11223344');
    expect(res.birthDate).toBe('01/02/1985');
  });

  test('fallback DNI sin etiqueta', async () => {
    const text = '11223344\n01/01/1992\n01/01/2019\n01/01/2029';
    mockRecognize.mockResolvedValueOnce(resultFromText(text));
    const res = await analizarFrenteDni('file://dni.jpg');
    expect(res.dni).toBe('11223344');
  });

  test('sin fechas válidas', async () => {
    mockRecognize.mockResolvedValueOnce(resultFromText('sin fechas ni dni'));
    const res = await analizarFrenteDni('file://dni.jpg');
    expect(res).toEqual({ dni: null, birthDate: null, age: null });
  });

  test('error OCR retorna nulls', async () => {
    mockRecognize.mockRejectedValueOnce(new Error('fail'));
    await expect(analizarFrenteDni('file://x')).resolves.toEqual({
      dni: null,
      birthDate: null,
      age: null,
    });
  });

  test('ignora fechas inválidas en rango', async () => {
    const text = 'DNI 99887766\n40/20/1990\n01/01/1988\n01/01/2020\n01/01/2030';
    mockRecognize.mockResolvedValueOnce(resultFromText(text));
    const res = await analizarFrenteDni('file://dni.jpg');
    expect(res.birthDate).toBe('01/01/1988');
    expect(res.dni).toBe('99887766');
  });

  test('calcularEdad null con formato inválido', () => {
    expect(calcularEdad('xx')).toBeNull();
  });
});
