---
title: "オイラーツアー"
category: tree
tags: [区間クエリ]
sidebar:
  order: 9
---
## 1. 概要

:::note[問題]
頂点数 $N$ の根付き木 $T$ と、各頂点・各辺の値が与えられる. 次のクエリに答えよ.

- 頂点 $v$ の値を変更する.
- 頂点 $v$ の部分木に含まれる頂点の値の和を求めよ.
- 頂点 $u, v$ を結ぶパス上の辺の値の和を求めよ.
:::

根付き木を根から DFS し、訪れた順に頂点や辺を列に並べる手法. 木の部分木やパスが列の区間に対応するので、木のクエリを列の区間クエリ（セグメント木・BIT など）で処理できる.

| 列 | 長さ | 対応するクエリ |
| --- | --- | --- |
| 頂点の行きがけ順（3 章） | $N$ | 部分木クエリ |
| 辺の向き付き列（4 章） | $2N$ | 根からのパスクエリ（逆元が必要） |

$N$ は頂点数である. どちらも構築は $O(N)$.

## 2. 前提知識

- 根付き木と DFS.
- [セグメント木](../../data-structure/segment-tree/): 列の区間クエリに使う.

## 3. 部分木クエリ

:::note[問題]
頂点数 $N$ の根付き木 $T$ と、各頂点 $v$ の値（モノイドの元）が与えられる. 次のクエリに答えよ.

- $v, x$ が与えられる. 頂点 $v$ の値を $x$ にする.
- $v$ が与えられる. 頂点 $v$ の部分木に含まれる頂点の値の積を求めよ.
:::

### 3.1. 行きがけ順の列

根から DFS し、頂点を初めて訪れたときに列 $\mathrm{tour}$ の末尾へ追加する. 頂点 $v$ について

- $\mathrm{in}_v$: $v$ を $\mathrm{tour}$ に追加する直前の $\mathrm{tour}$ の長さ
- $\mathrm{out}_v$: $v$ の部分木の探索を終えた直後の $\mathrm{tour}$ の長さ

と定める. $\mathrm{tour}$ には各頂点がちょうど 1 回現れ、長さは $N$ である.

### 3.2. 部分木と区間の対応

:::note[性質]
$v$ の部分木に含まれる頂点の集合は、$\mathrm{tour}$ の半開区間 $[\mathrm{in}_v, \mathrm{out}_v)$ に現れる頂点の集合に一致する.
:::

<details><summary>証明</summary>

DFS は $v$ を訪れてから $v$ の探索を終えるまでに、$v$ の部分木の頂点をすべて訪れ、部分木の外の頂点は訪れない. $v$ を訪れてから $v$ の探索を終えるまでに $\mathrm{tour}$ へ追加される頂点は、$\mathrm{tour}$ の位置 $\mathrm{in}_v, \dots, \mathrm{out}_v - 1$ に並ぶ.

</details>

頂点 $v$ の値を $\mathrm{tour}$ の位置 $\mathrm{in}_v$ に置けば、部分木の値の和（モノイドの積）は区間 $[\mathrm{in}_v, \mathrm{out}_v)$ の積として求まり、頂点の値の更新は一点更新になる.

### 3.3. コード

グラフ `G`（隣接リスト）と頂点数 `N` は入力済みとし、根を $0$ とする.

- `tour`: 行きがけ順の頂点列（長さ $N$）.
- `in[v]`, `out[v]`: $v$ の部分木が `tour` の `[in[v], out[v])` に対応する.

```cpp title="euler_tour_vertex.cpp"
vector<int> in(N), out(N), tour;
{
  auto dfs = [&](auto &dfs, int v, int p) -> void {
    in[v] = ssize(tour);
    tour.push_back(v);
    for (int w : G[v]) {
      if (w == p) continue;
      dfs(dfs, w, v);
    }
    out[v] = ssize(tour);
  };
  dfs(dfs, 0, -1);
}
```

## 4. パスクエリ

:::note[問題]
頂点数 $N$ の根付き木 $T$ と、各辺の重み（群の元）が与えられる. 次のクエリに答えよ.

- $u, v$ が与えられる. 頂点 $u, v$ を結ぶパス上の辺の重みの和を求めよ.
:::

### 4.1. 辺の向き付き列

各頂点 $v$ について、$v$ とその親を結ぶ辺を $e_v$ とする. 根 $r$ については仮想の親を考え、$e_r$ も辺として扱う（実装が簡単になる）.

根から DFS し、辺 $e_v$ を親から $v$ へ下るときに $+e_v$ を、$v$ から親へ上るときに $-e_v$ を列 $\mathrm{tour}$ の末尾へ追加する. 頂点 $v$ について

- $\mathrm{in}_v$: $+e_v$ の位置
- $\mathrm{out}_v$: $-e_v$ の位置

と定める. $\mathrm{tour}$ の長さは $2N$ である.

### 4.2. 根からのパスと接頭辞の対応

辺 $e_v$ の重みを $w_v$ とし、$\mathrm{tour}$ の $+e_v$ の位置に $w_v$、$-e_v$ の位置に $-w_v$ を置く.

:::note[性質]
$\mathrm{tour}$ の区間 $[0, \mathrm{in}_v]$ の和は、根 $r$ から $v$ までのパス上の辺 $e_u$（$u$ は $r$ から $v$ のパス上の頂点）の重み $w_u$ の和に等しい.
:::

<details><summary>証明</summary>

位置 $\mathrm{in}_v$ の時点で DFS のスタックに積まれているのは、$r$ から $v$ のパス上の頂点である. パス上の頂点 $u$ の $+e_u$ は区間 $[0, \mathrm{in}_v]$ に現れ、$-e_u$ はまだ現れない. パス上にない頂点 $u$ については、$+e_u$ と $-e_u$ がともに区間内に現れるか、ともに現れないので、$w_u$ と $-w_u$ が打ち消し合う.

</details>

$u$ と $v$ の LCA を $c$ とすると、$u$-$v$ パスの辺の重みの和は $S(u) + S(v) - 2 S(c)$（$S(x)$ は $[0, \mathrm{in}_x]$ の和）で求まる. 打ち消しに逆元を使うので、値は群でなければならない. モノイドのパスクエリには[重軽分解](../../graph/heavy-light-decomposition/)を使う.

頂点の重みでパスクエリを解きたいときは、頂点 $v$ の重みを辺 $e_v$ の重みとみなせばよい.

### 4.3. コード

グラフ `G`（隣接リスト）と頂点数 `N` は入力済みとし、根を $0$ とする.

- `G[v]` は `{行き先, 辺 ID}` の列. 辺 ID は $1$ 以上とし、$0$ は根から仮想の親へ伸びる辺とする.
- `tour`: 下るとき `v + 1`、上るとき `-(v + 1)` を並べた列（長さ $2N$）. 頂点 $v$ の辺 $e_v$ の正負を表す.
- `in[v]`, `out[v]`: `tour` での `v + 1` と `-(v + 1)` の位置.
- `e_child[id]`: 辺 `id` の子側の頂点. 辺の重みを `in[e_child[id]]` と `out[e_child[id]]` の位置に置く.

```cpp title="euler_tour_edge.cpp"
struct edge {
  int to, id;
};
vector<vector<edge>> G(N);

vector<int> in(N), out(N), tour;
vector<int> e_child(N);  // e_child[0] = 0（根）
{
  auto dfs = [&](auto &dfs, int v, int p) -> void {
    in[v] = ssize(tour);
    tour.push_back(v + 1);
    for (auto [w, edge_id] : G[v]) {
      if (w == p) continue;
      e_child[edge_id] = w;
      dfs(dfs, w, v);
    }
    out[v] = ssize(tour);
    tour.push_back(-(v + 1));
  };
  dfs(dfs, 0, -1);
}
```

## 5. 参考資料

- [オイラーツアーテクニック - AtCoderInfo](https://info.atcoder.jp/entry/algorithm_lectures/euler_tour_technique)（部分木クエリ・パスクエリ・LCA）
