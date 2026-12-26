---
title: "商の余り"
category: summation
tags: [商列挙]
sidebar:
  order: 11
---
:::note[問題]
正整数 $N, M, L$ が与えられる。$\lfloor \frac{N}{M} \rfloor \pmod{L}$ を求めよ。
:::

$r = N \bmod (M \cdot L)$ とすると

$$
N = (M \cdot L) p + r
$$

ここで全体を$M$で割ると

$$
\left\lfloor \frac{N}{M} \right\rfloor = L p + \left\lfloor \frac{r}{M} \right\rfloor
$$

以上より

$$
\left\lfloor \frac{N}{M} \right\rfloor \pmod L = \left\lfloor \frac{r}{M} \right\rfloor \pmod L
$$
