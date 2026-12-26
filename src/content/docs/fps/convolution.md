---
title: "畳み込み"
category: convolution
tags: [多項式積]
sidebar:
  order: 2
---
## 1. 概要

:::note[問題]
長さ $N$ の数列 $a$ と長さ $M$ の数列 $b$ が与えられる. 長さ $N + M - 1$ の数列 $c$

$$
c_k = \sum_{i + j = k} a_i b_j \quad (0 \le k \le N + M - 2)
$$

を求めよ.
:::

$a, b$ から $c$ を作る操作を **畳み込み**（convolution）という. 愚直に計算すると $O(NM)$ だが、[NTT](../../fps/ntt/) を使うと $O((N + M) \log (N + M))$ で計算できる.

畳み込みは多項式の積と同じ操作であり、[形式的冪級数](../../fps/formal-power-series/) の計算はすべて畳み込みの上に組み立てられている.

実装は AC Library の関数と、5 章の任意 mod の畳み込みを使う.

| 関数 | 計算するもの | 条件 |
| --- | --- | --- |
| `convolution(a, b)` | $c$ を $998244353$ で割った余り | $N + M - 1 \le 2^{23}$ |
| `convolution<p>(a, b)` | $c$ を素数 $p$ で割った余り | $2^e \mid p - 1$ かつ $N + M - 1 \le 2^e$ |
| `convolution_ll(a, b)` | $c$ そのもの（`long long`） | $N + M - 1 \le 2^{24}$、$c$ の各値が `long long` に収まる |
| `convolution_any_mod(a, b, mod)` | $c$ を任意の `mod` で割った余り（3.5 節） | $N + M - 1 \le 2^{24}$、`mod` $< 2^{31}$ |

`a` か `b` が空のときは、どの関数も空の配列を返す.

## 2. 前提知識

- [NTT](../../fps/ntt/)：畳み込みを速く計算する仕組み. 関数を使うだけなら知らなくてよい.
- [中国剰余定理](../../math/chinese-remainder-theorem/)：3.5 節で使う.

## 3. 畳み込みの性質

### 3.1. 多項式の積

$a, b$ を係数に持つ多項式 $A(x) = \sum_i a_i x^i$、$B(x) = \sum_j b_j x^j$ を考える. 積 $A(x) B(x)$ の $x^k$ の係数は $i + j = k$ となる $a_i b_j$ の和なので、

$$
A(x) B(x) = \sum_k c_k x^k
$$

となる. つまり、数列 $a, b$ の畳み込み $c$ は多項式 $A(x) B(x)$ の係数の列である. 以降、数列と多項式を同じものとして扱う.

### 3.2. 数え上げでの意味

2 つの独立な選択を組み合わせるときの数え上げが畳み込みになる.

- 1 つ目の選択で、値の和が $i$ になる選び方が $a_i$ 通りある.
- 2 つ目の選択で、値の和が $j$ になる選び方が $b_j$ 通りある.

2 つの選択を合わせて値の和が $k$ になる選び方は $c_k = \sum_{i + j = k} a_i b_j$ 通りである.
例えば 6 面のサイコロ 2 個の目の和の分布は、$a = b = (0, 1, 1, 1, 1, 1, 1)$ の畳み込みで求まる.

DP の遷移で書くと、

$$
\mathrm{dp}'[k] = \sum_{j} \mathrm{dp}[k - j] \, w_j
$$

という形の遷移は、数列 $\mathrm{dp}$ と数列 $w$ の畳み込みである. 遷移を何回も繰り返す DP は、形式的冪級数の積として扱える（[DP を FPS で考える](../../dp/fps-dp/)）.

### 3.3. 添字の差で足し合わせる畳み込み

:::note[問題]
長さ $N$ の数列 $a$ と長さ $M$ の数列 $b$ が与えられる. $i - j = k$ となる組で足し合わせた

$$
d_k = \sum_{i - j = k} a_i b_j \quad (-(M - 1) \le k \le N - 1)
$$

を求めよ.
:::

$d$ は、$b$ を反転した列 $b^{\mathrm{rev}}_t = b_{M - 1 - t}$ との畳み込みで求まる. $a_i b_j = a_i b^{\mathrm{rev}}_{M - 1 - j}$ で、添字の和は $i + (M - 1 - j) = k + M - 1$ なので、

$$
d_k = (a * b^{\mathrm{rev}})_{k + M - 1}
$$

である（$*$ は畳み込み）. 例えば、文字列 $S$ と $T$ を $k$ 文字ずらして重ねたときに一致する文字の数は、文字 $\sigma$ ごとに「$S_i = \sigma$ なら $1$」の列と「$T_j = \sigma$ なら $1$」の列の $d_k$ を求め、全ての $\sigma$ について足せば求まる.

:::note
NTT で速く計算できるのは「$\times$ で掛けて $+$ で足す」畳み込みだけである. $\max_{i + j = k} (a_i + b_j)$ のような畳み込みは一般には速く計算できない（凸のときの方法は [凸数列の min-plus 畳み込み](../../optimization/min-plus-convolution/)）. 添字の XOR や部分集合で足し合わせる畳み込みは、[アダマール変換](../../bitwise/hadamard-transform/) や [部分集合のゼータ・メビウス変換](../../bitwise/subset-transform/) で計算する.
:::

### 3.4. 巡回畳み込み

:::note[問題]
長さ $n$ の数列 $a, b$ が与えられる. 添字を $n$ で割った余りで考えた

$$
c^{\mathrm{cyc}}_k = \sum_{i + j \equiv k \pmod n} a_i b_j \quad (0 \le k < n)
$$

を求めよ.
:::

$c^{\mathrm{cyc}}$ を **巡回畳み込み** という. 普通の畳み込み $c$ を求めてから $c^{\mathrm{cyc}}_k = c_k + c_{k + n}$ とすればよい. 長さ $n$ の NTT と逆変換をそのまま使うと、$c$ ではなく $c^{\mathrm{cyc}}$ が求まる（[NTT](../../fps/ntt/)）.

### 3.5. mod が 998244353 でないとき

:::note[問題]
長さ $N$ の数列 $a$、長さ $M$ の数列 $b$ と、正整数 $\mathrm{mod} < 2^{31}$ が与えられる（$0 \le a_i, b_j < \mathrm{mod}$）. $\mathrm{mod}$ は素数とは限らない. 畳み込み $c$ の各項を $\mathrm{mod}$ で割った余りを求めよ.
:::

NTT を使うには、$2^e \mid p - 1$ かつ $2^e \ge N + M - 1$ を満たす素数 $p$ が必要である. mod がそのような素数でないときは、次のように計算する.

- **答えが `long long` に収まるとき**：`convolution_ll` で $c$ をそのまま求める.
- **mod が $10^9 + 7$ などのとき**：3 つの素数 $p_1 = 754974721$、$p_2 = 167772161$、$p_3 = 469762049$ で畳み込み、中国剰余定理で $c_k$ を復元する.

$p_1, p_2, p_3$ はどれも $2^{24} \mid p - 1$ を満たすので、`convolution<p>` で畳み込める.
$0 \le a_i, b_j < \mathrm{mod}$ なら $0 \le c_k < \min(N, M) \cdot \mathrm{mod}^2$ であり、$\mathrm{mod} < 2^{31}$、$\min(N, M) \le 2^{23}$ のとき

$$
\min(N, M) \cdot \mathrm{mod}^2 < 2^{23} \cdot 2^{62} = 2^{85} < p_1 p_2 p_3 \approx 5.9 \times 10^{25}
$$

である. よって、$c_k$ を $p_1, p_2, p_3$ で割った余りから $c_k$ が一意に決まる.

余り $r_1, r_2, r_3$ から $c_k$ を求めるには、$c_k = r_1 + p_1 k_1 + p_1 p_2 k_2$（$0 \le k_1 < p_2$、$0 \le k_2 < p_3$）と書いて $k_1, k_2$ を順に決める（Garner のアルゴリズム）.

- $\bmod\ p_2$ で考えると $r_2 \equiv r_1 + p_1 k_1$ なので、$k_1 \equiv (r_2 - r_1) p_1^{-1} \pmod{p_2}$.
- $\bmod\ p_3$ で考えると $r_3 \equiv r_1 + p_1 k_1 + p_1 p_2 k_2$ なので、$k_2 \equiv (r_3 - r_1 - p_1 k_1) (p_1 p_2)^{-1} \pmod{p_3}$.

$c_k$ 自体は `long long` に収まらないので、最後の $r_1 + p_1 k_1 + p_1 p_2 k_2$ は mod で割った余りで計算する.

#### コード

- `convolution_any_mod(a, b, mod)`：$a, b$ の畳み込みを `mod` で割った余りを返す. $0 \le a_i, b_j < \mathrm{mod} < 2^{31}$、$N + M - 1 \le 2^{24}$. $O((N + M) \log (N + M))$.

```cpp title="convolution_any_mod.cpp"
// 任意 mod の畳み込み。答えを mod で割った余りを返す
// 条件: |a| + |b| - 1 <= 2^24, 0 <= a[i], b[i] < mod, mod < 2^31
vector<long long> convolution_any_mod(const vector<long long>& a, const vector<long long>& b, long long mod) {
  if (a.empty() || b.empty()) return {};
  constexpr unsigned M1 = 754974721, M2 = 167772161, M3 = 469762049;
  using m2 = static_modint<M2>;
  using m3 = static_modint<M3>;
  vector<long long> c1 = convolution<M1>(a, b);
  vector<long long> c2 = convolution<M2>(a, b);
  vector<long long> c3 = convolution<M3>(a, b);
  const m2 inv1 = m2(M1).inv();
  const m3 inv12 = (m3(M1) * M2).inv();
  const long long m1_mod = M1 % mod, m12_mod = (long long)M1 * M2 % mod;
  vector<long long> c(c1.size());
  for (int i = 0; i < (int)c.size(); i++) {
    // 真の値 = c1 + M1 * k1 + M1 * M2 * k2 (0 <= k1 < M2, 0 <= k2 < M3)
    long long k1 = ((m2(c2[i]) - c1[i]) * inv1).val();
    long long k2 = ((m3(c3[i]) - c1[i] - m3(M1) * k1) * inv12).val();
    c[i] = (c1[i] % mod + m1_mod * k1 % mod + m12_mod * k2 % mod) % mod;
  }
  return c;
}
```

使用例：

```cpp
vector<long long> a = {1, 2, 3}, b = {4, 5};
auto c = convolution_any_mod(a, b, 1000000007);  // {4, 13, 22, 15}
```

## 4. 参考資料

- [AC Library ドキュメント: Convolution](https://atcoder.github.io/ac-library/production/document_ja/convolution.html)（`convolution`・`convolution_ll` の API と制約）
