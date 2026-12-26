---
title: "線形代数の基礎"
category: matrix
tags: [行列]
sidebar:
  order: 1
---
## 1. 概要

競技プログラミングで線形代数を使うときに必要な用語と定理をまとめる.

- ベクトル空間・部分空間・一次独立・基底・次元
- 線形写像（行列）の核 $\mathrm{Ker}$・像 $\mathrm{Im}$・rank
- 次元定理 $\dim \mathrm{Ker}\, A + \mathrm{rank}\, A = n$
- 連立一次方程式 $Ax = b$ の解の集合は「特殊解 $+ \mathrm{Ker}\, A$」で、解の個数は $0$ か $|\mathbb{F}|^{n - \mathrm{rank}\, A}$

rank や基底を実際に求める方法は [掃き出し法](../../linear-algebra/gaussian-elimination/) で扱う.

## 2. 前提知識

- 体 $\mathbb{F}$: 四則演算（$0$ で割る以外）ができる集合. 競プロでは素数 $p$ について $\mathbb{F}_p = \mathbb{Z}/p\mathbb{Z}$（modint）と、XOR を足し算とする $\mathbb{F}_2$ がよく使われる.
- 行列の積.

以下、$\mathbb{F}$ は体、$\mathbb{F}^n$ は成分が $\mathbb{F}$ の元である長さ $n$ の列ベクトル全体とする.

## 3. ベクトル空間と基底

### 3.1. 部分空間

$\mathbb{F}^n$ の部分集合 $V$ が、$0 \in V$ を満たし、和とスカラー倍で閉じている（$u, v \in V,\ c \in \mathbb{F} \Rightarrow u + v \in V,\ cu \in V$）とき、$V$ を**部分空間**という.

ベクトル $v_1, \dots, v_m$ の線形結合 $c_1 v_1 + \dots + c_m v_m$ 全体を

$$
\mathrm{span}\lbrace v_1, \dots, v_m \rbrace = \lbrace c_1 v_1 + \dots + c_m v_m : c_i \in \mathbb{F} \rbrace
$$

と書き、$v_1, \dots, v_m$ が**張る**部分空間という.
$\mathrm{span}\lbrace v_1, \dots, v_m \rbrace$ は $v_1, \dots, v_m$ を含む最小の部分空間である.

$\mathbb{F}_2$ では、整数 $a_1, \dots, a_m$ を bit 列（$\mathbb{F}_2^D$ のベクトル）とみなすと、$\mathrm{span}\lbrace a_1, \dots, a_m \rbrace$ は「$a_1, \dots, a_m$ からいくつか選んだときの XOR として作れる値」全体である.

### 3.2. 一次独立・基底・次元

$c_1 v_1 + \dots + c_m v_m = 0$ となる $(c_1, \dots, c_m)$ が $c_1 = \dots = c_m = 0$ に限るとき、$v_1, \dots, v_m$ は**一次独立**（線形独立）であるという.
一次独立でないことを**一次従属**という. $v_1, \dots, v_m$ が一次従属であることは、ある $v_i$ が他のベクトルの線形結合で書けることと同値である.

部分空間 $V$ の一次独立なベクトル $v_1, \dots, v_d$ で $V = \mathrm{span}\lbrace v_1, \dots, v_d \rbrace$ を満たすものを $V$ の**基底**という.
$V$ の基底のベクトルの本数 $d$ は基底の取り方によらず一定であり、$d$ を $V$ の**次元** $\dim V$ という.

:::note[定理 3.1]
$v_1, \dots, v_d$ が $V$ の基底のとき、各 $v \in V$ は $v = c_1 v_1 + \dots + c_d v_d$ と**一意に**表せる.
特に $\mathbb{F}$ が有限体なら $|V| = |\mathbb{F}|^{\dim V}$ である.
:::

<details>
<summary>証明</summary>

$v = \sum_i c_i v_i = \sum_i c'_i v_i$ と 2 通りに表せたとすると $\sum_i (c_i - c'_i) v_i = 0$ であり、一次独立性から $c_i = c'_i$ がすべての $i$ で成り立つ.
よって $V$ の元と $(c_1, \dots, c_d) \in \mathbb{F}^d$ は一対一に対応し、$|V| = |\mathbb{F}|^d$ となる. $\square$

</details>

例えば整数 $a_1, \dots, a_m$ の XOR で作れる値の種類数は、$\mathrm{span}\lbrace a_1, \dots, a_m \rbrace$ の次元を $r$ として $2^r$ である.

次の性質もよく使う. $V$ の次元を $d$ とする.

- $V$ の中の一次独立なベクトルは高々 $d$ 本である. $d$ 本の一次独立なベクトルは $V$ の基底になる.
- 部分空間 $W \subseteq V$ について $\dim W \leq \dim V$ であり、等号が成り立つのは $W = V$ のときに限る.
- 一次独立なベクトルの集まりに、一次独立性を保ったままベクトルを付け加えていくと、いずれ $V$ の基底になる（基底の延長）.

## 4. 線形写像の核と像

### 4.1. 行列と線形写像

$m \times n$ 行列 $A$ は、写像 $\mathbb{F}^n \to \mathbb{F}^m,\ x \mapsto Ax$ を定める. 写像 $x \mapsto Ax$ は

$$
A(x + y) = Ax + Ay, \qquad A(cx) = c(Ax)
$$

を満たす. 一般に、写像 $f$ が $f(x + y) = f(x) + f(y)$ と $f(cx) = c f(x)$ を満たすとき、$f$ を**線形写像**という. $\mathbb{F}^n$ から $\mathbb{F}^m$ への線形写像は、すべて $m \times n$ 行列で表せる.

$A$ の第 $i$ 列を $a_i$ とすると、$x = (x_1, \dots, x_n)^\top$ に対して

$$
Ax = x_1 a_1 + \dots + x_n a_n
$$

である. つまり $Ax$ は $A$ の列ベクトルの線形結合であり、$x$ はその係数の列である.

### 4.2. 核と像

$$
\begin{aligned}
\mathrm{Ker}\, A &= \lbrace x \in \mathbb{F}^n : Ax = 0 \rbrace, \\
\mathrm{Im}\, A &= \lbrace Ax : x \in \mathbb{F}^n \rbrace
\end{aligned}
$$

をそれぞれ $A$ の**核**（kernel、零空間）、**像**（image）という.

- $\mathrm{Ker}\, A$ は $\mathbb{F}^n$ の部分空間で、斉次方程式 $Ax = 0$ の解全体である.
- $\mathrm{Im}\, A$ は $\mathbb{F}^m$ の部分空間で、4.1 節の式から $\mathrm{Im}\, A = \mathrm{span}\lbrace a_1, \dots, a_n \rbrace$（列空間）である.
- $\dim \mathrm{Im}\, A$ を $A$ の **rank**（階数）といい、$\mathrm{rank}\, A$ と書く. $\dim \mathrm{Ker}\, A$ を **nullity**（退化次数）という.

:::note[定理 4.1]
$Ax = Ay \iff x - y \in \mathrm{Ker}\, A$. 特に、写像 $x \mapsto Ax$ が単射であることと $\mathrm{Ker}\, A = \lbrace 0 \rbrace$ は同値である.
:::

<details>
<summary>証明</summary>

線形性から $Ax - Ay = A(x - y)$ なので、$Ax = Ay \iff A(x-y) = 0 \iff x - y \in \mathrm{Ker}\, A$.
単射は「$Ax = Ay \Rightarrow x = y$」なので、$\mathrm{Ker}\, A = \lbrace 0 \rbrace$ と同値である. $\square$

</details>

$\mathrm{Ker}\, A = \lbrace 0 \rbrace$ は、列ベクトル $a_1, \dots, a_n$ が一次独立であることとも同値である（$Ax = \sum_i x_i a_i$ だから）.

## 5. 次元定理

:::note[定理 5.1（次元定理）]
$m \times n$ 行列 $A$ について

$$
\dim \mathrm{Ker}\, A + \mathrm{rank}\, A = n.
$$
:::

<details>
<summary>証明</summary>

$\dim \mathrm{Ker}\, A = k$ とし、$\mathrm{Ker}\, A$ の基底 $u_1, \dots, u_k$ を $\mathbb{F}^n$ の基底 $u_1, \dots, u_k, w_1, \dots, w_{n-k}$ に延長する.
$Aw_1, \dots, Aw_{n-k}$ が $\mathrm{Im}\, A$ の基底であることを示せば $\mathrm{rank}\, A = n - k$ となる.

- 張ること: $x \in \mathbb{F}^n$ を $x = \sum_i c_i u_i + \sum_i d_i w_i$ と書くと、$Au_i = 0$ より $Ax = \sum_i d_i A w_i$.
- 一次独立性: $\sum_i d_i A w_i = 0$ なら $\sum_i d_i w_i \in \mathrm{Ker}\, A$ なので、$\sum_i d_i w_i = \sum_i c_i u_i$ と書ける. $u_1, \dots, u_k, w_1, \dots, w_{n-k}$ は一次独立なので $d_i = 0$ がすべての $i$ で成り立つ. $\square$

</details>

$x \in \mathbb{F}^n$ の $n$ 個の自由度は、$Ax$ に現れる $\mathrm{rank}\, A$ 個と、$Ax$ に影響しない $\dim \mathrm{Ker}\, A$ 個に分かれる、と読める.

## 6. 連立一次方程式の解の構造

:::note[問題]
$m \times n$ 行列 $A$ と $b \in \mathbb{F}^m$ が与えられる. 連立一次方程式 $Ax = b$ が解を持つかを判定し、解全体の集合と、$\mathbb{F}$ が有限体のときの解の個数を求めよ.
:::

:::note[定理 6.1]

1. $Ax = b$ が解を持つ $\iff b \in \mathrm{Im}\, A \iff \mathrm{rank}\, A = \mathrm{rank}\, [A \mid b]$.
2. $x_0$ を $Ax = b$ の解の 1 つとすると、解全体の集合は

   $$
   x_0 + \mathrm{Ker}\, A = \lbrace x_0 + u : u \in \mathrm{Ker}\, A \rbrace
   $$

   である.
3. $\mathbb{F}$ が有限体なら、$Ax = b$ の解の個数は $0$ または $|\mathbb{F}|^{n - \mathrm{rank}\, A}$ である.
:::

<details>
<summary>証明</summary>

1. 1 つ目の同値は $\mathrm{Im}\, A$ の定義そのものである. $[A \mid b]$ の列空間は $\mathrm{Im}\, A + \mathrm{span}\lbrace b \rbrace$ であり、$b \in \mathrm{Im}\, A$ のときに限り $\mathrm{Im}\, A$ と一致する. $b \notin \mathrm{Im}\, A$ のときは次元が 1 増える.
2. 定理 4.1 から、$Ax = b = Ax_0 \iff x - x_0 \in \mathrm{Ker}\, A$.
3. 2 から解全体は $\mathrm{Ker}\, A$ と一対一に対応するので、定理 3.1 と次元定理より個数は $|\mathbb{F}|^{\dim \mathrm{Ker}\, A} = |\mathbb{F}|^{n - \mathrm{rank}\, A}$. $\square$

</details>

解の個数は $b$ によらず（解があれば）一定である.
例えば整数 $a_1, \dots, a_N$ から部分集合を選んで XOR を $x$ にする方法の数は、選び方を $c \in \mathbb{F}_2^N$、$a_i$ を並べた行列を $A$ とおいて $Ac = x$ の解の個数を数えればよい. $\mathrm{rank}\, A = r$ とすると、$x$ が $a_1, \dots, a_N$ の XOR で作れるなら $2^{N - r}$ 通り、作れないなら $0$ 通りである.

掃き出し法で $A$ を簡約階段形にすると、ピボットのない列に対応する変数（自由変数）を任意に決めれば、ピボットのある列の変数が一意に定まる.
自由変数の個数が $n - \mathrm{rank}\, A = \dim \mathrm{Ker}\, A$ である.

## 7. rank の性質

### 7.1. 行 rank と列 rank

$A$ の行ベクトルが張る空間（**行空間**）の次元は、列空間の次元 $\mathrm{rank}\, A$ と等しい. つまり $\mathrm{rank}\, A = \mathrm{rank}\, A^\top$ である.

<details>
<summary>証明</summary>

行基本変形は行空間を変えない. また、行基本変形は可逆行列 $P$ を左から掛ける操作なので $\mathrm{Ker}\, (PA) = \mathrm{Ker}\, A$ であり、次元定理から列空間の次元も変えない.
$A$ を階段形まで変形すると、行空間の次元も列空間の次元も、ピボットの個数に等しい. $\square$

</details>

行 rank と列 rank が等しいことから、$\mathrm{rank}\, A \leq \min(m, n)$ である. また、行ベクトル・列ベクトルのどちらに注目して掃き出しても rank は同じ値になる.

### 7.2. 積と rank

行列 $A$（$m \times n$）と $B$（$n \times l$）について

$$
\mathrm{rank}\, (AB) \leq \min(\mathrm{rank}\, A, \mathrm{rank}\, B)
$$

が成り立つ. $\mathrm{Im}\, (AB) \subseteq \mathrm{Im}\, A$ であり、$\mathrm{Im}\, (AB)$ は $\mathrm{Im}\, B$ の $A$ による像なので次元は $\mathrm{rank}\, B$ 以下だからである.
$P, Q$ が可逆なら $\mathrm{rank}\, (PAQ) = \mathrm{rank}\, A$ である.

### 7.3. 正方行列

$n \times n$ 行列 $A$ について、次はすべて同値である.

- $A$ は可逆（逆行列を持つ）.
- $\det A \neq 0$.
- $\mathrm{rank}\, A = n$.
- $\mathrm{Ker}\, A = \lbrace 0 \rbrace$（列ベクトルが一次独立）.
- 任意の $b$ について $Ax = b$ がただ 1 つの解を持つ.

$\mathrm{rank}\, A = n$ と $\mathrm{Ker}\, A = \lbrace 0 \rbrace$ の同値は次元定理から従う. 正方行列では、単射であることと全射であることが同値になる.

## 8. 参考資料

- [階数・退化次数の定理 - Wikipedia](https://ja.wikipedia.org/wiki/%E9%9A%8E%E6%95%B0%E3%83%BB%E9%80%80%E5%8C%96%E6%AC%A1%E6%95%B0%E3%81%AE%E5%AE%9A%E7%90%86)（次元定理の主張と証明）
- [零空間 - Wikipedia](https://ja.wikipedia.org/wiki/%E9%9B%B6%E7%A9%BA%E9%96%93)（核の定義と単射との関係）
