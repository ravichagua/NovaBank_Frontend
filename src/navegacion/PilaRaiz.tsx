import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ListaParametrosRaiz } from './tipos';
import PestanasApp from './PestanasApp';
import PantallaTransacciones from '../pantallas/app/PantallaTransacciones';
import PantallaQr from '../pantallas/app/PantallaQr';
import PantallaServicios from '../pantallas/app/PantallaServicios';
import PantallaCatalogoServicios from '../pantallas/app/PantallaCatalogoServicios';
import PantallaConsultaServicio from '../pantallas/app/PantallaConsultaServicio';
import PantallaLimites from '../pantallas/app/PantallaLimites';
import PantallaGastos from '../pantallas/app/PantallaGastos';
import PantallaEstadoCuenta from '../pantallas/app/PantallaEstadoCuenta';

const Stack = createNativeStackNavigator<ListaParametrosRaiz>();

export default function PilaRaiz() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={PestanasApp} />
      <Stack.Screen name="Transactions" component={PantallaTransacciones} />
      <Stack.Screen name="Qr" component={PantallaQr} />
      <Stack.Screen name="Services" component={PantallaServicios} />
      <Stack.Screen name="ServiceCatalog" component={PantallaCatalogoServicios} />
      <Stack.Screen name="ServiceLookup" component={PantallaConsultaServicio} />
      <Stack.Screen name="Limits" component={PantallaLimites} />
      <Stack.Screen name="Spend" component={PantallaGastos} />
      <Stack.Screen name="Reports" component={PantallaEstadoCuenta} />
    </Stack.Navigator>
  );
}
