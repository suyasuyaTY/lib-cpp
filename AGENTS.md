# AGENTS.md

Astro + Starlight で作る競技プログラミングのアルゴリズムノート。

## ページの配置と確認状態

- 解説記事は `src/content/docs/<分野>/<記事>.md`（コンポーネントを使う場合は `.mdx`）。分野名・記事名は英語の kebab-case にする。
- 問題ページは `src/content/docs/problems/<問題ID>.md`（例 `ABC412-G.md`）。サイドバーとトップページの一覧では「問題」を最後に置く。
- 同じ分野で内容や用途が近い記事が隣り合うよう、追加時に前後の frontmatter の `sidebar.order` を振り直す。
- 解説記事の大分類はフォルダ、小分類は frontmatter の `category`、横断検索用のタグは `tags: [DP 高速化, 二分探索]` で指定する。
- 大分類と小分類の名前・表示順は `src/lib/categories.mjs` の `CATEGORY_LABELS` と `LIBRARY_CATEGORIES` に登録する。`astro.config.mjs` と `src/lib/docs.ts` から共通で参照する。
- 新規・AI 執筆ページの frontmatter は `status: unverified`（⚠️、省略可）。本人が読み直し、内容と説明の分かりやすさを確認した場合のみ `verified`（✅）にする。
- 状態は `src/lib/status.ts` の `STATUSES` で定義し、タイトル下・サイドバー・トップページの一覧に表示する。

## 解説記事

1 トピックの解説と実装を 1 ページにまとめる。具体的な問題への適用は問題ページに書く。

```md
## 1. 概要
## 2. 前提知識
## 3. <アルゴリズム名や性質>
## 4. 参考資料
## 5. コード
```

- 3 章は必要に応じて複数章に分け、以降の章番号を合わせる。末尾のコード章は、実装を記事の最後にまとめる場合だけ設ける。
- 1 章と、計算問題を扱う各章・節の冒頭に AtCoder Algorithm Lectures 風の問題ボックスを置く。「〜が与えられる. 〜を求めよ.」の形で、静的・オフラインなどの前提も書く。
- 定義・性質・証明だけの節や、1 章で示したデータ構造の操作（構築・一点更新・区間取得・内部処理など）を説明する節には問題ボックスを付けない。
- 乱択アルゴリズムでは前提知識に [Schwartz–Zippel の補題](https://info.atcoder.jp/entry/algorithm_lectures/polynomial_over_Fp) を挙げる。本文では補題を参照して「高確率で正しい」と述べ、失敗確率の評価は再証明しない。
- **参考資料は必須。** 参照した論文・書籍・Web ページ・ドキュメントをすべてリンク付きで挙げ、必要に応じて参照箇所を補足する。
- データ構造のように、複数の操作を 1 つの実装として使う場合は、参考資料の後の「コード」章にまとめる。
- 重軽分解（HLD）のように、用途ごとに実装を選んで使う場合は、対応する章・節の末尾に `### 3.3. コード` や `#### コード` を置く。共通の前処理は解説した章に一度だけ載せ、利用する箇所から参照する。
- 各実装に API の箇条書きと、必要に応じて使用例を添える。

## 問題ページ

- frontmatter に `title`（例 `ABC412 G - Degree Harmony`）、`problem`（問題 URL）、`description`（一覧用のタグを 1 個以上含む文字列）を必ず書く。分類があれば `problemCategory` を加える。
- 問題ページの `description` には解法・性質を表す短いタグを「、」区切りで書く。説明文や末尾の句点は入れない。例は `description: グラフの変換、縮約、ダイクストラ法`。
- 使用した解説記事を `uses` に列挙する。両ページ末尾の関連リンクは自動生成される。該当記事がなければ `uses` を省き、必要な手法を問題ページ内で説明する。
- 問題へのリンクはタイトルに自動で付く。本文には問題や提出コードへのリンクを載せない。
- 問題ボックスに問題文の要約と制約を書く。解説の章立ては自由。最後の `## コード` で状態の持ち方や添字などを説明し、提出できる形のコードを載せる。

## 共通の書式

数学的な対象は名前か記号で指す。指示語（これ・その）や位置（前半・残り・右の因子）で指さず、名前がなければ先に記号を定義する。

注記には Starlight のボックスを使う。GitHub 形式の `> [!NOTE]` は使わない。

| 内容 | 記法 |
| --- | --- |
| 問題 | `:::note[問題]` |
| 主張 | `:::note[主張]` |
| 定理 | `:::note[定理]` |
| 性質 | `:::note[性質 1]` |
| 注意 | `:::caution` |
| ヒント | `:::tip` |

- 数式は remark-math + KaTeX。ディスプレイ数式の開始・終了の `$$` はそれぞれ単独の行に置く。
- ページ間リンクは相対パス `../../<分野>/<記事>/` を使う。
- 性質には記事ごとに 1 から通し番号を振る。各ボックスの直前に `<span id="property-1"></span>` のように番号に対応するアンカーを置き、ボックスとの間に空行を入れる。
- 別記事の性質を参照するときは、リンクの表示名に記事名と性質番号を併記し、該当する性質に直接リンクする。例は `[Stern–Brocot 木 性質 1](../../math/stern-brocot-tree/#property-1)`。
- 証明は折りたたむ。`.md` では `<details><summary>証明</summary> … </details>` を使う。
- `.mdx` の証明は frontmatter 直後に `import Proof from '../../../components/Proof.astro';` を置き、`<Proof>` の直後と `</Proof>` の直前に空行を入れる。
- `.mdx` の本文では数式・コードの外に `{` `}` `<` を通常の文字として書かない。

## C++

- 実装は記事内の「コード」章・節に `` ```cpp title="xxx.cpp" `` 形式で載せる。別ファイルは作らない。
- C++23 を使い、標準アルゴリズムは `ranges::sort(a)` などの `ranges::` 版を使う。
- `src/content/docs/cpp/template.md` を前提に、`#include <bits/stdc++.h>`・`#include <atcoder/...>`・`using namespace std;` は省く。
- テンプレートの型・定数・関数（`ll`、`pq<T>`、`dx`/`dy`、`chmin`/`chmax` など）は再定義しない。無限大は `int` に `INF`、`ll` に `LINF` を使う。

## 開発と公開

- 作業・修正・コミットは本番ブランチ `main` で直接行う。作業ブランチや worktree は作らない。
- 開発サーバーは `astro dev --background` で起動し、`astro dev stop` / `status` / `logs` で管理する。
- `npm run build` でビルドし、スキーマと `uses` を検証する。[Astro ドキュメント](https://docs.astro.build)
- Cloudflare Workers（Workers Builds、設定は `wrangler.jsonc`）で未確認を含む全ページを [本番サイト](https://algo.suyasuyaty.com) に公開する。
