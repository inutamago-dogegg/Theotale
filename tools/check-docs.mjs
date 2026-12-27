// 公開している文書が、今の中身と合っているかを確かめる。使い方: node tools/check-docs.mjs [比べる元のコミット]
// 元はTheoreateリポジトリの tools/check-docs.mjs。直しはそこに入れ、ほかのリポジトリへ写す。
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 });
const files = git("ls-files", "-z").split("\0").filter((f) => f && existsSync(f));
const problems = [];

// 1. 公開リポジトリに要る文書と、READMEの見出し
for (const name of ["README.md", "LICENSE", "CHANGELOG.md"])
  if (!existsSync(name)) problems.push(`${name} がありません`);
const readme = existsSync("README.md") ? readFileSync("README.md", "utf8") : "";
for (const title of ["今の状態", "使い方", "開発", "文書", "ライセンス"])
  if (!new RegExp(`^## .*${title}`, "m").test(readme)) problems.push(`README.md に「${title}」の見出しがありません`);

// 2. 今の版が変更の記録にあるか
const versionFile = ["app/Cargo.toml", "crates/app/Cargo.toml", "Cargo.toml"].find(
  (f) => existsSync(f) && /^version\s*=/m.test(readFileSync(f, "utf8")),
);
if (versionFile && existsSync("CHANGELOG.md")) {
  const version = readFileSync(versionFile, "utf8").match(/^version\s*=\s*"([^"]+)"/m)[1];
  if (!readFileSync("CHANGELOG.md", "utf8").includes(`## ${version}`))
    problems.push(`CHANGELOG.md に今の版「## ${version}」がありません(${versionFile})`);
}

// 3. 文書の中の、リポジトリ内へのリンクが切れていないか
for (const file of files.filter((f) => f.endsWith(".md"))) {
  const text = readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
  for (const [, raw] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    // 数式などの [a](h) は、リンクとして扱わない。
    if (/^(#|[a-z][a-z0-9+.-]*:)/i.test(raw) || !/[./]/.test(raw)) continue;
    let target = raw.split("#")[0];
    try {
      target = decodeURIComponent(target);
    } catch {}
    if (!existsSync(normalize(join(dirname(file), target)))) problems.push(`${file}: リンク先がありません ${raw}`);
  }
}

// 4. リポジトリに入れてはいけないもの
// 同梱する辞書などの許諾文は、公開されている連絡先も含めて、取得したまま変えずに添える。
const notice = /^assets\/.+\.html$/;
const mail = "個人のメールアドレス";
const secrets = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "秘密鍵"],
  [/\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,}|sk-[A-Za-z0-9_-]{32,}|AKIA[0-9A-Z]{16}|AIza[\w-]{35})/, "アクセス用の鍵"],
  [/[\w.+-]+@(gmail|outlook|hotmail|icloud|yahoo)\.[a-z.]{2,}/i, mail],
  [/[A-Z]:[\\/]+Users[\\/]+(?!<|%|\$|Public\b|runneradmin\b|name\b|test\b|someone\b|作者)[^\\/\s"'`]+[\\/]/i, "パソコンの中の個人の場所"],
  // 作品の記録やクリップは、使う人のパソコンの中だけに置く。試験には example.com などの架空のリンクを使う。
  [/\b(youtu\.be\/[\w-]{11}|youtube\.com\/(watch\?v=|shorts\/|playlist\?list=)[\w-]{11}|store\.steampowered\.com\/app\/\d|nicovideo\.jp\/watch\/\w|open\.spotify\.com\/(track|album)\/|soundcloud\.com\/[\w-]+\/|[\w-]+\.bandcamp\.com\/(track|album)\/)/, "実在の作品へのリンク"],
  // 使う人個人の記録。文書には、決まったことと理由だけを書く。
  [/本人の(言葉|発言|要望|感想|回答|指示|選択)(は|[::])? ?[「『]|(本人|どぐえぐさん)(から|は|が)「[^」]+」と(言っ|言わ|答え|感想|話し)/, "本人の発言"],
];
for (const file of files) {
  if (statSync(file).size > 4 << 20) continue;
  const data = readFileSync(file);
  if (data.includes(0)) continue;
  data.toString("utf8").split("\n").forEach((line, i) => {
    for (const [pattern, what] of secrets) if (pattern.test(line) && !(what === mail && notice.test(file))) problems.push(`${file}:${i + 1}: ${what}が入っています`);
  });
}

// 5. 製品を変えたら、文書も同じ変更で合わせる
const base = process.argv[2];
if (base) {
  const changed = git("diff", "--name-only", "-z", `${base}...HEAD`).split("\0").filter(Boolean);
  const product = changed.filter(
    (f) => /^(app|crates|src|ui|mocks)\//.test(f) && !/(^|\/)tests?(\/|\.|-)|\.md$/.test(f),
  );
  const documents = changed.filter((f) => f.endsWith(".md"));
  const reason = (process.env.PR_BODY ?? "").match(/^\s*文書の変更[::]\s*なし\s*[((](.+)[))]/m);
  if (product.length && !documents.length && !reason)
    problems.push(
      "製品が変わりましたが、文書が変わっていません。README、CHANGELOG、docs/ を合わせるか、" +
        "プルリクエストの説明に「文書の変更: なし(理由)」と書いてください",
    );
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`文書の確認: 問題なし(${files.length}ファイル)`);
