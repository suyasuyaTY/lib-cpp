---
title: "DP を FPS で考える"
category: acceleration
tags: [形式的冪級数]
sidebar:
  order: 8
---
## 1. 概要

数え上げの DP では、表の 1 行 $\mathrm{dp}[i][\cdot]$ を [形式的冪級数](../../fps/formal-power-series/)（FPS）$D_i(x) = \sum_k \mathrm{dp}[i][k] x^k$ とみると、遷移が FPS の積や割り算で書けることが多い. FPS で書き直すと

- 遷移を速く計算できる（積は [畳み込み](../../fps/convolution/) で $O(N \log N)$）
- 掛ける順番を変えたり、因子をまとめたりできる

という利点がある. 遷移を積で書く方法（3 章）、項の少ない多項式との積・商で遷移を速くする方法（4 章）、1 つの因子を取り除く戻す DP（5 章）、$\log$ と $\exp$ で多くの因子の積を計算する方法（6 章）をまとめる.

実装は [形式的冪級数](../../fps/formal-power-series/) の `fps` 型と、8 章の関数を使う.

- `mul_sparse(f, P, n)`, `div_sparse(f, Q, n)`：項の少ない多項式との積・商（4 章）. $O(n t)$（$t$ は項数）.

## 2. 前提知識

- [形式的冪級数](../../fps/formal-power-series/)：FPS の記法、逆元、`fps` 型の `inv`・`log`・`exp`・`pow` と多くの多項式の積.
- [母関数を使った式変形](../../math/combinatorial-identities/)：$1 / (1 - x)$ が累積和になるなどの対応.

## 3. DP の遷移を積で書く

:::note[問題]
$N$ 種類の品物があり、品物 $i$ は $0$ 個以上 $a_i$ 個以下選べる. 合計 $K$ 個選ぶ方法の数を求めよ.
:::

品物 $0, \dots, i - 1$ から合計 $k$ 個選ぶ方法の数を $\mathrm{dp}[i][k]$ とすると、

$$
\mathrm{dp}[i + 1][k] = \sum_{j=0}^{a_i} \mathrm{dp}[i][k - j]
$$

である. $D_i(x) = \sum_k \mathrm{dp}[i][k] x^k$ とおき、品物 $i$ を表す多項式を $F_i(x) = 1 + x + \cdots + x^{a_i}$ とすると、遷移は畳み込みなので

$$
D_{i+1}(x) = D_i(x) F_i(x), \qquad D_N(x) = F_0(x) F_1(x) \cdots F_{N-1}(x)
$$

となり、答えは $[x^K] D_N(x)$ である.

一般に「独立な選択を順に足していく」DP は、各選択の多項式の積で書ける. 積に直すと掛ける順番を自由に変えられるので、$F_0, \dots, F_{N-1}$ を分割統治で掛ける（[形式的冪級数](../../fps/formal-power-series/) の 9 章）と、次数の和を $D$ として $O(D \log D \log N)$ で $D_N$ 全体が求まる.

## 4. 項の少ない多項式との積・商

:::note[問題]
3 章の問題を $O(NK)$ 時間で解け.
:::

3 章の $F_i$ を素直に掛けると 1 回 $O(K a_i)$ かかる. $F_i$ は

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

ライブラリの `mul_sparse`・`div_sparse` は、$S$ を（次数, 係数）の組の列で受け取る. 3 章の問題は次のように書ける.

```cpp
fps D{1};
for (int a : A) {
  D = mul_sparse(D, {{0, 1}, {a + 1, -1}}, K + 1);  // 1 - x^{a+1} を掛ける
  D = div_sparse(D, {{0, 1}, {1, -1}}, K + 1);      // 1 - x で割る
}
// D[K] が答え
```

### 4.1. コード

[形式的冪級数](../../fps/formal-power-series/) の `fps` 型を使う.

- `mul_sparse(f, P, n)`：$f \cdot P \bmod x^n$. $P$ は（次数, 係数）の組の列. $O(n |P|)$.
- `div_sparse(f, Q, n)`：$f / Q \bmod x^n$. $Q$ は（次数, 係数）の組の列で、定数項が $0$ でないこと. $O(n |Q|)$.

```cpp title="FPS_sparse.cpp"
// f * P mod x^n。P は (次数, 係数) の組で表した疎な多項式。O(n |P|)
fps mul_sparse(const fps& f, const vector<pair<int, mint>>& P, int n) {
  fps g(n, mint(0));
  for (int k = 0; k < min<int>(n, f.size()); k++) {
    if (f[k] == mint(0)) continue;
    for (auto [e, c] : P) {
      if (k + e < n) g[k + e] += f[k] * c;
    }
  }
  return g;
}

// f / Q mod x^n。Q は (次数, 係数) の組で表した疎な多項式で、定数項が 0 でないこと。O(n |Q|)
fps div_sparse(const fps& f, const vector<pair<int, mint>>& Q, int n) {
  mint q0 = 0;
  for (auto [e, c] : Q) {
    if (e == 0) q0 += c;
  }
  assert(q0 != mint(0));
  mint q0_inv = q0.inv();
  fps g = f.pre(n);
  for (int k = 0; k < n; k++) {
    for (auto [e, c] : Q) {
      if (e > 0 && k >= e) g[k] -= c * g[k - e];
    }
    g[k] *= q0_inv;
  }
  return g;
}
```

## 5. 戻す DP

:::note[問題]
3 章の問題で、各 $i$ について、品物 $i$ を除いた $N - 1$ 種類から合計 $k$ 個選ぶ方法の数を、全ての $k \le K$ について求めよ.
:::

$\prod_{j \ne i} F_j$ を全ての $i$ について求めたいときは、$D_N = \prod_j F_j$ を一度計算してから $D_N / F_i$ を求めればよい. $F_i$ の定数項が $0$ でなければ割り算ができる. $F_i = (1 - x^{a_i + 1}) / (1 - x)$ なら、$D_N / F_i$ は

- $1 - x$ を掛ける（差分をとる）
- $1 - x^{a_i + 1}$ で割る（$a_i + 1$ 個おきの累積和 $q_n = p_n + q_{n - a_i - 1}$ をとる）

で $O(K)$ で求まる. 全ての $i$ について計算しても $O(NK)$ である. DP の表を 1 段「戻す」操作なので、戻す DP と呼ばれる.

## 6. log と exp で積を和にする

:::note[問題]
$N$ 種類の品物があり、品物 $i$ の大きさは $w_i$（$1 \le w_i \le M$）で、何個でも選べる. 大きさの合計が $k$ になる選び方の数を、全ての $k \le M$ について求めよ.
:::

答えは $\prod_i 1 / (1 - x^{w_i})$ の係数である. 積の $\log$ は $\log$ の和になり（[形式的冪級数](../../fps/formal-power-series/) の 5 章）、

$$
\log \frac{1}{1 - x^w} = \sum_{k \ge 1} \frac{x^{wk}}{k}
$$

である. 大きさ $w$ の品物の数を $c_w$ とすると

$$
\prod_i \frac{1}{1 - x^{w_i}} = \exp \left( \sum_{w=1}^{M} c_w \sum_{k \ge 1} \frac{x^{wk}}{k} \right)
$$

となる. $\exp$ の中身の先頭 $M + 1$ 項は、$w$ ごとに $\lfloor M / w \rfloor$ 項を足すので調和級数より $O(M \log M)$ で作れ、$\exp$ も $O(M \log M)$ で計算できる.

```cpp
// c[w]: 大きさ w の品物の数（1 <= w <= M）
fps L(M + 1);
for (int w = 1; w <= M; w++) {
  if (c[w] == 0) continue;
  for (int k = 1; w * k <= M; k++) L[w * k] += mint(c[w]) / k;
}
fps D = L.exp(M + 1);  // D[k]: 大きさの合計が k になる選び方の数
```

各品物を 1 個まで選べるときは $1 + x^w$ の積になり、$\log (1 + x^w) = \sum_{k \ge 1} (-1)^{k+1} x^{wk} / k$ を使えば同じように計算できる.

同じ多項式 $F$ を $m$ 回掛けるときは、`F.pow(m, K + 1)` で $F^m \bmod x^{K+1}$ が $O(K \log K)$ で求まる.

## 7. 参考資料

- [多項式・形式的べき級数（１）数え上げとの対応付け | maspyのHP](https://maspypy.com/%e5%a4%9a%e9%a0%85%e5%bc%8f%e3%83%bb%e5%bd%a2%e5%bc%8f%e7%9a%84%e3%81%b9%e3%81%8d%e7%b4%9a%e6%95%b0%e6%95%b0%e3%81%88%e4%b8%8a%e3%81%92%e3%81%a8%e3%81%ae%e5%af%be%e5%bf%9c%e4%bb%98%e3%81%91)（DP と FPS の積の対応）
- [多項式・形式的べき級数（２）式変形による解法の導出 | maspyのHP](https://maspypy.com/%e5%a4%9a%e9%a0%85%e5%bc%8f%e3%83%bb%e5%bd%a2%e5%bc%8f%e7%9a%84%e3%81%b9%e3%81%8d%e7%b4%9a%e6%95%b0%ef%bc%88%ef%bc%92%ef%bc%89%e5%bc%8f%e5%a4%89%e5%bd%a2%e3%81%ab%e3%82%88%e3%82%8b%e8%a7%a3%e6%b3%95)（累積和や戻す DP を FPS の積・商で導く方法）
