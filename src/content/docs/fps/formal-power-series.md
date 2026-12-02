---
title: "形式的冪級数（FPS）"
sidebar:
  order: 3
---
## 1. 概要

数列 $a_0, a_1, a_2, \dots$ を

$$
A(x) = a_0 + a_1 x + a_2 x^2 + \cdots
$$

という「無限次の多項式」として扱ったものを **形式的冪級数**（formal power series, FPS）という. 数え上げの DP の遷移は FPS の積や割り算で書けることが多く、FPS で書き直すと

- 遷移を速く計算できる（積は [畳み込み](../../fps/convolution/) で $O(N \log N)$）
- 式変形で係数を閉じた式で求められる

という利点がある.

実装は 7 章の `FPS` 型（`vector<mint>` に演算を足したもの）を使う. 主な操作と計算量は次のとおり. $N$ は扱う項数である.

| 操作 | 内容 | 計算量 |
| --- | --- | --- |
| `f + g`, `f - g`, `f * c` | 和・差・定数倍 | $O(N)$ |
| `f * g` | 積（3.1 節） | $O(N \log N)$ |
| `f.inv(n)` | $1 / f \bmod x^n$（3.2 節、5.1 節） | $O(n \log n)$ |
| `f.log(n)`, `f.exp(n)` | $\log f$, $\exp f$ の先頭 $n$ 項（4.4 節、5.2 節、5.3 節） | $O(n \log n)$ |
| `f.pow(k, n)` | $f^k \bmod x^n$（5.4 節） | $O(n \log n)$ |
| `mul_sparse`, `div_sparse` | 項の少ない多項式との積・商（4.2 節） | $O(n t)$（$t$ は項数） |
| `prod_all(fs)` | 多くの多項式の積（4.3 節） | $O(D \log D \log K)$ |
| `f / g`, `f % g` | 多項式としての商と余り（5.5 節） | $O(N \log N)$ |

## 2. 前提知識

- [畳み込み](../../fps/convolution/)：FPS の積の計算.
- mod $998244353$ での計算（`modint998244353`）. 係数はすべて $\bmod 998244353$ で考える.

## 3. 形式的冪級数の計算

### 3.1. 定義と記法

$A(x) = \sum_{n \ge 0} a_n x^n$ の $x^n$ の係数を $[x^n] A(x)$ と書く. $x$ に値は代入せず、係数の列だけを扱う.

FPS $A(x) = \sum a_n x^n$、$B(x) = \sum b_n x^n$ の和・差・積は多項式と同じように定める.

$$
[x^n] (A \pm B) = a_n \pm b_n, \qquad [x^n] (AB) = \sum_{i + j = n} a_i b_j
$$

積は係数の列の畳み込みである.

$[x^n](AB)$ は $a_0, \dots, a_n$ と $b_0, \dots, b_n$ だけで決まる. そこで、$n$ 次以上の項を捨てた先頭 $n$ 項を「$A \bmod x^n$」と書き、必要な次数までの項だけを持って計算する. $A \equiv B \pmod{x^n}$ は、$A$ と $B$ の先頭 $n$ 項が一致することを表す.

### 3.2. 逆元

$A(x) B(x) = 1$ を満たす $B(x)$ を $A(x)$ の **逆元** といい、$1 / A(x)$ と書く. 逆元は $a_0 \ne 0$ のときに限って存在する.

$AB = 1$ の係数を比べると、$a_0 b_0 = 1$ と、$n \ge 1$ について $\sum_{i=0}^{n} a_i b_{n-i} = 0$ が成り立つ. よって

$$
b_0 = a_0^{-1}, \qquad b_n = -a_0^{-1} \sum_{i=1}^{n} a_i b_{n-i} \quad (n \ge 1)
$$

で $b_n$ が小さい順に決まる. $a_0 = 0$ なら $a_0 b_0 = 1$ を満たす $b_0$ がないので、逆元は存在しない.

漸化式どおりに計算すると先頭 $N$ 項で $O(N^2)$ かかる. [分割統治 FFT](../../fps/divide-and-conquer-fft/) を使えば $O(N \log^2 N)$、Newton 法（5.1 節）を使えば $O(N \log N)$ になる.

FPS の割り算 $A / B$ は $A$ と $1 / B$ の積として計算する（`f * g.inv(n)`）.

:::caution
ライブラリの `f / g` は FPS の割り算ではなく、多項式としての商（5.5 節）である.
:::

$F(x)$ の定数項が $0$ のとき、

$$
\frac{1}{1 - F(x)} = 1 + F(x) + F(x)^2 + F(x)^3 + \cdots
$$

が成り立つ. 右辺は「$F$ で数えるものを $0$ 個以上並べる」数え上げを表す.

<details><summary>証明</summary>

$S_K = \sum_{k=0}^{K-1} F^k$ とおくと $(1 - F) S_K = 1 - F^K$ である. $F$ の定数項が $0$ なので $F^K$ は $K$ 次未満の項を持たず、$(1 - F) S_K \equiv 1 \pmod{x^K}$ となる. 両辺に $1 / (1 - F)$ を掛けると $S_K \equiv 1 / (1 - F) \pmod{x^K}$. $k \ge K$ の項 $F^k$ も $K$ 次未満の項を持たないので、無限和の先頭 $K$ 項は $S_K$ の先頭 $K$ 項に等しい. 全ての $K$ について先頭 $K$ 項が一致するので、両辺は等しい.

</details>

### 3.3. よく使う式

$$
\begin{aligned}
\frac{1}{1 - cx} &= \sum_{n \ge 0} c^n x^n \\
(1 + x)^m &= \sum_{n=0}^{m} \binom{m}{n} x^n \\
\frac{1}{(1 - x)^m} &= \sum_{n \ge 0} \binom{n + m - 1}{m - 1} x^n \quad (m \ge 1) \\
1 + x + \cdots + x^{m-1} &= \frac{1 - x^m}{1 - x}
\end{aligned}
$$

$1 / (1 - x)^m$ の展開は、$1 / (1 - x)^m$ を $m$ 個の $1 / (1 - x) = 1 + x + x^2 + \cdots$ の積とみると、$[x^n]$ が「$m$ 個の非負整数の和が $n$ になる組の数」になることから分かる.

係数の列に対する操作は次のように FPS の操作に対応する.

| 係数の列の操作 | FPS の操作 |
| --- | --- |
| 累積和 $\sum_{i \le n} a_i$ | $A(x) / (1 - x)$ |
| 差分 $a_n - a_{n-1}$ | $(1 - x) A(x)$ |
| $k$ だけ後ろにずらす | $x^k A(x)$ |
| $a_n c^n$ | $A(cx)$ |
| 偶数番目だけ残す | $\dfrac{A(x) + A(-x)}{2}$ |
| 奇数番目だけ残す | $\dfrac{A(x) - A(-x)}{2}$ |

## 4. DP への応用

### 4.1. DP の遷移を積で書く

例として、次の問題を考える.

> $N$ 種類の品物があり、品物 $i$ は $0$ 個以上 $a_i$ 個以下選べる. 合計 $K$ 個選ぶ方法は何通りか.

品物 $0, \dots, i - 1$ から合計 $k$ 個選ぶ方法の数を $\mathrm{dp}[i][k]$ とすると、

$$
\mathrm{dp}[i + 1][k] = \sum_{j=0}^{a_i} \mathrm{dp}[i][k - j]
$$

である. $D_i(x) = \sum_k \mathrm{dp}[i][k] x^k$ とおき、品物 $i$ を表す多項式を $F_i(x) = 1 + x + \cdots + x^{a_i}$ とすると、遷移は畳み込みなので

$$
D_{i+1}(x) = D_i(x) F_i(x), \qquad D_N(x) = F_0(x) F_1(x) \cdots F_{N-1}(x)
$$

となり、答えは $[x^K] D_N(x)$ である.

一般に「独立な選択を順に足していく」DP は、各選択の多項式の積で書ける. 積に直すと、掛ける順番を自由に変えたり、式変形で因子をまとめたりできる.

### 4.2. 項の少ない多項式との積・商

4.1 節の $F_i$ を素直に掛けると 1 回 $O(K a_i)$ かかる. $F_i$ は

$$
F_i(x) = \frac{1 - x^{a_i + 1}}{1 - x}
$$

と、項の少ない多項式 $1 - x^{a_i + 1}$ と $1 - x$ で表せる. $P(x) = \sum p_n x^n$ に $F_i$ を掛ける操作は次の 2 つに分けられ、それぞれ $O(K)$ で計算できる.

- $1 - x^{a_i + 1}$ を掛ける：$q_n = p_n - p_{n - a_i - 1}$（添字が負の項は $0$）.
- $1 - x$ で割る：累積和をとる. $Q = P / (1 - x)$ とすると $(1 - x) Q = P$ なので $q_n = p_n + q_{n-1}$.

全体で $O(NK)$ になる.

一般に、$t$ 項の多項式 $S(x) = \sum_e s_e x^e$ との積・商は先頭 $n$ 項を $O(nt)$ で計算できる.

- 積 $Q = PS$：$q_n = \sum_e s_e \, p_{n-e}$.
- 商 $Q = P / S$（$s_0 \ne 0$）：$SQ = P$ の係数を比べて $q_n = s_0^{-1} \left( p_n - \sum_{e > 0} s_e \, q_{n-e} \right)$.

ライブラリの `mul_sparse`・`div_sparse` は、$S$ を（次数, 係数）の組の列で受け取る. 4.1 節の問題は次のように書ける.

```cpp
FPS D{1};
for (int a : A) {
  D = mul_sparse(D, {{0, 1}, {a + 1, -1}}, K + 1);  // 1 - x^{a+1} を掛ける
  D = div_sparse(D, {{0, 1}, {1, -1}}, K + 1);      // 1 - x で割る
}
// D[K] が答え
```

#### 戻す DP

$\prod_{j \ne i} F_j$ を全ての $i$ について求めたいときは、$D_N = \prod_j F_j$ を一度計算してから $D_N / F_i$ を求めればよい. $F_i$ の定数項が $0$ でなければ割り算ができる. $F_i = (1 - x^{a_i + 1}) / (1 - x)$ なら、$D_N / F_i$ は

- $1 - x$ を掛ける（差分をとる）
- $1 - x^{a_i + 1}$ で割る（$a_i + 1$ 個おきの累積和 $q_n = p_n + q_{n - a_i - 1}$ をとる）

で $O(K)$ で求まる. 全ての $i$ について計算しても $O(NK)$ である. DP の表を 1 段「戻す」操作なので、戻す DP と呼ばれる.

### 4.3. 多くの多項式の積

$K$ 個の多項式 $F_0, \dots, F_{K-1}$ の次数の和を $D$ とする. 左から順に掛けると、途中の積の次数が大きくなって $O(KD \log D)$ かかることがある. 分割統治で

$$
F_0 \cdots F_{K-1} = (F_0 \cdots F_{m-1}) (F_m \cdots F_{K-1}) \quad \left(m = \lfloor K / 2 \rfloor\right)
$$

と半分ずつ掛けると、再帰の各段で掛ける多項式の次数の和は $D$ 以下なので、全体で $O(D \log D \log K)$ になる（`prod_all`）.

例えば $\prod_{i=1}^{N} (1 + c_i x)$ の $x^k$ の係数は「$c$ から $k$ 個選んだ積の和」なので、全ての $k$ について $O(N \log^2 N)$ で求まる.

### 4.4. log と exp で積を和にする

> $N$ 種類の品物があり、品物 $i$ の大きさは $w_i$（$1 \le w_i \le M$）で、何個でも選べる. 大きさの合計が $k$ になる選び方を、全ての $k \le M$ について求めよ.

答えは $\prod_i 1 / (1 - x^{w_i})$ の係数である. 積の $\log$ は $\log$ の和になり（5.2 節）、

$$
\log \frac{1}{1 - x^w} = \sum_{k \ge 1} \frac{x^{wk}}{k}
$$

である. 大きさ $w$ の品物の数を $c_w$ とすると

$$
\prod_i \frac{1}{1 - x^{w_i}} = \exp \left( \sum_{w=1}^{M} c_w \sum_{k \ge 1} \frac{x^{wk}}{k} \right)
$$

となる. $\exp$ の中身の先頭 $M + 1$ 項は、$w$ ごとに $M / w$ 項を足すので調和級数より $O(M \log M)$ で作れ、$\exp$ も $O(M \log M)$ で計算できる.

```cpp
// c[w]: 大きさ w の品物の数（1 <= w <= M）
FPS L(M + 1);
for (int w = 1; w <= M; w++) {
  if (c[w] == 0) continue;
  for (int k = 1; w * k <= M; k++) L[w * k] += mint(c[w]) / k;
}
FPS D = L.exp(M + 1);  // D[k]: 大きさの合計が k になる選び方の数
```

各品物を 1 個まで選べるときは $1 + x^w$ の積になり、$\log (1 + x^w) = \sum_{k \ge 1} (-1)^{k+1} x^{wk} / k$ を使えば同じように計算できる.

同じ多項式 $F$ を $m$ 回掛けるときは、`F.pow(m, K + 1)` で $F^m \bmod x^{K+1}$ が $O(K \log K)$ で求まる.

### 4.5. 式変形で係数を求める

3.3 節の式を組み合わせると、係数を閉じた式で求められることがある.

**例 1.** $[x^n] \dfrac{1 - x}{1 - 2x}$ を求める.

$1 / (1 - 2x) = \sum 2^n x^n$ に $1 - x$ を掛けると差分をとることになるので、$[x^0] = 1$、$n \ge 1$ では $2^n - 2^{n-1} = 2^{n-1}$ である.

**例 2.** $[x^K] (1 + x + \cdots + x^{m-1})^N$ を求める.

$$
(1 + x + \cdots + x^{m-1})^N = (1 - x^m)^N \cdot \frac{1}{(1 - x)^N} = \left( \sum_{j} (-1)^j \binom{N}{j} x^{jm} \right) \left( \sum_{n} \binom{n + N - 1}{N - 1} x^n \right)
$$

なので、

$$
[x^K] (1 + x + \cdots + x^{m-1})^N = \sum_{j=0}^{\lfloor K/m \rfloor} (-1)^j \binom{N}{j} \binom{K - jm + N - 1}{N - 1}
$$

である. 項数は $O(K / m)$ で、階乗を前計算すれば $O(K / m)$ で計算できる.

**例 3.** $G(x, y) = x + x^{-1} + y + y^{-1}$ として、$[x^a y^b] G^T$ を求める（$x^{-1}$ のような負の次数の項も許す）.

$G$ は因数分解できる.

$$
G = (xy)^{-1} (x^2 y + x y^2 + x + y) = (xy)^{-1} (xy + 1)(x + y)
$$

よって

$$
G^T = (xy)^{-T} \sum_{i=0}^{T} \binom{T}{i} (xy)^i \sum_{j=0}^{T} \binom{T}{j} x^j y^{T-j} = \sum_{i, j} \binom{T}{i} \binom{T}{j} x^{i + j - T} y^{i - j}
$$

となる. $i + j - T = a$ かつ $i - j = b$ を解いて $i = (T + a + b) / 2$、$j = (T + a - b) / 2$ とすると、$i, j$ が $0$ 以上 $T$ 以下の整数なら答えは $\binom{T}{i} \binom{T}{j}$、$i, j$ が整数でないか範囲の外なら $0$ である.

## 5. inv・log・exp・pow の計算

### 5.1. 逆元（Newton 法）

$A$ の逆元 $B = 1 / A$ の先頭 $k$ 項を $B_k = B \bmod x^k$ とする. $B_k$ から $B_{2k}$ を

$$
B_{2k} \equiv B_k (2 - A B_k) \pmod{x^{2k}}
$$

で求められる. $B_1 = a_0^{-1}$ から始めて項数を 2 倍ずつ増やす. 項数 $n$ の段の計算量は $O(n \log n)$ なので、全体の計算量は $O(n \log n) + O(\frac{n}{2} \log n) + \cdots = O(n \log n)$ である.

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

### 5.2. log

微分と積分を係数ごとに定める.

$$
\left( \sum_{n \ge 0} a_n x^n \right)' = \sum_{n \ge 1} n a_n x^{n-1}, \qquad \int \sum_{n \ge 0} a_n x^n \, dx = \sum_{n \ge 0} \frac{a_n}{n + 1} x^{n+1}
$$

定数項が $1$ の $A$ に対して、$\log A$ を

$$
\log A = \int \frac{A'}{A} \, dx
$$

と定める（積分定数は $0$）. 逆元と積で計算できるので $O(n \log n)$ である. 積分で $n + 1$ で割るので、求める項数は mod より小さくなければならない.

$\log$ は実数の場合と同じ性質 $\log (AB) = \log A + \log B$ を持つ. $(AB)' / (AB) = A' / A + B' / B$ による.

### 5.3. exp

定数項が $0$ の $A$ に対して、

$$
\exp A = \sum_{k \ge 0} \frac{A^k}{k!}
$$

と定める. $A^k$ は $k$ 次未満の項を持たないので、各係数は有限個の和である. $\exp$ と $\log$ は互いに逆の操作で、$\log (\exp A) = A$ が成り立つ.

$G = \exp A$ の先頭 $m$ 項を $G_m$ とすると、

$$
G_{2m} \equiv G_m (1 + A - \log G_m) \pmod{x^{2m}}
$$

で項数を 2 倍ずつ増やせる. 各段は $\log$ と積で $O(n \log n)$ なので、全体で $O(n \log n)$ である.

<details><summary>証明</summary>

$E = A - \log G_m$ とおく. $\log G_m \equiv \log G = A \pmod{x^m}$ なので $E \equiv 0 \pmod{x^m}$ である. $\log G - \log G_m = E$ より $\log (G / G_m) = E$、つまり $G = G_m \exp E$. $E^2$ は $2m$ 次未満の項を持たないので

$$
\exp E = 1 + E + \frac{E^2}{2!} + \cdots \equiv 1 + E \pmod{x^{2m}}
$$

となり、$G \equiv G_m (1 + E) \pmod{x^{2m}}$ が得られる.

</details>

定数項 $a_0$ が $0$ でないときは $\exp A = e^{a_0} \exp (A - a_0)$ だが、$e^{a_0}$ は mod の世界で定まらないので、問題に定数項が $0$ になるように式を立てる.

### 5.4. pow

$A^k \bmod x^n$ を求める. $A$ の係数で最初に $0$ でないものを $a_l$ とし、$A = a_l x^l H$（$H$ の定数項は $1$）とおくと、

$$
A^k = a_l^k \, x^{lk} \exp (k \log H)
$$

で計算できる. $lk \ge n$ なら $A^k \equiv 0 \pmod{x^n}$ である. 計算量は $O(n \log n)$.

### 5.5. 多項式の割り算

$n$ 次多項式 $F$ と $m$ 次多項式 $G$（$n \ge m$）に対して、$F = QG + R$（$\deg R < m$）を満たす商 $Q$ と余り $R$ を求める.

多項式 $P$ の係数を反転した多項式を $P^{\mathrm{rev}}(x) = x^{\deg P} P(1/x)$ とする. $F = QG + R$ の $x$ を $1/x$ に置き換えて $x^n$ を掛けると

$$
F^{\mathrm{rev}} = Q^{\mathrm{rev}} G^{\mathrm{rev}} + x^{n - m + 1} \cdot x^{m - 1} R(1/x)
$$

となる. $\deg R \le m - 1$ より $x^{m-1} R(1/x)$ は多項式なので、$F^{\mathrm{rev}} \equiv Q^{\mathrm{rev}} G^{\mathrm{rev}} \pmod{x^{n - m + 1}}$ である. $G^{\mathrm{rev}}$ の定数項は $G$ の最高次の係数で $0$ でないから、

$$
Q^{\mathrm{rev}} \equiv F^{\mathrm{rev}} / G^{\mathrm{rev}} \pmod{x^{n - m + 1}}
$$

で $Q$ の $n - m + 1$ 個の係数が求まる. $R = F - QG$ で余りも求まる.

## 6. 参考資料

- [[多項式・形式的べき級数] （補足）定義や式変形の正当性の確認 | maspyのHP](https://maspypy.com/%e5%a4%9a%e9%a0%85%e5%bc%8f%e3%83%bb%e5%bd%a2%e5%bc%8f%e7%9a%84%e3%81%b9%e3%81%8d%e7%b4%9a%e6%95%b0-%ef%bc%88%e8%a3%9c%e8%b6%b3%ef%bc%89%e5%ae%9a%e7%be%a9%e3%82%84%e5%bc%8f%e5%a4%89%e5%bd%a2)（逆元の存在と式変形の正当性）
- [AtCoder Beginner Contest 260 Ex 解説](https://atcoder.jp/contests/abc260/editorial/4434)（逆元の漸化式と Newton 法）
- [Formal Power Series（形式的冪級数） | Luzhiled's Library](https://ei1333.github.io/library/math/fps/formal-power-series.hpp)（`FPS` 型の設計と inv・log・exp・pow の実装）
- [AC Library ドキュメント: Convolution](https://atcoder.github.io/ac-library/production/document_ja/convolution.html)（積に使う `convolution`）

## 7. コード

### 7.1. FPS 型（3 章、5 章）

`FPS f = {1, 2, 3};` は $1 + 2x + 3x^2$ を表す. `f[i]` が $[x^i] f$ である.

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

```cpp title="FPS.cpp"
// 形式的冪級数。vector<mint> に演算を足したもの
// 積は ACL の convolution を使うので、mint は NTT が使える mod の static_modint（modint998244353 など）
template <class mint>
struct FormalPowerSeries : vector<mint> {
  using vector<mint>::vector;
  using FPS = FormalPowerSeries;

  // f += g
  FPS &operator+=(const FPS &r) {
    if (this->size() < r.size()) this->resize(r.size());
    for (int i = 0; i < (int)r.size(); i++) (*this)[i] += r[i];
    return *this;
  }

  // f -= g
  FPS &operator-=(const FPS &r) {
    if (this->size() < r.size()) this->resize(r.size());
    for (int i = 0; i < (int)r.size(); i++) (*this)[i] -= r[i];
    return *this;
  }

  // f *= c
  FPS &operator*=(const mint &v) {
    for (auto &x : *this) x *= v;
    return *this;
  }

  // f /= c
  FPS &operator/=(const mint &v) {
    return *this *= v.inv();
  }

  // f *= g
  // 形式的べき級数の積。多項式の畳み込みと同じ
  FPS &operator*=(const FPS &r) {
    vector<mint> res = convolution(vector<mint>(*this), vector<mint>(r));
    this->assign(res.begin(), res.end());
    return *this;
  }

  FPS operator+(const FPS &r) const { return FPS(*this) += r; }
  FPS operator-(const FPS &r) const { return FPS(*this) -= r; }
  FPS operator*(const FPS &r) const { return FPS(*this) *= r; }
  FPS operator/(const FPS &g) const { return divmod(g).first; }
  FPS operator%(const FPS &g) const { return divmod(g).second; }
  FPS operator*(const mint &v) const { return FPS(*this) *= v; }
  FPS operator/(const mint &v) const { return FPS(*this) /= v; }

  void shrink() {
    while (!this->empty() && this->back() == mint(0)) this->pop_back();
  }

  // 先頭 deg 項だけ取り出す。足りない場合は 0 埋め
  FPS pre(int deg) const {
    FPS res(this->begin(), this->begin() + min<int>(this->size(), deg));
    if ((int)res.size() < deg) res.resize(deg, mint(0));
    return res;
  }

  // 先頭 deg 項だけ取り出す。足りなくても 0 埋めしない
  FPS cut(int deg) const {
    return FPS(this->begin(), this->begin() + min<int>((int)this->size(), deg));
  }

  // 係数を反転する
  // a0 + a1 x + ... + a_{n-1} x^{n-1}
  // -> a_{n-1} + ... + a1 x^{n-2} + a0 x^{n-1}
  FPS rev(int deg = -1) const {
    FPS res(*this);
    if (deg != -1) res.resize(deg, mint(0));
    reverse(res.begin(), res.end());
    return res;
  }

  // x^k で割るイメージで先頭 k 項を落とす
  FPS operator>>(int k) const {
    if ((int)this->size() <= k) return {};
    return FPS(this->begin() + k, this->end());
  }

  // x^k を掛けるイメージで先頭に 0 を k 個足す
  FPS operator<<(int k) const {
    FPS res(k, mint(0));
    res.insert(res.end(), this->begin(), this->end());
    return res;
  }

  // 微分: a0 + a1 x + a2 x^2 + ... -> a1 + 2 a2 x + 3 a3 x^2 + ...
  FPS diff() const {
    if (this->empty()) return {};
    FPS res(max<int>(0, this->size() - 1));
    for (int i = 1; i < (int)this->size(); i++) res[i - 1] = (*this)[i] * i;
    return res;
  }

  // 積分: 積分定数は 0
  FPS integral() const {
    FPS res(this->size() + 1);
    res[0] = mint(0);
    for (int i = 0; i < (int)this->size(); i++) res[i + 1] = (*this)[i] / mint(i + 1);
    return res;
  }

  // 逆数
  // 戻り値は 1 / f mod x^deg
  // 条件: f[0] != 0
  FPS inv(int deg = -1) const {
    assert(!this->empty() && (*this)[0] != mint(0));
    if (deg == -1) deg = (int)this->size();
    FPS res{(*this)[0].inv()};
    int m = 1;
    while (m < deg) {
      m <<= 1;
      FPS f = this->cut(m);
      FPS nr = res * res * f;
      res = (res + res - nr).cut(m);
    }
    return res.pre(deg);
  }

  // 対数
  // 戻り値は log(f) mod x^deg
  // 条件: f[0] == 1
  FPS log(int deg = -1) const {
    assert(!this->empty() && (*this)[0] == mint(1));
    if (deg == -1) deg = (int)this->size();
    return (this->diff() * this->inv(deg)).pre(deg - 1).integral();
  }

  // 指数
  // 戻り値は exp(f) mod x^deg
  // 条件: f[0] == 0
  FPS exp(int deg = -1) const {
    assert(this->empty() || (*this)[0] == mint(0));
    if (deg == -1) deg = (int)this->size();
    FPS res{mint(1)};
    int m = 1;
    while (m < deg) {
      m <<= 1;
      FPS lhs = this->cut(m);
      FPS rhs = res.log(m);
      lhs -= rhs;
      lhs[0] += mint(1);
      res = (res * lhs).cut(m);
    }
    return res.pre(deg);
  }

  // べき乗
  // 戻り値は f^k mod x^deg
  // 先頭に 0 がある場合も自動で処理する
  FPS pow(long long k, int deg = -1) const {
    if (deg == -1) deg = (int)this->size();
    if (deg == 0) return {};
    if (k == 0) {
      FPS res(deg, mint(0));
      res[0] = mint(1);
      return res;
    }
    int lead = 0;
    while (lead < (int)this->size() && (*this)[lead] == mint(0)) lead++;
    if (lead == (int)this->size()) return FPS(deg, mint(0));
    if ((__int128)lead * k >= deg) return FPS(deg, mint(0));

    mint c = (*this)[lead];
    FPS g = ((*this) >> lead) / c;
    FPS res = (g.log(deg - lead * k) * mint(k)).exp(deg - lead * k) * c.pow(k);
    return (res << (lead * k)).pre(deg);
  }

  // 多項式除算
  // this = q * g + r, deg(r) < deg(g)
  // 戻り値: {q, r}
  pair<FPS, FPS> divmod(FPS g) const {
    FPS f(*this);
    f.shrink();
    g.shrink();

    assert(!g.empty());  // 0 で割ってはいけない

    if (f.size() < g.size()) {
      return {FPS{}, f};
    }

    int n = (int)f.size();
    int m = (int)g.size();
    int q_size = n - m + 1;

    // 商 Q を求める
    // f = qg + r
    // (高次を消すために反転する)
    // rev(f) = rev(q) rev(g) mod x^{q_size}
    // rev(q) = rev(f) / rev(g) mod x^{q_size}
    FPS rf = f.rev();
    FPS rg = g.rev();

    FPS q = (rf.pre(q_size) * rg.inv(q_size)).pre(q_size).rev();

    // 余り r = f - qg
    FPS r = f - q * g;

    // deg(r) < deg(g) なので、下 m-1 項だけ残す
    if ((int)r.size() > m - 1) r.resize(m - 1);
    r.shrink();

    q.shrink();
    return {q, r};
  }
};

using mint = modint998244353;
using FPS = FormalPowerSeries<mint>;
```

使用例：

```cpp
FPS a = {1, 3, 2};
FPS ia = a.inv(6);       // 1 / (1 + 3x + 2x^2) の先頭 6 項
FPS la = a.log(6);       // log(1 + 3x + 2x^2) の先頭 6 項
FPS b = {0, 1, 2};
FPS eb = b.exp(6);       // exp(x + 2x^2) の先頭 6 項
FPS pb = b.pow(3, 6);    // (x + 2x^2)^3 の先頭 6 項
FPS ab = a * b;          // 積
FPS q = a / FPS{1, 1};   // 多項式の商: (2x^2 + 3x + 1) / (x + 1) = 2x + 1
```

### 7.2. 項の少ない多項式との積・商（4.2 節）

7.1 節の `FPS` を使う.

- `mul_sparse(f, P, n)`：$f \cdot P \bmod x^n$. $P$ は（次数, 係数）の組の列. $O(n |P|)$.
- `div_sparse(f, Q, n)`：$f / Q \bmod x^n$. $Q$ は（次数, 係数）の組の列で、定数項が $0$ でないこと. $O(n |Q|)$.

```cpp title="FPS_sparse.cpp"
// f * P mod x^n。P は (次数, 係数) の組で表した疎な多項式。O(n |P|)
FPS mul_sparse(const FPS& f, const vector<pair<int, mint>>& P, int n) {
  FPS g(n, mint(0));
  for (int k = 0; k < min<int>(n, f.size()); k++) {
    if (f[k] == mint(0)) continue;
    for (auto [e, c] : P) {
      if (k + e < n) g[k + e] += f[k] * c;
    }
  }
  return g;
}

// f / Q mod x^n。Q は (次数, 係数) の組で表した疎な多項式で、定数項が 0 でないこと。O(n |Q|)
FPS div_sparse(const FPS& f, const vector<pair<int, mint>>& Q, int n) {
  mint q0 = 0;
  for (auto [e, c] : Q) {
    if (e == 0) q0 += c;
  }
  assert(q0 != mint(0));
  mint q0_inv = q0.inv();
  FPS g = f.pre(n);
  for (int k = 0; k < n; k++) {
    for (auto [e, c] : Q) {
      if (e > 0 && k >= e) g[k] -= c * g[k - e];
    }
    g[k] *= q0_inv;
  }
  return g;
}
```

### 7.3. 多くの多項式の積（4.3 節）

7.1 節の `FPS` を使う.

- `prod_all(fs)`：`fs[0] * fs[1] * ...`. 空なら $1$. 次数の和を $D$、個数を $K$ として $O(D \log D \log K)$.

```cpp title="FPS_prod_all.cpp"
// fs[0] * fs[1] * ... を分割統治で求める。次数の和を D、個数を K として O(D log D log K)
FPS prod_all(const vector<FPS>& fs) {
  if (fs.empty()) return FPS{mint(1)};
  auto rec = [&](auto&& self, int l, int r) -> FPS {
    if (r - l == 1) return fs[l];
    int m = (l + r) / 2;
    return self(self, l, m) * self(self, m, r);
  };
  return rec(rec, 0, fs.size());
}
```
