---
title: "永続遅延セグメント木"
status: unverified
category: segment-tree
tags: [永続化, 区間更新]
sidebar:
  order: 5
---

## 1. 概要

:::note[問題]
モノイド $S$ の元の列 $a_0, \dots, a_{N-1}$ と、$S$ に作用する写像のモノイド $F$ が与えられる. はじめの列をバージョン $0$ とする. 過去のバージョンをすべて残しながら、次のクエリをオンラインで処理せよ.

- 既存のバージョン $t$ と $p, x$ が与えられる. バージョン $t$ で $a_p \leftarrow x$ とした列を、新しいバージョンとして作れ（バージョン $t$ は残す）.
- 既存のバージョン $t$ と $l, r, f$ が与えられる. バージョン $t$ で $l \le i < r$ について $a_i \leftarrow \mathrm{mapping}(f, a_i)$ とした列を、新しいバージョンとして作れ（バージョン $t$ は残す）.
- 既存のバージョン $s,t$ と $l,r$ が与えられる. バージョン $t$ の区間 $[l,r)$ をバージョン $s$ の同じ区間で置き換えた列を、新しいバージョンとして作れ.
- 既存のバージョン $t$ と $l, r$ が与えられる. バージョン $t$ の $a_l \cdot a_{l+1} \cdots a_{r-1}$ を求めよ.
:::

**永続遅延セグメント木**は、過去の任意のバージョンに区間作用を適用して新しいバージョンを作れる遅延セグメント木である.
各バージョンは根のノード番号で管理する. 更新時に遅延作用を子へ伝播するときも、他のバージョンと共有するノードは書き換えない.

列の長さを $N$、更新回数を $Q$ とする.

| 関数 | 計算量 | 操作 |
| --- | --- | --- |
| `build` | 時間・メモリ $O(N)$ | 構築 |
| `set` | 時間・メモリ $O(\log N)$ | 一点更新（新しいバージョンを作る） |
| `copy` | 時間・メモリ $O(\log N)$ | 区間のコピー（新しいバージョンを作る） |
| `apply` | 時間・メモリ $O(\log N)$ | 区間作用（新しいバージョンを作る） |
| `get` | $O(\log N)$ | 一点取得 |
| `prod` | $O(\log N)$ | 区間積 |
| `all_prod` | $O(1)$ | 全体の積 |
| — | $O(N + Q \log N)$ | 全体のメモリ |

## 2. 前提知識

- [セグメント木](../../data-structure/segment-tree/)（遅延伝播と作用の合成）
- [永続セグメント木](../../data-structure/persistent-segment-tree/)（パスコピーと区間のコピー）

## 3. 永続遅延セグメント木

### 3.1. 伝播と共有されたノード

遅延セグメント木では、ノード $v$ が次を持つ.

- $\mathrm{val}_v$: 区間の積（$v$ への作用は反映済み）
- $\mathrm{lz}_v$: 子にまだ下ろしていない作用

区間作用や一点更新で $v$ の子へ降りるとき、$\mathrm{lz}_v$ を左右の子に作用させ（$\mathrm{val}_c \leftarrow \mathrm{mapping}(\mathrm{lz}_v, \mathrm{val}_c)$、$\mathrm{lz}_c \leftarrow \mathrm{composition}(\mathrm{lz}_v, \mathrm{lz}_c)$）、$\mathrm{lz}_v$ を恒等写像に戻す.

永続セグメント木では、子 $c$ が他のバージョンと共有されている. $c$ を直接書き換えると、$c$ を含む他のバージョンの値まで変わってしまう.

### 3.2. 子を複製してから作用を下ろす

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

### 3.3. 取得では作用を下ろさない

一点取得と区間積では、作用を下ろさず、降りる途中の作用を合成して持ち歩けば新しいノードを作らずに済む.
根から $u$ までの道の上の祖先（$u$ を除く）を根に近い順に $v_1, \dots, v_d$ とすると、$u$ が表す区間の本当の積は

$$
\mathrm{mapping}(\mathrm{lz}_{v_1} \circ \mathrm{lz}_{v_2} \circ \dots \circ \mathrm{lz}_{v_d}, \mathrm{val}_u)
$$

である（$\circ$ は $\mathrm{composition}$）. 根から降りるたびに $g \leftarrow \mathrm{composition}(g, \mathrm{lz}_v)$ と更新すればよい.

### 3.4. 区間のコピー


`copy(s, t, l, r)` では、コピー元 $s$ とコピー先 $t$ の両方の遅延作用を考える必要がある.
バージョン $s$ のノード $v_s$ の値には、$s$ での祖先の $\mathrm{lz}$ が反映されていない. $v_s$ をそのまま $t$ 側の祖先の下につなぐと、$s$ の祖先の作用が失われ、$t$ の祖先の作用が誤ってかかる.

そこで、$s$ と $t$ を同時に降りるとき、「一部だけ重なる」ノードでは**両方の**作用を下ろした子の複製を作ってから再帰する. すると、再帰先の $v_s$、$v_t$ は祖先の作用をすべて反映済みのノードになり、新しく作る親の $\mathrm{lz}$ は恒等写像なので、$v_s$ と $v_t$ のどちらを新しい親の子にしても値は正しい. 時間・メモリとも $O(\log N)$ である.

:::tip
ノード数は操作 1 回につき $\lceil \log_2 N \rceil$ の数倍ずつ増えるので、メモリ制限に注意する. 操作回数の上限から見積もって `vector` を `reserve` しておくと速い.
:::

## 4. 参考資料

- [永続セグメント木 - AtCoder Algorithm Lectures](https://info.atcoder.jp/entry/algorithm_lectures/persistent_segment_tree)（伝播時に子を複製する永続遅延セグメント木、同一区間のコピー）
- [Lazy Segtree - AtCoder Library](https://atcoder.github.io/ac-library/production/document_ja/lazysegtree.html)（`apply` のインターフェース、`mapping`・`composition`・`id` が満たすべき条件）
- [Persistent Range Affine Range Sum - Library Checker](https://judge.yosupo.jp/problem/persistent_range_affine_range_sum)（区間 affine 変換と区間コピーの使用例）

## 5. コード

- `persistent_lazy_segtree<S, op, e, F, mapping, composition, id>`: ACL の `lazy_segtree` と同じ条件を満たすモノイド $S$ と作用 $F$ の列の、複数のバージョンを管理する. バージョンは根のノード番号（`int`）で表す.
- `persistent_lazy_segtree(n)`: 長さ $n$ の列を扱う. まだバージョンはない.
- `build(v)`: 列 `v` のバージョンを作り、その根を返す. $O(n)$.
- `build()`: 全要素 `e()` のバージョンを作り、その根を返す. $O(n)$.
- `set(root, p, x)`: バージョン `root` で $a_p \leftarrow x$ としたバージョンを作り、その根を返す. `root` は変わらない. $O(\log n)$.
- `apply(root, l, r, f)`: バージョン `root` で $l \le i < r$ について $a_i \leftarrow \mathrm{mapping}(f, a_i)$ としたバージョンを作り、その根を返す. `root` は変わらない. $O(\log n)$.
- `copy(s, t, l, r)`: $[l, r)$ の中をバージョン `s`、$[l, r)$ の外をバージョン `t` からとったバージョンを作り、その根を返す. `s`, `t` は変わらない. $O(\log n)$.
- `get(root, p)`: バージョン `root` の $a_p$ を返す. $O(\log n)$.
- `prod(root, l, r)`: バージョン `root` の $\mathrm{op}(a_l, \dots, a_{r-1})$ を返す. $l = r$ なら `e()`. $O(\log n)$.
- `all_prod(root)`: バージョン `root` の全要素の積を返す. $O(1)$.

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

```cpp title="example.cpp"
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
