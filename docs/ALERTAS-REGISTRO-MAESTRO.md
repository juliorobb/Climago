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
