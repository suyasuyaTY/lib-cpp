---
title: Schwartz–Zippel の補題とハッシュの衝突確率
status: unverified
category: randomized
tags: [多項式]
sidebar:
  order: 1
---
## 1. 概要

:::note[問題]
比較する対象 $S,T$ が乱数を選ぶ前に与えられる. 多項式に乱数を代入して得たハッシュ値で $S=T$ を判定するとき、誤判定する確率の上界を求めよ.
:::

例えば、列 $(1,2)$ と $(2,1)$ を多項式 $X+2$ と $2X+1$ で表す. $X=1$ を代入するとどちらも $3$ になる. 一方、差 $1-X$ が $0$ になるのは $X=1$ のときだけである.

ハッシュ値が一致しても、元の列が一致するとは限らない. **異なる対象から作った多項式の差が、乱数を代入したときにどれだけの確率で $0$ になるか**を考える.

## 2. 前提知識

- 素数 $p$ を法とする有限体 $\mathbb F_p$ 上の四則演算
- 多項式の全次数（各単項式の指数の和の最大値）
- [Schwartz–Zippel の補題を扱う AtCoder Algorithm Lectures](https://info.atcoder.jp/entry/algorithm_lectures/polynomial_over_Fp)

## 3. Schwartz–Zippel の補題

:::note[定理]
$F\in\mathbb F_p[X_1,\ldots,X_n]$ を零多項式でない全次数 $d$ の多項式とする. 空でない集合 $D\subseteq\mathbb F_p$ から $r_1,\ldots,r_n$ を独立に一様ランダムに選ぶと、

$$
\Pr[F(r_1,\ldots,r_n)=0]\le \frac{d}{|D|}.
$$
:::

<details><summary>証明</summary>

変数の個数 $n$ に関する帰納法で示す. $n=1$ なら、次数 $d$ の零多項式でない一変数多項式の根は高々 $d$ 個なので成り立つ.

$n\ge 2$ とし、$X_n$ について整理する.

$$
F=\sum_{i=0}^k G_i(X_1,\ldots,X_{n-1})X_n^i,\qquad G_k\ne 0.
$$

$G_k$ の全次数は高々 $d-k$ である. $\boldsymbol r=(r_1,\ldots,r_{n-1})$ とおく.

- $G_k(\boldsymbol r)=0$ となる確率は、帰納法の仮定より高々 $(d-k)/|D|$ である.
- $G_k(\boldsymbol r)\ne 0$ を満たす任意の $\boldsymbol r$ を固定すると、$F(\boldsymbol r,X_n)$ は次数 $k$ の一変数多項式である. 独立に選んだ $r_n$ が根になる確率は高々 $k/|D|$ である.

従って $F$ の値が $0$ になる確率は高々 $(d-k)/|D|+k/|D|=d/|D|$ である.

</details>

## 4. ハッシュによる一致判定

対象 $S$ を多項式 $P_S$ で表し、全ての対象で同じ乱数列 $\boldsymbol r$ を使って $H(S)=P_S(\boldsymbol r)$ とする.

- $S=T$ なら $P_S=P_T$ なので必ず $H(S)=H(T)$ となる.
- $S\ne T$ なら **$P_S-P_T$ が零多項式でないこと**を示す. 差の全次数が高々 $d$ なら、補題より衝突確率は高々 $d/|D|$ である.

乱数によらず決まる $Q$ 組を比較する場合、少なくとも一度衝突する確率は和事象の上界より高々 $Qd/|D|$ である. 比較ごとの独立性は必要ない. $Qd$ に比べて $|D|$ が十分大きければ、一連の判定は高確率で正しい.

### 4.1. 列の順序を区別する

[ローリングハッシュ](../../string/rolling-hash/)では、列 $s$ の各要素を $\mathbb F_p$ の相異なる非零値に符号化する関数 $e$ を使い、長さ $n$ の列を

$$
P_s(X)=\sum_{i=0}^{n-1}e(s_i)X^{n-1-i}
$$

で表す. 同じ長さの列なら、値が異なる位置で係数が異なる. 長さが異なる列なら、先頭の係数が非零なので次数で区別できる. 空列は零多項式で表す.

### 4.2. 多重集合の出現回数を区別する

[Zobrist hashing](../../hashing/zobrist-hashing/) の加算型では、値 $v$ ごとに独立な乱数を割り当てる. 多重集合 $S$ における $v$ の出現回数を $c_S(v)$ とすると、素数 $p$ を法とするハッシュ値は次の多項式の評価値である.

$$
P_S=\sum_v c_S(v)X_v.
$$

各出現回数が $p$ 未満なら、異なる多重集合では少なくとも $1$ つの係数が異なる. 差は全次数 $1$ の零多項式でない多項式なので、$D=\mathbb F_p$ なら衝突確率は高々 $1/p$ である.

:::caution
XOR では同じ値を $2$ 回加えると打ち消し合う. 例えば $\{a,a\}$ と $\{b,b\}$ は $a\ne b$ でも必ずハッシュ値が $0$ になる. また、整数のオーバーフローを利用した $2^{64}$ を法とする加算には、有限体上の補題を直接適用できない.
:::

## 5. 参考資料

- [素数を法とする多項式 — AtCoder Algorithm Lectures](https://info.atcoder.jp/entry/algorithm_lectures/polynomial_over_Fp)（Schwartz–Zippel の補題と証明）
