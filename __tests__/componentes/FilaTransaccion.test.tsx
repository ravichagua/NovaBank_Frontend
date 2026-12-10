import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import FilaTransaccion from '../../src/componentes/FilaTransaccion';
import { Tx } from '../../src/estado/tipos';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

const debit: Tx = {
  id: '1',
  name: 'Supermercado Wong',
  meta: 'Compras · Lima',
  amount: 85.5,
  kind: 'debit',
  icon: 'shopping_cart',
  iconBg: '#EEF3FA',
  iconFg: '#1B4E80',
  category: 'compras',
  daysAgo: 0,
  time: 'Hoy 10:20',
};

const credit: Tx = {
  ...debit,
  id: '2',
  name: 'Transferencia recibida',
  meta: 'Ingresos',
  amount: 200,
  kind: 'credit',
  icon: 'south_west',
};

describe('<FilaTransaccion />', () => {
  test('muestra nombre de la transacción', async () => {
    await renderConProveedores(<FilaTransaccion tx={debit} />);
    expect(screen.getByText('Supermercado Wong')).toBeTruthy();
  });

  test('muestra meta', async () => {
    await renderConProveedores(<FilaTransaccion tx={debit} />);
    expect(screen.getByText('Compras · Lima')).toBeTruthy();
  });

  test('muestra monto formateado en débito', async () => {
    await renderConProveedores(<FilaTransaccion tx={debit} />);
    expect(screen.getByText(/85\.50/)).toBeTruthy();
  });

  test('usa signo negativo en débito', async () => {
    await renderConProveedores(<FilaTransaccion tx={debit} />);
    expect(screen.getByText(/−/)).toBeTruthy();
  });

  test('usa signo positivo en crédito', async () => {
    await renderConProveedores(<FilaTransaccion tx={credit} />);
    expect(screen.getByText(/\+/)).toBeTruthy();
  });

  test('muestra monto de crédito', async () => {
    await renderConProveedores(<FilaTransaccion tx={credit} />);
    expect(screen.getByText(/200\.00/)).toBeTruthy();
  });

  test('muestra ícono de la transacción', async () => {
    await renderConProveedores(<FilaTransaccion tx={debit} />);
    expect(screen.getByLabelText('icon-shopping_cart')).toBeTruthy();
  });

  test('muestra fecha cuando mostrarFecha=true', async () => {
    await renderConProveedores(<FilaTransaccion tx={debit} mostrarFecha />);
    expect(screen.getByText('Hoy 10:20')).toBeTruthy();
  });

  test('oculta fecha por defecto', async () => {
    await renderConProveedores(<FilaTransaccion tx={debit} />);
    expect(screen.queryByText('Hoy 10:20')).toBeNull();
  });

  test('dispara onPress', async () => {
    const onPress = jest.fn();
    await renderConProveedores(<FilaTransaccion tx={debit} onPress={onPress} />);
    fireEvent.press(screen.getByText('Supermercado Wong'));
    expect(onPress).toHaveBeenCalled();
  });

  test('renderiza crédito con nombre distinto', async () => {
    await renderConProveedores(<FilaTransaccion tx={credit} />);
    expect(screen.getByText('Transferencia recibida')).toBeTruthy();
  });

  test('incluye prefijo S/ en monto', async () => {
    await renderConProveedores(<FilaTransaccion tx={debit} />);
    expect(screen.getByText(/S\//)).toBeTruthy();
  });

  test('puede renderizar sin onPress', async () => {
    await renderConProveedores(<FilaTransaccion tx={debit} />);
    fireEvent.press(screen.getByText('Supermercado Wong'));
    expect(screen.getByText('Supermercado Wong')).toBeTruthy();
  });

  test('muestra meta de crédito', async () => {
    await renderConProveedores(<FilaTransaccion tx={credit} />);
    expect(screen.getByText('Ingresos')).toBeTruthy();
  });

  test('muestra ícono de crédito', async () => {
    await renderConProveedores(<FilaTransaccion tx={credit} />);
    expect(screen.getByLabelText('icon-south_west')).toBeTruthy();
  });

  test('muestra fecha de crédito con mostrarFecha', async () => {
    await renderConProveedores(<FilaTransaccion tx={{ ...credit, time: 'Ayer' }} mostrarFecha />);
    expect(screen.getByText('Ayer')).toBeTruthy();
  });

  test('formatea montos con centavos', async () => {
    await renderConProveedores(<FilaTransaccion tx={{ ...debit, amount: 9.99 }} />);
    expect(screen.getByText(/9\.99/)).toBeTruthy();
  });

  test('formatea montos enteros con .00', async () => {
    await renderConProveedores(<FilaTransaccion tx={{ ...debit, amount: 50 }} />);
    expect(screen.getByText(/50\.00/)).toBeTruthy();
  });

  test('soporta nombres largos', async () => {
    await renderConProveedores(<FilaTransaccion tx={{ ...debit, name: 'Pago de servicio de luz Luz del Sur' }} />);
    expect(screen.getByText('Pago de servicio de luz Luz del Sur')).toBeTruthy();
  });

  test('soporta categoría servicios en meta', async () => {
    await renderConProveedores(<FilaTransaccion tx={{ ...debit, meta: 'Servicios' }} />);
    expect(screen.getByText('Servicios')).toBeTruthy();
  });
});
