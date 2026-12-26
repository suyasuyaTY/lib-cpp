---
title: "Monge 行列"
status: unverified
category: monge
tags: [劣モジュラ性, 行列探索]
sidebar:
  order: 1
---
## 1. 概要

$N\times M$ 行列 $A$ から任意の $2$ 行 $i<i'$ と $2$ 列 $j<j'$ を選ぶ.
**左上と右下の和が、右上と左下の和以下**になるとき、$A$ を **Monge 行列**という.

$$
\begin{pmatrix}
a & b \\
c & d
\end{pmatrix}
=
\begin{pmatrix}
A_{i,j} & A_{i,j'} \\
A_{i',j} & A_{i',j'}
\end{pmatrix},
\qquad a+d\le b+c
$$

不等式を $b-a\ge d-c$ と書き直すと、**下の行ほど、列 $j$ から列 $j'$ に移るときの増分が小さくなるか等しい**と分かる.

例えば $A_{i,j}=(i-j)^2$ では、隣の列への増分は $A_{i,j+1}-A_{i,j}=2(j-i)+1$ である.
行番号 $i$ が $1$ 増えるたびに増分は $2$ 減るので、$A$ は Monge 行列である.

不等号を逆にした $a+d\ge b+c$ が常に成り立つ行列を **anti-Monge 行列**という.

競技プログラミングでは、コストを行列に並べて Monge 性を調べると、次の用途に使える.

- **DP の高速化**（3, 5 章）. 行を遷移先、列を遷移元とみなすと、各行で最適な遷移元を探す範囲を絞れる.
- **最小カットへの帰着**（4 章）. $2$ 変数の値の組に対するコストを、非負容量の辺を使って表せる.

## 2. 前提知識

- [順序論の積順序](../../math/order-theory/#積順序)（最大下界・最小上界）
- [多次元累積和](../../data-structure/multidimensional-prefix-sum/)（長方形の和と差分）

## 3. 隣接する成分の差分

<span id="property-1"></span>

:::note[性質 1]
隣接する $2$ 行・$2$ 列だけを調べればよい. $A$ が Monge 行列であるための必要十分条件は、すべての $1\le i<N,\ 1\le j<M$ で

$$
w_{i,j}=A_{i-1,j}+A_{i,j-1}-A_{i-1,j-1}-A_{i,j}\ge 0
$$

が成り立つことである.
:::

<details><summary>証明</summary>

$w_{i,j}$ は列 $j-1$ から列 $j$ への増分が、行 $i-1$ から行 $i$ に移るときに減る量である.
Monge 行列なら $w_{i,j}\ge 0$ である.

逆に、すべての $w_{i,j}$ が非負なら、隣の列への増分は行番号について広義単調減少する.
任意の $j<j'$ について、列 $j$ から列 $j'$ への増分も

$$
\begin{aligned}
A_{i,j'}-A_{i,j}
&=\sum_{k=j}^{j'-1}(A_{i,k+1}-A_{i,k})\\
&\ge\sum_{k=j}^{j'-1}(A_{i+1,k+1}-A_{i+1,k})\\
&= A_{i+1,j'}-A_{i+1,j}
\end{aligned}
$$

を満たす. 行 $i$ から行 $i'$ まで不等式を繰り返すと、$A_{i,j'}-A_{i,j}\ge A_{i',j'}-A_{i',j}$ を得る.

</details>

<span id="property-2"></span>

:::note[性質 2]
各行・各列に定数を加えても Monge 性は保たれる.
:::

<details><summary>証明</summary>

$A_{i,j}$ に $u_i+v_j$ を加えると、Monge の不等式の両辺に $u_i+u_{i'}+v_j+v_{j'}$ が加わる.

</details>

例えば、前の層の値 $dp_j$ と遷移コスト $C_{i,j}$ から次の層を計算する DP を考える.

$$
dp'_i=\min_j\{dp_j+C_{i,j}\}
$$

$dp_j$ は列 $j$ に加える定数なので、$C$ が Monge 行列なら $A_{i,j}=dp_j+C_{i,j}$ も Monge 行列である.
$dp_j$ の値によらず、各層で 5 章の行最小値の探索が使える.

## 4. 劣モジュラ性

行番号と列番号の組に [積順序](../../math/order-theory/#積順序) を入れる.
任意の $2$ 点 $x,y$ と最大下界 $x\wedge y$、最小上界 $x\vee y$ について

$$
f(x\wedge y)+f(x\vee y)\le f(x)+f(y)
$$

が成り立つとき、関数 $f$ は **劣モジュラ** であるという.
例えば $x=(0,1),\ y=(1,0)$ なら $f(0,0)+f(1,1)\le f(0,1)+f(1,0)$ となる.

<span id="property-3"></span>

:::note[性質 3]
$A$ が Monge 行列であることと、$f(i,j)=A_{i,j}$ が積順序上で劣モジュラであることは同値である.
:::

<details><summary>証明</summary>

$x,y$ が比較可能なら等号が成り立つ. 

比較不能なら $x=(i,j'),\ y=(i',j)$（$i<i',\ j<j'$）としていいので、$x\wedge y=(i,j),\ x\vee y=(i',j')$ を代入すると Monge の不等式になる.

</details>

[燃やす埋める問題](../../optimization/project-selection/)では、$2$ 変数の値を行と列に対応させてコスト行列 $A$ を作る.
$A$ が Monge 行列なら、性質 1 より $w_{i,j}\ge 0$ なので、$w_{i,j}$ を辺の容量に使える.
各コストを定数とカット容量の和で表せば、最小カットで総コストを最小化できる.

## 5. 行最小値の位置

一般の行列 $A$ について、行 $i$ で最小値をとる**最も左の列番号**を $p_i$ とする.

- **Monotone** とは、$p_0\le p_1\le\dots\le p_{N-1}$ が成り立つことをいう.
- **Totally Monotone** とは、行と列を順序を保って抜き出した任意の非空の部分行列が Monotone であることをいう.

例えば $\begin{pmatrix}0&2&1\\0&1&2\end{pmatrix}$ は両行とも列 $0$ が最小なので Monotone である.
ただし列 $0$ を除くと最小値の位置が列 $2$ から列 $1$ に戻るため、Totally Monotone ではない.

<span id="property-4"></span>

:::note[性質 4]
一般の行列 $A$ が Totally Monotone であるための必要十分条件は、任意の $i<i',\ j<j'$ について

$$
A_{i,j}>A_{i,j'}\implies A_{i',j}>A_{i',j'}
$$

が成り立つことである. つまり、列 $j'$ の方が列 $j$ より安くなれば、以降の行でも列 $j'$ の方が安い.

**Monge 行列では列間の差が広義単調減少する**ため、必ず Totally Monotone になる.

$$
\text{Monge}\implies\text{Totally Monotone}\implies\text{Monotone}
$$
:::

<details><summary>証明</summary>

**必要性：Totally Monotone なら、性質 4 の条件が成り立つ**

$A$ が Totally Monotone であると仮定する. 行 $i<i'$ と列 $j<j'$ を選び、$2\times 2$ の部分行列を考える.

$$
\begin{pmatrix}
A_{i,j} & A_{i,j'}\\
A_{i',j} & A_{i',j'}
\end{pmatrix}
$$

$A_{i,j}>A_{i,j'}$ なら、行 $i$ で最小値をとる列は $j'$ である.
部分行列は Monotone なので、行 $i'$ でも最小値をとる最左列は $j'$ でなければならない.
行 $i'$ の値が等しければ左の列 $j$ を選ぶので、$A_{i',j}>A_{i',j'}$ が成り立つ.

**十分性：性質 4 の条件が成り立つなら、Totally Monotone である**

任意の非空の部分行列を選び、行 $i$ で最小値をとる最左列を $j'$ とする.
行 $i'>i$ で、最小値をとる列が $j'$ より左にないことを示す.

部分行列に含まれるどの列 $j<j'$ についても、$j'$ が最左列なので $A_{i,j}>A_{i,j'}$ である.
仮定より $A_{i',j}>A_{i',j'}$ だから、行 $i'$ でも列 $j$ は最小値をとれない.
よって任意の部分行列が Monotone であり、$A$ は Totally Monotone である.

**Monge 行列が Totally Monotone になる理由**

$A$ が Monge 行列なら、$i<i',\ j<j'$ について $A_{i,j}>A_{i,j'}$ のとき

$$
A_{i',j'}-A_{i',j}\le A_{i,j'}-A_{i,j}<0
$$

となる. よって $A_{i',j}>A_{i',j'}$ が成り立ち、十分性より $A$ は Totally Monotone である.
$A$ 自身も部分行列の一つなので、$A$ は Monotone でもある.

</details>

行 $i$ の最小列 $p_i$ が分かれば、行 $i$ より上では列 $p_i$ 以下、下では列 $p_i$ 以上だけを探せばよい.
各成分を $O(1)$ 時間で計算できるとき、全行の最小値を求める計算量は次のようになる.

| 条件 | アルゴリズム | 時間計算量 |
| --- | --- | --- |
| Monotone | [Monotone Minima](../../optimization/monotone-minima/) | $O(N+M\log(N+1))$ |
| Totally Monotone | [SMAWK](../../optimization/smawk/) | $O(N+M)$ |

例えば 3 章の DP で $C_{i,j}=(i-j)^2$ なら、SMAWK で $dp_j+(i-j)^2$ を必要なときだけ評価すれば、$1$ 層を $O(N+M)$ 時間で計算できる.
Monge 性が示せない場合でも、性質 4 の大小関係を直接示せば SMAWK を使える.

anti-Monge 行列の行ごとの最大値は、$-A$ の行ごとの最小値の符号を反転すればよい.

## 6. 参考資料

- [L. L. Larmore, Monge 行列と SMAWK の講義資料](https://web.cs.unlv.edu/larmore/Courses/CSC477/monge.pdf)
- [燃やす埋める問題（いかたこのたこつぼ）](https://ikatakos.com/pot/programming_algorithm/graph_theory/maximum_flow/burn_bury_problem)
