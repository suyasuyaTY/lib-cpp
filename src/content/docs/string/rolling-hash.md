---
title: "ローリングハッシュ"
status: verified
category: sequence
tags: [ハッシュ, セグメント木, 回文, 共通接頭辞]
sidebar:
  order: 7
---
## 1. 概要

:::note[問題]
長さ $n$ の文字列 $s$ が与えられる. 次のクエリをオンラインで処理せよ.

- 位置 $i$ の文字を $c$ に変更する.
- 部分文字列 $s[l,r)$ が回文か判定せよ.
- 部分文字列 $s[l_1,r_1)$ と $s[l_2,r_2)$ が一致するか判定せよ.
:::

**ローリングハッシュ**は、文字を係数とする多項式に乱択した基数 $B$ を代入し、文字列を整数で表す手法である. 文字列を連結したときのハッシュ値を $O(1)$ で計算できる.

- 一点更新がある場合は、[セグメント木](../../data-structure/segment-tree/)に順方向と逆方向のハッシュ値を持たせる. 構築は $O(n)$、各クエリは $O(\log n)$ である.
- 文字列が変化しない場合は、接頭辞のハッシュ値を $O(n)$ で前計算すると、区間の一致を $O(1)$ で判定できる.

ハッシュ値による判定は高確率で正しい.

## 2. 前提知識

- [セグメント木](../../data-structure/segment-tree/)（モノイドと区間積）
- [Schwartz–Zippel の補題](https://info.atcoder.jp/entry/algorithm_lectures/polynomial_over_Fp)（衝突確率の評価）

## 3. 文字列の連結

### 3.1. 順方向と逆方向のハッシュ値

素数 $p=2^{61}-1$ を法とし、基数 $B$ を指定しない場合は、$257$ 以上 $p-2$ 以下の整数から $B$ を一様ランダムに選ぶ. 文字 $c$ の符号 $e(c)$ は、符号なしバイトとしての値に $1$ を足した値とする. 以下の演算はすべて $\bmod p$ で行う.

長さ $m$ の文字列 $x$ と、$x$ を反転した文字列 $x^{\mathrm{rev}}$ に対し、順方向と逆方向のハッシュ値を

$$
F(x)=\sum_{i=0}^{m-1}e(x_i)B^i,\qquad
R(x)=F(x^{\mathrm{rev}})=\sum_{i=0}^{m-1}e(x_i)B^{m-1-i}
$$

と定める. 例えば $e(\mathtt a)=a, e(\mathtt b)=b, e(\mathtt c)=c$ と書くと、

$$
F(\mathtt{abc})=a+bB+cB^2,\qquad
R(\mathtt{abc})=c+bB+aB^2
$$

となる. $F(x)=R(x)$ なら $x$ を回文と判定する. 異なる文字列のハッシュ値が一致することを**衝突**という. [Schwartz–Zippel の補題](../../hashing/schwartz-zippel/)より、乱択と独立に与えられた文字列の一致判定と回文判定は高確率で正しい.

### 3.2. 区間積

文字列 $x$ に対して $P(x)=B^{|x|}$ とおく. 文字列 $x,y$ を順に連結した文字列を $xy$ と書く.

<span id="property-1"></span>

:::note[性質 1]
$$
\begin{aligned}
F(xy)&=F(x)+P(x)F(y),\\
R(xy)&=R(y)+P(y)R(x),\\
P(xy)&=P(x)P(y).
\end{aligned}
$$
:::

<details><summary>証明</summary>

$xy$ での $y_i$ の位置は $|x|+i$ なので、$y_i$ の寄与は $e(y_i)B^{|x|+i}$ である. $y$ の全文字の寄与を足すと $P(x)F(y)$ になる.

$(xy)^{\mathrm{rev}}=y^{\mathrm{rev}}x^{\mathrm{rev}}$ に順方向の式を適用すると、逆方向の式を得る. また $B^{|x|+|y|}=B^{|x|}B^{|y|}$ である.

</details>

セグメント木の各ノードに $S(x)=(F(x),R(x),P(x),|x|)$ を持たせる. 区間積は $S(x)\cdot S(y)=S(xy)$ とする. 文字列の連結は結合的で、単位元は空文字列に対応する $(0,0,1,0)$ である.

ACL の `segtree` は `op(a, b)` と `e()` を呼び出すため、構造体内で定義する場合は `static` 関数にする. $P(x)$ を区間積に含めると、`op` は引数だけで計算でき、基数の累乗表も不要になる.

### 3.3. 法 $2^{61}-1$ での乗算

$0\le a,b<p$ の積 $ab$ は $2^{122}$ 未満なので、128 ビット整数で計算できる. $ab=q\cdot 2^{61}+r$（$0\le r<2^{61}$）と分けると、$2^{61}\equiv 1\pmod p$ より $ab\equiv q+r\pmod p$ となる. $q+r<2p$ なので、$q+r\ge p$ なら $p$ を $1$ 回引けばよい.

### 3.4. コード

- `rolling_hash_segtree(s, B)` は列 `s`（`string` や `vector<int>` など）から基数 `B` で構築する. `B` を省略すると構築ごとに乱択する. 計算量は $O(n)$ である.
- `base` は構築に使った基数を表す.
- `set(i, c)` は $s_i$ を $c$ に変更する. $O(\log n)$.
- `prod(l, r)` は $S(s[l,r))$ を返す. $O(\log n)$.
- `is_palindrome(l, r)` は $s[l,r)$ が回文か判定する. $O(\log n)$.
- `op(a, b)` は区間 `a`, `b` を順に連結した区間の情報を返す. $O(1)$.

列の要素は $0$ 以上 $p-2$ 以下の整数とし、`char` は `unsigned char` として扱う. 基数を指定する場合は $2\le B\le p-2$ とする. 高確率で正しいという保証には基数の乱択が必要である.

```cpp title="rolling_hash_segtree.cpp"
struct rolling_hash_segtree {
  using u64 = uint64_t;
  using u128 = __uint128_t;
  static constexpr u64 MOD = (1ULL << 61) - 1;

  static u64 add(u64 a, u64 b) {
    a += b;
    return a >= MOD ? a - MOD : a;
  }
  static u64 mul(u64 a, u64 b) {
    u128 t = (u128)a * b;
    u64 r = (u64)(t >> 61) + (u64)(t & MOD);
    return r >= MOD ? r - MOD : r;
  }

  struct S {
    u64 forward, reverse, power;
    int len;
  };
  static S op(S a, S b) {
    return {
        add(a.forward, mul(a.power, b.forward)),
        add(b.reverse, mul(b.power, a.reverse)),
        mul(a.power, b.power),
        a.len + b.len,
    };
  }
  static S e() { return {0, 0, 1, 0}; }

  static u64 random_base() {
    static mt19937_64 rng(chrono::steady_clock::now().time_since_epoch().count());
    return uniform_int_distribution<u64>(257, MOD - 2)(rng);
  }

  const u64 base;
  segtree<S, op, e> seg;

  template <class T>
  S leaf(T c) const {
    u64 x = (u64)(make_unsigned_t<T>)c + 1;
    return {x, x, base, 1};
  }

  template <class Seq>
  explicit rolling_hash_segtree(const Seq& s, u64 B = random_base()) : base(B) {
    assert(2 <= base && base <= MOD - 2);
    vector<S> v(s.size());
    for (int i = 0; i < (int)s.size(); i++) v[i] = leaf(s[i]);
    seg = decltype(seg)(v);
  }

  explicit rolling_hash_segtree(const char* s, u64 B = random_base())
      : rolling_hash_segtree(string_view(s), B) {}

  template <class T>
  void set(int i, T c) { seg.set(i, leaf(c)); }
  S prod(int l, int r) { return seg.prod(l, r); }
  bool is_palindrome(int l, int r) {
    S x = prod(l, r);
    return x.forward == x.reverse;
  }
};
```

複数の列を比較するときは、最初の列で乱択した `base` をほかの列にも渡す. 同じ列に対して複数のハッシュを取りたいときは、毎回基数を省略する.

## 4. 更新がない場合

:::note[問題]
変化しない列 $s,t$ が与えられる. 指定された $2$ 区間が一致するか判定せよ. また、位置 $i,j$ が与えられたとき、接尾辞 $s[i,|s|)$ と $t[j,|t|)$ の最長共通接頭辞の長さを求めよ.
:::

$n=\max(|s|,|t|)$ とする. 逆方向のハッシュ値 $R$ を使うと、末尾に文字を追加するたびに既存の各項の指数が $1$ 増える. 接頭辞のハッシュ値 $h_i=R(s[0,i))$ は

$$
h_0=0,\qquad h_{i+1}=Bh_i+e(s_i)
$$

で求まる. 性質 1 を $s[0,r)=s[0,l)\,s[l,r)$ に適用すると、

$$
R(s[l,r))=h_r-B^{r-l}h_l
$$

となる. $s,t$ の接頭辞のハッシュ値と $B^0,\ldots,B^n$ を $O(n)$ で前計算すれば、区間の長さとハッシュ値を $O(1)$ で比較できる.

最長共通接頭辞の長さを $k$ とすると、長さ $m$ の接頭辞が一致するのは $m\le k$ の場合に限る. 一致する最大の $m$ を二分探索すれば、$k$ を $O(\log n)$ で求められる. 辞書順を比較するには、接尾辞の一方が長さ $k$ なら長さを比べ、両方が $k$ より長ければ $s_{i+k}$ と $t_{j+k}$ を比べる.

### 4.1. コード

セグメント木と同じ基数を指定すると、`get(l, r)` はセグメント木の `prod(l, r).reverse` と一致する.

- `rolling_hash(s, B)`: 列 `s`（`string` や `vector<int>` など）から構築する. 要素は $0$ 以上 $2^{61}-2$ 未満の整数とする（`char` は `unsigned char` として扱う）. $O(n)$.
- `get(l, r)`: 区間 $[l,r)$ のハッシュ値. $O(1)$.
- `concat(h1, h2, len2)`: ハッシュ値 `h1` の列の後ろに、長さ `len2` でハッシュ値 `h2` の列を連結した列のハッシュ値. `len2` は構築に使った列の長さ以下. $O(1)$.
- `lcp(a, l1, b, l2)`: `a` の列の位置 `l1` 以降と `b` の列の位置 `l2` 以降の最長共通接頭辞の長さ. $O(\log n)$.

基数 `B` を省略すると構築ごとに乱択する. 異なる列の比較や `lcp` には、`rolling_hash a(s), b(t, a.base);` のように同じ基数を使う.

```cpp title="rolling_hash.cpp"
struct rolling_hash {
  using u64 = unsigned long long;
  static constexpr u64 MOD = (1ULL << 61) - 1;

  static u64 add(u64 a, u64 b) {
    a += b;
    return a >= MOD ? a - MOD : a;
  }
  static u64 sub(u64 a, u64 b) { return a >= b ? a - b : a + MOD - b; }
  static u64 mul(u64 a, u64 b) {
    __uint128_t t = (__uint128_t)a * b;
    u64 r = (u64)(t >> 61) + (u64)(t & MOD);
    return r >= MOD ? r - MOD : r;
  }

  static u64 random_base() {
    static mt19937_64 rng(chrono::steady_clock::now().time_since_epoch().count());
    return uniform_int_distribution<u64>(257, MOD - 2)(rng);
  }

  const u64 base;
  vector<u64> pref, pw;  // pref[i] = 長さ i の接頭辞のハッシュ値, pw[i] = B^i

  template <class Seq>
  explicit rolling_hash(const Seq& s, u64 B = random_base())
      : base(B), pref(s.size() + 1, 0), pw(s.size() + 1, 1) {
    using U = make_unsigned_t<typename Seq::value_type>;
    assert(2 <= base && base <= MOD - 2);
    for (int i = 0; i < (int)s.size(); i++) {
      pw[i + 1] = mul(pw[i], B);
      pref[i + 1] = add(mul(pref[i], B), (u64)(U)s[i] + 1);
    }
  }

  int size() const { return (int)pref.size() - 1; }

  // 区間 [l, r) のハッシュ値
  u64 get(int l, int r) const { return sub(pref[r], mul(pref[l], pw[r - l])); }

  // ハッシュ値 h1 の列の後ろに, 長さ len2 でハッシュ値 h2 の列を連結した列のハッシュ値
  u64 concat(u64 h1, u64 h2, int len2) const { return add(mul(h1, pw[len2]), h2); }
};

// a の位置 l1 以降と b の位置 l2 以降の最長共通接頭辞の長さ
int lcp(const rolling_hash &a, int l1, const rolling_hash &b, int l2) {
  assert(a.base == b.base);
  int ok = 0, ng = min(a.size() - l1, b.size() - l2) + 1;
  while (ng - ok > 1) {
    int m = (ok + ng) / 2;
    (a.get(l1, l1 + m) == b.get(l2, l2 + m) ? ok : ng) = m;
  }
  return ok;
}
```

## 5. 参考資料

- [安全で爆速なRollingHashの話 - Qiita (keymoon)](https://qiita.com/keymoon/items/11fac5627672a6d6a9f6)（法 $2^{61}-1$ と高速な乗算、衝突確率、法 $2^{64}$ の危険性）
- [String Hashing - cp-algorithms](https://cp-algorithms.com/string/string-hashing.html)（多項式ハッシュ、区間のハッシュ値、比較回数と衝突確率の目安）
- [Rolling hash - Wikipedia](https://en.wikipedia.org/wiki/Rolling_hash)（多項式によるローリングハッシュの定義）
- [Schwartz–Zippel の補題 - AtCoder Algorithm Lectures](https://info.atcoder.jp/entry/algorithm_lectures/polynomial_over_Fp)（衝突確率の評価）
- [AtCoder Library の segtree](https://atcoder.github.io/ac-library/production/document_ja/segtree.html)（モノイドの指定と区間積）
- [AtCoder Library の segtree.hpp](https://github.com/atcoder/ac-library/blob/master/atcoder/segtree.hpp)（`op` と `e` の呼び出し方）
