# Seguimiento de Errores

Propuesta web basada en las 22 columnas de error_logs facilitadas por el usuario. Consume los componentes públicos de @banasandev/banasan-ui 2.0.0-dev.5 y ECharts. Los registros locales permiten revisar gráficas, filtros, tabla y payload; no hay conexión a un backend.

Dos gráficas: procesos con errores hoy y evolución semanal/mensual. Filtros principales: búsqueda, período, plataforma y estado; más filtros contiene acción y código. El período seleccionado tiene una sola representación y el conteo aparece en la paginación.

El detalle comienza con payload_json, seguido de secciones desplegables con los campos del registro. La campana comparte sacudida, color y sonido; los permisos y desbloqueo de audio requieren una acción explícita del usuario. Respeta silencio y movimiento reducido. Los avisos del sistema requieren permiso del navegador y la página abierta; no se implementa Web Push.

Validación: builds de error-tracking, notification-feedback y conmat aprobados. Recorridos de interacción y geometría incluidos en scripts/check-error-*.cjs y scripts/check-notification-feedback.cjs.

La entrega parte de origin/main y conserva las demás propuestas publicadas.
