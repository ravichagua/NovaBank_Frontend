import React, { PropsWithChildren } from 'react';
import { cleanup, render, RenderOptions } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProveedorIdioma } from '../src/i18n/ContextoIdioma';
import { ProveedorTema } from '../src/tema/ContextoTema';

const metricasIniciales = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

function EnvoltorioProveedores({ children }: PropsWithChildren) {
  return (
    <SafeAreaProvider initialMetrics={metricasIniciales}>
      <ProveedorTema>
        <ProveedorIdioma>{children}</ProveedorIdioma>
      </ProveedorTema>
    </SafeAreaProvider>
  );
}

/** Render utilitario para pruebas funcionales de pantallas NovaBank. */
export async function renderConProveedores(
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) {
  cleanup();
  // @testing-library/react-native v14: render es async
  return await render(ui, { wrapper: EnvoltorioProveedores, ...options });
}
