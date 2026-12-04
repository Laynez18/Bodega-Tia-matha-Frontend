# Contexto del proyecto

## Propósito

Bodega Tía Martha es un sistema de gestión comercial. El frontend existente ofrece interfaces para Inicio, Caja, Créditos, Compras, Inventario, Mantenimiento, Ventas, Seguridad y Reportes, además del acceso de usuarios.

La consolidación recupera contexto para continuar incrementalmente; no propone reconstruir el sistema ni declara todos sus módulos certificados.

## Repositorios y responsabilidades

- **Este repositorio (`bodeguita-main`):** frontend HTML, CSS y JavaScript; presentación, interacción, navegación e integración con la API.
- **Backend independiente:** Spring Boot, Java 25, Maven y PostgreSQL, según el contexto aportado por el responsable. Es autoridad sobre reglas de negocio, autorización y operaciones financieras. No se inspeccionó su repositorio en BOD-DOC-01-F.
- **Infraestructura de producción:** Railway. Que exista una configuración local de despliegue no demuestra qué versión está desplegada.

Los detalles técnicos pertenecen a [ARQUITECTURA.md](ARQUITECTURA.md); prioridades a [ROADMAP.md](ROADMAP.md); confirmaciones y pendientes a [ESTADO_PROYECTO.md](ESTADO_PROYECTO.md).

## Forma de evolución

Intervenciones identificadas, alcance acotado, documentación persistente y validación humana. Se reutilizan las soluciones existentes, sin inventar contratos ni emular operaciones reales mediante datos persistidos en el navegador.

Las pantallas operativas deben ser compactas y consistentes; el análisis detallado corresponde a Dashboard y Reportes. La metodología permanente y el orden de lectura están en [AGENTS.md](../AGENTS.md).
