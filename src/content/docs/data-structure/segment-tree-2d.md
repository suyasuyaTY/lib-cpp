---
title: "二次元セグメント木"
status: verified
category: segment-tree
tags: [二次元]
sidebar:
  order: 6
---
## 1. 概要

:::note[問題]
可換モノイドの元を並べた $H \times W$ の 2 次元配列 $a$ が与えられる. 行番号を $h$（$0 \le h < H$）、列番号を $w$（$0 \le w < W$）とする. 次のクエリに答えよ.

- $h, w, v$ が与えられる. $a_{h, w} \leftarrow v$ とせよ.
- $h_1, h_2, w_1, w_2$ が与えられる. 長方形 $[h_1, h_2) \times [w_1, w_2)$ の要素の積を求めよ.
:::

$H \times W$ の 2 次元配列 $a$ に対して、**一点更新**と**長方形 $[h_1, h_2) \times [w_1, w_2)$ の総積**を行うデータ構造.
演算は**可換モノイド**であること.

| 関数 | 計算量 | 操作 |
| --- | --- | --- |
| （コンストラクタ） | $O(HW)$ | 構築 |
| `set` | $O(\log H \log W)$ | 一点更新 |
| `get` | $O(1)$ | 一点取得 |
| `prod` | $O(\log H \log W)$ | 長方形の積 |
| `prod(h1, h2, 0, W)` | $O(\log H)$ | 全幅の積 |
| `all_prod` | $O(1)$ | 全体の積 |
| — | $O(HW)$（要素数の約 4 倍） | メモリ |

座標が大きく点の数が少ないときは、点の座標でオフラインに圧縮する方法（領域木、[Wavelet Matrix](../../data-structure/wavelet-matrix-advanced/) など）を使う.

## 2. 前提知識

- [セグメント木](../../data-structure/segment-tree/)
- **可換モノイド**: モノイドで、さらに交換法則 $x \cdot y = y \cdot x$ を満たすもの. 

## 3. 2D Segtree

### 3.1. データの持ち方

$H, W$ 以上の最小の 2 冪を $H', W'$ とし、次のように記号を定める.

- 行方向のセグメント木のノード $i$ $(1 \le i < 2H')$ が表す行の区間を $I_i$ とする.
- 列方向のセグメント木のノード $j$ $(1 \le j < 2W')$ が表す列の区間を $J_j$ とする.

持つものは次の 1 つである.

- すべての組 $(i, j)$ についての長方形 $I_i \times J_j$ の積

  $$
  d_{i, j} = \prod_{(h, w) \in I_i \times J_j} a_{h, w}
  $$

$d$ は「行方向のセグメント木の各ノード $i$ に、行区間 $I_i$ を潰した列方向のセグメント木がぶら下がっている」と考えればよい.

2 次元配列 $d$ は $2H' \times 2W'$ なので、$\mathrm{id}(i, j) = i \cdot 2W' + j$ として長さ $4H'W'$ の 1 次元配列に詰める（$2W'$ が 1 行あたりの要素数）.

### 3.2. 構築

葉は $d_{H' + h, W' + w} = a_{h, w}$ である. 次の 2 段階で残りを埋める.

1. **縦方向**: 列の葉 $j \in [W', 2W')$ ごとに、行の内部ノード $i$ を下から $d_{i, j} = d_{2i, j} \cdot d_{2i+1, j}$ で計算する.
2. **横方向**: すべての行ノード $i \in [1, 2H')$ について、列の内部ノード $j$ を下から $d_{i, j} = d_{i, 2j} \cdot d_{i, 2j+1}$ で計算する.

1 で $d_{i, j}$（$j$ は葉）が「行区間 $I_i$ の列 $j$ の積」になり、2 でそれを列方向にまとめるので、すべての $d_{i, j}$ が定義どおりになる. 全体で $O(H'W') = O(HW)$ である.

### 3.3. 一点更新

$a_{h, w}$ を変えたとき値が変わるのは、行ノード $i$ が葉 $H' + h$ の祖先（自身を含む）で、かつ列ノード $j$ が葉 $W' + w$ の祖先であるような $d_{i, j}$ だけで、$O(\log H \log W)$ 個ある. 構築と同じ順に

1. 列の葉 $W' + w$ について、行の祖先 $i$ を下から計算し直す.
2. 行の葉 $H' + h$ とその祖先 $i$ それぞれについて、列の祖先 $j$ を下から計算し直す.

とすればよい.

### 3.4. 長方形の積

行の区間 $[h_1, h_2)$ を、セグメント木と同じように $O(\log H)$ 個の行ノードに分解する.
分解した行ノード $i$ それぞれについて、列の区間 $[w_1, w_2)$ を $O(\log W)$ 個の列ノードに分解し、$d_{i, j}$ を掛ける.
長方形は $O(\log H \log W)$ 個の互いに交わらない $I_i \times J_j$ に分けられるので、$O(\log H \log W)$ 個の $d_{i, j}$ の積が答えである.
演算は可換なので、行・列のどちらの分解でも、両端から取り出したノードの積を取り出した順に 1 つの変数に掛けてよい.

:::tip[全区間を取る軸を横方向にする]
一方の軸で常に全区間を取るなら、**全区間を取る軸が横方向になるように** 配列を持つと速い.

`prod(h1, h2, 0, W)` では、各行ノード $i$ について全幅 $[0,W)$ の積を列方向の根 $d_{i,1}$ から直接取得できる.
列 $[W,W')$ は単位元で埋めてあるため、$W$ が 2 冪でなくてもよい.
列区間を分解せずに済むので、計算量は $O(\log H)$ になる.

例えば、常に全行を取り、列区間 $[w_1,w_2)$ だけが変わるなら、配列を転置して `prod(w1, w2, 0, H)` と呼べば $O(\log W)$ で求められる.
:::

:::caution[可換性が必要]
長方形の要素をどの順番で掛けると決めても、ブロック $I_i \times J_j$ 単位の積からはその順番どおりの積を作れない.
例えば次の $2 \times 2$ の配列で、行優先の積 $p \cdot q \cdot s \cdot t$ を求めたいとする.

$$
\begin{pmatrix} p & q \\ s & t \end{pmatrix}
$$

列の区間で左右に分けると、左のブロックの積は $p \cdot s$、右のブロックの積は $q \cdot t$ である.
ブロック単位でしか掛けられないので、作れるのは $(p \cdot s) \cdot (q \cdot t)$ か $(q \cdot t) \cdot (p \cdot s)$ だけで、どちらも一般には $p \cdot q \cdot s \cdot t$ と一致しない.
:::

## 4. 参考資料

- [二次元セグメント木 - Nyaan's Library](https://nyaannyaan.github.io/library/data-structure-2d/2d-segment-tree.hpp.html)（コードの元にした実装. `id(h, w)` による 1 次元配列への詰め方、構築・更新・取得の方法. CC0-1.0）
- [Segment Tree - cp-algorithms](https://cp-algorithms.com/data_structures/segment_tree.html)（"Generalization to higher dimensions" の節: 2 次元セグメント木の考え方と計算量、座標圧縮版）
- [Segtree - AtCoder Library](https://atcoder.github.io/ac-library/production/document_ja/segtree.html)（テンプレート引数 `S`, `op`, `e` のインターフェース）

## 5. コード

- `segtree2d<S, op, e>`: 可換モノイド $(S, \mathrm{op}, e)$ の 2 次元配列を管理する.
- `segtree2d(H, W)`: $H \times W$ で全要素 `e()` に初期化する. $O(HW)$.
- `segtree2d(v)`: 2 次元配列 `v`（各行の長さは等しい）で初期化する. $O(HW)$.
- `set(h, w, v)`: $a_{h, w} \leftarrow v$. $O(\log H \log W)$.
- `get(h, w)`: $a_{h, w}$ を返す. $O(1)$.
- `prod(h1, h2, w1, w2)`: $[h_1, h_2) \times [w_1, w_2)$ の全要素の積を返す. 空なら `e()`. $O(\log H \log W)$. 全幅（`w1 == 0 && w2 == W`）なら $O(\log H)$.
- `all_prod()`: 全要素の積を返す. $O(1)$.

```cpp title="segtree2d.cpp"
template <class S, S (*op)(S, S), S (*e)()>
struct segtree2d {
  // H × W で全要素 e() に初期化する. O(HW)
  segtree2d(int H = 0, int W = 0) : segtree2d(vector<vector<S>>(H, vector<S>(W, e()))) {}

  // 2 次元配列 v で初期化する. O(HW)
  segtree2d(const vector<vector<S>>& v) : H(v.size()), W(v.empty() ? 0 : v[0].size()) {
    size_h = size_w = 1;
    while (size_h < H) size_h <<= 1;
    while (size_w < W) size_w <<= 1;
    d.assign(4 * size_h * size_w, e());
    for (int h = 0; h < H; h++)
      for (int w = 0; w < W; w++) d[id(size_h + h, size_w + w)] = v[h][w];
    // 縦方向: 列 j (葉) ごとに行のセグメント木を作る
    for (int j = size_w; j < 2 * size_w; j++)
      for (int i = size_h - 1; i >= 1; i--) d[id(i, j)] = op(d[id(2 * i, j)], d[id(2 * i + 1, j)]);
    // 横方向: 行ノード i ごとに列のセグメント木を作る
    for (int i = 1; i < 2 * size_h; i++)
      for (int j = size_w - 1; j >= 1; j--) d[id(i, j)] = op(d[id(i, 2 * j)], d[id(i, 2 * j + 1)]);
  }

  // a[h][w] <- v. O(log H log W)
  void set(int h, int w, S v) {
    assert(0 <= h && h < H && 0 <= w && w < W);
    int i = size_h + h, j = size_w + w;
    d[id(i, j)] = v;
    for (int k = i >> 1; k >= 1; k >>= 1) d[id(k, j)] = op(d[id(2 * k, j)], d[id(2 * k + 1, j)]);
    for (; i >= 1; i >>= 1)
      for (int k = j >> 1; k >= 1; k >>= 1) d[id(i, k)] = op(d[id(i, 2 * k)], d[id(i, 2 * k + 1)]);
  }

  // a[h][w] を返す. O(1)
  S get(int h, int w) const {
    assert(0 <= h && h < H && 0 <= w && w < W);
    return d[id(size_h + h, size_w + w)];
  }

  // [h1, h2) × [w1, w2) の全要素の積を返す. 空なら e(). O(log H log W)
  S prod(int h1, int h2, int w1, int w2) const {
    assert(0 <= h1 && h1 <= h2 && h2 <= H);
    assert(0 <= w1 && w1 <= w2 && w2 <= W);
    S res = e();
    h1 += size_h, h2 += size_h;
    for (; h1 < h2; h1 >>= 1, h2 >>= 1) {
      if (h1 & 1) res = op(res, inner_prod(h1++, w1, w2));
      if (h2 & 1) res = op(res, inner_prod(--h2, w1, w2));
    }
    return res;
  }

  // 全要素の積を返す. O(1)
  S all_prod() const { return d[id(1, 1)]; }

 private:
  int H, W, size_h, size_w;  // size_h, size_w は H, W 以上の最小の 2 冪
  vector<S> d;       // d[id(i, j)]: 行ノード i の区間 × 列ノード j の区間の積

  int id(int i, int j) const { return i * 2 * size_w + j; }

  // 行ノード i について、列 [w1, w2) の積を返す
  S inner_prod(int i, int w1, int w2) const {
    if (w1 == 0 && w2 == W) return d[id(i, 1)];
    S res = e();
    w1 += size_w, w2 += size_w;
    for (; w1 < w2; w1 >>= 1, w2 >>= 1) {
      if (w1 & 1) res = op(res, d[id(i, w1++)]);
      if (w2 & 1) res = op(res, d[id(i, --w2)]);
    }
    return res;
  }
};
```
