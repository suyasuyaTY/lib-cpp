---
title: "母関数を使った式変形"
category: combinatorics
tags: [二項係数]
sidebar:
  order: 15
---
## 1. 概要

数え上げの答えを [形式的冪級数](../../fps/formal-power-series/)（母関数）の係数として書くと、式変形で閉じた式や速い計算方法が得られることがある. よく使う展開の式（3 章）、係数の列の操作との対応（4 章）、二項係数の和を整理するヴァンデルモンドの畳み込み（5 章）、母関数で計算する和（6 章）、式変形で係数を求める例（7 章）をまとめる.

## 2. 前提知識

- [形式的冪級数](../../fps/formal-power-series/)：$[x^n] A(x)$ の記法、逆元、$\log$.

## 3. よく使う展開の式

$$
\begin{aligned}
\frac{1}{1 - cx} &= \sum_{n \ge 0} c^n x^n \\
(1 + x)^m &= \sum_{n=0}^{m} \binom{m}{n} x^n \\
\frac{1}{(1 - x)^m} &= \sum_{n \ge 0} \binom{n + m - 1}{m - 1} x^n \quad (m \ge 1) \\
1 + x + \cdots + x^{m-1} &= \frac{1 - x^m}{1 - x}
\end{aligned}
$$

$1 / (1 - x)^m$ の展開は $1 / (1 - x)^m$ を $m$ 個の $1 / (1 - x) = 1 + x + x^2 + \cdots$ の積とみると、$[x^n]$ が「$m$ 個の非負整数の和が $n$ になる組の数」になることから分かる.

$F(x)$ の定数項が $0$ のとき、

$$
\frac{1}{1 - F(x)} = 1 + F(x) + F(x)^2 + F(x)^3 + \cdots
$$

が成り立つ. 右辺は「$F$ で数えるものを $0$ 個以上並べる」数え上げを表す.

<details><summary>証明</summary>

$S_K = \sum_{k=0}^{K-1} F^k$ とおくと $(1 - F) S_K = 1 - F^K$ である. $F$ の定数項が $0$ なので $F^K$ は $K$ 次未満の項を持たず、$(1 - F) S_K \equiv 1 \pmod{x^K}$ となる. 両辺に $1 / (1 - F)$ を掛けると $S_K \equiv 1 / (1 - F) \pmod{x^K}$. $k \ge K$ の項 $F^k$ も $K$ 次未満の項を持たないので、無限和の先頭 $K$ 項は $S_K$ の先頭 $K$ 項に等しい. 全ての $K$ について先頭 $K$ 項が一致するので、両辺は等しい.

</details>

## 4. 係数の列の操作との対応

係数の列に対する操作は次のように FPS の操作に対応する.

| 係数の列の操作 | FPS の操作 |
| --- | --- |
| 累積和 $\sum_{i \le n} a_i$ | $A(x) / (1 - x)$ |
| 差分 $a_n - a_{n-1}$ | $(1 - x) A(x)$ |
| $k$ だけ後ろにずらす | $x^k A(x)$ |
| $a_n c^n$ | $A(cx)$ |
| 偶数番目だけ残す | $\dfrac{A(x) + A(-x)}{2}$ |
| 奇数番目だけ残す | $\dfrac{A(x) - A(-x)}{2}$ |

## 5. ヴァンデルモンドの畳み込み

### 5.1. 基本の式

:::note[問題]
非負整数 $n, m, r$ が与えられる. $\sum_{k} \binom{n}{k} \binom{m}{r - k}$ を求めよ（範囲外の二項係数は $0$）.
:::

$$
\sum_{k} \binom{n}{k} \binom{m}{r - k} = \binom{n + m}{r}
$$

<details><summary>証明</summary>

$(1 + x)^n (1 + x)^m = (1 + x)^{n+m}$ の $x^r$ の係数を比べる. 左辺の $x^r$ の係数は、$(1 + x)^n$ から $x^k$、$(1 + x)^m$ から $x^{r-k}$ を選ぶ項の和 $\sum_k \binom{n}{k} \binom{m}{r-k}$ であり、右辺の $x^r$ の係数は $\binom{n+m}{r}$ である.

数え上げで考えると、5.1 節の式は $n$ 個と $m$ 個の物を合わせた $n + m$ 個から $r$ 個選ぶ方法の数を、$n$ 個の側から選ぶ個数 $k$ で分けて数えた式である.

</details>

二項係数の積の和は、2 つの下の添字の和が一定になる形に直すと 5.1 節の式が使える. 以下の変形で使う式は次の 2 つである.

$$
\binom{m}{k} = \binom{m}{m - k}, \qquad k \binom{n}{k} = n \binom{n - 1}{k - 1}
$$

### 5.2. 下の添字が同じ向きに動く和

:::note[問題]
非負整数 $n, m, d$ が与えられる. $\sum_k \binom{n}{k} \binom{m}{k + d}$ を求めよ.
:::

$\binom{m}{k} = \binom{m}{m-k}$ で $\binom{m}{k}$ の下の添字を反転すると、下の添字の和が $m$ で一定になる.

$$
\sum_k \binom{n}{k} \binom{m}{k} = \sum_k \binom{n}{k} \binom{m}{m - k} = \binom{n + m}{m}
$$

下の添字が $d$ だけずれていても同じように反転できる.

$$
\sum_k \binom{n}{k} \binom{m}{k + d} = \sum_k \binom{n}{k} \binom{m}{(m - d) - k} = \binom{n + m}{m - d}
$$

### 5.3. $k$ が掛かった和

:::note[問題]
非負整数 $n, m, r$ が与えられる. $\sum_k k \binom{n}{k} \binom{m}{r - k}$ を求めよ.
:::

$k \binom{n}{k} = n \binom{n-1}{k-1}$ で $k$ を二項係数に吸収すると、5.1 節の式が使える.

$$
\sum_k k \binom{n}{k} \binom{m}{r - k} = n \sum_k \binom{n - 1}{k - 1} \binom{m}{r - k} = n \binom{n + m - 1}{r - 1}
$$

### 5.4. 二重和

:::note[問題]
非負整数 $n, m$ と関数 $f$ が与えられる. $\sum_{i=0}^{n} \sum_{j=0}^{m} \binom{n}{i} \binom{m}{j} f(i + j)$ を $O(n + m)$ 時間で求めよ.
:::

$N = n + m$ とおく. $f$ を任意の関数として、

$$
\sum_{i=0}^{n} \sum_{j=0}^{m} \binom{n}{i} \binom{m}{j} f(i + j) = \sum_{k=0}^{N} \binom{N}{k} f(k)
$$

が成り立つ. 左辺を $k = i + j$ ごとにまとめると、$f(k)$ の係数は $\sum_i \binom{n}{i} \binom{m}{k - i} = \binom{N}{k}$ になる. 二重和が $\binom{N}{k}$ の 1 重の和になり、$O(N)$ で計算できる.

$f(i - j)$ の和は $u = n - i$ とおいて $\binom{n}{i} = \binom{n}{u}$、$i - j = n - (u + j)$ と書き直すと、$f(i + j)$ の場合に帰着する.

$$
\sum_{i=0}^{n} \sum_{j=0}^{m} \binom{n}{i} \binom{m}{j} f(i - j) = \sum_{k=0}^{N} \binom{N}{k} f(n - k)
$$

**例 1.** $i \le j$ の組だけの和は、$f(x) = [x \le 0]$（$x \le 0$ なら $1$、$x > 0$ なら $0$）とすると

$$
\sum_{i=0}^{n} \sum_{j=i}^{m} \binom{n}{i} \binom{m}{j} = \sum_{k=n}^{N} \binom{N}{k}
$$

である.

**例 2.** $\min(i, j)$ の和は、$\min(i, j) = \dfrac{i + j - |i - j|}{2}$ と分けて、$i + j$ の部分と $|i - j|$ の部分にそれぞれ二重和の式を使う. $\sum_k \binom{N}{k} k = N 2^{N-1}$ なので、

$$
\sum_{i=0}^{n} \sum_{j=0}^{m} \binom{n}{i} \binom{m}{j} \min(i, j) = \frac{1}{2} \left( N 2^{N-1} - \sum_{k=0}^{N} \binom{N}{k} |n - k| \right)
$$

である.

## 6. 母関数で計算する和

### 6.1. 二項係数を掛けた畳み込み

:::note[問題]
長さ $N + 1$ の数列 $a, b$ が与えられる. 全ての $X \le N$ について $c_X = \sum_{k=0}^{X} \binom{X}{k} a_k b_{X-k}$ を求めよ.
:::

$\binom{X}{k} = \dfrac{X!}{k! (X - k)!}$ と分けて

$$
c_X = X! \sum_{k=0}^{X} \frac{a_k}{k!} \cdot \frac{b_{X-k}}{(X - k)!} = X! \, [x^X] \hat{A}(x) \hat{B}(x), \qquad \hat{A}(x) = \sum_{k \ge 0} \frac{a_k}{k!} x^k, \quad \hat{B}(x) = \sum_{k \ge 0} \frac{b_k}{k!} x^k
$$

とする. $\hat{A}, \hat{B}$ を指数型母関数という. $\hat{A} \hat{B}$ は 1 回の畳み込みなので、全ての $X \le N$ について $O(N \log N)$ で求まる.

### 6.2. 累乗和

:::note[問題]
数列 $A_1, \dots, A_N$ と正整数 $K$ が与えられる. 累乗和 $S_k = \sum_{i=1}^{N} A_i^k$ を $k = 1, \dots, K$ について求めよ.
:::

$P(x) = \prod_{i=1}^{N} (1 - A_i x)$ とおくと、

$$
-\frac{x P'(x)}{P(x)} = \sum_{i=1}^{N} \frac{A_i x}{1 - A_i x} = \sum_{i=1}^{N} \sum_{k \ge 1} A_i^k x^k = \sum_{k \ge 1} S_k x^k
$$

である. 1 つ目の等号は $\log P = \sum_i \log (1 - A_i x)$ を微分した $P' / P = -\sum_i A_i / (1 - A_i x)$ による. $P$ は [多くの多項式の積](../../fps/formal-power-series/#9-多くの多項式の積) で $O(N \log^2 N)$、$-x P' / P$ の先頭 $K + 1$ 項は逆元と積で $O(K \log K)$ で求まる.

## 7. 式変形で係数を求める

3 章の式を組み合わせると、係数を閉じた式で求められることがある.

**例 1.**

:::note[問題]
非負整数 $n$ が与えられる. $[x^n] \dfrac{1 - x}{1 - 2x}$ を求めよ.
:::

$1 / (1 - 2x) = \sum 2^n x^n$ に $1 - x$ を掛けると差分をとることになるので、$[x^0] = 1$、$n \ge 1$ では $2^n - 2^{n-1} = 2^{n-1}$ である.

**例 2.**

:::note[問題]
正整数 $N, m$ と非負整数 $K$ が与えられる. $[x^K] (1 + x + \cdots + x^{m-1})^N$ を求めよ.
:::

$$
(1 + x + \cdots + x^{m-1})^N = (1 - x^m)^N \cdot \frac{1}{(1 - x)^N} = \left( \sum_{j} (-1)^j \binom{N}{j} x^{jm} \right) \left( \sum_{n} \binom{n + N - 1}{N - 1} x^n \right)
$$

なので、

$$
[x^K] (1 + x + \cdots + x^{m-1})^N = \sum_{j=0}^{\lfloor K/m \rfloor} (-1)^j \binom{N}{j} \binom{K - jm + N - 1}{N - 1}
$$

である. 項数は $\lfloor K / m \rfloor + 1$ で、階乗を前計算すれば $O(K / m)$ で計算できる.

**例 3.**

:::note[問題]
$G(x, y) = x + x^{-1} + y + y^{-1}$ とする（$x^{-1}$ のような負の次数の項も許す）. 整数 $a, b$ と非負整数 $T$ が与えられる. $[x^a y^b] G^T$ を求めよ.
:::

$G$ は因数分解できる.

$$
G = (xy)^{-1} (x^2 y + x y^2 + x + y) = (xy)^{-1} (xy + 1)(x + y)
$$

よって

$$
G^T = (xy)^{-T} \sum_{i=0}^{T} \binom{T}{i} (xy)^i \sum_{j=0}^{T} \binom{T}{j} x^j y^{T-j} = \sum_{i, j} \binom{T}{i} \binom{T}{j} x^{i + j - T} y^{i - j}
$$

となる. $i + j - T = a$ かつ $i - j = b$ を解いて $i = (T + a + b) / 2$、$j = (T + a - b) / 2$ とすると、$i, j$ が $0$ 以上 $T$ 以下の整数なら答えは $\binom{T}{i} \binom{T}{j}$、$i, j$ が整数でないか範囲の外なら $0$ である.

## 8. 参考資料

- [ヴァンデルモンドの畳み込み - ei1333の日記](https://ei1333.hateblo.jp/entry/2026/09/23/223705)（5 章の式と変形）
- [多項式・形式的べき級数（２）式変形による解法の導出 | maspyのHP](https://maspypy.com/%e5%a4%9a%e9%a0%85%e5%bc%8f%e3%83%bb%e5%bd%a2%e5%bc%8f%e7%9a%84%e3%81%b9%e3%81%8d%e7%b4%9a%e6%95%b0%ef%bc%88%ef%bc%92%ef%bc%89%e5%bc%8f%e5%a4%89%e5%bd%a2%e3%81%ab%e3%82%88%e3%82%8b%e8%a7%a3%e6%b3%95)（式変形で係数を求める方法）
- [[多項式・形式的べき級数] （補足）定義や式変形の正当性の確認 | maspyのHP](https://maspypy.com/%e5%a4%9a%e9%a0%85%e5%bc%8f%e3%83%bb%e5%bd%a2%e5%bc%8f%e7%9a%84%e3%81%b9%e3%81%8d%e7%b4%9a%e6%95%b0-%ef%bc%88%e8%a3%9c%e8%b6%b3%ef%bc%89%e5%ae%9a%e7%be%a9%e3%82%84%e5%bc%8f%e5%a4%89%e5%bd%a2)（$1 / (1 - F)$ などの式変形の正当性）
