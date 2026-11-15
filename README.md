# Pomodoro Facultad

App de productividad: timer Pomodoro con métricas semanales y lista de tareas, sincronizada entre la Mac y el iPhone.

Las tareas completadas se borran; en la nube queda solo una marca de "hecha" (30 días) para que otro dispositivo desactualizado no la vuelva a agregar.

En la misma pestaña hay un cuadro de fechas importantes (exámenes, entregas y otras) ordenadas por cercanía, con cuánto falta para cada una. Tocando una se edita o se borra; también se sincronizan entre dispositivos.

## Cómo está armado

| Parte | Qué hace |
| --- | --- |
| `public/index.html` | La app completa (React incluido, funciona sin conexión). |
| `api/data.js` | Función de Vercel que lee y guarda los datos. |
| `lib/handler.js` | La lógica de esa función. |
| Vercel Blob (privado) | Donde quedan los datos: `pomodoro/actual.json` (ajustes, timer y mes en curso) y `pomodoro/historial/h-AAAA-MM.json` (meses anteriores). |

## Sonido para concentrarse

En la pestaña Timer se elige un sonido de fondo (arroyo, ruido rosa o ruido blanco) que suena mientras corre el trabajo y se corta en la pausa y el descanso. Se genera en el navegador (sin archivos), se elige por dispositivo y suena solo en el dispositivo donde arrancaste el trabajo.

## Finanzas (/finanzas)

App aparte (se instala en el iPhone como otra app) para registrar ingresos, gastos, cuotas y gastos o ingresos fijos de todos los meses. La pantalla principal muestra cuánto queda para gastar en el mes y un gráfico día por día de cuánto podés gastar y cuánto gastaste: lo que queda se reparte entre los días que faltan, y si un día te pasás, los siguientes quedan en negativo hasta compensarlo. También muestra lo ya comprometido en cuotas para los próximos meses y avisa de gastos chicos que suman mucho.

- Los datos viven en `finanzas/datos.json` del mismo Blob privado, a través de `api/finanzas.js`, con la misma clave (`POMODORO_KEY`).
- Cada dispositivo guarda una copia local y sube los cambios a los 20 segundos (o al salir de la app); si dos dispositivos guardan a la vez, se unen (lo borrado no vuelve).
- Se puede descargar todo como planilla CSV.

## Widget del tren (iPhone)

`/widget` es una página para instalar un widget de [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) con los próximos trenes del ramal Retiro – J. L. Suárez (Mitre). El widget consulta `/api/trenes`, que toma los datos de [api-trenes](https://github.com/ariedro/api-trenes) (no oficial) y los simplifica:

- `GET /api/trenes/Miguelete/Belgrano%20R` o `GET /api/trenes?estacion=Miguelete&destino=Belgrano R`: solo los trenes que te llevan a ese destino, con la hora a la que llegás.
- Sin `destino` muestra los dos sentidos (o uno solo con `hacia=Retiro` / `hacia=Suárez`); `GET /api/trenes` lista las estaciones.
- Las respuestas se guardan 20 segundos en la caché de Vercel para no cargar la fuente.
- Para usar otra instancia de api-trenes, definí la variable `TRENES_API_URL`.

## Vaquita (/vaquita)

App para dividir gastos con amigos. No usa mail ni contraseña: cada dispositivo guarda un token, y la gente entra con links.

- La primera cuenta (la tuya) se crea en `/vaquita` con la clave `POMODORO_KEY`; esa cuenta puede generar links de recuperación para otros.
- Links: de grupo (`/vaquita/i/CODIGO`, varios usos, 7 días), de amistad (gastos sin grupo, 7 días) y para otro dispositivo (un uso, 24 horas).
- Datos en Postgres (Neon) con `DATABASE_URL`; fotos de tickets en el Blob privado (`vaquita/tickets/`); avisos con Web Push (las claves VAPID se generan solas y quedan en la base).
- `vercel.json` corre `/api/vaquita?cron=lunes` los lunes a las 9 (hora argentina) para el recordatorio de deudas. Corre como mucho una vez por día y solo los lunes, aunque alguien llame a esa URL a mano.
- La app consulta cambios cada 30 segundos mientras está abierta (y al volver a ella); si no hay nada nuevo, el servidor contesta con una sola consulta a la base y sin bajar datos.
- Las fotos de tickets solo pueden ser archivos `vaquita/tickets/…jpg` subidos por la app; el navegador las guarda y no las vuelve a pedir.

## Configuración en Vercel

1. Un Blob store **privado** conectado a este proyecto (pestaña Storage).
2. La variable de entorno `POMODORO_KEY` con una clave larga. La app la pide la primera vez en cada dispositivo.
3. Para Vaquita: una base Neon (Storage → Create Database → Neon, plan gratis) conectada al proyecto. Crea `DATABASE_URL` sola.
4. Recomendado: la variable `CRON_SECRET` con otra clave larga al azar. Vercel la manda sola al correr el recordatorio de los lunes y así nadie más puede dispararlo.

Después de cambiar cualquiera de estas cosas hay que volver a desplegar (Deployments → Redeploy).

## Uso del plan gratis

El plan Hobby incluye 2.000 escrituras por mes en Blob, compartidas entre el Pomodoro y Finanzas. El Pomodoro agrupa los cambios (como mucho una escritura por minuto, y más espaciadas si el mes viene cargado) y muestra el contador en Ajustes → Datos. Finanzas sube los cambios 20 segundos después del último (o enseguida al cerrar o salir de la app).

Los audios de Meditación se sirven con caché de 30 días para no volver a descargarlos.

## Seguridad

- Las APIs del Pomodoro y Finanzas piden la clave `POMODORO_KEY` en cada llamada (usá una clave larga y al azar, de 30 caracteres o más).
- Todas las páginas se mandan con encabezados que impiden meterlas dentro de otra página (contra clics engañosos) y que el navegador adivine tipos de archivo.
