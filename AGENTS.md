# Theotale

物語と世界設定を作るWindowsアプリ。主な用途はゲームシナリオ。まだ要件とモックだけで、製品のコードはない。

## 読む順番

1. [Theotale-Requirements.md](docs/Theotale-Requirements.md)　D01〜D36(確定)と、モック比較後の方針
2. [Theotale-Design-Review.md](docs/Theotale-Design-Review.md)　D37〜D46(提案)、D47(確定)と、試作で確認すること

## 進め方

- 開発の手順は [requirements-first](.claude/skills/requirements-first/SKILL.md)、判断の記録やCodexへの依頼などの共通の決まりは [theo-workflow](.claude/skills/theo-workflow/SKILL.md) に従う。作業の前に両方を読む。
- 作れる物や作る体験が変わる判断は、どぐえぐさんが決める。ボタンの場所、手順、文言などの細部は担当が決める。未決のものは文書に「提案」として書きため、まとめて聞く。
- 決定は該当する文書に反映し、D番号を維持する。確定と提案を区別する。
- 要件、設計、調査の文書は `docs/`、操作モックは `mocks/` に置く。
- 文書と画面の文言は日本語で書く。製品はWindows専用。

## 守ること

- 起きた出来事、場面、受け手に見せる情報を別々に扱う。画面上の配置から提示順を決めない。
- 情報を取得できることから、受け手が気づいたとは判断しない。
- 内蔵AIを前提にしない。
