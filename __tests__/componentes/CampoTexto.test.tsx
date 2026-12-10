import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import CampoTexto from '../../src/componentes/CampoTexto';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

describe('<CampoTexto />', () => {
  test('renderiza label', async () => {
    await renderConProveedores(<CampoTexto label="Correo" />);
    expect(screen.getByText('Correo')).toBeTruthy();
  });

  test('renderiza placeholder', async () => {
    await renderConProveedores(<CampoTexto placeholder="tucorreo@gmail.com" />);
    expect(screen.getByPlaceholderText('tucorreo@gmail.com')).toBeTruthy();
  });

  test('propaga valor y onChangeText', async () => {
    const onChangeText = jest.fn();
    await renderConProveedores(<CampoTexto value="hola" onChangeText={onChangeText} placeholder="x" />);
    fireEvent.changeText(screen.getByPlaceholderText('x'), 'nuevo');
    expect(onChangeText).toHaveBeenCalledWith('nuevo');
  });

  test('muestra pista de ayuda', async () => {
    await renderConProveedores(<CampoTexto pista="Campo requerido" />);
    expect(screen.getByText('Campo requerido')).toBeTruthy();
  });

  test('muestra pista de error', async () => {
    await renderConProveedores(<CampoTexto status="error" pista="Correo inválido" />);
    expect(screen.getByText('Correo inválido')).toBeTruthy();
  });

  test('invoca acción del ícono auxiliar', async () => {
    const alPresionar = jest.fn();
    await renderConProveedores(
      <CampoTexto placeholder="clave" iconoAccion="visibility" alPresionarIconoAccion={alPresionar} />,
    );
    fireEvent.press(screen.getByLabelText('icon-visibility'));
    expect(alPresionar).toHaveBeenCalled();
  });

  test('renderiza ícono principal', async () => {
    await renderConProveedores(<CampoTexto icon="person" placeholder="email" />);
    expect(screen.getByLabelText('icon-person')).toBeTruthy();
  });

  test('muestra check en status success', async () => {
    await renderConProveedores(<CampoTexto status="success" placeholder="ok" />);
    expect(screen.getByLabelText('icon-check_circle')).toBeTruthy();
  });

  test('no muestra label si no se pasa', async () => {
    await renderConProveedores(<CampoTexto placeholder="solo" />);
    expect(screen.queryByText('Correo')).toBeNull();
  });

  test('acepta secureTextEntry', async () => {
    await renderConProveedores(<CampoTexto placeholder="pass" secureTextEntry />);
    expect(screen.getByPlaceholderText('pass').props.secureTextEntry).toBe(true);
  });

  test('acepta autoCapitalize none', async () => {
    await renderConProveedores(<CampoTexto placeholder="mail" autoCapitalize="none" />);
    expect(screen.getByPlaceholderText('mail').props.autoCapitalize).toBe('none');
  });

  test('permite foco sin romper el render', async () => {
    await renderConProveedores(<CampoTexto placeholder="focus" />);
    fireEvent(screen.getByPlaceholderText('focus'), 'focus');
    expect(screen.getByPlaceholderText('focus')).toBeTruthy();
  });

  test('permite blur sin romper el render', async () => {
    await renderConProveedores(<CampoTexto placeholder="blur" />);
    fireEvent(screen.getByPlaceholderText('blur'), 'blur');
    expect(screen.getByPlaceholderText('blur')).toBeTruthy();
  });

  test('muestra valor controlado', async () => {
    await renderConProveedores(<CampoTexto value="Ana" placeholder="nombre" onChangeText={() => {}} />);
    expect(screen.getByDisplayValue('Ana')).toBeTruthy();
  });

  test('status default no muestra check', async () => {
    await renderConProveedores(<CampoTexto placeholder="def" />);
    expect(screen.queryByLabelText('icon-check_circle')).toBeNull();
  });

  test('status error no muestra check de éxito', async () => {
    await renderConProveedores(<CampoTexto status="error" placeholder="err" />);
    expect(screen.queryByLabelText('icon-check_circle')).toBeNull();
  });

  test('pista opcional puede omitirse', async () => {
    await renderConProveedores(<CampoTexto placeholder="sin-pista" />);
    expect(screen.queryByText('Campo requerido')).toBeNull();
  });

  test('icono de acción no aparece si no se define', async () => {
    await renderConProveedores(<CampoTexto placeholder="sin-accion" />);
    expect(screen.queryByLabelText('icon-visibility')).toBeNull();
  });

  test('soporta keyboardType numérico', async () => {
    await renderConProveedores(<CampoTexto placeholder="dni" keyboardType="number-pad" />);
    expect(screen.getByPlaceholderText('dni').props.keyboardType).toBe('number-pad');
  });

  test('renderiza label y placeholder juntos', async () => {
    await renderConProveedores(<CampoTexto label="DNI" placeholder="8 dígitos" />);
    expect(screen.getByText('DNI')).toBeTruthy();
    expect(screen.getByPlaceholderText('8 dígitos')).toBeTruthy();
  });
});
