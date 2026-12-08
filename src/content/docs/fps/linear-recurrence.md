---
title: "線形漸化的数列"
sidebar:
  order: 5
---
## 1. 概要

:::note[問題]
$\bmod p$（$p$ は素数）で考える.

- 係数 $c_1, \dots, c_d$、先頭 $d$ 項 $a_0, \dots, a_{d-1}$ と非負整数 $N$ が与えられる. $a_n = \sum_{j=1}^{d} c_j a_{n-j}$（$n \ge d$）で決まる数列 $a$ の第 $N$ 項 $a_N$ を求めよ.
- 数列の先頭 $n$ 項が与えられる. 先頭 $n$ 項を満たす最短の線形漸化式を求めよ.
:::

定数 $c_1, \dots, c_d$ を使って

$$
a_n = \sum_{j=1}^{d} c_j \, a_{n-j} \quad (n \ge d)
$$

と書ける数列 $a$ を **$d$ 項間の線形漸化的数列** という. 次の 3 つの表し方は、どれも同じ種類の数列を表す.

1. 線形漸化式：$a_n = \sum_{j=1}^{d} c_j a_{n-j}$
2. 有理式：母関数が $A(x) = P(x) / Q(x)$（$\deg P < d$、$\deg Q \le d$）（3 章）
3. 行列累乗：$a_n = u^\top M^n v$（$M$ は $d \times d$ 行列）（4 章）

線形漸化的数列については次のことができる.

- 第 $N$ 項を $O(d \log d \log N)$ で求める（5 章、Bostan–Mori のアルゴリズム）. 行列累乗だと $O(d^3 \log N)$ かかる.
- 先頭 $2d$ 項から漸化式を $O(d^2)$ で復元する（6 章、Berlekamp–Massey のアルゴリズム）.

状態数 $k$ の行列累乗で書ける DP は $k$ 項間の線形漸化的数列になるので（4.2 節）、先頭 $2k$ 項を DP で求めて漸化式を復元すれば、第 $N$ 項が速く求まる.

実装は 8 章の関数を使う.

- `bostan_mori(P, Q, N)`：$[x^N] P(x) / Q(x)$.
- `linear_recurrence_kth(a, c, N)`：先頭 $d$ 項と漸化式の係数から第 $N$ 項.
- `berlekamp_massey(a)`：数列の先頭から最短の漸化式.

## 2. 前提知識

- [形式的冪級数](../../fps/formal-power-series/)：母関数と逆元.
- [母関数を使った式変形](../../math/combinatorial-identities/)：3 章の展開の式.
- [畳み込み](../../fps/convolution/)
- 行列累乗（4 章）

## 3. 線形漸化式と有理式

### 3.1. 母関数で書く

数列 $a$ の母関数を $A(x) = \sum_{n \ge 0} a_n x^n$ とし、漸化式の係数から

$$
Q(x) = 1 - c_1 x - c_2 x^2 - \cdots - c_d x^d
$$

を作る. $a$ が漸化式を満たすことと、$P(x) = A(x) Q(x)$ が $d - 1$ 次以下の多項式になることは同値である. よって

$$
A(x) = \frac{P(x)}{Q(x)}, \qquad P(x) = (a_0 + a_1 x + \cdots + a_{d-1} x^{d-1}) \, Q(x) \bmod x^d
$$

と書ける. 逆に、定数項が $1$ の $d$ 次以下の多項式 $Q$ と $d - 1$ 次以下の多項式 $P$ で $A = P / Q$ と書けるなら、$c_j = -[x^j] Q$ として $a$ は $d$ 項間の線形漸化式を満たす.

<details><summary>証明</summary>

$q_0 = 1$、$q_j = -c_j$ とおくと、$n \ge d$ について

$$
[x^n] A(x) Q(x) = \sum_{j=0}^{d} q_j a_{n-j} = a_n - \sum_{j=1}^{d} c_j a_{n-j}
$$

である. よって「全ての $n \ge d$ で漸化式が成り立つ」と「$AQ$ の $d$ 次以上の係数が全て $0$」は同値である. $P = AQ$ の $d - 1$ 次以下の係数は $A \bmod x^d$ と $Q$ だけで決まるので、$P = (A \bmod x^d) \, Q \bmod x^d$ となる.

</details>

**例.** Fibonacci 数列 $F_0 = 0$、$F_1 = 1$、$F_n = F_{n-1} + F_{n-2}$ では $Q(x) = 1 - x - x^2$、$P(x) = x (1 - x - x^2) \bmod x^2 = x$ なので、

$$
\sum_{n \ge 0} F_n x^n = \frac{x}{1 - x - x^2}
$$

である.

### 3.2. 有理式で分かること

有理式で書くと、数列の操作で線形漸化的数列のまま保たれるものが分かる. $a$ を $d_1$ 項間（$A = P_1 / Q_1$）、$b$ を $d_2$ 項間（$B = P_2 / Q_2$）の線形漸化的数列とする.

| 数列 | 母関数 | 何項間か |
| --- | --- | --- |
| 累積和 $\sum_{i \le n} a_i$ | $\dfrac{P_1}{Q_1 (1 - x)}$ | $d_1 + 1$ |
| 和 $a_n + b_n$ | $\dfrac{P_1 Q_2 + P_2 Q_1}{Q_1 Q_2}$ | $d_1 + d_2$ |
| 畳み込み $\sum_{i=0}^{n} a_i b_{n-i}$ | $\dfrac{P_1 P_2}{Q_1 Q_2}$ | $d_1 + d_2$ |
| $k$ 次以下の多項式 $f(n)$ | $\dfrac{R(x)}{(1 - x)^{k+1}}$（$\deg R \le k$） | $k + 1$ |
| 項ごとの積 $a_n b_n$ | （4.2 節） | $d_1 d_2$ |

多項式の行は、$\binom{n + j}{j}$（$n$ の $j$ 次多項式）の母関数が $1 / (1 - x)^{j+1} = (1 - x)^{k-j} / (1 - x)^{k+1}$ であり、$k$ 次以下の多項式は $\binom{n + j}{j}$（$0 \le j \le k$）の定数倍の和で書けることから分かる. 例えば $\sum_{i=0}^{n} i^k$ は $n$ の $k + 1$ 次多項式なので、$k + 2$ 項間の線形漸化的数列である.

## 4. 行列累乗との関係

### 4.1. 線形漸化式から行列へ

$v_n = (a_{n+d-1}, a_{n+d-2}, \dots, a_n)^\top$ とおくと、$v_{n+1} = M v_n$ となる $d \times d$ 行列

$$
M = \begin{pmatrix}
c_1 & c_2 & \cdots & c_{d-1} & c_d \\
1 & 0 & \cdots & 0 & 0 \\
0 & 1 & \cdots & 0 & 0 \\
\vdots & & \ddots & & \vdots \\
0 & 0 & \cdots & 1 & 0
\end{pmatrix}
$$

がある. $v_N = M^N v_0$ なので、行列累乗で第 $N$ 項が $O(d^3 \log N)$ で求まる.

### 4.2. 行列から線形漸化式へ

$k \times k$ 行列 $M$ と $k$ 次元ベクトル $u, v$ を使って $a_n = u^\top M^n v$ と書ける数列は、$k$ 項間の線形漸化的数列である. 状態数 $k$ で、遷移が線形かつ $n$ によらない DP（$k$ 頂点のグラフで長さ $n$ の歩道を数えるなど）がこの形である.

<details><summary>証明</summary>

$M$ の固有多項式を $\det (tI - M) = t^k - c_1 t^{k-1} - \cdots - c_k$ とおく. Cayley–Hamilton の定理より

$$
M^k = c_1 M^{k-1} + c_2 M^{k-2} + \cdots + c_k I
$$

である. 両辺に左から $u^\top M^{n-k}$、右から $v$ を掛けると、$n \ge k$ について $a_n = \sum_{j=1}^{k} c_j a_{n-j}$ が得られる.

</details>

3.1 節の $Q$ は $Q(x) = \det (I - xM)$ である.

項ごとの積も同じ形で書ける. $a_n = u^\top M^n v$、$b_n = u'^\top M'^n v'$ とすると、クロネッカー積 $\otimes$ の性質 $(X \otimes Y)(Z \otimes W) = XZ \otimes YW$ より

$$
a_n b_n = (u \otimes u')^\top (M \otimes M')^n (v \otimes v')
$$

となる. $M \otimes M'$ は $d_1 d_2$ 次の正方行列なので、$a_n b_n$ は $d_1 d_2$ 項間の線形漸化的数列である.

## 5. 第 N 項の計算（Bostan–Mori）

:::note[問題]
多項式 $P, Q$（$q_0 \ne 0$、$\deg P < \deg Q = d$）と非負整数 $N$ が与えられる. $[x^N] P(x) / Q(x)$ を $O(d \log d \log N)$ 時間で求めよ.
:::

分母と分子に $Q(-x)$ を掛けると

$$
\frac{P(x)}{Q(x)} = \frac{P(x) Q(-x)}{Q(x) Q(-x)}
$$

となる. 分母 $Q(x) Q(-x)$ は $x$ を $-x$ に置き換えても変わらないので、偶数次の項だけを持ち、$Q(x) Q(-x) = V(x^2)$ と書ける. 分子 $U(x) = P(x) Q(-x)$ を偶数次と奇数次に分けて $U(x) = U_0(x^2) + x U_1(x^2)$ とすると、

$$
\frac{P(x)}{Q(x)} = \frac{U_0(x^2)}{V(x^2)} + x \cdot \frac{U_1(x^2)}{V(x^2)}
$$

となる. 第 1 項は偶数次の項だけ、第 2 項は奇数次の項だけを持つので、

$$
[x^N] \frac{P(x)}{Q(x)} =
\begin{cases}
[x^{N/2}] \dfrac{U_0(x)}{V(x)} & (N \text{ が偶数}) \\
[x^{(N-1)/2}] \dfrac{U_1(x)}{V(x)} & (N \text{ が奇数})
\end{cases}
$$

である. $\deg V \le d$、$\deg U_0, \deg U_1 < d$ なので、問題の大きさを保ったまま $N$ を半分にできる. $N = 0$ になったら $p_0 / q_0$ が答えである. 長さ $p$ と $q$ の列の畳み込みは、ある定数 $C$ を使って $C (p + q) \log (p + q)$ 以下の時間で計算できる. 1 回の手順は長さの和が $2d + 2$ 以下の積 2 回と、係数の取り出しのような $d$ に比例する時間の操作なので、$C$ を十分大きくとれば $C d \log 4d$ 以下である（$d \ge 1$）. 手順は $\lfloor \log_2 N \rfloor + 1$ 回なので、全体の時間は $C d \log 4d \, (\lfloor \log_2 N \rfloor + 1)$ 以下、つまり $O(d \log d \log N)$ である. $V(0) = q_0^2 \ne 0$ なので、手順を繰り返しても分母の定数項は $0$ にならない.

線形漸化式の第 $N$ 項は 3.1 節の $P, Q$ を作って $[x^N] P / Q$ を求めればよい. 漸化式に限らず、$[x^N] \dfrac{1}{(1 - x)(1 - x^2)(1 - x^5)}$（1, 2, 5 円玉で $N$ 円を払う方法の数）のような有理式の係数も同じように求まる.

## 6. 漸化式の復元（Berlekamp–Massey）

:::note[問題]
数列の先頭 $n$ 項 $a_0, \dots, a_{n-1}$ が与えられる（$\bmod p$、$p$ は素数）. $a_0, \dots, a_{n-1}$ を満たす最短の線形漸化式（$d$ が最小で、$d \le k < n$ の全ての $k$ で $a_k = \sum_j c_j a_{k-j}$ となるもの）を求めよ.
:::

問題を $O(n^2)$ で解くアルゴリズムが Berlekamp–Massey である. mod が素数である必要がある.

アルゴリズムは先頭から 1 項ずつ見ていき、現在の漸化式の $Q(x)$ を持つ.

- $a_i$ が現在の漸化式を満たせば、何もしない.
- 満たさないとき、ずれを $\delta = [x^i] A(x) Q(x)$ とする. 漸化式の長さが最後に伸びた時点 $i'$ の直前の $Q$ を $B$、時点 $i'$ でのずれを $\beta = [x^{i'}] A(x) B(x)$、$m = i - i'$ として、$Q \leftarrow Q - (\delta / \beta) \, x^m B$ と直す. $[x^i] A(x) x^m B(x) = [x^{i'}] A(x) B(x) = \beta$ なので、直した後の $[x^i] A Q$ は $0$ になる. 漸化式の長さ $L$ は、$2L \le i$ なら $i + 1 - L$ に伸ばす.

最短であることなどの証明は参考資料に任せる.

$a$ が $d$ 項間の線形漸化的数列なら、先頭 $2d$ 項を Berlekamp–Massey に渡すと、数列全体で成り立つ漸化式が得られる.

<details><summary>証明</summary>

数列全体で成り立つ漸化式から $A = P / Q$（$\deg P < d$、$\deg Q \le d$）とする. Berlekamp–Massey が返す漸化式の長さを $L$ とすると、最短なので $L \le d$ である. 返す漸化式から作った $Q'$（$\deg Q' \le L$）について、先頭 $2d$ 項で漸化式が成り立つので、ある $L - 1$ 次以下の多項式 $P'$ を使って $A Q' \equiv P' \pmod{x^{2d}}$ と書ける. 両辺に $Q$ を掛けると $P Q' \equiv P' Q \pmod{x^{2d}}$ である. $\deg (P Q') < d + L \le 2d$、$\deg (P' Q) < L + d \le 2d$ なので、両辺は多項式として等しい. よって $A = P / Q = P' / Q'$ となり、$AQ' = P'$ は $L - 1$ 次以下である. 3.1 節より、返した漸化式は数列全体で成り立つ.

</details>

## 7. 参考資料

- [A. Bostan, R. Mori, "A Simple and Fast Algorithm for Computing the N-th Term of a Linearly Recurrent Sequence"](https://arxiv.org/abs/2008.08822)（5 章のアルゴリズム）
- [線形漸化的数列のN項目の計算 - Qiita](https://qiita.com/ryuhe1/items/da5acbcce4ac1911f47a)（線形漸化式と有理式の対応、Bostan–Mori のアルゴリズム）
- [Berlekamp–Massey algorithm - Wikipedia](https://en.wikipedia.org/wiki/Berlekamp%E2%80%93Massey_algorithm)（6 章のアルゴリズム）
- [ケイリー・ハミルトンの定理 - Wikipedia](https://ja.wikipedia.org/wiki/%E3%82%B1%E3%82%A4%E3%83%AA%E3%83%BC%E3%83%BB%E3%83%8F%E3%83%9F%E3%83%AB%E3%83%88%E3%83%B3%E3%81%AE%E5%AE%9A%E7%90%86)（4.2 節）

## 8. コード

### 8.1. 第 N 項の計算（5 章）

- `bostan_mori<mint>(P, Q, N)`：$[x^N] P(x) / Q(x)$. $q_0 \ne 0$. $d = \max(\deg P, \deg Q)$ として $O(d \log d \log N)$.
- `linear_recurrence_kth<mint>(a, c, N)`：$a_n = \sum_{j=1}^{d} c_{j-1} a_{n-j}$ の第 $N$ 項. `a` は先頭 $d$ 項、`c` は係数（`c[j-1]` が $c_j$）. $O(d \log d \log N)$.

```cpp title="bostan_mori.cpp"
// [x^N] P(x) / Q(x) を求める
// 条件: Q[0] != 0
template <class mint>
mint bostan_mori(vector<mint> P, vector<mint> Q, long long N) {
  assert(!Q.empty() && Q[0] != mint(0));
  while (N > 0) {
    // Qm(x) = Q(-x)
    vector<mint> Qm(Q);
    for (int i = 1; i < (int)Qm.size(); i += 2) Qm[i] = -Qm[i];
    vector<mint> U = convolution(P, Qm);  // P(x) Q(-x)
    vector<mint> V = convolution(Q, Qm);  // Q(x) Q(-x)。奇数次の係数は 0
    P.clear();
    for (int i = N % 2; i < (int)U.size(); i += 2) P.push_back(U[i]);
    Q.clear();
    for (int i = 0; i < (int)V.size(); i += 2) Q.push_back(V[i]);
    N /= 2;
  }
  return P.empty() ? mint(0) : P[0] / Q[0];
}

// a[n] = sum_{j=1}^{d} c[j-1] a[n-j] (n >= d) の第 N 項を求める
// a は先頭 d 項（a[0], ..., a[d-1]）
template <class mint>
mint linear_recurrence_kth(const vector<mint>& a, const vector<mint>& c, long long N) {
  int d = c.size();
  assert((int)a.size() >= d);
  vector<mint> Q(d + 1);
  Q[0] = 1;
  for (int j = 1; j <= d; j++) Q[j] = -c[j - 1];
  if (d == 0) return mint(0);
  vector<mint> P = convolution(vector<mint>(a.begin(), a.begin() + d), Q);
  P.resize(d);
  return bostan_mori(P, Q, N);
}
```

使用例：

```cpp
// Fibonacci 数列の第 10^18 項
vector<mint> a = {0, 1}, c = {1, 1};
mint x = linear_recurrence_kth(a, c, 1000000000000000000LL);

// 1, 2, 5 円玉で N 円を払う方法の数: [x^N] 1 / ((1 - x)(1 - x^2)(1 - x^5))
vector<mint> Q = convolution(convolution(vector<mint>{1, -1}, vector<mint>{1, 0, -1}),
                             vector<mint>{1, 0, 0, 0, 0, -1});
mint y = bostan_mori(vector<mint>{1}, Q, N);
```

### 8.2. 漸化式の復元（6 章）

- `berlekamp_massey<mint>(a)`：$a$ を満たす最短の漸化式の係数 `c` を返す（`c[j-1]` が $c_j$）. mod は素数. $O(n^2)$.

```cpp title="berlekamp_massey.cpp"
// 数列 a を満たす最短の線形漸化式を求める
// 戻り値 c: a[n] = sum_{j=1}^{d} c[j-1] a[n-j] (d <= n < |a|)
template <class mint>
vector<mint> berlekamp_massey(const vector<mint>& a) {
  int n = a.size();
  vector<mint> C = {1}, B = {1};  // C: 現在の Q(x)、B: 最後に長さが変わる直前の Q(x)
  int L = 0, m = 1;
  mint b = 1;
  for (int i = 0; i < n; i++) {
    // ずれ d = [x^i] A(x) C(x)
    mint d = 0;
    for (int j = 0; j <= L && j < (int)C.size(); j++) d += C[j] * a[i - j];
    if (d == mint(0)) {
      m++;
      continue;
    }
    vector<mint> T = C;
    mint coef = d / b;
    if (C.size() < B.size() + m) C.resize(B.size() + m, mint(0));
    for (int j = 0; j < (int)B.size(); j++) C[j + m] -= coef * B[j];
    if (2 * L <= i) {
      L = i + 1 - L;
      B = T;
      b = d;
      m = 1;
    } else {
      m++;
    }
  }
  C.resize(L + 1, mint(0));
  vector<mint> c(L);
  for (int j = 1; j <= L; j++) c[j - 1] = -C[j];
  return c;
}
```

使用例（DP の先頭 $2k$ 項から第 $N$ 項を求める）：

```cpp
// dp[0], ..., dp[2k-1] を DP で求めておく
vector<mint> c = berlekamp_massey(dp);
mint ans = linear_recurrence_kth(vector<mint>(dp.begin(), dp.begin() + c.size()), c, N);
```
