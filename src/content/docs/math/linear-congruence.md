---
title: "合同方程式"
category: number-theory
tags: [合同式]
sidebar:
  order: 5
---
:::note[問題]
整数 $a, b$ と正整数 $M$ が与えられる。$an \equiv b \pmod {M}$ を満たす整数 $n$ が存在するかを判定せよ。
:::

## $b = 0$ の場合

> $$ax \equiv 0 \pmod{M} \Leftrightarrow x \equiv 0 \pmod{\frac{M}{\gcd(M,a)}}$$
> **証明**
> 合同式を整数の等式に変換すると、 
> $$ax = kM$$
> と書ける。 $a, M$ を $gcd(a,M)$ で割ったものを $a', M'$ とすると、
> $$a'x = M'k$$
> この式は、 $a'x$ は $M'$ の倍数であることを表しているが、 $a'$ と $M'$ は互いに素であるため $x$ が $M'$ の倍数でなければならない。

> $$\frac{x}{b} \in \mathbb{Z} \land \frac{x}{b} \equiv 0 \pmod{M} \Leftrightarrow x \equiv 0 \pmod{bM}$$
> **証明**
> $\frac{x}{b} \equiv 0 \pmod{M}$ より $\frac{x}{b}$ は $M$ の倍数であり、 $\frac{x}{b} \in \mathbb{Z}$ より $x$ は $b$ の倍数である。 すなわち、 $x$ は $bM$ の倍数である必要がある。
