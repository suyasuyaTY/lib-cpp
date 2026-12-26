---
title: "動的セグメント木"
status: verified
category: segment-tree
tags: [動的確保]
sidebar:
  order: 3
---
## 1. 概要

:::note[問題]
モノイド $(S, \mathrm{op}, e)$ と整数の範囲 $[L, R)$ が与えられる. 列 $(a_i)_{L \le i < R}$ ははじめすべて $e$ である. $[l, r)$ の積を $P(l,r)$ と書き、空区間の積は $e$ とする. 次のクエリをオンラインで処理せよ.

- $p, x$ が与えられる. $a_p \leftarrow x$ とせよ.
- $p$ が与えられる. $a_p$ を求めよ.
- $l, r$ が与えられる. $P(l,r)$ を求めよ.
- $l, f$ が与えられる. $f(P(l,r))$ が真となる最大の $r \in [l,R]$ を求めよ.
- $r, f$ が与えられる. $f(P(l,r))$ が真となる最小の $l \in [L,r]$ を求めよ.

判定関数 $f$ は $f(e)$ が真で、指定された端点を固定して区間を広げるとき、一度偽になれば以降も偽とする.

$R - L$ は大きく（例えば $10^{18}$）、長さ $R - L$ の配列は持てない.
:::

添え字の範囲 $[L, R)$ は広いが、値を更新する位置は少ないときに使うセグメント木.

管理する範囲の幅を $U = R - L$、更新した位置の個数を $K$ とする.

| 関数 | 計算量 | 操作 |
| --- | --- | --- |
| （コンストラクタ） | $O(1)$ | 構築（全要素 $e$） |
| `set` | $O(\log U)$ | 一点更新 |
| `get` | $O(\log U)$ | 一点取得 |
| `prod` | $O(\log U)$ | 区間積 |
| `all_prod` | $O(1)$ | 全体の積 |
| `max_right` | $O(\log U)$ | 条件を満たす限り右に伸ばしたときの右端 |
| `min_left` | $O(\log U)$ | 条件を満たす限り左に伸ばしたときの左端 |
| — | $O(1 + K \log U)$ | メモリ |

特に、クエリを処理する途中で新しい位置が決まり、事前に座標圧縮できない**オンライン**の問題で便利である.
更新位置がすべて事前に分かるなら、座標圧縮と通常のセグメント木を組み合わせる方法も選べる（そちらの方が定数倍が軽い）.

## 2. 前提知識

- [セグメント木](../../data-structure/segment-tree/)

## 3. 動的セグメント木

### 3.1. データの持ち方

各ノードは半開区間 $[l, r)$ を担当し、次を持つ. $m = l + \lfloor (r - l) / 2 \rfloor$ とする.

- `val`: 区間 $[l, r)$ の集約値
- `left`: 区間 $[l, m)$ を担当する左の子の番号（子がまだなければ `-1`）
- `right`: 区間 $[m, r)$ を担当する右の子の番号（子がまだなければ `-1`）

ノードは `vector` にまとめて保存する.
初期状態では根だけを作り、**ノードのない区間はすべての値が単位元 $e$** であるとみなす.

### 3.2. 一点更新

`set` では区間を半分ずつに分け、更新位置を含む子だけをたどる.
その経路で不足するノードを作り、葉の値を書き換えてから、帰りがけに親の集約値を $\mathrm{op}(\text{左の子}, \text{右の子})$ で計算し直す.

木の高さは $\lceil \log_2 U \rceil$ で、$U = 10^{18}$ でも約 60 段である. 1 回の `set` で作るノードは経路上の高々 $\lceil \log_2 U \rceil$ 個なので、異なる $K$ 個の位置を更新したときのノード数は $O(1 + K \log U)$ である.

### 3.3. 区間積・一点取得

`prod` では、ノードがない区間や検索範囲と重ならない区間は $e$ を返す.
検索範囲に完全に含まれる区間は保存済みの `val` を返し、境界にかかる区間だけをさらに分割する.
通常のセグメント木と同じく、各段で境界にかかるノードは高々 2 個なので、訪れるノードは $O(\log U)$ 個である.

`get` と `prod` はノードを作らないため、未更新の広い区間を問い合わせてもメモリは増えない.

:::tip
区間作用が必要なら、遅延セグメント木を同じように動的にできる（子を作るときに親の遅延作用を持たせる）. また、ノードを書き換えずにコピーして作り直すと[永続セグメント木](../../data-structure/persistent-segment-tree/)になる.
:::

### 3.4. セグメント木上の二分探索

`max_right(l, f)` と `min_left(r, f)` は、どちらも **根から始めて、木の上の段から順に子へ降りながら** 境界を探す.
上の段ほど広い区間の積を持つので、区間全体を加えても条件を満たすなら、子を調べずに先へ進める.

`max_right(l, f)` では左端 $l$ を固定し、$f(P(l,r))$ が真となる最大の $r$ を求める.
空区間 $[l,l)$ から始め、右に伸ばした区間の積を `acc` に持つ. 初期値は $e$ である.

根 $[L,R)$ から **左の子、右の子の順** に調べる. ノードの区間を $[x,y)$ とする.

- $y \le l$ なら、$[x,y)$ は探索範囲の外なので飛ばす.
- $x < l < y$ なら、区間積に $l$ より左の要素も含まれるので、子に降りる.
- $l \le x$ なら、$[l,x)$ まで伸ばせており、`acc` は $P(l,x)$ である. $[x,y)$ をまとめて加えられるか調べる.

$l \le x$ のとき、ノードの積を `val` とすると、`op(acc, val)` は $P(l,y)$ に等しい.

- **判定が真** なら、右端を $y$ まで伸ばせる. `acc` を $P(l,y)$ に更新し、次の区間に進む.
- **判定が偽** なら、答えは $x \le r < y$ にある. `acc` は変えずに子に降りる. 葉 $[x,x+1)$ なら、$a_x$ を加えた時点で初めて条件を外れるので $x$ を返す.

$[l,R)$ 全体を加えられたら $R$ を返す.

`min_left(r, f)` では右端 $r$ を固定し、$f(P(l,r))$ が真となる最小の $l$ を求める.
根から **右の子、左の子の順** に調べ、$r$ をまたぐ区間では子に降りる.
$[y,r)$ の左に $[x,y)$ を加えるので、判定に使う積は `op(val, acc)` となる.
葉 $[x,x+1)$ で初めて条件を外れたら、$a_x$ を含まない区間 $[x+1,r)$ の左端 $x+1$ を返す. $[L,r)$ 全体を加えられたら $L$ を返す.

どちらの探索でも、ノードのない区間は積が $e$ なので、`acc` を変えずに飛ばせる.
子に降りるのは、固定した端点をまたぐノードと、初めて条件を外れる葉への経路上のノードだけである.
各段で分割するノードは高々 $2$ 個なので、演算と判定が $O(1)$ なら探索は $O(\log U)$ である.

## 4. 参考資料

- [Segment Tree - cp-algorithms](https://cp-algorithms.com/data_structures/segment_tree.html)（"Dynamic segment tree" の節: 必要なノードだけをポインタで作る方法と計算量）
- [Dynamic Segment Tree - Nyaan's Library](https://nyaannyaan.github.io/library/segment-tree/dynamic-segment-tree.hpp.html)（遅延伝播付きの動的セグメント木の実装例）
- [Segtree - AtCoder Library](https://atcoder.github.io/ac-library/production/document_ja/segtree.html)（`set`, `get`, `prod`, `all_prod`, `max_right`, `min_left` のインターフェース）

## 5. コード

- `dynamic_segtree<S, op, e>`: モノイド $(S, \mathrm{op}, e)$ の列を管理する.
- `dynamic_segtree(l, r)`: 添え字の範囲 $[l, r)$ で、全要素 `e()` に初期化する. $O(1)$.
- `set(p, x)`: $a_p \leftarrow x$. $O(\log U)$.
- `get(p)`: $a_p$ を返す. $O(\log U)$.
- `prod(l, r)`: $\mathrm{op}(a_l, \dots, a_{r-1})$ を返す. $l = r$ なら `e()`. $O(\log U)$.
- `all_prod()`: 全要素の積を返す. $O(1)$.
- `max_right(l, f)`: `f(prod(l, r))` が真となる最大の $r \in [l,R]$ を返す. $O(\log U)$.
- `min_left(r, f)`: `f(prod(l, r))` が真となる最小の $l \in [L,r]$ を返す. $O(\log U)$.

どちらも `f(e())` は真とし、区間を広げる向きに判定が単調であることを仮定する.

```cpp title="dynamic_segtree.cpp"
template <class S, S (*op)(S, S), S (*e)()>
struct dynamic_segtree {
 private:
  struct node {
    S val;
    int left, right;

    node() : val(e()), left(-1), right(-1) {}
  };

  vector<node> d;

  ll _l, _r;  // 動的セグメント木が管理する範囲

  // 単位元を持つノードを追加し、その番号を返す
  int new_node() {
    d.emplace_back();
    return (int)d.size() - 1;
  }

  // 未作成のノードは単位元として扱う
  S value(int v) const {
    return v == -1 ? e() : d[v].val;
  }

  // [l, r) を探索中、位置 p の値を x に置き換える
  void set_impl(int v, ll l, ll r, ll p, S x) {
    if (r - l == 1) {
      d[v].val = x;
      return;
    }

    ll m = l + (r - l) / 2;

    if (p < m) {
      if (d[v].left == -1) {
        int nv = new_node();
        d[v].left = nv;
      }
      set_impl(d[v].left, l, m, p, x);
    } else {
      if (d[v].right == -1) {
        int nv = new_node();
        d[v].right = nv;
      }
      set_impl(d[v].right, m, r, p, x);
    }

    d[v].val = op(value(d[v].left), value(d[v].right));
  }

  // [l, r) を探索中、位置 p の値を求める
  S get_impl(int v, ll l, ll r, ll p) const {
    if (v == -1) {
      return e();
    }

    if (r - l == 1) {
      return d[v].val;
    }

    ll m = l + (r - l) / 2;

    if (p < m) {
      return get_impl(d[v].left, l, m, p);
    } else {
      return get_impl(d[v].right, m, r, p);
    }
  }

  // [l, r) を探索中, [ql, qr) の prod を求める
  S prod_impl(int v, ll l, ll r, ll ql, ll qr) const {
    if (v == -1) {
      return e();
    }

    if (r <= ql || qr <= l) {
      return e();
    }

    if (ql <= l && r <= qr) {
      return d[v].val;
    }

    ll m = l + (r - l) / 2;

    return op(
        prod_impl(d[v].left, l, m, ql, qr),
        prod_impl(d[v].right, m, r, ql, qr));
  }

  // 条件を満たす間は acc に積を追加し、探索を続ける場合は _r を返す
  template <class F>
  ll max_right_impl(int v, ll l, ll r, ll ql, F& f, S& acc) const {
    if (v == -1 || r <= ql) return _r;

    if (ql <= l) {
      S next = op(acc, d[v].val);
      if (f(next)) {
        acc = next;
        return _r;
      }
      if (r - l == 1) return l;
    }

    ll m = l + (r - l) / 2;
    ll pos = max_right_impl(d[v].left, l, m, ql, f, acc);
    if (pos != _r) return pos;
    return max_right_impl(d[v].right, m, r, ql, f, acc);
  }

  // 右から順に探索し、探索を続ける場合は _l を返す
  template <class F>
  ll min_left_impl(int v, ll l, ll r, ll qr, F& f, S& acc) const {
    if (v == -1 || qr <= l) return _l;

    if (r <= qr) {
      S next = op(d[v].val, acc);
      if (f(next)) {
        acc = next;
        return _l;
      }
      if (r - l == 1) return r;
    }

    ll m = l + (r - l) / 2;
    ll pos = min_left_impl(d[v].right, m, r, qr, f, acc);
    if (pos != _l) return pos;
    return min_left_impl(d[v].left, l, m, qr, f, acc);
  }

 public:
  // [l, r) を管理する木を作る（初期値はすべて e()）
  dynamic_segtree(ll l, ll r) : _l(l), _r(r) {
    assert(l < r);
    d.emplace_back();  // root = 0
  }

  // a[p] = x
  void set(ll p, S x) {
    assert(_l <= p && p < _r);
    set_impl(0, _l, _r, p, x);
  }

  // a[p] を取得する
  S get(ll p) const {
    assert(_l <= p && p < _r);
    return get_impl(0, _l, _r, p);
  }

  // [l, r) の値を op でまとめる（空区間なら e()）
  S prod(ll l, ll r) const {
    assert(_l <= l && l <= r && r <= _r);

    if (l == r) {
      return e();
    }

    return prod_impl(0, _l, _r, l, r);
  }

  // 管理範囲全体の集約値を取得する
  S all_prod() const {
    return d[0].val;
  }

  // f(prod(l, r)) が真となる最大の r
  template <class F>
  ll max_right(ll l, F f) const {
    assert(_l <= l && l <= _r);
    assert(f(e()));
    S acc = e();
    return max_right_impl(0, _l, _r, l, f, acc);
  }

  // f(prod(l, r)) が真となる最小の l
  template <class F>
  ll min_left(ll r, F f) const {
    assert(_l <= r && r <= _r);
    assert(f(e()));
    S acc = e();
    return min_left_impl(0, _l, _r, r, f, acc);
  }
};
```