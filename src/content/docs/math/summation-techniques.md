---
title: "和の高速化"
status: verified
sidebar:
  order: 13
---
## 1. 概要

:::note[問題]
愚直に計算すると項数ぶんの時間がかかる和（例: $\sum_{k=1}^{N} \lfloor N/k \rfloor$）が与えられる. 項数より少ない時間で和を求めよ.
:::

愚直に計算すると項数ぶんの時間がかかる和を、速く求めるための変形を集める.
手法ごとに 3 章の節として追加していく.

| 節 | 対象の和 | 計算量 |
| --- | --- | --- |
| [3.1](#31-対称性を使う双曲線法) | $\sum_{k=1}^{N} \lfloor N/k \rfloor$ | $O(\sqrt{N})$ |
| [3.2](#32-一次式の床関数の和floor_sum) | $\sum_{i=0}^{n-1}\lfloor (ai+b)/m\rfloor$ | $O(\log(m+1))$ |

## 2. 前提知識

- [切り上げ、切り捨て](../../math/floor-ceil-division/)

## 3. 和の高速化の手法

### 3.1. 対称性を使う（双曲線法）

:::note[問題]
正整数 $N$ が与えられる. $\sum_{k=1}^{N} \lfloor N/k \rfloor$ と $\sum_{k=1}^{N} \lceil N/k \rceil$ を $O(\sqrt{N})$ 時間で求めよ.
:::

:::note[主張 3.1（双曲線法）]
$M = \lfloor \sqrt{N} \rfloor$ とすると、

$$
\sum_{k=1}^{N} \left\lfloor \frac{N}{k} \right\rfloor = 2 \sum_{k=1}^{M} \left\lfloor \frac{N}{k} \right\rfloor - M^{2}
$$

が成り立ち、$O(\sqrt{N})$ で計算できる.
:::

<details>
<summary>証明</summary>

$i$ を固定すると $ij \leq N$ を満たす正整数 $j$ は $\lfloor N/i \rfloor$ 個なので、左辺は $ij \leq N$ を満たす正整数の組 $(i, j)$ の個数である.

$i, j > M$ なら $ij \geq (M+1)^2 > N$ なので、どの組も $i \leq M$ または $j \leq M$ を満たす.

- $i \leq M$ を満たす組: $\sum_{i=1}^{M} \lfloor N/i \rfloor$ 個
- $j \leq M$ を満たす組: 対称性より同じく $\sum_{j=1}^{M} \lfloor N/j \rfloor$ 個
- 両方を満たす組: $M^2 \leq N$ なので $M^2$ 個すべて

包除原理より結論を得る. $\square$

</details>

切り上げの和は、$N \geq 1$ のとき $\lceil N/k \rceil = \lfloor (N-1)/k \rfloor + 1$ を使って

$$
\sum_{k=1}^{N} \left\lceil \frac{N}{k} \right\rceil = N + \sum_{k=1}^{N-1} \left\lfloor \frac{N-1}{k} \right\rfloor
$$

と床関数の和に帰着できる（$k = N$ の項は $\lfloor (N-1)/N \rfloor = 0$）.

### 3.2. 一次式の床関数の和（floor_sum）

:::note[問題]
非負整数 $n,a,b$ と正整数 $m$ が与えられる. 次の和を $O(\log(m+1))$ 時間で求めよ.

$$
F(n,m,a,b)=\sum_{i=0}^{n-1}\left\lfloor\frac{ai+b}{m}\right\rfloor
$$
:::

$n$ 項を順に足す代わりに、分母 $m$ を小さくしながら同じ形の和に帰着する.

#### 係数と定数項を $m$ 未満にする

:::note[主張 3.2（商の寄与）]
$a=q_a m+a'$、$b=q_b m+b'$、$0\le a',b'<m$ とおくと、

$$
F(n,m,a,b)=q_a\frac{n(n-1)}{2}+q_b n+F(n,m,a',b').
$$
:::

<details><summary>証明</summary>

$ai+b=(q_a i+q_b)m+a'i+b'$ であり、$q_a i+q_b$ は整数なので、

$$
\left\lfloor\frac{ai+b}{m}\right\rfloor
=q_a i+q_b+\left\lfloor\frac{a'i+b'}{m}\right\rfloor.
$$

$i=0,\ldots,n-1$ について足し合わせればよい.

</details>

以降は $0\le a,b<m$ とする. $a=0$ なら全項が $0$ なので、$a>0$ の場合を考える.

#### 格子点を行ごとに数える

横軸を $i$、縦軸を $j$ とする. $i$ を固定すると、$1\le j\le (ai+b)/m$ を満たす整数 $j$ は $\lfloor(ai+b)/m\rfloor$ 個ある.
したがって $F(n,m,a,b)$ は、$0\le i<n$、$j\ge 1$ の範囲で直線 $j=(ai+b)/m$ 上または直線より下にある格子点の個数である.

例えば $F(5,7,4,2)$ では、図の ● を数える. $k$ 軸上の $i=5$ は範囲に含めない.

<svg viewBox="-44 0 484 332" width="484" role="img" aria-label="直線 j=(4i+2)/7 上または下の格子点。j=1 では i=2,3,4、j=2 では i=3,4、j=3 では該当なし。i=5 は除く。(5,3) を原点に h は左向き、k は下向き。" class="geo-figure">
  <g fill="none" stroke="currentColor">
    <path opacity=".18" d="M110 58V250 M174 58V250 M238 58V250 M302 58V250 M46 58H366 M46 122H366 M46 186H366"/>
    <path stroke-width="1.5" d="M46 16V250H409 M40 25L46 16L52 25 M400 244L409 250L400 256"/>
  </g>
  <path class="geo-accent" stroke-width="2.5" d="M46 231.71L366 48.86"/>
  <g style="color:var(--sl-color-orange-high)" fill="currentColor" text-anchor="middle" font-size="16">
    <path fill="none" stroke="currentColor" stroke-width="2" d="M-13 58H366V298 M-4 52L-13 58L-4 64 M360 289L366 298L372 289"/>
    <text x="-28" y="64" font-family="serif" font-style="italic" font-size="20">h</text>
    <text x="366" y="319" font-family="serif" font-style="italic" font-size="20">k</text>
    <text x="386" y="48">0</text>
    <text x="302" y="42">1</text>
    <text x="238" y="42">2</text>
    <text x="174" y="42">3</text>
    <text x="110" y="42">4</text>
    <text x="46" y="42" dx="15">5</text>
    <text x="386" y="128">1</text>
    <text x="386" y="192">2</text>
    <text x="386" y="238">3</text>
  </g>
  <g fill="currentColor" text-anchor="middle" font-size="16">
    <text y="274" x="46">0</text>
    <text y="274" x="110">1</text>
    <text y="274" x="174">2</text>
    <text y="274" x="238">3</text>
    <text y="274" x="302">4</text>
    <text y="274" x="343">5</text>
    <text x="26" y="192">1</text>
    <text x="26" y="128">2</text>
    <text x="26" y="48">3</text>
    <g font-style="italic" font-family="serif" font-size="20">
      <text x="423" y="256">i</text>
      <text x="27" y="22">j</text>
      <text x="157" y="94" fill="var(--sl-color-accent-high)">j = (4i + 2) / 7</text>
    </g>
    <circle cx="174" cy="186" r="6"/>
    <circle cx="238" cy="186" r="6"/>
    <circle cx="302" cy="186" r="6"/>
    <circle cx="238" cy="122" r="6"/>
    <circle cx="302" cy="122" r="6"/>
  </g>
</svg>

縦に数えると $i=0,1,2,3,4$ の順に $0+0+1+2+2=5$ 個、横に数えると $j=3,2,1$ の順に $0+2+3=5$ 個になる.
直線上の格子点 $(3,2)$ も数える.

各行で条件を満たす列は $i=n-1$ 側に連続して並ぶ. そこで、列 $i$ を **$i=n$ からの距離 $h=n-i$** で表す. $i=n-1$ が $h=1$ に対応するので、距離の上限を切り捨てるだけで列の個数が求まる.

図では $(i,j)=(5,3)$ を原点に、左向きに $h=5-i$、下向きに $k=3-j$ をとった. 例えば $(i,j)=(3,2)$ は $(h,k)=(2,1)$ に対応する.

:::note[主張 3.3（分母と係数の交換）]
$0<a<m$、$0\le b<m$ とする. $an+b$ を $m$ で割った商を $q$、余りを $r$ とすると、

$$
F(n,m,a,b)=F(q,a,m,r).
$$
:::

<details><summary>証明</summary>

$0\le i<n$、$1\le j$、$mj\le ai+b$ を満たす格子点を数える.
$ai+b\le an+b=mq+r$ より $j\le q$ である. $j=q-k$ とおき、$k=0,\ldots,q-1$ の順に行を調べる.

$i=n-h$ を代入すると、

$$
m(q-k)\le a(n-h)+b
\iff ah\le mk+r.
$$

$h$ の範囲は $1\le h\le n$ である. $k\le q-1$ と $b<m$ より

$$
mk+r\le m(q-1)+r=an+b-m<an
$$

なので、$ah\le mk+r$ を満たす正整数 $h$ は必ず $n$ 以下になる.
したがって行 $j=q-k$ の格子点は $\lfloor(mk+r)/a\rfloor$ 個であり、

$$
F(n,m,a,b)=\sum_{k=0}^{q-1}\left\lfloor\frac{mk+r}{a}\right\rfloor=F(q,a,m,r).
$$

</details>

例では $4\cdot5+2=7\cdot3+1$ なので、$F(5,7,4,2)=F(3,4,7,1)=0+2+3$ となる.
$q=3$ は列 $i=5$ まで延長して求めた商である. 行 $j=3$ では $i<5$ の範囲に条件を満たす格子点がなく、寄与は $\lfloor 1/4\rfloor=0$ なので、和は変わらない.

#### 計算量

主張 3.3 で分母と係数を交換し、主張 3.2 で係数の余りを取ると、$(m,a)$ は $(a,m\bmod a)$ に変わる.
ユークリッドの互除法と同じ更新なので、時間計算量は $O(\log(m+1))$、ループで実装したときの追加空間は $O(1)$ である.

## 4. 参考資料

- [Dirichlet hyperbola method - Wikipedia](https://en.wikipedia.org/wiki/Dirichlet_hyperbola_method)（双曲線 $ij = N$ の下の格子点を対称性で数える方法）
- [AtCoder Library Practice Contest C - Floor Sum 公式解説](https://atcoder.jp/contests/practice2/editorial/579)（分母と係数を交換する漸化式）
- [AtCoder Library 数学](https://atcoder.github.io/ac-library/production/document_ja/math.html)（`floor_sum` の仕様）
- [AtCoder Library internal_math.hpp](https://github.com/atcoder/ac-library/blob/master/atcoder/internal_math.hpp)（`floor_sum_unsigned` の反復処理）

## 5. コード

### 5.1. 双曲線法（3.1 節）

- `floor_quotient_sum(N)` は $\sum_{k=1}^N\lfloor N/k\rfloor$ を返す.

```cpp title="floor-quotient-sum.cpp"
auto floor_quotient_sum = [](long long N) -> long long {
  long long M = sqrtl(N);
  while (M * M > N) M--;
  while ((M + 1) * (M + 1) <= N) M++;  // M = floor(√N)

  long long res = 0;
  for (long long k = 1; k <= M; k++) {
    res += N / k;
  }
  return 2 * res - M * M;
};
```

### 5.2. floor_sum（3.2 節）

- `atcoder::floor_sum(n, m, a, b)` は $F(n,m,a,b)$ を返す. $0\le n<2^{32}$、$1\le m<2^{32}$ で使える. $a,b$ は負でもよい. 答えが `ll` に収まらないときは $2^{64}$ を法として等しい値を返す.
- `floor_sum_nonnegative(n, m, a, b)` は 3.2 節の計算手順を実装したもの. $0\le n,a,b\le10^9$、$1\le m\le10^9$ で、答えが `ll` に収まる場合を想定する.

`ans` に商の寄与を加え、未計算の和を $F(n,m,a,b)$ として持つ. `y < m` なら $q=0$ なので、未計算の和は $0$ である. $a=0$ の場合も交換の前に終了する.

```cpp title="floor-sum.cpp"
ll floor_sum_nonnegative(ll n, ll m, ll a, ll b) {
    ll ans = 0;
    while (true) {
        ans += n * (n - 1) / 2 * (a / m) + n * (b / m);
        a %= m;
        b %= m;

        ll y = a * n + b;
        if (y < m) return ans;
        n = y / m;
        b = y % m;
        swap(m, a);
    }
}
```
