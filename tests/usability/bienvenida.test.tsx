import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import PantallaBienvenida from '../../src/pantallas/auth/PantallaBienvenida';
import { ProveedorIdioma } from '../../src/i18n/ContextoIdioma';
import { ProveedorTema } from '../../src/tema/ContextoTema';

const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));

jest.mock('expo-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return { LinearGradient: ({ children, ...props }: { children: React.ReactNode }) => React.createElement(View, props, children) };
});

function renderPantalla() {
  return render(
    <ProveedorTema>
      <ProveedorIdioma>
        <PantallaBienvenida />
      </ProveedorIdioma>
    </ProveedorTema>,
  );
}

describe('usabilidad del flujo de bienvenida', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('presenta dos acciones principales claramente identificables', () => {
    renderPantalla();

    expect(screen.getByRole('button', { name: 'Crear cuenta' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ya tengo cuenta' })).toBeTruthy();
  });

  it('lleva al registro al seleccionar Crear cuenta', () => {
    renderPantalla();

    fireEvent.press(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(mockNavigate).toHaveBeenCalledWith('DniCapture');
  });

  it('lleva al inicio de sesión al seleccionar Ya tengo cuenta', () => {
    renderPantalla();

    fireEvent.press(screen.getByRole('button', { name: 'Ya tengo cuenta' }));

    expect(mockNavigate).toHaveBeenCalledWith('Login');
  });
});
