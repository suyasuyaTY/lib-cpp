---
title: "重心分解"
category: tree
tags: [分割統治]
sidebar:
  order: 12
---
## 1. 概要

:::note[問題]
頂点数 $N$ の木 $T$ が与えられる. 頂点のペア $(u, v)$ すべてについて、$u$-$v$ パスについての値を集計せよ（例: 辺数が $K$ のパスの個数を求めよ）.
:::

木の重心を取り除いて部分木に分け、各部分木で同じことを再帰的に繰り返す分割統治. 木の頂点のペアやパスについての集計を、「重心 $c$ を通るパス」に限った集計の $O(\log N)$ 段の繰り返しに直せる.

| 処理 | 計算量 |
| --- | --- |
| 重心を 1 つ求める（3.1 節） | $O(N)$ |
| 重心分解（3.2 節） | $O(N \log N)$（各段の処理が部分木の頂点数に線形のとき） |

## 2. 前提知識

- 木と DFS、部分木の頂点数を求める木 DP.

## 3. 重心分解

### 3.1. 重心

:::note[問題]
頂点数 $N$ の木 $T$ が与えられる. $T$ から取り除いたときにできる各部分木の頂点数がすべて $\lfloor N/2 \rfloor$ 以下になる頂点を 1 つ求めよ.
:::

頂点数 $N$ の木 $T$ の頂点 $c$ について、$T$ から $c$ を取り除いてできる各部分木の頂点数がすべて $\lfloor N/2 \rfloor$ 以下のとき、$c$ を $T$ の**重心**という.

:::note[定理 3.1]
重心は必ず存在し、1 個または 2 個である.
:::

<details><summary>証明</summary>

**存在.** 任意の頂点 $v$ から始め、$v$ を取り除いてできる部分木のうち頂点数が $\lfloor N/2 \rfloor$ を超えるもの $T'$ があれば、$v$ の隣接頂点のうち $T'$ に含まれる頂点 $w$ へ移る. $w$ を取り除いてできる部分木のうち $v$ を含むものの頂点数は $N - |T'| < N/2$ なので、$w$ からは $v$ へ戻らない. 移動するたびに $T'$ の頂点数は真に減るので、移動はいつか止まり、止まった頂点が重心である.

**個数.** 重心 $c_1 \ne c_2$ があるとする. $c_1$ を取り除いてできる部分木のうち $c_2$ を含むものを $T_2$、$c_2$ を取り除いてできる部分木のうち $c_1$ を含むものを $T_1$ とする. $T_2$ に含まれない頂点 $x$ から $c_2$ へのパスは $c_1$ を通るので $x \in T_1$ であり、$T_1 \cup T_2$ は全頂点を覆う. したがって $|T_1| + |T_2| = N + |T_1 \cap T_2|$ である. 一方 $|T_1|, |T_2| \le N/2$ なので $|T_1| + |T_2| \le N$ であり、$T_1 \cap T_2 = \emptyset$ となる. $c_1$-$c_2$ パスの端点以外の頂点は $T_1 \cap T_2$ に含まれるので、$c_1$-$c_2$ パスに端点以外の頂点はなく、$c_1$ と $c_2$ は隣接する. 3 個以上の重心があれば互いに隣接して閉路ができ、木であることに矛盾する.

</details>

根を決めて各頂点 $v$ の部分木の頂点数 $\mathrm{size}_v$ を求めると、$v$ を取り除いてできる部分木は「$v$ の各子 $w$ の部分木（頂点数 $\mathrm{size}_w$）」と「親側（頂点数 $N - \mathrm{size}_v$）」である. 各部分木の頂点数がすべて $\lfloor N/2 \rfloor$ 以下かを調べれば、$O(N)$ で重心が求まる.

#### コード

グラフ `G`（隣接リスト）と頂点数 `N` は入力済みとする.

- `centroids`: $T$ の重心（1 個または 2 個）.

```cpp title="centroid.cpp"
vector<int> subtree_size(N);
vector<int> centroids;

auto dfs = [&](auto &dfs, int v, int p) -> void {
  subtree_size[v] = 1;
  bool is_centroid = true;
  for (int w : G[v]) {
    if (w == p) continue;
    dfs(dfs, w, v);
    if (subtree_size[w] > N / 2) is_centroid = false;
    subtree_size[v] += subtree_size[w];
  }
  if (N - subtree_size[v] > N / 2) is_centroid = false;
  if (is_centroid) centroids.push_back(v);
};
dfs(dfs, 0, -1);
```

### 3.2. 重心分解

木 $T$ について、次の手続きを行う.

1. $T$ の重心 $c$ を求める.
2. $c$ に関する処理を行う（例: $c$ を通るパスの集計）.
3. $c$ を取り除く.
4. $c$ を取り除いてできた各部分木について、1 から再帰的に繰り返す.

:::note[定理 3.2]
再帰の深さは $O(\log N)$ である. 2 の処理に部分木の頂点数に線形の時間がかかるとき、全体の計算量は $O(N \log N)$ である.
:::

<details><summary>証明</summary>

重心の定義から、再帰で 1 段深くなるたびに木の頂点数は半分以下になる. よって深さは $\lfloor \log_2 N \rfloor + 1$ 以下である. 同じ深さの段で処理する木は互いに頂点を共有しないので、各段の処理は合計 $O(N)$ である.

</details>

木の頂点のペア $(u, v)$ についての集計は、$u$-$v$ パスが通る重心のうち最初に選ばれたもの $c$ で 1 回だけ数えられる. $c$ では、$u$-$v$ パスを $u$-$c$ パスと $c$-$v$ パスに分けて集計できる.

#### コード

グラフ `G`（隣接リスト）と頂点数 `N` は入力済みとする.

- `decompose(v)`: $v$ を含む（取り除かれていない頂点からなる）部分木を重心分解する.
- `removed[v]`: $v$ が既に重心として取り除かれたか. 部分木の探索では取り除かれた頂点を通らない.
- 「`centroid` に関する処理」の位置に、`centroid` を通るパスの集計などを書く.

```cpp title="centroid_decomposition.cpp"
vector<int> subtree_size(N);
vector<bool> removed(N);

auto calc_size = [&](auto &calc_size, int v, int p) -> int {
  subtree_size[v] = 1;
  for (int w : G[v]) {
    if (w == p || removed[w]) continue;
    subtree_size[v] += calc_size(calc_size, w, v);
  }
  return subtree_size[v];
};

// 子側に頂点数が tree_size / 2 を超える部分木があればそちらへ進む.
// 進んできた頂点の親側の頂点数は tree_size / 2 未満なので調べなくてよい.
auto find_centroid = [&](auto &find_centroid, int v, int p, int tree_size) -> int {
  for (int w : G[v]) {
    if (w == p || removed[w]) continue;
    if (subtree_size[w] > tree_size / 2) {
      return find_centroid(find_centroid, w, v, tree_size);
    }
  }
  return v;
};

auto decompose = [&](auto &decompose, int v) -> void {
  int tree_size = calc_size(calc_size, v, -1);
  int centroid = find_centroid(find_centroid, v, -1, tree_size);

  // centroid に関する処理
  // ...

  removed[centroid] = true;
  for (int w : G[centroid]) {
    if (removed[w]) continue;
    decompose(decompose, w);
  }
};

decompose(decompose, 0);
```

## 4. 参考資料

- [ツリーの重心分解 (木の重心分解) の図解 - Qiita](https://qiita.com/drken/items/4b4c3f1824339b090202)（重心の存在と求め方、重心分解の手順）
- [Centroid Decomposition · USACO Guide](https://usaco.guide/plat/centroid)（再帰の深さ $O(\log N)$ の評価）
