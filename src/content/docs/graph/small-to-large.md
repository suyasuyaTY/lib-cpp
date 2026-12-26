---
title: "木上のマージテク と DSU on Tree"
category: tree
tags: [マージ]
sidebar:
  order: 13
---
## 1. 概要

:::note[問題]
頂点数 $N$ の根付き木 $T$ と、各頂点の色が与えられる. 各頂点 $v$ について、$v$ の部分木に含まれる頂点の色の種類数を求めよ.
:::

木の各頂点 $v$ について、$v$ の部分木に含まれる色の種類数や色ごとの出現回数などを求める手法.

各頂点で部分木をすべて走査すると、鎖状の木では合計 $O(N^2)$ かかる. 部分木の頂点数が最大の子の計算結果を使い回し、他の子の部分木の情報だけを追加すれば、各頂点を処理する回数を $O(\log N)$ に減らせる.

| 手法 | 持つデータ構造 | 計算量（1 要素の操作が $O(1)$ のとき） |
| --- | --- | --- |
| マージテク（4 章） | 部分木ごとに 1 つ. 小さいものを大きいものへマージする | $O(N \log N)$ |
| DSU on Tree（5 章） | 全体で 1 つ. 最大の子の情報を残し、他の子の頂点を追加し直す | $O(N \log N)$ |

## 2. 前提知識

- 根付き木と DFS、部分木の頂点数を求める木 DP.
- [オイラーツアー](../../graph/euler-tour/): DSU on Tree で部分木の頂点を列挙するのに使う.

## 3. heavy child

頂点 $v$ を根とする部分木の頂点数を $\mathrm{size}_v$ とする. 子をもつ各頂点 $v$ について、$\mathrm{size}$ が最大の子を 1 つ選んで $v$ の **heavy child** とし、他の子を **light child** とする（[重軽分解](../../graph/heavy-light-decomposition/)と同じ）.

:::note[補題 3.1]
各頂点 $x$ について、$x$ から根へのパス上で「light child から親へ上る辺」は $\lfloor \log_2 N \rfloor$ 本以下である.
:::

<details><summary>証明</summary>

$v$ の light child を $u$ とすると、$v$ の heavy child の部分木は $\mathrm{size}_u$ 以上の頂点をもつので

$$
\mathrm{size}_v \ge 1 + 2\,\mathrm{size}_u
$$

である. よって $x$ から根へ上る途中で light child から親へ上るたびに、部分木の頂点数は 2 倍より大きくなる. 頂点数は $N$ 以下なので、本数を $\ell$ とすると $2^\ell \le N$ である.

</details>

### 3.1. コード

グラフ `G`（隣接リスト）・頂点数 `N`・頂点の色 `color` は入力済みとし、根を $0$ とする. 例はどれも、各頂点の部分木に含まれる色の種類数を求める.

- `G[v][0]` が $v$ の heavy child になるように並べ替える（$v$ が葉でなければ）. 4.3 節・5.3 節の前に実行する.

```cpp title="heavy_child.cpp"
{
  vector<int> subtree_size(N);
  auto dfs = [&](auto& dfs, int v, int p) -> void {
    subtree_size[v] = 1;
    // 先頭に親が来ていたら一番後ろに置く
    if (!G[v].empty() && G[v][0] == p) swap(G[v][0], G[v].back());
    for (int& w : G[v]) {
      if (w == p) continue;
      dfs(dfs, w, v);
      subtree_size[v] += subtree_size[w];
      if (subtree_size[w] > subtree_size[G[v][0]]) swap(G[v][0], w);
    }
  };
  dfs(dfs, 0, -1);
}
```

## 4. マージテク

### 4.1. アルゴリズム

各頂点 $v$ で、$v$ の部分木の情報をもつデータ構造 $D_v$（`map` など）を作る.

1. 各子 $w$ について再帰的に $D_w$ を作る.
2. heavy child $h$ の $D_h$ を $D_v$ としてそのまま引き継ぐ（`swap` で $O(1)$）.
3. light child $w$ の $D_w$ の要素を 1 つずつ $D_v$ に追加する.
4. $v$ 自身の情報を $D_v$ に追加し、$v$ の答えを $D_v$ から求める.

### 4.2. 計算量

3 で頂点 $x$ の情報が追加し直されるのは、$x$ を含む light child の部分木が親にマージされるときである. 補題 3.1 よりそれは $O(\log N)$ 回なので、追加の回数は全体で $O(N \log N)$ である.

- 1 要素の追加が $O(1)$: 全体で $O(N\log N)$
- `map` や `set` など、1 要素の操作が $O(\log N)$: 全体で $O(N\log^2 N)$
- `unordered_map` など、1 要素の操作が期待 $O(1)$: 全体で期待 $O(N\log N)$

`map` は木の探索に加えてメモリの確保・解放があるため、配列より定数倍が大きい. 次の表は $N(\log_2 N)^2$ による規模の目安であり、実際の操作回数や実行時間を保証するものではない.

| $N$ | $N(\log_2 N)^2$ | 判断の目安 |
| --- | --- | --- |
| $2 \times 10^5$ | 約 $6 \times 10^7$ | 数秒の制限では、複数の `map` や追加の探索があると要実測 |
| $10^6$ | 約 $4 \times 10^8$ | `map` でのマージは厳しくなりやすく、配列を使う DSU on Tree などを検討 |

平衡な木で色がすべて異なる場合はマージ量が多い. 実測には最大サイズのこの入力を使う. 鎖状の木や同じ色が多い入力は、厳しいケースの目安にならない.

### 4.3. コード

3.1 節の前処理で、各頂点の heavy child を隣接リストの先頭に置いておく.

- `dfs(v, p)`: $v$ の部分木の「色 → 出現回数」を返す.
- `dp[v]`: $v$ の部分木の色の種類数.

```cpp title="small_to_large.cpp"
vector<int> dp(N);
{
  auto dfs = [&](auto& dfs, int v, int p) -> map<int, int> {
    map<int, int> res;
    for (int w : G[v]) {
      if (w == p) continue;
      auto child = dfs(dfs, w, v);
      if (w == G[v][0]) {
        // heavy child の情報を O(1) で引き継ぐ
        res.swap(child);
      } else {
        // 子どうしの寄与を数えるときは、ここでマージ前に計算する
        for (const auto& [c, count] : child) res[c] += count;
      }
    }
    ++res[color[v]];  // v 自身の情報を追加する
    dp[v] = ssize(res);
    return res;  // コピーせずに返る
  };
  dfs(dfs, 0, -1);
}
```

## 5. DSU on Tree

### 5.1. アルゴリズム

全体で 1 つのデータ構造 $D$ を使い回す. 関数 $\mathrm{dfs}(v, \mathrm{keep})$ は、呼び出し前に $D$ が空であるとして、$v$ の部分木の各頂点の答えを求め、終了時に「$\mathrm{keep}$ が真なら $D$ に $v$ の部分木の情報が入った状態、偽なら空の状態」にする.

1. 各 light child $w$ について $\mathrm{dfs}(w, \text{偽})$ を呼ぶ.
2. heavy child $h$ について $\mathrm{dfs}(h, \text{真})$ を呼ぶ. $D$ には $h$ の部分木の情報が残る.
3. 各 light child $w$ の部分木の頂点を、オイラーツアーの区間 $[\mathrm{in}_w, \mathrm{out}_w)$ を使って $D$ に追加する.
4. $v$ を $D$ に追加し、$v$ の答えを $D$ から求める.
5. $\mathrm{keep}$ が偽なら、$v$ の部分木の頂点をすべて $D$ から削除する.

### 5.2. 計算量

頂点 $x$ が 3 で追加し直されるのと 5 で削除されるのは、$x$ を含む light child の部分木を処理するときである. 補題 3.1 より各 $O(\log N)$ 回なので、追加・削除の回数は全体で $O(N \log N)$ である.

- 追加・削除が $O(1)$: 全体で $O(N\log N)$
- 追加・削除が $O(\log N)$: 全体で $O(N\log^2 N)$

前処理は $O(N)$. 5.2 節の計算量は、各頂点の答えを $D$ から $O(1)$ で取り出せる場合であり、答えの取り出しに別の処理が必要なら、その計算量を加える.

各頂点の情報が $O(1)$ 個で $D$ が $O(N)$ 領域に収まる場合、木・$D$・再帰スタックを含めた空間計算量は $O(N)$ である.

### 5.3. コード

3.1 節の前処理で、各頂点の heavy child を隣接リストの先頭に置いておく.

- $0 \le \mathrm{color}_v < N$ とする.
- `add(v)`, `remove(v)`: $D$ に頂点 $v$ を追加・削除する. 問題に合わせて書き換える.
- `answer[v]`: $v$ の部分木の色の種類数.

```cpp title="dsu_on_tree.cpp"
vector<int> in(N), out(N), order;
{
  // 部分木を区間 [in[v], out[v]) に対応させる
  auto dfs = [&](auto& dfs, int v, int p) -> void {
    in[v] = ssize(order);
    order.push_back(v);
    for (int w : G[v]) {
      if (w == p) continue;
      dfs(dfs, w, v);
    }
    out[v] = ssize(order);
  };
  dfs(dfs, 0, -1);
}

vector<int> count(N), answer(N);
int distinct = 0;
auto add = [&](int v) -> void {
  if (count[color[v]]++ == 0) ++distinct;
};
auto remove = [&](int v) -> void {
  if (--count[color[v]] == 0) --distinct;
};

{
  auto dfs = [&](auto& dfs, int v, int p, bool keep) -> void {
    for (int w : G[v]) {
      if (w == p || w == G[v][0]) continue;
      dfs(dfs, w, v, false);
    }
    if (!G[v].empty() && G[v][0] != p) dfs(dfs, G[v][0], v, true);

    for (int w : G[v]) {
      if (w == p || w == G[v][0]) continue;
      for (int i = in[w]; i < out[w]; ++i) add(order[i]);
    }
    add(v);
    answer[v] = distinct;

    if (!keep) {
      for (int i = in[v]; i < out[v]; ++i) remove(order[i]);
    }
  };
  dfs(dfs, 0, -1, true);
}
```

## 6. 使い分け

- **マージテク**: 部分木ごとに `map` や `set`、部分木 DP の状態を持ち、子のデータ構造を親のデータ構造へ直接マージできる場合に使いやすい. 情報の削除操作は不要.
- **DSU on Tree**: 頂点単位の追加・削除と、現在の $D$ からの答えの取り出しを効率よく行える場合に使いやすい. 共通の頻度配列などを使い回せる.

## 7. 参考資料

- [Small-To-Large Merging · USACO Guide](https://usaco.guide/plat/merging)（マージテクと $O(N \log^2 N)$ の評価）
- [重軽分解（HLD） - AtCoderInfo](https://info.atcoder.jp/entry/algorithm_lectures/heavy_light_decomposition)（light edge の本数の評価）
