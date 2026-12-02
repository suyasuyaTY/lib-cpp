---
title: "FPS の DP への応用"
sidebar:
  order: 4
---
## 1. 概要

数え上げの DP の遷移は、[形式的冪級数](../../fps/formal-power-series/)（FPS）の積や割り算で書けることが多い. FPS で書き直すと

- 遷移を速く計算できる（積は [畳み込み](../../fps/convolution/) で $O(N \log N)$）
- 式変形で係数を閉じた式で求められる

という利点がある. よく使う式を 3 章に、DP を FPS で書き直す方法を 4 章にまとめる.

実装は [形式的冪級数](../../fps/formal-power-series/) の `FPS` 型と、6 章の関数を使う.

- `mul_sparse(f, P, n)`, `div_sparse(f, Q, n)`：項の少ない多項式との積・商（4.2 節）. $O(n t)$（$t$ は項数）.
- `prod_all(fs)`：多くの多項式の積（4.3 節）. 次数の和を $D$、個数を $K$ として $O(D \log D \log K)$.

## 2. 前提知識

- [形式的冪級数](../../fps/formal-power-series/)：FPS の記法、逆元、`FPS` 型の `inv`・`log`・`exp`・`pow`.
- [畳み込み](../../fps/convolution/)

## 3. よく使う式

### 3.1. 展開の式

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

### 3.2. 係数の列の操作との対応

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

答えは $\prod_i 1 / (1 - x^{w_i})$ の係数である. 積の $\log$ は $\log$ の和になり（[形式的冪級数](../../fps/formal-power-series/) の 4.2 節）、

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

3.1 節の式を組み合わせると、係数を閉じた式で求められることがある.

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

## 5. 参考資料

- [多項式・形式的べき級数（１）数え上げとの対応付け | maspyのHP](https://maspypy.com/%e5%a4%9a%e9%a0%85%e5%bc%8f%e3%83%bb%e5%bd%a2%e5%bc%8f%e7%9a%84%e3%81%b9%e3%81%8d%e7%b4%9a%e6%95%b0%e6%95%b0%e3%81%88%e4%b8%8a%e3%81%92%e3%81%a8%e3%81%ae%e5%af%be%e5%bf%9c%e4%bb%98%e3%81%91)（DP と FPS の積の対応）
- [多項式・形式的べき級数（２）式変形による解法の導出 | maspyのHP](https://maspypy.com/%e5%a4%9a%e9%a0%85%e5%bc%8f%e3%83%bb%e5%bd%a2%e5%bc%8f%e7%9a%84%e3%81%b9%e3%81%8d%e7%b4%9a%e6%95%b0%ef%bc%88%ef%bc%92%ef%bc%89%e5%bc%8f%e5%a4%89%e5%bd%a2%e3%81%ab%e3%82%88%e3%82%8b%e8%a7%a3%e6%b3%95)（式変形で係数や遷移を求める方法）
- [[多項式・形式的べき級数] （補足）定義や式変形の正当性の確認 | maspyのHP](https://maspypy.com/%e5%a4%9a%e9%a0%85%e5%bc%8f%e3%83%bb%e5%bd%a2%e5%bc%8f%e7%9a%84%e3%81%b9%e3%81%8d%e7%b4%9a%e6%95%b0-%ef%bc%88%e8%a3%9c%e8%b6%b3%ef%bc%89%e5%ae%9a%e7%be%a9%e3%82%84%e5%bc%8f%e5%a4%89%e5%bd%a2)（$1 / (1 - F)$ などの式変形の正当性）

## 6. コード

### 6.1. 項の少ない多項式との積・商（4.2 節）

[形式的冪級数](../../fps/formal-power-series/) の `FPS` 型を使う.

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

### 6.2. 多くの多項式の積（4.3 節）

[形式的冪級数](../../fps/formal-power-series/) の `FPS` 型を使う.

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
