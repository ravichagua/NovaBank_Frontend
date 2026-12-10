import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import { LogoCompleto, MarcaLogo } from '../../src/componentes/Logo';
import SelectorIdioma from '../../src/componentes/SelectorIdioma';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

describe('componentes/Logo y SelectorIdioma', () => {
  test('MarcaLogo renderiza sin crash', async () => {
    const view = await renderConProveedores(<MarcaLogo />);
    expect(view.toJSON()).toBeTruthy();
  });

  test('MarcaLogo con size personalizado renderiza', async () => {
    const view = await renderConProveedores(<MarcaLogo size={52} />);
    expect(view.toJSON()).toBeTruthy();
  });

  test('LogoCompleto renderiza sin crash', async () => {
    const view = await renderConProveedores(<LogoCompleto />);
    expect(view.toJSON()).toBeTruthy();
  });

  test('LogoCompleto con width custom renderiza', async () => {
    const view = await renderConProveedores(<LogoCompleto width={240} />);
    expect(view.toJSON()).toBeTruthy();
  });

  test('SelectorIdioma muestra ES por defecto', async () => {
    await renderConProveedores(<SelectorIdioma />);
    expect(screen.getByText('ES')).toBeTruthy();
  });

  test('SelectorIdioma compacto también muestra ES', async () => {
    await renderConProveedores(<SelectorIdioma compacto />);
    expect(screen.getByText('ES')).toBeTruthy();
  });

  test('SelectorIdioma no compacto muestra ícono language', async () => {
    await renderConProveedores(<SelectorIdioma />);
    expect(screen.getByLabelText('icon-language')).toBeTruthy();
  });

  test('SelectorIdioma compacto no muestra ícono language', async () => {
    await renderConProveedores(<SelectorIdioma compacto />);
    expect(screen.queryByLabelText('icon-language')).toBeNull();
  });

  test('SelectorIdioma alterna a EN al pulsar', async () => {
    await renderConProveedores(<SelectorIdioma />);
    fireEvent.press(screen.getByText('ES'));
    expect(await screen.findByText('EN')).toBeTruthy();
  });

  test('SelectorIdioma compacto alterna idioma', async () => {
    await renderConProveedores(<SelectorIdioma compacto />);
    fireEvent.press(screen.getByText('ES'));
    expect(await screen.findByText('EN')).toBeTruthy();
  });

  test('SelectorIdioma puede volver a ES', async () => {
    await renderConProveedores(<SelectorIdioma />);
    fireEvent.press(screen.getByText('ES'));
    fireEvent.press(await screen.findByText('EN'));
    expect(await screen.findByText('ES')).toBeTruthy();
  });

  test('SelectorIdioma oscuro renderiza', async () => {
    await renderConProveedores(<SelectorIdioma oscuro />);
    expect(screen.getByText('ES')).toBeTruthy();
  });

  test('SelectorIdioma oscuro compacto renderiza', async () => {
    await renderConProveedores(<SelectorIdioma oscuro compacto />);
    expect(screen.getByText('ES')).toBeTruthy();
  });

  test('MarcaLogo size pequeño renderiza', async () => {
    const view = await renderConProveedores(<MarcaLogo size={24} />);
    expect(view.toJSON()).toBeTruthy();
  });

  test('LogoCompleto width 120 renderiza', async () => {
    const view = await renderConProveedores(<LogoCompleto width={120} />);
    expect(view.toJSON()).toBeTruthy();
  });

  test('SelectorIdioma permanece interactivo tras varios taps', async () => {
    await renderConProveedores(<SelectorIdioma />);
    fireEvent.press(screen.getByText('ES'));
    fireEvent.press(await screen.findByText('EN'));
    fireEvent.press(await screen.findByText('ES'));
    expect(await screen.findByText('EN')).toBeTruthy();
  });

  test('MarcaLogo y SelectorIdioma juntos', async () => {
    await renderConProveedores(
      <>
        <MarcaLogo />
        <SelectorIdioma />
      </>,
    );
    expect(screen.getByText('ES')).toBeTruthy();
  });

  test('LogoCompleto y SelectorIdioma juntos', async () => {
    await renderConProveedores(
      <>
        <LogoCompleto width={100} />
        <SelectorIdioma compacto />
      </>,
    );
    expect(screen.getByText('ES')).toBeTruthy();
  });

  test('SelectorIdioma oscuro compacto alterna', async () => {
    await renderConProveedores(<SelectorIdioma oscuro compacto />);
    fireEvent.press(screen.getByText('ES'));
    expect(await screen.findByText('EN')).toBeTruthy();
  });

  test('doble MarcaLogo no rompe render', async () => {
    const view = await renderConProveedores(
      <>
        <MarcaLogo size={40} />
        <MarcaLogo size={52} />
      </>,
    );
    expect(view.toJSON()).toBeTruthy();
  });
});
