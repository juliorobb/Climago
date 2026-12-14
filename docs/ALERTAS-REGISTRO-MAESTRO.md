# ClimaGo — Registro maestro de implementación de alertas

Última actualización: 2026-12-08

## Propósito y alcance
Este registro gobierna el trabajo de implementación de alertas oficiales del Servicio Meteorológico Nacional (SMN) y notificaciones Push. No autoriza rediseños, cambios generales de estructura, ni modificaciones de producción.

## Referencia inmutable
- Repositorio de aplicación: juliorobb/Climago
- Commit de referencia indicado y confirmado: 567917b27a6f57c213cd5dbef6a57c0ea661dec4
- URL de Pages asociada por el usuario: https://f5c6f2eb.climago.pages.dev
- Rama de trabajo creada exactamente desde ese commit: integration/alerts-from-567917b
- La rama se creó desde el SHA exacto y se verificó inicialmente idéntica (0 commits ahead / 0 behind).
- No modificar el commit original ni rebasar silenciosamente a otra rama.
- Cada cambio se realiza en ramas de integración derivadas de esta referencia o en ramas de trabajo explícitamente vinculadas a ella. No incorporar todo el contenido de otras ramas por conveniencia.

## Repositorio Worker
- Repositorio: juliorobb/climago-smn-worker
- PR #4: integración del ciclo de vida CAP / alertas; permanece sin fusionar según última revisión disponible.
- Revisar su base, head y diferencias antes de integrar. Trasladar únicamente los cambios necesarios y compatibles con la referencia de aplicación.
- No asumir que una rama de prueba previa es la versión canónica.

## PR de aplicación
- PR #14: https://github.com/juliorobb/Climago/pull/14
- Head: work/alertas-geografia-integracion-2026-11-17
- Base: pronostico-luna-iconos-detalles
- Estado observado: abierto, draft, no fusionado.
- La rama base pronostico-luna-iconos-detalles estaba 64 commits por delante del commit 567917b cuando se comparó. No integrar esa rama completa ni cambiar la referencia sin análisis de diferencias y justificación.

## Restricciones obligatorias
1. No modificar producción, no desplegar a producción y no fusionar PR sin autorización expresa del usuario.
2. No cambiar la referencia 567917b ni la URL asociada sin autorización expresa.
3. No rediseñar la app ni modificar su arquitectura general durante esta tarea.
4. No volver a repetir pruebas de notificación de prueba como si fueran el objetivo: el usuario informa que el envío de prueba ya fue comprobado. El objetivo es validar alertas oficiales reales del SMN.
5. No pedir al usuario que repita la activación de Push sin evidencia técnica concreta.
6. No pedir al usuario que coordine etapas ni que escriba “continuar”. Avanzar autónomamente y solicitar únicamente intervenciones puntuales que solo él pueda realizar.
7. No afirmar que una ejecución, despliegue o entrega fue exitosa sin leer evidencia verificable.
8. Documentar cada commit, prueba, resultado y desviación en este registro.

## Separación funcional
- Alertas oficiales SMN: consulta CAP, procesamiento XML, geometría/localización, severidad SAT, vigencia, actualización/cancelación, selección por ubicación y envío Push.
- Notificaciones informativas del tiempo: fuera del alcance hasta cerrar alertas oficiales y Push.
- Recordatorios personales Rutinas/Agenda: fuera del alcance hasta cerrar alertas oficiales y Push.

## Estado técnico conocido
- Worker de automatización aislado usado anteriormente: https://climago-smn-automation-test.juliorobbles01.workers.dev
- Rama Worker de automatización: integration/automation-test-worker-2026-12-03
- App Preview de automatización anterior: https://integration-automation-test.climago.pages.dev
- Esa Preview se originó en db85e605e57876a259eea53f6e9e1402286d4b55 y no es la referencia canónica; no seguir extendiéndola como línea definitiva.
- El usuario ha confirmado que las notificaciones de prueba ya funcionan. No confundir eso con la entrega automática de alertas SMN reales.
- En una captura de ClimaGo se observó consulta de 100/100 documentos, pero estado “datos oficiales desactualizados o sin fecha verificable”; la app mostraba 0 avisos vigentes y 13 entradas históricas. No se debe interpretar ese estado como prueba de que no existan alertas ni como entrega Push.
- En pruebas anteriores hubo un 401 de autorización E2E, luego resuelto al restaurar el orden probado de generación/guardado del secreto antes del deploy.
- En una prueba E2E posterior el proveedor FCM devolvió HTTP 403 por desajuste de credenciales VAPID con la suscripción. El usuario luego renovó/recuperó la suscripción desde Preview, pero la prioridad actual no es volver a probar el botón de test.
- La prueba E2E fue corregida para no responder éxito HTTP cuando el proveedor rechaza el envío; verificar el estado exacto del último commit/run antes de apoyarse en él.

## Criterios de aceptación de alertas reales
No declarar terminado hasta validar:
1. Worker obtiene CAP actual del SMN y registra fecha/hora verificable de consulta y última actualización.
2. Conteo de documentos detectados/descargados/procesados consistente; errores parciales explícitos.
3. Parser interpreta correctamente CAP alert, update y cancel; conserva identificadores y referencias.
4. Clasificación SAT (amarillo/naranja/rojo) basada en parámetros oficiales explícitos; no inferir color solo de CAP severity.
5. Geometría validada contra ubicación guardada: polygon/circle y fallback textual claramente etiquetado como no confirmado cuando no hay geometría suficiente.
6. Solo alertas elegibles y vigentes para la ubicación generan Push conforme a política acordada.
7. Deduplicación evita reenvíos por repetición del cron; updates/cancelations se reflejan correctamente.
8. Cron automático ejecuta y deja telemetría auditable; no confundir cron success con alerta entregada.
9. Proveedor Push acepta el envío y el Android recibe una alerta SMN real/elegible en entorno controlado, o se documenta de forma verificable por qué no hubo evento real para probar.
10. Mensajes de la app distinguen “sin alertas vigentes confirmadas” de “consulta incompleta/desactualizada/no verificable”.

## Protocolo de trabajo
- Antes de cada modificación: verificar commit base, rama, PR, diff y archivos afectados.
- Mantener cambios mínimos, con commits identificables.
- Ejecutar tests y checks disponibles; inspeccionar logs de CI y deploy.
- Validar que el despliegue de preview corresponde exactamente al SHA esperado.
- No usar una notificación sintética como sustituto de la validación de CAP real.
- Si no existe alerta real elegible durante la ventana de prueba, usar fixtures solo para probar parser/deduplicación; mantener separada esa evidencia de la entrega real.
- Actualizar este archivo al terminar cada hito.
- Antes de pasar a otro chat, el nuevo chat debe leer este archivo y confirmar el commit/branch/run actuales en GitHub antes de hacer cambios.

## Regla de continuidad entre chats
Este archivo es el registro persistente de decisiones y estado del proyecto. Al abrir un chat nuevo, pegar el siguiente pedido:
“Continuá ClimaGo usando el registro maestro docs/ALERTAS-REGISTRO-MAESTRO.md. Primero leelo desde la rama integration/alerts-from-567917b y verificá en GitHub los SHA actuales de aplicación y Worker, PR #14/#4, últimos workflows y despliegues. No cambies producción ni fusiones PR. No me pidas repetir el contexto ni que dirija el trabajo. Actualizá el registro al cerrar cada hito.”


## Bitácora de integración — 2026-12-08 (actualización)
### Aplicación ClimaGo
- Rama de integración: `integration/alerts-from-567917b`, derivada del commit original 567917b.
- Se trasladaron desde el PR #14, sin incorporar la rama completa ni su historial divergente:
  - `app.js`: clasificación geográfica CAP, geometrías, vigencia y nivel SAT; sincronización de ubicación principal con la suscripción.
  - `scripts/refresh_smn_alerts.py`: catálogo por lotes, reconciliación CAP Alert/Update/Cancel, cobertura y tratamiento de HTTP 429.
  - `service-worker.js`: solo conserva caché de catálogos válidos y marca explícitamente respuestas de caché antiguas.
  - `index.html`, `styles.css` y cuatro suites de regresión.
- Se adaptó `app.js` para consultar el endpoint dinámico `resource=alerts` del Worker aislado en vez de depender exclusivamente del archivo estático `data/smn-alerts.json`.
- La respuesta Worker se transforma a los campos que espera la interfaz; se incorpora `lastSeen`, estado CAP, y geometría GeoJSON `MultiPolygon` para la clasificación de ubicación.
- Se reconoció que el catálogo estático de la referencia estaba generado el 2026-11-15 y no era una fuente viva. No se copió ese archivo antiguo al nuevo branch.
- Se agregó a CI una comprobación HTTP real del endpoint del Worker, con origen Pages, fecha verificable, estructura CAP y métricas de cobertura.
- Workflow de aplicación run #323 (48100987646): `validate` success; `refresh` skipped. No modificó el catálogo de producción.
- Último SHA de aplicación en esta bitácora: `0bf2b52cadfcd407dfd3236a303a4564d63c6302`.

### Worker SMN
- PR #4 se auditó: base `push-notifications-infra`, head `integration/worker-cap-lifecycle`; no se fusionó.
- La rama del PR conserva cambios de ciclo de vida CAP y pasa validación previa; run #71 (48101192511) en curso al momento de esta actualización.
- En la rama de pruebas aislada se corrigió CORS del endpoint `resource=alerts`: ahora exige origen permitido y responde mediante `jsonForOrigin`.
- El endpoint dinámico de alertas ahora usa `Cache-Control: no-store` para evitar reutilizar una consulta vieja como si fuera actual.
- Evidencia en vivo: la consulta HTTP real desde GitHub Actions encontró que el feed oficial `https://ssl.smn.gob.ar/CAP/AR.php` respondía “Sin Avisos Meteorologicos / No se han emitido Avisos Meteorologicos en la REPUBLICA ARGENTINA”. El Worker anterior lo interpretaba incorrectamente como `index-without-xml-links`, no como una respuesta oficial explícita sin avisos.
- Se agregó `isExplicitNoAlertsFeed()` para reconocer únicamente esos mensajes oficiales explícitos. Si el feed no contiene XML y tampoco confirma explícitamente ausencia de avisos, el resultado sigue siendo `unavailable`/incompleto; no se infiere ausencia de riesgo.
- Se agregaron pruebas unitarias para ambas variantes de mensaje oficial y para respuestas sin confirmación.
- Se retiró el endpoint sintético temporal `alert-e2e-test` y su código de envío simulado del Worker aislado. El workflow fue simplificado para desplegar únicamente el Worker aislado y eliminar el secreto temporal E2E. No se debe volver a ejecutar notificaciones sintéticas como sustituto de alertas reales.
- Rama Worker de integración: `integration/worker-cap-lifecycle`, último SHA registrado `e873cc99a7b3d807f97dc9b3be2fa2d3bb225155`.
- Rama Worker aislada con cron: `integration/automation-test-worker-2026-12-03`, último SHA registrado `a4d8893e5b6502e1db36cfcbbf3154ba30baba18`. Workflow deploy run #24 (48101203565) pendiente al momento de esta actualización.

### Pendientes inmediatos
1. Confirmar que el deploy aislado #24 termina y elimina el secreto E2E temporal.
2. Repetir la consulta real al endpoint Worker desde CI tras el nuevo despliegue; verificar que el mensaje explícito del SMN se transforma en `coverageComplete=true`, `status=complete`, fecha actual y cero alertas oficiales.
3. Confirmar que el cron de 10 minutos persiste `lastScheduled` y que consulta el feed oficial. La ausencia actual de avisos no permite probar entrega Push real de un evento.
4. Validar con fixture únicamente parser/update/cancel/deduplicación; separar claramente esta prueba de la entrega oficial real.
5. Confirmar la vista Preview de Pages que publica el SHA exacto de esta rama. No desplegar producción ni fusionar PR.

### Nota de seguridad
La rama de automatización usa Worker y KV aislados. El Worker PR #4 contiene configuración de Preview separada; no copiar su `wrangler.toml` productivo ni desplegarlo con configuración de producción. La app de integración apunta al Worker aislado, no al Worker productivo.


## Bitácora de verificación en vivo — 2026-12-08 (16:10 UTC)
- Worker aislado actualizado: SHA `536c987dbc69e18b9ee30cc9e32a1cf286fcd21f`; despliegue run #28 (48101845068) finalizó correctamente.
- Versión Cloudflare desplegada: `e5b5c972-ef08-4b60-9dea-5b4aa42b6019`; URL `https://climago-smn-automation-test.juliorobbles01.workers.dev`; Cron publicado `*/10 * * * *`; KV aislado `4e51bc03fecc42c6a51d4ebdda6db231).
- Worker tests: 19 passed, 0 failed. Incluyen el feed RSS oficial vacío con título institucional y lastBuildDate.
- PR #4 / rama `integration/worker-cap-lifecycle`: run #76 (48101833453) validó `npm run check` y `wrangler deploy --dry-run` con éxito; no desplegó producción.
- App branch run #326 (48102031644): validación exitosa y smoke test contra el Worker real con origen de ClimaGo. Resultado: `status=complete`, `dataStatus=ok`, `coverageComplete=true`, 0 avisos encontrados, 0 descargas necesarias, 0 avisos locales en Córdoba. Esta respuesta coincide con el feed oficial RSS vacío consultado en vivo; no significa que la entrega Push haya recibido una alerta real, porque el SMN no publicó ninguna.
- Se agregó comprobación automatizada del heartbeat del Cron a través de `resource=health`. Run #327 quedó esperando la primera ejecución automática posterior al despliegue. Se corrigió el criterio para medir frescura relativa (últimos 15 minutos), no una fecha fija; run #328 queda como verificación vigente.
- El Worker ya no contiene el endpoint sintético `alert-e2e-test`; el secreto temporal fue eliminado en el despliegue anterior (#25). El run #24 falló al intentar eliminar un secreto que ya no existía; ese paso se retiró. No queda un envío sintético programado en el workflow.

## Estado actual exacto
- App integración: `integration/alerts-from-567917b`, último SHA `f4befc1c61cf4309e8ea768d00074e226818073c`.
- Worker integración: `integration/worker-cap-lifecycle`, último SHA `97901f8c73429ef9863d7f7f8b2d752f5939283f`.
- Worker aislado Cron: `integration/automation-test-worker-2026-12-03`, último SHA `536c987dbc69e18b9ee30cc9e32a1cf286fcd21f`.
- Último workflow App: #328 (48102592745), pendiente.
- Último workflow Worker aislado: #28 (48101845068), éxito.
- Último workflow Worker PR branch: #76 (48101833453), éxito.
- No hay Preview Pages verificada para el nuevo branch de integración todavía. No pedir al usuario probar ni activar nada hasta verificar la URL exacta y el SHA servido.

## Pendientes no resueltos
1. Obtener evidencia de una ejecución real del Cron desde `lastScheduled`, con status success, subscriptions=1, locations=1 y sent=0 mientras el feed oficial no tenga avisos.
2. Verificar que el Worker detecte un CAP XML cuando el RSS publique un item; mantener fixture de parser separado de la entrega real.
3. Revisar deduplicación y transición Update/Cancel a nivel Worker con tests; no confundir con push sintético.
4. Verificar el deployment de Preview Pages para el branch y el SHA exacto.
5. La entrega Push real de una alerta oficial queda pendiente hasta que el SMN publique una alerta elegible para la ubicación registrada. No generar un evento ficticio para simular esta aceptación.


## Resultado confirmado del Cron automático — 2026-12-08 16:10 UTC
- App workflow run #328 (48102592745): éxito completo.
- La consulta CAP en vivo pasó: CORS correcto para el origen Pages, fecha verificable, JSON válido, `status=complete`, `dataStatus=ok`, `coverageComplete=true`, 0 documentos porque el RSS oficial no publicó items y 0 alertas locales para Córdoba.
- El endpoint `resource=health` confirmó una ejecución automática posterior al despliegue:
  - `cronStatus=success`
  - `cron=*/10 * * * *`
  - `completedAt=2026-12-08T16:10:19.791Z`
  - `subscriptions=1`
  - `locations=1`
  - `sent=0`
- Interpretación: el Cron automático sí ejecutó el ciclo, encontró una suscripción y una ubicación, consultó el feed oficial y no envió nada porque el feed no contiene alertas. No es una falla de entrega Push; no hubo alerta elegible que entregar.
- La comprobación del Cron quedó integrada al workflow de la rama, usando heartbeat reciente en `resource=health`.
- SHA actual de la rama de aplicación después del registro: este documento se actualiza mediante commit posterior; la rama de trabajo sigue siendo `integration/alerts-from-567917b`.

- Actualización del propio registro: commit `81461aecd72a5cd26c1a9694756c65df4fb14924` (documentación únicamente). La última modificación funcional de la app sigue siendo `371123576021ff287207ce98923b9ac32da52202`; la referencia original `567917b` permanece preservada.

## Actualización de implementación — 2026-12-13

### Cambios realizados con autorización del usuario

- App, rama `integration/alerts-from-567917b`:
  - `app.js`: el contrato Worker → app ahora valida que cada `MultiPolygon` contenga polígonos y anillos GeoJSON válidos antes de clasificar una zona como local u otra región. Una geometría vacía, inválida o incompleta queda como `unverifiable`.
  - `tests/test_smn_geography.test.js`: agrega pruebas del contrato GeoJSON: local, otra región, áreas incompletas, geometría vacía/inválida y coordenadas ausentes.
  - `scripts/refresh_smn_alerts.py`: un identificador CAP previamente vencido permanece vencido si el XML antiguo sigue apareciendo en el índice. Los mensajes Update deben utilizar un identificador nuevo conforme al ciclo CAP.
  - `tests/test_refresh_smn_alerts.py`: agrega regresión para impedir reactivar un identificador vencido.
  - Commits: `bc14fed`, `4ac4753`, `e40f16d`, `c024457`, `5b35716`.
  - HEAD verificado: `5b35716f68f6e279b985465603ecf96d8f761298`.

- Worker, rama `integration/worker-cap-lifecycle`:
  - `worker.test.js`: agrega pruebas integradas para que Update sustituya el aviso anterior, Cancel impida su selección para Push y los avisos vencidos no sean elegibles.
  - `worker.js`: expone el desglose agregado de fallos de descarga CAP (`http_<status>`, `timeout`, `network_error`) para diagnosticar coberturas parciales sin registrar datos sensibles.
  - Commits: `27247dd`, `357c3ed`.
  - HEAD verificado: `357c3edf726f32d8f64e902a8747c9ed77e0e3e8`.

### Validación automatizada

- App — GitHub Actions run #342, ID `49120536510`: **success**.
  - Geografía: 8/8.
  - Service Worker: 8/8.
  - Compatibilidad Push: 4/4.
  - Python: 31/31.
  - Validación sintáctica JavaScript/Python: correcta.
  - Consulta del Worker aislado y verificación del Cron: completadas.
- Worker — GitHub Actions run #80, ID `49120610079`: **success**.
  - `npm run check`: correcto, 20/20 pruebas.
  - `wrangler deploy --dry-run`: correcto. Es una simulación, no un despliegue.
- La configuración de Preview revisada exige ejecución manual, confirmación explícita y rama `integration/worker-cap-lifecycle`. `wrangler.toml` define un KV separado para Previews. La clave privada VAPID no está almacenada en el archivo.
- No se fusionó ningún PR, no se modificó `main`, no se desplegó Worker ni aplicación y no se alteraron secretos ni namespaces.

### Hallazgo real pendiente — no declarar cerradas las alertas

La consulta del Worker aislado realizada por el run #342 a las coordenadas de prueba de Córdoba (`-31.4201, -64.1888`) devolvió:

- Documentos detectados: 159.
- Intentos: 159.
- Descargas correctas: 49.
- Fallos: 110.
- Cobertura: incompleta (`coverageComplete=false`).
- Avisos parseados: 49.
- Avisos activos para Córdoba: 1.

El Cron informó ejecución correcta (`*/10 * * * *`), con 1 suscripción, 1 ubicación y 0 envíos. El cero no demuestra una entrega fallida: con cobertura incompleta, el Worker omite correctamente los envíos automáticos. Tampoco demuestra entrega real de una alerta al Android.

El Worker de integración ahora registra `failureReasons` para distinguir HTTP no exitosos, timeout y errores de red. Ese cambio está validado por CI y dry-run, pero todavía no se ha desplegado a Preview; por eso aún no se dispone del desglose real de los 110 fallos.

### Próximo paso obligatorio

Solicitar autorización puntual antes de publicar una Preview aislada del Worker. Una vez autorizada, observar el desglose `failureReasons`, corregir la causa raíz sin tocar producción, repetir validación y completar el recorrido de una alerta CAP elegible hasta el proveedor Push. La recepción Android de una alerta SMN real sigue pendiente de evidencia.

**Estado al cierre de esta actualización: integración reforzada y pruebas automatizadas aprobadas; alertas reales todavía no cerradas por cobertura CAP incompleta y falta de prueba E2E de entrega Push.**


## Actualización operativa — 2026-12-13 (diagnóstico Preview automatizado)

- Worker, rama `integration/worker-cap-lifecycle`: se actualizó `.github/workflows/deploy-worker.yml` (commit `81dff41e0b03ce466f3d04e75d2d870275d05f18`).
- Después de validar y desplegar la Preview aislada, el mismo workflow consulta `resource=alerts` con coordenadas de prueba de Córdoba (`-31.4201, -64.1888`) y cabecera `Origin: https://climago.pages.dev`, que cumple la lista de orígenes permitidos.
- El workflow registra `diagnostics`, `failureReasons`, `dataStatus`, `rateLimited`, `coverageComplete` y estado HTTP. No registra claves ni datos de suscriptores.
- La consulta es de solo lectura; no escribe KV, no envía Push y no toca producción.
- La consulta automática todavía no se ha ejecutado: requiere volver a iniciar manualmente el workflow de Preview con `confirm_preview=true`. El conector GitHub disponible en esta sesión no expone una acción de `workflow_dispatch`.
- Hasta que esa ejecución finalice, la causa raíz de los 110 fallos sigue sin determinarse. No declarar resuelto el problema de cobertura.


## Auditoría de trazabilidad y arquitectura — 2026-12-13

### Referencias verificadas al iniciar esta auditoría
- Aplicación: rama `integration/alerts-from-567917b`, HEAD `f20b646aa87bbc4196a8962d933dd22ef57b7582`.
- Worker: rama `integration/worker-cap-lifecycle`, HEAD `81dff41e0b03ce466f3d04e75d2d870275d05f18`.
- `app.js` (aplicación): blob `96f549fae2785bcc60edf4a6cf1707f9dc4abbdf`.
- `scripts/refresh_smn_alerts.py`: blob `02893366827985a52098df005f9b34a9a947c2b7`.
- Workflow Python `.github/workflows/smn-alerts-refresh.yml`: blob `194d54043c6faad95c49c180a6194ca49d5af7eb`.
- `service-worker.js`: blob `fb26d6a464dee8f751a5368db235616a62c15d18`.
- `worker.js`: blob `4eee4c5d10fd29c5e25f0139ef6024fdcb2e882a`.
- Workflow Preview Worker `.github/workflows/deploy-worker.yml`: blob `2e24e48c683d35051ce5797a06b6fcb88ac00fc0`.
- Estos SHA de archivos son blobs; los HEAD de rama son commits. No confundir ambas referencias.

### Mapa verificable del circuito actual

1. **GitHub Actions / Python (pipeline de catálogo estático)**
   - El workflow `smn-alerts-refresh.yml` ejecuta `scripts/refresh_smn_alerts.py`.
   - Python consulta feeds RSS CAP y el índice general del SMN, reúne URLs, selecciona un lote rotativo (por defecto 12), descarga XML secuencialmente con pausa, reconcilia Alert/Update/Cancel e historial, y genera `data/smn-alerts.json`.
   - El JSON incluye `generatedAt`, estado/cobertura, fuentes, errores, cursor e historial.
   - El workflow puede confirmar y hacer push del JSON cuando se ejecuta en ramas admitidas por el job `refresh`.
   - El workflow declara un cron horario `17 * * * *`; GitHub ejecuta los schedules desde la rama por defecto del repositorio, no desde esta rama de integración. En esta rama, el job `refresh` queda excluido para push/dispatch según sus condiciones; PR #14 tiene un tratamiento especial.
   - Esta ruta obtiene y procesa CAP independientemente del Worker.

2. **Cloudflare Worker (pipeline dinámico y Push)**
   - `worker.js` consulta directamente `https://ssl.smn.gob.ar/CAP/AR.php`, extrae URLs XML y descarga documentos para cada solicitud `resource=alerts`.
   - El Worker procesa CAP, geometría, estado, vigencia y cobertura y devuelve `cap.alerts`, métricas y alertas locales.
   - `app.js` llama directamente a `PUSH_WORKER_URL/?resource=alerts&lat=...&lon=...`; el Worker es, por tanto, la fuente activa que consume la pantalla de alertas en el flujo inspeccionado.
   - El método `scheduled()` llama a `runScheduledAlerts()`, que vuelve a invocar `getAlerts()` por ubicación y, con cobertura completa, selecciona avisos elegibles para Push.
   - `wrangler.toml` declara Cron `*/10 * * * *` y KV productivo, además de KV de Preview. La documentación y workflow indican que Cloudflare no ejecuta Cron Triggers en Workers Previews; el Cron solo puede darse por operativo en el entorno donde esté desplegado como Worker con triggers activos.

3. **PWA / caché**
   - `service-worker.js` define `/data/smn-alerts.json` como ruta de datos y una estrategia network-first que puede guardar una respuesta JSON válida y marcar la copia local como antigua si falla la red.
   - En el flujo de alertas de `app.js` inspeccionado, la interfaz consulta el Worker directamente y no solicita `/data/smn-alerts.json`.
   - La existencia del archivo estático y de la regla de caché no prueba que sean la fuente activa de la pantalla actual. La ruta parece heredada o secundaria en el flujo vigente; no eliminarla hasta completar búsqueda de referencias, pruebas y análisis de compatibilidad.

### Duplicación comprobada y alcance de la inconsistencia

- **Comprobado:** Python y Worker obtienen feeds/índice CAP y descargan/procesan documentos CAP por separado. Tienen políticas diferentes: Python usa lotes rotativos, secuenciales y pausa entre solicitudes; Worker usa lotes/concurrencia propia y ejecuta consulta también en cada lectura de alertas y en el Cron.
- **Comprobado:** ambas rutas mantienen resultados/estados independientes. Python escribe el JSON estático; Worker devuelve una respuesta dinámica y mantiene estado de suscripciones/deduplicación Push en KV.
- **Comprobado:** la interfaz actual consultada usa el resultado dinámico del Worker, no el JSON Python, para renderizar alertas.
- **No demostrado todavía:** que el JSON Python y el catálogo Worker hayan mostrado simultáneamente alertas contradictorias a la interfaz; tampoco se ha probado que el JSON estático sea consumido por otro módulo o versión publicada.
- **Riesgo técnico verificable:** las dos rutas pueden observar conjuntos distintos de documentos y estados debido a ventanas, lotes, límites HTTP, tiempos y reglas de reconciliación diferentes. El Worker puede consultar repetidamente el mismo catálogo por lectura y por Cron, mientras Python mantiene su propia rotación.
- **No atribuir la limitación HTTP 429 a la concurrencia sin una prueba controlada.** La última evidencia Preview conocida mostró 159 documentos detectados, 12 intentos, 0 descargas, 0 fallos contados y `rateLimited=true`; el Worker no contabilizaba ese 429 como fallo de documento en el desglose anterior. La causa exacta del límite y su alcance siguen pendientes.

### Arquitectura objetivo propuesta (todavía no aplicada)

Adoptar un único pipeline de ingestión CAP con una única representación persistida y versionada del estado validado. Separar responsabilidades:
- **Ingestor único:** consulta fuentes SMN, descarga XML con política de tasa controlada, procesa CAP y reconcilia Alert/Update/Cancel.
- **Almacenamiento canónico:** persiste catálogo normalizado, cobertura, `generatedAt`, última consulta, cursor/estado de ingestión y errores. Una actualización incompleta no debe sobrescribir un estado completo reciente ni presentarse como ausencia de alertas.
- **Worker API:** sirve el estado canónico por ubicación y gestiona suscripciones, elegibilidad, deduplicación y Push; no vuelve a descargar el catálogo completo por cada petición de pantalla.
- **Aplicación:** consume exclusivamente la API del Worker y muestra claramente datos completos, parciales, antiguos o no verificables.
- **GitHub Actions:** CI, pruebas, validaciones de contrato y automatización de desarrollo/documentación; no mantener un segundo productor de alertas.
- La selección concreta del almacenamiento canónico y la migración de Python/Worker quedan pendientes de verificar límites, costos, persistencia, atomicidad, retención, acceso y compatibilidad. No eliminar componentes ni cambiar namespaces/configuración hasta terminar esa evaluación.

### Automatizaciones y agentes — inventario confirmado

- **Implementados:** GitHub Actions para validación/refresh en el repositorio de aplicación; GitHub Actions para validación y despliegue manual de Preview Worker; Cron Trigger declarado en Wrangler para el entorno Worker desplegado con triggers; suites automatizadas Python/Node.
- **No equivalen a agentes autónomos:** workflows, Cron y pruebas son automatizaciones deterministas. No se encontró evidencia en los archivos inspeccionados de agentes IA persistentes que planifiquen, auditen, corrijan o supervisen continuamente.
- **Propuesto, no implementado:** coordinación IA, auditoría automática inteligente, generación de PR correctivos y supervisión con análisis de incidentes. No introducir un agente con permisos de escritura/producción hasta evaluar costo, secretos, alcance de permisos y aprobación humana.
- Prioridad inmediata: reforzar observabilidad, pruebas de contrato y monitoreo determinista con herramientas ya disponibles; después evaluar IA como asistente de diagnóstico/PR, manteniendo aprobación para cambios sensibles.

### Próximas acciones de implementación

1. Completar inventario de consumidores/referencias del JSON estático y de todos los caminos de ingestión, incluyendo flujos de despliegue y ramas activas.
2. Instrumentar el Worker para contar explícitamente respuestas HTTP 429 como fallos/reintentos y registrar Retry-After si existe; agregar pruebas reproducibles sin golpear repetidamente al SMN.
3. Medir límites y comparar la política de descarga Python/Worker mediante fixtures y una prueba de baja frecuencia controlada.
4. Evaluar almacenamiento canónico disponible y costos/atomicidad antes de decidir la migración.
5. Implementar en etapas la ingestión única y hacer que la API Worker lea el estado persistido; conservar compatibilidad hasta verificar consumidores.
6. Actualizar este registro con cada commit, test y evidencia. Mantener las cinco modificaciones de consolidación selectiva ya aprobadas.
7. No fusionar PR ni desplegar producción sin autorización expresa.

### Directriz permanente
No mantener dos procesos independientes como autoridades paralelas del estado CAP. La arquitectura final debe tener una única fuente de verdad, con trazabilidad de origen, versión, cobertura, vigencia y estado de reconciliación. Esta decisión de destino no autoriza por sí sola borrar Python, eliminar `data/smn-alerts.json`, cambiar KV ni modificar despliegues.


## Corrección de observabilidad CAP — 2026-12-13

- Worker, rama `integration/worker-cap-lifecycle`:
  - Commit `7c814f1231c3e1f555dd0b17456bbdda433f356a`: `getAlerts` se exporta para permitir pruebas directas del flujo de descarga; las respuestas HTTP 429 de documentos CAP ahora incrementan `failedDocuments` y `failureReasons.http_429`, además de mantener `rateLimited=true`.
  - Commit `efc5a22cb186eaff900bf569e71ecc5109b4df6c`: agrega una prueba con `fetch` simulado que verifica el caso de un documento 429, conteo de intentos/descargas/fallos, motivo, estado parcial y ausencia de cobertura completa.
  - La prueba es determinista y no realiza llamadas al SMN. Aún no hay evidencia de ejecución CI posterior a estos commits; no declarar la prueba aprobada hasta leer el workflow.
- HEAD Worker actualizado: `efc5a22cb186eaff900bf569e71ecc5109b4df6c`.
- HEAD aplicación actualizado tras la auditoría documental: `1dc4547b2715fc1287cfc1192b94dcae7014d237`.
- La validación del Worker está configurada para ejecutarse en push a `integration/worker-cap-lifecycle` mediante `.github/workflows/validate-worker.yml`. La consulta de ejecuciones asociadas al SHA inmediatamente después del push no devolvió runs; revisar nuevamente el historial antes de considerar los tests ejecutados.

## Corrección de Retry-After del índice CAP y pruebas fail-closed — 2026-12-13

- Worker, rama `integration/worker-cap-lifecycle`:
  - Commit `31953cf10e91102304fe31c29dafcb6f3386a340`: cuando el índice CAP del SMN responde HTTP 429, el Worker ahora interpreta el encabezado `Retry-After` (segundos o fecha HTTP), en vez de informar siempre 60 segundos. Se mantiene el límite máximo de 3600 segundos y el valor de respaldo existente.
  - Commit `9da721c9a7d2c34e9fc7c17d15c04a5008295343`: agrega dos pruebas deterministas: una verifica el `Retry-After: 125` del índice CAP; otra verifica que un índice HTTP 200 sin enlaces XML válidos ni confirmación oficial de ausencia se clasifique como `index-without-xml-links`, con cobertura incompleta.
- Validación GitHub Actions Worker:
  - Run #97, ID `49129709103`, evento push, SHA `9da721c9a7d2c34e9fc7c17d15c04a5008295343`: **success**.
  - `npm run check`: 23/23 pruebas aprobadas, 0 fallidas.
  - `npm install`: 0 vulnerabilidades reportadas.
  - `npx wrangler deploy --dry-run`: correcto; solo simulación de empaquetado, sin despliegue.
- La corrección cubre el 429 del índice y fortalece el comportamiento fail-closed. No demuestra por sí sola que se haya eliminado la causa de los 110 fallos observados en la consulta real previa.
- La aplicación inspeccionada conserva un estado parcial explícito: si la cobertura no es completa, informa que no se pudo confirmar la ausencia de avisos y advierte que una lista vacía no equivale a ausencia de riesgo. Esa condición está en el código de integración, pero aún requiere validación E2E en una Preview que sirva el SHA correspondiente.
- Pendientes que siguen bloqueando el cierre: ejecutar el diagnóstico actualizado en Preview para obtener el desglose real de fallos CAP; decidir e implementar, con evaluación de almacenamiento y compatibilidad, la fuente canónica única; verificar actualización/lectura del catálogo, geografía, ciclo Update/Cancel y Push en el entorno de prueba. No se desplegó producción ni se fusionó ningún PR.

## Validación estructural de documentos CAP — 2026-12-13

- Worker, rama `integration/worker-cap-lifecycle`:
  - Commit `0c4014e8ccd2e24b98d5cdd7127ac11d1f5d3a11`: incorpora validación estructural mínima de documentos descargados. Una respuesta HTTP 200 que no contiene un documento CAP reconocible y con campos esenciales (identifier, sender, sent, status, msgType y scope) se cuenta como `invalid_cap_document`; no incrementa descargas exitosas ni puede completar cobertura.
  - Commit `7a9866308abf493a511e35336391554e7eb70349`: agrega pruebas para un documento CAP válido, HTML de error y documento CAP incompleto, además de una prueba de integración donde el XML devuelve HTTP 200 pero no es CAP.
  - La primera ejecución sobre ese commit (run #101, ID `49129830487`) detectó un defecto en la expresión regular de validación. Se corrigió en commit `544cd4e3630859912aa9bf990255e367512d0b85`; no se ocultó ni se consideró aprobado el intento fallido.
- Validación final de la corrección:
  - Worker run #103, ID `49129892830`, push, SHA `544cd4e3630859912aa9bf990255e367512d0b85`: **success**.
  - `npm run check`: 25/25 pruebas aprobadas, 0 fallidas.
  - `npm install`: 0 vulnerabilidades reportadas.
  - `npx wrangler deploy --dry-run`: correcto; no se desplegó el Worker.
- Este control cierra una vía concreta de falso positivo de cobertura completa causada por respuestas HTTP 200 que no contienen XML CAP válido. No demuestra todavía que la ingesta real de los 159 documentos tenga cobertura completa ni que la causa de los 110 fallos anteriores esté resuelta.
- El cierre E2E sigue condicionado a: ejecutar la consulta actualizada en Preview y obtener métricas reales de cada fallo; consolidar una única fuente canónica de datos con una decisión explícita y segura de almacenamiento/migración; validar la app y el Push desde el mismo catálogo. No se fusionó ningún PR ni se tocó producción.


## Verificación de continuidad y Preview Worker — 2026-12-13 (sesión actual)

### Referencias y ramas
- La rama canónica de integración de la app sigue siendo `integration/alerts-from-567917b`, derivada de `567917b27a6f57c213cd5dbef6a57c0ea661dec4`.
- Comparación GitHub contra el HEAD documental previamente registrado `1dc4547b2715fc1287cfc1192b94dcae7014d237`: la rama está 3 commits por delante y 0 por detrás; el diff contiene únicamente `docs/ALERTAS-REGISTRO-MAESTRO.md` (+39 líneas), sin cambios funcionales posteriores en la app.
- La rama Worker `integration/worker-cap-lifecycle` coincide exactamente con `544cd4e3630859912aa9bf990255e367512d0b85`; no hay commits posteriores.
- PR app #14 permanece abierto/draft y su rama `work/alertas-geografia-integracion-2026-11-17` está divergida respecto de su base: 77 commits ahead y 60 behind en la comparación actual. No usarla como línea de integración.
- PR Worker #4 permanece abierto/draft, con base `push-notifications-infra` y head `integration/worker-cap-lifecycle`; la comparación muestra 30 commits ahead y 0 behind. No fusionado.

### CI comprobada
- App run #342, ID `49120536510`, SHA funcional `5b35716f68f6e279b985465603ecf96d8f761298`: job `validate` success; validación de código, consulta viva al Worker aislado y verificación del Cron completadas. Job `refresh` skipped, por lo que esta ejecución no escribió el catálogo.
- Worker run #103, ID `49129892830`, SHA `544cd4e3630859912aa9bf990255e367512d0b85`: job `validate` success; `npm install`, `npm run check` y `wrangler deploy --dry-run` completados. Suite: 25/25 pruebas según el resultado de CI. Dry-run no equivale a despliegue.

### Preview del Worker — evidencia nueva
- El comentario actualizado de Cloudflare en PR #4 confirma que el commit `544cd4e` fue desplegado automáticamente como Preview, no como producción, en el servicio `climago-smn`.
- URL reportada por Cloudflare para esa Preview: `https://ebed5701-climago-smn.juliorobbles01.workers.dev`.
- Cloudflare también reportó una Preview separada del servicio diagnóstico `climago-smn-diagnostico`: `https://b5af0d82-climago-smn-diagnostico.juliorobbles01.workers.dev`. No confundir ambos servicios ni asumir que son intercambiables.
- `wrangler.toml` confirma un namespace KV de Preview separado del namespace productivo. Los Cron Triggers no se ejecutan en Workers Previews.
- La existencia del deployment Preview no demuestra que se haya ejecutado la consulta diagnóstica `resource=alerts`, ni revela todavía el desglose real de los 110 fallos. El workflow manual `deploy-worker.yml` continúa requiriendo `workflow_dispatch` con `confirm_preview=true`; la integración GitHub disponible no ofrece esa acción.
- No se obtuvo en esta sesión una respuesta verificable del endpoint Preview con métricas CAP. No declarar resuelta la cobertura ni la causa raíz de los fallos.

### Siguiente punto de trabajo
1. Obtener el diagnóstico vivo `resource=alerts` del Preview correspondiente al servicio `climago-smn`, con origen permitido `https://climago.pages.dev`, y registrar `failureReasons`, estado, cobertura y hora.
2. Si el diagnóstico exige ejecutar el workflow manual, solicitar al usuario únicamente esa intervención puntual en GitHub Actions; no volver a desplegar ni alterar configuración.
3. Corregir la causa raíz en la rama de integración, con pruebas deterministas y CI; mantener intactos producción, secretos y KV productivo.
4. Retomar la consolidación de fuente CAP única solo después de completar el diagnóstico de ingesta y la evaluación de almacenamiento/compatibilidad ya establecida. No borrar Python ni el catálogo estático ni migrar KV por inferencia.


## Matriz de las cinco modificaciones selectivas aprobadas — estado verificado

1. **Contrato geográfico GeoJSON entre Worker y aplicación.**
   - Implementado en la integración: el Worker entrega geometría GeoJSON y la app valida `MultiPolygon` antes de clasificar local/otra región; geometría inválida o incompleta queda no verificable.
   - Evidencia: suite geográfica de la app aprobada en run #342 (8/8). El smoke test vivo del endpoint Worker también terminó correctamente en ese run.
   - Límite: todavía no se ha observado una alerta real vigente con geometría en el recorrido completo hasta Android.

2. **Regresión de vigencia de alertas CAP vencidas.**
   - Implementada: un identificador vencido no vuelve a activarse porque el XML antiguo continúe apareciendo en el índice; se exige un nuevo identificador para una actualización CAP.
   - Evidencia: suite Python de la app aprobada en run #342 (31/31); el Worker incluye prueba específica de exclusión de alertas vencidas, aprobada en run #103.

3. **Ciclo CAP Alert/Update/Cancel integrado con selección Push.**
   - Implementado y probado: Update sustituye la alerta referenciada, Cancel la retira del conjunto activo y ambas quedan excluidas de la selección de Push cuando corresponde; también se comprueban ubicación, vigencia y nivel SAT.
   - Evidencia: Worker run #103, `npm run check`, 25/25 pruebas aprobadas. La compatibilidad de suscripciones Push de la app pasó 4/4 en run #342.
   - Límite: no equivale a una entrega real. Sigue pendiente observar una alerta oficial elegible aceptada por el proveedor y recibida en Android.

4. **Separación Cloudflare Preview/producción.**
   - Configurada: `wrangler.toml` declara KV separado para Preview; el workflow manual exige `confirm_preview=true`; la clave privada VAPID no está en el archivo.
   - Evidencia: Cloudflare informó Preview del commit `544cd4e` en el servicio `climago-smn`; Worker run #103 completó `wrangler deploy --dry-run`.
   - Límite: Previews no ejecutan Cron Triggers. No se modificaron producción, secretos ni KV productivo.

5. **Conservar funcionalidades existentes y verificar regresiones.**
   - Alcance conservado: la integración selectiva se limita a alertas y Push; no se incorporan cambios generales de Inicio ni módulos ajenos.
   - Evidencia automatizada: run #342 aprobó geografía 8/8, Service Worker 8/8, compatibilidad Push 4/4, Python 31/31 y los checks de endpoint/Cron.
   - Límite: falta la comprobación visual/funcional de la rama canónica en Android; el Preview de Pages reportado en PR #14 pertenece a una rama divergente y no sirve como evidencia de la integración canónica.

**Conclusión de matriz:** las cinco modificaciones están implementadas en sus partes de código y cuentan con regresiones automatizadas aprobadas. No se consideran cerradas como integración de extremo a extremo: permanecen pendientes la cobertura CAP real, la consulta diagnóstica de los fallos, la fuente única de datos, la Preview verificable de la app y la recepción de una alerta oficial Push en Android.


## Diagnóstico CAP manual ejecutado y ampliación de observabilidad — 2026-12-13

### Ejecución manual confirmada
- El usuario ejecutó correctamente `Deploy ClimaGo Worker Preview (manual)`, run #5, ID `49131305108`, sobre el SHA `544cd4e3630859912aa9bf990255e367512d0b85`.
- El job `preview` terminó `success`: validación Worker, despliegue de Preview aislada y consulta CAP completados.
- Preview actualizada por ese run: `https://integration-worker-cap-lifecycle-climago-smn.juliorobbles01.workers.dev`; deployment único `https://96537b69-climago-smn.juliorobbles01.workers.dev`.
- Consulta con origen autorizado `https://climago.pages.dev`, coordenadas de prueba de Córdoba `-31.4201, -64.1888`, HTTP 200, `testedAt=2026-12-13T16:01:20.223Z`.
- Resultado real: 165 documentos detectados y 165 intentados; 49 descargados; 116 fallidos; cobertura incompleta; `dataStatus=partial`; `rateLimited=false`; `failureReasons={network_error:116}`. La causa específica de red no estaba expuesta por la versión ejecutada.
- Esto confirma que los 116 documentos no fallaron por HTTP 429 ni por rechazo de estructura CAP registrado; el `catch` anterior los agrupaba como `network_error`. No permite aún distinguir DNS, TLS, reset, conexión rechazada u otro motivo de transporte. No atribuirlo a concurrencia ni declarar causa raíz.

### Instrumentación adicional añadida al Worker
- En `integration/worker-cap-lifecycle`, commit `b51d738e49813c185cb5a4027e660848cc176e15`: se añadió `failureDiagnostics`, agrupando nombre de error, causa, código de red y mensaje limitado/sanitizado; se conservó `failureReasons` para compatibilidad.
- Commit `c283ce1347c51330484a20a3cc94319e80b5726b`: se añadió una prueba que simula `ECONNRESET` y comprueba que el mensaje se sanitiza y no filtra URLs ni parámetros.
- La rama Worker quedó 2 commits por delante de `544cd4e`, 0 por detrás; solo cambian `worker.js` y `worker.test.js`. No se modificaron `wrangler.toml`, secretos, KV ni producción.
- Al registrar esta actualización no había aún una ejecución CI visible asociada al nuevo HEAD ni una nueva confirmación de Cloudflare Preview para esos commits. No marcar la instrumentación como validada/desplegada hasta comprobarlo.

### Próximo paso
1. Confirmar CI para el nuevo HEAD Worker y el Preview actualizado con la instrumentación.
2. Ejecutar otra vez el workflow manual `Deploy ClimaGo Worker Preview (manual)` con `confirm_preview=true`, para que la consulta CAP registre `failureDiagnostics` con los motivos de red reales, sin exponer URLs ni secretos.
3. Con esa evidencia, elegir una corrección basada en causa observada (por ejemplo, comportamiento de conexión/transporte), agregar prueba de regresión y repetir el diagnóstico.
4. Mantener cobertura incompleta como estado seguro: no enviar Push automático mientras no se verifique cobertura completa.


### Validación de la instrumentación de errores — 2026-12-13
- Worker CI run #107, ID `49131783167`, para el HEAD `c283ce1347c51330484a20a3cc94319e80b5726b`: job `validate` completó correctamente; `npm run check` y `wrangler deploy --dry-run` terminaron `success`. El job aparece completado con éxito; el listado del run aún figuraba `in_progress` al último sondeo.
- La prueba nueva de diagnóstico de red quedó incluida en `npm run check`; no se observan fallos en los pasos de validación ni en el dry-run.
- Aún no hay confirmación de un nuevo despliegue Preview con estos dos commits. El diagnóstico #5 se ejecutó con el código anterior (`544cd4e`) y sus métricas no contienen `failureDiagnostics`.
- Para obtener el detalle de `network_error`, volver a ejecutar una sola vez `Deploy ClimaGo Worker Preview (manual)` con `confirm_preview=true`. Esa ejecución actualizará la Preview aislada y realizará la consulta diagnóstica con la instrumentación nueva. No desplegar producción ni fusionar PR.


### Diagnóstico CAP manual — ejecución #6 — 2026-12-13
- El usuario ejecutó nuevamente el workflow manual. GitHub Actions run #6, ID `49132209453`, evento `workflow_dispatch`, SHA `c283ce1347c51330484a20a3cc94319e80b5726b`: **completed / success**.
- Job `preview`, ID `151137713288`: todos los pasos completados correctamente, incluidos validación Worker, despliegue aislado y diagnóstico CAP.
- Preview consultada: `https://integration-worker-cap-lifecycle-climago-smn.juliorobbles01.workers.dev`; origen autorizado `https://climago.pages.dev`; HTTP 200; `testedAt=2026-12-13T16:09:46.944Z`; coordenadas de prueba Córdoba `-31.4201, -64.1888`.
- Resultado: 165 documentos detectados; 12 intentados; 0 descargados; 12 fallidos; `failureReasons={http_429:12}`; `dataStatus=rate_limited`; `rateLimited=true`; `coverageComplete=false`; estado `partial-rate-limited`.
- Hallazgo: esta ejecución confirma respuestas HTTP 429 del SMN al intentar descargar documentos CAP. La cobertura sigue incompleta. El workflow imprimió `diagnostics` y `failureReasons`, pero no incluyó el campo `failureDiagnostics` detallado en su salida, por lo que no hay evidencia de causa de transporte más específica.
- Interpretación: la ejecución anterior con 116 `network_error` no debe generalizarse como causa única. En esta ejecución, la causa observada y clasificada es limitación HTTP 429. El intento de 12 documentos no permite concluir que los otros 153 estén disponibles o descargados.
- Próximo trabajo: revisar el control de ritmo/reintentos y el uso de `Retry-After` en las descargas individuales de documentos CAP, con pruebas deterministas y sin martillar el feed del SMN. Mantener cobertura incompleta y Push automático bloqueado hasta lograr cobertura verificable. Sin merge ni producción.


## Auditoría de causa raíz — descarga CAP y límites de ejecución — 2026-12-13

### Evidencia confirmada
- Worker actual, rama `integration/worker-cap-lifecycle`, SHA de código `c283ce1347c51330484a20a3cc94319e80b5726b`:
  - `getAlerts()` descarga el índice CAP y luego intenta obtener todos los XML desde cada solicitud `resource=alerts`.
  - El procesamiento usa `batchSize = 12` y `Promise.all`, por lo que abre hasta 12 descargas simultáneas.
  - Ante la primera tanda con HTTP 429, corta el recorrido y devuelve cobertura parcial. No persiste un cursor de ingestión ni un catálogo CAP consolidado que permita continuar en la siguiente ejecución.
  - El endpoint `resource=alerts` vuelve a ejecutar `getAlerts()`; la pantalla puede provocar nuevas descargas del índice y de documentos, en lugar de leer una instantánea ya procesada.
  - El Cron también llama directamente a `getAlerts()` por ubicación; con varias ubicaciones repite la ingesta.
- Ejecución manual #6, ID `49132209453`, job `151137713288`: HTTP 200 desde Preview, 165 documentos detectados, 12 intentados, 0 descargados, 12 fallidos por `http_429`; `rateLimited=true`, `coverageComplete=false`. Esto demuestra el bloqueo por 429 en esa tanda, no que los 165 documentos sean inválidos.
- La página oficial RSS CAP consultada en vivo muestra avisos meteorológicos vigentes y numerosos enlaces XML CAP; por lo tanto, el problema no puede tratarse como “feed vacío”.
- Cloudflare publica para Workers Free un máximo de 50 subrequests externos por invocación y para Workers Paid 10.000 por defecto. No se ha verificado el plan de la cuenta ClimaGo; no asumirlo. Fuente: https://developers.cloudflare.com/workers/platform/limits/ y https://developers.cloudflare.com/changelog/post/2026-02-11-subrequests-limit/.
  
### Causa arquitectónica confirmada
La ingesta está acoplada a la consulta de pantalla y a la consulta por ubicación del Cron. La descarga masiva y concurrente vuelve a empezar desde cero, no conserva progreso y puede volver a golpear el SMN. La limitación HTTP 429 es un síntoma observado; el diseño actual amplifica las solicitudes y no puede garantizar cobertura completa de forma fiable.

### Corrección objetivo — no desplegar a producción
1. Separar ingestión del endpoint de lectura: el endpoint de la app debe leer el último catálogo persistido y devolver estado/cobertura/frescura; no descargar todos los XML.
2. Crear ingestión incremental y reanudable con cursor/estado persistido en KV aislado de Preview, límites de lote/concurrencia conservadores y respeto estricto de `Retry-After`.
3. Persistir resultados parciales sin presentarlos como completos; publicar una instantánea completa solo al terminar el ciclo y validar todos los documentos requeridos.
4. Hacer que Cron avance la ingesta una vez por ciclo, y luego evalúe Push usando la misma instantánea completa por ubicación. No repetir ingesta por cada suscripción/ubicación.
5. Agregar pruebas deterministas para 429 en índice y XML, Retry-After en segundos/fecha, reanudación del cursor, duplicados, interrupciones, cobertura parcial/completa y prevención de Push con instantánea incompleta.
6. Verificar en Preview: avance de cursor, métricas, catálogo persistido, endpoint de lectura sin nuevas llamadas al SMN, geografía/CAP lifecycle y selección Push. Mantener producción y PRs sin tocar hasta autorización.

### Restricciones
- No cambiar la configuración de plan Cloudflare, no añadir servicios pagos, no modificar el KV productivo, no eliminar Python ni el catálogo estático todavía.
- La implementación de almacenamiento canónico debe usar inicialmente el namespace KV de Preview ya separado. Evaluar límites y consistencia de KV antes de decidir el diseño final; no declarar resuelto el almacenamiento canónico solo por usar KV.
- La rama Worker sigue siendo `integration/worker-cap-lifecycle`; el SHA actual inspeccionado es `c283ce1347c51330484a20a3cc94319e80b5726b`. No se realizaron cambios de código en esta auditoría.


## Implementación de ingesta incremental CAP — 2026-12-13

### Cambios en Worker, rama `integration/worker-cap-lifecycle`

- `worker.js`:
  - Se separó la ingestión CAP de la lectura de alertas. `resource=alerts` ahora lee la última instantánea completa de KV y calcula el alcance geográfico para las coordenadas solicitadas; no consulta el índice ni descarga XML del SMN.
  - Se agregó una ingesta global reanudable con índice congelado por ciclo, cursor persistido, lotes secuenciales de hasta 20 XML por invocación y respeto de `Retry-After` tanto para el índice como para documentos individuales.
  - Un HTTP 429 pausa la ingesta en el documento pendiente y no avanza el cursor; al vencer el plazo se reanuda el mismo documento.
  - Los XML inválidos o fallidos impiden publicar el catálogo como completo. La instantánea anterior completa se conserva hasta que el nuevo ciclo termina sin fallos.
  - El Cron avanza una sola ingesta global por ejecución y solo evalúa Push cuando la instantánea completa está publicada; ya no ejecuta una ingesta separada por ubicación.
  - Se añadió `resource=ingest`, protegido por el secreto independiente `INGEST_TOKEN`, para avanzar manualmente la ingesta de Preview, dado que Cloudflare no ejecuta Cron Triggers en Workers Previews.
  - La instantánea tiene un límite de seguridad de 20 MiB, inferior al máximo por valor de KV.
- `worker.test.js`:
  - Se agregaron pruebas para procesamiento por lotes y publicación atómica, pausa/reanudación con Retry-After, rechazo de cobertura ante XML inválido y lectura geográfica desde la instantánea sin fetch externo.
- Commits de esta etapa:
  - `7f73fc49e04ace1424b16954f7c5a2e37aa66690`
  - `971386ecd77da86427dd544bc277c38a687eab67`
  - `a3a15a13d46cadcb27114d9555fbef365f89902f`
  - `e5ed286375860ea7f7e141b2e0e237c598088df3`
  - `b8883bf6c4708ce6b7b3a34d7f5b4930c9ccfafc`
  - `b013876004b45d66fd1bef9181492d34a22929ed`
- CI Worker: run #124, ID `49135079439`, evento pull_request, SHA `b013876004b45d66fd1bef9181492d34a22929ed`: **success**. `npm run check` y `wrangler deploy --dry-run` completaron correctamente. El dry-run no despliega.
- No se fusionó PR #4 ni se desplegó Preview o producción. No se modificaron secretos ni namespaces KV.

### Estado y bloqueo concreto

- La arquitectura de ingesta/lectura y las pruebas automatizadas están implementadas y pasan CI.
- La validación real en Preview todavía requiere ejecutar el workflow manual de despliegue y poblar el KV Preview. Para ello el endpoint exige el secreto independiente `INGEST_TOKEN`; no se reutiliza ninguna clave VAPID.
- Hasta que Preview tenga ese secreto y se ejecute la ingesta, no hay evidencia de cobertura real completa ni de funcionamiento E2E con el SMN.
- La configuración de producción permanece sin tocar. El Cron de producción usará el KV productivo existente únicamente cuando exista un despliegue autorizado; esta sesión no lo publicó.


## Cierre de verificación Preview — 2026-12-14

### Worker Preview e ingesta CAP
- Worker branch: `integration/worker-cap-lifecycle`, HEAD `eef80df75ccd0be6981e2091b82d255f0af3869a`.
- Workflow manual #13, run ID `49242756345`: **success**. Se desplegó Preview aislada, se aplicó el secreto independiente `INGEST_TOKEN` a esa Preview y se completó la ingesta CAP.
- URL única de Preview con el secreto aplicado: `https://746b094a-climago-smn.juliorobbles01.workers.dev`. No es producción.
- Ingesta: 117 documentos del feed detectados, 117 descargados, 110 alertas parseadas, 0 fallos; `coverageComplete=true`, `dataStatus=ok`.
- Consulta `resource=alerts` desde el origen autorizado `https://climago.pages.dev`: HTTP 200. Para las coordenadas de Córdoba usadas en la verificación, 0 alertas locales coincidieron en ese snapshot. Esto describe ese instante y no sustituye una prueba con alerta local elegible.
- Worker tests: 24/24 aprobadas. El workflow Preview no ejecuta Cron Triggers; no atribuirle actualización automática periódica.

### Aplicación y comprobación de integración
- App branch: `integration/alerts-from-567917b`, HEAD `512a8851357a15faeb58f02ed6beb7596a60afcc`.
- Commits de esta etapa:
  - `71adb2827e76adcb706c5eb1c44c698ce244b0d1`: URL de Worker Preview actualizada en `app.js`.
  - `43e983bdbe8b3dd5fe419e4e8f8693b4e4fbacc7`: endpoint de validación CAP actualizado en workflow.
  - `512a8851357a15faeb58f02ed6beb7596a60afcc`: comprobación de configuración Push en Preview.
- App workflow #349, run ID `49243806398`: **success**. Validaciones de aplicación correctas; endpoint CAP Preview HTTP 200; cobertura completa; 110 alertas parseadas; 0 alertas locales para las coordenadas de Córdoba en ese snapshot.
- La verificación `resource=health` confirmó `pushStorageConfigured=true` y `pushKeysConfigured=true`; `resource=push-public-key` devolvió HTTP 200 y una clave pública no vacía. No se registra ni se copia aquí el valor de la clave.
- La comprobación de Cron que sigue dentro del workflow consultó el Worker anterior `climago-smn-automation-test`, no el nuevo Preview. Su éxito no prueba Cron en el nuevo Preview.
- No se repitió la notificación sintética: el usuario ya confirmó que la prueba de notificación funciona. La validación pendiente es el ciclo de alertas oficiales reales, no volver a probar el botón de test.

### Límites de cierre y seguridad de integración
- La cobertura de la ingesta en Preview quedó demostrada para el snapshot de la ejecución indicada. No hay alerta local de Córdoba en ese snapshot; por tanto, no hubo evento real elegible para demostrar entrega Push SMN a Android.
- No se verificó todavía una Preview de Pages que sirva exactamente el HEAD `512a885...` de la rama canónica; la URL histórica de Pages del registro no debe confundirse con esta versión actual.
- PR App #14 sigue abierto/draft, pero su head es `work/alertas-geografia-integracion-2026-11-17` y su base `pronostico-luna-iconos-detalles`; no es la rama canónica `integration/alerts-from-567917b`. No usar ese PR para fusionar esta integración.
- PR Worker #4 sigue abierto/draft, con head `integration/worker-cap-lifecycle` y base `push-notifications-infra`. Su head corresponde al Worker verificado, pero requiere revisión de diff/base antes de cualquier fusión.
- Comparar ambas ramas canónicas directamente contra `main` muestra divergencias históricas; esa comparación no es la base de integración declarada en el registro. No rebasar, fusionar ni reemplazar la referencia `567917b` por conveniencia.
- No se fusionó ningún PR, no se publicó producción, no se modificó el Inicio aprobado ni se alteraron secretos o KV productivos.

### Estado de cierre
**Implementación y validación automatizada/Preview de la ingesta CAP: aprobadas para el snapshot probado.**
**Cierre funcional completo de alertas SMN + Push real: pendiente**, porque aún falta servir la rama canónica de la app en Pages Preview y observar una alerta oficial elegible para Córdoba que recorra el ciclo hasta Android. Si el SMN no publica una alerta local elegible durante la ventana de prueba, ese límite debe documentarse sin inventar una alerta ni sustituirla por una notificación sintética.
