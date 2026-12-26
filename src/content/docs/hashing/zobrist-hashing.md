---
title: "Zobrist hashing"
category: randomized
tags: [集合]
sidebar:
  order: 2
---
## ハッシュ関数の条件

:::note[問題]
多重集合 $S, T$ が与えられる. $S = T$ かどうかを高確率で正しく、高速に判定せよ.
:::

- 多重集合$S$のハッシュ値$H(S)$が高速に計算できる
- 2つの多重集合$S,T$が一致している→$H(S)=H(T)$
- 2つの多重集合$S,T$が一致していない→高確率で$H(S) \neq H(T)$

## ハッシュ関数の例

- 整数にランダムにハッシュ値を設定し累積和→多重集合対応
- 整数にランダムにハッシュ値を設定し累積xor→多重集合非対応

素数を法とする累積和で多重集合を比較できる理由と、XOR で重複が消える例は [Schwartz–Zippel の補題とハッシュの衝突確率](../../hashing/schwartz-zippel/) を参照.

[集合をハッシュする (Zobrist hashing)](https://trap.jp/post/1594/)
