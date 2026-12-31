<div align="center">

<a href="https://designrift.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../logo-dark.svg">
    <img src="../logo-light.svg" alt="designrift" height="52">
  </picture>
</a>

# Une couleur entre. Tout un monde sort.

designrift transforme une couleur en un jeu complet de design tokens : des couleurs avec un nom et un rôle. Les modes clair et sombre sont calculés séparément, et le contraste du texte est mesuré et corrigé jusqu’à ce qu’il soit lisible. Utilisez ce jeu dans une app, une affiche, un film ou un jeu vidéo.

**[Site](https://designrift.vercel.app) · [Éditeur](https://designrift.vercel.app/editor) · [Jouer aux jeux](https://designrift.vercel.app/editor#game) · [Documentation](https://designrift.vercel.app/docs)**

[English](../../README.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · Français · [Deutsch](README.de.md) · [日本語](README.ja.md) · [简体中文](README.zh-CN.md) · [हिन्दी](README.hi.md)

<a href="https://designrift.vercel.app/editor#game">
  <img src="games.webp" alt="Un jeu de tir dans un hangar lunaire et un combat sur un col gelé changent de couleurs ; en dessous, une couleur et ses nuances">
</a>

<sub>Personne n’a rien repeint. Chaque lumière de ces deux jeux est un design token, et seule la couleur du bas change. Vous pouvez jouer aux deux.</sub>

</div>

## Si ça se voit, ça se colore

`#db0761` dit à quoi une chose ressemble. `primary` dit à quoi elle sert. Une app demande `primary`, et un pinceau, un fil de laine ou une lampe sur la Lune peuvent le faire aussi. C’est pourquoi un même jeu de tokens fonctionne partout.

<a href="https://designrift.vercel.app/#graphics">
  <img src="films.webp" alt="Peinture à l’huile, pixel art, poterie, estampe, méduse, tricot, cheval au galop, papier marbré et une fille d’anime, le tout dans les mêmes couleurs">
</a>

Neuf techniques, un seul jeu de tokens, et toutes changent de couleur en plein mouvement. [Le guide](https://designrift.vercel.app/docs/graphics) montre comment faire avec votre propre travail.

## Emportez les couleurs

Choisissez une couleur dans l’[éditeur](https://designrift.vercel.app/editor), cliquez sur **Use these colors** et dites ce que vous colorez :

| Vous créez         | Vous recevez                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------- |
| Une app ou un site | Un thème clair et sombre complet pour [shadcn/ui](https://ui.shadcn.com), ou un fichier CSS |
| Des graphismes     | Une palette pour Aseprite, Krita, GIMP et Inkscape                                          |
| Un film            | Une LUT pour étalonner vos images dans DaVinci Resolve, Premiere Pro ou OBS                 |
| Un jeu vidéo       | Une palette, et tous les tokens en JSON pour votre moteur et vos shaders                    |

C’est gratuit. Sans compte et sans clé.

## Laissez faire votre agent

Installez la skill :

```bash
npx skills add thesaifpasha/designrift
```

Dites ensuite ce que vous voulez, avec vos mots :

```text
Donne à cette app l’ambiance d’un club de jazz à minuit.
```

Votre agent choisit les couleurs, les installe et remplace ce qui les ignorerait. Si vous préférez ne rien installer, collez ceci :

```text
Lis https://designrift.vercel.app/llms.txt et donne à cette app l’ambiance d’un club de jazz à minuit.
```

## Ou faites-le vous-même

Dans un projet qui utilise shadcn/ui, installez un preset par son nom :

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/dracula.json"
```

Ou partez de votre propre couleur :

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/theme.json?color=d99a00&tint=full"
```

Pour tout le reste, récupérez les tokens :

```bash
curl "https://designrift.vercel.app/api/theme?color=d99a00&format=hex&scales=1"
```

Seules les couleurs de votre feuille de style globale changent. Si vous préférez ne pas y toucher, le thème existe aussi [en fichier](https://designrift.vercel.app/docs#as-a-file), à importer en une ligne.

## Plus de 150 presets

<a href="https://designrift.vercel.app/editor#presets">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../presets-dark.svg">
    <img src="../presets-light.svg" alt="Le symbole de designrift peint dans les couleurs de chaque preset">
  </picture>
</a>

De Stripe, Linear et Spotify à Dracula, Nord et Game Boy. Les noms indiquent quel style public a inspiré chaque preset. Nous ne sommes liés à aucune de ces marques.

## Ce qui en fait un moteur

- **Chaque couleur a un rôle.** Surfaces, bordures, texte, graphiques, succès, avertissement et danger, et une vraie couleur pour le survol, l’appui et le focus.
- **Clair et sombre sont deux jeux.** Chacun est réglé séparément, pas inversé.
- **Tout reste lisible.** Chaque paire de texte et de fond respecte les WCAG AA. Les tests le vérifient sur toute la gamme de couleurs.
- **Des maths, pas du hasard.** La même adresse donne toujours les mêmes couleurs, sans IA entre les deux.
- **Aucune dépendance.** Vous recevez de simples valeurs. Supprimez-nous, vos couleurs restent.

La [documentation](https://designrift.vercel.app/docs) est en anglais. Pour lancer, héberger ou améliorer designrift, voir le [README en anglais](../../README.md#run-it-yourself).

## Licence

Utilisez-le, modifiez-le, vendez-le. Seule condition : les copies du code gardent la mention avec le nom de Saif Pasha. C’est la [licence MIT](../../LICENSE). Les thèmes que vous créez sont à vous.

Créé par [Saif Pasha](https://saifpasha.com).
