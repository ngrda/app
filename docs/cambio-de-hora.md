# Cambio de hora en turnos nocturnos

**Decisión del 28 de diciembre de 2026.** Turno Plan mantiene las horas programadas para la vista semanal, las estadísticas, el sueldo estimado y los informes. El cambio de hora de primavera u otoño no suma ni resta una hora a esos cálculos.

El calendario guarda el horario previsto y la fecha de inicio. No registra fichajes ni la zona horaria del lugar de trabajo. Usar la zona del dispositivo podría cambiar los totales al viajar. Mantener el criterio de la aplicación original también evita recalcular las estimaciones históricas al migrar a React.

## Ejemplo en Madrid

Turno de 22:00 a 06:00, sin descanso y con una tarifa de 12 €/h.

| Noche de 2026 | Tiempo transcurrido | Horas programadas | Estimación de Turno Plan |
| --- | ---: | ---: | ---: |
| 28 al 29 de marzo | 7 h | 8 h | 96 € |
| 24 al 25 de octubre | 9 h | 8 h | 96 € |

La estimación sirve para planificar. Si se necesita calcular el importe según el tiempo transcurrido, estas dos noches requieren un ajuste de una hora en sentidos opuestos.

## Regla de cálculo

La función [shiftDurationHours](../src/domain/shiftMath.ts) calcula la diferencia entre las horas de inicio y fin. Si el fin es igual o anterior al inicio, lo sitúa al día siguiente. Después descuenta el descanso y limita el resultado a un mínimo de cero. El turno completo se atribuye al día en que comienza.

La regla se aplica tanto a turnos ordinarios como extra. La tarifa puede ser distinta. Con 30 minutos de descanso, ambos ejemplos computan 7,5 h y la estimación a 12 €/h es de 90 €.

Si se incorpora un modo de tiempo transcurrido, deberá indicar qué zona horaria se usa, cómo se resuelven las horas repetidas o inexistentes y a partir de qué fecha se aplica. Conviene conservar las horas programadas como valor predeterminado para los datos anteriores.
