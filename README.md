# Theotale

物語と世界設定を作るための道具です。やりたい場面、世界の決まり、受け手に起こしたい気づきのどこからでも始められ、起きた出来事と、受け手がそれを知る順番を分けて組み立てます。主な用途はゲームのシナリオです。

*Design documents and mockups for a story and world-building tool. No product yet. Documents are in Japanese.*

## 今の状態

要件の整理と操作モックの段階です。**製品のアプリと配布版は、まだありません。** 要件は変わることがあります。

一つの作品を通しで作れる試作のモックがあります。カードを並べて話を組み立て、AIに案を頼み、参考にする作品の組み立てを調べられます。試作なので、画面と保存の形は変わることがあります。

## 使い方

Windowsで動きます。リポジトリをダウンロードして使います。

### 試作のモック

1. [Node.js](https://nodejs.org/) を入れる。
2. [Start-Theotale-Trial.cmd](mocks/Start-Theotale-Trial.cmd) を開く。ふだんのブラウザーで画面が開きます。一緒に出る黒い窓を閉じると止まります。

前の版を残したまま新しい版を試すときは、別のフォルダに置いて [Start-Theotale-Copy.cmd](mocks/Start-Theotale-Copy.cmd) を開きます。初めて開いたときに前の作品を写し、その後は `%LOCALAPPDATA%\Theotale-Trial-2` に保存します。

開いた画面の欄に思いつきを一行書いて Enter を押すと、新しい作品が始まります。前に書いた作品はその下に並びます。

「箇条書き」で一行ずつ書き、Tab で「だから」の先へ、Shift+Tab で一段戻ります。行はそのまま盤面のカードになります。盤面ではカードを選び、Tab で先、Enter で同じ親の隣に書き足せます。種類は後から選べます。

「見せる順」では、場面を並べ替えながら、受け手と人物がいつ何を知り、何を思い違いしているかを一つの表で見られます。表の右端に場面を、下端に伝えたいことを書いて足せます。「見どころから逆算」は見どころを支える場面をたどり、カードの左の「＋」に、そうなる理由や前の出来事を書いて足せます。「一覧」は場面を表で直します。

「本文」で文章を書きます。「人物が知っていること」を押すと、その場の人が知っていることと思い違いが横に出ます。Alt+↑↓で前後の場面へ移り、「見せる順」の「通しで読む」で全部を続けて読み、文章か、台詞の表(CSV)に保存できます。設定・人物・伝えたいことはカードの文が一行目です。抜け道は設定カードの「…」から書きます。

決めたことを変えて試す時は、カードの「…」の「別の案を作って変える」を押します。今の形を写して続けられ、元の案はそのまま残ります。作品名の隣の案の名前から、切り替え、違いの比較、入れ替えができます。

書いたもの、AIの案、調べた作品の分析、留めたものは、パソコンの中だけに残ります。場所は `%LOCALAPPDATA%\Theotale-Trial` で、自動で保存されます。表示の設定などは、使ったブラウザーの中に残ります。

AIがなくても、書く、並べる、つなぐ、確かめる、はすべて使えます。AIに頼むには、次の二つを入れて、それぞれログインします。

| 使う所 | AI | 要るもの |
|---|---|---|
| AIに頼む、続き、台詞の言い換え、決まりの抜け道 | Gemini | [Antigravity CLI](https://antigravity.google/) |
| 作品の検索、組み立ての調査、出典との照らし合わせ | Codex | [Codex CLI](https://github.com/openai/codex) |

- 右上の歯車で文章を書くAIを選びます。「実在の作品を根拠に広げる」では、Codexが作品を調べ、選んだAIが広げ、Codexが根拠を照合します。向きの違う三つを同時に進め、できた物から出します。行を押すとそこまでを盤面に置けます。作品名を押すと資料棚に留まります。「この先を広げる」で次の三案を、「あらすじにする」であらすじを頼めます。
- Codexは `--ignore-user-config` を付けて起こします。自分のCodexの設定にあるMCPなどは動かず、設定も書き換わりません。
- 「AIに頼む」で問いを選び、「送る物」でカードを外せます。「…」で頼む文を確認してから「頼む」を押すと、選んだ内容をAIの提供元へ送ります。送った文は設定の「AIに送った記録」に残ります。
- 参考作品の画像は、頼んだ検索や調査の結果が届いたときと、作品を開いたときに、その作品の公式ページから取ります。
- 入れた場所がふつうと違うときは、環境変数 `THEOTALE_AGY` と `THEOTALE_CODEX` に実行ファイルの場所を書きます。

作品を調べ、組み立てを見て、留めておけます。調べたものは手元のパソコンだけに残ります。

### 画面の案

ブラウザーで開くと触れます。見た目と操作を比べるための見本で、作品作りには使えません。

- [Theotale.html](mocks/Theotale.html)　最初の画面の案
- [Theotale-Layouts.html](mocks/Theotale-Layouts.html)　配置の比較
- [Theotale-Game.html](mocks/Theotale-Game.html)　ゲームシナリオ向けの案

## 開発

作るための準備は要りません。文書を変えたら、Node.jsで `node tools/check-docs.mjs` を動かし、リンク切れなどを確かめます。試作の画面を変えたら、`node tools/screen-words.cjs` で、理由のない文が画面に残っていないかを確かめます。こちらは Playwright が要ります。

## 文書

- [要件](docs/Theotale-Requirements.md)、[設計の見直しと、試作で確かめること](docs/Theotale-Design-Review.md)、[試作のモックの仕様](docs/Theotale-Interaction-Trial.md)、[画面の仕様](docs/Theotale-Screen.md)、[製品版の要件](docs/Theotale-Product.md)、[変更の記録](CHANGELOG.md)

不具合の報告と要望は [Issues](https://github.com/inutamago-dogegg/theotale/issues) へどうぞ。プルリクエストは受け付けていません。詳しくは [参加について](CONTRIBUTING.md) と [安全上の問題の知らせ方](SECURITY.md) にあります。

## Theoシリーズ

作る人が、自分で心から面白いと思えるものを、一人で考えるより先まで作れるようにするための道具です。どれも単独で動きます。

| 道具 | 作るもの | 今 |
|---|---|---|
| [Theorenone](https://github.com/inutamago-dogegg/Theorenone) | 音楽 | 配布版あり |
| Theopuzzle | 謎、ひらめき | 非公開で開発中 |
| [Theorenderer](https://github.com/inutamago-dogegg/theorenderer) | 映像と絵 | 初期の配布版あり |
| [Theotale](https://github.com/inutamago-dogegg/theotale) | 物語と世界設定 | 設計とモック |
| [Theoreate / Theocore](https://github.com/inutamago-dogegg/theoreate) | 全部をまとめて動かすハブと、共通の部品 | 共通の部品を開発中 |

## ライセンス

ソースコード、文書、画像は、**読むために公開しています。オープンソースではありません**。複製、改変、再配布には作者の許可が要ります。全文は [LICENSE](LICENSE) にあります。
