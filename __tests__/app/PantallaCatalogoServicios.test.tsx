import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import PantallaCatalogoServicios from '../../src/pantallas/app/PantallaCatalogoServicios';
import { crearEstadoAppMock } from '../../test-utils/mockEstadoApp';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
const mockEstado = crearEstadoAppMock();
const mockCatalog = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
}));

jest.mock('../../src/estado/ContextoEstadoApp', () => ({
  usarEstadoApp: () => mockEstado,
}));

jest.mock('../../src/libreria/api', () => ({
  billsApi: {
    catalog: (...args: unknown[]) => mockCatalog(...args),
  },
}));

const biller = {
  key: 'luz-del-sur',
  name: 'Luz del Sur',
  category: 'luz' as const,
  icon: 'bolt',
  iconBg: '#fff',
  iconFg: '#000',
  fieldLabel: 'Suministro',
  fieldPlaceholder: '123',
};

describe('<PantallaCatalogoServicios />', () => {
  beforeEach(() => {
    mockCatalog.mockReset();
    mockCatalog.mockResolvedValue([biller, { ...biller, key: 'sedapal', name: 'Sedapal', category: 'agua' as const }]);
  });

  test('muestra loading y luego lista', async () => {
    await renderConProveedores(<PantallaCatalogoServicios />);
    expect(await screen.findByText('Afiliar servicio')).toBeTruthy();
    expect(await screen.findByText('Luz del Sur')).toBeTruthy();
    expect(screen.getByText('Luz')).toBeTruthy();
  });

  test('filtra por búsqueda', async () => {
    await renderConProveedores(<PantallaCatalogoServicios />);
    await screen.findByText('Luz del Sur');
    fireEvent.changeText(screen.getByPlaceholderText('Buscar empresa'), 'seda');
    expect(await screen.findByText('Sedapal')).toBeTruthy();
    await waitFor(() => expect(screen.queryByText('Luz del Sur')).toBeNull());
  });

  test('sin resultados', async () => {
    mockCatalog.mockResolvedValueOnce([]);
    await renderConProveedores(<PantallaCatalogoServicios />);
    expect(await screen.findByText(/No encontramos empresas/)).toBeTruthy();
  });

  test('navega a lookup', async () => {
    mockNavigate.mockClear();
    await renderConProveedores(<PantallaCatalogoServicios />);
    fireEvent.press(await screen.findByText('Luz del Sur'));
    expect(mockNavigate).toHaveBeenCalledWith('ServiceLookup', { biller });
  });
});
