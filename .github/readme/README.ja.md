<div align="center">

<a href="https://www.designrift.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../logo-dark.svg">
    <img src="../logo-light.svg" alt="designrift" height="52">
  </picture>
</a>

# AI エージェントのためのカラーエンジン

エージェントにブランドカラーを 1 色渡すと、1 つの URL からライトとダーク両方の 54 個のセマンティックなデザイントークンを取得できます。文字のコントラストは WCAG AA に照らして確認済みです。グラフィック、映像、ゲームには JSON、アプリには CSS を使えます。[エージェント向けクイックスタート](https://www.designrift.dev/index.md)

**[サイト](https://www.designrift.dev) · [エディター](https://www.designrift.dev/editor) · [ゲームで遊ぶ](https://www.designrift.dev/editor#game) · [ドキュメント](https://www.designrift.dev/docs)**

[English](../../README.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · 日本語 · [简体中文](README.zh-CN.md) · [हिन्दी](README.hi.md)

<a href="https://www.designrift.dev/editor#game">
  <img src="games.webp" alt="月面格納庫のシューティングと凍った峠のボス戦が色を変えていく。下には1つの色とその段階">
</a>

<sub>描き直しは一切していません。2つのゲームの光はすべてデザイントークンで、変わっているのは下の色だけです。どちらも実際に遊べます。</sub>

</div>

## 見えるものなら、何でも塗れる

`#db0761` は見た目を表し、`primary` は役割を表します。アプリが `primary` を求めるように、絵筆も、毛糸も、月面のランプも `primary` を求められます。だから1組のトークンがどこでも通用します。

<a href="https://www.designrift.dev/#graphics">
  <img src="films.webp" alt="油絵、ピクセルアート、陶器、木版画、クラゲ、編み物、疾走する馬、マーブル紙、アニメの女の子。すべて同じ配色">
</a>

9つの技法に、トークンは1組だけ。動いている途中でも、すべての色が変わります。自分の作品で試す方法は[ガイド](https://www.designrift.dev/docs/graphics)をご覧ください。

## 色を持ち帰る

[エディター](https://www.designrift.dev/editor)で色を選び、**Use these colors** を押して、何に使うかを選びます。

| つくるもの     | 手に入るもの                                                                           |
| -------------- | -------------------------------------------------------------------------------------- |
| アプリやサイト | [shadcn/ui](https://ui.shadcn.com) 用のライトとダークのテーマ一式、または CSS ファイル |
| グラフィック   | Aseprite、Krita、GIMP、Inkscape で開けるパレット                                       |
| 映像           | DaVinci Resolve、Premiere Pro、OBS でカラーグレーディングに使える LUT                  |
| ゲーム         | パレットと、エンジンやシェーダーで読める全トークンの JSON                              |

無料です。アカウントもキーも不要です。

## エージェントに任せる

スキルをインストールします。

```bash
npx skills add thesaifpasha/designrift
```

あとは、自分の言葉で伝えるだけです。

```text
このアプリを深夜のジャズクラブのような雰囲気にして。
```

エージェントが色を選んでインストールし、新しい色に従わない部分も置き換えます。スキルを入れたくない場合は、代わりにこれを貼り付けてください。

```text
https://www.designrift.dev/llms.txt を読んで、このアプリを深夜のジャズクラブのような雰囲気にして。
```

## 自分でやる

shadcn/ui を使うプロジェクトなら、プリセットを名前でインストールできます。

```bash
npx shadcn@latest add --yes "https://www.designrift.dev/r/dracula.json"
```

自分の色から始めることもできます。

```bash
npx shadcn@latest add --yes "https://www.designrift.dev/r/theme.json?color=d99a00&tint=full"
```

それ以外の用途には、トークンを取得します。

```bash
curl "https://www.designrift.dev/api/theme?color=d99a00&format=hex&scales=1"
```

変わるのは、グローバルスタイルシートの色だけです。編集されたくない場合は、1行で読み込める[ファイル版](https://www.designrift.dev/docs#as-a-file)もあります。

## 150以上のプリセット

<a href="https://www.designrift.dev/editor#presets">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../presets-dark.svg">
    <img src="../presets-light.svg" alt="各プリセットの色で塗られた designrift のシンボル">
  </picture>
</a>

Stripe、Linear、Spotify から Dracula、Nord、Game Boy まで。名前は、参考にした公開デザインを示すものです。いずれのブランドとも提携関係はありません。

## エンジンと呼ぶ理由

- **すべての色に役割がある。** 面、枠線、文字、グラフ、成功、警告、危険。ホバー、押下、フォーカスにも専用の色があります。
- **ライトとダークは別々の一式。** 反転ではなく、それぞれを個別に調整しています。
- **きちんと読める。** 文字と背景の組み合わせはすべて WCAG AA を満たします。テストは色域全体で確認しています。
- **偶然ではなく計算。** 同じアドレスからは、いつも同じ色が返ります。間に AI は入りません。
- **何にも依存しない。** 受け取るのはただの値です。designrift を消しても、色は残ります。

[ドキュメント](https://www.designrift.dev/docs)は英語です。ローカルでの起動、セルフホスト、開発への参加については[英語版 README](../../README.md#run-it-yourself) をご覧ください。

## ライセンス

使うのも、変えるのも、売るのも自由です。条件は1つだけ。コードのコピーには Saif Pasha の名前が入った著作権表示を残してください。詳しくは [MIT ライセンス](../../LICENSE)をご覧ください。つくったテーマはあなたのものです。

制作: [Saif Pasha](https://saifpasha.com)
