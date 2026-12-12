---
problemCategory: centroid-decomposition
description: 木で同じ値を持つ頂点対の距離を合計する
title: ABC359 G - Sum of Tree Distance
problem: https://atcoder.jp/contests/abc359/tasks/abc359_g
uses: [graph/centroid-decomposition]
---
[問題](https://atcoder.jp/contests/abc359/tasks/abc359_g)

## 問題

$N$ 頂点の木があり、頂点 $i$ には整数 $A_i$ が書かれている. 頂点 $i, j$ の距離（パスの辺数）を $d(i, j)$ とするとき、

$$
\sum_{1 \le i < j \le N,\ A_i = A_j} d(i, j)
$$

を求めよ. 制約は $2 \le N \le 2 \times 10^5$、$1 \le A_i \le N$.

## 1. 条件の言いかえ

同じ値のペアごとに距離を求めると、同じ値が多いとき $\Theta(N^2)$ 個のペアを扱うことになる. 任意のペア $(i, j)$ を直接扱う代わりに、パスが通る頂点 $c$ を決め、$d(i, j) = d(i, c) + d(c, j)$ と分けて集計したい.

## 2. 重心分解への帰着

[重心分解](../../graph/centroid-decomposition/)（3.2 節）を使い、各ペア $(i, j)$ を $i$-$j$ パスが通る最初の重心 $c$ で数える.

重心 $c$ を処理するときの部分木 $T_c$ の頂点 $u$ について、$c$ からの距離を $h(u)$ とする. 値 $a$ ごとに

$$
\mathrm{cnt}_a = \#\{u \in T_c : A_u = a\}, \qquad \mathrm{sum}_a = \sum_{u \in T_c,\ A_u = a} h(u)
$$

とおくと、$T_c$ の中で値 $a$ をもつペア $\{u, v\}$ すべてについての $h(u) + h(v)$ の和は $(\mathrm{cnt}_a - 1)\,\mathrm{sum}_a$ である. ただし、$c$ を取り除いてできる同じ部分木 $S$ に $u, v$ がともに含まれるペアは $c$ を通らないので、$S$ の中だけで同じ量を計算して引く. $S$ の中でも距離は $c$ からの $h$ で測る.

> 各重心 $c$ で、$\sum_a (\mathrm{cnt}_a - 1)\,\mathrm{sum}_a$ を $T_c$ 全体と $c$ を取り除いてできる各部分木 $S$ について計算し、差を答えに加える.

## 3. 計算量

各重心での集計は $T_c$ の頂点数に線形（値ごとの配列を使い、使った値だけを戻す）なので、重心分解の定理 3.2 より全体で $O(N \log N)$ である.

:::note
同じ値どうしの集計は重心分解のほかに次の方法でも考えられる.

| 手法 | 扱いにくいもの | 分割するもの | 分割後に簡単になること |
| --- | --- | --- | --- |
| [重心分解](../../graph/centroid-decomposition/) | 頂点ペア・パス | 木そのもの | 重心 $c$ を通るパスに限り、$u$-$c$ と $c$-$v$ に分けて考えられる |
| [マージテク](../../graph/small-to-large/) | 値ごとの部分木の情報 | 部分木がもつ値の集合 | 実際に現れる値だけを持ち、小さい集合を大きい集合へまとめられる |
| 平方分割 | 値の種類数 | 値の出現回数 | 頻出する値は種類が少なく、まれな値は頂点数が少ないことを使える |
:::
