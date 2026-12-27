# Theotale

物語と世界設定を作るための道具です。やりたい場面、世界の決まり、受け手に起こしたい気づきのどこからでも始められ、起きた出来事と、受け手がそれを知る順番を分けて組み立てます。主な用途はゲームのシナリオです。

*Design documents and mockups for a story and world-building tool. No product yet. Documents are in Japanese.*

## 今の状態

要件の整理と操作モックの段階です。**製品のアプリと配布版は、まだありません。** 要件は変わることがあります。

## 使い方

リポジトリをダウンロードし、`mocks/` の中のHTMLをブラウザーで開くと、画面の案を触れます。見た目と操作を比べるための見本で、作品作りには使えません。

- [Theotale.html](mocks/Theotale.html)　最初の画面の案
- [Theotale-Layouts.html](mocks/Theotale-Layouts.html)　配置の比較
- [Theotale-Game.html](mocks/Theotale-Game.html)　ゲームシナリオ向けの案

## 開発

作るための準備は要りません。文書を変えたら、Node.jsで `node tools/check-docs.mjs` を動かし、リンク切れなどを確かめます。

## 文書

- [要件](docs/Theotale-Requirements.md)、[設計の見直しと、試作で確かめること](docs/Theotale-Design-Review.md)、[変更の記録](CHANGELOG.md)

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
