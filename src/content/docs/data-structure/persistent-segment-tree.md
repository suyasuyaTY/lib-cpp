---
title: "永続セグメント木"
status: unverified
category: segment-tree
tags: [永続化]
sidebar:
  order: 4
---
## 1. 概要

:::note[問題]
モノイドの元の列 $a_0, \dots, a_{N-1}$ が与えられる. はじめの列をバージョン $0$ とする. 次のクエリをオンラインで処理せよ.

- 既存のバージョン $t$ と $p, x$ が与えられる. バージョン $t$ で $a_p \leftarrow x$ とした列を、新しいバージョンとして作れ（バージョン $t$ は残す）.
- 既存のバージョン $t$ と $l, r$ が与えられる. バージョン $t$ の $a_l \cdot a_{l+1} \cdots a_{r-1}$ を求めよ.
- 既存のバージョン $s,t$ と $l,r$ が与えられる. バージョン $t$ の区間 $[l,r)$ をバージョン $s$ の同じ区間で置き換えた列を、新しいバージョンとして作れ.
:::

更新のたびに古い状態を捨てずに残し、**過去のすべてのバージョン**に対して取得や更新ができるセグメント木.
過去のバージョンを更新すると、更新したバージョンから分岐した新しいバージョンができる（完全永続）.
各バージョンは根のノード番号で表し、更新は「新しいバージョンの根」を返す.

列の長さを $N$、更新回数を $Q$ とする.

| 関数 | 計算量 | 操作 |
| --- | --- | --- |
| `build` | 時間・メモリ $O(N)$ | 構築 |
| `set` | 時間・メモリ $O(\log N)$ | 一点更新（新しいバージョンを作る） |
| `copy` | 時間・メモリ $O(\log N)$ | 区間のコピー（新しいバージョンを作る） |
| `get` | $O(\log N)$ | 一点取得 |
| `prod` | $O(\log N)$ | 区間積 |
| `all_prod` | $O(1)$ | 全体の積 |
| — | $O(N + Q \log N)$ | 全体のメモリ |

すべてのバージョンを配列で保存すると、更新ごとに時間・メモリとも $O(N)$ かかる. 永続セグメント木では、変化した $O(\log N)$ 個のノードだけを作り直し、変化していないノードを古いバージョンと共有する.

典型的な使い方は次のとおり.

- **過去のバージョンへのクエリ**: 「$k$ 回目の更新直後の列の区間積」や「過去のバージョンを書き換えて分岐させる」をオンラインで処理する.
- **区間の $k$ 番目に小さい値**（4 章）: 列の区間 $[l, r)$ を取り出して昇順に並べたときの $k$ 番目を、クエリごとに $O(\log N)$ で答える.
- **区間のコピー**（5 章）: あるバージョンの区間 $[l, r)$ を、別のバージョンの同じ位置に貼り付ける.

区間加算などの区間作用も扱う場合は、[永続遅延セグメント木](../../data-structure/persistent-lazy-segment-tree/)を使う.

## 2. 前提知識

- [セグメント木](../../data-structure/segment-tree/)

## 3. 永続セグメント木

### 3.1. データの持ち方

配列で $k$ の子を $2k, 2k + 1$ とする通常の実装ではなく、各ノードが**子のノード番号**を持つ形（再帰的なセグメント木）にする.
ノード $v$ は区間 $[l, r)$ を表し、次を持つ. $m = \lfloor (l + r) / 2 \rfloor$ とする.

- $\mathrm{val}_v$: 区間 $[l, r)$ の積
- $\mathrm{lch}_v$: 区間 $[l, m)$ を表す左の子のノード番号
- $\mathrm{rch}_v$: 区間 $[m, r)$ を表す右の子のノード番号

一度作ったノードは**二度と書き換えない**. するとバージョンは根のノードで決まり、根からたどれる部分木が、根が表すバージョンのセグメント木そのものになる. 区間積・一点取得は、指定したバージョンの根から通常のセグメント木と同じように探索すればよい.

### 3.2. パスコピーによる更新

バージョン $t$ で $a_p \leftarrow x$ としたとき、値が変わるのは葉 $p$ から根までのパス上の $\lceil \log_2 N \rceil + 1$ 個のノードだけである.
そこで、葉 $p$ から根までのパス上のノードだけを**複製して新しく作る**.

- 葉 $p$ の複製は値 $x$ を持つ.
- パス上のノード $v$ の複製は、パス側の子には複製した新しい子を、パスでない側の子には $v$ の子（古いノード）をそのまま指し、値を $\mathrm{op}(\mathrm{val}_{\text{左}}, \mathrm{val}_{\text{右}})$ で計算し直す.
- 根の複製が新しいバージョンの根になる.

古いノードは書き換えていないので、バージョン $t$ はそのまま残る. 新しいバージョンの部分木は、パス上では新しいノードを使い、パスの外では古いノードを共有している.
1 回の更新で作るノードは $O(\log N)$ 個なので、時間・メモリとも $O(\log N)$ である.

### 3.3. コード

- `persistent_segtree<S, op, e>`: モノイド $(S, \mathrm{op}, e)$ の列の、複数のバージョンを管理する. バージョンは根のノード番号（`int`）で表す.
- `persistent_segtree(n)`: 長さ $n$ の列を扱う. まだバージョンはない.
- `build(v)`: 列 `v` のバージョンを作り、その根を返す. $O(n)$.
- `build()`: 全要素 `e()` のバージョンを作り、その根を返す. $O(n)$.
- `set(root, p, x)`: バージョン `root` で $a_p \leftarrow x$ としたバージョンを作り、その根を返す. `root` は変わらない. $O(\log n)$.
- `copy(s, t, l, r)`（5 章）: $[l, r)$ の中をバージョン `s`、$[l, r)$ の外をバージョン `t` からとったバージョンを作り、その根を返す. `s`, `t` は変わらない. $O(\log n)$.
- `get(root, p)`: バージョン `root` の $a_p$ を返す. $O(\log n)$.
- `prod(root, l, r)`: バージョン `root` の $\mathrm{op}(a_l, \dots, a_{r-1})$ を返す. $l = r$ なら `e()`. $O(\log n)$.
- `all_prod(root)`: バージョン `root` の全要素の積を返す. $O(1)$.
- `value(v)`, `left(v)`, `right(v)`: ノード $v$ の値・左の子・右の子（葉なら $-1$）. ノード $v$ が $[l, r)$ を表すとき、子は $m = \lfloor (l + r) / 2 \rfloor$ で分けた $[l, m)$、$[m, r)$ を表す. 木の上を自分で降りるとき（4.5 節）に使う.

```cpp title="persistent_segtree.cpp"
template <class S, S (*op)(S, S), S (*e)()>
struct persistent_segtree {
  // 長さ n の列を扱う（まだバージョンはない）
  persistent_segtree(int n = 0) : _n(n) {}

  // 列 v を初期値とするバージョンを作り、その根を返す. O(n)
  int build(const vector<S>& v) {
    assert((int)v.size() == _n);
    if (_n == 0) return new_node(e(), -1, -1);
    return build(v, 0, _n);
  }

  // 全要素 e() のバージョンを作り、その根を返す. O(n)
  int build() { return build(vector<S>(_n, e())); }

  // バージョン root で a[p] <- x としたバージョンの根を返す（root は変わらない）. O(log n)
  int set(int root, int p, S x) {
    assert(0 <= p && p < _n);
    return set(root, 0, _n, p, x);
  }

  // [l, r) の中をバージョン s、外をバージョン t からとったバージョンの根を返す. O(log n)
  int copy(int s, int t, int l, int r) {
    assert(0 <= l && l <= r && r <= _n);
    if (l == r) return t;
    return copy(s, t, 0, _n, l, r);
  }

  // バージョン root の a[p] を返す. O(log n)
  S get(int root, int p) const {
    assert(0 <= p && p < _n);
    int l = 0, r = _n, v = root;
    while (r - l > 1) {
      int m = (l + r) / 2;
      if (p < m) v = lch[v], r = m;
      else v = rch[v], l = m;
    }
    return val[v];
  }

  // バージョン root の op(a[l], ..., a[r - 1]) を返す. l == r なら e(). O(log n)
  S prod(int root, int l, int r) const {
    assert(0 <= l && l <= r && r <= _n);
    if (l == r) return e();
    return prod(root, 0, _n, l, r);
  }

  // バージョン root の全要素の積を返す. O(1)
  S all_prod(int root) const { return _n == 0 ? e() : val[root]; }

  // ノードの情報（木の上の二分探索を自分で書くとき用）
  S value(int v) const { return val[v]; }
  int left(int v) const { return lch[v]; }
  int right(int v) const { return rch[v]; }
  int size() const { return _n; }
  int node_count() const { return val.size(); }

 private:
  int _n;
  vector<S> val;         // ノードが表す区間の積
  vector<int> lch, rch;  // 子のノード番号（葉なら -1）

  int new_node(S x, int a, int b) {
    val.push_back(x);
    lch.push_back(a);
    rch.push_back(b);
    return (int)val.size() - 1;
  }

  // ノード番号を返す. 作るノードは区間 [l, r) を表す
  int build(const vector<S>& v, int l, int r) {
    if (r - l == 1) return new_node(v[l], -1, -1);
    int m = (l + r) / 2;
    int a = build(v, l, m), b = build(v, m, r);
    return new_node(op(val[a], val[b]), a, b);
  }

  // パスコピー: 根から葉 p までのノードだけを作り直し、他の子は共有する
  int set(int v, int l, int r, int p, S x) {
    if (r - l == 1) return new_node(x, -1, -1);
    int m = (l + r) / 2;
    int a = lch[v], b = rch[v];
    if (p < m) a = set(a, l, m, p, x);
    else b = set(b, m, r, p, x);
    return new_node(op(val[a], val[b]), a, b);
  }

  // ノード vs, vt はどちらも区間 [l, r) を表す
  int copy(int vs, int vt, int l, int r, int ql, int qr) {
    if (qr <= l || r <= ql || vs == vt) return vt;
    if (ql <= l && r <= qr) return vs;
    int m = (l + r) / 2;
    int a = copy(lch[vs], lch[vt], l, m, ql, qr);
    int b = copy(rch[vs], rch[vt], m, r, ql, qr);
    return new_node(op(val[a], val[b]), a, b);
  }

  S prod(int v, int l, int r, int ql, int qr) const {
    if (ql <= l && r <= qr) return val[v];
    int m = (l + r) / 2;
    if (qr <= m) return prod(lch[v], l, m, ql, qr);
    if (m <= ql) return prod(rch[v], m, r, ql, qr);
    return op(prod(lch[v], l, m, ql, qr), prod(rch[v], m, r, ql, qr));
  }
};
```

使用例（区間のコピー: 区間 $[l, r)$ だけを $k$ 回目の更新直後の状態に戻す）:

```cpp
// root[i]: i 回目の更新直後のバージョン, cur: 最新のバージョン
cur = seg.copy(root[k], cur, l, r);
```

## 4. 区間の $k$ 番目に小さい値

### 4.1. 問題

:::note[問題]
長さ $N$ の整数列 $A = (A_0, \dots, A_{N-1})$ が与えられる. $A$ は変化しない. 次のクエリに $Q$ 個答えよ.

- $l, r, k$（$0 \le k < r - l$）が与えられる. $A_l, A_{l+1}, \dots, A_{r-1}$ を昇順に並べた列を $B$ とするとき、$B_k$（0-indexed）を求めよ.
:::

クエリごとに区間を取り出してソートすると $O(N \log N)$ かかる. 永続セグメント木を使うと、前計算 $O(N \log N)$、クエリごとに $O(\log N)$ でオンラインに答えられる.
（同じことは [Wavelet Matrix](../../data-structure/wavelet-matrix/) でもできる.）

### 4.2. 接頭辞ごとの出現回数をバージョンとして持つ

$A$ の値を座標圧縮して $0, \dots, V - 1$ にする（$V \le N$）.
長さ $V$ の列のバージョン $S_0, S_1, \dots, S_N$ を次のように作る.

- $S_0$ は全要素 $0$.
- $S_{i+1}$ は $S_i$ の位置 $A_i$ に $1$ を足したもの（一点更新 1 回）.

値が $[x, y)$ に入る要素の個数は、$S_r$ と $S_l$ の区間和の差 $\mathrm{prod}(S_r, x, y) - \mathrm{prod}(S_l, x, y)$ で求まる.

### 4.3. 2 つのバージョンを同時に降りる

$B_k$ は「値が $[0, y)$ に入る要素が $k + 1$ 個以上になる最小の $y$」から $1$ を引いた値である. $y$ を二分探索して毎回 `prod` を呼ぶと $O(\log^2 V)$ かかる.

$S_l$ と $S_r$ は同じ長さの列のセグメント木なので形が同じで、根から同じ道順でたどったノードは同じ値域 $[lo, hi)$ を表す. $S_l$ 側のノードを $u_l$、$S_r$ 側のノードを $u_r$ とし、根から始めて次を葉に着くまで繰り返す. $mid = \lfloor (lo + hi) / 2 \rfloor$ とする.

1. 値が $[lo, mid)$ に入る要素の個数 $c = \mathrm{val}_{\mathrm{lch}(u_r)} - \mathrm{val}_{\mathrm{lch}(u_l)}$ を求める.
2. $k < c$ なら、$B_k$ は $[lo, mid)$ に入る. $u_l, u_r$ をそれぞれの左の子に進める.
3. $k \ge c$ なら、$B_k$ は $[mid, hi)$ に入る. $[lo, mid)$ の $c$ 個を飛ばすので $k \leftarrow k - c$ とし、$u_l, u_r$ をそれぞれの右の子に進める.

着いた葉の値（座標圧縮前の値に戻したもの）が答えである. 木の深さ分しか進まないので $O(\log V)$ である.

### 4.4. 木のパス上の $k$ 番目

:::note[問題]
$N$ 頂点の根付き木が与えられ、各頂点 $v$ に値 $A_v$ がある. 次のクエリに答えよ.

- $u, v, k$ が与えられる. 頂点 $u$ と頂点 $v$ を結ぶパス上の値のうち、$k$ 番目（0-indexed）に小さい値を求めよ.
:::

木のパスの場合も、列の場合と同じようにできる.

頂点 $v$ のバージョン $S_v$ を「根から $v$ までのパス上の値の出現回数」とする. $S_v$ は親 $p$ のバージョン $S_p$ の位置 $A_v$ に $1$ を足して作れる（根の親のバージョンは全要素 $0$ とする）.
$u$ と $v$ の最小共通祖先を $w$、$w$ の親を $p$ とすると、パス $u$–$v$ 上の値の出現回数は $S_u + S_v - S_w - S_p$ になる.
4.3 節と同じように 4 つのバージョン $S_u, S_v, S_w, S_p$ の根から同時に降り、左の子の値を $+, +, -, -$ で足し合わせたものを $c$ とすればよい.

### 4.5. コード

3.3 節の `persistent_segtree` を使う. $A_i$ は $0, \dots, V - 1$ に座標圧縮済みとする.

- `kth_smallest(l, r, k)`: $A_l, \dots, A_{r-1}$ を昇順に並べたときの $k$ 番目（0-indexed）の値（座標圧縮後）を返す. $0 \le k < r - l$. $O(\log V)$.

```cpp title="range_kth_smallest.cpp"
int op(int a, int b) { return a + b; }
int e() { return 0; }

persistent_segtree<int, op, e> seg(V);
vector<int> root(N + 1);  // root[i]: A[0], ..., A[i - 1] の値ごとの出現回数
root[0] = seg.build();
for (int i = 0; i < N; i++) {
  root[i + 1] = seg.set(root[i], A[i], seg.get(root[i], A[i]) + 1);
}

// 2 つのバージョン root[l], root[r] を同時に降りる. O(log V)
auto kth_smallest = [&](int l, int r, int k) {
  int ul = root[l], ur = root[r];
  int lo = 0, hi = seg.size();  // ul, ur が表す値域 [lo, hi)
  while (hi - lo > 1) {
    int mid = (lo + hi) / 2;
    int c = seg.value(seg.left(ur)) - seg.value(seg.left(ul));  // [l, r) 内で値が [lo, mid) の個数
    if (k < c) {
      ul = seg.left(ul), ur = seg.left(ur), hi = mid;
    } else {
      k -= c;
      ul = seg.right(ul), ur = seg.right(ur), lo = mid;
    }
  }
  return lo;
};
```

## 5. 区間のコピー

### 5.1. 操作

:::note[問題]
2 つのバージョン $s$, $t$ と区間 $[l, r)$ が与えられる. 次の列 $a$ を新しいバージョンとして作れ.

$$
a_i = \begin{cases} (\text{バージョン } s \text{ の } a_i) & (l \le i < r) \\ (\text{バージョン } t \text{ の } a_i) & (i < l \text{ または } r \le i) \end{cases}
$$

:::

つまり、バージョン $s$ の区間 $[l, r)$ を切り取り、バージョン $t$ の同じ位置に貼り付ける. 例えば $s$ を過去のバージョン、$t$ を最新のバージョンとすれば「区間 $[l, r)$ だけを過去の状態に戻す」操作になる.
通常のセグメント木では $O(r - l)$ かかるが、永続セグメント木ではノードを共有して $O(\log N)$ でできる.

### 5.2. 2 つのバージョンを同時に降りる

ノードの値は、ノードが表す区間の葉だけで決まる. そこで $s$ と $t$ の根から同時に降り、同じ区間 $[nl, nr)$ を表すノードの組 $(v_s, v_t)$ ごとに、新しいバージョンで使うノードを次のように決める.

- $[nl, nr)$ が $[l, r)$ に含まれる: $v_s$ をそのまま使う.
- $[nl, nr)$ と $[l, r)$ が交わらない: $v_t$ をそのまま使う.
- $[nl, nr)$ と $[l, r)$ が一部だけ重なる: 左の子の組と右の子の組についてそれぞれ再帰的に決め、決まった 2 つのノードを子とするノードを新しく作る. 新しいノードの値は 2 つの子の値の $\mathrm{op}$ である.

新しく作るのは「一部だけ重なる」ノードだけで、通常のセグメント木の区間積と同じく各深さに高々 $2$ 個なので、時間・メモリとも $O(\log N)$ である.

:::caution
貼り付け先は**同じ位置** $[l, r)$ に限る. バージョン $s$ の $[l, r)$ を $[l + d, r + d)$ にずらして貼り付けると、表す区間が対応するノードがないので、ノードを共有できない. 位置をずらすコピーには、永続平衡二分探索木などが必要である.
:::

## 6. 参考資料

- [永続セグメント木 - AtCoder Algorithm Lectures](https://info.atcoder.jp/entry/algorithm_lectures/persistent_segment_tree)（パスコピーによる永続化、根によるバージョンの管理、区間 $k$ 番目・木のパス上の $k$ 番目、同一区間のコピー）
- [Segment Tree - cp-algorithms](https://cp-algorithms.com/data_structures/segment_tree.html)（"Preserving the history of its values (Persistent Segment Tree)" の節: 更新ごとに新しい根を作る実装と区間 $k$ 番目）
- [Segtree - AtCoder Library](https://atcoder.github.io/ac-library/production/document_ja/segtree.html)（`set`, `get`, `prod`, `all_prod` のインターフェース）
