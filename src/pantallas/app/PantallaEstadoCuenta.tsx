import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Pantalla from '../../componentes/Pantalla';
import { BotonFantasma, BotonPrimario } from '../../componentes/Botones';
import { BotonVolver, Pastilla, TituloPantalla } from '../../componentes/Primitivas';
import CampoTexto from '../../componentes/CampoTexto';
import { usarEstadoApp } from '../../estado/ContextoEstadoApp';
import { usarIdioma } from '../../i18n/ContextoIdioma';
import { ApiError, statementsApi } from '../../libreria/api';
import { usarTema } from '../../tema/ContextoTema';

const passwordValida = /^[!-~]{12,64}$/;

export default function PantallaEstadoCuenta() {
  const nav = useNavigation();
  const { tema } = usarTema();
  const { t, language } = usarIdioma();
  const { usuario } = usarEstadoApp();
  const [fecha, setFecha] = useState('');
  const [password, setPassword] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ahoraLima = new Date(Date.now() - 5 * 3_600_000);
  const meses = Array.from({ length: 3 }, (_, indice) => {
    const mes = new Date(Date.UTC(ahoraLima.getUTCFullYear(), ahoraLima.getUTCMonth() - indice, 1));
    return {
      id: mes.toISOString().slice(0, 7),
      nombre: mes.toLocaleDateString(language === 'es' ? 'es-PE' : 'en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
    };
  });

  async function enviar() {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(fecha) || !passwordValida.test(password) || enviando) return;
    const [anio, mes] = fecha.split('-').map(Number);
    setEnviando(true);
    setError(null);
    try {
      await statementsApi.send(mes, anio, password);
      setPassword('');
      setEnviado(true);
    } catch (error) {
      setError(error instanceof ApiError ? error.message : t('flow.error'));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Pantalla>
      <BotonVolver onPress={() => nav.goBack()} />
      <TituloPantalla title={t('reports.title')} note={t('reports.note')} />
      {enviado ? (
        <View style={{ gap: 14, marginTop: 16 }}>
          <Text accessibilityLiveRegion="polite" style={{ color: tema.verde }}>{t('reports.sentBody', { email: usuario.email })}</Text>
          <BotonFantasma label={t('reports.requestAnother')} onPress={() => { setEnviado(false); setFecha(''); }} />
        </View>
      ) : (
        <View style={{ gap: 14, marginTop: 16 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {meses.map((mes) => (
              <Pastilla key={mes.id} label={mes.nombre} active={fecha === mes.id} onPress={() => setFecha(mes.id)} />
            ))}
          </View>
          <CampoTexto label={t('reports.chooseMonth')} placeholder="AAAA-MM" value={fecha} onChangeText={setFecha} maxLength={7} editable={!enviando} />
          <CampoTexto label={t('reports.password')} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoCorrect={false} maxLength={64} editable={!enviando} />
          <Text style={{ color: tema.suave }}>{t('reports.passwordHelp')}</Text>
          {error ? <Text accessibilityRole="alert" style={{ color: tema.rojo }}>{error}</Text> : null}
          <BotonPrimario label={t(enviando ? 'reports.sending' : 'reports.sendToEmail')} onPress={enviar} disabled={enviando || !/^\d{4}-(0[1-9]|1[0-2])$/.test(fecha) || !passwordValida.test(password)} />
        </View>
      )}
    </Pantalla>
  );
}
