<div align="center">

<a href="https://designrift.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../logo-dark.svg">
    <img src="../logo-light.svg" alt="designrift" height="52">
  </picture>
</a>

# 为你创作的一切而生的色彩引擎

designrift 把一种品牌色扩展成 108 个设计令牌（design tokens），浅色 54 个，深色 54 个。结果是确定性的，文字配色都按 WCAG AA 检查过。适用于 CSS、shadcn/ui、智能体、SVG、着色器和游戏。

**[网站](https://designrift.vercel.app) · [编辑器](https://designrift.vercel.app/editor) · [试玩游戏](https://designrift.vercel.app/editor#game) · [文档](https://designrift.vercel.app/docs)**

[English](../../README.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · 简体中文 · [हिन्दी](README.hi.md)

<a href="https://designrift.vercel.app/editor#game">
  <img src="games.webp" alt="月球机库里的射击游戏和冰封山口的首领战不断变换颜色，下方是一种颜色和它的色阶">
</a>

<sub>没有任何东西被重新绘制。这两款游戏里的每一束光都是设计令牌，变化的只有下方那一种颜色。两款都可以玩。</sub>

</div>

## 看得见的，都能上色

`#db0761` 说的是它看起来怎样，`primary` 说的是它用来做什么。应用会用到 `primary`，画笔、毛线、月球上的灯也一样可以。所以一套令牌到处都能用。

<a href="https://designrift.vercel.app/#graphics">
  <img src="films.webp" alt="油画、像素画、陶器、木版画、水母、针织、奔马、大理石纹纸和一位动漫女孩，全部使用同一组颜色">
</a>

九种技法，一套令牌，全都能一边播放一边换色。想用在自己的作品上，请看[指南](https://designrift.vercel.app/docs/graphics)。

## 把颜色带走

在[编辑器](https://designrift.vercel.app/editor)里选一种颜色，点击 **Use these colors**，再选择你要给什么上色：

| 你在做     | 你会得到                                                                      |
| ---------- | ----------------------------------------------------------------------------- |
| 应用或网站 | 一套完整的 [shadcn/ui](https://ui.shadcn.com) 浅色和深色主题，或一个 CSS 文件 |
| 图形设计   | 可在 Aseprite、Krita、GIMP 和 Inkscape 中打开的调色板                         |
| 影片       | 用于 DaVinci Resolve、Premiere Pro 或 OBS 调色的 LUT                          |
| 游戏       | 一个调色板，以及供引擎和着色器读取的全部令牌（JSON）                          |

免费，无需账号，也无需密钥。

## 交给你的智能体

安装 skill：

```bash
npx skills add thesaifpasha/designrift
```

然后用你自己的话说出想要的效果：

```text
让这个应用有深夜爵士俱乐部的感觉。
```

智能体会选好颜色并安装，再替换掉不受主题控制的颜色。如果不想安装 skill，粘贴下面这句就行：

```text
阅读 https://designrift.vercel.app/llms.txt，让这个应用有深夜爵士俱乐部的感觉。
```

## 或者自己动手

在使用 shadcn/ui 的项目里，按名字安装预设：

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/dracula.json"
```

也可以从自己的颜色开始：

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/theme.json?color=d99a00&tint=full"
```

其他用途，直接获取令牌：

```bash
curl "https://designrift.vercel.app/api/theme?color=d99a00&format=hex&scales=1"
```

只有全局样式表里的颜色会改变。如果不想改动它，主题也可以[作为文件](https://designrift.vercel.app/docs#as-a-file)使用，一行代码即可导入。

## 150 多种预设

<a href="https://designrift.vercel.app/editor#presets">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../presets-dark.svg">
    <img src="../presets-light.svg" alt="用每个预设的颜色绘制的 designrift 标志">
  </picture>
</a>

从 Stripe、Linear、Spotify 到 Dracula、Nord 和 Game Boy。名字只说明预设参考了谁的公开风格，我们与这些品牌没有任何关联。

## 为什么说它是引擎

- **每种颜色都有用途。** 表面、边框、文字、图表、成功、警告和危险，悬停、按下和聚焦也各有专属颜色。
- **浅色和深色是两套。** 各自单独调校，而不是简单反转。
- **看得清。** 每一组文字和背景都符合 WCAG AA，测试覆盖整个色彩范围。
- **靠计算，不靠运气。** 同一个地址永远返回同样的颜色，中间没有 AI。
- **没有依赖。** 你拿到的只是普通的数值。删掉 designrift，颜色依然在。

[文档](https://designrift.vercel.app/docs)为英文。本地运行、自行托管和参与开发的方法，请看[英文版 README](../../README.md#run-it-yourself)。

## 许可证

可以使用、修改，也可以出售。唯一的条件是：代码副本要保留带有 Saif Pasha 名字的声明，详见 [MIT 许可证](../../LICENSE)。你做出的主题归你所有。

作者：[Saif Pasha](https://saifpasha.com)
