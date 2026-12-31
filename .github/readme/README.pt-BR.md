<div align="center">

<a href="https://designrift.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../logo-dark.svg">
    <img src="../logo-light.svg" alt="designrift" height="52">
  </picture>
</a>

# Entra uma cor. Sai um mundo inteiro.

O designrift transforma uma cor em um conjunto completo de design tokens: cores com um nome e uma função. Os modos claro e escuro são calculados separadamente, e o contraste do texto é medido e ajustado até ficar legível. Use o conjunto em um app, um cartaz, um filme ou um jogo.

**[Site](https://designrift.vercel.app) · [Editor](https://designrift.vercel.app/editor) · [Jogue os jogos](https://designrift.vercel.app/editor#game) · [Documentação](https://designrift.vercel.app/docs)**

[English](../../README.md) · [Español](README.es.md) · Português · [Français](README.fr.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [简体中文](README.zh-CN.md) · [हिन्दी](README.hi.md)

<a href="https://designrift.vercel.app/editor#game">
  <img src="games.webp" alt="Um jogo de tiro em um hangar lunar e uma luta em uma passagem congelada mudam de cor; embaixo, uma cor com seus passos">
</a>

<sub>Ninguém repintou nada. Cada luz destes dois jogos é um design token, e só a cor de baixo muda. Você pode jogar os dois.</sub>

</div>

## Se dá para ver, dá para colorir

`#db0761` diz como algo aparece. `primary` diz para que serve. Um app pede `primary`, e um pincel, um fio de lã ou uma lâmpada na Lua também podem pedir. É por isso que o mesmo conjunto de tokens funciona em todo lugar.

<a href="https://designrift.vercel.app/#graphics">
  <img src="films.webp" alt="Pintura a óleo, pixel art, cerâmica, xilogravura, uma água-viva, tricô, um cavalo a galope, papel marmorizado e uma garota de anime, tudo nas mesmas cores">
</a>

Nove técnicas, um único conjunto de tokens, e todas mudam de cor enquanto se movem. [O guia](https://designrift.vercel.app/docs/graphics) mostra como fazer isso com o seu trabalho.

## Leve as cores com você

Escolha uma cor no [editor](https://designrift.vercel.app/editor), clique em **Use these colors** e diga o que você vai colorir:

| Você faz       | Você recebe                                                                                |
| -------------- | ------------------------------------------------------------------------------------------ |
| Um app ou site | Um tema claro e escuro completo para [shadcn/ui](https://ui.shadcn.com), ou um arquivo CSS |
| Gráficos       | Uma paleta para Aseprite, Krita, GIMP e Inkscape                                           |
| Filme e vídeo  | Um LUT que faz a correção de cor no DaVinci Resolve, Premiere Pro ou OBS                   |
| Um jogo        | Uma paleta e todos os tokens em JSON para sua engine e seus shaders                        |

É grátis. Sem conta e sem chave.

## Deixe seu agente fazer

Instale a skill:

```bash
npx skills add thesaifpasha/designrift
```

Depois diga o que você quer, com suas palavras:

```text
Deixe este app com clima de clube de jazz de madrugada.
```

Seu agente escolhe as cores, instala e troca o que as ignoraria. Se preferir não instalar uma skill, cole isto:

```text
Leia https://designrift.vercel.app/llms.txt e deixe este app com clima de clube de jazz de madrugada.
```

## Ou faça você mesmo

Em um projeto com shadcn/ui, instale um preset pelo nome:

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/dracula.json"
```

Ou comece com a sua própria cor:

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/theme.json?color=d99a00&tint=full"
```

Para todo o resto, baixe os tokens:

```bash
curl "https://designrift.vercel.app/api/theme?color=d99a00&format=hex&scales=1"
```

Só mudam as cores da sua folha de estilos global. Se preferir não mexer nela, o tema também vem [como arquivo](https://designrift.vercel.app/docs#as-a-file), que você importa com uma linha.

## Mais de 150 presets

<a href="https://designrift.vercel.app/editor#presets">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../presets-dark.svg">
    <img src="../presets-light.svg" alt="O símbolo do designrift pintado nas cores de cada preset">
  </picture>
</a>

De Stripe, Linear e Spotify a Dracula, Nord e Game Boy. Os nomes dizem qual estilo público inspirou o preset. Não temos vínculo com nenhuma dessas marcas.

## O que faz dele um motor

- **Cada cor tem uma função.** Superfícies, bordas, texto, gráficos, sucesso, aviso e perigo, e uma cor própria para hover, pressionado e foco.
- **Claro e escuro são dois conjuntos.** Cada um é ajustado por conta própria, em vez de invertido.
- **Dá para ler.** Cada par de texto e fundo atende à WCAG AA. Os testes verificam isso em toda a gama de cores.
- **É matemática, não sorte.** O mesmo endereço sempre dá as mesmas cores, sem IA no meio.
- **Você não depende de nada.** Você recebe valores simples. Apague a gente e suas cores ficam.

A [documentação](https://designrift.vercel.app/docs) está em inglês. Como rodar, hospedar ou melhorar o designrift está no [README em inglês](../../README.md#run-it-yourself).

## Licença

Use, mude, venda. A única condição é que cópias do código mantenham o aviso com o nome de Saif Pasha: é a [licença MIT](../../LICENSE). Os temas que você criar são seus.

Feito por [Saif Pasha](https://saifpasha.com).
