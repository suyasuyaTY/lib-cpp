---
title: "下位桁からの桁 DP"
sidebar:
  order: 6
---
## 1. 概要

:::note[問題]
正整数列 $A_1,\ldots,A_N$ と非負整数 $M$ が与えられる.
$\sum_i A_i x_i=M$ または $\sum_i A_i x_i\le M$ のうち、指定された条件を満たす非負整数列 $(x_1,\ldots,x_N)$ の個数を求めよ.
:::

加算の繰り上がりは下位桁から上位桁へ伝わる. 各 $x_i$ の最下位 bit を一斉に決めると、次の桁に何を渡せばよいかが決まる.

$K=\sum_i A_i$ とおく. **各桁で持つ状態は $0$ から $K$ までの整数 1 つ**でよい. $M$ が大きくても、$K$ が小さければ桁数に比例する回数の更新で数えられる.

## 2. 前提知識

- 2 進数の表現と加算
- [切り上げ、切り捨て](../../math/floor-ceil-division/)

## 3. 下位桁からの遷移

### 3.1. 1 桁決めても式の形は変わらない

$x_i=2q_i+r_i$（$r_i\in\{0,1\}$）とおき、最下位 bit の寄与を $s=\sum_i A_i r_i$ とする.

$$
\sum_i A_i x_i=2\sum_i A_i q_i+s
$$

右辺の目標値を $m$ とすると、$q_i$ に課す条件は次のようになる.

- **等式**では $m-s$ が非負の偶数のときだけ、$\sum_i A_i q_i=(m-s)/2$ に進める.
- **不等式**では $s\le m$ なら、$\sum_i A_i q_i\le\lfloor(m-s)/2\rfloor$ に進める.

例えば $m=10$、$s=3$ なら、$2\sum_i A_i q_i+3$ は奇数なので $10$ にはならない. 一方、$10$ 以下にするには $\sum_i A_i q_i\le 3$ でよい.

### 3.2. $M$ を右シフトした値との差を持つ

:::note[主張 3.1（目標値の範囲）]
$K=\sum_i A_i$、$B_k=\lfloor M/2^k\rfloor$ とする.
各 $x_i$ の下位 $k$ 桁を決めたとき、上位桁に課す目標値は、解が存在するなら $B_k-d$ と表せる. 整数 $d$ の範囲は次の通りである.

- 等式では $0\le d<K$.
- 不等式では $0\le d\le K$.
:::

<details><summary>証明</summary>

$x_i=2^k q_i+r_i$、$M=2^k B_k+R$（$0\le r_i,R<2^k$）とおく.
下位 $k$ 桁の寄与 $S=\sum_i A_i r_i$ は $0\le S\le K(2^k-1)$ を満たす.

等式では $S\equiv R\pmod{2^k}$ が必要なので、$R$ は $S$ を $2^k$ で割った余りである. よって

$$
\sum_i A_i q_i=B_k-\left\lfloor\frac{S}{2^k}\right\rfloor.
$$

$S<2^k K$ より $d=\lfloor S/2^k\rfloor$ は $0\le d<K$ を満たす.

不等式では

$$
\sum_i A_i q_i\le \left\lfloor\frac{M-S}{2^k}\right\rfloor
=B_k-\left\lceil\frac{S-R}{2^k}\right\rceil.
$$

$-2^k<S-R<2^k K$ より $d=\lceil(S-R)/2^k\rceil$ は $0\le d\le K$ を満たす.

</details>

例えば $x_1\le 8$ で最下位 bit を $1$ に決めると、$2q_1+1\le 8$ より $q_1\le 3$ となる. $B_1=4$ なので、差は $d=4-3=1=K$ に達する.

$B_k$ は下位 $k$ 桁の決め方によらず共通なので、**差 $d$ だけを DP の添字にする**.
$dp[d]$ に目標値が $B_k-d$ となる下位 $k$ 桁の決め方の数を持つ. 初期状態は $B_0=M$、$dp[0]=1$ である.

$B_k=2B_{k+1}+b$ とおくと、$b$ は $M$ の第 $k$ bit である. 第 $k$ bit の寄与を $s$ とすると、

$$
\left\lfloor\frac{B_k-d-s}{2}\right\rfloor
=B_{k+1}-\left\lceil\frac{d+s-b}{2}\right\rceil.
$$

したがって $u=d+s$ だけで次の状態 $d'$ が決まる.

| 条件 | 遷移できる条件 | $d'$ |
| --- | --- | --- |
| 等式 | $u\equiv b\pmod 2$ | $(u-b)/2$ |
| 不等式 | 偶奇を問わない | $\lceil(u-b)/2\rceil$ |

等式では $u=2d'+b$ なので、$d$ は下位桁からの繰り上がりに等しい. 不等式では $u-b$ が奇数なら、上限を超えないように差を切り上げる.

**終了条件**は $B_k=0$ である. 目標値 $-d$ が非負になるのは $d=0$ の場合だけで、上位桁は全て $0$ に限られる. 答えは $dp[0]$ となる. 途中で $d>B_k$ となった状態は目標値が負のままなので、最後まで配列に残してもよい.

### 3.3. 同じ寄与をまとめる

$2^N$ 通りの bit 列を個別に調べる必要はない. 寄与が $s$ になる bit 列の個数を $g[s]$ とおくと、桁ごとに

$$
H[u]=\sum_{d+s=u}dp[d]g[s]
$$

を求め、遷移できる $u$ について $H[u]$ を次の $dp[d']$ に足せばよい.

- **寄与を前計算する方法**では、部分和 DP で $g$ を一度求め、各桁で $dp$ と $g$ を[畳み込む](../../fps/convolution/).
- **変数を 1 つずつ処理する方法**では、$H$ を $dp$ で初期化し、各 $i$ について $u$ の降順に $H[u+A_i]$ に $H[u]$ を足す. 加算前の値が $r_i=0$、加算分が $r_i=1$ に対応する.

複数の式を同時に満たす場合は、式ごとに差 $d$ を持つ. 各変数の bit は全ての式で共通なので、$r_i=1$ を選ぶときは全ての式の係数を同時に加える.

## 4. 参考資料

- [AtCoder ABC436 G - Linear Inequation](https://atcoder.jp/contests/abc436/tasks/abc436_g)（不等式の設定）
- [AtCoder NDPC J - Number and Total](https://atcoder.jp/contests/ndpc/tasks/ndpc2026_j)（複数の等式の設定）
