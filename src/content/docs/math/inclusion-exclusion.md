---
title: 包除原理
description: 共通部分で各要素を何回数えるかに注目し、和集合の大きさや、ちょうど K 個・K 個以上の条件を満たす要素数を求める
status: verified
category: combinatorics
tags: [数え上げ]
sidebar:
  order: 14
---

## 1. 概要

:::note[問題]
有限集合 $U$ と、$U$ の要素に関する $N$ 個の条件が与えられる. 任意の条件の組について、選んだ条件を全て満たす要素数を計算できる. 少なくとも $1$ 個の条件を満たす要素数を求めよ.
:::

例えば、文字列の「$1$ 文字目と $2$ 文字目が等しい」「$2$ 文字目と $3$ 文字目が等しい」を条件とする.
条件ごとに文字列の個数を数えて足すと、`AAB` は $1$ 回、`AAA` は $2$ 回数えられる. 両方の条件を満たす文字列の個数を引けば、`AAA` も $1$ 回だけ数えられる.

**包除原理**は、条件の組ごとに共通部分の大きさを足し引きして、重複を取り除く方法である.
各要素を何回ずつ数えたいかに応じて係数を変えると、「ちょうど $K$ 個」「$K$ 個以上」の条件を満たす要素数も求められる.

## 2. 前提知識

- **二項係数** $\binom{k}{r}$ は $k$ 個から $r$ 個を選ぶ方法の数である. $r<0$ または $r>k$ なら $0$ とする.
- **二項定理** $(1+t)^k=\sum_{r=0}^k \binom{k}{r}t^r$ を使う.
- $[P]$ は命題 $P$ が真なら $1$、偽なら $0$ を表す.
- 高速化を扱う 5 章では[畳み込み](../../fps/convolution/)を使う.

## 3. 包除原理

:::note[問題]
有限集合 $U$ の部分集合 $S_1,\dots,S_N$ が与えられる. 共通部分の要素数を使って、和集合 $\bigcup_{i=1}^N S_i$ の要素数を求めよ.
:::

条件 $i$ を満たす要素全体を $S_i$ とする. $[N]=\{1,\dots,N\}$ とし、$J\subseteq[N]$ に対して

$$
f(J)=\left|\bigcap_{j\in J} S_j\right|
$$

とおく. **$J$ に含まれない条件も満たしてよい**. 特に、条件を $1$ 個も指定しないときは $f(\varnothing)=|U|$ である.

### 3.1. 共通部分で何回数えられるか

$J$ の大きさが $r$ の項をまとめて

$$
F_r=\sum_{\substack{J\subseteq[N]\\|J|=r}} f(J)
$$

とおく. $F_0=|U|$、$F_1=\sum_i |S_i|$、$F_2=\sum_{i<j}|S_i\cap S_j|$ である.

例として、`A`, `B`, `C` からなる長さ $4$ の文字列全体を $U$ とし、条件 $i$ を「$i$ 文字目と $i+1$ 文字目が等しい」とする（$N=3$）.
条件 $1,2$ を指定すると文字列は $xxxy$ の形、条件 $1,3$ を指定すると $xxyy$ の形になる. どちらも $x,y$ を独立に選べるので $3^2=9$ 通りある.

一般に、指定した $r$ 箇所で隣り合う文字をつなぐと、文字列は $4-r$ 個のブロックに分かれる. 各ブロックに $1$ 文字ずつ割り当てればよいので、$F_r=\binom{3}{r}3^{4-r}$ となる.

各文字列が何回ずつ数えられるかを表にまとめる.

| 文字列 | 満たす条件 | $F_1$ | $F_2$ | $F_3$ | $F_1-F_2+F_3$ |
| --- | --- | ---: | ---: | ---: | ---: |
| `ABCA` | なし | $0$ | $0$ | $0$ | $0$ |
| `AABC` | $1$ | $1$ | $0$ | $0$ | $1$ |
| `AAAB` | $1,2$ | $2$ | $1$ | $0$ | $1$ |
| `AAAA` | $1,2,3$ | $3$ | $3$ | $1$ | $1$ |

ベン図の数字は、各文字列が数えられる回数を表す. 例えば、`AAAB` は $S_1$ と $S_2$ だけに属し、`AAAA` は $S_1,S_2,S_3$ 全てに属する.

<svg viewBox="0 0 660 236" width="660" class="geo-figure" role="img" aria-label="3 集合のベン図。満たす条件が 1 個、2 個、3 個の順に、F₁ では 1、2、3 回、F₁−F₂ では 1、1、0 回、F₁−F₂＋F₃ では全て 1 回数える。">
  <defs>
    <circle id="ie-s1" cx="-35" cy="-20" r="60"/>
    <circle id="ie-s2" cx="35" cy="-20" r="60"/>
    <circle id="ie-s3" cy="40" r="60"/>
    <clipPath id="ie-in1"><use href="#ie-s1"/></clipPath>
    <clipPath id="ie-in2"><use href="#ie-s2"/></clipPath>
    <g id="ie-union">
      <use href="#ie-s1"/><use href="#ie-s2"/><use href="#ie-s3"/>
    </g>
    <g id="ie-pairs">
      <g clip-path="url(#ie-in1)"><use href="#ie-s2"/><use href="#ie-s3"/></g>
      <use href="#ie-s3" clip-path="url(#ie-in2)"/>
    </g>
    <g id="ie-triple" clip-path="url(#ie-in1)">
      <use href="#ie-s3" clip-path="url(#ie-in2)"/>
    </g>
    <g id="ie-outline">
      <use href="#ie-union" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".65"/>
      <g font-family="serif" font-size="22" font-weight="normal" font-style="italic">
        <text x="-84" y="-69">S₁</text><text x="84" y="-69">S₂</text><text x="63" y="89">S₃</text>
      </g>
    </g>
    <g id="ie-single-count">
      <text x="-60" y="-25">1</text><text x="60" y="-25">1</text><text y="76">1</text>
    </g>
    <g id="ie-pair-count">
      <text y="-36">1</text><text x="-38" y="31">1</text><text x="38" y="31">1</text>
    </g>
  </defs>
  <g text-anchor="middle" fill="currentColor" font-size="26" font-weight="600">
    <g transform="translate(110 130)">
      <text y="-101" font-family="serif" font-weight="normal">F₁</text>
      <use href="#ie-union" fill="var(--sl-color-accent)" opacity=".18"/>
      <use href="#ie-pairs" fill="var(--sl-color-orange)" opacity=".34"/>
      <use href="#ie-triple" fill="var(--sl-color-orange)" opacity=".2"/>
      <use href="#ie-outline"/><use href="#ie-single-count"/>
      <text y="-36">2</text><text x="-38" y="31">2</text><text x="38" y="31">2</text>
      <text y="9">3</text>
    </g>
    <g transform="translate(330 130)">
      <text y="-101" font-family="serif" font-weight="normal">F₁ − F₂</text>
      <use href="#ie-union" fill="var(--sl-color-accent)" opacity=".18"/>
      <use href="#ie-triple" fill="var(--sl-color-bg)"/>
      <use href="#ie-outline"/><use href="#ie-single-count"/><use href="#ie-pair-count"/>
      <text y="9">0</text>
    </g>
    <g transform="translate(550 130)">
      <text y="-101" font-family="serif" font-weight="normal">F₁ − F₂ + F₃</text>
      <use href="#ie-union" fill="var(--sl-color-accent)" opacity=".18"/>
      <use href="#ie-outline"/><use href="#ie-single-count"/><use href="#ie-pair-count"/>
      <text y="9">1</text>
    </g>
  </g>
</svg>

$F_2$ を引くと、`AAAB` の寄与は $2-1=1$ になる. 一方、`AAAA` は $S_1\cap S_2$, $S_1\cap S_3$, $S_2\cap S_3$ の全てに属するので、寄与は $3-3=0$ になる. $F_3$ を足すと、`AAAA` もちょうど $1$ 回数えられる.
隣り合う文字が等しい箇所が $1$ 箇所以上ある文字列は $F_1-F_2+F_3=81-27+3=57$ 通りである.

$N$ が任意の場合も、**ちょうど $k$ 個の条件を満たす要素は $F_r$ で $\binom{k}{r}$ 回数えられる**. 満たす $k$ 個の条件から $r$ 個を選ぶたびに、共通部分に $1$ 回現れるためである.

<span id="property-1"></span>

:::note[性質 1]
$$
\begin{aligned}
\left|\bigcup_{i=1}^N S_i\right|
&=\sum_{\varnothing\ne J\subseteq[N]}(-1)^{|J|-1}f(J)\\
&=\sum_{r=1}^N(-1)^{r-1}F_r.
\end{aligned}
$$
:::

<details><summary>証明</summary>

$k$ 個の条件を満たす要素 $x$ を固定する. $k=0$ なら $x$ は $F_1,\dots,F_N$ に一度も現れない. $k\ge 1$ なら、二項定理より $x$ の寄与は

$$
\sum_{r=1}^k(-1)^{r-1}\binom{k}{r}
=1-\sum_{r=0}^k(-1)^r\binom{k}{r}
=1-(1-1)^k=1
$$

となる. 従って和集合の各要素をちょうど $1$ 回ずつ数えている.

</details>

各 $x\in U$ に重み $w(x)$ が付いているとする. 集合 $S\subseteq U$ の重みの和を $W(S)=\sum_{x\in S}w(x)$ とし、

$$
f_w(J)=W\left(\bigcap_{j\in J}S_j\right),\qquad
F_{w,r}=\sum_{\substack{J\subseteq[N]\\|J|=r}}f_w(J)
$$

とおく.

<span id="property-2"></span>

:::note[性質 2]
$$
\begin{aligned}
W\left(\bigcup_{i=1}^N S_i\right)
&=\sum_{\varnothing\ne J\subseteq[N]}(-1)^{|J|-1}f_w(J)\\
&=\sum_{r=1}^N(-1)^{r-1}F_{w,r}.
\end{aligned}
$$
:::

<details><summary>証明</summary>

$k$ 個の条件を満たす要素 $x$ を固定する. $k=0$ なら $x$ の寄与は $0$ である.
$k\ge 1$ なら $F_{w,r}$ に $w(x)$ が $\binom{k}{r}$ 回加わるため、性質 1 の証明と同じ計算で $x$ の寄与は

$$
\sum_{r=1}^k(-1)^{r-1}\binom{k}{r}w(x)
=w(x)\bigl(1-(1-1)^k\bigr)=w(x)
$$

となる. 従って和集合に属する各要素の重みをちょうど $1$ 回ずつ足している.

</details>

### 3.2. 全ての条件を満たす要素を数える

:::note[問題]
有限集合 $U$ と $N$ 個の条件が与えられる. 指定した条件に全て違反する要素数を計算できる. $N$ 個の条件を全て満たす要素数を求めよ.
:::

条件 $i$ に違反する要素全体を $B_i=U\setminus S_i$ とする. 全ての条件を満たすには、違反が $1$ 個もなければよい. 全体から $\bigcup_i B_i$ の要素数を引くと、性質 1 より

$$
\begin{aligned}
\left|\bigcap_{i=1}^N S_i\right|
&=|U|-\left|\bigcup_{i=1}^N B_i\right|\\
&=\sum_{J\subseteq[N]}(-1)^{|J|}
  \left|\bigcap_{j\in J} B_j\right|.
\end{aligned}
$$

$J=\varnothing$ の項が $|U|$ に対応する.
例えば、隣り合う文字が全て異なる文字列を数えるとき、違反は「隣り合う文字が等しい」である. 3.1 節の $F_r$ を使うと $F_0-F_1+F_2-F_3=81-57=24$ 通りとなる.

### 3.3. コード

- `union_size(f)` は長さ $2^N$ の配列 $f$ から和集合の要素数を返す. `mask` の下から $i-1$ bit 目（$0$ 始まり）を条件 $i$ に対応させる.
- `f[mask]` は `mask` が表す条件を全て満たす要素数とする. `f[0]` は使わない. 違反条件について配列を作った場合、全条件を満たす要素数は `f[0] - union_size(f)` で求まる.
- $f(J)$ の計算に $O(T)$ 時間かかる場合、配列の準備に $O(2^N T)$ 時間、集計に $O(2^N)$ 時間かかる. 中間値も収まる型を使う.

```cpp title="union_size.cpp"
template <class T>
T union_size(const vector<T>& f) {
    T ans = 0;
    for (size_t mask = 1; mask < f.size(); ++mask) {
        if (popcount(mask) % 2 == 1) ans += f[mask];
        else ans -= f[mask];
    }
    return ans;
}
```

## 4. 一般化包除原理

:::note[問題]
共通部分の要素数の和 $F_0,\dots,F_N$ と、整数列 $b_0,\dots,b_N$ が与えられる. ちょうど $k$ 個の条件を満たす要素の個数を $C_k$ とする. $\sum_{k=0}^N b_k C_k$ を求めよ.
:::

3.1 節の例で、隣り合う文字が等しい箇所が **$2$ 箇所以上** ある文字列を数えたい.
$F_2$ は `AAAB` を $1$ 回、`AAAA` を $3$ 回数える. `AAAA` のように $3$ 条件を満たす文字列を $1$ 回ずつ数えるには、$F_3$ を $2$ 回引けばよい.
一方、**ちょうど $2$ 箇所** なら $3$ 条件を満たす文字列の寄与を $0$ にしたいので、$F_3$ を $3$ 回引く.

$$
\begin{aligned}
C_2+C_3 &= F_2-2F_3=27-2\cdot 3=21,\\
C_2     &= F_2-3F_3=27-3\cdot 3=18.
\end{aligned}
$$

<svg viewBox="0 0 660 276" width="660" class="geo-figure" role="img" aria-label="F₂ ではちょうど 2 条件を満たす文字列を 1 回、3 条件を満たす文字列を 3 回数える。中央の 3 条件を満たす領域だけが、F₂−2F₃ では 1 回、F₂−3F₃ では 0 回に変わる。">
  <defs>
    <g id="ie-two-or-more">
      <use href="#ie-pairs" fill="var(--sl-color-accent)" opacity=".18"/>
      <text x="-60" y="-25">0</text><text x="60" y="-25">0</text><text y="76">0</text>
      <use href="#ie-pair-count"/>
    </g>
  </defs>
  <g text-anchor="middle" fill="currentColor" font-size="26" font-weight="600">
    <g transform="translate(110 130)">
      <text y="-101" font-family="serif" font-weight="normal">F₂</text>
      <use href="#ie-two-or-more"/>
      <use href="#ie-triple" fill="var(--sl-color-orange)" opacity=".47"/>
      <use href="#ie-outline"/>
      <text y="9">3</text>
    </g>
    <g transform="translate(330 130)">
      <text y="-101" font-family="serif" font-weight="normal">F₂ − 2F₃</text>
      <use href="#ie-two-or-more"/>
      <use href="#ie-outline"/>
      <text y="9">1</text>
    </g>
    <g transform="translate(550 130)">
      <text y="-101" font-family="serif" font-weight="normal">F₂ − 3F₃</text>
      <use href="#ie-two-or-more"/>
      <use href="#ie-triple" fill="var(--sl-color-bg)"/>
      <use href="#ie-outline"/>
      <text y="9">0</text>
    </g>
    <g font-size="23" font-weight="normal">
      <text x="110" y="265">補正前</text>
      <text x="330" y="265">2 箇所以上</text>
      <text x="550" y="265">ちょうど 2 箇所</text>
    </g>
  </g>
</svg>

### 4.1. 各要素の寄与から係数を決める

求めたいのは $\sum_{k=0}^N b_k C_k$ だが、与えられているのは $C_k$ ではなく $F_r$ である. そこで、

$$
\sum_{r=0}^N a_r F_r=\sum_{k=0}^N b_k C_k
$$

がどのような集合 $S_1,\dots,S_N$ に対しても成り立つように、係数 $a_0,\dots,a_N$ を決めたい.
**$b_k$ はちょうど $k$ 個の条件を満たす要素 $1$ 個に与えたい重み**であり、**$a_r$ は $F_r$ に掛ける係数**である.

#### $F_r$ を $C_k$ で表す

ちょうど $k$ 個の条件を満たす要素 $x$ を固定する. $F_r$ が $x$ を数えるのは、$x$ が満たす $k$ 個の条件から $r$ 個を選んだときである.
$k<r$ なら $x$ は数えられず、$k\ge r$ なら $x$ は $\binom{k}{r}$ 回数えられる. 同じ $k$ に対応する要素は $C_k$ 個あるので、

$$
F_r=\sum_{k=r}^N\binom{k}{r}C_k
$$

となる.

#### $C_k$ の係数を $b_k$ に合わせる

$F_r$ を代入して、同じ $C_k$ を含む項をまとめる. 和を取る添字の範囲は $0\le r\le k\le N$ なので、$k$ を固定すると $r$ は $0$ から $k$ まで動く.

$$
\begin{aligned}
\sum_{r=0}^N a_r F_r
&=\sum_{r=0}^N\sum_{k=r}^N a_r\binom{k}{r}C_k\\
&=\sum_{k=0}^N\sum_{r=0}^k a_r\binom{k}{r}C_k\\
&=\sum_{k=0}^N\left(\sum_{r=0}^k\binom{k}{r}a_r\right)C_k.
\end{aligned}
$$

従って、全ての $k$ について $C_k$ の係数が

<span id="eq-contribution"></span>

$$
b_k=\sum_{r=0}^k\binom{k}{r}a_r
\tag{$\ast$}
$$

を満たせば、求めたい $\sum_{k=0}^N b_k C_k$ が得られる. 数列 $a$ から $b$ を作る操作を **二項変換** という.

#### $b_k$ から $a_k$ を順に求める

$k=0,1,2,3$ の式を書き出すと、

$$
\begin{aligned}
b_0&=a_0,\\
b_1&=a_0+a_1,\\
b_2&=a_0+2a_1+a_2,\\
b_3&=a_0+3a_1+3a_2+a_3.
\end{aligned}
$$

例えば「$2$ 個以上」なら $b_0=b_1=0$、$b_2=b_3=1$ である. 順に解くと $a_0=a_1=0$、$a_2=1$、$a_3=1-3a_2=-2$ となり、$N=3$ では図の $F_2-2F_3$ が得られる.

一般に、$b_k$ の式には $a_0,\dots,a_k$ だけが現れ、$a_k$ の係数は $\binom{k}{k}=1$ である. 従って $k=0,1,\dots,N$ の順に、既に決まった係数による寄与を $b_k$ から引けばよい.

$$
a_k=b_k-\sum_{r=0}^{k-1}\binom{k}{r}a_r
$$

漸化式から $a_k$ は一意に決まる. 性質 3 では、漸化式を順に解かずに $b_0,\dots,b_r$ から $a_r$ を直接求める式を示す.

<span id="property-3"></span>

:::note[性質 3]
**二項逆変換** で係数 $a_r$ を直接求められる.

$$
a_r=\sum_{i=0}^r(-1)^{r-i}\binom{r}{i}b_i
\quad (0\le r\le N).
$$

係数 $a_r$ を使うと、一般化包除原理

$$
\sum_{k=0}^N b_k C_k=\sum_{r=0}^N a_r F_r
$$

が成り立つ.
:::

<details><summary>証明</summary>

ちょうど $k$ 個の条件を満たす要素 $x$ の寄与が $b_k$ になることを示す. [式 $(\ast)$](#eq-contribution) の右辺に性質 3 の $a_r$ の式を代入する.
$k$ 個から $r$ 個を選び、選んだ $r$ 個から $i$ 個に印を付ける方法は、先に印を付ける $i$ 個を選んでも数えられる. 従って
$\binom{k}{r}\binom{r}{i}=\binom{k}{i}\binom{k-i}{r-i}$ である.

$$
\begin{aligned}
\sum_{r=0}^k\binom{k}{r}a_r
&=\sum_{r=0}^k\binom{k}{r}
  \sum_{i=0}^r(-1)^{r-i}\binom{r}{i}b_i\\
&=\sum_{i=0}^k b_i\sum_{r=i}^k(-1)^{r-i}
  \binom{k}{r}\binom{r}{i}\\
&=\sum_{i=0}^k\binom{k}{i}b_i
  \sum_{s=0}^{k-i}(-1)^s\binom{k-i}{s}.
\end{aligned}
$$

$0\le i\le r\le k$ の範囲で和の順序を入れ替え、二項係数の積を変形して $s=r-i$ とおいた. $s$ についての和は、$i<k$ なら二項定理より $0$、$i=k$ なら $1$ である. 従って $x$ の寄与は $b_k$ となり、$U$ の全要素について足すと目的の等式を得る.

</details>

### 4.2. ちょうど $K$ 個・$K$ 個以上

:::note[問題]
$F_0,\dots,F_N$ と整数 $K$（$0\le K\le N$）が与えられる. ちょうど $K$ 個の条件を満たす要素数と、$K$ 個以上の条件を満たす要素数を求めよ.
:::

「ちょうど $K$ 個」では $b_i=[i=K]$、「$K$ 個以上」では $b_i=[i\ge K]$ とする. どちらも $r<K$ では $a_r=0$ になる.

<span id="property-4"></span>

:::note[性質 4]
ちょうど $K$ 個の条件を満たす要素数は

$$
C_K=\sum_{r=K}^N(-1)^{r-K}\binom{r}{K}F_r.
$$

$1\le K\le N$ のとき、$K$ 個以上の条件を満たす要素数は

$$
\sum_{k=K}^N C_k
=\sum_{r=K}^N(-1)^{r-K}\binom{r-1}{K-1}F_r.
$$
:::

<details><summary>証明</summary>

$r\ge K$ とする. $b_i=[i=K]$ を性質 3 に代入すると、$i=K$ の項だけが寄与し、$a_r=(-1)^{r-K}\binom{r}{K}$ となる.

$b_i=[i\ge K]$ では、パスカルの等式で二項係数を分けると

$$
\begin{aligned}
a_r
&=\sum_{i=K}^r(-1)^{r-i}\binom{r}{i}\\
&=\sum_{i=K}^r(-1)^{r-i}\binom{r-1}{i-1}
  +\sum_{i=K}^r(-1)^{r-i}\binom{r-1}{i}\\
&=(-1)^{r-K}\binom{r-1}{K-1}.
\end{aligned}
$$

$K\le i<r$ で $\binom{r-1}{i}$ の係数が $(-1)^{r-i-1}+(-1)^{r-i}=0$ となり、$\binom{r-1}{r}=0$ なので、$\binom{r-1}{K-1}$ の項だけが寄与する.

</details>

「ちょうど $0$ 個」は $C_0=\sum_{r=0}^N(-1)^rF_r$、「$0$ 個以上」は全体の $F_0$ である. 「$K$ 個以上」の式に $K=1$ を代入すると性質 1 に戻る.

$F_r$ と二項係数をそれぞれ $O(1)$ 時間で取得できれば、固定した $K$ に対する答えは $O(N)$ 時間で求まる.
特に $f(J)$ が $|J|$ だけで決まる場合、$|J|=r$ の任意の $J$ を使って $F_r=\binom{N}{r}f(J)$ と計算できる. $2^N$ 個の部分集合を列挙する必要はない.

## 5. 畳み込みによる二項逆変換の高速化

:::note[問題]
$F_0,\dots,F_N$ と任意の重み $b_0,\dots,b_N$ が与えられる. $\sum_{k=0}^N b_k C_k$ を $998244353$ で割った余りを求めよ. $2N+1\le 2^{23}$ とする.
:::

性質 3 の式で全ての $a_r$ を個別に求めると $O(N^2)$ 時間かかる.
二項係数を階乗で表し、$r!$ で割ると

$$
\frac{a_r}{r!}
=\sum_{i=0}^r \frac{b_i}{i!}\cdot\frac{(-1)^{r-i}}{(r-i)!}
$$

となる. $p_i=b_i/i!$、$q_i=(-1)^i/i!$ とおけば、$a_r/r!$ は $p$ と $q$ の畳み込みの第 $r$ 項である.
畳み込みを $1$ 回行い、各項に $r!$ を掛けて $a_r$ を求め、$\sum_r a_r F_r$ を計算する. 計算量は $O(N\log N)$ 時間、$O(N)$ 空間である.

### 5.1. コード

- `inverse_binomial_transform(b)` は長さ $N+1$ の配列 $b$ から、性質 3 の係数列 $a$ を返す.
- `generalized_inclusion_exclusion(f, b)` は $\sum_{k=0}^N b_k C_k$ を返す. `f[r]` に $F_r$ を入れ、`b` と同じ長さにする. 3.3 節の配列から作る場合は `popcount(mask)` ごとに和を取る.
- 法は $998244353$ とする. 長さ $N+1$ の配列同士の畳み込みの長さが $2N+1$ なので、$2N+1\le 2^{23}$ が必要である.

```cpp title="generalized_inclusion_exclusion.cpp"
using mint = modint998244353;

vector<mint> inverse_binomial_transform(const vector<mint>& b) {
    int n = (int)b.size() - 1;
    vector<mint> fact(n + 1, 1), inv_fact(n + 1);
    for (int i = 1; i <= n; ++i) fact[i] = fact[i - 1] * i;
    inv_fact[n] = fact[n].inv();
    for (int i = n; i > 0; --i) inv_fact[i - 1] = inv_fact[i] * i;

    vector<mint> p(n + 1), q(n + 1);
    for (int i = 0; i <= n; ++i) {
        p[i] = b[i] * inv_fact[i];
        q[i] = i % 2 == 0 ? inv_fact[i] : -inv_fact[i];
    }
    auto a = convolution(p, q);
    a.resize(n + 1);
    for (int r = 0; r <= n; ++r) a[r] *= fact[r];
    return a;
}

mint generalized_inclusion_exclusion(const vector<mint>& f, const vector<mint>& b) {
    auto a = inverse_binomial_transform(b);
    mint ans = 0;
    for (int r = 0; r < (int)f.size(); ++r) ans += a[r] * f[r];
    return ans;
}
```

3.1 節の文字列を、隣り合う文字が等しい箇所の数で分類する場合の使用例を示す.

```cpp title="example.cpp"
vector<mint> f = {81, 81, 27, 3};
cout << generalized_inclusion_exclusion(f, {0, 0, 1, 1}).val() << '\n'; // 2 箇所以上 → 21
cout << generalized_inclusion_exclusion(f, {0, 0, 1, 0}).val() << '\n'; // ちょうど 2 箇所 → 18
```

## 6. 参考資料

- [連載 しょぼんコーダー 6 一般化された包除原理と二項変換 - しょぼんブログ](https://shobon2019.hatenablog.com/entry/2023/07/13/015052)（要素ごとの寄与から係数を決める方法、二項変換と逆変換、畳み込みによる高速化）
- [母関数を使った式変形](../../math/combinatorial-identities/)（6.1 節、二項係数を掛けた畳み込み）
- [畳み込み](../../fps/convolution/)（AC Library の `convolution` の使い方と制約）
