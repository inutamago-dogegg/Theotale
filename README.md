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

書いたものは、パソコンの中の `%LOCALAPPDATA%\Theotale-Trial` に自動で保存されます。

AIがなくても、書く、並べる、つなぐ、確かめる、はすべて使えます。AIに頼むには、次の二つを入れて、それぞれログインします。

| 使う所 | AI | 要るもの |
|---|---|---|
| アイデアから広げる、続き、台詞の言い換え、決まりの抜け道 | Gemini | [Antigravity CLI](https://antigravity.google/) |
| 作品の検索、組み立ての調査、出典との照らし合わせ | Codex | [Codex CLI](https://github.com/openai/codex) |

- 文章を書くAIは、画面右上の「その他」でCodexに替えられます。Geminiが使えないときは理由が出て、「Codexで頼む」を選べます。
- 「アイデアから広げる」は、参考作品の検索と照らし合わせもするので、両方のAIを使います。
- 頼むと、選んだカードの文と依頼が、そのAIの会社へ送られます。送る内容は、頼む前後に画面で確かめられます。
- 入れた場所がふつうと違うときは、環境変数 `THEOTALE_AGY` と `THEOTALE_CODEX` に実行ファイルの場所を書きます。

実在の作品の組み立ては、このリポジトリに入っていません。資料棚に作品名を入れて「組み立てを調べる」を押すと、調べた結果が手元に残ります。手元のファイルも読みます。

- `%LOCALAPPDATA%\Theotale-Trial\structures` の `.json`　作品の組み立て。形は [structure-research.md](mocks/structure-research.md) の「出すもの」
- `%LOCALAPPDATA%\Theotale-Trial\local\samples.json`　追加の見本。最初から入っている見本は、Theotaleのために作った『見る係』だけです。

### 画面の案

ブラウザーで開くと触れます。見た目と操作を比べるための見本で、作品作りには使えません。

- [Theotale.html](mocks/Theotale.html)　最初の画面の案
- [Theotale-Layouts.html](mocks/Theotale-Layouts.html)　配置の比較
- [Theotale-Game.html](mocks/Theotale-Game.html)　ゲームシナリオ向けの案

## 開発

作るための準備は要りません。文書を変えたら、Node.jsで `node tools/check-docs.mjs` を動かし、リンク切れなどを確かめます。

## 文書

- [要件](docs/Theotale-Requirements.md)、[設計の見直しと、試作で確かめること](docs/Theotale-Design-Review.md)、[試作のモックの仕様](docs/Theotale-Interaction-Trial.md)、[変更の記録](CHANGELOG.md)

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
