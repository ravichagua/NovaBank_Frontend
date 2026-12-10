import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Pantalla from '../../componentes/Pantalla';
import { BotonFantasma } from '../../componentes/Botones';
import { BotonVolver, Pastilla, TituloPantalla } from '../../componentes/Primitivas';
import { usarIdioma } from '../../i18n/ContextoIdioma';
import { periodosTransaccion, transactionsApi, type PeriodoTransaccion, type ResumenGastos } from '../../libreria/api';
import { dinero } from '../../libreria/formato';
import { usarTema } from '../../tema/ContextoTema';

const categorias: Record<string, string> = {
  compras: 'spend.catCompras',
  transferencias: 'spend.catTransferencias',
  qr: 'spend.catQr',
  retiros: 'spend.catRetiros',
  servicios: 'spend.catServicios',
  pago_tarjeta: 'spend.catPagoTarjeta',
};
const etiquetasPeriodo = {
  '7d': 'transactions.filter7',
  '30d': 'transactions.filter30',
  '90d': 'transactions.filter90',
  all: 'transactions.filterAll',
};

export default function PantallaGastos() {
  const nav = useNavigation();
  const { tema } = usarTema();
  const { t } = usarIdioma();
  const [periodo, setPeriodo] = useState<PeriodoTransaccion>('30d');
  const [resultado, setResultado] = useState<ResumenGastos | null>(null);
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let activo = true;
    setResultado(null);
    setError(false);
    transactionsApi.spending(periodo).then((datos) => {
      if (activo) setResultado(datos);
    }).catch(() => {
      if (activo) setError(true);
    });
    return () => { activo = false; };
  }, [periodo, revision]);

  return (
    <Pantalla>
      <BotonVolver onPress={() => nav.goBack()} />
      <TituloPantalla title={t('spend.periodTitle')} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 16 }}>
        {periodosTransaccion.map((valor) => (
          <Pastilla key={valor} label={t(etiquetasPeriodo[valor])} active={valor === periodo} onPress={() => setPeriodo(valor)} />
        ))}
      </View>
      {error ? (
        <View style={{ gap: 12 }}>
          <Text accessibilityRole="alert" style={{ color: tema.rojo }}>{t('flow.error')}</Text>
          <BotonFantasma label={t('flow.retry')} onPress={() => setRevision((actual) => actual + 1)} />
        </View>
      ) : resultado ? (
        <View style={{ gap: 14 }}>
          <Text style={{ color: tema.tinta, fontSize: 27, fontWeight: '600' }}>{dinero(resultado.total)}</Text>
          <Text style={{ color: tema.suave }}>{t('spend.count', { count: resultado.count })}</Text>
          <Text style={{ color: tema.tinta, fontWeight: '600' }}>{t('spend.byCategory')}</Text>
          {resultado.items.map(({ category, amount, count }) => {
            const porcentaje = resultado.total > 0 ? Math.round(100 * amount / resultado.total) : 0;
            return (
              <View key={category} style={{ gap: 6 }}>
                <Text style={{ color: tema.tinta }}>{categorias[category] ? t(categorias[category]) : category} · {dinero(amount)}</Text>
                <View style={{ backgroundColor: tema.matiz, height: 6, borderRadius: 3 }}>
                  <View style={{ width: `${porcentaje}%`, backgroundColor: tema.dorado, height: 6, borderRadius: 3 }} />
                </View>
                <Text style={{ color: tema.suave }}>{t('spend.count', { count })} · {porcentaje}%</Text>
              </View>
            );
          })}
        </View>
      ) : <ActivityIndicator color={tema.dorado} />}
    </Pantalla>
  );
}
