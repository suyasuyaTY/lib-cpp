---
title: "重軽分解(HLD)"
sidebar:
  order: 13
---
## 1. 概要

:::note[問題]
頂点数 $N$ の根付き木 $T$ と、各頂点の値（モノイドの元）が与えられる. 次のクエリに答えよ.

- $v, x$ が与えられる. 頂点 $v$ の値を $x$ にする.
- $u, v$ が与えられる. 頂点 $u$ から頂点 $v$ へ向かうパス上の頂点の値を、$u$ 側から順に掛けた積を求めよ.
:::

根付き木の辺を heavy edge と light edge に分け、木を heavy edge でつながったパス（heavy path）の集まりに分解する手法. 頂点を heavy path が連続するように並べると、任意の 2 頂点を結ぶパスが列の $O(\log N)$ 個の区間に分かれる. 列の区間クエリ（セグメント木など）を使って、パス上の値の和（モノイドの積）や更新を処理できる.

| 操作 | 計算量 |
| --- | --- |
| 分解（3 章） | $O(N)$ |
| LCA・Level Ancestor（4 章） | $O(\log N)$ |
| パスクエリ（5 章） | $O(\log N)$ 回の区間クエリ |
| 部分木クエリ | 1 回の区間クエリ |

[オイラーツアー](../../graph/euler-tour/)のパスクエリは逆元が必要だが、重軽分解のパスクエリはモノイドで使え、非可換な演算も扱える.

## 2. 前提知識

- 根付き木と DFS.
- [セグメント木](../../data-structure/segment-tree/): 列の区間クエリに使う.

## 3. 重軽分解

### 3.1. heavy edge と light edge

頂点 $v$ を根とする部分木の頂点数を $\mathrm{size}_v$ とする. 子をもつ各頂点 $v$ について、$\mathrm{size}$ が最大の子を 1 つ選んで $\mathrm{heavy}_v$ とし、辺 $(v, \mathrm{heavy}_v)$ を **heavy edge**、$v$ と他の子を結ぶ辺を **light edge** とする.

heavy edge だけでつながった極大なパスを **heavy path** といい、heavy path の最も根に近い頂点を $\mathrm{head}$ と書く. 各頂点はちょうど 1 つの heavy path に属する.

:::note[定理 3.1]
根から任意の頂点 $v$ までのパスに含まれる light edge は $\lfloor \log_2 N \rfloor$ 本以下である.
:::

<details><summary>証明</summary>

light edge $(p, c)$（$p$ が親）について、$p$ には $c$ 以外に $\mathrm{size}$ が $\mathrm{size}_c$ 以上の子 $\mathrm{heavy}_p$ があるので、$\mathrm{size}_p \ge 1 + 2\,\mathrm{size}_c > 2\,\mathrm{size}_c$ である. よって $v$ から根へ上る途中で light edge を通るたびに部分木の頂点数は 2 倍より大きくなる. 頂点数は $N$ 以下なので、light edge の本数を $\ell$ とすると $2^\ell \le N$ である.

</details>

$u$-$v$ パスは $u$ から LCA までのパスと $v$ から LCA までのパスに分かれるので、定理 3.1 から次が従う.

:::note[系 3.2]
任意の 2 頂点 $u, v$ を結ぶパスは $O(\log N)$ 個の heavy path の一部に分かれる.
:::

### 3.2. 頂点の並べ方

DFS で各頂点の子のうち $\mathrm{heavy}_v$ を最初に訪れ、行きがけ順に頂点を並べる. 頂点 $v$ の位置を $\mathrm{id}_v$ とする. $\mathrm{id}$ の順では

- 各 heavy path の頂点は $\mathrm{head}$ から深い順に連続した位置に並ぶ.
- 各頂点 $v$ の部分木は区間 $[\mathrm{id}_v, \mathrm{id}_v + \mathrm{size}_v)$ に並ぶ（[オイラーツアー](../../graph/euler-tour/)と同じ）.

実装では 2 回の DFS で分解する.

1. 1 回目: $\mathrm{size}_v$、深さ $\mathrm{depth}_v$、親 $\mathrm{parent}_v$ を求め、隣接リストの先頭に $\mathrm{heavy}_v$ を置く.
2. 2 回目: 隣接リストの先頭から訪れて $\mathrm{id}_v$ を振り、$\mathrm{head}_w$ を「$w = \mathrm{heavy}_v$ なら $\mathrm{head}_v$、そうでなければ $w$」で決める.

## 4. LCA と Level Ancestor

### 4.1. LCA

:::note[問題]
根付き木 $T$ と 2 頂点 $u, v$ が与えられる. $u$ と $v$ の LCA を求めよ.
:::

$\mathrm{head}_u \ne \mathrm{head}_v$ の間、$\mathrm{head}$ の深い方（$u$ とする）を $\mathrm{parent}_{\mathrm{head}_u}$ に移す. $\mathrm{head}_u = \mathrm{head}_v$ になったら、$u$ と $v$ のうち浅い方が LCA である.

$\mathrm{head}$ の深い方の heavy path は LCA を含まない（LCA を含むなら、LCA の heavy path の $\mathrm{head}$ はもう一方の $\mathrm{head}$ 以下の深さになる）ので、移動しても LCA を飛び越えない. 移動のたびに light edge を 1 本上るので、系 3.2 より $O(\log N)$ 回で終わる.

### 4.2. Level Ancestor

:::note[問題]
根付き木 $T$、頂点 $v$、整数 $d$（$0 \le d \le \mathrm{depth}_v$）が与えられる. $v$ の祖先で深さ $d$ の頂点を求めよ.
:::

$\mathrm{depth}_{\mathrm{head}_v} > d$ の間 $v \gets \mathrm{parent}_{\mathrm{head}_v}$ とすると、求める頂点は $v$ と同じ heavy path 上にある. heavy path は連続して並んでいるので、答えは位置 $\mathrm{id}_v - (\mathrm{depth}_v - d)$ の頂点である.

## 5. パスクエリ

### 5.1. 頂点に値を置く場合

:::note[問題]
根付き木 $T$ と、各頂点の値（モノイドの元）が与えられる. 頂点 $u, v$ を結ぶパス上の頂点の値の積を求めよ. 演算は可換とする.
:::

頂点 $v$ の値を列の位置 $\mathrm{id}_v$ に置き、セグメント木を作る. $u$-$v$ パスの値の積は、4.1 節と同じように $\mathrm{head}$ の深い方を上りながら、通った heavy path の区間 $[\mathrm{id}_{\mathrm{head}_u}, \mathrm{id}_u]$ の積を掛けていけば求まる. 最後に同じ heavy path に入ったら、$u, v$ のうち浅い方を $u$ として区間 $[\mathrm{id}_u, \mathrm{id}_v]$ を掛ける. 系 3.2 より区間クエリは $O(\log N)$ 回である.

### 5.2. 辺に値を置く場合

:::note[問題]
根付き木 $T$ と、各辺の値（モノイドの元）が与えられる. 頂点 $u, v$ を結ぶパス上の辺の値の積を求めよ. 演算は可換とする.
:::

根以外の頂点 $v$ について、辺 $(\mathrm{parent}_v, v)$ の値を位置 $\mathrm{id}_v$ に置く.

- 異なる heavy path を上るときの区間 $[\mathrm{id}_{\mathrm{head}_u}, \mathrm{id}_u]$ には、$\mathrm{head}_u$ と $\mathrm{parent}_{\mathrm{head}_u}$ を結ぶ light edge が含まれる. $u$-$v$ パスはこの light edge を通るので、処理は 5.1 節と変わらない.
- 最後に同じ heavy path に入ったとき、浅い方の頂点 $u$ は LCA であり、位置 $\mathrm{id}_u$ の辺（LCA とその親を結ぶ辺）はパスに含まれない. よって区間 $[\mathrm{id}_u + 1, \mathrm{id}_v]$ を掛ける.

### 5.3. 非可換な演算

:::note[問題]
根付き木 $T$ と、各頂点の値（モノイドの元）が与えられる. 演算は可換とは限らない. 頂点 $u$ から頂点 $v$ へ向かうパス上の頂点の値を、$u$ 側から順に掛けた積を求めよ.
:::

文字列の連結、行列積、関数の合成のような非可換な演算では、パスを進む向きに沿って値を掛ける必要がある.

- セグメント木の各要素に、区間を左から右へ掛けた積 $\mathrm{forward}$ と右から左へ掛けた積 $\mathrm{reverse}$ を持たせる.
- 列は各 heavy path を浅い順に並べているので、$u$ 側から LCA へ上る区間では $\mathrm{reverse}$、LCA から $v$ 側へ下る区間では $\mathrm{forward}$ を使う.
- $u$ から LCA までの積 $L$ と LCA から $v$ までの積 $R$ を別々に持ち、最後に $L \cdot R$ を返す. LCA の値は $L$ と $R$ のどちらか一方にだけ含める.

## 6. 参考資料

- [重軽分解（HLD） - AtCoderInfo](https://info.atcoder.jp/entry/algorithm_lectures/heavy_light_decomposition)（light edge の本数の評価、LCA、Level Ancestor、頂点・辺のパスクエリ、非可換な演算）

## 7. コード

グラフ `G`（隣接リスト）と頂点数 `N` は入力済みとし、根を $0$ とする. 7.2 節以降は 7.1 節の変数を使う.

### 7.1. 分解（3 章）

- `parent[v]`, `depth[v]`, `subtree_size[v]`: 親（根は $-1$）・深さ・部分木の頂点数.
- `id[v]`: 3.2 節の並びでの $v$ の位置. `vertex[i]` はその逆写像.
- `head[v]`: $v$ が属する heavy path の $\mathrm{head}$.
- `G[v][0]` は $\mathrm{heavy}_v$ に並べ替えられる（$v$ が葉でなければ）.

```cpp title="HLD.cpp"
vector<int> subtree_size(N), depth(N), parent(N);
{
  // 部分木のサイズを求め、heavy child を G[v][0] に置く
  auto dfs = [&](auto& dfs, int v, int p) -> void {
    parent[v] = p;
    depth[v] = (p == -1 ? 0 : depth[p] + 1);
    subtree_size[v] = 1;

    // 先頭に親が来ていたら一番後ろに置く
    if (!G[v].empty() && G[v][0] == p) swap(G[v][0], G[v].back());
    for (int& w : G[v]) {
      if (w == p) continue;
      dfs(dfs, w, v);
      subtree_size[v] += subtree_size[w];
      // 先頭の子より大きければ先頭に置く
      if (subtree_size[w] > subtree_size[G[v][0]]) swap(G[v][0], w);
    }
  };
  dfs(dfs, 0, -1);
}

vector<int> vertex(N), id(N), head(N);
{
  int k = 0;
  auto dfs = [&](auto& dfs, int v, int p) -> void {
    id[v] = k;
    vertex[k++] = v;
    for (int w : G[v]) {
      if (w == p) continue;
      // heavy edge なら、子の head は親の head と一致する
      head[w] = (w == G[v][0] ? head[v] : w);
      dfs(dfs, w, v);
    }
  };
  dfs(dfs, 0, -1);
}
```

### 7.2. LCA と Level Ancestor（4 章）

- `lca(u, v)`: $u$ と $v$ の LCA.
- `level_ancestor(v, d)`: $v$ の祖先で深さ $d$ の頂点（$d \le \mathrm{depth}_v$）.

```cpp title="HLD_LCA.cpp"
auto lca = [&](int u, int v) -> int {
  while (head[u] != head[v]) {
    if (depth[head[u]] < depth[head[v]]) swap(u, v);
    u = parent[head[u]];
  }
  return depth[u] < depth[v] ? u : v;
};

auto level_ancestor = [&](int v, int d) -> int {
  assert(depth[v] >= d);
  while (depth[head[v]] > d) v = parent[head[v]];
  return vertex[id[v] - (depth[v] - d)];
};
```

### 7.3. 頂点のパスクエリ（5.1 節）

- `path_query(u, v)`: $u$-$v$ パス上の頂点の値の積. 演算は可換であること.
- 例は頂点の値の和. 頂点 `v` の値の更新は `seg.set(id[v], x)`.

```cpp title="HLD_path_vertex.cpp"
using S = long long;
S op(S a, S b) { return a + b; }
S e() { return 0; }

// main の中で
vector<S> A(N);  // 頂点の値
vector<S> B(N);  // id の順に並べ替える
for (int v = 0; v < N; v++) B[id[v]] = A[v];
segtree<S, op, e> seg(B);

auto path_query = [&](int u, int v) -> S {
  S ans = e();
  while (head[u] != head[v]) {
    // head が深い方を処理する
    if (depth[head[u]] < depth[head[v]]) swap(u, v);
    // head[u] から u は 1 本の heavy path
    ans = op(ans, seg.prod(id[head[u]], id[u] + 1));
    // light edge を 1 本上る
    u = parent[head[u]];
  }
  // 最後は同じ heavy path 上
  if (depth[u] > depth[v]) swap(u, v);
  ans = op(ans, seg.prod(id[u], id[v] + 1));
  return ans;
};
```

### 7.4. 辺のパスクエリ（5.2 節）

- `edge_value[v]`: 辺 $(\mathrm{parent}_v, v)$ の値. 根の値は使わない.
- `path_query(u, v)`: $u$-$v$ パス上の辺の値の積. $u = v$ なら単位元.

```cpp title="HLD_path_edge.cpp"
using S = long long;
S op(S a, S b) { return a + b; }
S e() { return 0; }

// main の中で
vector<S> edge_value(N);
vector<S> B(N, e());  // 辺の値を子側の頂点の位置に置く
for (int v = 0; v < N; v++) {
  if (parent[v] != -1) B[id[v]] = edge_value[v];
}
segtree<S, op, e> seg(B);

auto path_query = [&](int u, int v) -> S {
  S ans = e();
  while (head[u] != head[v]) {
    if (depth[head[u]] < depth[head[v]]) swap(u, v);
    // id[head[u]] には head[u] とその親を結ぶ light edge の値がある
    ans = op(ans, seg.prod(id[head[u]], id[u] + 1));
    u = parent[head[u]];
  }
  if (depth[u] > depth[v]) swap(u, v);
  // id[u] にあるのは LCA とその親を結ぶ辺なので除く
  ans = op(ans, seg.prod(id[u] + 1, id[v] + 1));
  return ans;
};
```

### 7.5. 非可換な演算のパスクエリ（5.3 節）

- `T`, `combine`, `identity`: 頂点に持たせる値の型・結合的な演算・単位元を問題に合わせて書く.
- `path_query(u, v)`: $u$ から $v$ へ進む順に頂点の値を掛けた積.
- `set_vertex(v, x)`: 頂点 $v$ の値を $x$ にする. 向きで値が変わる問題では `forward` と `reverse` を別々に設定する.

```cpp title="HLD_path_noncommutative.cpp"
using T = /* 頂点に持たせる値の型 */;
T combine(T a, T b) { /* 結合的な演算 */ }
T identity() { /* combine の単位元 */ }

struct S {
  T forward;  // 左端 -> 右端
  T reverse;  // 右端 -> 左端
};
S op(S a, S b) {
  return {combine(a.forward, b.forward), combine(b.reverse, a.reverse)};
}
S e() { return {identity(), identity()}; }

// main の中で
vector<T> A(N);
vector<S> B(N);
for (int v = 0; v < N; v++) B[id[v]] = {A[v], A[v]};
segtree<S, op, e> seg(B);

auto path_query = [&](int u, int v) -> T {
  T left = identity();   // 元の u -> LCA の積
  T right = identity();  // LCA -> 元の v の積
  while (head[u] != head[v]) {
    if (depth[head[u]] >= depth[head[v]]) {
      // 列は head[u] -> u の順なので reverse を使う
      S part = seg.prod(id[head[u]], id[u] + 1);
      left = combine(left, part.reverse);
      u = parent[head[u]];
    } else {
      // 列は head[v] -> v の順なので forward を使う
      S part = seg.prod(id[head[v]], id[v] + 1);
      right = combine(part.forward, right);
      v = parent[head[v]];
    }
  }
  if (depth[u] >= depth[v]) {
    // v が LCA. LCA の値は left に含める
    S part = seg.prod(id[v], id[u] + 1);
    left = combine(left, part.reverse);
  } else {
    // u が LCA. LCA の値は right に含める
    S part = seg.prod(id[u], id[v] + 1);
    right = combine(part.forward, right);
  }
  return combine(left, right);
};

auto set_vertex = [&](int v, T x) -> void { seg.set(id[v], {x, x}); };
```
