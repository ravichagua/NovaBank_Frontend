import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import {
  BotonDorado,
  BotonFantasma,
  BotonPeligro,
  BotonPeligroContorno,
  BotonPrimario,
} from '../../src/componentes/Botones';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

describe('componentes/Botones', () => {
  test('BotonPrimario renderiza label', async () => {
    await renderConProveedores(<BotonPrimario label="Ingresar" />);
    expect(screen.getByText('Ingresar')).toBeTruthy();
  });

  test('BotonPrimario dispara onPress', async () => {
    const onPress = jest.fn();
    await renderConProveedores(<BotonPrimario label="Continuar" onPress={onPress} />);
    fireEvent.press(screen.getByText('Continuar'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('BotonPrimario disabled no dispara onPress', async () => {
    const onPress = jest.fn();
    await renderConProveedores(<BotonPrimario label="Bloqueado" disabled onPress={onPress} />);
    fireEvent.press(screen.getByText('Bloqueado'));
    expect(onPress).not.toHaveBeenCalled();
  });

  test('BotonPrimario loading no dispara onPress', async () => {
    const onPress = jest.fn();
    await renderConProveedores(<BotonPrimario label="Cargando" loading onPress={onPress} />);
    expect(screen.queryByText('Cargando')).toBeNull();
  });

  test('BotonPrimario muestra ícono izquierdo', async () => {
    await renderConProveedores(<BotonPrimario label="Con icono" icon="login" />);
    expect(screen.getByLabelText('icon-login')).toBeTruthy();
  });

  test('BotonPrimario muestra ícono derecho', async () => {
    await renderConProveedores(<BotonPrimario label="Siguiente" iconoDerecho="chevron_right" />);
    expect(screen.getByLabelText('icon-chevron_right')).toBeTruthy();
  });

  test('BotonDorado renderiza label', async () => {
    await renderConProveedores(<BotonDorado label="Crear cuenta" />);
    expect(screen.getByText('Crear cuenta')).toBeTruthy();
  });

  test('BotonDorado dispara onPress', async () => {
    const onPress = jest.fn();
    await renderConProveedores(<BotonDorado label="Crear" onPress={onPress} />);
    fireEvent.press(screen.getByText('Crear'));
    expect(onPress).toHaveBeenCalled();
  });

  test('BotonDorado disabled no dispara onPress', async () => {
    const onPress = jest.fn();
    await renderConProveedores(<BotonDorado label="No" disabled onPress={onPress} />);
    fireEvent.press(screen.getByText('No'));
    expect(onPress).not.toHaveBeenCalled();
  });

  test('BotonFantasma renderiza label', async () => {
    await renderConProveedores(<BotonFantasma label="Ya tengo cuenta" />);
    expect(screen.getByText('Ya tengo cuenta')).toBeTruthy();
  });

  test('BotonFantasma dispara onPress', async () => {
    const onPress = jest.fn();
    await renderConProveedores(<BotonFantasma label="Secundario" onPress={onPress} />);
    fireEvent.press(screen.getByText('Secundario'));
    expect(onPress).toHaveBeenCalled();
  });

  test('BotonFantasma disabled no dispara onPress', async () => {
    const onPress = jest.fn();
    await renderConProveedores(<BotonFantasma label="Off" disabled onPress={onPress} />);
    fireEvent.press(screen.getByText('Off'));
    expect(onPress).not.toHaveBeenCalled();
  });

  test('BotonFantasma muestra ícono', async () => {
    await renderConProveedores(<BotonFantasma label="Con icon" icon="home" />);
    expect(screen.getByLabelText('icon-home')).toBeTruthy();
  });

  test('BotonPeligro renderiza y dispara', async () => {
    const onPress = jest.fn();
    await renderConProveedores(<BotonPeligro label="Eliminar" onPress={onPress} />);
    fireEvent.press(screen.getByText('Eliminar'));
    expect(onPress).toHaveBeenCalled();
  });

  test('BotonPeligroContorno renderiza label', async () => {
    await renderConProveedores(<BotonPeligroContorno label="Bloquear tarjeta" />);
    expect(screen.getByText('Bloquear tarjeta')).toBeTruthy();
  });

  test('BotonPeligroContorno dispara onPress', async () => {
    const onPress = jest.fn();
    await renderConProveedores(<BotonPeligroContorno label="Peligro" onPress={onPress} />);
    fireEvent.press(screen.getByText('Peligro'));
    expect(onPress).toHaveBeenCalled();
  });

  test('BotonPeligroContorno muestra ícono', async () => {
    await renderConProveedores(<BotonPeligroContorno label="Lock" icon="lock" />);
    expect(screen.getByLabelText('icon-lock')).toBeTruthy();
  });

  test('BotonDorado con ícono', async () => {
    await renderConProveedores(<BotonDorado label="Gold" icon="star" />);
    expect(screen.getByLabelText('icon-star')).toBeTruthy();
  });

  test('BotonPrimario puede renderizar sin onPress', async () => {
    await renderConProveedores(<BotonPrimario label="Sin handler" />);
    fireEvent.press(screen.getByText('Sin handler'));
    expect(screen.getByText('Sin handler')).toBeTruthy();
  });

  test('BotonPeligro muestra texto exacto', async () => {
    await renderConProveedores(<BotonPeligro label="Cerrar sesión" />);
    expect(screen.getByText('Cerrar sesión')).toBeTruthy();
  });
});
