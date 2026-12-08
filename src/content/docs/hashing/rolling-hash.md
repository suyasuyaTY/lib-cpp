---
title: "ローリングハッシュ"
sidebar:
  order: 1
---
## 1. 概要

:::note[問題]
長さ $n$ の列 $s$（文字列や整数列）が与えられる. $s$ は変化しない. 次のクエリに答えよ.

- $l_1, r_1, l_2, r_2$ が与えられる. 区間 $s[l_1, r_1)$ と区間 $s[l_2, r_2)$ が一致するかを判定せよ.
- $l_1, l_2$ が与えられる. 位置 $l_1$ 以降と位置 $l_2$ 以降の最長共通接頭辞の長さを求めよ.
:::

**ローリングハッシュ**は、列（文字列や整数列）の要素を係数とする多項式に乱択した値を代入し、得た値を列のハッシュ値とする方法である.

- 長さ $n$ の列について $O(n)$ の前計算をすると、任意の区間 $[l,r)$ のハッシュ値が $O(1)$ で求まる.
- 2 つの区間が一致するかを、ハッシュ値の比較で $O(1)$ で判定できる. 判定は高確率で正しい.
- 2 つの列を連結した列のハッシュ値も $O(1)$ で求まる. 二分探索と組み合わせると、最長共通接頭辞の長さが $O(\log n)$ で求まる.

要素の比較しか使わないので、文字列に限らず整数列にも使える.

## 2. 前提知識

- $\bmod p$ での四則演算.
- [Schwartz–Zippel の補題](https://info.atcoder.jp/entry/algorithm_lectures/polynomial_over_Fp)（衝突確率の評価）.

## 3. ローリングハッシュ

### 3.1. 定義

素数 $p$ を固定し、基数 $B$ を $\lbrace0,1,\dots,p-1\rbrace$ から一様ランダムに選ぶ. 要素が $0$ 以上 $p-1$ 未満の整数である列 $s=(s_0,s_1,\dots,s_{n-1})$ のハッシュ値を

$$
H(s)=\sum_{i=0}^{n-1}(s_i+1)B^{\,n-1-i}\bmod p
$$

と定める. 空列のハッシュ値は $0$ である.
$s_i$ ではなく $s_i+1$ を係数にするのは、先頭に $0$ を足した列 $(0,s_0,\dots,s_{n-1})$ と $s$ を区別するためである.

### 3.2. 区間のハッシュ値

:::note[問題]
長さ $n$ の列 $s$ が与えられる. $l, r$ $(0 \le l \le r \le n)$ が与えられるたびに、区間 $s[l,r)=(s_l,\dots,s_{r-1})$ のハッシュ値 $H(s[l,r))$ を $O(1)$ 時間で求めよ.
:::

$s$ の長さ $i$ の接頭辞のハッシュ値を $h_i=H(s_0,\dots,s_{i-1})$ とおくと

$$
h_0=0,\qquad h_{i+1}=h_iB+(s_i+1)\bmod p
$$

で、$h_0,\dots,h_n$ と $B^0,\dots,B^n$ が $O(n)$ で求まる. 区間 $s[l,r)=(s_l,\dots,s_{r-1})$ のハッシュ値は

$$
H(s[l,r))=h_r-h_lB^{\,r-l}\bmod p
$$

で $O(1)$ で求まる. $h_r=h_lB^{\,r-l}+H(s[l,r))$ が成り立つからである.

同様に、列 $t,u$ を連結した列 $t+u$ のハッシュ値は

$$
H(t+u)=H(t)\,B^{|u|}+H(u)\bmod p
$$

である.

### 3.3. 衝突確率

長さ $n$ 以下の異なる 2 つの列 $s,t$ について、$H(s)-H(t)$ を $B$ の多項式とみると、0 でない次数 $n-1$ 以下の多項式になる（長さが異なる場合も、長い方の先頭の係数 $s_0+1$ が $0$ でないので 0 にならない）.
したがって [Schwartz–Zippel の補題](https://info.atcoder.jp/entry/algorithm_lectures/polynomial_over_Fp) より、$H(s)=H(t)$ となる確率は $(n-1)/p$ 以下で、ハッシュ値による一致判定は高確率で正しい. 比較を $Q$ 回行うとき、どれかで衝突する確率は $Q(n-1)/p$ 以下になる.

- $p\approx10^9$ の法 1 つでは、$n=Q=10^5$ でも上の評価が $1$ を超え、衝突が起こりうる. 法を 2 つ使うか、大きな法を使う.
- 5 章のコードは $p=2^{61}-1$（メルセンヌ素数）を使う. $n=Q=10^6$ でも評価は $10^{12}/(2.3\times10^{18})<10^{-6}$ である.
- $B$ を固定すると、衝突する入力を作ることができる（anti-hash）. $B$ は実行ごとに乱択する. 法を $2^{64}$ にする（オーバーフローに任せる）方法は、$B$ によらず衝突する入力が知られているので使わない.

### 3.4. $p=2^{61}-1$ での乗算

:::note[問題]
$p=2^{61}-1$ とする. 整数 $a,b$ $(0\le a,b<p)$ が与えられる. $ab\bmod p$ を割り算を使わずに求めよ.
:::

$a,b<p$ の積 $ab$ は $2^{122}$ 未満なので、128 ビット整数で計算してから $\bmod p$ をとる. $ab=x\cdot2^{61}+y$（$0\le y<2^{61}$）と分けると、$2^{61}\equiv1\pmod p$ より

$$
ab\equiv x+y\pmod p
$$

である. $x+y<2p$ なので、$x+y\ge p$ なら $p$ を 1 回引けば $\bmod p$ になる. 割り算を使わないので速い.

### 3.5. 最長共通接頭辞と辞書順の比較

:::note[問題]
列 $s, t$ と位置 $l_1, l_2$ が与えられる. 区間 $s[l_1,\dots)$ と区間 $t[l_2,\dots)$ の最長共通接頭辞の長さと、2 つの区間の辞書順の大小を求めよ.
:::

区間 $s[l_1,\dots)$ と区間 $t[l_2,\dots)$ の最長共通接頭辞の長さ $k$ は、「長さ $m$ の接頭辞のハッシュ値が一致する」が $m\le k$ のとき真、$m>k$ のとき（高確率で）偽になることから、$m$ についての二分探索で $O(\log n)$ で求まる.
$k$ が分かれば、$s_{l_1+k}$ と $t_{l_2+k}$ を比べて 2 つの区間の辞書順の大小も分かる.

## 4. 参考資料

- [安全で爆速なRollingHashの話 - Qiita (keymoon)](https://qiita.com/keymoon/items/11fac5627672a6d6a9f6)（法 $2^{61}-1$ と高速な乗算、衝突確率、法 $2^{64}$ の危険性）
- [String Hashing - cp-algorithms](https://cp-algorithms.com/string/string-hashing.html)（多項式ハッシュ、区間のハッシュ値、比較回数と衝突確率の目安）
- [Rolling hash - Wikipedia](https://en.wikipedia.org/wiki/Rolling_hash)（多項式によるローリングハッシュの定義）
- [Schwartz–Zippel の補題 - AtCoder Algorithm Lectures](https://info.atcoder.jp/entry/algorithm_lectures/polynomial_over_Fp)（衝突確率の評価）

## 5. コード

- `rolling_hash(s)`: 列 `s`（`string` や `vector<int>` など）から構築する. 要素は $0$ 以上 $2^{61}-2$ 未満の整数とする（`char` は `unsigned char` として扱う）. $O(n)$.
- `get(l, r)`: 区間 $[l,r)$ のハッシュ値. $O(1)$.
- `concat(h1, h2, len2)`: ハッシュ値 `h1` の列の後ろに、長さ `len2` でハッシュ値 `h2` の列を連結した列のハッシュ値. `len2` は構築に使った列の長さ以下. $O(1)$.
- `lcp(a, l1, b, l2)`: `a` の列の位置 `l1` 以降と `b` の列の位置 `l2` 以降の最長共通接頭辞の長さ. $O(\log n)$.

基数はプログラムの実行ごとに 1 回だけ乱択し、すべての `rolling_hash` で共有する. 別々の列から作った `rolling_hash` どうしでもハッシュ値を比較できる.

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

  // 基数. 実行ごとに 1 回だけ乱択する
  static u64 base() {
    static const u64 B = mt19937_64(chrono::steady_clock::now().time_since_epoch().count())() % MOD;
    return B;
  }

  vector<u64> pref, pw;  // pref[i] = 長さ i の接頭辞のハッシュ値, pw[i] = B^i

  template <class Seq>
  explicit rolling_hash(const Seq &s) : pref(s.size() + 1, 0), pw(s.size() + 1, 1) {
    using U = make_unsigned_t<typename Seq::value_type>;
    u64 B = base();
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
  int ok = 0, ng = min(a.size() - l1, b.size() - l2) + 1;
  while (ng - ok > 1) {
    int m = (ok + ng) / 2;
    (a.get(l1, l1 + m) == b.get(l2, l2 + m) ? ok : ng) = m;
  }
  return ok;
}
```
