---
title: "LCA（最小共通祖先）"
category: tree
tags: [共通祖先]
sidebar:
  order: 10
---
## 1. 概要

:::note[問題]
頂点数 $N$ の根付き木 $T$ が与えられる. $T$ は変化しない. 次のクエリに $O(1)$ 時間で答えよ.

- $u, v$ が与えられる. $u$ と $v$ の最小共通祖先（LCA）を求めよ.
:::

オイラーツアーで木を長さ $2N-1$ の列に直し、区間の深さ最小の頂点を[スパーステーブル](../../data-structure/sparse-table/)で求める.

| 関数 | 計算量 | 操作 |
| --- | --- | --- |
| （コンストラクタ） | $O(N \log N)$ 時間・空間 | 構築 |
| `query` | $O(1)$ | $u, v$ の LCA |

LCA の求め方は他にもあり、用途で使い分ける.

| 方法 | 前計算 | クエリ |
| --- | --- | --- |
| オイラーツアー + スパーステーブル（この記事） | $O(N \log N)$ | $O(1)$ |
| [ダブリング](../../data-structure/doubling/) | $O(N \log N)$ | $O(\log N)$ |
| [重軽分解](../../graph/heavy-light-decomposition/) | $O(N)$ | $O(\log N)$ |

## 2. 前提知識

- [オイラーツアー](../../graph/euler-tour/)
- [スパーステーブル](../../data-structure/sparse-table/): $\min$ のような冪等な演算の区間積を $O(1)$ で求める.

## 3. オイラーツアーによる LCA

### 3.1. 頂点のオイラーツアー

根 $r$ から DFS し、頂点 $v$ を訪れたときと、$v$ の子の探索から $v$ に戻ってきたときに、$v$ を列 $\mathrm{tour}$ の末尾へ追加する. 各辺を下るときと上るときに 1 回ずつ頂点が追加されるので、$\mathrm{tour}$ の長さは $1 + 2(N-1) = 2N-1$ である.

$\mathrm{tour}$ に $v$ が初めて現れる位置を $\mathrm{in}_v$、頂点 $x$ の深さを $\mathrm{depth}_x$ とする.

### 3.2. 区間の深さ最小の頂点

:::note[性質]
$\mathrm{in}_u \le \mathrm{in}_v$ とする. $\mathrm{tour}$ の区間 $[\mathrm{in}_u, \mathrm{in}_v]$ に現れる頂点のうち深さが最小の頂点は、$u$ と $v$ の LCA である.
:::

<details><summary>証明</summary>

$u$ と $v$ の LCA を $c$ とする. $c$ の部分木の探索中に $\mathrm{tour}$ へ追加されるのは $c$ の部分木の頂点だけで、$u$ と $v$ はどちらも $c$ の部分木に含まれる. したがって区間 $[\mathrm{in}_u, \mathrm{in}_v]$ の頂点はすべて $c$ の部分木に含まれ、深さは $\mathrm{depth}_c$ 以上である.

$u = c$ なら $u$ 自身が区間に含まれる. $u \ne c$ なら、$u$ と $v$ は $c$ の異なる子 $c_1, c_2$ の部分木に含まれ、DFS は $c_1$ の部分木を探索し終えて $c$ に戻り（このとき $c$ が追加される）、その後 $c_2$ の部分木に入る. よって区間に $c$ が現れる.

</details>

区間の深さ最小の頂点は、深さを比べる $\min$ で求まる. $\min$ は冪等なので、スパーステーブルで $O(1)$ で求められる.

## 4. 参考資料

- [オイラーツアーテクニック - AtCoderInfo](https://info.atcoder.jp/entry/algorithm_lectures/euler_tour_technique)（オイラーツアーとスパーステーブルによる LCA）
- [Lowest Common Ancestor - O(sqrt(N)) and O(log N) with O(N) preprocessing | cp-algorithms](https://cp-algorithms.com/graph/lca.html)（LCA を区間最小値に帰着する方法）

## 5. コード

### 5.1. オイラーツアーの構築（3.1 節）

- `v_tour`: 頂点のオイラーツアー（長さ $2N-1$）.
- `depth_tour[i]`: `v_tour[i]` の深さ.
- `v_in[v]`: `v_tour` に `v` が初めて現れる位置.

```cpp title="lca_tour.cpp"
vector<int> v_tour, depth_tour, v_in(N);
{
  auto dfs = [&](auto &dfs, int v, int p, int d) -> void {
    v_in[v] = ssize(v_tour);
    v_tour.push_back(v);
    depth_tour.push_back(d);
    for (int w : G[v]) {
      if (w == p) continue;
      dfs(dfs, w, v, d + 1);
      v_tour.push_back(v);
      depth_tour.push_back(d);
    }
  };
  dfs(dfs, 0, -1, 0);
}
```

### 5.2. LCA（3.2 節）

- `lca(v_tour, depth_tour, v_in)`: 5.1 節の配列から構築する. 配列は参照で持つので、`lca` より長く生存させること.
- `query(u, v)`: $u$ と $v$ の LCA を返す.

```cpp title="lca.cpp"
struct lca {
  int n;
  vector<int> log_table;
  vector<vector<int>> st;  // v_tour の index を持つ
  const vector<int>& v_tour;
  const vector<int>& depth_tour;
  const vector<int>& v_in;

  lca(const vector<int>& v_tour,
      const vector<int>& depth_tour,
      const vector<int>& v_in)
      : v_tour(v_tour), depth_tour(depth_tour), v_in(v_in) {
    n = v_tour.size();

    log_table.assign(n + 1, 0);
    for (int i = 2; i <= n; i++) {
      log_table[i] = log_table[i / 2] + 1;
    }

    int K = log_table[n] + 1;
    st.assign(K, vector<int>(n));

    for (int i = 0; i < n; i++) {
      st[0][i] = i;
    }

    for (int k = 1; k < K; k++) {
      for (int i = 0; i + (1 << k) <= n; i++) {
        int a = st[k - 1][i];
        int b = st[k - 1][i + (1 << (k - 1))];
        st[k][i] = (depth_tour[a] <= depth_tour[b] ? a : b);
      }
    }
  }

  int query(int u, int v) {
    int l = v_in[u];
    int r = v_in[v];
    if (l > r) swap(l, r);

    int k = log_table[r - l + 1];
    int a = st[k][l];
    int b = st[k][r - (1 << k) + 1];
    return v_tour[depth_tour[a] <= depth_tour[b] ? a : b];
  }
};
```
