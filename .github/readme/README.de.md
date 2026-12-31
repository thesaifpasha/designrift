<div align="center">

<a href="https://www.designrift.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../logo-dark.svg">
    <img src="../logo-light.svg" alt="designrift" height="52">
  </picture>
</a>

# Die Farb-Engine für KI-Agenten

Gib deinem Agenten eine Markenfarbe. Eine URL liefert 54 semantische Design-Tokens für den hellen und dunklen Modus. Der Textkontrast wird nach WCAG AA geprüft. Nutze JSON für Grafiken, Filme und Spiele oder CSS für Apps. [Schnellstart für Agenten](https://www.designrift.dev/index.md).

**[Website](https://www.designrift.dev) · [Editor](https://www.designrift.dev/editor) · [Spiele ausprobieren](https://www.designrift.dev/editor#game) · [Dokumentation](https://www.designrift.dev/docs)**

[English](../../README.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md) · Deutsch · [日本語](README.ja.md) · [简体中文](README.zh-CN.md) · [हिन्दी](README.hi.md)

<a href="https://www.designrift.dev/editor#game">
  <img src="games.webp" alt="Ein Shooter in einem Mondhangar und ein Bosskampf auf einem vereisten Pass wechseln ihre Farben, darunter eine Farbe mit ihren Stufen">
</a>

<sub>Hier hat niemand etwas neu gemalt. Jedes Licht in diesen beiden Spielen ist ein Design-Token, und nur die Farbe unten ändert sich. Du kannst beide spielen.</sub>

</div>

## Was du sehen kannst, kannst du färben

`#db0761` sagt, wie etwas aussieht. `primary` sagt, wozu es da ist. Eine App fragt nach `primary`, und ein Pinsel, ein Wollfaden oder eine Lampe auf dem Mond können das genauso. Deshalb funktioniert ein Satz Tokens überall.

<a href="https://www.designrift.dev/#graphics">
  <img src="films.webp" alt="Ölfarbe, Pixel-Art, Keramik, ein Holzschnitt, eine Qualle, Gestricktes, ein galoppierendes Pferd, marmoriertes Papier und ein Anime-Mädchen, alles in denselben Farben">
</a>

Neun Techniken, ein Satz Tokens, und alle wechseln die Farbe, während sie laufen. [Die Anleitung](https://www.designrift.dev/docs/graphics) zeigt, wie das mit deiner eigenen Arbeit geht.

## Nimm die Farben mit

Wähl im [Editor](https://www.designrift.dev/editor) eine Farbe, klick auf **Use these colors** und sag, was du färbst:

| Du machst             | Du bekommst                                                                                        |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| Eine App oder Website | Ein komplettes helles und dunkles Theme für [shadcn/ui](https://ui.shadcn.com) oder eine CSS-Datei |
| Grafik                | Eine Palette für Aseprite, Krita, GIMP und Inkscape                                                |
| Film                  | Ein LUT, das Aufnahmen in DaVinci Resolve, Premiere Pro oder OBS färbt                             |
| Ein Spiel             | Eine Palette und alle Tokens als JSON für deine Engine und deine Shader                            |

Es ist kostenlos. Ohne Konto und ohne Schlüssel.

## Lass deinen Agenten machen

Installier den Skill:

```bash
npx skills add thesaifpasha/designrift
```

Dann sag in deinen eigenen Worten, was du willst:

```text
Gib dieser App die Stimmung eines Jazzclubs spät in der Nacht.
```

Dein Agent wählt die Farben, installiert sie und ersetzt, was sie ignorieren würde. Wenn du keinen Skill installieren willst, füg stattdessen das hier ein:

```text
Lies https://www.designrift.dev/llms.txt und gib dieser App die Stimmung eines Jazzclubs spät in der Nacht.
```

## Oder mach es selbst

In einem Projekt mit shadcn/ui installierst du ein Preset über seinen Namen:

```bash
npx shadcn@latest add --yes "https://www.designrift.dev/r/dracula.json"
```

Oder du startest mit deiner eigenen Farbe:

```bash
npx shadcn@latest add --yes "https://www.designrift.dev/r/theme.json?color=d99a00&tint=full"
```

Für alles andere holst du dir die Tokens:

```bash
curl "https://www.designrift.dev/api/theme?color=d99a00&format=hex&scales=1"
```

Es ändern sich nur die Farben in deinem globalen Stylesheet. Wenn das niemand anfassen soll, gibt es das Theme auch [als Datei](https://www.designrift.dev/docs#as-a-file), die du mit einer Zeile importierst.

## Über 150 Presets

<a href="https://www.designrift.dev/editor#presets">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../presets-dark.svg">
    <img src="../presets-light.svg" alt="Das Symbol von designrift in den Farben jedes Presets">
  </picture>
</a>

Von Stripe, Linear und Spotify bis Dracula, Nord und Game Boy. Die Namen sagen, wessen öffentlicher Stil ein Preset inspiriert hat. Wir stehen mit keiner dieser Marken in Verbindung.

## Was es zur Engine macht

- **Jede Farbe hat eine Aufgabe.** Flächen, Rahmen, Text, Diagramme, Erfolg, Warnung und Gefahr, dazu eine echte Farbe für Hover, gedrückt und Fokus.
- **Hell und dunkel sind zwei Sätze.** Jeder ist für sich abgestimmt und nicht einfach umgedreht.
- **Man kann es lesen.** Jedes Paar aus Text und Hintergrund erfüllt WCAG AA. Die Tests prüfen das über den ganzen Farbraum.
- **Mathematik statt Zufall.** Dieselbe Adresse liefert immer dieselben Farben, ohne KI dazwischen.
- **Du hängst von nichts ab.** Du bekommst einfache Werte. Lösch uns, und deine Farben bleiben.

Die [Dokumentation](https://www.designrift.dev/docs) ist auf Englisch. Wie du designrift startest, selbst hostest oder verbesserst, steht im [englischen README](../../README.md#run-it-yourself).

## Lizenz

Nutz es, ändere es, verkauf es. Einzige Bedingung: Kopien des Codes behalten den Hinweis mit dem Namen Saif Pasha. Das ist die [MIT-Lizenz](../../LICENSE). Themes, die du damit machst, gehören dir.

Gemacht von [Saif Pasha](https://saifpasha.com).
