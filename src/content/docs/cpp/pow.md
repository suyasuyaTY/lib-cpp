---
title: べき乗と上限付き整数演算
status: unverified
category: calculation
tags: [繰り返し二乗法]
sidebar:
  order: 5
---
## 1. 概要

:::note[問題]
整数 $x$ と非負整数 $n$ が与えられる. $x^n$ を求めよ. $0^0=1$ とする.

また、正整数 $L$ が指定された場合に、積・べき乗・最小公倍数を求めよ. 結果の絶対値が $L$ を超える場合は、符号を保って絶対値を $L$ に切り詰めよ.
:::

例えば $x^n\le K$ を判定したいとき、$K+1$ が `ll` に収まれば `safe_pow(x, n, K + 1) <= K` と書ける（$K\ge 0$）. 上限を $K$ にすると、$K$ を超えた場合も $K$ が返り、等しい場合と区別できない.

## 2. 前提知識

- 整数の二進表現
- [最大公約数とユークリッドの互除法](../../math/linear-diophantine-equation/)

## 3. オーバーフローを避ける方法

### 3.1. 積

`ll` 同士の積は符号付き 128 ビット整数に収まる. `(__int128)a * b` のように **掛ける前に** 型を拡張し、積を $[-L,L]$ に切り詰めてから `ll` に戻す. `(__int128)(a * b)` では `ll` の乗算でオーバーフローする可能性がある.

### 3.2. べき乗

指数 $n$ の第 $i$ ビットが立っているときだけ、答えに $x^{2^i}$ を掛ける. 例えば $13=1+4+8$ なので $x^{13}=x\cdot x^4\cdot x^8$ である. 底を順に二乗して使うと、乗算回数は $O(\log(n+1))$ になる.

`powll` では最後のビットを処理したら二乗を省く. 例えば $10^{18}$ は `ll` に収まるが、$10^{16}$ を使った後に $10^{32}$ を計算するとオーバーフローする.

`safe_pow` では全ての乗算に `safe_mul` を使う. 整数を掛けるとき、掛ける数が $0$ なら積は $0$ になり、非零なら絶対値は減らない. 従って途中で絶対値を $L$ に切り詰めても、符号を保てば最後に一度だけ切り詰めた場合と同じ値を得る.

### 3.3. 最小公倍数

非負整数 $a,b$ の一方が $0$ なら最小公倍数は $0$ とする. 両方が正なら

$$
\operatorname{lcm}(a,b)=\frac{a}{\gcd(a,b)}\cdot b
$$

より、最大公約数で割ってから `safe_mul` で掛ける.

:::caution
複数の最小公倍数を順に求める場合、途中で上限に達すると元の最小公倍数の約数情報は失われる. 正整数だけを追加するなら最小公倍数は減らないため、同じ上限で打ち切った結果は引き続き正しい. 打ち切った値を元の最小公倍数として割り算や剰余に使うことはできない.
:::

## 4. 参考資料

- [CP-Algorithms — Binary Exponentiation](https://cp-algorithms.com/algebra/binary-exp.html)
- [CP-Algorithms — Euclidean algorithm for computing the greatest common divisor](https://cp-algorithms.com/algebra/euclid-algorithm.html)（最小公倍数の計算）

## 5. コード

- `powll(x, n)` は $x^n$ を返す. 結果が `ll` に収まる場合に使う.
- `safe_mul(a, b, limit)` は積 $ab$ を $[-L,L]$ に切り詰めて返す.
- `safe_pow(x, n, limit)` は $x^n$ を $[-L,L]$ に切り詰めて返す.
- `safe_lcm(a, b, limit)` は非負整数 $a,b$ の最小公倍数と $L$ の小さい方を返す.

指数は $n\ge 0$、上限 `limit` は正整数 $L$ とする. 上限の既定値は $2\times 10^{18}$ である. `__int128` を使える環境を想定する.

```cpp title="pow.cpp"
ll powll(ll x, ll n) {
  ll res = 1;
  while (n > 0) {
    if (n & 1) res *= x;
    n >>= 1;
    if (n) x *= x;
  }
  return res;
}

constexpr ll SAFE_LIMIT = 2'000'000'000'000'000'000LL;

ll safe_mul(ll a, ll b, ll limit = SAFE_LIMIT) {
  __int128 p = (__int128)a * b;
  if (p > limit) return limit;
  if (p < -limit) return -limit;
  return (ll)p;
}

ll safe_pow(ll x, ll n, ll limit = SAFE_LIMIT) {
  ll res = 1;
  while (n > 0) {
    if (n & 1) res = safe_mul(res, x, limit);
    n >>= 1;
    if (n) x = safe_mul(x, x, limit);
  }
  return res;
}

ll safe_lcm(ll a, ll b, ll limit = SAFE_LIMIT) {
  if (a == 0 || b == 0) return 0;
  return safe_mul(a / gcd(a, b), b, limit);
}
```

### 使用例

```cpp
cout << powll(10, 18) << '\n';            // 1000000000000000000
cout << safe_mul(-30, 4, 100) << '\n';    // -100
cout << safe_pow(10, 19) << '\n';         // 2000000000000000000
cout << safe_lcm(12, 18, 30) << '\n';     // 30 (最小公倍数は 36)
```
