# /mejora — prompts claros a partir de dictados desordenados

Mod para **Claude Code** que convierte un pedido dictado o escrito de corrido (con vueltas, repeticiones y correcciones) en un prompt claro, concreto y corto, **antes** de que llegue a Claude.

```
/mejora bueno quiero que hagas eh una función que lea el csv, no, mejor que lea un excel, y que me devuelva los totales por mes pero sin contar los cancelados...
```

1. Haiku, un modelo rápido y barato, reescribe el texto.
2. La versión mejorada aparece **en la caja del prompt**. Tu texto original no se envía.
3. La revisas, la ajustas si quieres y presionas Enter.

Debajo ves cuántas palabras tenía y cuántas quedaron (por ejemplo, 180 → 60) y, si falta algo importante, hasta 2 sugerencias de qué aclarar. Con `/mejora deshacer` recuperas tu texto original.

---

## Instalación rápida

Pega esto en el chat de Claude Code:

> Instala el mod de este repositorio: https://github.com/Adraff/mejora

Claude sigue las instrucciones de la sección de abajo.

---

## Instrucciones de instalación (para Claude)

> Claude: sigue estos pasos al pie de la letra cuando el usuario te pida instalar este mod.

**Requisitos:** Claude Code 2.1.330 o posterior, con soporte de mods (plugins con módulo de hooks, función en acceso anticipado). No hacen falta dependencias, claves de API ni configuración: la reescritura usa la sesión y el plan del propio usuario, con el modelo `haiku`.

1. **Instálalo desde una terminal**, si el comando `claude` está disponible en el shell (compruébalo con `claude --version`):
   ```bash
   claude plugin install mejora --marketplace Adraff/mejora
   ```
   Si pregunta si quieres agregar el marketplace (`github:Adraff/mejora`), responde que sí. Como alcance, elige **user**, para que funcione en todos los proyectos.

2. **Si `claude` no está en el shell** (por ejemplo, en la app de escritorio), no lo instales por otros medios. Dale al usuario estos pasos para hacerlo él:
   - **App de escritorio:** haz clic en **+** junto a la caja del prompt → **Plugins** → **Add marketplace** → escribe `Adraff/mejora` → **Add plugin** → `mejora`.
   - **Terminal de Claude Code:** escribe `/plugin install mejora --marketplace Adraff/mejora`, responde `y` y elige el alcance **user**.

3. **Verifica:** el mod queda activo sin reiniciar. Para probarlo, el usuario escribe `/mejora hola, quiero que eh me expliques qué hace este proyecto` y debería ver el texto reescrito en la caja del prompt. Si `/mejora` no aparece, debe abrir una sesión nueva.

4. **Avisa al usuario** que ya puede usar `/mejora <texto>`, y que `/mejora deshacer` recupera el texto original.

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

**Costo:** cada uso es una llamada corta a Haiku que cuenta en el consumo normal de tu plan. Tu texto original no entra en la conversación con Claude.

---

## Versiones

Cada versión se publica como un [release](https://github.com/Adraff/mejora/releases) con la lista de cambios. El historial completo está en [CHANGELOG.md](CHANGELOG.md).

## Licencia

[MIT](LICENSE)
