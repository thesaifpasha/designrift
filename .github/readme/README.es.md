<div align="center">

<a href="https://designrift.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../logo-dark.svg">
    <img src="../logo-light.svg" alt="designrift" height="52">
  </picture>
</a>

# Entra un color. Sale un mundo entero.

designrift convierte un color en un conjunto completo de design tokens: colores con un nombre y una función. El modo claro y el oscuro se calculan por separado, y el contraste del texto se mide y se corrige hasta que se lee bien. Usa el conjunto en una app, un cartel, una película o un videojuego.

**[Sitio web](https://designrift.vercel.app) · [Editor](https://designrift.vercel.app/editor) · [Prueba los juegos](https://designrift.vercel.app/editor#game) · [Documentación](https://designrift.vercel.app/docs)**

[English](../../README.md) · Español · [Português](README.pt-BR.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [简体中文](README.zh-CN.md) · [हिन्दी](README.hi.md)

<a href="https://designrift.vercel.app/editor#game">
  <img src="games.webp" alt="Un juego de disparos en un hangar lunar y un combate en un paso helado cambian de color; debajo, un color con sus pasos">
</a>

<sub>Nadie ha repintado nada. Cada luz de estos dos juegos es un design token, y solo cambia el color de abajo. Puedes jugar a los dos.</sub>

</div>

## Si lo puedes ver, lo puedes colorear

`#db0761` dice cómo se ve algo. `primary` dice para qué sirve. Una app pide `primary`, y también pueden hacerlo un pincel, un hilo de lana o una lámpara en la Luna. Por eso el mismo juego de tokens funciona en todas partes.

<a href="https://designrift.vercel.app/#graphics">
  <img src="films.webp" alt="Óleo, pixel art, cerámica, una xilografía, una medusa, punto, un caballo al galope, papel marmolado y una chica anime, todo en los mismos colores">
</a>

Nueve técnicas, un solo juego de tokens, y todas cambian de color mientras se mueven. [La guía](https://designrift.vercel.app/docs/graphics) explica cómo hacerlo con tu propio trabajo.

## Llévate los colores

Elige un color en el [editor](https://designrift.vercel.app/editor), pulsa **Use these colors** y di qué vas a colorear:

| Haces             | Recibes                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------- |
| Una app o una web | Un tema claro y oscuro completo para [shadcn/ui](https://ui.shadcn.com), o un archivo CSS |
| Gráficos          | Una paleta para Aseprite, Krita, GIMP e Inkscape                                          |
| Cine y vídeo      | Un LUT que etalona el metraje en DaVinci Resolve, Premiere Pro u OBS                      |
| Un videojuego     | Una paleta y todos los tokens en JSON para tu motor y tus shaders                         |

Es gratis. Sin cuenta y sin clave.

## Deja que lo haga tu agente

Instala la skill:

```bash
npx skills add thesaifpasha/designrift
```

Después di lo que quieres, con tus palabras:

```text
Haz que esta app se sienta como un club de jazz a medianoche.
```

Tu agente elige los colores, los instala y sustituye lo que los ignoraría. Si prefieres no instalar una skill, pega esto:

```text
Lee https://designrift.vercel.app/llms.txt y haz que esta app se sienta como un club de jazz a medianoche.
```

## O hazlo tú

En un proyecto con shadcn/ui, instala un preset por su nombre:

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/dracula.json"
```

O parte de tu propio color:

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/theme.json?color=d99a00&tint=full"
```

Para todo lo demás, descarga los tokens:

```bash
curl "https://designrift.vercel.app/api/theme?color=d99a00&format=hex&scales=1"
```

Solo cambian los colores de tu hoja de estilos global. Si prefieres no tocarla, el tema también viene [como archivo](https://designrift.vercel.app/docs#as-a-file) que importas con una línea.

## Más de 150 presets

<a href="https://designrift.vercel.app/editor#presets">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../presets-dark.svg">
    <img src="../presets-light.svg" alt="El símbolo de designrift pintado con los colores de cada preset">
  </picture>
</a>

De Stripe, Linear y Spotify a Dracula, Nord y Game Boy. Los nombres indican qué estilo público inspiró cada preset. No tenemos relación con ninguna de esas marcas.

## Qué lo convierte en un motor

- **Cada color tiene una función.** Superficies, bordes, texto, gráficas, éxito, aviso y peligro, y un color propio para hover, pulsado y foco.
- **Claro y oscuro son dos juegos.** Cada uno se afina por separado, en lugar de invertirse.
- **Se puede leer.** Cada pareja de texto y fondo cumple WCAG AA. Las pruebas lo comprueban en toda la gama de colores.
- **Son matemáticas, no azar.** La misma dirección da siempre los mismos colores, sin IA de por medio.
- **No dependes de nada.** Recibes valores normales. Bórranos y tus colores se quedan.

La [documentación](https://designrift.vercel.app/docs) está en inglés. Cómo ejecutar, alojar o mejorar designrift está en el [README en inglés](../../README.md#run-it-yourself).

## Licencia

Úsalo, cámbialo, véndelo. La única condición es que las copias del código conserven el aviso con el nombre de Saif Pasha: es la [licencia MIT](../../LICENSE). Los temas que hagas son tuyos.

Hecho por [Saif Pasha](https://saifpasha.com).
