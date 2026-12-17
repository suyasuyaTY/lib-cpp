---
title: 一次不定方程式
status: unverified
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

:::note[問題]
正整数 $a,b$ と整数 $c$ が与えられる. $ax+by=c$ の整数解を全て求めよ. また、非負整数解の個数を求めよ.
:::

### 3.1. ベズーの等式と整数解の存在条件

:::note[定理]
$g=\gcd(a,b)$ とする. $ax+by=c$ が整数解を持つ必要十分条件は $g\mid c$ である.

特に $c=g$ とおくと、$au+bv=g$ を満たす整数 $u,v$ が存在する（**ベズーの等式**）.
:::

$a=qb+r$、$0\le r<b$ と書く. $a,b$ の公約数は $r=a-qb$ を割り切り、$b,r$ の公約数は $a=qb+r$ を割り切る. よって

$$
\gcd(a,b)=\gcd(b,r).
$$

$(a,b)$ を $(b,r)$ に置き換え、$\gcd(g,0)=g$ に帰着するのがユークリッドの互除法である. **割り算を逆にたどると、最大公約数を作る係数も求まる**.

<details><summary>証明</summary>

$g$ は $a,b$ をともに割り切るので、$ax+by=c$ なら $g\mid c$ である.

逆に $g\mid c$ とする. まず互除法を使って $au+bv=g$ を満たす整数 $u,v$ を構成する.
$b=0$ なら $a\cdot 1+0\cdot 0=a$ である. $b>0$ なら、再帰先で求めた係数を $U,V$ とおくと

$$
g=bU+rV=bU+(a-qb)V=aV+b(U-qV).
$$

したがって $(u,v)=(V,U-qV)$ とすればよい. 余りは除数より小さいので再帰は必ず終了する.

$au+bv=g$ を整数 $c/g$ 倍すると $ax+by=c$ の特殊解 $(x_0,y_0)=(uc/g,vc/g)$ を得る.

</details>

係数も同時に求める手続きを **拡張ユークリッドの互除法** と呼ぶ. 例えば $10=6+4$、$6=4+2$、$4=2\cdot 2$ を逆にたどると

$$
2=6-4=6-(10-6)=2\cdot 6-10
$$

となる. 通常の互除法と同じく計算量は $O(\log(1+\min(a,b)))$ である.

### 3.2. 整数範囲の一般解

:::note[問題]
$ax+by=c$ の整数解 $(x_0,y_0)$ が $1$ 組与えられる. 全ての整数解を求めよ.
:::

:::note[定理]
$g=\gcd(a,b)$、$A=a/g$、$B=b/g$ とおくと、一般解は

$$
(x,y)=(x_0+Bt,\ y_0-At)\qquad(t\in\mathbb Z).
$$
:::

<details><summary>証明</summary>

$aB=bA$ より、任意の整数 $t$ について式は解を与える.
逆に任意の解 $(x,y)$ と特殊解の差を取って $g$ で割ると $A(x-x_0)=-B(y-y_0)$ となる.
$A,B$ は互いに素なので $B\mid x-x_0$. $x-x_0=Bt$ とおけば $y-y_0=-At$ を得る.

</details>

$y$ を消去すると[合同方程式](../../math/linear-congruence/) $ax\equiv c\pmod b$ になる. 一般解の $x$ 座標は合同方程式の解をちょうど列挙している.

### 3.3. 非負整数解

:::note[問題]
正整数 $a,b$ と非負整数 $c$ が与えられる. $ax+by=c$ を満たす非負整数の組 $(x,y)$ の個数を求めよ.
:::

:::note[性質]
$g\nmid c$ なら答えは $0$ である. $g\mid c$ なら、$x_0+Bt\ge 0$ と $y_0-At\ge 0$ より

$$
L=\left\lceil\frac{-x_0}{B}\right\rceil\le t\le
\left\lfloor\frac{y_0}{A}\right\rfloor=R.
$$

答えは $\max(0,R-L+1)$ である.
:::

例えば $6x+10y=2$ の一般解は $(2+5t,-1-3t)$ なので、$t\ge 0$ と $t\le -1$ を同時に要求される.

実装では $t=L$ の解を直接求める. $x_*=x_0\bmod B$ を $0$ 以上 $B$ 未満の余りとすると、$x_*$ は非負の $x$ の最小値である. $y_*=(c-ax_*)/b$ は対応する $y$ の最大値なので、$y_*<0$ なら解はなく、$y_*\ge 0$ なら $\lfloor y_*/A\rfloor+1$ 個の解がある.

## 4. 多変数一次不定方程式

:::note[問題]
正整数 $a_1,\ldots,a_n$ と整数 $c$ が与えられる. $\sum_{i=1}^n a_ix_i=c$ の整数解を全て求めよ.
:::

### 4.1. 多変数のベズーの等式と整数解の存在条件

$g_i=\gcd(a_1,\ldots,a_i)$ とする. 例えば三変数なら、$a_1x_1+a_2x_2$ が取り得る値は 3.1 節より $g_2$ の倍数全体である. そこで

$$
g_2 y_2+a_3x_3=c,\qquad a_1x_1+a_2x_2=g_2y_2
$$

の順に解く. 最初の式で $y_2$ をどう選んでも、次の式には必ず整数解がある.

一般に $y_i$ を

$$
g_i y_i=\sum_{j=1}^i a_jx_j
$$

で定める. 各 $a_j$（$j\le i$）は $g_i$ の倍数なので $y_i$ は整数である.

:::note[定理]
整数解が存在する必要十分条件は $g_n\mid c$ である. 特に $c=g_n$ とおけば、多変数のベズーの等式 $\sum_i a_ix_i=g_n$ が得られる.
:::

<details><summary>証明</summary>

$g_n y_n=c$ より $g_n\mid c$ は必要である. 逆に $g_n\mid c$ なら $y_n=c/g_n$ とおき、$i=n,n-1,\ldots,2$ の順に

$$
a_ix_i+g_{i-1}y_{i-1}=g_i y_i
$$

を解く. $\gcd(a_i,g_{i-1})=g_i$ より各段階で必ず整数解を選べる. 最後に $g_1=a_1$ より $x_1=y_1$ とすればよい.

</details>

### 4.2. 整数範囲の一般解

:::note[問題]
$g_n\mid c$ を満たす整数 $c$ が与えられる. $\sum_{i=1}^n a_ix_i=c$ の全ての整数解を $n-1$ 個の整数パラメータで表せ.
:::

各 $i=2,\ldots,n$ について、拡張互除法で $a_i u_i+g_{i-1}v_i=g_i$ を満たす $u_i,v_i$ を求めておく.

:::note[定理]
$y_n=c/g_n$ から始め、**$i$ の降順に** 3.2 節の一般解を適用する.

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

各段階では $y_i$ がどの整数でも $t_i$ を自由に選べるので、任意の $(t_2,\ldots,t_n)$ が解を与える.
逆に、任意の整数解 $(x_1,\ldots,x_n)$ から各 $y_i$ が一意に定まり、二変数の一般解より各 $t_i$ も一意に復元できる. 従って重複も漏れもない.

</details>

:::note[性質]
係数に負数がある場合は $a_ix_i=|a_i|(-x_i)$ と変数を置き換えられる. 係数が $0$ の変数は自由に選べる. 全係数が $0$ なら $c=0$ の場合に限り全ての整数の組が解になる. 符号の置き換えは非負条件も反転させる点に注意する.
:::

#### 三変数の例

:::note[問題]
$6x+10y+15z=1$ を満たす整数の組 $(x,y,z)$ を全て求めよ.
:::

$6x+10y=2w$ とおく. $15z+2w=1$ より $z$ は奇数なので、

$$
z=1+2t,\qquad w=-7-15t\qquad(t\in\mathbb Z).
$$

次に $3x+5y=w=-7-15t$ を $3$ で割った余りを考えると $2y\equiv 2\pmod 3$ なので $y=1+3s$ と書ける. 代入すると

$$
(x,y,z)=(-4,1,1)+s(-5,3,0)+t(-5,0,2)
\qquad(s,t\in\mathbb Z).
$$

例えば $s=t=0$ で $6(-4)+10+15=1$ となる. $6,10,15$ はどの二つを選んでも互いに素ではないが、三つの最大公約数は $1$ である.

### 4.3. 非負整数解

:::note[問題]
正整数 $a_1,\ldots,a_n$ と非負整数 $K$ が与えられる. $\sum_i a_ix_i=K$ が非負整数解を持つか判定せよ.
:::

4.2 節の三変数の例では $z\ge 0$ と $y\ge 0$ から $t,s\ge 0$ が必要だが、$x=-4-5s-5t$ は必ず負になる. 多変数では、複数のパラメータが同じ不等式に現れるため、各パラメータの範囲を独立に決められるとは限らない.

$K$ が小さければ、金額 $j$ を作れるかを $\mathrm{dp}[j]$ に記録する.

:::note[性質]
$\mathrm{dp}[0]$ を真とし、$j=1,\ldots,K$ の順に

$$
\mathrm{dp}[j]=\bigvee_{i:\,a_i\le j}\mathrm{dp}[j-a_i]
$$

を計算すると、$\mathrm{dp}[K]$ が真であることと非負整数解が存在することは同値である.
:::

金額 $j$ を作れるなら、最後に使った硬貨 $a_i$ を取り除いて $j-a_i$ を作れるためである. 時間計算量は $O(nK)$、空間計算量は $O(K)$ である.

### 4.4. フロベニウスの硬貨問題

:::note[問題]
正整数 $a_1,\ldots,a_n$ が与えられる. $g=\gcd(a_1,\ldots,a_n)$ とする. $K\ge H$ を満たす全ての $g$ の倍数 $K$ について、$\sum_i a_ix_i=K$ が非負整数解を持つような上界 $H$ を $1$ つ求めよ.
:::

最大公約数が $1$ の硬貨の集合について、支払えない最大の整数を求める問題を **フロベニウスの硬貨問題** と呼ぶ. $g>1$ の場合は各額面を $g$ で割り、支払いたい金額も $g$ の倍数に限って考える.

:::note[性質]
最小の硬貨 $m=\min_i a_i$ を考える. 各余りについて一度でも支払える金額が見つかれば、同じ余りのより大きな金額は $m$ 円硬貨を追加して支払える.
:::

例えば $6,10$ 円硬貨では $6$ で割った余りが $0,2,4$ の金額だけを考えればよい.

| 余り | 支払える最小額 | 支払える金額 |
| --- | --- | --- |
| $0$ | $0$ | $0,6,12,18,\ldots$ |
| $2$ | $20$ | $20,26,32,38,\ldots$ |
| $4$ | $10$ | $10,16,22,28,\ldots$ |

従って $20$ 以上の偶数は全て支払える. 実際には $16$ 以上で十分であり、支払えない最大の偶数は $14$ である.

:::note[定理]
$m=\min_i a_i$、$M=\max_i a_i$ とする. $H=(m/g-1)M$ と取れる.
:::

<details><summary>証明</summary>

$g\mid K$ なら整数解 $z_i$ が存在する. 各 $z_i$ を $m$ で割った非負の余りに置き換えると、総額の $m$ で割った余りを保ったまま硬貨の枚数を非負にできる.

余りを頂点とし、各硬貨 $a_i$ について $r$ から $(r+a_i)\bmod m$ に辺を張る. 頂点 $0$ から $K\bmod m$ に到達でき、通る頂点は全て $g$ の倍数なので高々 $m/g$ 種類である.

辺数最小の経路には同じ頂点が二度現れない. よって高々 $m/g-1$ 枚で目標の余りを作れる. 使用した硬貨の総額を $S$ とすると $S\le (m/g-1)M\le K$ である. $m$ 円硬貨を $(K-S)/m$ 枚追加すれば総額は $K$ になる.

</details>

#### 二種類の硬貨で支払えない最大額

:::note[問題]
互いに素な整数 $a,b\ge 2$ が与えられる. $ax+by$（$x,y\ge 0$ は整数）で表せない最大の整数を求めよ.
:::

:::note[定理]
互いに素な整数 $a,b\ge 2$ に対し、$ax+by$（$x,y\ge 0$ は整数）で表せない最大の整数は $ab-a-b$ である.
:::

<details><summary>証明</summary>

$\gcd(a,b)=1$ より、$0,b,2b,\ldots,(a-1)b$ の $a$ で割った余りは全て異なる.

$0\le j<a$ とする. $ax+by\equiv jb\pmod a$ なら $y\equiv j\pmod a$ なので、非負の $y$ は少なくとも $j$ である.
よって余り $jb\bmod a$ で支払える最小額は $jb$ であり、同じ余りで表せない最大の整数は $jb-a$ である. $j=a-1$ で最大値 $(a-1)b-a$ を取る.

</details>

## 5. 参考資料

- [CP-Algorithms — Extended Euclidean Algorithm](https://cp-algorithms.com/algebra/extended-euclid-algorithm.html)
- [CP-Algorithms — Linear Diophantine Equation](https://cp-algorithms.com/algebra/linear-diophantine-equation.html)
- [Wikipedia — Coin problem](https://en.wikipedia.org/wiki/Coin_problem)

## 6. コード

- `extended_gcd(a, b)` は $(g,u,v)$ を返す. $au+bv=g=\gcd(a,b)$.
- `linear_diophantine(a, b, c)` は $ax+by=c$ の整数解のうち $0\le x<b/g$ を満たす解を返す. 整数解がなければ `nullopt` を返す.
- `count_nonnegative(a, b, c)` は非負整数解の個数を返す.

- `linear_diophantine(a, c)` は空でない係数列に対する整数解を $1$ 組返す. 解がなければ `nullopt` を返す. $M=\max_i a_i$ として時間計算量は $O(n\log(1+M))$、空間計算量は $O(n)$ である.
- `can_make(a, k)` は非負整数解の有無を返す. $K=$ `k` が小さく、金額ごとの DP が可能な場合に使う.

入力は $1\le a,b,a_i\le 10^9$、$|c|\le 10^{18}$ を想定する.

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

一方、正規化前の積 `u * (c / g)` は `ll` の範囲を超え得る. `(__int128)u * (c / g) % B` のように乗算前に型を拡張する.
:::

```cpp title="linear_diophantine_equation.cpp"
tuple<ll, ll, ll> extended_gcd(ll a, ll b) {
  if (b == 0) return {a, 1, 0};
  auto [g, u, v] = extended_gcd(b, a % b);
  return {g, v, u - (a / b) * v};
}

optional<pll> linear_diophantine(ll a, ll b, ll c) {
  auto [g, u, v] = extended_gcd(a, b);
  if (c % g != 0) return nullopt;
  ll B = b / g;
  ll x = (__int128)u * (c / g) % B;
  if (x < 0) x += B;
  return pll{x, (c - a * x) / b};
}

ll count_nonnegative(ll a, ll b, ll c) {
  auto sol = linear_diophantine(a, b, c);
  if (!sol || sol->second < 0) return 0;
  return sol->second / (a / gcd(a, b)) + 1;
}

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

bool can_make(const vector<ll>& a, int k) {
  vector<char> dp(k + 1);
  dp[0] = true;
  for (int j = 1; j <= k; ++j) {
    for (ll v : a) {
      if (v <= j && dp[j - v]) {
        dp[j] = true;
        break;
      }
    }
  }
  return dp[k];
}
```

### 使用例

```cpp
vector<ll> a = {6, 10, 15};
auto sol = linear_diophantine(a, 1).value();  // {-4, 1, 1}
Yes(can_make(a, 1));   // No
Yes(can_make(a, 31));  // Yes

auto [x, y] = linear_diophantine(6, 10, 2).value();  // (2, -1)
cout << count_nonnegative(6, 10, 2) << '\n';   // 0
cout << count_nonnegative(6, 10, 30) << '\n';  // 2
```
