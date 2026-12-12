---
title: "和の高速化"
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

例えば $F(5,7,4,2)$ は、$2,6,10,14,18$ をそれぞれ $7$ で割った商の和 $0+0+1+2+2=5$ である.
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

列番号を $i$、行番号を $j$ とする. 列 $i$ の値 $\lfloor(ai+b)/m\rfloor$ は、$mj\le ai+b$ を満たす正整数 $j$ の個数である.
例えば $F(5,7,4,2)$ で条件を満たす格子点を ● で表すと、次のようになる.

| 行 | $i=0$ | $i=1$ | $i=2$ | $i=3$ | $i=4$ | 個数 |
| --- | --- | --- | --- | --- | --- | --- |
| $j=2$ | | | | ● | ● | 2 |
| $j=1$ | | | ● | ● | ● | 3 |

列ごとの和 $0+0+1+2+2$ は、行ごとの和 $2+3$ に等しい.
各行で条件を満たす列は $i=n-1$ 側に連続して並ぶ. そこで、列 $i$ を **$i=n$ からの距離 $h=n-i$** で表す. $i=n-1$ が $h=1$ に対応するので、距離の上限を切り捨てるだけで列の個数が求まる.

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
$q=3$ は列 $i=5$ まで延長して求めた商である. 表にない行 $j=3$ の寄与は $\lfloor 1/4\rfloor=0$ なので、和は変わらない.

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
