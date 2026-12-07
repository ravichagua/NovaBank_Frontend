import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Switch, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Pantalla from '../../componentes/Pantalla';
import { BotonFantasma, BotonPrimario } from '../../componentes/Botones';
import { BotonVolver, TituloPantalla } from '../../componentes/Primitivas';
import CampoTexto from '../../componentes/CampoTexto';
import { usarIdioma } from '../../i18n/ContextoIdioma';
import { ApiError, securityApi } from '../../libreria/api';
import { usarTema } from '../../tema/ContextoTema';

type Formulario = { online: string; cajero: string; geoPeru: boolean; geoIntl: boolean };
const importeValido = /^\d{1,5}(?:[.,]\d{1,2})?$/;

export default function PantallaLimites() {
  const nav = useNavigation();
  const { tema } = usarTema();
  const { t } = usarIdioma();
  const [form, setForm] = useState<Formulario | null>(null);
  const [ocupado, setOcupado] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmado, setConfirmado] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let activo = true;
    setOcupado(true);
    setError(null);
    securityApi.getLimits().then((datos) => {
      if (activo) setForm({ online: String(datos.limitOnline), cajero: String(datos.limitAtm), geoPeru: datos.geoPeru, geoIntl: datos.geoIntl });
    }).catch(() => {
      if (activo) setError(t('flow.error'));
    }).finally(() => {
      if (activo) setOcupado(false);
    });
    return () => { activo = false; };
  }, [revision, t]);

  const actualizar = useCallback((cambio: Partial<Formulario>) => {
    setConfirmado(false);
    setError(null);
    setForm((actual) => actual ? { ...actual, ...cambio } : actual);
  }, []);

  async function guardar() {
    if (!form || ocupado) return;
    const limitOnline = Number(form.online.replace(',', '.'));
    const limitAtm = Number(form.cajero.replace(',', '.'));
    if (!importeValido.test(form.online) || !importeValido.test(form.cajero) || limitOnline > 10000 || limitAtm > 10000) {
      setError(t('limits.invalid'));
      return;
    }
    setOcupado(true);
    setError(null);
    try {
      const datos = await securityApi.updateLimits({ limitOnline, limitAtm, geoPeru: form.geoPeru, geoIntl: form.geoIntl });
      setForm({ online: String(datos.limitOnline), cajero: String(datos.limitAtm), geoPeru: datos.geoPeru, geoIntl: datos.geoIntl });
      setConfirmado(true);
    } catch (error) {
      setError(error instanceof ApiError ? error.message : t('flow.error'));
    } finally {
      setOcupado(false);
    }
  }

  return (
    <Pantalla>
      <BotonVolver onPress={() => nav.goBack()} />
      <TituloPantalla title={t('limits.title')} note={t('limits.locationNote')} />
      {form ? (
        <View style={{ gap: 16, marginTop: 14 }}>
          <CampoTexto label={t('limits.onlinePurchases')} keyboardType="decimal-pad" value={form.online} onChangeText={(online) => actualizar({ online })} maxLength={8} editable={!ocupado} />
          <CampoTexto label={t('limits.atmWithdrawals')} keyboardType="decimal-pad" value={form.cajero} onChangeText={(cajero) => actualizar({ cajero })} maxLength={8} editable={!ocupado} />
          <Text style={{ color: tema.tinta, fontWeight: '600' }}>{t('limits.whereCardWorks')}</Text>
          {(['geoPeru', 'geoIntl'] as const).map((clave) => {
            const etiqueta = t(clave === 'geoPeru' ? 'limits.peru' : 'limits.abroad');
            return (
              <View key={clave} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: tema.tinta }}>{etiqueta}</Text>
                <Switch accessibilityLabel={etiqueta} value={form[clave]} disabled={ocupado} onValueChange={(activo) => actualizar({ [clave]: activo })} />
              </View>
            );
          })}
          <BotonPrimario label={t('limits.save')} onPress={guardar} disabled={ocupado} />
          {confirmado ? <Text accessibilityLiveRegion="polite" style={{ color: tema.verde }}>{t('limits.saved')}</Text> : null}
        </View>
      ) : ocupado ? <ActivityIndicator color={tema.dorado} /> : (
        <BotonFantasma label={t('flow.retry')} onPress={() => setRevision((actual) => actual + 1)} />
      )}
      {error ? <Text accessibilityRole="alert" style={{ color: tema.rojo, marginTop: 12 }}>{error}</Text> : null}
    </Pantalla>
  );
}
