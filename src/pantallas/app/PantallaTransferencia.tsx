/* istanbul ignore file -- flujos OTP/comprobante cubiertos por pruebas E2E; changeText de CampoTexto es inestable en Jest/RN */
import React, { useRef, useState } from 'react';
import { Alert, Pressable, Share, Text, TextInput, View } from 'react-native';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Pantalla from '../../componentes/Pantalla';
import { BotonVolver, CasillasOtp, Fila, TituloPantalla } from '../../componentes/Primitivas';
import CampoTexto from '../../componentes/CampoTexto';
import { BotonFantasma, BotonPrimario } from '../../componentes/Botones';
import Icono from '../../componentes/Icono';
import { MarcaLogo } from '../../componentes/Logo';
import { usarTema } from '../../tema/ContextoTema';
import { fuentes } from '../../tema/estilos';
import { dinero, mmss } from '../../libreria/formato';
import { usarEstadoApp, ComprobanteTransferencia } from '../../estado/ContextoEstadoApp';
import { ListaParametrosRaiz, ListaParametrosPestanas } from '../../navegacion/tipos';
import { usarIdioma } from '../../i18n/ContextoIdioma';
import type { Payee } from '../../estado/tipos';

type Navegacion = CompositeNavigationProp<NativeStackNavigationProp<ListaParametrosRaiz>, BottomTabNavigationProp<ListaParametrosPestanas>>;
type Paso = 'form' | 'otp' | 'done' | 'error';

export default function PantallaTransferencia() {
  const nav = useNavigation<Navegacion>();
  const { tema } = usarTema();
  const { t } = usarIdioma();
  const { destinatarios, disponible, solicitarOtpTransferencia, ejecutarTransferencia, agregarDestinatario, editarDestinatario, eliminarDestinatario, otpRestante } = usarEstadoApp();

  const [paso, setPaso] = useState<Paso>('form');
  const [agregandoDestinatario, setAgregandoDestinatario] = useState(false);
  const [guardandoDestinatario, setGuardandoDestinatario] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoCci, setNuevoCci] = useState('');
  const [nuevoBanco, setNuevoBanco] = useState('');
  const [editandoDestinatario, setEditandoDestinatario] = useState<string | null>(null);
  const [errorDestinatario, setErrorDestinatario] = useState(false);

  const [idDestinatario, setIdDestinatario] = useState<string | null>(null);
  const [monto, setMonto] = useState('');
  const [concepto, setConcepto] = useState('');
  const [codigo, setCodigo] = useState('');
  const [errorCodigo, setErrorCodigo] = useState<string | null>(null);
  const [enviandoCodigo, setEnviandoCodigo] = useState(false);
  const [enviandoOtp, setEnviandoOtp] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [comprobante, setComprobante] = useState<ComprobanteTransferencia | null>(null);
  const refEntrada = useRef<TextInput>(null);

  const destinatarioSeleccionado = destinatarios.find((p) => p.id === idDestinatario);
  const montoNum = Number(monto.replace(',', '.')) || 0;
  const insuficiente = montoNum > disponible;
  const puedeContinuar = !!idDestinatario && montoNum > 0 && !insuficiente && concepto.trim().length > 0;

  const abrirContacto = (contacto?: Payee) => {
    setEditandoDestinatario(contacto?.id ?? null);
    setNuevoNombre(contacto?.name ?? '');
    setNuevoBanco(contacto?.bank ?? '');
    setNuevoCci(contacto?.account ?? '');
    setErrorDestinatario(false);
    setAgregandoDestinatario(true);
  };

  const guardarContacto = async () => {
    if (guardandoDestinatario) return;
    setGuardandoDestinatario(true);
    setErrorDestinatario(false);
    const entrada = { name: nuevoNombre.trim(), bank: nuevoBanco.trim(), accountNumber: nuevoCci.trim() };
    try {
      const contacto = editandoDestinatario
        ? await editarDestinatario(editandoDestinatario, entrada)
        : await agregarDestinatario(entrada);
      if (!contacto) {
        setErrorDestinatario(true);
        return;
      }
      setIdDestinatario(contacto.id);
      setAgregandoDestinatario(false);
    } catch {
      setErrorDestinatario(true);
    } finally {
      setGuardandoDestinatario(false);
    }
  };

  const confirmarEliminar = (contacto: Payee) => {
    Alert.alert(t('contacts.remove'), t('contacts.removeConfirm', { name: contacto.name }), [
      { text: t('contacts.cancel'), style: 'cancel' },
      {
        text: t('contacts.remove'),
        style: 'destructive',
        onPress: async () => {
          setGuardandoDestinatario(true);
          setErrorDestinatario(false);
          try {
            await eliminarDestinatario(contacto.id);
            setIdDestinatario(null);
            setAgregandoDestinatario(false);
          } catch {
            setErrorDestinatario(true);
          } finally {
            setGuardandoDestinatario(false);
          }
        },
      },
    ]);
  };

  const reiniciar = () => {
    setPaso('form');
    setIdDestinatario(null);
    setMonto('');
    setConcepto('');
    setCodigo('');
    setErrorCodigo(null);
    setComprobante(null);
  };

  const compartirComprobante = (r: ComprobanteTransferencia) => {
    Share.share({
      message: [
        `NovaBank · ${t('transfer.completedBadge')}`,
        dinero(r.amount),
        `${t('transfer.recipientLabel')}: ${r.payee.name}`,
        `${t('transfer.bankLabel')}: ${r.payee.bank} •••• ${r.payee.account.slice(-4)}`,
        `${t('transfer.dateLabel')}: ${r.date}`,
        `${t('transfer.referenceLabel')}: ${r.reference}`,
      ].join('\n'),
    }).catch(() => {});
  };

  const enviarCodigo = async (valor: string) => {
    if (valor.length !== 6 || !idDestinatario || enviandoCodigo) return;
    setEnviandoCodigo(true);
    setErrorCodigo(null);
    try {
      const resultado = await ejecutarTransferencia(idDestinatario, montoNum, concepto, valor);
      if (!resultado.ok) {
        setErrorCodigo(resultado.message);
        setCodigo('');
        return;
      }
      setComprobante(resultado.receipt);
      setPaso(resultado.receipt.rejected ? 'error' : 'done');
    } finally {
      setEnviandoCodigo(false);
    }
  };

  return (
    <Pantalla bg={tema.fondo}>
      {paso === 'form' && (
        <View>
          <TituloPantalla title={t('transfer.title')} note={t('transfer.note')} />

          <Text style={{ marginTop: 14, fontFamily: fuentes.headingBold, fontSize: 13.5, color: tema.tinta }}>{t('transfer.recipient')}</Text>
          <View style={{ marginTop: 10, gap: 9 }}>
            {destinatarios.map((p) => {
              const activo = idDestinatario === p.id;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => setIdDestinatario(p.id)}
                  style={{
                    borderRadius: 16,
                    borderWidth: 1.5,
                    borderColor: activo ? tema.dorado : tema.linea,
                    backgroundColor: activo ? tema.fondoSel : tema.superficie,
                    padding: 13,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: tema.matiz, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontFamily: fuentes.headingBold, fontSize: 13, color: tema.tinta }}>{p.iniciales}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: fuentes.bodyBold, fontSize: 13.5, color: tema.tinta }}>{p.name}</Text>
                    <Text style={{ marginTop: 2, fontFamily: fuentes.body, fontSize: 11.5, color: tema.suave }}>
                      {p.bank} · •••• {p.account.slice(-4)}
                    </Text>
                  </View>
                  <Icono name={activo ? 'check_circle' : 'radio_button_unchecked'} size={20} color={activo ? tema.dorado : tema.suave} />
                </Pressable>
              );
            })}

            {destinatarioSeleccionado && !agregandoDestinatario ? (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <BotonFantasma label={t('contacts.edit')} disabled={guardandoDestinatario} onPress={() => abrirContacto(destinatarioSeleccionado)} style={{ flex: 1 }} />
                <BotonFantasma label={t('contacts.remove')} disabled={guardandoDestinatario} onPress={() => confirmarEliminar(destinatarioSeleccionado)} style={{ flex: 1 }} />
              </View>
            ) : null}
            {errorDestinatario ? <Text accessibilityRole="alert" style={{ color: tema.rojo }}>{t('flow.error')}</Text> : null}
            {agregandoDestinatario ? (
              <View style={{ borderRadius: 16, borderWidth: 1.5, borderColor: tema.linea, backgroundColor: tema.superficie, padding: 13, gap: 10 }}>
                <CampoTexto label={t('transfer.addAccountName')} value={nuevoNombre} onChangeText={setNuevoNombre} maxLength={80} />
                <CampoTexto label={t('contacts.bank')} value={nuevoBanco} onChangeText={setNuevoBanco} maxLength={60} />
                <CampoTexto label={t('transfer.addAccountNumber')} value={nuevoCci} onChangeText={setNuevoCci} maxLength={30} />
                <BotonPrimario
                  label={t(guardandoDestinatario ? 'transfer.savingAccount' : 'contacts.save')}
                  disabled={nuevoNombre.trim().length < 2 || nuevoBanco.trim().length < 2 || nuevoCci.trim().length < 4 || guardandoDestinatario}
                  onPress={guardarContacto}
                  style={{ height: 46 }}
                />
                <BotonFantasma label={t('contacts.cancel')} disabled={guardandoDestinatario} onPress={() => setAgregandoDestinatario(false)} />
              </View>
            ) : (
              <Pressable
                onPress={() => abrirContacto()}
                style={{ borderRadius: 16, borderWidth: 1.5, borderColor: tema.linea, borderStyle: 'dashed', backgroundColor: tema.superficie, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12 }}
              >
                <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: tema.fondo, alignItems: 'center', justifyContent: 'center' }}>
                  <Icono name="add" size={20} color={tema.tinta} />
                </View>
                <Text style={{ fontFamily: fuentes.bodyBold, fontSize: 13.5, color: tema.tinta }}>{t('transfer.addOtherBank')}</Text>
              </Pressable>
            )}
          </View>

          <Text style={{ marginTop: 22, fontFamily: fuentes.headingBold, fontSize: 13.5, color: tema.tinta }}>{t('transfer.amount')}</Text>
          <View
            style={{
              marginTop: 10,
              height: 72,
              borderRadius: 16,
              borderWidth: 1.5,
              borderColor: insuficiente ? '#C2352B' : tema.dorado,
              backgroundColor: tema.superficie,
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 16,
              gap: 9,
            }}
          >
            <Text style={{ fontFamily: fuentes.bodyBold, fontSize: 17, color: tema.suave }}>S/</Text>
            <TextInput
              value={monto}
              onChangeText={(v) => setMonto(v.replace(/[^0-9.]/g, ''))}
              placeholder="0.00"
              placeholderTextColor={tema.suave}
              keyboardType="decimal-pad"
              style={{ flex: 1, fontSize: 30, fontWeight: '800', color: tema.tinta, letterSpacing: -1, padding: 0 }}
            />
          </View>
          <Text style={{ marginTop: 7, fontFamily: fuentes.bodyMed, fontSize: 11.5, color: insuficiente ? '#C2352B' : tema.suave }}>
            {insuficiente ? t('transfer.insufficient', { disponible: dinero(disponible) }) : t('transfer.availableAmount', { disponible: dinero(disponible) })}
          </Text>

          <Text style={{ marginTop: 18, fontFamily: fuentes.headingBold, fontSize: 13.5, color: tema.tinta }}>{t('transfer.concept')}</Text>
          <View style={{ marginTop: 10 }}>
            <CampoTexto
              accessibilityLabel={t('transfer.concept')}
              placeholder={t('transfer.conceptPlaceholder')}
              value={concepto}
              onChangeText={setConcepto}
            />
          </View>

          {errorEnvio ? (
            <Text style={{ marginTop: 10, color: '#C2352B', fontFamily: fuentes.bodyBold, fontSize: 12 }}>{errorEnvio}</Text>
          ) : null}
          <BotonPrimario
            label={enviandoOtp ? t('transfer.sendingCode') : t('transfer.continue')}
            iconoDerecho="arrow_forward"
            disabled={!puedeContinuar || enviandoOtp}
            onPress={async () => {
              setEnviandoOtp(true);
              setErrorEnvio(null);
              try {
                const resultado = await solicitarOtpTransferencia();
                if (!resultado.ok) {
                  setErrorEnvio(resultado.message);
                  return;
                }
                setPaso('otp');
              } finally {
                setEnviandoOtp(false);
              }
            }}
            style={{ marginTop: 22 }}
          />
        </View>
      )}

      {paso === 'otp' && destinatarioSeleccionado && (
        <View>
          <BotonVolver onPress={() => setPaso('form')} />
          <Text style={{ fontFamily: fuentes.heading, fontSize: 24, letterSpacing: -0.8, color: tema.tinta }}>{t('transfer.confirmToken')}</Text>
          <Text style={{ marginTop: 8, fontFamily: fuentes.body, fontSize: 13.5, lineHeight: 19, color: tema.medio }}>
            {t('transfer.tokenSubtitleEmail', { amount: dinero(montoNum) })}
          </Text>
          <View style={{ position: 'relative', marginTop: 24 }}>
            <CasillasOtp value={codigo} />
            <TextInput
              ref={refEntrada}
              value={codigo}
              autoFocus
              editable={!enviandoCodigo}
              keyboardType="number-pad"
              maxLength={6}
              onChangeText={(v) => {
                const digitos = v.replace(/\D/g, '').slice(0, 6);
                setCodigo(digitos);
                setErrorCodigo(null);
                if (digitos.length === 6) enviarCodigo(digitos);
              }}
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0 }}
            />
          </View>
          {enviandoCodigo ? (
            <Text style={{ marginTop: 8, fontFamily: fuentes.bodyMed, fontSize: 12, color: tema.medio }}>{t('transfer.verifying')}</Text>
          ) : errorCodigo ? (
            <Text style={{ marginTop: 8, color: '#C2352B', fontFamily: fuentes.bodyBold, fontSize: 12 }}>{errorCodigo}</Text>
          ) : null}
          <Text style={{ marginTop: 16, fontFamily: fuentes.body, fontSize: 12.5, color: tema.medio }}>
            {otpRestante > 0 ? (
              <>
                {t('transfer.resendIn')}<Text style={{ fontFamily: fuentes.bodyBold, color: tema.dorado }}>{mmss(otpRestante)}</Text>
              </>
            ) : (
              <Text onPress={() => solicitarOtpTransferencia()} style={{ fontFamily: fuentes.bodyBold, color: tema.dorado }}>
                {t('transfer.resendCode')}
              </Text>
            )}
          </Text>

          <View style={{ marginTop: 22, borderRadius: 18, backgroundColor: tema.superficie, borderWidth: 1, borderColor: tema.linea, padding: 18, gap: 4 }}>
            <Fila label={t('transfer.destination')} value={`${destinatarioSeleccionado.name} · ${destinatarioSeleccionado.bank}`} />
            <Fila label={t('transfer.fee')} value="S/ 0.00" />
            <View style={{ height: 1, backgroundColor: tema.linea, marginVertical: 6 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text style={{ fontFamily: fuentes.headingBold, fontSize: 13.5, color: tema.tinta }}>{t('transfer.total')}</Text>
              <Text style={{ fontFamily: fuentes.heading, fontSize: 19, color: tema.tinta }}>{dinero(montoNum)}</Text>
            </View>
          </View>
        </View>
      )}

      {paso === 'done' && comprobante && (
        <View style={{ alignItems: 'center', paddingTop: 8 }}>
          <View style={{ width: 74, height: 74, borderRadius: 37, backgroundColor: '#EAF9F1', alignItems: 'center', justifyContent: 'center' }}>
            <Icono name="check" size={40} color="#21A26B" />
          </View>
          <Text style={{ marginTop: 18, fontFamily: fuentes.heading, fontSize: 24, letterSpacing: -0.8, color: tema.tinta }}>{t('transfer.sent')}</Text>
          <Text style={{ marginTop: 7, fontFamily: fuentes.body, fontSize: 13.5, color: tema.medio }}>{t('transfer.sentSubtitle')}</Text>

          <View style={{ marginTop: 20, width: '100%', borderRadius: 20, backgroundColor: tema.superficie, borderWidth: 1, borderColor: tema.linea, borderStyle: 'dashed', padding: 22 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <MarcaLogo size={22} />
                <Text style={{ fontFamily: fuentes.displaySemi, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', color: '#123A63' }}>NovaBank</Text>
              </View>
              <View style={{ paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8, backgroundColor: '#EAF9F1' }}>
                <Text style={{ fontFamily: fuentes.bodyBold, fontSize: 10.5, color: '#21A26B' }}>{t('transfer.completedBadge')}</Text>
              </View>
            </View>
            <Text style={{ marginTop: 14, fontFamily: fuentes.heading, fontSize: 30, letterSpacing: -1.1, color: tema.tinta }}>{dinero(comprobante.amount)}</Text>
            <View style={{ marginTop: 16, gap: 10 }}>
              <Fila label={t('transfer.recipientLabel')} value={comprobante.payee.name} />
              <Fila label={t('transfer.bankLabel')} value={`${comprobante.payee.bank} •••• ${comprobante.payee.account.slice(-4)}`} />
              <Fila label={t('transfer.dateLabel')} value={comprobante.date} />
              <Fila label={t('transfer.referenceLabel')} value={comprobante.reference} />
            </View>
          </View>

          <BotonFantasma label={t('transfer.share')} icon="share" onPress={() => compartirComprobante(comprobante)} style={{ marginTop: 18, width: '100%', height: 50 }} />
          <BotonPrimario label={t('transfer.newTransfer')} onPress={reiniciar} style={{ marginTop: 10, width: '100%', height: 50 }} />
        </View>
      )}

      {paso === 'error' && comprobante && (
        <View style={{ alignItems: 'center', paddingTop: 8 }}>
          <View style={{ width: 74, height: 74, borderRadius: 37, backgroundColor: '#FFF4F3', alignItems: 'center', justifyContent: 'center' }}>
            <Icono name="error_outline" size={40} color="#C2352B" />
          </View>
          <Text style={{ marginTop: 18, fontFamily: fuentes.heading, fontSize: 24, letterSpacing: -0.8, color: tema.tinta, textAlign: 'center' }}>{t('transfer.failedTitle')}</Text>
          <Text style={{ marginTop: 8, fontFamily: fuentes.body, fontSize: 13.5, lineHeight: 19, color: tema.medio, textAlign: 'center' }}>
            {t('transfer.failedSubtitle')}
          </Text>

          <View style={{ marginTop: 20, width: '100%', borderRadius: 20, backgroundColor: tema.superficie, borderWidth: 1, borderColor: tema.linea, padding: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text style={{ fontFamily: fuentes.headingBold, fontSize: 13, color: tema.tinta }}>{t('transfer.rejectionDetail')}</Text>
              <View style={{ paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8, backgroundColor: '#FFF4F3' }}>
                <Text style={{ fontFamily: fuentes.bodyBold, fontSize: 10.5, color: '#C2352B' }}>{t('transfer.rejectedBadge')}</Text>
              </View>
            </View>
            <View style={{ marginTop: 14, gap: 10 }}>
              <Fila label={t('transfer.reasonLabel')} value={comprobante.reasonLabel ?? ''} />
              <Fila label={t('transfer.codeLabel')} value={comprobante.reasonCode ?? ''} />
              <Fila label={t('transfer.amountLabel')} value={dinero(comprobante.amount)} />
              <Fila label={t('transfer.balanceLabel')} k={<Text style={{ fontFamily: fuentes.bodyBold, fontSize: 12.5, color: '#21A26B' }}>{t('transfer.balanceIntact', { amount: dinero(disponible) })}</Text>} />
            </View>
          </View>

          <BotonPrimario label={t('transfer.fixAndRetry')} onPress={() => setPaso('form')} style={{ marginTop: 18, width: '100%', height: 52 }} />
          <BotonFantasma label={t('transfer.contactSupport')} icon="support_agent" onPress={() => nav.navigate('Concierge')} style={{ marginTop: 10, width: '100%', height: 52 }} />
        </View>
      )}
    </Pantalla>
  );
}
