---
title: "永続セグメント木"
sidebar:
  order: 4
---
## 1. 概要

:::note[問題]
モノイドの元の列 $a_0, \dots, a_{N-1}$ が与えられる. はじめの列をバージョン $0$ とする. 次のクエリをオンラインで処理せよ.

- 既存のバージョン $t$ と $p, x$ が与えられる. バージョン $t$ で $a_p \leftarrow x$ とした列を、新しいバージョンとして作れ（バージョン $t$ は残す）.
- 既存のバージョン $t$ と $l, r$ が与えられる. バージョン $t$ の $a_l \cdot a_{l+1} \cdots a_{r-1}$ を求めよ.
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
| `apply` | 時間・メモリ $O(\log N)$ | 区間作用（永続遅延セグメント木のみ） |
| `get` | $O(\log N)$ | 一点取得 |
| `prod` | $O(\log N)$ | 区間積 |
| `all_prod` | $O(1)$ | 全体の積 |
| — | $O(N + Q \log N)$ | 全体のメモリ |

すべてのバージョンを配列で保存すると、更新ごとに時間・メモリとも $O(N)$ かかる. 永続セグメント木では、変化した $O(\log N)$ 個のノードだけを作り直し、変化していないノードを古いバージョンと共有する.

典型的な使い方は次のとおり.

- **過去のバージョンへのクエリ**: 「$k$ 回目の更新直後の列の区間積」や「過去のバージョンを書き換えて分岐させる」をオンラインで処理する.
- **区間の $k$ 番目に小さい値**（4 章）: 列の区間 $[l, r)$ を取り出して昇順に並べたときの $k$ 番目を、クエリごとに $O(\log N)$ で答える.
- **区間のコピー**（5 章）: あるバージョンの区間 $[l, r)$ を、別のバージョンの同じ位置に貼り付ける.
- **永続遅延セグメント木**（6 章）: 区間作用（区間加算など）も永続にする.

## 2. 前提知識

- [セグメント木](../../data-structure/segment-tree/)（遅延セグメント木を含む）

## 3. 永続セグメント木

### 3.1. データの持ち方

配列で $k$ の子を $2k, 2k + 1$ とする通常の実装ではなく、各ノードが**子のノード番号**を持つ形（再帰的なセグメント木）にする.
ノード $v$ は区間 $[l, r)$ を表し、次を持つ. $m = \lfloor (l + r) / 2 \rfloor$ とする.

- $\mathrm{val}_v$: 区間 $[l, r)$ の積
- $\mathrm{lch}_v$: 区間 $[l, m)$ を表す左の子のノード番号
- $\mathrm{rch}_v$: 区間 $[m, r)$ を表す右の子のノード番号

一度作ったノードは**二度と書き換えない**. するとバージョンは根のノードで決まり、根からたどれる部分木が、根が表すバージョンのセグメント木そのものになる. 区間積・一点取得は、指定したバージョンの根から通常のセグメント木と同じように探索すればよい.

### 3.2. パスコピーによる更新

:::note[問題]
バージョン $t$ と $p, x$ が与えられる. バージョン $t$ を残したまま、バージョン $t$ で $a_p \leftarrow x$ とした新しいバージョンを作れ.
:::

バージョン $t$ で $a_p \leftarrow x$ としたとき、値が変わるのは葉 $p$ から根までのパス上の $\lceil \log_2 N \rceil + 1$ 個のノードだけである.
そこで、葉 $p$ から根までのパス上のノードだけを**複製して新しく作る**.

- 葉 $p$ の複製は値 $x$ を持つ.
- パス上のノード $v$ の複製は、パス側の子には複製した新しい子を、パスでない側の子には $v$ の子（古いノード）をそのまま指し、値を $\mathrm{op}(\mathrm{val}_{\text{左}}, \mathrm{val}_{\text{右}})$ で計算し直す.
- 根の複製が新しいバージョンの根になる.

古いノードは書き換えていないので、バージョン $t$ はそのまま残る. 新しいバージョンの部分木は、パス上では新しいノードを使い、パスの外では古いノードを共有している.
1 回の更新で作るノードは $O(\log N)$ 個なので、時間・メモリとも $O(\log N)$ である.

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

## 6. 永続遅延セグメント木

:::note[問題]
遅延セグメント木の要素のモノイドと作用素のモノイドについて、1 章の問題に次のクエリを加えたものを処理せよ.

- 既存のバージョン $t$ と $l, r, f$ が与えられる. バージョン $t$ で $l \le i < r$ について $a_i \leftarrow \mathrm{mapping}(f, a_i)$ とした列を、新しいバージョンとして作れ（バージョン $t$ は残す）.
:::

### 6.1. 伝播と共有されたノード

遅延セグメント木では、ノード $v$ が次を持つ.

- $\mathrm{val}_v$: 区間の積（$v$ への作用は反映済み）
- $\mathrm{lz}_v$: 子にまだ下ろしていない作用

区間作用や一点更新で $v$ の子へ降りるとき、$\mathrm{lz}_v$ を左右の子に作用させ（$\mathrm{val}_c \leftarrow \mathrm{mapping}(\mathrm{lz}_v, \mathrm{val}_c)$、$\mathrm{lz}_c \leftarrow \mathrm{composition}(\mathrm{lz}_v, \mathrm{lz}_c)$）、$\mathrm{lz}_v$ を恒等写像に戻す.

永続セグメント木では、子 $c$ が他のバージョンと共有されている. $c$ を直接書き換えると、$c$ を含む他のバージョンの値まで変わってしまう.

### 6.2. 子を複製してから作用を下ろす

伝播のときに子を書き換えず、作用を反映した**子の複製**を新しく作る. 子 $c$ に作用 $f$ を反映した複製 $c'$ は次を持つ.

- $\mathrm{val}_{c'} = \mathrm{mapping}(f, \mathrm{val}_c)$
- $\mathrm{lz}_{c'} = \mathrm{composition}(f, \mathrm{lz}_c)$
- 子は $c$ の子をそのまま共有する.

$v$ 自身も書き換えない. $v$ はパスコピーでどうせ複製されるので、複製した $v$ に作用を下ろした子 $c'$ をつなぎ、$\mathrm{lz}$ を恒等写像にする.

区間作用 $\mathrm{apply}(t, l, r, f)$ は、バージョン $t$ の根から次のように再帰する. ノード $v$ が $[nl, nr)$ を表すとする.

- $[nl, nr)$ と $[l, r)$ が交わらない: $v$ をそのまま使う.
- $[nl, nr)$ が $[l, r)$ に含まれる: $v$ に $f$ を反映した複製を新しく作って使う.
- $[nl, nr)$ と $[l, r)$ が一部だけ重なる: $\mathrm{lz}_v$ を下ろした左右の子の複製を作り、2 つの複製のそれぞれから再帰し、再帰が返した 2 つのノードを子とするノードを新しく作る（$\mathrm{lz}$ は恒等写像）.

訪れるノードは通常の遅延セグメント木と同じく各深さ $O(1)$ 個で、1 つにつき新しいノードを $O(1)$ 個作るので、時間・メモリとも $O(\log N)$ である. ただしノードを作る数の定数倍は永続でない場合より大きい.
一点更新も、葉への道の上で同じように子を複製して作用を下ろす.

### 6.3. 取得では作用を下ろさない

:::note[問題]
バージョン $t$ と $l, r$ が与えられる. バージョン $t$ の区間 $[l, r)$ の積を、新しいノードを作らずに求めよ.
:::

一点取得と区間積では、作用を下ろさず、降りる途中の作用を合成して持ち歩けば新しいノードを作らずに済む.
根から $u$ までの道の上の祖先（$u$ を除く）を根に近い順に $v_1, \dots, v_d$ とすると、$u$ が表す区間の本当の積は

$$
\mathrm{mapping}(\mathrm{lz}_{v_1} \circ \mathrm{lz}_{v_2} \circ \dots \circ \mathrm{lz}_{v_d}, \mathrm{val}_u)
$$

である（$\circ$ は $\mathrm{composition}$）. 根から降りるたびに $g \leftarrow \mathrm{composition}(g, \mathrm{lz}_v)$ と更新すればよい.

### 6.4. 区間のコピー

:::note[問題]
永続遅延セグメント木で、5.1 節の問題を解け.
:::

5 章の
区間のコピーも同じように行えるが、作用を考える必要がある.
バージョン $s$ のノード $v_s$ の値には、$s$ での祖先の $\mathrm{lz}$ が反映されていない. $v_s$ をそのまま $t$ 側の祖先の下につなぐと、$s$ の祖先の作用が失われ、$t$ の祖先の作用が誤ってかかる.

そこで、$s$ と $t$ を同時に降りるとき、「一部だけ重なる」ノードでは**両方の**作用を下ろした子の複製を作ってから再帰する. すると、再帰先の $v_s$、$v_t$ は祖先の作用をすべて反映済みのノードになり、新しく作る親の $\mathrm{lz}$ は恒等写像なので、$v_s$ と $v_t$ のどちらを新しい親の子にしても値は正しい. 時間・メモリとも $O(\log N)$ である.

:::tip
ノード数は操作 1 回につき $\lceil \log_2 N \rceil$ の数倍ずつ増えるので、メモリ制限に注意する. 操作回数の上限から見積もって `vector` を `reserve` しておくと速い.
:::

## 7. 参考資料

- [永続セグメント木 - AtCoder Algorithm Lectures](https://info.atcoder.jp/entry/algorithm_lectures/persistent_segment_tree)（パスコピーによる永続化、根によるバージョンの管理、区間 $k$ 番目・木のパス上の $k$ 番目、伝播時に子を複製する永続遅延セグメント木、同一区間のコピー）
- [Segment Tree - cp-algorithms](https://cp-algorithms.com/data_structures/segment_tree.html)（"Preserving the history of its values (Persistent Segment Tree)" の節: 更新ごとに新しい根を作る実装と区間 $k$ 番目）
- [Segtree - AtCoder Library](https://atcoder.github.io/ac-library/production/document_ja/segtree.html)（`set`, `get`, `prod`, `all_prod` のインターフェース）
- [Lazy Segtree - AtCoder Library](https://atcoder.github.io/ac-library/production/document_ja/lazysegtree.html)（`apply` のインターフェース、`mapping`・`composition`・`id` が満たすべき条件）

## 8. コード

### 8.1. 永続セグメント木（3 章・5 章）

- `persistent_segtree<S, op, e>`: モノイド $(S, \mathrm{op}, e)$ の列の、複数のバージョンを管理する. バージョンは根のノード番号（`int`）で表す.
- `persistent_segtree(n)`: 長さ $n$ の列を扱う. まだバージョンはない.
- `build(v)`: 列 `v` のバージョンを作り、その根を返す. $O(n)$.
- `build()`: 全要素 `e()` のバージョンを作り、その根を返す. $O(n)$.
- `set(root, p, x)`: バージョン `root` で $a_p \leftarrow x$ としたバージョンを作り、その根を返す. `root` は変わらない. $O(\log n)$.
- `copy(s, t, l, r)`: $[l, r)$ の中をバージョン `s`、$[l, r)$ の外をバージョン `t` からとったバージョンを作り、その根を返す. `s`, `t` は変わらない. $O(\log n)$.
- `get(root, p)`: バージョン `root` の $a_p$ を返す. $O(\log n)$.
- `prod(root, l, r)`: バージョン `root` の $\mathrm{op}(a_l, \dots, a_{r-1})$ を返す. $l = r$ なら `e()`. $O(\log n)$.
- `all_prod(root)`: バージョン `root` の全要素の積を返す. $O(1)$.
- `value(v)`, `left(v)`, `right(v)`: ノード $v$ の値・左の子・右の子（葉なら $-1$）. ノード $v$ が $[l, r)$ を表すとき、子は $m = \lfloor (l + r) / 2 \rfloor$ で分けた $[l, m)$、$[m, r)$ を表す. 木の上を自分で降りるとき（8.2 節）に使う.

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

### 8.2. 区間の $k$ 番目に小さい値（4 章）

8.1 節の `persistent_segtree` を使う. $A_i$ は $0, \dots, V - 1$ に座標圧縮済みとする.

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

### 8.3. 永続遅延セグメント木（6 章）

- `persistent_lazy_segtree<S, op, e, F, mapping, composition, id>`: ACL の `lazy_segtree` と同じ条件を満たすモノイド $S$ と作用 $F$ の列の、複数のバージョンを管理する. バージョンは根のノード番号（`int`）で表す.
- `persistent_lazy_segtree(n)`, `build(v)`, `build()`, `set(root, p, x)`, `copy(s, t, l, r)`, `get(root, p)`, `prod(root, l, r)`, `all_prod(root)`: 8.1 節と同じ. 計算量も同じ.
- `apply(root, l, r, f)`: バージョン `root` で $l \le i < r$ について $a_i \leftarrow \mathrm{mapping}(f, a_i)$ としたバージョンを作り、その根を返す. `root` は変わらない. $O(\log n)$.

```cpp title="persistent_lazy_segtree.cpp"
template <class S, S (*op)(S, S), S (*e)(), class F, S (*mapping)(F, S),
          F (*composition)(F, F), F (*id)()>
struct persistent_lazy_segtree {
  // 長さ n の列を扱う（まだバージョンはない）
  persistent_lazy_segtree(int n = 0) : _n(n) {}

  // 列 v を初期値とするバージョンを作り、その根を返す. O(n)
  int build(const vector<S>& v) {
    assert((int)v.size() == _n);
    if (_n == 0) return new_node(e(), id(), -1, -1);
    return build(v, 0, _n);
  }

  // 全要素 e() のバージョンを作り、その根を返す. O(n)
  int build() { return build(vector<S>(_n, e())); }

  // バージョン root で a[p] <- x としたバージョンの根を返す. O(log n)
  int set(int root, int p, S x) {
    assert(0 <= p && p < _n);
    return set(root, 0, _n, p, x);
  }

  // バージョン root で a[i] <- f(a[i]) (l <= i < r) としたバージョンの根を返す. O(log n)
  int apply(int root, int l, int r, F f) {
    assert(0 <= l && l <= r && r <= _n);
    if (l == r) return root;
    return apply(root, 0, _n, l, r, f);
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
    F f = id();  // 祖先に溜まっている作用の合成
    while (r - l > 1) {
      f = composition(f, lz[v]);
      int m = (l + r) / 2;
      if (p < m) v = lch[v], r = m;
      else v = rch[v], l = m;
    }
    return mapping(f, val[v]);
  }

  // バージョン root の op(a[l], ..., a[r - 1]) を返す. l == r なら e(). O(log n)
  S prod(int root, int l, int r) const {
    assert(0 <= l && l <= r && r <= _n);
    if (l == r) return e();
    return prod(root, 0, _n, l, r, id());
  }

  // バージョン root の全要素の積を返す. O(1)
  S all_prod(int root) const { return _n == 0 ? e() : val[root]; }

  int size() const { return _n; }
  int node_count() const { return val.size(); }

 private:
  int _n;
  vector<S> val;         // 区間の積（このノードの lz は反映済み）
  vector<F> lz;          // 子にまだ下ろしていない作用
  vector<int> lch, rch;  // 子のノード番号（葉なら -1）

  int new_node(S x, F f, int a, int b) {
    val.push_back(x);
    lz.push_back(f);
    lch.push_back(a);
    rch.push_back(b);
    return (int)val.size() - 1;
  }

  // ノード v の部分木全体に f を作用させたノードを新しく作る
  int all_apply(int v, F f) {
    return new_node(mapping(f, val[v]), composition(f, lz[v]), lch[v], rch[v]);
  }

  // v の作用を下ろした左右の子を新しく作る（v と元の子は書き換えない）
  pair<int, int> push(int v) {
    return {all_apply(lch[v], lz[v]), all_apply(rch[v], lz[v])};
  }

  int build(const vector<S>& v, int l, int r) {
    if (r - l == 1) return new_node(v[l], id(), -1, -1);
    int m = (l + r) / 2;
    int a = build(v, l, m), b = build(v, m, r);
    return new_node(op(val[a], val[b]), id(), a, b);
  }

  int set(int v, int l, int r, int p, S x) {
    if (r - l == 1) return new_node(x, id(), -1, -1);
    int m = (l + r) / 2;
    auto [a, b] = push(v);
    if (p < m) a = set(a, l, m, p, x);
    else b = set(b, m, r, p, x);
    return new_node(op(val[a], val[b]), id(), a, b);
  }

  int apply(int v, int l, int r, int ql, int qr, F f) {
    if (qr <= l || r <= ql) return v;
    if (ql <= l && r <= qr) return all_apply(v, f);
    int m = (l + r) / 2;
    auto [a, b] = push(v);
    a = apply(a, l, m, ql, qr, f);
    b = apply(b, m, r, ql, qr, f);
    return new_node(op(val[a], val[b]), id(), a, b);
  }

  // ノード vs, vt はどちらも区間 [l, r) を表し、祖先の作用は下ろし済み
  int copy(int vs, int vt, int l, int r, int ql, int qr) {
    if (qr <= l || r <= ql || vs == vt) return vt;
    if (ql <= l && r <= qr) return vs;
    int m = (l + r) / 2;
    auto [sa, sb] = push(vs);
    auto [ta, tb] = push(vt);
    int a = copy(sa, ta, l, m, ql, qr);
    int b = copy(sb, tb, m, r, ql, qr);
    return new_node(op(val[a], val[b]), id(), a, b);
  }

  // f: 祖先に溜まっている作用の合成
  S prod(int v, int l, int r, int ql, int qr, F f) const {
    if (ql <= l && r <= qr) return mapping(f, val[v]);
    f = composition(f, lz[v]);
    int m = (l + r) / 2;
    if (qr <= m) return prod(lch[v], l, m, ql, qr, f);
    if (m <= ql) return prod(rch[v], m, r, ql, qr, f);
    return op(prod(lch[v], l, m, ql, qr, f), prod(rch[v], m, r, ql, qr, f));
  }
};
```

使用例（区間 affine 変換・区間和. [Persistent Range Affine Range Sum](https://judge.yosupo.jp/problem/persistent_range_affine_range_sum) の形）:

```cpp
using mint = modint998244353;
struct S { mint sum; int len; };
struct F { mint a, b; };  // x -> a x + b
S op(S x, S y) { return {x.sum + y.sum, x.len + y.len}; }
S e() { return {0, 0}; }
S mapping(F f, S x) { return {f.a * x.sum + f.b * x.len, x.len}; }
F composition(F f, F g) { return {f.a * g.a, f.a * g.b + f.b}; }  // f ∘ g
F id() { return {1, 0}; }

persistent_lazy_segtree<S, op, e, F, mapping, composition, id> seg(N);
vector<S> init(N);
for (int i = 0; i < N; i++) init[i] = {A[i], 1};
vector<int> root = {seg.build(init)};
// バージョン k で [l, r) に x -> b x + c を作用させる
root.push_back(seg.apply(root[k], l, r, {b, c}));
// バージョン k の [l, r) をバージョン s の [l, r) で置き換える
root.push_back(seg.copy(root[s], root[k], l, r));
// バージョン k の [l, r) の和
mint ans = seg.prod(root[k], l, r).sum;
```
