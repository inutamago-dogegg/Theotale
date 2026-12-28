# Theotale

物語と世界設定を作るWindowsアプリ。主な用途はゲームシナリオ。まだ要件とモックだけで、製品のコードはない。

## 読む順番

1. [Theotale-Requirements.md](docs/Theotale-Requirements.md)　D01〜D36(確定)と、モック比較後の方針
2. [Theotale-Design-Review.md](docs/Theotale-Design-Review.md)　D37〜D46(提案)、D47(確定)と、試作で確認すること
3. [Theotale-Interaction-Trial.md](docs/Theotale-Interaction-Trial.md)　D37〜D46を触って決めるための操作モックの仕様(提案)
4. [Theotale-Screen.md](docs/Theotale-Screen.md)　画面の仕様(提案)。試作の画面はこれに合わせる
5. [Theotale-Structure-Clips.md](docs/Theotale-Structure-Clips.md)　実在の作品を構造ごとクリップして使う(D63。手段の一つ)
6. [Theotale-Product.md](docs/Theotale-Product.md)　製品版の範囲、保存の形、作る順、渡す条件(提案)
7. [walkthrough-1.md](docs/trials/walkthrough-1.md)　一本通して作り、考えが止まった所と直す順番

## 進め方

- 開発の手順は [requirements-first](.claude/skills/requirements-first/SKILL.md)、判断の記録やCodexへの依頼などの共通の決まりは [theo-workflow](.claude/skills/theo-workflow/SKILL.md) に従う。作業の前に両方を読む。
- 作れる物や作る体験が変わる判断は、どぐえぐさんが決める。ボタンの場所、手順、文言などの細部は担当が決める。未決のものは文書に「提案」として書きため、まとめて聞く。
- 決定は該当する文書に反映し、D番号を維持する。確定と提案を区別する。
- 要件、設計、調査の文書は `docs/`、操作モックは `mocks/` に置く。
- 文書と画面の文言は日本語で書く。製品はWindows専用。

## 公開リポジトリとして

- 本人の発言はそのまま載せず、分かったことと決めたことを書く。本人の作品、個人の情報、パソコンの中の場所は入れない。
- 使う人個人に属する情報(作品、好み、AIの案、調べた分析、留めたものなど)は、使う人のパソコンの中だけに保存する作りにする(D66)。
- 実在の作品の画像、本文、あらすじ、分析、作品名の一覧は入れない。AIを試した記録も入れない。どれも手元だけに置く。見本と試験の材料は架空の話にする。
- 使い方や画面が変わる変更では、同じPRでREADMEと関係する文書も直す。

## 守ること

- 起きた出来事、場面、受け手に見せる情報を別々に扱う。画面上の配置から提示順を決めない。
- 情報を取得できることから、受け手が気づいたとは判断しない。
- 内蔵AIを前提にしない。
