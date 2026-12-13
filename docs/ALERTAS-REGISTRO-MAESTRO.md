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
