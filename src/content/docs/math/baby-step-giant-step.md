---
title: "Baby-step giant-step"
category: number-theory
tags: [平方分割]
sidebar:
  order: 8
---
## 1. 概要

:::note[問題]
集合 $X$ 上の単射 $f : X \to X$ と、始点 $s \in X$、目標 $g \in X$、非負整数 $N$ が与えられる.
$f^{t}(s) = g$ かつ $0 \leq t \leq N$ を満たす最小の整数 $t$ を求めよ. 存在しない場合は存在しないと答えよ.
ただし、$f^{t}$ は $f$ を $t$ 回適用する写像を表す.
:::

$f^{0}(s), f^{1}(s), \ldots$ を順に調べると、$f$ を最大 $N$ 回計算する必要がある.
Baby-step giant-step は、$f$ を 1 回ずつ適用する小さい歩幅 (baby step) と、$f^{M}$ を適用する大きい歩幅 (giant step) を組み合わせて、時間・空間ともに $O(\sqrt{N})$ で $t$ を求める.

代表的な用途は次の 2 つである.

- 離散対数: $\gcd(a, m) = 1$ のとき、$a^{t} \equiv b \pmod{m}$ を満たす最小の $t$ を求める. $f(x) = ax \bmod m$、$s = 1 \bmod m$、$g = b \bmod m$ とおく.
- 位数: $a^{t} \equiv 1 \pmod{m}$ を満たす最小の正整数 $t$ を求める.

## 2. 前提知識

- 単射: $f(x) = f(y)$ ならば $x = y$ が成り立つ写像
- 繰り返し二乗法: $a^{M} \bmod m$ を $O(\log M)$ で求める方法
- ハッシュテーブル（`unordered_map`）
- 位数の定義: [原始根](../../math/primitive-root/)（4 章で使う）

## 3. Baby-step giant-step

### 3.1. 使える条件

歩幅を表す正整数 $M$ を 1 つ固定する. $M \approx \sqrt{N}$ とするのがよい. 次の条件をすべて満たすときに使える.

- $f(x)$ を高速に計算できる.
- $f^{M}(x)$ を高速に計算できる.
- $f$ が単射である. 逆写像 $f^{-1}$ を計算できる必要はない.
- $X$ の元をキーとして高速に検索できる.

### 3.2. 式変形

正整数 $t$ は、整数 $i, j$ を使って

$$
t = iM - j \quad (i \geq 1, \ 0 \leq j < M)
$$

の形でただ 1 通りに表せる. $i$ を固定すると、$t$ は $(i-1)M + 1 \leq t \leq iM$ の範囲を動く.

<span id="property-1"></span>

:::note[性質 1]
$f$ が単射ならば、$i \geq 1$、$0 \leq j < M$ を満たす整数 $i, j$ について

$$
f^{iM - j}(s) = g \iff f^{iM}(s) = f^{j}(g)
$$

が成り立つ.
:::

<details>
<summary>証明</summary>

単射の合成は単射なので、$f^{j}$ は単射である. したがって

$$
f^{iM - j}(s) = g \iff f^{j}(f^{iM - j}(s)) = f^{j}(g)
$$

が成り立つ. $f^{j}(f^{iM - j}(s)) = f^{iM}(s)$ より、性質 1 が従う. $\square$

</details>

$f^{iM}(s)$ は $i$ だけ、$f^{j}(g)$ は $j$ だけで決まるので、別々に計算できる.

| | 計算する値 | 個数 |
| --- | --- | --- |
| baby step | $f^{j}(g) \ (0 \leq j < M)$ | $M$ |
| giant step | $f^{iM}(s) \ (1 \leq i \leq \lceil N / M \rceil)$ | $\lceil N / M \rceil$ |

### 3.3. アルゴリズム

1. $s = g$ なら $t = 0$ を答える.
2. **baby step**: $j = 0, 1, \ldots, M-1$ の順に $f^{j}(g)$ を計算し、ハッシュテーブルに $\mathrm{table}[f^{j}(g)] = j$ と記録する. 同じ値が複数回現れたら、最大の $j$ を残す.
3. **giant step**: $i = 1, 2, \ldots, \lceil N / M \rceil$ の順に $x_i = f^{iM}(s)$ を計算する. $x_0 = s$、$x_i = f^{M}(x_{i-1})$ である.
   $x_i$ が $\mathrm{table}$ にあれば $t = iM - \mathrm{table}[x_i]$ とし、$t \leq N$ なら $t$ を答え、$t > N$ なら解なしとする.
4. どの $x_i$ も $\mathrm{table}$ になければ解なしとする.

$t$ の範囲は $i$ が小さいほど小さいので、最初に見つかった $i$ が最小の解を含む. $i$ が同じ解の中では、$j$ が最大のものが最小の $t$ を与える.
したがって、手順 3 で求めた $t$ は $f^{t}(s) = g$ を満たす最小の正整数であり、$t > N$ なら $N$ 以下の解は存在しない.

### 3.4. 計算量

$f$ と $f^{M}$ の計算、ハッシュテーブルの操作をそれぞれ $O(1)$ とすると、時間計算量は $O(M + N / M)$、空間計算量は $O(M)$ である.
$M = \lceil \sqrt{N} \rceil$ とすれば、どちらも $O(\sqrt{N})$ になる.

## 4. 参考資料

- [ABC270 G - Sequence in mod P ユーザ解説（kanpurin さん）](https://atcoder.jp/contests/abc270/editorial/4965)（$f$ の条件と $t = iM - j$ による分割）

## 5. コード

- `baby_step_giant_step(s, g, N)`: $f^{t}(s) = g$ かつ $0 \leq t \leq N$ を満たす最小の $t$ を返す. 存在しなければ `-1` を返す.
  - 関数内のラムダ式 `f` と `f_M` の中身は、問題に合わせて書く. `f(x)` は $f(x)$、`f_M(x)` は $f^{M}(x)$ を返す. $f$ は単射でなければならない.
  - 歩幅 $M = \max(1, \lceil \sqrt{N} \rceil)$ は関数内で計算する. `sqrtl(N)` の整数部分から始め、$M^{2} \geq N$ になるまで $M$ を増やす.
  - `T` は `unordered_map` のキーにできる型とする.

```cpp title="baby_step_giant_step.cpp"
// f^t(s) = g (0 <= t <= N) を満たす最小の t を返す. なければ -1
// f と f_M の中身は問題に合わせて書く (f は単射)
template <class T>
ll baby_step_giant_step(T s, T g, ll N) {
  if (s == g) return 0;

  // M = max(1, ceil(sqrt(N)))
  ll M = max<ll>(1, sqrtl(N));
  while (M * M < N) ++M;

  // f(x) を返す
  auto f = [&](T x) -> T {

  };
  // f^M(x) を返す
  auto f_M = [&](T x) -> T {

  };

  // baby step: table[f^j(g)] = j (0 <= j < M)
  unordered_map<T, ll> table;
  T baby = g;
  for (ll j = 0; j < M; ++j) {
    table[baby] = j;  // 同じ値には最大の j を残す
    baby = f(baby);
  }

  // giant step: i ごとに (i-1)M + 1 <= t <= iM を調べる
  T giant = s;
  for (ll i = 1; (i - 1) * M + 1 <= N; ++i) {
    giant = f_M(giant);
    auto it = table.find(giant);
    if (it != table.end()) {
      ll t = i * M - it->second;
      return t <= N ? t : -1;
    }
  }
  return -1;
}
```