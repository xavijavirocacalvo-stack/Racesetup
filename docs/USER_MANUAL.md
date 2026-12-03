# Manual de usuario · RACESETUP

RACESETUP es tu cuaderno técnico: guarda cómo estaba la moto, en qué condiciones rodaste y qué tiempos hiciste. Así, la próxima vez puedes partir de datos y no de memoria.

> RACESETUP **no** te dice qué reglaje poner. Te ayuda a registrar, comparar y entender lo que ya has probado. Cualquier cambio mecánico debe hacerlo o validarlo una persona cualificada.

## 1. Empezar

1. **Crear cuenta:** abre la app, pulsa *Crear cuenta* e indica tu nombre, email y una contraseña de al menos 10 caracteres con letras y números.
2. **Instalar en el móvil o el ordenador:**
   - Android o Chrome: menú ⋮ → *Instalar aplicación*, o el botón *Instalar* de *Perfil*.
   - iPhone o iPad (Safari): botón Compartir → *Añadir a pantalla de inicio*.
   - Escritorio (Chrome o Edge): icono de instalación en la barra de direcciones.
3. **¿Has olvidado la contraseña?** En *Entrar* pulsa *¿Olvidaste la contraseña?* y recibirás un enlace válido durante 1 hora.

## 2. Orden recomendado

```
Moto → Setup de suspensión → Neumáticos → Circuito → Jornada → Tandas → Vueltas
```

Cada paso enlaza con el anterior. Al terminar un registro, la app te propone el siguiente paso lógico.

## 3. Secciones

### Panel
Resumen de la actividad. Muestra contadores, las últimas jornadas y setups, el estado de los neumáticos, tus mejores tiempos por circuito y accesos rápidos.

### Motos
Para cada moto: marca, modelo, año, cilindrada, categoría (Pitbike, Supermotard, Supersport, Superbike, Naked, Moto de circuito u Otra), apodo, peso y notas. Dentro de cada moto puedes añadir **componentes** (horquilla, amortiguador, escape, frenos…) con su marca, modelo y fecha de montaje.

### Suspensión (setups)
Un setup es una «foto» de la suspensión: horquilla y amortiguador, precarga, compresión (alta y baja velocidad), rebote, SAG estático y dinámico, alturas y muelles.
- Junto a cada campo hay un icono **?** con una explicación sencilla de qué es y cómo se mide.
- Los clics se cuentan **desde cerrado** (girando a tope en sentido horario).
- **Duplicar** crea una copia para registrar un cambio sin reescribir todo.
- Desde el detalle puedes descargar la **ficha PDF** para el mecánico.

### Geometría
Mediciones de altura de horquilla (cuánto sobresale de la tija), altura trasera, distancia entre ejes, lanzamiento y avance, longitud y altura del pivote del basculante, posición del eje trasero, desarrollo (piñón, corona y eslabones) y cómo se midió cada valor. Las gráficas muestran la evolución de cada medida.

### Neumáticos
Inventario por posición (delantero o trasero): marca, modelo, medida, compuesto, código DOT, estado (Nuevo, En uso, Usado o Retirado) y desgaste en %. Cada neumático tiene un **historial**: presión en frío y en caliente, temperatura, vueltas y observaciones. El informe PDF resume todo el inventario.

### Circuitos y jornadas
- **Circuito:** nombre, localidad, país, longitud, número de sectores y notas.
- **Jornada:** fecha, circuito, moto, organizador, temperatura ambiente y de pista, meteorología, estado de la pista y notas.
- **Tanda:** número, nombre, hora, setup y neumáticos usados, presiones en frío y en caliente, temperaturas, meteorología, estado de la pista y notas (sensaciones, incidencias). Al crear una tanda, se copian los datos de la anterior para que solo cambies lo que varía.

### Tiempos
Dentro de una tanda tienes dos formas de añadir vueltas:
- **Pegar o escribir vueltas:** una por línea (`1:42.350`), y opcionalmente los sectores separados por espacios.
- **Importar CSV o TXT:** descarga la plantilla o sube el archivo de tu cronómetro. La app detecta las columnas y te deja corregir el mapeo antes de guardar. Muestra una vista previa y los errores por línea. Límites: 1 MB y 1000 vueltas.

La sección *Tiempos* muestra la mejor vuelta, la media, la mediana, la desviación, la consistencia (vueltas dentro del 107 % de la mejor), los mejores sectores y la vuelta ideal (suma de los mejores sectores), con gráficas por vuelta. También puedes **comparar dos tandas** vuelta a vuelta y sector a sector.

> RACESETUP no afirma ser compatible con ningún cronómetro concreto. Si tu dispositivo exporta CSV o texto con una columna de tiempo, normalmente se puede importar con el mapeo de columnas.

### Comparador
Elige dos setups. Verás solo los parámetros que cambian, con la diferencia en su unidad, y los valores que faltan en alguno de ellos. Puedes descargar la comparativa en PDF.

### Informes
PDFs listos para enviar o imprimir:
- ficha de setup
- informe de jornada (condiciones, tandas, tiempos y estadísticas)
- comparativa de setups
- inventario de neumáticos

En el móvil puedes compartirlos directamente (WhatsApp, email…).

### Asistente
Funciona sin conexión a servicios externos y solo usa tus datos. Puede:
- **Explicar un parámetro** («¿qué es el SAG?»).
- **Resumir diferencias** entre dos setups.
- **Detectar registros incompletos** (por ejemplo, setups sin SAG o tandas sin temperatura).
- **Interpretar el historial** de un circuito: qué setup usaste en tus mejores tiempos y cómo evolucionó.
- **Resumir una jornada.**

Si le pides que te diga qué reglaje poner, responderá con un aviso de seguridad. No recomienda ajustes ni inventa datos.

### Perfil
- Nombre, idioma y unidad de presión preferida.
- Cambio de contraseña.
- **Exportar datos:** todo en JSON o las vueltas en CSV.
- **Eliminar cuenta:** es inmediato e irreversible; pide tu contraseña y escribir `ELIMINAR`.

## 4. Sin conexión
La app instalada abre sin cobertura y muestra una página de aviso. Los datos se guardan en el servidor, así que para registrar cambios necesitas conexión. Consejo para el paddock: si no hay cobertura, anota en papel y pásalo al volver, o abre la app antes de perder la señal.

## 5. Privacidad
Tus datos solo los ves tú. Los administradores pueden gestionar cuentas (suspenderlas o eliminarlas) pero la interfaz no les muestra tus setups ni tus tiempos. No hay publicidad ni analítica de terceros.

## 6. Administradores
En **Administración** (visible solo con rol admin):

| Sección | Qué permite |
|---|---|
| Estado | Salud de la plataforma |
| Usuarios | Buscar, suspender, cambiar el rol y eliminar cuentas |
| Contenido | Editar las preguntas frecuentes, novedades y avisos |
| Mensajes | Leer el formulario de contacto |
| Configuración | Abrir o cerrar el registro, activar el modo mantenimiento y gestionar el anuncio global |
| Errores y Registros | Errores del servidor y auditoría |
