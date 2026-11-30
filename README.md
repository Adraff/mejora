# /mejora — prompts claros a partir de dictados desordenados

Mod para **Claude Code** que convierte un pedido dictado o escrito de corrido (con vueltas, repeticiones y correcciones) en un prompt claro, concreto y corto, **antes** de que llegue a Claude.

```
mejora: bueno quiero que hagas eh una función que lea el csv, no, mejor que lea un excel, y que me devuelva los totales por mes pero sin contar los cancelados...
```

1. Haiku, un modelo rápido y barato, reescribe el texto.
2. La versión mejorada aparece **en la caja del prompt**. Tu texto original no se envía, siempre que lo escribas como `mejora: <texto>` o `better: <texto>` (sin barra). Con `/mejora` la línea completa queda en la conversación.
3. La revisas, la ajustas si quieres y presionas Enter.

Debajo ves cuántas palabras tenía y cuántas quedaron (por ejemplo, 180 → 60) y, si falta algo importante, hasta 2 sugerencias de qué aclarar. Con `/mejora deshacer` recuperas tu texto original.

---

## Instalación rápida

Pega esto en el chat de Claude Code:

> Instala el mod de este repositorio: https://github.com/Adraff/mejora

Claude sigue las instrucciones de la sección de abajo.

---

## Instrucciones de instalación (para Claude)

> Claude: sigue estos pasos al pie de la letra cuando el usuario te pida instalar este mod. La persona que lo instala puede no saber nada técnico: háblale simple y no le pidas que haga nada que puedas hacer tú.

**Requisitos:** Claude Code 2.1.330 o posterior (CLI, app de escritorio o extensión de IDE), con soporte de mods (función en acceso anticipado). No hacen falta dependencias, claves de API, Git, Node ni configuración: la reescritura usa la sesión y el plan del propio usuario, con el modelo `haiku`.

### Reglas durante toda la instalación
- **Nunca actúes a ciegas.** Primero revisa qué tienes disponible (pasos A y B, que solo leen). Antes de cambiar algo, di en una frase qué vas a hacer y pregunta: **"¿Quieres que lo haga por ti?"**. Actúa solo con un sí explícito.
- **Pide confirmación aparte** antes de instalar cualquier programa o cambiar configuraciones del sistema operativo. Este mod no necesita ninguna de las dos cosas; si un camino las exige, prefiere el siguiente camino.
- **Si un paso pide permisos de administrador o una contraseña, detente** y pídele al usuario que lo haga él. Nunca escribas contraseñas.
- **No modifiques nada fuera de lo necesario.** Antes de editar un archivo de configuración, guarda una copia de respaldo y agrega solo lo indicado, sin borrar lo que ya tenga.
- **Informa cada paso y su resultado** en una línea ("Agregué el marketplace: listo").
- **Terminas cuando** el usuario confirma que `/mejora` funciona, o cuando le explicas en lenguaje simple qué falló y qué falta.

### A. Revisa el entorno (solo lectura, sin preguntar)
1. ¿Funciona `claude --version` en tu shell? Si funciona, usa el **camino 1**.
2. ¿Puedes leer y escribir archivos en la carpeta personal del usuario (`~/.claude/`, o `%USERPROFILE%\.claude\` en Windows)? Si puedes, usa el **camino 2**.
3. ¿Tienes herramientas para controlar la computadora (*computer use*, por ejemplo herramientas `mcp__computer-use__*`)? Si las tienes, usa el **camino 3**.
4. Si no tienes nada de lo anterior (por ejemplo, estás en el chat web de claude.ai), usa el **camino 4**.

Prueba los caminos en ese orden. Si uno falla, pasa al siguiente y explícale al usuario por qué en una frase.

### Camino 1 — Con el comando `claude`
Pregunta si quieres hacerlo por él y, con su sí, ejecuta:
```bash
claude plugin install mejora --marketplace Adraff/mejora
```
Si pregunta si quieres agregar el marketplace (`github:Adraff/mejora`), responde que sí. Como alcance, elige **user**, para que funcione en todos los proyectos. Después ve a **Verificar**.

### Camino 2 — Editando la configuración de Claude Code (no necesita terminal)
1. Pregunta: *"¿Quieres que lo haga por ti? Voy a agregar el mod a la configuración de Claude Code (archivo `~/.claude/settings.json`), con una copia de respaldo."*
2. Con su sí, guarda una copia en `~/.claude/settings.json.bak-mejora`. Si el archivo no existe, créalo con `{}`.
3. Agrega estas dos entradas al JSON **conservando todo lo demás**. Si `extraKnownMarketplaces` o `enabledPlugins` ya existen, agrégale la clave nueva a cada uno:
   ```json
   {
     "extraKnownMarketplaces": {
       "mejora": { "source": { "source": "github", "repo": "Adraff/mejora" } }
     },
     "enabledPlugins": { "mejora@mejora": true }
   }
   ```
4. Comprueba que el archivo sigue siendo un JSON válido. Si no lo es, restaura la copia de respaldo y pasa al camino 3.
5. Pídele al usuario que abra una **sesión nueva** de Claude Code: al arrancar, Claude Code descarga e instala el mod. Después ve a **Verificar**.

### Camino 3 — Controlando la computadora (solo con permiso)
1. Pregunta: *"No puedo instalarlo directamente desde aquí. ¿Quieres que lo haga por ti controlando tu computadora? Voy a abrir la app de Claude y hacer los clics para instalar el mod, contándote cada paso."*
2. Con su sí, pide acceso solo a la app de Claude (si tus herramientas lo requieren, por ejemplo `request_access`) y haz los pasos de la **guía manual** de abajo uno por uno. Antes de cada clic, toma una captura para confirmar que estás donde corresponde.
3. Si aparece algo inesperado (un permiso del sistema, una contraseña o una pantalla que no coincide con la guía), detente y pregúntale al usuario.
4. Después ve a **Verificar**.

### Camino 4 — Guía manual para el usuario
Explícale que tú no puedes instalarlo desde aquí y dale estos pasos, de a uno:
- **App de escritorio de Claude:** haz clic en **+** junto a la caja del prompt → **Plugins** → **Add marketplace** → escribe `Adraff/mejora` → **Add plugin** → elige `mejora`.
- **Claude Code en una terminal:** escribe `/plugin install mejora --marketplace Adraff/mejora`, responde `y` y elige el alcance **user**.

### Verificar
Pídele al usuario que escriba `/mejora hola, quiero que eh me expliques qué hace este proyecto` y presione Enter. Si en la caja del prompt aparece el texto reescrito, está instalado. Si `/mejora` no aparece, debe abrir una sesión nueva y probar otra vez. Si sigue sin aparecer, vuelve al siguiente camino.

Al terminar, avísale que ya puede usar `/mejora <texto>` y que `/mejora deshacer` recupera el texto original.

---

## Uso

| Comando | Qué hace |
|---|---|
| `/mejora <texto>` | Reescribe el texto y lo deja en la caja del prompt para revisarlo y enviarlo |
| `/mejora deshacer` | Vuelve a poner en la caja el último texto original |

**Qué conserva siempre:** requisitos, restricciones, negaciones ("no", "nunca", "sin"), nombres, rutas, números, links y código, tal como los escribiste.

**Qué elimina:** muletillas, repeticiones e idas y vueltas. Si te corriges a mitad del dictado, queda tu versión final.

**Formato:** los pedidos simples quedan en 1 a 3 frases. Los complejos se ordenan en *Tarea / Por qué / Límites / Terminado cuando*.

**Tip con voz:** escribe `/mejora `, activa el dictado de Claude Code y habla con normalidad. El mod no puede activar la voz por sí solo.

**Aviso de mensaje largo:** si escribes más de 120 palabras y presionas Enter, el mensaje no se envía: aparece una barra sobre la caja con un botón para mejorarlo. Enter otra vez lo envía igual. Así el texto largo nunca entra al historial.

**Costo:** cada uso es una llamada corta a Haiku que cuenta en el consumo normal de tu plan. Tu texto original no entra en la conversación con Claude.

---

## Versiones

Cada versión se publica como un [release](https://github.com/Adraff/mejora/releases) con la lista de cambios. El historial completo está en [CHANGELOG.md](CHANGELOG.md).

## Licencia

[MIT](LICENSE)
