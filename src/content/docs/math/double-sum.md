---
title: "二重和"
status: unverified
category: summation
tags: [和の交換]
sidebar:
  order: 13
---
## 1. 概要

:::note[問題]
長さ $N$ の整数列 $A$ と関数 $f$ があらかじめ与えられる. 全ての空でない連続部分列について、区間和に $f$ を適用した値の総和

$$
Q(f) = \sum_{0 \le l < r \le N} f\left(\sum_{i=l}^{r-1} A_i\right)
$$

を求めよ.
:::

累積和を $S_0=0,\ S_r=\sum_{i=0}^{r-1}A_i$ とおくと、求める値は

$$
Q(f)=\sum_{0\le l<r\le N} f(S_r-S_l)
$$

となる. **FPS（形式的冪級数）の何を次数にするか**で、使える条件が変わる.

- **値を次数にする**と、積の係数から差ごとの出現回数が求まる. 差の分布が分かれば、$f$ は表で与えられた任意の関数でよい.
- **冪の指数を次数にする**と、積の係数から差の $k$ 乗和が求まる. $f$ が多項式なら、累積和の値域が広くても次数を小さく抑えられる.

どちらも積を取るときに $l<r$ の条件をどう扱うかが重要になる. まず $f(x-y)$ を $x$ と $y$ に分離できるか調べると、FPS を使わずに済む場合も多い.

| 条件 | 手法 | 時間計算量 |
| --- | --- | --- |
| $f(x-y)=\sum_{t=1}^D g_t(x)h_t(y)$ | 右端を固定して集計 | $O(ND)$ |
| $A_i\ge 0$、$f$ は任意 | 累積和の度数分布を畳み込み | $O(N+W\log(W+2))$ |
| $A_i$ の符号は任意、$f$ は偶関数 | 同じ畳み込みで絶対値ごとに集計 | $O(N+W\log(W+2))$ |
| $f$ は次数 $K$ の偶多項式 | FPS の対数と指数型母関数 | $O(N\log^2(N+1)+K\log(K+2))$ |

$W=\max_i S_i-\min_i S_i$ とする. 表では各関数の評価を定数時間とし、多項式は係数列で受け取る. 実装では $998244353$ を法として計算する.

## 2. 前提知識

- [畳み込み](../../fps/convolution/)
- [形式的冪級数](../../fps/formal-power-series/)（5 章で積・対数を使う）

## 3. 右端を固定して左端の寄与をまとめる

:::note[問題]
整数列 $A$ と、$f(x-y)=\sum_{t=1}^D g_t(x)h_t(y)$ を満たす関数列 $g,h$ が与えられる. $Q(f)$ を求めよ.
:::

右端 $r$ の寄与を $T_r$ とおく. 和の順序を入れ替えると、

$$
T_r=\sum_{l=0}^{r-1}f(S_r-S_l)
=\sum_{t=1}^D g_t(S_r)\underbrace{\sum_{l=0}^{r-1}h_t(S_l)}_{H_t(r)}
$$

となる. $H_t(1)=h_t(0)$ から始め、$T_r$ を答えに加えてから $H_t(r+1)=H_t(r)+h_t(S_r)$ と更新する. 更新を先に行うと空区間の寄与 $f(0)$ が混ざる.

例えば $f(x)=x^2$ なら、$(x-y)^2=x^2-2xy+y^2$ より

$$
T_r=rS_r^2-2S_r\sum_{l<r}S_l+\sum_{l<r}S_l^2.
$$

累積和の総和と二乗和を持てば $O(N)$ 時間で求まる. 一般に $f(x)=x^K$ なら二項定理より

$$
T_r=\sum_{j=0}^K \binom Kj S_r^{K-j}(-1)^j\sum_{l<r}S_l^j.
$$

二項係数を前計算し、各 $S_r$ の冪を低次から順に作れば $O(N(K+1))$ 時間で済む. 奇数の $K$ でも使える.

$f(x)=b^x$ なら $T_0=0$ として $T_r=b^{A_{r-1}}(T_{r-1}+1)$ と直接 DP してもよい. $1$ は長さ $1$ の区間を作るための項である. 負の指数が現れる場合は $b$ の逆元が必要になる.

### 3.1. コード

- `sum_interval_squares(a)` は全区間の区間和の二乗和を返す. $O(N)$ 時間、追加領域 $O(1)$.

```cpp title="sum_interval_squares.cpp"
using mint = modint998244353;

mint sum_interval_squares(const vector<ll> &a) {
  mint s = 0, sum = 0, sq = 0, ans = 0;
  int r = 0;
  for (ll x : a) {
    s += x;
    ++r;
    ans += r * s * s - 2 * s * sum + sq;
    sum += s;
    sq += s * s;
  }
  return ans;
}
```

## 4. 値を次数にする

:::note[問題]
非負整数列 $A$ と $f(0),\ldots,f(W)$ があらかじめ与えられる. 各 $d$ について区間和が $d$ となる区間の個数 $C_d$ を求め、$Q(f)$ を求めよ.
:::

畳み込みで扱いやすい二重和の基本形は $\sum_{i,j}a_i b_j f(i+j)$ である. $i+j=d$ ごとにまとめると

$$
\sum_{i,j} a_i b_j f(i+j)
=\sum_d f(d)[x^d]\left(\sum_i a_i x^i\right)\left(\sum_j b_j x^j\right).
$$

$[x^d]$ は $x^d$ の係数を表す. $f(i-j)$ なら $b_j$ を逆順に並べて差を和に変える. 例えば $f(d)=[d\text{ が素数}]$ でも、畳み込みの後で素数の添字だけを足せばよい.

一般の二重和 $\sum_{i,j} F(i,j)$ でも、**$i$ だけの因子、$j$ だけの因子をくくり出したときに、$i+j$ または $i-j$ だけの関数が残るか**を調べる. 例えば

$$
F(i,j)=u_i v_j \binom{i+j}{i}
=\frac{u_i}{i!}\frac{v_j}{j!}(i+j)!
$$

なら $a_i=u_i/i!$、$b_j=v_j/j!$、$f(d)=d!$ とおけばよい. 素数を法とする場合は $i+j$ の最大値が法未満とする. 一方、$F(i,j)=u_i v_j f(i+j)$ に $i<j$ という条件が付くと、同じ $i+j$ の対でも採用するかどうかが異なる. 積の係数だけでは一般に判定できない.

### 4.1. 差と添字の順序

$m=\min_i S_i$ とし、$B_v$ を $S_i-m=v$ となる添字の個数とする. 次の積を計算する.

$$
P(x)=\left(\sum_{u=0}^W B_u x^{W-u}\right)
     \left(\sum_{v=0}^W B_v x^v\right).
$$

$(W-u)+v=W+d$ は $v-u=d$ と同値なので、$[x^{W+d}]P$ は $S_r-S_l=d$ を満たす **順序付き対 $(l,r)$** の個数である. $l<r$ はまだ課していない.

- $d>0$ なら、$S$ が広義単調増加なので $S_l<S_r$ から $l<r$ が従う.
- $d=0$ なら、$l=r$ の $N+1$ 対を除き、$(l,r)$ と $(r,l)$ の重複を取り除く.

したがって

$$
C_0=\frac{[x^W]P-(N+1)}{2},\qquad
C_d=[x^{W+d}]P\quad(1\le d\le W),\qquad
Q(f)=\sum_{d=0}^W C_df(d).
$$

例えば $A=(2,0,1)$ では $S=(0,2,2,3)$、$B=(1,0,2,1)$ となる. $[x^3]P=6$ より $C_0=(6-4)/2=1$ で、分布は $(1,2,2,1)$ となる.

### 4.2. 負の要素がある場合

$A=(1,-1)$ と $A'=(0,1)$ の累積和は $(0,1,0)$ と $(0,0,1)$ で、度数分布は等しい. 区間和が $-1$ の区間は $A$ にだけ存在する. 度数分布から添字の順序は復元できない.

一方、$d>0$ なら $|S_r-S_l|=d$ となる異なる添字の組ごとに、$S_l<S_r$ を満たす順序付き対 $(l,r)$がちょうど $1$ 個ある. よって 4.1 節の $C_d$ は、符号が混在しても **区間和の絶対値** が $d$ となる区間数を表す. $f(-d)=f(d)$ なら $Q(f)=\sum_d C_df(d)$ が成り立つ.

:::caution
座標圧縮で値の順位を次数にすると差が変わる. 例えば $(0,1,100)$ を $(0,1,2)$ にすると、差 $1$ と差 $99$ を区別できない.
:::

### 4.3. コード

- `abs_interval_counts(a)` は区間和の絶対値ごとの個数を $998244353$ で割った余りを返す. 累積和が `ll` に収まり、$2W+1\le 2^{23}$ とする. 追加領域は $O(W+1)$.
- `auto c = abs_interval_counts({2, 0, 1});` では `c` は $(1,2,2,1)$ になる.

```cpp title="abs_interval_counts.cpp"
using mint = modint998244353;

vector<mint> abs_interval_counts(const vector<ll> &a) {
  ll s = 0, lo = 0, hi = 0;
  for (ll x : a) {
    s += x;
    chmin(lo, s);
    chmax(hi, s);
  }
  int w = hi - lo;
  vector<mint> b(w + 1);
  s = 0;
  ++b[-lo];
  for (ll x : a) {
    s += x;
    ++b[s - lo];
  }
  auto rev = b;
  ranges::reverse(rev);
  auto p = convolution(rev, b);
  vector<mint> c(p.begin() + w, p.end());
  c[0] = (c[0] - mint(a.size() + 1)) / 2;
  return c;
}
```

## 5. 冪の指数を次数にする

:::note[問題]
符号に制約のない整数列 $A$ と偶多項式 $f(x)=\sum_{k=0}^K c_k x^k$ の係数列があらかじめ与えられる. $Q(f)$ を $998244353$ で割った余りを求めよ. $K<998244353$ とする.
:::

例えば $f(x)=x^{100000}+3x^2+1$ で累積和が $10^{12}$ に達する場合、値を次数にすると配列が大きくなりすぎる. 代わりに $0\le k\le K$ について冪和 $p_k=\sum_{i=0}^N S_i^k$ を求める. $0^0=1$ とする.

### 5.1. 二項係数を階乗で分離する

指数型母関数 $E(x)=\sum_{k=0}^K p_k x^k/k!$ を作る. 二項定理より

$$
\begin{aligned}
k![x^k]E(-x)E(x)
&=\sum_{j=0}^k \binom kj (-1)^j p_j p_{k-j}\\
&=\sum_{l=0}^N\sum_{r=0}^N (S_r-S_l)^k.
\end{aligned}
$$

$k$ が正の偶数なら $l=r$ の寄与は $0$ で、$(l,r)$ と $(r,l)$ の寄与は等しい. 定数項は区間数を掛けて別に足すと、

$$
Q(f)=c_0\frac{N(N+1)}2+
\frac12\sum_{\substack{2\le k\le K\\ k\text{ は偶数}}}
c_k k![x^k]E(-x)E(x).
$$

奇数次では $(l,r)$ と $(r,l)$ が打ち消し合う. 例えば $f(x)=x$ なら積の一次係数は常に $0$ になる. 奇数次の項が少数かつ低次なら、奇数次の寄与だけを 3 章で求めて足せる.

### 5.2. 冪和を FPS の対数から求める

$p_k$ を定義通りに作ると $O(NK)$ 時間かかる. 多項式 $F(x)=\prod_{i=0}^N(1-S_i x)$ を分割統治で作ると、$F(0)=1$ なので形式的な対数が取れる.

$$
\log F(x)=\sum_{i=0}^N\log(1-S_i x)
=-\sum_{k=1}^K\frac{p_k}{k}x^k\pmod{x^{K+1}}.
$$

よって $p_0=N+1$、$k\ge 1$ では $p_k=-k[x^k]\log F(x)$ である. 積の構築に $O(N\log^2(N+1))$ 時間、対数と $E(-x)E(x)$ の計算に $O(K\log(K+2))$ 時間かかる.

### 5.3. コード

[形式的冪級数](../../fps/formal-power-series/) の `fps`、`mint` を使う. $S_0=0$ に対応する因子は $1$ なので積から省き、$p_0$ には $S_0$ を含める.

- `sum_even_polynomial(a, c)` は $Q(f)$ を返す. `c[k]` は $x^k$ の係数で、奇数次は $0$ とする. `c` は空でないとする. 畳み込みの長さが制限内に収まるように、例えば $N,K\le 2^{21}$ とする.
- `sum_even_polynomial({2, -1}, {1, 0, 1})` は $f(x)=1+x^2$ に対して $5+2+2=9$ を返す.

```cpp title="sum_even_polynomial.cpp"
mint sum_even_polynomial(const vector<ll> &a, const vector<mint> &c) {
  int n = a.size(), k = (int)c.size() - 1;
  mint ans = c[0] * n * (n + 1) / 2;
  if (n == 0 || k < 2) return ans;

  vector<mint> s(n + 1);
  for (int i = 0; i < n; ++i) s[i + 1] = s[i] + a[i];
  auto product = [&](auto &&self, int l, int r) -> fps {
    if (r - l == 1) return fps{1, -s[l]};
    int m = (l + r) / 2;
    return self(self, l, m) * self(self, m, r);
  };
  fps log_f = product(product, 1, n + 1).log(k + 1);

  vector<mint> fact(k + 1, 1);
  for (int i = 1; i <= k; ++i) fact[i] = fact[i - 1] * i;
  fps e(k + 1);
  e[0] = n + 1;
  mint inv_fact = fact[k].inv();
  for (int i = k; i >= 1; --i) {
    e[i] = -log_f[i] * i * inv_fact;
    inv_fact *= i;
  }
  fps neg = e;
  for (int i = 1; i <= k; i += 2) neg[i] = -neg[i];
  fps h = neg * e;
  for (int i = 2; i <= k; i += 2) ans += c[i] * fact[i] * h[i] / 2;
  return ans;
}
```

## 6. 参考資料

- [畳み込み](../../fps/convolution/)（多項式の積と差の数え上げ）
- [形式的冪級数](../../fps/formal-power-series/)（5 章の対数、8.1 節の実装、9 章の分割統治）
