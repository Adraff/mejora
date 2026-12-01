# mejora — prompts claros, sin gastar tokens de más

Plugin para **Claude Code** con dos piezas que se complementan:

| Pieza | Qué es | Cuándo actúa |
|---|---|---|
| **El mod** (`hooks/`) | Código que se engancha a Claude Code | **Antes** de enviar: tu texto no llega a Claude |
| **La skill** (`skills/mejora/`) | Instrucciones que Claude lee | **Después** de enviar: el mensaje ya está en la conversación |

La idea: dictas o escribes de corrido, el plugin lo ordena y lo acorta, y tú revisas la versión limpia antes de gastar tokens en ella.

## Qué hace el mod

1. **`mejora: <texto>`** o **`-mejora <texto>`** (en inglés `better:` / `-better`), **sin barra**. El mod intercepta el mensaje antes de que entre a la conversación. Haiku, un modelo rápido y barato, lo reescribe y el resultado aparece en la caja del prompt para que lo revises y envíes. El original nunca llega a Claude, así que no gasta tokens ni queda en el historial.
2. **Botón ✨ Mejorar siempre a mano.** En cuanto hay texto en la caja (escrito, dictado o pegado) aparece **✨ Mejorar** encima; si la caja está vacía, se oculta. Pulsa el botón antes de enviar y el texto se reescribe en la misma caja.
3. **Marca visual y deshacer.** El texto mejorado se ve en naranja de Claude con un "✨ mejorado" delante (no se envía). Sobre la caja aparece **↶ Deshacer** (y luego **↷ Rehacer**). `mejora: deshacer` sigue funcionando.

> **Por qué sin barra:** si escribes `/mejora texto`, Claude Code guarda tu línea completa en la conversación antes de que el mod haga nada, así que el original se paga igual. Los comandos `/mejora` y `/better` existen solo como respaldo.

## Qué hace la skill

Es para cuando el mensaje largo ya llegó. Claude la usa si escribes "mejora", "ordena mi mensaje" o si tu mensaje es largo, repetitivo o parece dictado por voz. Devuelve el pedido en versión corta y fiel (conservando negaciones, rutas, números y código) y deja que confirmes que entendió bien antes de gastar tokens en el trabajo. Sus reglas: nunca más largo que el original, no inventar motivos, y preguntar solo lo que bloquea el trabajo.

## Cómo sacarle el máximo provecho

- **Escribe `mejora:` al empezar**, no `/mejora`. Es la única forma en que el original no se envía.
- **Dicta sin filtro.** Activa el dictado de Claude Code y habla con normalidad; el mod limpia muletillas y correcciones. El mod no puede activar la voz por sí solo.
- **Revisa la caja antes de Enter.** Tienes el texto limpio ahí mismo y puedes ajustarlo.
- **Usa el botón.** Escribe o dicta y, antes de enviar, pulsa **✨ Mejorar**.
- **Úsalo en pedidos largos o complejos.** En frases cortas y claras no gana nada: el mod las devuelve casi iguales.
- **Si el mensaje ya se envió**, escribe "mejora" a Claude y se activa la skill.

## La interfaz: cómo está hecha, cómo verla y sus límites

La barra con los botones es un `ui.render` sobre el componente `AbovePrompt`, la fila que hay encima de la caja del prompt (una por plugin). Los botones son `Button` con `onPress`. El estado (el texto pendiente) vive en `$.state`, no en variables sueltas, para sobrevivir a recargas.

**Cómo previsualizarla.** No hay un lienzo aparte: la interfaz se ve en la propia sesión, y se prueba sin abrirla con `claude plugin test`. El test del repo la dibuja en `terminal`, `desktop`, `vscode` y `mobile` y comprueba el texto y los dos botones (`hooks/register.test.ts`). Para verla en vivo: `claude --plugin-dir <esta carpeta>`.

**Alcances.**
- Un plugin tiene una sola fila sobre la caja; puede tener botones, texto y barras de progreso.
- Los mismos elementos funcionan en las cuatro superficies (terminal, desktop, VS Code, móvil). En móvil y VS Code faltan elementos como `Client`, y `Input` y `Select` pueden no dibujarse; por eso la barra usa solo `Text` y `Button`.
- Si el árbol de la interfaz no es válido, Claude Code lo omite sin romper nada.

**Límites.**
- No es una ventana emergente (pop-up): la API no la ofrece, solo la barra.
- El mod no puede activar el dictado por voz.
- Un mod no envía por sí solo el texto mejorado: lo deja en la caja para que tú presiones Enter.
- Los mods están en acceso anticipado (Claude Code 2.1.330 o posterior).

---

## Instalación rápida

Pega esto en el chat de Claude Code:

> Instala el mod de este repositorio: https://github.com/Adraff/mejora

Claude sigue las instrucciones de la sección de abajo.

**Instalación manual recomendada** (desde una terminal, con alcance *user* para que funcione en todos tus proyectos):

```bash
claude plugin install mejora --marketplace Adraff/mejora
```

Responde `y` a "Add marketplace?" y elige el alcance **user**. Abre una sesión nueva de Claude Code. Para actualizar más adelante: `claude plugin update mejora@mejora`. Si usas la app de escritorio, instalarlo desde una terminal en alcance *user* basta: la sesión local de la app también lo carga. Requiere Claude Code 2.1.330 o posterior.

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
Pídele al usuario que escriba `mejora: hola, quiero que eh me expliques qué hace este proyecto` (sin barra) y presione Enter. Si en la caja del prompt aparece el texto reescrito, está instalado. Si no pasa nada, debe abrir una sesión nueva y probar otra vez. Si sigue sin aparecer, vuelve al siguiente camino.

Al terminar, avísale que ya puede usar `mejora: <texto>` (sin barra) y que `mejora: deshacer` recupera el texto original.

---

## Uso

| Escribes | Qué pasa |
|---|---|
| `mejora: <texto>` / `better: <texto>` | Reescribe y deja el resultado en la caja (el original no se envía) |
| `mejora: deshacer` / `better: undo` | Vuelve a poner el texto original |
| Cualquier texto en la caja | Aparece el botón **✨ Mejorar** |
| `-mejora <texto>` / `-better <texto>` | Igual que `mejora:` |
| `/mejora <texto>` | Respaldo; el original sí queda en la conversación |

**Qué conserva siempre:** requisitos, restricciones, negaciones ("no", "nunca", "sin"), nombres, rutas, números, links y código, tal como los escribiste.

**Costo:** cada reescritura es una llamada corta a Haiku que cuenta en tu plan. El ahorro llega porque el original no entra en la conversación.

## Versiones

Cada versión se publica como un [release](https://github.com/Adraff/mejora/releases) con la lista de cambios. El historial completo está en [CHANGELOG.md](CHANGELOG.md).

## Licencia

[MIT](LICENSE)
