import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ListaParametrosPestanas } from './tipos';
import { usarTema } from '../tema/ContextoTema';
import { fuentes } from '../tema/estilos';
import Icono from '../componentes/Icono';
import PantallaInicio from '../pantallas/app/PantallaInicio';
import PantallaTarjeta from '../pantallas/app/PantallaTarjeta';
import PantallaTransferencia from '../pantallas/app/PantallaTransferencia';
import PantallaPerfil from '../pantallas/app/PantallaPerfil';
import { usarIdioma } from '../i18n/ContextoIdioma';

const Tab = createBottomTabNavigator<ListaParametrosPestanas>();

const PESTANAS: { name: keyof ListaParametrosPestanas; labelKey: string; icon: string }[] = [
  { name: 'Home', labelKey: 'tabs.home', icon: 'home' },
  { name: 'Transfer', labelKey: 'tabs.transfer', icon: 'swap_horiz' },
  { name: 'Card', labelKey: 'card.title', icon: 'credit_card' },
  { name: 'Profile', labelKey: 'tabs.profile', icon: 'person' },
];

export default function PestanasApp() {
  const { tema, oscuro } = usarTema();
  const { t } = usarIdioma();
  const colorActivo = oscuro ? '#E7CE92' : '#133A63';

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colorActivo,
        tabBarInactiveTintColor: tema.suave,
        tabBarStyle: {
          backgroundColor: tema.superficie,
          borderTopColor: tema.linea,
          borderTopWidth: 1,
          height: 86,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontFamily: fuentes.bodyBold, fontSize: 10 },
      }}
    >
      {PESTANAS.map((pestana) => (
        <Tab.Screen
          key={pestana.name}
          name={pestana.name}
          component={
            pestana.name === 'Home'
              ? PantallaInicio
              : pestana.name === 'Transfer'
              ? PantallaTransferencia
              : pestana.name === 'Card'
              ? PantallaTarjeta
              : PantallaPerfil
          }
          options={{
            tabBarLabel: t(pestana.labelKey),
            tabBarIcon: ({ color, size }) => <Icono name={pestana.icon} size={size ?? 22} color={color} />,
          }}
        />
      ))}
    </Tab.Navigator>
  );
}
