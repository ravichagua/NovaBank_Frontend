import React, { useCallback, useMemo, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Pantalla from '../../componentes/Pantalla';
import { BotonVolver, Pastilla, Fila } from '../../componentes/Primitivas';
import FilaTransaccion from '../../componentes/FilaTransaccion';
import HojaInferior from '../../componentes/HojaInferior';
import { BotonFantasma, BotonPrimario } from '../../componentes/Botones';
import Icono from '../../componentes/Icono';
import { usarTema } from '../../tema/ContextoTema';
import { fuentes } from '../../tema/estilos';
import { dinero } from '../../libreria/formato';
import { aTransaccionLocal } from '../../estado/ContextoEstadoApp';
import { periodosTransaccion, transactionsApi, type PeriodoTransaccion } from '../../libreria/api';
import type { ListaParametrosRaiz } from '../../navegacion/tipos';
import { Tx } from '../../estado/tipos';
import { usarIdioma } from '../../i18n/ContextoIdioma';

function etiquetaGrupo(diasAtras: number, t: (key: string) => string) {
  if (diasAtras === 0) return t('transactions.groupToday');
  if (diasAtras === 1) return t('transactions.groupYesterday');
  if (diasAtras <= 6) return t('transactions.groupThisWeek');
  if (diasAtras <= 29) return t('transactions.groupThisMonth');
  return t('transactions.groupEarlier');
}

export default function PantallaTransacciones() {
  const { tema } = usarTema();
  const { t } = usarIdioma();
  const nav = useNavigation<NativeStackNavigationProp<ListaParametrosRaiz>>();
  const [filtro, setFiltro] = useState<PeriodoTransaccion>('30d');
  const [pagina, setPagina] = useState<{ filtro: PeriodoTransaccion; items: Tx[]; cursor: string | null } | null>(null);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const [seleccionada, setSeleccionada] = useState<Tx | null>(null);

  const etiquetaFiltro: Record<PeriodoTransaccion, string> = {
    '7d': t('transactions.filter7'),
    '30d': t('transactions.filter30'),
    '90d': t('transactions.filter90'),
    all: t('transactions.filterAll'),
  };

  const filtradas = useMemo(() => pagina?.filtro === filtro ? pagina.items : [], [filtro, pagina]);

  useFocusEffect(useCallback(() => {
    let activo = true;
    setRefrescando(true);
    setError(false);
    const cargar = async () => {
      try {
        const { items, nextCursor } = await transactionsApi.page(filtro);
        if (activo) setPagina({ filtro, items: items.map(aTransaccionLocal), cursor: nextCursor });
      } catch {
        if (activo) setError(true);
      } finally {
        if (activo) setRefrescando(false);
      }
    };
    void cargar();
    return () => { activo = false; };
  }, [filtro, revision]));

  async function cargarMas() {
    if (!pagina?.cursor || pagina.filtro !== filtro || refrescando) return;
    setRefrescando(true);
    setError(false);
    try {
      const { items, nextCursor } = await transactionsApi.page(filtro, pagina.cursor);
      setPagina((actual) => actual === pagina
        ? { filtro, items: [...actual.items, ...items.map(aTransaccionLocal)], cursor: nextCursor }
        : actual);
    } catch {
      setError(true);
    } finally {
      setRefrescando(false);
    }
  }

  const grupos = useMemo(() => {
    const mapa = new Map<string, Tx[]>();
    filtradas.forEach((tx) => {
      const g = etiquetaGrupo(tx.daysAgo, t);
      if (!mapa.has(g)) mapa.set(g, []);
      mapa.get(g)!.push(tx);
    });
    return Array.from(mapa.entries());
  }, [filtradas, t]);

  const compartirTx = (tx: Tx) => {
    const cuando = tx.daysAgo === 0 ? t('transactions.groupToday') : tx.daysAgo === 1 ? t('transactions.groupYesterday') : t('transactions.daysAgo', { n: tx.daysAgo });
    Share.share({
      message: [
        `NovaBank`,
        `${tx.name} — ${tx.meta}`,
        `${tx.kind === 'credit' ? '+' : '-'}${dinero(tx.amount)}`,
        `${cuando} · ${tx.time}`,
        `${t('transactions.referenceLabel')}: ${('NV-' + tx.id).toUpperCase()}`,
      ].join('\n'),
    }).catch(() => {});
  };

  return (
    <Pantalla padded={false} bg={tema.fondo}>
      <View style={{ paddingHorizontal: 22, paddingTop: 10, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <BotonVolver />
          <Text style={{ fontFamily: fuentes.heading, fontSize: 25, letterSpacing: -0.8, color: tema.tinta }}>{t('transactions.title')}</Text>
          <Text style={{ marginTop: 5, fontFamily: fuentes.body, fontSize: 12.5, color: tema.medio }}>{t('transactions.loadedCount', { count: filtradas.length })}</Text>
        </View>
      </View>

      <View style={{ marginTop: 16, paddingHorizontal: 22, flexDirection: 'row', gap: 8 }}>
        {periodosTransaccion.map((f) => (
          <Pastilla key={f} label={etiquetaFiltro[f]} active={filtro === f} onPress={() => setFiltro(f)} />
        ))}
      </View>

      <View style={{ marginTop: 16, paddingHorizontal: 22 }}>
        {refrescando && pagina?.filtro !== filtro ? (
          <View style={{ borderRadius: 20, backgroundColor: tema.superficie, borderWidth: 1, borderColor: tema.linea, padding: 4 }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 13, padding: 14, borderBottomWidth: i < 3 ? 1 : 0, borderBottomColor: tema.linea }}>
                <View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: tema.matiz }} />
                <View style={{ flex: 1, gap: 8 }}>
                  <View style={{ width: '55%', height: 12, borderRadius: 6, backgroundColor: tema.matiz }} />
                  <View style={{ width: '35%', height: 10, borderRadius: 5, backgroundColor: tema.matiz }} />
                </View>
                <View style={{ width: 60, height: 14, borderRadius: 7, backgroundColor: tema.matiz }} />
              </View>
            ))}
          </View>
        ) : (
          grupos.map(([label, items]) => (
            <View key={label} style={{ marginBottom: 18 }}>
              <Text style={{ fontFamily: fuentes.headingBold, fontSize: 11.5, color: tema.suave, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 9 }}>{label}</Text>
              <View style={{ borderRadius: 20, backgroundColor: tema.superficie, borderWidth: 1, borderColor: tema.linea, overflow: 'hidden' }}>
                {items.map((tx) => (
                  <FilaTransaccion key={tx.id} tx={tx} mostrarFecha onPress={() => setSeleccionada(tx)} />
                ))}
              </View>
            </View>
          ))
        )}

        {pagina?.filtro === filtro && pagina.cursor && !refrescando ? (
          <BotonFantasma label={t('transactions.loadMore')} onPress={cargarMas} style={{ marginTop: 4 }} />
        ) : null}
        {error ? <Text accessibilityRole="alert" style={{ color: tema.rojo }}>{t('flow.error')}</Text> : null}
        <BotonFantasma label={t('transactions.refresh')} icon="sync" onPress={() => setRevision((actual) => actual + 1)} style={{ marginTop: 4 }} />
        <BotonFantasma label={t('spend.periodTitle')} onPress={() => nav.navigate('Spend')} style={{ marginTop: 8 }} />

      </View>

      <HojaInferior visible={!!seleccionada} onClose={() => setSeleccionada(null)}>
        {seleccionada ? (
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13 }}>
              <View style={{ width: 48, height: 48, borderRadius: 15, backgroundColor: seleccionada.iconBg, alignItems: 'center', justifyContent: 'center' }}>
                <Icono name={seleccionada.icon} size={24} color={seleccionada.iconFg} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fuentes.headingBold, fontSize: 15.5, color: tema.tinta }}>{seleccionada.name}</Text>
                <Text style={{ marginTop: 3, fontFamily: fuentes.body, fontSize: 11.5, color: tema.suave }}>{seleccionada.meta}</Text>
              </View>
            </View>
            <Text style={{ marginTop: 18, fontFamily: fuentes.heading, fontSize: 32, letterSpacing: -1.2, color: seleccionada.kind === 'credit' ? tema.verde : tema.rojo }}>
              {seleccionada.kind === 'credit' ? '+' : '−'}
              {dinero(seleccionada.amount)}
            </Text>
            <View style={{ marginTop: 10, alignSelf: 'flex-start', paddingHorizontal: 11, paddingVertical: 5, borderRadius: 20, backgroundColor: tema.matiz }}>
              <Text style={{ fontFamily: fuentes.bodyBold, fontSize: 11, color: tema.dorado }}>{t('transactions.completed')}</Text>
            </View>
            <View style={{ marginTop: 18 }}>
              <Fila
                label={t('transactions.dateLabel')}
                value={`${seleccionada.daysAgo === 0 ? t('transactions.groupToday') : seleccionada.daysAgo === 1 ? t('transactions.groupYesterday') : t('transactions.daysAgo', { n: seleccionada.daysAgo })} · ${seleccionada.time}`}
              />
              <Fila label={t('transactions.categoryLabel')} value={seleccionada.category} />
              <Fila label={t('transactions.referenceLabel')} value={('NV-' + seleccionada.id).toUpperCase()} />
            </View>
            <View style={{ marginTop: 20, flexDirection: 'row', gap: 10 }}>
              <BotonFantasma label={t('transactions.share')} icon="share" onPress={() => compartirTx(seleccionada)} style={{ flex: 1 }} />
              <BotonPrimario label={t('transactions.done')} onPress={() => setSeleccionada(null)} style={{ width: 96 }} />
            </View>
          </View>
        ) : null}
      </HojaInferior>
    </Pantalla>
  );
}
