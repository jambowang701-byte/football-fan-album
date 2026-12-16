# Football Fan Album · 球迷卡册

**简体中文** · [English](docs/en.md) · [Español](docs/es.md) · [Polski](docs/pl.md)

| Language | Quick start | Offline HTML |
| --- | --- | --- |
| 简体中文 | [开始制作](#先试一张卡) | [下载中文示例](https://github.com/jambowang701-byte/football-fan-album/releases/download/v1.1.0/demo.zh.html) |
| English | [Make your own album](docs/en.md) | [Download demo](https://github.com/jambowang701-byte/football-fan-album/releases/download/v1.1.0/demo.en.html) |
| Español | [Crea tu álbum](docs/es.md) | [Descargar ejemplo](https://github.com/jambowang701-byte/football-fan-album/releases/download/v1.1.0/demo.es.html) |
| Polski | [Stwórz swój album](docs/pl.md) | [Pobierz przykład](https://github.com/jambowang701-byte/football-fan-album/releases/download/v1.1.0/demo.pl.html) |

[**Download the generator · 下载生成器 · Descargar generador · Pobierz kreator**](https://github.com/jambowang701-byte/football-fan-album/releases/download/v1.1.0/fan-album-starter-v1.1.0.zip)


**你在现场看过谁？同一个球员，又看过几次？**

我看了十几年球，总觉得自己在看台上拍的那几秒，应该跟那天的球员、那场球放在一起。于是做了这本卡册。你只要告诉 AI 你支持哪支球队，亲自去看过哪几场，就可以从自己的第一张卡开始。

![电脑端示例。周澈只占一张封面，点开可以回看两场比赛](docs/desktop.png)

## 先试一张卡

**[下载球迷版 ZIP](https://github.com/jambowang701-byte/football-fan-album/releases/download/v1.1.0/fan-album-starter-v1.1.0.zip)** · [查看版本说明](https://github.com/jambowang701-byte/football-fan-album/releases/tag/v1.1.0)

解压后先打开 `02-demo.zh.html`，再用 `01-generator.html` 制作自己的版本。生成器会优先使用浏览器支持的语言，顶部可随时切换。生成器下载的卡册沿用当时选定的语言。切换语言不会翻译或重写球员姓名、队名和私人回忆。下文中的路径对应源码版。

如果你下载了仓库源码，请解压后在电脑浏览器里打开 `examples/demo.html`。里面是**两场虚构比赛、五位球员、七张比赛卡**。试着翻开周澈的卡背，点进其中一场，再给它换个画风。可以继续添加更多比赛。

| 我想做什么 | 从哪里开始 |
| --- | --- |
| 不写代码，做自己的卡册 | 打开 [assets/球迷卡册生成器.html](assets/球迷卡册生成器.html)，填入主队和比赛，复制生成的问题交给 AI。核对数据后，把返回的 JSON 粘回来，下载卡册 |
| 让 AI 帮我做好 | 把包含 [SKILL.md](SKILL.md) 的完整项目文件夹交给支持读取 Skill 和运行脚本的工具，试试下面这句话 |
| 想知道卡册、录屏和剪辑怎么做 | 读 [制作流程与可复用提示词](docs/workflow.txt) |
| 想改配色、名单或比赛 | 参考 [数据说明](references/data.md) 和 [示例数据](references/example.json) |

> 我支持【主队】，亲自去现场看过【年份、对手、大概日期或比分】。请用 football-fan-album 帮我做一本离线球员卡册。先和我核对场次，只记录真正上场的球员。没查到的留空。每位球员一张封面，点开按场看表现，给我留个放照片、视频和自己写的回忆的位置。

生成器和构建脚本都不会联网查赛果。需要查比赛资料时，请用能检索网页的 AI，或者自己提供赛后资料。普通聊天工具也能帮忙整理数据，能否直接安装 Skill 或生成文件取决于工具本身。

## 在电脑上生成示例

在项目根目录运行以下命令，使用 Node.js 18 或以上版本，无需额外安装依赖。

```sh
node scripts/build.cjs references/example.json ../my-fan-album.html
```

生成后，用浏览器打开上一级目录中的 `my-fan-album.html`。再次运行时换一个输出文件名，以免覆盖先前的成品。

## Languages and development

Set the optional top-level `language` field to `zh`, `en`, `es` or `pl`. For example, `"language": "pl"` opens the Polish interface on first use. When omitted, the interface follows the browser language and falls back to English. A saved preference for this album takes priority. The selector changes the interface, date labels, exports and share images. Names and notes keep their original spelling. Set `fictional` only for demo data.

The [language tables](scripts/locales.cjs) and [language picker](scripts/language.js) run locally. Edit those sources and the markup outside the generated blocks. The build script keeps the generator and four examples in sync. Node.js 18+ is sufficient for the build and data tests.

```sh
node scripts/sync.cjs
node scripts/sync.cjs --check
node test/build.cjs
```

Optional browser tests use Playwright and local Chrome. Run `node test/offline.cjs` with Playwright available to Node. All test fixtures are fictional and the browser context runs offline.

## 让回忆留在自己手里

- 卡墙按人展示，详情按场收藏。支持按场切换复古漫画、水彩手绘和日漫热血，最多挑三张比赛卡生成一张高光分享图。
- 初始比赛数据写在你生成的 HTML 里。之后录入的照片、短视频和文字留在当前浏览器。换机或清理数据前，从「… → 备份与恢复」导出备份，保留原始 HTML。
- 不要把个人卡册、真实票根、视频、浏览器备份或带私人信息的比赛清单提交到公开仓库。反馈问题用虚构比赛就好。
- 这里用的是通用插画和虚构名单。个人演示视频里的巴萨漫画肖像和实拍素材没有包含在内。

<details>
<summary>看手机端示例</summary>

<img src="docs/mobile.png" width="300" alt="手机端卡册示例，主队为虚构的海岬联">

</details>



## 许可

这个项目采用 [MIT 许可证](LICENSE)。欢迎改成你支持的球队，也可以用于商业定制。分发本项目代码或其实质性部分时，请保留版权和许可声明。你自己添加的照片、视频等内容不随项目授权。

Jambo
