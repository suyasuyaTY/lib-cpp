---
title: "べき乗"
sidebar:
  order: 3
---
:::note[問題]
整数 $x$ と非負整数 $n$ が与えられる。$x^n$ を求めよ。また、$x^n$ が $2 \times 10^{18}$ を超えるときは $2 \times 10^{18}$ を答えよ（上限で打ち切るべき乗）。
:::

`powll` は $x^n$ を、`safe_pow` は上限で打ち切るべき乗を計算する。

## 実装

```cpp title="pow.cpp"
long long powll(long long x, long long n) {
  long long ret = 1;
  while (n > 0) {
    if (n & 1) ret *= x;
    x *= x;
    n >>= 1;
  }
  return ret;
}

long long safe_pow(long long a, long long b) {
  long long res = 1;
  for (long long i = 0; i < b; i++) {
    double dres = res;
    dres *= a;
    if (dres > 2e18) {
      return 2e18;
    }
    res *= a;
  }
  return res;
}
```
