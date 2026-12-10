import React from 'react';
import { Text } from 'react-native';
import { fireEvent, screen } from '@testing-library/react-native';
import SelectorIdioma from '../../src/componentes/SelectorIdioma';
import { usarIdioma } from '../../src/i18n/ContextoIdioma';
import { usarTema } from '../../src/tema/ContextoTema';
import { BotonPrimario } from '../../src/componentes/Botones';
import { renderConProveedores } from '../../test-utils/renderConProveedores';

function ProbeIdioma({ clave }: { clave: string }) {
  const { t, language } = usarIdioma();
  return <Text testID="probe-idioma">{`${language}:${t(clave)}`}</Text>;
}

function ProbeTema() {
  const { oscuro, alternar, tema } = usarTema();
  return (
    <>
      <Text testID="probe-tema">{oscuro ? 'modo-oscuro' : 'modo-claro'}</Text>
      <Text testID="probe-tinta">{`tinta:${tema.tinta}`}</Text>
      <BotonPrimario label="toggle-tema" onPress={alternar} />
    </>
  );
}

describe('i18n — traducciones ES', () => {
  test.each([
    ['login.submit', 'es:Ingresar'],
    ['login.forgot', 'es:¿La olvidaste?'],
    ['expired.title', 'es:Tu sesión expiró'],
    ['expired.signInAgain', 'es:Iniciar sesión de nuevo'],
    ['home.availableBalance', 'es:Saldo disponible'],
    ['home.quickQr', 'es:Pagar con QR'],
    ['card.title', 'es:Mi tarjeta'],
    ['card.active', 'es:ACTIVA'],
    ['transfer.title', 'es:Transferir'],
    ['recover.title1', 'es:¿Olvidaste tu contraseña?'],
    ['welcome.createAccount', 'es:Crear cuenta'],
    ['welcome.haveAccount', 'es:Ya tengo cuenta'],
  ])('traduce %s', async (clave, esperado) => {
    await renderConProveedores(<ProbeIdioma clave={clave} />);
    expect(screen.getByTestId('probe-idioma').props.children).toBe(esperado);
  });

  test('clave desconocida retorna el key', async () => {
    await renderConProveedores(<ProbeIdioma clave="clave.inexistente.xyz" />);
    expect(screen.getByTestId('probe-idioma').props.children).toContain('clave.inexistente.xyz');
  });
});

describe('i18n — cambio de idioma', () => {
  test('SelectorIdioma cambia login.submit a inglés', async () => {
    await renderConProveedores(
      <>
        <SelectorIdioma />
        <ProbeIdioma clave="login.submit" />
      </>,
    );
    fireEvent.press(screen.getByText('ES'));
    expect(await screen.findByText('en:Sign in')).toBeTruthy();
  });

  test('SelectorIdioma cambia welcome.createAccount a inglés', async () => {
    await renderConProveedores(
      <>
        <SelectorIdioma />
        <ProbeIdioma clave="welcome.createAccount" />
      </>,
    );
    fireEvent.press(screen.getByText('ES'));
    expect(await screen.findByText('en:Create account')).toBeTruthy();
  });

  test('alternar dos veces vuelve a español', async () => {
    await renderConProveedores(
      <>
        <SelectorIdioma />
        <ProbeIdioma clave="login.submit" />
      </>,
    );
    fireEvent.press(screen.getByText('ES'));
    fireEvent.press(await screen.findByText('EN'));
    expect(await screen.findByText('es:Ingresar')).toBeTruthy();
  });

  test('welcome.haveAccount en inglés', async () => {
    await renderConProveedores(
      <>
        <SelectorIdioma />
        <ProbeIdioma clave="welcome.haveAccount" />
      </>,
    );
    fireEvent.press(screen.getByText('ES'));
    expect(await screen.findByText('en:I already have an account')).toBeTruthy();
  });
});

describe('tema', () => {
  test('inicia en modo válido', async () => {
    await renderConProveedores(<ProbeTema />);
    expect(screen.getByTestId('probe-tema').props.children).toMatch(/modo-(claro|oscuro)/);
  });

  test('expone color de tinta', async () => {
    await renderConProveedores(<ProbeTema />);
    expect(screen.getByTestId('probe-tinta').props.children).toMatch(/^tinta:#/);
  });

  test('alternar cambia el modo', async () => {
    await renderConProveedores(<ProbeTema />);
    const antes = screen.getByTestId('probe-tema').props.children;
    fireEvent.press(screen.getByText('toggle-tema'));
    expect(await screen.findByText(antes === 'modo-claro' ? 'modo-oscuro' : 'modo-claro')).toBeTruthy();
  });

  test('alternar dos veces restaura modo', async () => {
    await renderConProveedores(<ProbeTema />);
    const antes = screen.getByTestId('probe-tema').props.children as string;
    fireEvent.press(screen.getByText('toggle-tema'));
    await screen.findByText(antes === 'modo-claro' ? 'modo-oscuro' : 'modo-claro');
    fireEvent.press(screen.getByText('toggle-tema'));
    expect(await screen.findByText(antes)).toBeTruthy();
  });
});
