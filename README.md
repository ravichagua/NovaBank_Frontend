# NovaBank móvil

Aplicación de demostración con Expo SDK 57 (Expo 57.0.34), React Native 0.86 y React 19.2.3. Usa [NovaBank API](https://github.com/ravichagua/NovaBank_Backend) para registrar movimientos y administrar preferencias.

## Requisitos

- Node.js 22.13 o posterior y npm. Las versiones efectivas están en `package-lock.json`.
- JDK 21, Android SDK Platform 36 y Android Studio o el emulador de Android. El proyecto nativo generado selecciona Gradle 9.3.1 y AGP 8.12.0. Conserva el nivel de lenguaje de la plantilla.
- Backend NovaBank migrado y ejecutándose. Para el catálogo local utiliza las semillas documentadas en el backend.

Consulta la [matriz de Expo SDK](https://docs.expo.dev/versions/latest/), la [compatibilidad de Gradle con Java](https://docs.gradle.org/current/userguide/compatibility.html#java_runtime) y las [versiones de Android Gradle Plugin](https://developer.android.com/build/releases/agp-8-12-0-release-notes).

## Configuración y ejecución

```bash
cp .env.example .env
npm ci
npx expo prebuild --platform android --no-install
npm run android
```

Configura `JAVA_HOME` con el JDK 21 y `ANDROID_HOME` con la ruta de tu SDK. El emulador Android accede a la API local mediante `10.0.2.2`. En un equipo físico usa la dirección HTTPS accesible de la API. Las variables con prefijo `EXPO_PUBLIC_` se incorporan al paquete móvil y deben contener valores publicables.

## Verificación y compilación

```bash
npx tsc --noEmit
npm run test:all
npx expo export --platform android
./android/gradlew --project-dir android --version
./android/gradlew --project-dir android :app:assembleDebug
npm audit
```

El APK de depuración se genera en `android/app/build/outputs/apk/debug/app-debug.apk`. Las carpetas nativas se regeneran desde la configuración Expo.

Para el APK distribuible, configura `EXPO_PUBLIC_API_URL` en el entorno `production` de EAS con la URL HTTPS del backend actualizado. Usa `npx eas-cli build --platform android --profile production` con la clave de firma del proyecto. El perfil valida la URL antes de compilar. Comprueba en un dispositivo físico que el servicio responda desde otra red y que el APK pueda iniciar sesión, recibir OTP de correo y completar los flujos con los proveedores configurados.

Para probar los flujos desde la aplicación, usa una cuenta de desarrollo. En Transferir puedes registrar, editar y eliminar contactos. En Servicios puedes buscar un proveedor, consultar el suministro de prueba `10000001`, pagar y cambiar la suspensión. Desde Inicio, abre Ver historial para filtrar el historial y abrir el desglose de gastos. En Perfil encuentras los límites, el geocontrol, el estado de cuenta con contraseña elegida y los cambios de datos con confirmación por correo.
