const mockDetect = jest.fn();

jest.mock('@react-native-ml-kit/face-detection', () => ({
  __esModule: true,
  default: { detect: (...args: unknown[]) => mockDetect(...args) },
}));

import { ejecutarChequeoRostro, mensajeFalloRostro } from '../../src/libreria/deteccionRostro';

describe('libreria/deteccionRostro', () => {
  beforeEach(() => {
    mockDetect.mockReset();
  });

  test('sin rostros', async () => {
    mockDetect.mockResolvedValueOnce([]);
    await expect(ejecutarChequeoRostro('file://x')).resolves.toEqual({ ok: false, reason: 'no-face' });
  });

  test('múltiples rostros', async () => {
    mockDetect.mockResolvedValueOnce([
      { leftEyeOpenProbability: 1, rightEyeOpenProbability: 1 },
      { leftEyeOpenProbability: 1, rightEyeOpenProbability: 1 },
    ]);
    await expect(ejecutarChequeoRostro('file://x')).resolves.toEqual({ ok: false, reason: 'multiple-faces' });
  });

  test('ojos cerrados', async () => {
    mockDetect.mockResolvedValueOnce([{ leftEyeOpenProbability: 0.1, rightEyeOpenProbability: 0.9 }]);
    await expect(ejecutarChequeoRostro('file://x')).resolves.toEqual({ ok: false, reason: 'eyes-closed' });
  });

  test('rostro ok', async () => {
    const face = { leftEyeOpenProbability: 0.9, rightEyeOpenProbability: 0.8 };
    mockDetect.mockResolvedValueOnce([face]);
    await expect(ejecutarChequeoRostro('file://x')).resolves.toEqual({ ok: true, face });
  });

  test('error de detector', async () => {
    mockDetect.mockRejectedValueOnce(new Error('boom'));
    await expect(ejecutarChequeoRostro('file://x')).resolves.toEqual({ ok: false, reason: 'error' });
  });

  test('mensajeFalloRostro traduce razones', () => {
    const t = (k: string) => k;
    expect(mensajeFalloRostro('no-face', t)).toBe('faceDetect.noFace');
    expect(mensajeFalloRostro('multiple-faces', t)).toBe('faceDetect.multipleFaces');
    expect(mensajeFalloRostro('eyes-closed', t)).toBe('faceDetect.eyesClosed');
    expect(mensajeFalloRostro('error', t)).toBe('faceDetect.error');
  });
});
