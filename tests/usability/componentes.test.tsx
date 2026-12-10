import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { describe, expect, it, jest } from '@jest/globals';
import { ProveedorTema } from '../../src/tema/ContextoTema';
import CampoTexto from '../../src/componentes/CampoTexto';
import { BotonPrimario } from '../../src/componentes/Botones';

describe('usabilidad de componentes compartidos', () => {
  it('permite identificar y completar un campo mediante su etiqueta accesible', () => {
    const alCambiar = jest.fn();

    render(
      <ProveedorTema>
        <CampoTexto label="Correo electrónico" placeholder="tucorreo@gmail.com" onChangeText={alCambiar} />
      </ProveedorTema>,
    );

    const campo = screen.getByLabelText('Correo electrónico');
    fireEvent.changeText(campo, 'cliente@novabank.test');

    expect(campo).toBeTruthy();
    expect(alCambiar).toHaveBeenCalledWith('cliente@novabank.test');
  });

  it('expone el error del campo como ayuda visible para prevenir envíos incorrectos', () => {
    render(
      <ProveedorTema>
        <CampoTexto label="Contraseña" status="error" pista="La contraseña es obligatoria" />
      </ProveedorTema>,
    );

    expect(screen.getByText('La contraseña es obligatoria')).toBeTruthy();
    expect(screen.getByLabelText('Contraseña')).toBeTruthy();
  });

  it('ejecuta una acción primaria al pulsar el botón y marca el estado disabled', () => {
    const alPulsar = jest.fn();
    const vista = render(
      <ProveedorTema>
        <BotonPrimario label="Continuar" onPress={alPulsar} />
        <BotonPrimario label="Enviando" disabled onPress={alPulsar} />
      </ProveedorTema>,
    );

    fireEvent.press(screen.getByRole('button', { name: 'Continuar' }));
    fireEvent.press(screen.getByRole('button', { name: 'Enviando' }));

    expect(alPulsar).toHaveBeenCalledTimes(1);
    expect(vista.getByRole('button', { name: 'Enviando' }).props.accessibilityState.disabled).toBe(true);
  });
});
