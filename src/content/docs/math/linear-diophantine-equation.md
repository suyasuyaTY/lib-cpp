---
title: 一次不定方程式
status: unverified
category: number-theory
tags: [拡張 Euclid]
sidebar:
  order: 4
---
## 1. 概要

:::note[問題]
正整数 $a_1,\ldots,a_n$ と整数 $c$ が与えられる. $a_1x_1+\cdots+a_nx_n=c$ を満たす整数の組 $(x_1,\ldots,x_n)$ を全て求めよ. また、全ての $x_i$ を非負にできるか判定せよ.
:::

未知数に整数を要求する一次方程式を **一次不定方程式** という. 例えば $6x+10y=2$ には $(x,y)=(2,-1)$ という整数解がある. 一方、$6$ 円と $10$ 円の硬貨で $2$ 円を払うことはできない. 硬貨の枚数には負の値を使えないためである.

- 整数解の存在は $\gcd(a_1,\ldots,a_n)$ が $c$ を割り切るかで決まる. 解があれば、$n-1$ 個の整数パラメータで全ての解を表せる.
- 二変数なら、非負整数解の存在は、一般解のパラメータが取り得る範囲から判定できる.
- 硬貨が何種類あっても、十分大きな金額については最大公約数による判定だけでよい.

## 2. 前提知識

- 整数の割り算、最大公約数、合同式
- [負数を含む除算の切り上げ・切り捨て](../../math/floor-ceil-division/)

## 3. 二変数一次不定方程式

正整数 $a,b$ と整数 $c$ に対して、方程式 $ax+by=c$ を考える.

### 3.1. ベズーの等式と整数解の存在条件

<span id="theorem-3-1"></span>

:::note[定理 3.1]
$g=\gcd(a,b)$ とする. $ax+by=c$ が整数解を持つ必要十分条件は $g\mid c$ である.

特に $c=g$ とおくと、$au+bv=g$ を満たす整数 $u,v$ が存在する（**ベズーの等式**）. $g\mid c$ なら $(x_0,y_0)=(u(c/g),v(c/g))$ が整数解の $1$ つである.
:::

<details><summary>証明</summary>

$g$ は $a,b$ をともに割り切るので、$ax+by=c$ なら $g\mid c$ である.

逆に $g\mid c$ とする. まず互除法を使って $au+bv=g$ を満たす整数 $u,v$ を構成する.

$(a_0,b_0)=(a,b)$ とし、$(a_i,b_i)$ に互除法を $1$ 回適用して得られる組を $(a_{i+1},b_{i+1})$ とする. すなわち、$b_i>0$ の間、$a_i$ を $b_i$ で割った商を $q_i$ として

$$
(a_{i+1},b_{i+1})=(b_i,\ a_i-q_i b_i)
$$

と定める. $0\le b_{i+1}<b_i$ なので、ある $k$ で $b_k=0$ となる. 各段階で最大公約数は変わらないため、$(a_k,b_k)=(g,0)$ である.

次に、$a_i u_i+b_i v_i=g$ を満たす整数の組 $(u_i,v_i)$ を $i=k,k-1,\ldots,0$ の順に求める. $i=k$ では $g\cdot 1+0\cdot 0=g$ より $(u_k,v_k)=(1,0)$ とおける.

$(u_{i+1},v_{i+1})$ が求まっているとき、

$$
\begin{aligned}
g &= a_{i+1}u_{i+1}+b_{i+1}v_{i+1}\\
  &= b_i u_{i+1}+(a_i-q_i b_i)v_{i+1}\\
  &= a_i v_{i+1}+b_i(u_{i+1}-q_i v_{i+1})
\end{aligned}
$$

より、$(u_i,v_i)=(v_{i+1},\ u_{i+1}-q_i v_{i+1})$ とおける. $i=0$ まで戻ると、$(u,v)=(u_0,v_0)$ が $au+bv=g$ を満たす.

$au+bv=g$ を整数 $c/g$ 倍すると $ax+by=c$ の特殊解 $(x_0,y_0)=(uc/g,vc/g)$ を得る.

</details>

通常の互除法と同じく計算量は $O(\log(1+\min(a,b)))$ である.

<span id="extended-gcd"></span>

入力を $a_0,b_0$ とする. 互除法の途中で変数 `a`, `b` が表す値を $a_i,b_i$ とし、

$$
a_i=a_0u+b_0v,\qquad b_i=a_0s+b_0t
$$

を満たす係数を保つ. 初期値は $(u,v)=(1,0)$、$(s,t)=(0,1)$ である.

商を $q=\lfloor a_i/b_i\rfloor$ とすると、$a_{i+1}=b_i$ の係数は $(s,t)$ であり、

$$
b_{i+1}=a_i-qb_i=a_0(u-qs)+b_0(v-qt)
$$

より $b_{i+1}$ の係数は $(u-qs,v-qt)$ である. 互除法の終了時には $a_k=g$ なので、$(u,v)$ が求める係数になる. 商を保存する必要がなく、追加の空間計算量は $O(1)$ である.

```cpp title="extended_gcd.cpp"
tuple<ll, ll, ll> extended_gcd(ll a, ll b) {
  ll u = 1, v = 0, s = 0, t = 1;
  while (b != 0) {
    ll q = a / b;
    tie(a, b) = pair{b, a % b};
    tie(u, s) = pair{s, u - q * s};
    tie(v, t) = pair{t, v - q * t};
  }
  return {a, u, v};
}
```

### 3.2. 整数範囲の一般解

<span id="theorem-3-2"></span>

:::note[定理 3.2]
$(x_0,y_0)$ を $ax+by=c$ の整数解の $1$ つとする. $g=\gcd(a,b)$、$A=a/g$、$B=b/g$ とおくと、全ての整数解は次の形で一意に表せる.

$$
(x,y)=(x_0+Bt,\ y_0-At)\qquad(t\in\mathbb Z).
$$
:::

<details><summary>証明</summary>

$aB=bA$ より、任意の整数 $t$ について $a(x_0+Bt)+b(y_0-At)=c$ が成り立つ.

逆に任意の解 $(x,y)$ と特殊解の差を取って $g$ で割ると $A(x-x_0)=-B(y-y_0)$ となる.
$A,B$ は互いに素なので $B\mid x-x_0$. $x-x_0=Bt$ とおけば $y-y_0=-At$ を得る.

</details>

<span id="linear-diophantine"></span>

#### コード

- `linear_diophantine(a, b, c)` は $ax+by=c$ の整数解のうち $0\le x<b/g$ を満たす解を返す. 整数解がなければ `nullopt` を返す.

[3.1 節の拡張互除法](#extended-gcd) で特殊解を求め、$x$ を $B=b/g$ で割った非負の余りに置き換える. 入力は $1\le a,b\le 10^9$、$|c|\le 10^{18}$ を想定する.

正規化前の積 `u * (c / g)` は `ll` の範囲を超え得るため、乗算前に `__int128` に変換する.

```cpp title="linear_diophantine.cpp"
optional<pll> linear_diophantine(ll a, ll b, ll c) {
  auto [g, u, v] = extended_gcd(a, b);
  if (c % g != 0) return nullopt;
  ll B = b / g;
  ll x = (__int128)u * (c / g) % B;
  if (x < 0) x += B;
  return pll{x, (c - a * x) / b};
}
```

## 4. 多変数一次不定方程式

正整数 $a_1,\ldots,a_n$ と整数 $c$ に対して、方程式 $\sum_{i=1}^n a_ix_i=c$ を考える.

### 4.1. 多変数のベズーの等式と整数解の存在条件

$g_i=\gcd(a_1,\ldots,a_i)$ とする.

<span id="theorem-4-1"></span>

:::note[定理 4.1]
整数解が存在する必要十分条件は $g_n\mid c$ である. 特に $c=g_n$ とおけば、多変数のベズーの等式 $\sum_i a_ix_i=g_n$ が得られる.
:::

例えば三変数なら、$a_1x_1+a_2x_2$ が取り得る値は定理 3.1 より $g_2$ の倍数全体である. そこで

$$
g_2 y_2+a_3x_3=c,\qquad a_1x_1+a_2x_2=g_2y_2
$$

の順に解く. どの整数 $y_2$ に対しても $a_1x_1+a_2x_2=g_2y_2$ には整数解がある.

一般に $y_i$ を

$$
g_i y_i=\sum_{j=1}^i a_jx_j
$$

で定める. 各 $a_j$（$j\le i$）は $g_i$ の倍数なので $y_i$ は整数である.

<details><summary>証明</summary>

**必要性.** $g_n$ は全ての $a_j$ を割り切る. 従って $x_1,\ldots,x_n$ がどのような整数でも、和 $\sum_{j=1}^n a_jx_j$ は $g_n$ の倍数である. 和が $c$ に等しいなら $g_n\mid c$ でなければならない.

**十分性.** $g_n\mid c$ とすると、$y_n=c/g_n$ は整数である. 目標は $g_n y_n$ を $\sum_{j=1}^n a_jx_j$ の形で表すことである.

一般に、整数 $y_i$ が決まっていて、$x_1,\ldots,x_i$ を選んで

$$
\sum_{j=1}^i a_jx_j=g_i y_i
$$

を満たしたいとする. $i\ge 2$ のとき、**$x_i$ を決めた後に $x_1,\ldots,x_{i-1}$ で作るべき値は $g_{i-1}$ の倍数になる**. そこで、$x_i$ と倍数を表す整数 $y_{i-1}$ を同時に求めるために、二変数の方程式

$$
a_ix_i+g_{i-1}y_{i-1}=g_i y_i
$$

を解く. 係数の最大公約数は $\gcd(a_i,g_{i-1})=g_i$ であり、右辺 $g_i y_i$ は必ず $g_i$ の倍数である. 従って定理 3.1 より、整数解 $(x_i,y_{i-1})$ を $1$ 組選べる.

$x_i$ を固定すると、$x_1,\ldots,x_{i-1}$ が満たすべき方程式は

$$
\sum_{j=1}^{i-1}a_jx_j=g_i y_i-a_ix_i=g_{i-1}y_{i-1}
$$

となる. つまり、方程式の右辺が係数の最大公約数の倍数であるという条件を保ったまま、未知数を $1$ つ減らせた.

$i=n,n-1,\ldots,2$ の順に同じ手順で $x_n,x_{n-1},\ldots,x_2$ を決めると、最後は $a_1x_1=g_1y_1$ となる. $g_1=a_1$ なので $x_1=y_1$ と選べばよい. 以上で $\sum_{j=1}^n a_jx_j=g_n y_n=c$ を満たす整数解が得られた.

</details>

### 4.2. 整数範囲の一般解

定理 4.1 の証明では、各段階で二変数の方程式の整数解を $1$ 組ずつ選んだ. 全ての整数解を求めるには、各段階で選べる整数解をパラメータ $t_i$ で表せばよい.

$g_n\mid c$ とする. 各 $i=2,\ldots,n$ について、拡張互除法で $a_i u_i+g_{i-1}v_i=g_i$ を満たす $u_i,v_i$ を求めておく.

<span id="theorem-4-2"></span>

:::note[定理 4.2]
$y_n=c/g_n$ から始め、$i=n,n-1,\ldots,2$ の順に整数 $t_i$ を自由に選び、$x_i$ と $y_{i-1}$ を次の式で定める.

$$
\begin{aligned}
x_i &= u_i y_i + \frac{g_{i-1}}{g_i}t_i,\\
y_{i-1} &= v_i y_i - \frac{a_i}{g_i}t_i
\end{aligned}
\qquad (t_i\in\mathbb Z).
$$

最後に $x_1=y_1$ とする. $t_2,\ldots,t_n$ を独立に動かすと、全ての整数解が重複なく得られる.
:::

全ての $t_i$ を $0$ にすれば特殊解が得られる.

<details><summary>証明</summary>

**各段階での選び方.** $y_i$ が決まったとき、定理 4.1 の証明で解いた方程式は

$$
a_ix_i+g_{i-1}y_{i-1}=g_i y_i
$$

である. $a_i u_i+g_{i-1}v_i=g_i$ の両辺を $y_i$ 倍すると、特殊解 $(x_i,y_{i-1})=(u_i y_i,v_i y_i)$ が得られる.

係数の最大公約数は $\gcd(a_i,g_{i-1})=g_i$ なので、定理 3.2 より、全ての整数解は

$$
(x_i,y_{i-1})
=(u_i y_i,v_i y_i)
+t_i\left(\frac{g_{i-1}}{g_i},-\frac{a_i}{g_i}\right)
\qquad(t_i\in\mathbb Z)
$$

と一意に表せる. $t_i$ の選び方によって次の段階で使う $y_{i-1}$ は変わるが、どの整数 $y_{i-1}$ に対しても同じ手順を続けられる. 従って $t_n,\ldots,t_2$ をどう選んでも、最後に $x_1=y_1$ とすれば定理 4.1 の証明と同様に元の方程式の整数解が得られる.

**漏れも重複もないこと.** 逆に、元の方程式の任意の整数解 $(x_1,\ldots,x_n)$ を固定する. 各 $y_i$ は

$$
y_i=\frac{a_1x_1+\cdots+a_ix_i}{g_i}
$$

で一意に定まる. $g_i$ は $a_1,\ldots,a_i$ を全て割り切るので、$y_i$ は整数である. 特に $y_n=c/g_n$、$y_1=x_1$ である.

各 $i=2,\ldots,n$ について、$g_i y_i$ と $g_{i-1}y_{i-1}$ の差は $a_ix_i$ である. 従って $(x_i,y_{i-1})$ は各段階の二変数の方程式を満たす. 定理 3.2 より、固定した組 $(x_i,y_{i-1})$ を与える整数 $t_i$ はちょうど $1$ つ存在する.

復元した $t_n,\ldots,t_2$ を順に使えば、固定した整数解が得られるので漏れはない. また、各 $t_i$ は整数解から一意に決まるので、異なるパラメータの組が同じ整数解を与えることもない.

</details>

<span id="property-1"></span>

:::note[性質 1]
係数に負数がある場合は $a_ix_i=|a_i|(-x_i)$ と変数を置き換えられる. 係数が $0$ の変数は自由に選べる. 全係数が $0$ なら $c=0$ の場合に限り全ての整数の組が解になる. 符号の置き換えは非負条件も反転させる点に注意する.
:::

<span id="linear-diophantine-multi"></span>

#### コード

- `linear_diophantine(a, c)` は空でない係数列に対する整数解を $1$ 組返す. 解がなければ `nullopt` を返す. $M=\max_i a_i$ として時間計算量は $O(n\log(1+M))$、空間計算量は $O(n)$ である.

各段階で [3.2 節の二変数版](#linear-diophantine) を使い、$0\le x_i<g_{i-1}/g_i$ となる解を選ぶ. 入力は $1\le a_i\le 10^9$、$|c|\le 10^{18}$ を想定する.

:::tip[多変数版の右辺が ll に収まる理由]
$M=\max_i a_i$、$g_i=\gcd(a_1,\ldots,a_i)$ とする. 多変数版の変数 `c` に保持する右辺を $c_i$ と書く. 初期値は $c_n=c$ である.

二変数版は剰余を取って $0\le x_i<g_{i-1}/g_i$ を満たす解を選ぶ. 更新式 `c = g[i - 1] * y` は $c_{i-1}=g_{i-1}y_{i-1}=c_i-a_ix_i$ なので、

$$
|c_{i-1}-c_i|=a_ix_i
\le M\left(\frac{g_{i-1}}{g_i}-1\right)
\le M(g_{i-1}-g_i).
$$

全段階の変化量を足すと、差の和が望遠和になる.

$$
\sum_{i=2}^n |c_{i-1}-c_i|
\le M\sum_{i=2}^n(g_{i-1}-g_i)
=M(g_1-g_n)<M^2.
$$

従って変数の個数 $n$ によらず、更新時の積 `g[i - 1] * y` も二変数版の `c - a * x` も、絶対値は $|c|+M^2\le 2\times 10^{18}$ 以下であり、`ll` に収まる.
:::

```cpp title="linear_diophantine_multi.cpp"
optional<vector<ll>> linear_diophantine(const vector<ll>& a, ll c) {
  int n = a.size();
  vector<ll> g(n), x(n);
  g[0] = a[0];
  for (int i = 1; i < n; ++i) g[i] = gcd(g[i - 1], a[i]);
  if (c % g.back() != 0) return nullopt;
  for (int i = n - 1; i > 0; --i) {
    auto [xi, y] = linear_diophantine(a[i], g[i - 1], c).value();
    x[i] = xi;
    c = g[i - 1] * y;
  }
  x[0] = c / a[0];
  return x;
}
```

### 4.3. 非負整数解

多変数では、複数のパラメータが同じ不等式に現れるため、各パラメータの範囲を独立に決められるとは限らない.

非負整数 $K$ に対して $\sum_i a_ix_i=K$ の非負整数解の有無を判定する. $K$ が小さければ、金額 $j$ を作れるかを $\mathrm{dp}[j]$ に記録する.

<span id="theorem-4-3"></span>

:::note[定理 4.3]
$\mathrm{dp}[0]$ を真とし、$j=1,\ldots,K$ の順に

$$
\mathrm{dp}[j]=\bigvee_{i:\,a_i\le j}\mathrm{dp}[j-a_i]
$$

を計算すると、$\mathrm{dp}[K]$ が真であることと非負整数解が存在することは同値である.
:::

<details><summary>証明</summary>

金額 $0$ は硬貨を使わずに作れる. $j>0$ 円を作れるなら、使った硬貨 $a_i$ を $1$ 枚取り除くと $j-a_i$ 円を作れる. 逆に $j-a_i$ 円を作れるなら $a_i$ 円硬貨を $1$ 枚加えて $j$ 円を作れる. $a_i>0$ より $j-a_i<j$ なので、金額の昇順に計算すればよい.

</details>

時間計算量は $O(nK)$、空間計算量は $O(K)$ である.

### 4.4. フロベニウスの硬貨問題

額面 $a_1,\ldots,a_n$ の硬貨を何枚でも使えるとし、$g=\gcd(a_1,\ldots,a_n)$ とおく. $g=1$ のとき、支払えない最大の整数を求める問題を **フロベニウスの硬貨問題** と呼ぶ. $g>1$ の場合は各額面を $g$ で割り、支払いたい金額も $g$ の倍数に限って考える.

<span id="property-2"></span>

:::note[性質 2]
最小の硬貨 $m=\min_i a_i$ を考える. 各余りについて一度でも支払える金額が見つかれば、同じ余りのより大きな金額は $m$ 円硬貨を追加して支払える.
:::

例えば $6,10$ 円硬貨では $6$ で割った余りが $0,2,4$ の金額だけを考えればよい.

| 余り | 支払える最小額 | 支払える金額 |
| --- | --- | --- |
| $0$ | $0$ | $0,6,12,18,\ldots$ |
| $2$ | $20$ | $20,26,32,38,\ldots$ |
| $4$ | $10$ | $10,16,22,28,\ldots$ |

従って $20$ 以上の偶数は全て支払える. 実際には $16$ 以上で十分であり、支払えない最大の偶数は $14$ である.

<span id="theorem-4-4"></span>

:::note[定理 4.4]
$m=\min_i a_i$、$M=\max_i a_i$ とする. $H=(m/g-1)M$ とおくと、$H$ 以上の全ての $g$ の倍数 $K$ は額面 $a_1,\ldots,a_n$ の硬貨で支払える.
:::

<details><summary>証明</summary>

$K\ge H$ かつ $g\mid K$ とする. 性質 2 より、**$K$ と $m$ で割った余りが等しく、$K$ 以下である金額 $S$** を支払えればよい. まず余りを合わせ、次に硬貨の枚数を減らして金額を抑える.

**$K$ と同じ余りを作れること.** 定理 4.1 より、$g\mid K$ なので

$$
a_1z_1+\cdots+a_nz_n=K
$$

を満たす整数 $z_1,\ldots,z_n$ が存在する. $z_i$ は負かもしれないので、$z_i$ を $m$ で割った非負の余りを $x_i$ とする. $x_i\equiv z_i\pmod m$ より

$$
\sum_{i=1}^n a_i x_i\equiv\sum_{i=1}^n a_i z_i=K\pmod m.
$$

従って、各 $a_i$ 円硬貨を $x_i$ 枚ずつ使えば、総額が $K$ を超える可能性はあるものの、余りは $K$ と一致する.

**高々 $m/g-1$ 枚で同じ余りを作れること.** 総額が $K$ と合同になる硬貨の組のうち、枚数が最小のものを選ぶ. 硬貨を $1$ 枚ずつ並べ、枚数を $L$、先頭から $j$ 枚の総額を $S_j$ とする. 硬貨を置く前の金額は $S_0=0$ である.

もし $0\le p<q\le L$ に対して $S_p\equiv S_q\pmod m$ なら、$p+1$ 枚目から $q$ 枚目までの総額 $S_q-S_p$ は $m$ の倍数である. 従って $q-p$ 枚を取り除いても総額の余りは変わらない. 硬貨の枚数が $L$ より少なくなり、$L$ の最小性に反する.

よって $S_0,S_1,\ldots,S_L$ を $m$ で割った余りは全て異なる. 一方、各額面も $m$ も $g$ の倍数なので、余りの候補は $0,g,2g,\ldots,m-g$ の $m/g$ 種類しかない. $S_0$ も含めて数えると

$$
L+1\le\frac{m}{g},\qquad L\le\frac{m}{g}-1.
$$

**総額を $K$ に合わせる.** 硬貨 $1$ 枚の額面は高々 $M$ なので、選んだ硬貨の総額 $S=S_L$ は

$$
S\le LM\le\left(\frac{m}{g}-1\right)M=H\le K
$$

を満たす. $S\equiv K\pmod m$ より $(K-S)/m$ は非負整数である. $m$ 円硬貨を $(K-S)/m$ 枚追加すれば、ちょうど $K$ 円を支払える.

</details>

### 4.5. 二種類の硬貨で支払えない最大額

<span id="theorem-4-5"></span>

:::note[定理 4.5]
互いに素な整数 $a,b\ge 2$ に対し、$ax+by$（$x,y\ge 0$ は整数）で表せない最大の整数は $ab-a-b$ である.
:::

<details><summary>証明</summary>

$a$ 円硬貨を何枚加えても、総額を $a$ で割った余りは変わらない. そこで、**余りごとに、支払える最小額を求める**. 最小額から $a$ 円ずつ増やした金額は全て支払えるので、最小額より $a$ 円小さい整数が同じ余りで支払えない最大の整数になる.

**$b$ 円硬貨だけで全ての余りを作れること.** $b$ 円硬貨を $0$ 枚から $a-1$ 枚まで使ったときの金額

$$
0,b,2b,\ldots,(a-1)b
$$

を考える. $0\le j,k<a$ に対して $jb\equiv kb\pmod a$ なら、$a$ は $(j-k)b$ を割り切る. $a,b$ は互いに素なので $a$ は $j-k$ を割り切る. $|j-k|<a$ より $j=k$ である. 従って $a$ 個の金額は全て異なる余りを持ち、余り $0,1,\ldots,a-1$ がちょうど $1$ 回ずつ現れる.

**余り $jb\bmod a$ で支払える最小額.** $0\le j<a$ を固定する. $a$ 円硬貨を $x$ 枚、$b$ 円硬貨を $y$ 枚使って $jb$ と同じ余りを作るには、

$$
ax+by\equiv jb\pmod a
\quad\Longleftrightarrow\quad
by\equiv jb\pmod a
\quad\Longleftrightarrow\quad
y\equiv j\pmod a
$$

が必要である. $y$ は非負整数であり、$j$ は $0$ 以上 $a$ 未満なので、$b$ 円硬貨は少なくとも $j$ 枚必要になる. 実際に $(x,y)=(0,j)$ で $jb$ 円を支払えるので、最小額は $jb$ である.

**全ての余りについて最大値を取る.** $jb$ と同じ余りを持つ整数を小さい順に並べると

$$
\ldots,\ jb-2a,\ jb-a,\ jb,\ jb+a,\ jb+2a,\ \ldots
$$

となる. $jb-a$ は最小額 $jb$ を下回るので支払えず、$jb$ 以上なら $a$ 円硬貨を追加して支払える. 従って、余り $jb\bmod a$ で支払えない最大の整数は $jb-a$ である.

$j$ を $1$ 増やすと $jb-a$ は $b$ だけ増えるので、$j=a-1$ のときに最大となる. よって求める値は

$$
\max_{0\le j<a}(jb-a)=(a-1)b-a=ab-a-b
$$

である.

</details>

## 5. 参考資料

- [CP-Algorithms — Extended Euclidean Algorithm](https://cp-algorithms.com/algebra/extended-euclid-algorithm.html)
- [CP-Algorithms — Linear Diophantine Equation](https://cp-algorithms.com/algebra/linear-diophantine-equation.html)
- [Wikipedia — Coin problem](https://en.wikipedia.org/wiki/Coin_problem)
