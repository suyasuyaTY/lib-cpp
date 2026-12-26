---
title: "形式的冪級数（FPS）"
status: verified
category: series
tags: [多項式]
sidebar:
  order: 4
---
## 1. 概要

:::note[問題]
$\bmod p$（$p$ は NTT が使える素数）の係数を持つ形式的冪級数 $A(x) = a_0 + a_1 x + a_2 x^2 + \cdots$ と正整数 $n$ が与えられる. $1 / A$、$\log A$、$\exp A$、$A^k$ の先頭 $n$ 項を $O(n \log n)$ 時間で求めよ. また、多項式の商と余り、多くの多項式の積を求めよ.
:::

数列 $a_0, a_1, a_2, \dots$ を

$$
A(x) = a_0 + a_1 x + a_2 x^2 + \cdots
$$

という「無限次の多項式」として扱ったものを **形式的冪級数**（formal power series, FPS）という. 以下では、FPS の逆元・$\log$・$\exp$・累乗と多項式の割り算を $O(N \log N)$ で計算する方法を説明する. 

実装は 11 章の `fps` 型（`vector<mint>` に演算を足したもの）を使う. 主な操作と計算量は次のとおり. $N$ は扱う項数である.

| 操作 | 内容 | 計算量 |
| --- | --- | --- |
| `f + g`, `f - g`, `f * c` | 和・差・定数倍 | $O(N)$ |
| `f * g` | 積（3 章） | $O(N \log N)$ |
| `f.inv(n)` | $1 / f \bmod x^n$（4 章） | $O(n \log n)$ |
| `f.log(n)` | $\log f \bmod x^n$（5 章） | $O(n \log n)$ |
| `f.exp(n)` | $\exp f \bmod x^n$（6 章） | $O(n \log n)$ |
| `f.pow(k, n)` | $f^k \bmod x^n$（7 章） | $O(n \log n)$ |
| `f / g`, `f % g` | 多項式としての商と余り（8 章） | $O(N \log N)$ |
| `prod_all(prod_all, l, r)` | 多くの多項式の積（9 章） | $O(D \log D \log K)$ |

## 2. 前提知識

- [畳み込み](../../fps/convolution/)：FPS の積の計算.

## 3. 定義と記法

$A(x) = \sum_{n \ge 0} a_n x^n$ の $x^n$ の係数を $[x^n] A(x)$ と書く. $x$ に値は代入せず、係数の列だけを扱う.

$A(x) = \sum a_n x^n$、$B(x) = \sum b_n x^n$ の和・差・積は多項式と同じように定める.

$$
[x^n] (A \pm B) = a_n \pm b_n, \qquad [x^n] (AB) = \sum_{i + j = n} a_i b_j
$$

積は係数の列の畳み込みである.

$[x^n](AB)$ は $a_0, \dots, a_n$ と $b_0, \dots, b_n$ だけで決まる. そこで、$n$ 次以上の項を捨てた先頭 $n$ 項を「$A \bmod x^n$」と書き、必要な次数までの項だけを持って計算する. $A \equiv B \pmod{x^n}$ は、$A$ と $B$ の先頭 $n$ 項が一致することを表す.

## 4. 逆元（inv）

:::note[問題]
FPS $A$（$a_0 \ne 0$）と正整数 $n$ が与えられる. $A(x) B(x) = 1$ を満たす FPS $B$ の先頭 $n$ 項を求めよ.
:::

### 4.1. 逆元の存在と漸化式

$A(x) B(x) = 1$ を満たす $B(x)$ を $A(x)$ の **逆元** といい、$1 / A(x)$ と書く. 逆元は $a_0 \ne 0$ のときに限って存在する.

$AB = 1$ の係数を比べると、$a_0 b_0 = 1$ と、$n \ge 1$ について $\sum_{i=0}^{n} a_i b_{n-i} = 0$ が成り立つ. よって

$$
b_0 = a_0^{-1}, \qquad b_n = -a_0^{-1} \sum_{i=1}^{n} a_i b_{n-i} \quad (n \ge 1)
$$

で $b_n$ が小さい順に決まる. $a_0 = 0$ なら $a_0 b_0 = 1$ を満たす $b_0$ がないので、逆元は存在しない.

FPS の割り算 $A / B$ は $A$ と $1 / B$ の積として計算する（`f * g.inv(n)`）.

:::caution
ライブラリの `f / g` は FPS の割り算ではなく、多項式としての商（8 章）である.
:::

### 4.2. Newton 法

$A$ の逆元 $B = 1 / A$ の先頭 $k$ 項を $B_k = B \bmod x^k$ とする. $B_k$ から $B_{2k}$ を

$$
B_{2k} \equiv B_k (2 - A B_k) \pmod{x^{2k}}
$$

で求められる. $B_1 = a_0^{-1}$ から始めて項数を 2 倍ずつ増やす.

<details><summary>証明</summary>

$B_{2k}$ と $B_k$ は先頭 $k$ 項が一致するので、ある FPS $R$ を使って $B_{2k} - B_k = x^k R$ と書ける. 両辺を 2 乗すると $(B_{2k} - B_k)^2 = x^{2k} R^2$ なので

$$
B_{2k}^2 - 2 B_{2k} B_k + B_k^2 \equiv 0 \pmod{x^{2k}}
$$

である. 両辺に $A$ を掛けて $A B_{2k} \equiv 1 \pmod{x^{2k}}$ を使うと

$$
B_{2k} - 2 B_k + A B_k^2 \equiv 0 \pmod{x^{2k}}
$$

となり、$B_{2k} \equiv 2 B_k - A B_k^2 = B_k (2 - A B_k)$ が得られる.

</details>

先頭 $n$ 項は $O(n \log n)$ で求まる.

<details><summary>計算量</summary>

長さ $p$ と $q$ の列の畳み込みは、ある定数 $C$ を使って $C (p + q) \log (p + q)$ 以下の時間で計算できる. 10 章の実装は $B_{2k}$ を $2 B_k - A B_k^2$ として計算するので、$B_k$ から $B_{2k}$ を求める段でかかる時間は次のとおり.

- $B_k^2$：長さ $k$ と $k$ の畳み込みで、$C \cdot 2k \log 2k$ 以下.
- $A B_k^2 \bmod x^{2k}$：$A$ の先頭 $2k$ 項と $B_k^2$（長さ $2k - 1$）の畳み込みで、$C \cdot 4k \log 4k$ 以下.
- $2 B_k - A B_k^2$ を作る足し算と、先頭 $2k$ 項の切り出し：ある定数 $C'$ を使って $C' k$ 以下.

合わせて $(6 C \log 4k + C') k$ 以下である. $n$ 以上の最小の 2 冪を $n'$ とすると（$n' < 2n$）、$k$ は $1, 2, 4, \dots, n'/2$ をとり、どの段でも $\log 4k \le \log 2n'$ である. よって全体の時間は

$$
\sum_{k = 1, 2, \dots, n'/2} (6 C \log 4k + C') k \le (6 C \log 2n' + C') \left( 1 + 2 + \cdots + \frac{n'}{2} \right) < (6 C \log 2n' + C') \, n'
$$

以下である.以上より、計算量は $O(n \log n)$ である.

</details>

## 5. log

:::note[問題]
定数項が $1$ の FPS $A$ と正整数 $n$ が与えられる. $\log A$ の先頭 $n$ 項を $O(n \log n)$ 時間で求めよ.
:::

微分と積分を係数ごとに定める.

$$
\begin{aligned}
\left( \sum_{n \ge 0} a_n x^n \right)' &= \sum_{n \ge 1} n a_n x^{n-1} \\
\int_0^x \sum_{n \ge 0} a_n t^n \, dt &= \sum_{n \ge 0} \frac{a_n}{n + 1} x^{n+1}
\end{aligned}
$$

法を素数 $p$ とし、積分する係数の個数を $m < p$ とする. $1, \dots, m$ の逆元を $u_i = i^{-1}$ とおく. $p = \lfloor p/i \rfloor i + (p \bmod i)$ より

$$
u_1 = 1, \qquad u_i = -\lfloor p/i \rfloor u_{p \bmod i} \pmod p \quad (2 \le i \le m)
$$

が成り立つ. $1 \le p \bmod i < i$ なので、$i$ の昇順に出力配列に $u_i$ を書き込み、最後に各 $u_i$ に $a_{i-1}$ を掛ければ $O(m)$ 時間で積分できる.

定数項が $1$ の $A$ に対して、$\log A$ を

$$
\log A(x) = \int_0^x \frac{A'(t)}{A(t)} \, dt
$$

で計算する. 逆元と積で計算できるので $O(n \log n)$ である. 積分で $n + 1$ で割るので、求める項数は mod より小さくなければならない.

:::caution
実数のときと同じように考えると、定積分の結果は

$$
\int_0^x \frac{A'(t)}{A(t)} \, dt = \log A(x) - \log A(0) = \log A(x) - \log a_0
$$

である. $\log A$ の定数項 $\log a_0$ が mod の世界で表せるのは $a_0 = 1$（$\log 1 = 0$）のときだけなので、定数項が $1$ の $A$ に限る.
:::

$\log$ は実数の場合と同じ性質 $\log (AB) = \log A + \log B$ を持つ. $(AB)' / (AB) = A' / A + B' / B$ による.

## 6. exp

:::note[問題]
定数項が $0$ の FPS $A$ と正整数 $n$ が与えられる. $\exp A$ の先頭 $n$ 項を $O(n \log n)$ 時間で求めよ.
:::

定数項が $0$ の $A$ に対して、

$$
\exp A = \sum_{k \ge 0} \frac{A^k}{k!}
$$

と定める. $A^k$ は $k$ 次未満の項を持たないので、各係数は有限個の和である. $\exp$ と $\log$ は互いに逆の操作で、$\log (\exp A) = A$ が成り立つ.

:::caution
定数項 $a_0$ が $0$ でないと、$A^k$ がすべて定数項を持つので、$\exp A$ の各係数が無限個の和になる. 

$\exp A = e^{a_0} \exp (A - a_0)$ と分けても、$e^{a_0}$ は mod の世界で定まらない.
:::

$G = \exp A$ の先頭 $m$ 項を $G_m$ とすると、

$$
G_{2m} \equiv G_m (1 + A - \log G_m) \pmod{x^{2m}}
$$

で項数を 2 倍ずつ増やせる.

<details><summary>証明</summary>

$E = A - \log G_m$ とおく. $\log G_m \equiv \log G = A \pmod{x^m}$ なので $E \equiv 0 \pmod{x^m}$ である. $\log G - \log G_m = E$ より $\log (G / G_m) = E$、つまり $G = G_m \exp E$. $E^2$ は $2m$ 次未満の項を持たないので

$$
\exp E = 1 + E + \frac{E^2}{2!} + \cdots \equiv 1 + E \pmod{x^{2m}}
$$

となり、$G \equiv G_m (1 + E) \pmod{x^{2m}}$ が得られる.

</details>

$G_m$ から $G_{2m}$ を求める段は、$\log G_m$ の先頭 $2m$ 項（$2m$ 項の逆元と畳み込み）と、長さ $m$ と $2m$ の積の計算である. 4.2 節と同じように評価でき、計算量は $O(n \log n)$ である.
## 7. pow

:::note[問題]
FPS $A$ と非負整数 $k$、正整数 $n$ が与えられる. $A^k \bmod x^n$ を $O(n \log n)$ 時間で求めよ.
:::

$A$ の係数で最初に $0$ でないものを $a_l$ とし、$A = a_l x^l H$（$H$ の定数項は $1$）とおくと、

$$
A^k = a_l^k \, x^{lk} \exp (k \log H)
$$

で計算できる. $lk \ge n$ なら $A^k \equiv 0 \pmod{x^n}$ である. 計算量は $O(n \log n)$.

## 8. 割り算

:::note[問題]
$n$ 次多項式 $F$ と $m$ 次多項式 $G$（$n \ge m$）が与えられる. $F = QG + R$（$\deg R < m$）を満たす商 $Q$ と余り $R$ を求めよ.
:::

多項式 $P$ の係数を反転した多項式を $P^{\mathrm{rev}}(x) = x^{\deg P} P(1/x)$ とする. 

$F = QG + R$ の $x$ を $1/x$ に置き換えて、両辺に $x^n$ を掛けると

$$
\begin{aligned}
x^n F(1/x) &= x^{n-m} Q(1/x) \cdot x^m G(1/x) + x^n R(1/x) \\
F^{\mathrm{rev}} &= Q^{\mathrm{rev}} G^{\mathrm{rev}} + x^n R(1/x)
\end{aligned}
$$

となる. $R(x) = \sum_{i=0}^{m-1} r_i x^i$ とすると

$$
x^n R(1/x) = \sum_{i=0}^{m-1} r_i x^{n-i}
$$

で、$x$ の次数は $n - m + 1$ 以上である. よって $F^{\mathrm{rev}} \equiv Q^{\mathrm{rev}} G^{\mathrm{rev}} \pmod{x^{n - m + 1}}$ である. $G^{\mathrm{rev}}$ の定数項は $G$ の最高次の係数で $0$ でないから、

$$
Q^{\mathrm{rev}} \equiv F^{\mathrm{rev}} / G^{\mathrm{rev}} \pmod{x^{n - m + 1}}
$$

で $Q$ の $n - m + 1$ 個の係数が求まる. $R = F - QG$ で余りも求まる.

### 8.1. コード（FPS 型）

`fps f = {1, 2, 3};` は $1 + 2x + 3x^2$ を表す. `f[i]` が $[x^i] f$ である.

- `f + g`, `f - g`, `f * c`, `f / c`：和・差・定数倍.
- `f * g`：積. 長さは `f.size() + g.size() - 1`. $O(N \log N)$.
- `f.pre(n)`：先頭 $n$ 項. 足りない分は $0$ で埋める. `f.cut(n)` は $0$ で埋めない.
- `f << k`, `f >> k`：$x^k$ を掛ける・$x^k$ で割る（先頭 $k$ 項を捨てる）.
- `f.diff()`, `f.integral()`：微分・積分（積分定数 $0$）.
- `f.inv(n)`：$1 / f \bmod x^n$. $f_0 \ne 0$. $O(n \log n)$.
- `f.log(n)`：$\log f \bmod x^n$. $f_0 = 1$. $O(n \log n)$.
- `f.exp(n)`：$\exp f \bmod x^n$. $f_0 = 0$. $O(n \log n)$.
- `f.pow(k, n)`：$f^k \bmod x^n$. $O(n \log n)$.
- `f.divmod(g)`, `f / g`, `f % g`：多項式としての商と余り. $O(N \log N)$.
- `n` を省略すると `f.size()` を使う.

```cpp title="fps.cpp"
// 形式的冪級数。vector<mint> に演算を足したもの
// 積は ACL の convolution を使うので、mint は NTT が使える mod の static_modint（modint998244353 など）
template <class mint>
struct formal_power_series : vector<mint> {
  using vector<mint>::vector;
  using fps = formal_power_series;

  // f += g
  fps &operator+=(const fps &r) {
    if (this->size() < r.size()) this->resize(r.size());
    for (int i = 0; i < (int)r.size(); i++) (*this)[i] += r[i];
    return *this;
  }

  // f -= g
  fps &operator-=(const fps &r) {
    if (this->size() < r.size()) this->resize(r.size());
    for (int i = 0; i < (int)r.size(); i++) (*this)[i] -= r[i];
    return *this;
  }

  // f *= c
  fps &operator*=(const mint &v) {
    for (auto &x : *this) x *= v;
    return *this;
  }

  // f /= c
  fps &operator/=(const mint &v) {
    return *this *= v.inv();
  }

  // f *= g
  // 形式的べき級数の積。多項式の畳み込みと同じ
  fps &operator*=(const fps &r) {
    vector<mint> rhs(r);  // f *= f の場合も、移動前に係数を保存する
    vector<mint>& lhs = *this;
    lhs = convolution(std::move(lhs), std::move(rhs));
    return *this;
  }

  fps operator+(const fps &r) const {
    fps res = *this;
    res += r;
    return res;
  }
  fps operator-(const fps &r) const {
    fps res = *this;
    res -= r;
    return res;
  }
  fps operator*(const fps &r) const {
    fps res = *this;
    res *= r;
    return res;
  }
  fps operator/(const fps &g) const { return divmod(g).first; }
  fps operator%(const fps &g) const { return divmod(g).second; }
  fps operator*(const mint &v) const {
    fps res = *this;
    res *= v;
    return res;
  }
  fps operator/(const mint &v) const {
    fps res = *this;
    res /= v;
    return res;
  }

  void shrink() {
    while (!this->empty() && this->back() == mint(0)) this->pop_back();
  }

  // 先頭 deg 項だけ取り出す。足りない場合は 0 埋め
  fps pre(int deg) const {
    fps res(this->begin(), this->begin() + min<int>(this->size(), deg));
    if ((int)res.size() < deg) res.resize(deg, mint(0));
    return res;
  }

  // 先頭 deg 項だけ取り出す。足りなくても 0 埋めしない
  fps cut(int deg) const {
    return fps(this->begin(), this->begin() + min<int>((int)this->size(), deg));
  }

  // 係数を反転する
  // a0 + a1 x + ... + a_{n-1} x^{n-1}
  // -> a_{n-1} + ... + a1 x^{n-2} + a0 x^{n-1}
  fps rev(int deg = -1) const {
    fps res(*this);
    if (deg != -1) res.resize(deg, mint(0));
    ranges::reverse(res);
    return res;
  }

  // x^k で割るイメージで先頭 k 項を落とす
  fps operator>>(int k) const {
    if ((int)this->size() <= k) return {};
    return fps(this->begin() + k, this->end());
  }

  // x^k を掛けるイメージで先頭に 0 を k 個足す
  fps operator<<(int k) const {
    fps res(k, mint(0));
    res.insert(res.end(), this->begin(), this->end());
    return res;
  }

  // 微分: a0 + a1 x + a2 x^2 + ... -> a1 + 2 a2 x + 3 a3 x^2 + ...
  fps diff() const {
    if (this->empty()) return {};
    fps res(max<int>(0, this->size() - 1));
    for (int i = 1; i < (int)this->size(); i++) res[i - 1] = (*this)[i] * i;
    return res;
  }

  // 積分: 積分定数は 0
  fps integral() const {
    const int n = this->size(), p = mint::mod();
    assert(n < p);
    fps res(n + 1);
    if (n == 0) return res;
    res[1] = 1;
    for (int i = 2; i <= n; i++) res[i] = -mint(p / i) * res[p % i];
    for (int i = 1; i <= n; i++) res[i] *= (*this)[i - 1];
    return res;
  }

  // 逆数
  // 戻り値は 1 / f mod x^deg
  // 条件: f[0] != 0
  fps inv(int deg = -1) const {
    assert(!this->empty() && (*this)[0] != mint(0));
    if (deg == -1) deg = (int)this->size();
    fps res{(*this)[0].inv()};
    int m = 1;
    while (m < deg) {
      m <<= 1;
      fps f = this->cut(m);
      fps nr = res * res * f;
      res = (res + res - nr).cut(m);
    }
    return res.pre(deg);
  }

  // 対数
  // 戻り値は log(f) mod x^deg
  // 条件: f[0] == 1
  fps log(int deg = -1) const {
    assert(!this->empty() && (*this)[0] == mint(1));
    if (deg == -1) deg = (int)this->size();
    return (this->diff() * this->inv(deg)).pre(deg - 1).integral();
  }

  // 指数
  // 戻り値は exp(f) mod x^deg
  // 条件: f[0] == 0
  fps exp(int deg = -1) const {
    assert(this->empty() || (*this)[0] == mint(0));
    if (deg == -1) deg = (int)this->size();
    fps res{mint(1)};
    int m = 1;
    while (m < deg) {
      m <<= 1;
      fps lhs = this->cut(m);
      fps rhs = res.log(m);
      lhs -= rhs;
      lhs[0] += mint(1);
      res = (res * lhs).cut(m);
    }
    return res.pre(deg);
  }

  // べき乗
  // 戻り値は f^k mod x^deg
  // 先頭に 0 がある場合も自動で処理する
  fps pow(long long k, int deg = -1) const {
    if (deg == -1) deg = (int)this->size();
    if (deg == 0) return {};
    if (k == 0) {
      fps res(deg, mint(0));
      res[0] = mint(1);
      return res;
    }
    int lead = 0;
    while (lead < (int)this->size() && (*this)[lead] == mint(0)) lead++;
    if (lead == (int)this->size()) return fps(deg, mint(0));
    if ((__int128)lead * k >= deg) return fps(deg, mint(0));

    mint c = (*this)[lead];
    fps g = ((*this) >> lead) / c;
    fps res = (g.log(deg - lead * k) * mint(k)).exp(deg - lead * k) * c.pow(k);
    return (res << (lead * k)).pre(deg);
  }

  // 多項式除算
  // this = q * g + r, deg(r) < deg(g)
  // 戻り値: {q, r}
  pair<fps, fps> divmod(fps g) const {
    fps f(*this);
    f.shrink();
    g.shrink();

    assert(!g.empty());  // 0 で割ってはいけない

    if (f.size() < g.size()) {
      return {fps{}, f};
    }

    int n = (int)f.size();
    int m = (int)g.size();
    int q_size = n - m + 1;

    // 商 Q を求める
    // f = qg + r
    // (高次を消すために反転する)
    // rev(f) = rev(q) rev(g) mod x^{q_size}
    // rev(q) = rev(f) / rev(g) mod x^{q_size}
    fps rf = f.rev();
    fps rg = g.rev();

    fps q = (rf.pre(q_size) * rg.inv(q_size)).pre(q_size).rev();

    // 余り r = f - qg
    fps r = f - q * g;

    // deg(r) < deg(g) なので、下 m-1 項だけ残す
    if ((int)r.size() > m - 1) r.resize(m - 1);
    r.shrink();

    q.shrink();
    return {q, r};
  }
};

using mint = modint998244353;
using fps = formal_power_series<mint>;
```

## 9. 多くの多項式の積

:::note[問題]
$K$ 個の多項式 $F_0, \dots, F_{K-1}$ が与えられる. 各 $F_i$ の次数は $1$ 以上で、次数の和を $D$ とする. 積 $F_0 F_1 \cdots F_{K-1}$ を求めよ.
:::

左から順に掛けると途中の積の次数が大きくなり、例えば次数 $1$ の多項式 $K$ 個では長さ $K$ 程度の畳み込みを $K$ 回することになる. 分割統治で

$$
F_0 \cdots F_{K-1} = (F_0 \cdots F_{m-1}) (F_m \cdots F_{K-1}) \quad \left(m = \lfloor K / 2 \rfloor\right)
$$

と半分ずつ掛けると、$O(D \log D \log K)$ で求まる（`prod_all`）.

<details><summary>計算量</summary>

長さ $p$ と $q$ の列の畳み込みは、ある定数 $C$ を使って $C (p + q) \log (p + q)$ 以下の時間で計算できる. 再帰の同じ深さで掛ける 2 つの多項式の組は、もとの多項式の互いに交わらない範囲の積どうしなので、同じ深さの畳み込みの長さの和は $\sum_i (\deg F_i + 1) \le 2D$ 以下である. よって 1 つの深さの時間の合計は $C \cdot 2D \log 2D$ 以下である. 深さは $\lceil \log_2 K \rceil$ 段以下なので、全体の時間は $2 C D \log 2D \cdot \lceil \log_2 K \rceil$ 以下、つまり $O(D \log D \log K)$ である.

</details>

例えば $\prod_{i=1}^{N} (1 + c_i x)$ の $x^k$ の係数は「$c$ から $k$ 個選んだ積の和」なので、全ての $k$ について $O(N \log^2 N)$ で求まる.

### 9.1. コード

8.1 節の `fps` を使う.

- `prod_all(prod_all, l, r)`：$F_l F_{l+1} \cdots F_{r-1}$ を返す再帰ラムダ式. $l < r$. $F_l$ を作る処理は `l + 1 == r` の分岐に書く. 次数の和を $D$、個数を $K$ として $O(D \log D \log K)$.

```cpp title="FPS_prod_all.cpp"
// F_l F_{l+1} ... F_{r-1} を分割統治で求める
auto prod_all = [&](auto&& self, int l, int r) -> fps {
  if (l + 1 == r) {
    return fps{1, c[l]};  // F_l を作る（例: 1 + c_l x）
  }
  int m = (l + r) / 2;
  return self(self, l, m) * self(self, m, r);
};
fps P = prod_all(prod_all, 0, N);  // N >= 1
```

## 10. 参考資料

- [Modular Multiplicative Inverse - cp-algorithms](https://cp-algorithms.com/algebra/module-inverse.html)（積分に使う逆元の漸化式）
- [[多項式・形式的べき級数] （補足）定義や式変形の正当性の確認 | maspyのHP](https://maspypy.com/%e5%a4%9a%e9%a0%85%e5%bc%8f%e3%83%bb%e5%bd%a2%e5%bc%8f%e7%9a%84%e3%81%b9%e3%81%8d%e7%b4%9a%e6%95%b0-%ef%bc%88%e8%a3%9c%e8%b6%b3%ef%bc%89%e5%ae%9a%e7%be%a9%e3%82%84%e5%bc%8f%e5%a4%89%e5%bd%a2)（逆元の存在と式変形の正当性）
- [AtCoder Beginner Contest 260 Ex 解説](https://atcoder.jp/contests/abc260/editorial/4434)（逆元の漸化式と Newton 法）
- [Formal Power Series（形式的冪級数） | Luzhiled's Library](https://ei1333.github.io/library/math/fps/formal-power-series.hpp)（`fps` 型の設計と inv・log・exp・pow の実装）
- [AC Library ドキュメント: Convolution](https://atcoder.github.io/ac-library/production/document_ja/convolution.html)（積に使う `convolution`）
