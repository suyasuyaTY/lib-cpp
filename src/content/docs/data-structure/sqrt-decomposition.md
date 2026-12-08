---
title: "平方分割"
status: verified
sidebar:
  order: 12
---
## 1. 概要

:::note[問題]
可換群の元の列 $a_0, \dots, a_{N-1}$ が与えられる. 次のクエリに答えよ.

- $p, x$ が与えられる. $a_p \leftarrow x$ とせよ（または $a_p \leftarrow a_p \cdot x$ とせよ）.
- $l, r$ が与えられる. $a_l \cdot a_{l+1} \cdots a_{r-1}$ を求めよ.
:::

長さ $N$ の列を、長さ $B \approx \sqrt{N}$ のブロックに分けて、ブロックごとの総積を持つデータ構造.
**可換群**の場合、計算量は次のようになる.

| 関数 | 計算量 | 操作 |
| --- | --- | --- |
| `add` / `set` | $O(1)$ | 一点更新 |
| `get` | $O(1)$ | 一点取得 |
| `prod` | $O(\sqrt{N})$ | 区間積 |
| `max_right` | $O(\sqrt{N})$ | 二分探索 |

セグメント木（更新・取得とも $O(\log N)$）と比べて**更新が軽く取得が重い**ので、更新回数が取得回数よりずっと多いときに有利になる.

## 2. 前提知識

- **可換群**: 集合 $S$ と二項演算 $\cdot$ の組で、次を満たすもの.
  - 結合法則: $(a \cdot b) \cdot c = a \cdot (b \cdot c)$
  - 単位元 $e$ がある: $a \cdot e = e \cdot a = a$
  - 逆元 $a^{-1}$ がある: $a \cdot a^{-1} = a^{-1} \cdot a = e$
  - 交換法則: $a \cdot b = b \cdot a$

## 3. 平方分割

### 3.1. ブロックの持ち方

列 $a_0, \dots, a_{N-1}$ を先頭から $B$ 個ずつに区切り、$j$ 番目のブロック $[jB, (j+1)B)$ の総積を

$$
\mathrm{block}_j = a_{jB} \cdot a_{jB+1} \cdots a_{\min((j+1)B, N) - 1}
$$

として持つ. ブロック数は $\lceil N/B \rceil$ である.

### 3.2. 区間積

:::note[問題]
$l, r$ が与えられる. $a_l \cdot a_{l+1} \cdots a_{r-1}$ を求めよ.
:::

$[l, r)$ の積は、次の 3 つに分けて左から掛ける.

1. $l$ を含むブロックのうち $[l, r)$ に入る部分: 要素を 1 つずつ（$B$ 個以下）
2. $[l, r)$ に完全に含まれるブロック: $\mathrm{block}_j$ を 1 つずつ（$N/B$ 個以下）
3. $r$ を含むブロックのうち $[l, r)$ に入る部分: 要素を 1 つずつ（$B$ 個以下）

合計 $O(B + N/B)$ 回の演算で、$B = \sqrt{N}$ のとき $O(\sqrt{N})$ になる.
左から順に掛けるので、区間積だけなら交換法則も逆元も使わない.

### 3.3. 一点更新

:::note[問題]
$p, x$ が与えられる. $a_p \leftarrow a_p \cdot x$ とせよ. また、$p, x$ が与えられる. $a_p \leftarrow x$ とせよ.
:::

$a_p$ を含むブロックを $j = \lfloor p/B \rfloor$ とする.

- **`add`**（$a_p \leftarrow a_p \cdot x$）: $\mathrm{block}_j \leftarrow \mathrm{block}_j \cdot x$.
- **`set`**（$a_p \leftarrow x$）: $\mathrm{block}_j \leftarrow \mathrm{block}_j \cdot x \cdot a_p^{-1}$.

### 3.4. 二分探索

:::note[問題]
$l$ と、$f(e) = \text{true}$ で $f(a_l \cdots a_{r-1})$ が $r$ について単調（ある所から先はずっと false）な述語 $f$ が与えられる. $f(a_l \cdots a_{r-1}) = \text{true}$ となる最大の $r$ を求めよ.
:::


区間積と同じ 3 つの部分を左から見ていく. ブロック単位で進めるところは、ブロックを丸ごと掛けても $f$ が true のままなら進み、false になったらそのブロックの中を 1 要素ずつ見る.
これも $O(B + N/B) = O(\sqrt{N})$ である.

## 4. 参考資料

- [Sqrt Decomposition - cp-algorithms](https://cp-algorithms.com/data_structures/sqrt_decomposition.html)（ブロックへの分割と区間クエリ・一点更新の計算量）
- [Segtree - AtCoder Library](https://atcoder.github.io/ac-library/production/document_ja/segtree.html)（テンプレート引数 `op`, `e` と `max_right` のインターフェース）

## 5. コード

- `sqrt_decomposition<S, op, e, inv>`: 可換群 $(S, \mathrm{op})$ の列を管理する. `e()` は単位元、`inv(x)` は $x$ の逆元を返す.
- `sqrt_decomposition(n)`: 長さ $n$ で全要素 `e()` に初期化する. $O(n)$.
- `sqrt_decomposition(v)`: 列 `v` で初期化する. $O(n)$.
- `add(p, x)`: $a_p \leftarrow \mathrm{op}(a_p, x)$. $O(1)$.
- `set(p, x)`: $a_p \leftarrow x$. $O(1)$.
- `get(p)`: $a_p$ を返す. $O(1)$.
- `prod(l, r)`: $\mathrm{op}(a_l, \dots, a_{r-1})$ を返す. $l = r$ なら `e()`. $O(\sqrt{n})$.
- `all_prod()`: 全要素の積を返す. $O(1)$.
- `max_right(l, f)`: `f(prod(l, r))` が true となる最大の $r$ を返す. `f(e())` は true で、$f$ は単調であること. $O(\sqrt{n})$.

```cpp title="sqrt_decomposition.cpp"
template <class S, S (*op)(S, S), S (*e)(), S (*inv)(S)>
struct sqrt_decomposition {
  // 長さ n で全要素 e() に初期化する. O(n)
  sqrt_decomposition(int n = 0) : sqrt_decomposition(vector<S>(n, e())) {}

  // 列 v で初期化する. O(n)
  sqrt_decomposition(const vector<S>& v)
      : n(v.size()), b(max(1, (int)sqrt(v.size()))), all(e()), data(v), block((n + b - 1) / b, e()) {
    for (int i = 0; i < n; i++) {
      block[i / b] = op(block[i / b], data[i]);
      all = op(all, data[i]);
    }
  }

  // a[p] <- op(a[p], x). O(1)
  void add(int p, S x) {
    assert(0 <= p && p < n);
    data[p] = op(data[p], x);
    block[p / b] = op(block[p / b], x);
    all = op(all, x);
  }

  // a[p] <- x. O(1)
  void set(int p, S x) {
    assert(0 <= p && p < n);
    add(p, op(x, inv(data[p])));
  }

  // a[p] を返す. O(1)
  S get(int p) const {
    assert(0 <= p && p < n);
    return data[p];
  }

  // op(a[l], ..., a[r - 1]) を返す. l == r なら e(). O(√n)
  S prod(int l, int r) const {
    assert(0 <= l && l <= r && r <= n);
    S res = e();

    // 先頭の端数
    while (l < r && l % b != 0) res = op(res, data[l++]);

    // ブロック単位
    while (l + b <= r) {
      res = op(res, block[l / b]);
      l += b;
    }

    // 末尾の端数
    while (l < r) res = op(res, data[l++]);

    return res;
  }

  // 全要素の積を返す. O(1)
  S all_prod() const {
    return all;
  }

  // f(prod(l, r)) が true となる最大の r を返す. O(√n)
  // f(e()) == true で、f は単調（ある r から先はずっと false）であること
  template <class F>
  int max_right(int l, F f) const {
    assert(0 <= l && l <= n);
    assert(f(e()));
    S sm = e();

    // 先頭の端数
    while (l < n && l % b != 0) {
      if (!f(op(sm, data[l]))) return l;
      sm = op(sm, data[l++]);
    }

    // ブロック単位: 丸ごと掛けても true なら進む
    while (l + b <= n && f(op(sm, block[l / b]))) {
      sm = op(sm, block[l / b]);
      l += b;
    }

    // false になったブロック（または末尾の端数）の中を 1 つずつ見る
    while (l < n && f(op(sm, data[l]))) sm = op(sm, data[l++]);

    return l;
  }

 private:
  int n, b;  // 要素数, ブロックの長さ
  S all;     // 全要素の積
  vector<S> data, block;
};
```
