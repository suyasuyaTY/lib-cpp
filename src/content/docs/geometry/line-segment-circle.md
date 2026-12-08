---
title: "直線・線分・円"
status: verified
sidebar:
  order: 2
---
## 1. 概要

:::note[問題]
平面上の点・直線・線分・円が与えられる. 次の問題を解け.

- 点から直線に下ろした垂線の足、点と直線・線分の距離、2 線分の距離を求めよ.
- 2 線分が共有点をもつか判定せよ.
- 直線と直線、直線と円、円と円、線分と線分の交点を求めよ.
:::

点・直線・線分を扱うライブラリ `point<T>`, `line<T>`, `segment<T>` の機能と、3 つの構造体を組み合わせて交点を求める方法をまとめる. 円は中心の `point<T>` と半径の組で扱う.

## 2. 前提知識

- [外積・内積](../../geometry/dot-cross-product/): 外積・内積の定義と図形的な意味（3 章）、3 点の向き $\operatorname{ccw}(A,B,C)$（4 章）.

## 3. ライブラリ

### 3.1. 型と使い分け

座標の型 `T` をテンプレート引数にとる.

- `long long`: 誤差なく扱いたいとき. 判定は $0$ との比較で行う. 座標の絶対値が $10^9$ 以下なら、外積・内積は `long long` に収まる.
- `long double`: 二分探索で答えを求めるときなど、誤差が生じても構わないとき. 判定は $|x|\le$ `EPS` を $0$ とみなして行う.

交点・垂線の足・距離のように整数にならない値は、`T` によらず `long double` や `point<long double>` で返す.

### 3.2. Point（点・ベクトル）

| 書き方 | 意味 |
| --- | --- |
| `p + q`, `p - q`, `-p`, `p * k`, `p / k` | 和・差・符号反転・スカラー倍・スカラーでの割り算 |
| `p == q`, `p < q` | 一致と $(x,y)$ の辞書順（`sort` や `set` に使える） |
| `a.dot(b)`, `a.cross(b)` | 内積 $\boldsymbol a\cdot\boldsymbol b$、外積 $\boldsymbol a\times\boldsymbol b$ |
| `a.norm()`, `a.abs()`, `a.arg()` | 長さの 2 乗、長さ、偏角 |
| `a.rot90()`, `a.rotate(t)` | 原点を中心に反時計回りに 90° / $t$ 回転した点 |
| `cross(A, B, C)`, `ccw(A, B, C)` | $\overrightarrow{AB}\times\overrightarrow{AC}$、3 点の向き |

### 3.3. Line（直線）

直線を、通る相異なる 2 点 $a,b$ で持つ. 直線上の点は方向ベクトル $\boldsymbol d$ と実数 $t$ を使って $a+t\boldsymbol d$ と表せる.

| 書き方 | 意味 |
| --- | --- |
| `line<T>(a, b)` | 2 点 $a,b$ を通る直線 |
| `line<T>::from_direction(p, d)` | 点 $p$ を通り、方向ベクトルが $\boldsymbol d$ の直線 |
| `line<T>::from_normal(p, n)` | 点 $p$ を通り、ベクトル $\boldsymbol n$ に垂直な直線 |
| `line<T>::from_equation(A, B, C)` | 方程式 $Ax+By+C=0$ の直線（`T` は浮動小数点数） |
| `l.dir()`, `l.equation()` | 正規化した方向ベクトル、方程式の係数 `{A, B, C}` |
| `l.side(p)`, `l.contains(p)` | 点 $p$ が `dir()` の向きに見て左なら $+1$、右なら $-1$、直線上なら $0$ / 直線上にあるか |
| `l.is_parallel(m)`, `l.is_orthogonal(m)`, `l.intersects(m)` | 平行（一致を含む）か、垂直か、共有点をもつか |
| `l.projection(p)`, `l.reflection(p)` | 点 $p$ から下ろした垂線の足、線対称な点 |
| `l.distance(p)`, `l.distance(m)` | 点 $p$ / 直線 $m$ との距離 |

点 $p$ を通り直線 $l$ に平行な直線は `from_direction(p, l.dir())`、垂直な直線は `from_normal(p, l.dir())` で作れる.

`T` が整数なら、`equation()` は係数を $\gcd(|A|,|B|,|C|)=1$ かつ「$A>0$、または $A=0$ かつ $B>0$」に正規化して返す. 同じ直線は同じ 3 つ組になるので、戻り値を `set` のキーにすると直線の重複を除ける.

### 3.4. Segment（線分）

線分を端点 $a,b$（$a\ne b$）で持つ.

| 書き方 | 意味 |
| --- | --- |
| `segment<T>(a, b)` | 端点 $a,b$ の線分 |
| `s.to_line()`, `s.vec()`, `s.length()` | 線分を含む直線、ベクトル $b-a$、長さ |
| `s.contains(p)` | 点 $p$ が線分上にあるか（端点を含む） |
| `s.intersects(t)`, `s.intersects(l)` | 線分 $t$ / 直線 $l$ と共有点をもつか（端点を含む） |
| `s.distance(p)`, `s.distance(t)`, `s.distance(l)` | 点 $p$ / 線分 $t$ / 直線 $l$ との距離 |

共有点の判定と距離の求め方は 4.2〜4.4 節で説明する.

## 4. 実用例

交点・垂線の足・距離はどれも `long double` や `point<long double>` で返す. 交点を求める関数は 6.4 節にまとめる.

### 4.1. 垂線の足と点と直線の距離

:::note[問題]
直線 $l$ と点 $p$ が与えられる. $p$ から $l$ に下ろした垂線の足、$l$ に関して $p$ と線対称な点、$p$ と $l$ の距離を求めよ.
:::

点 $a$ を通り方向ベクトルが $\boldsymbol d$ の直線 $l$ と、点 $p$ を考える（図 1）. $p$ から $l$ に下ろした垂線の足を $H=a+t\boldsymbol d$ とおくと、$\overrightarrow{Hp}$ は $\boldsymbol d$ と垂直なので

$$
(p-a-t\boldsymbol d)\cdot\boldsymbol d=0
\quad\Longrightarrow\quad
t=\frac{(p-a)\cdot\boldsymbol d}{|\boldsymbol d|^2},\qquad
H=a+\frac{(p-a)\cdot\boldsymbol d}{|\boldsymbol d|^2}\,\boldsymbol d
$$

である. $l$ に関して $p$ と線対称な点 $p'$ は、$H$ が $p$ と $p'$ の中点なので $p'=2H-p$ である.

点 $p$ と $l$ の距離 $|\overrightarrow{Hp}|$ は、$\boldsymbol d$ と $p-a$ が張る平行四辺形の高さに等しい. 平行四辺形の面積は $|\boldsymbol d\times(p-a)|$、底辺の長さは $|\boldsymbol d|$ なので

$$
\operatorname{dist}(p,l)=\frac{|\boldsymbol d\times(p-a)|}{|\boldsymbol d|}
$$

である. 2 直線 $l,m$ の距離は、平行なら $m$ 上の 1 点と $l$ の距離、平行でなければ $0$ である.

<svg viewBox="0 0 480 240" role="img" aria-label="図 1: 点 p から直線 l に下ろした垂線の足 H と、l に関して p と線対称な点 p'. 直線 l は点 a と方向ベクトル d で表す" class="geo-figure">
  <defs>
    <marker id="lsc-arrow1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
    </marker>
  </defs>
  <rect x="0.5" y="0.5" width="479" height="239" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <line x1="40" y1="180" x2="440" y2="100" stroke="currentColor" stroke-width="1.6" />
  <line x1="80" y1="172" x2="157" y2="156.6" stroke="currentColor" stroke-width="2.4" marker-end="url(#lsc-arrow1)" />
  <line x1="300" y1="50" x2="315" y2="125" class="geo-accent" stroke-width="2.4" />
  <line x1="315" y1="125" x2="330" y2="200" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 4" />
  <line x1="80" y1="172" x2="300" y2="50" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 4" stroke-opacity="0.7" />
  <polyline points="305.2,127 303.2,117.2 313,115.2" fill="none" stroke="currentColor" stroke-width="1.2" />
  <g fill="currentColor">
    <circle cx="80" cy="172" r="4" />
    <circle cx="300" cy="50" r="4" />
    <circle cx="315" cy="125" r="4" />
  </g>
  <circle cx="330" cy="200" r="4" fill="none" stroke="currentColor" stroke-width="1.6" />
  <g fill="currentColor" font-size="17" font-family="serif" font-style="italic">
    <text x="70" y="196">a</text>
    <text x="306" y="44">p</text>
    <text x="322" y="146">H</text>
    <text x="338" y="214">p′</text>
    <text x="420" y="94">l</text>
  </g>
  <text x="114" y="152" fill="currentColor" font-size="17" font-family="serif" font-weight="bold">d</text>
</svg>

```cpp
line<long long> l(point<long long>(0, 0), point<long long>(4, 2));
point<long double> H = l.projection(point<long long>(1, 3));   // (2, 1)
point<long double> P = l.reflection(point<long long>(1, 3));   // (3, -1)
long double dist = l.distance(point<long long>(1, 3));         // √5
```

### 4.2. 点と線分の距離

:::note[問題]
線分 $AB$ と点 $p$ が与えられる. $p$ と線分 $AB$ の距離を求めよ.
:::

線分 $AB$ 上の点は $A+t\overrightarrow{AB}$（$0\le t\le1$）と表せる. 点 $p$ との距離の 2 乗 $|p-A-t\overrightarrow{AB}|^2$ は $t$ の下に凸な 2 次関数で、4.1 節の垂線の足に対応する $t^\ast=\dfrac{\overrightarrow{Ap}\cdot\overrightarrow{AB}}{|\overrightarrow{AB}|^2}$ で最小になる. よって $[0,1]$ での最小値は、$t^\ast$ を区間 $[0,1]$ に収めた点でとる（図 2）.

$t^\ast<0$ は $\overrightarrow{Ap}\cdot\overrightarrow{AB}<0$ と、$t^\ast>1$ は $\overrightarrow{Bp}\cdot\overrightarrow{AB}>0$ と同値なので、割り算をせずに場合分けできる.

| 条件 | 最も近い点 | 距離 |
| --- | --- | --- |
| $\overrightarrow{Ap}\cdot\overrightarrow{AB}<0$ | $A$ | $\lvert\overrightarrow{Ap}\rvert$ |
| $\overrightarrow{Bp}\cdot\overrightarrow{AB}>0$ | $B$ | $\lvert\overrightarrow{Bp}\rvert$ |
| それ以外 | 垂線の足 | 点 $p$ と直線 $AB$ の距離（4.1 節） |

<svg viewBox="0 0 480 230" role="img" aria-label="図 2: 点と線分 AB の距離. 点 p1 は A の外側にあり A が最も近い. 点 p2 は線分の真上にあり垂線の足 H が最も近い. 点 p3 は B の外側にあり B が最も近い" class="geo-figure">
  <rect x="0.5" y="0.5" width="479" height="229" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <rect x="160" y="1" width="160" height="228" class="geo-accent-fill" />
  <line x1="160" y1="10" x2="160" y2="220" stroke="currentColor" stroke-width="1" stroke-dasharray="3 4" stroke-opacity="0.6" />
  <line x1="320" y1="10" x2="320" y2="220" stroke="currentColor" stroke-width="1" stroke-dasharray="3 4" stroke-opacity="0.6" />
  <line x1="160" y1="130" x2="320" y2="130" stroke="currentColor" stroke-width="2.4" />
  <g class="geo-accent" stroke-width="2">
    <line x1="70" y1="60" x2="160" y2="130" />
    <line x1="240" y1="50" x2="240" y2="130" />
    <line x1="400" y1="190" x2="320" y2="130" />
  </g>
  <polyline points="240,120 250,120 250,130" fill="none" stroke="currentColor" stroke-width="1.2" />
  <g fill="currentColor">
    <circle cx="160" cy="130" r="4" />
    <circle cx="320" cy="130" r="4" />
    <circle cx="70" cy="60" r="4" />
    <circle cx="240" cy="50" r="4" />
    <circle cx="400" cy="190" r="4" />
  </g>
  <g fill="currentColor" font-size="17" font-family="serif" font-style="italic">
    <text x="140" y="150">A</text>
    <text x="326" y="150">B</text>
    <text x="245" y="152">H</text>
    <text x="52" y="54">p<tspan font-size="12" dy="4">1</tspan></text>
    <text x="248" y="48">p<tspan font-size="12" dy="4">2</tspan></text>
    <text x="408" y="206">p<tspan font-size="12" dy="4">3</tspan></text>
  </g>
  <g fill="currentColor" font-size="13" text-anchor="middle">
    <text x="80" y="215">t &lt; 0</text>
    <text x="240" y="215">0 ≤ t ≤ 1</text>
    <text x="400" y="120">t &gt; 1</text>
  </g>
</svg>

```cpp
segment<long long> s(point<long long>(0, 0), point<long long>(4, 0));
long double d1 = s.distance(point<long long>(-3, 4));  // 5 (A が最も近い)
long double d2 = s.distance(point<long long>(2, 3));   // 3 (垂線の足が最も近い)
```

### 4.3. 線分の交差判定

:::note[問題]
線分 $AB$ と線分 $CD$ が与えられる. 線分 $AB$ と線分 $CD$ が共有点をもつか判定せよ.
:::

線分 $AB$ と線分 $CD$ が共有点をもつことは、次の条件と同値である. $\operatorname{ccw}$ の値の付け方は [外積・内積](../../geometry/dot-cross-product/) の 4.2 節のとおりである.

$$
\operatorname{ccw}(A,B,C)\cdot\operatorname{ccw}(A,B,D)\le0\ \text{かつ}\ \operatorname{ccw}(C,D,A)\cdot\operatorname{ccw}(C,D,B)\le0
$$

1 つ目の条件は「$C$ と $D$ が直線 $AB$ の同じ側に真に分かれていない」ことを、2 つ目の条件は「$A$ と $B$ が直線 $CD$ の同じ側に真に分かれていない」ことを表す. 4 点が同一直線上にあるときは、$\operatorname{ccw}$ の値 $\pm2$ によって、線分どうしが離れているかどうかも区別できる.

直線 $l$（$a+t\boldsymbol d$）と線分 $AB$ が共有点をもつ条件は、`l.side(A) * l.side(B) <= 0`、つまり $A$ と $B$ が $l$ に対して真に同じ側にはないことである. 

```cpp
segment<long long> s(point<long long>(0, 0), point<long long>(2, 2));
segment<long long> t(point<long long>(0, 2), point<long long>(2, 0));
bool b = s.intersects(t);  // true
```

### 4.4. 2 線分の距離

:::note[問題]
線分 $AB$ と線分 $CD$ が与えられる. 線分 $AB$ と線分 $CD$ の距離を求めよ.
:::

2 線分 $AB$, $CD$ の距離は、共有点をもつ（4.3 節）なら $0$ で、もたなければ次の 4 つの値の最小値である. ここで $\operatorname{dist}(P,XY)$ は点 $P$ と線分 $XY$ の距離（4.2 節）である.

$$
\min\bigl(\operatorname{dist}(A,CD),\ \operatorname{dist}(B,CD),\ \operatorname{dist}(C,AB),\ \operatorname{dist}(D,AB)\bigr)
$$

<details><summary>証明</summary>

$X(u)=A+u\overrightarrow{AB}$, $Y(v)=C+v\overrightarrow{CD}$ とし、$[0,1]^2$ 上の $F(u,v)=|X(u)-Y(v)|^2$ の最小値を考える. 最小値をとる点が $0<u<1$, $0<v<1$ を満たすとすると、偏微分が $0$ なので $\boldsymbol w=X(u)-Y(v)$ は $\overrightarrow{AB}$ とも $\overrightarrow{CD}$ とも直交する.

- $\overrightarrow{AB}$ と $\overrightarrow{CD}$ が平行でないとき、$\boldsymbol w=\boldsymbol 0$ となり、線分どうしが共有点をもたないことに反する.
- 平行なとき、$\overrightarrow{AB}=k\overrightarrow{CD}$ とおく. $(u,v)$ を $(u+\delta,v+k\delta)$ に動かしても $\boldsymbol w$ は変わらないので、$F$ の値を保ったまま $u,v$ の一方が $0$ か $1$ になるまで動かせる.

どちらの場合も、最小値は $u,v$ の一方が $0$ か $1$ の点でとれる.

</details>

直線 $l$ と線分 $AB$ の距離も同様に、共有点をもたなければ $\min(\operatorname{dist}(A,l),\operatorname{dist}(B,l))$ である.

```cpp
segment<long long> s(point<long long>(0, 0), point<long long>(2, 0));
segment<long long> t(point<long long>(3, 1), point<long long>(3, 5));
long double d = s.distance(t);  // √2
```

### 4.5. 直線と直線の交点

:::note[問題]
直線 $l$ と直線 $m$ が与えられる. $l$ と $m$ の交点を求めよ.
:::

直線 $l$ を $a+t\boldsymbol d$、直線 $m$ を $c+u\boldsymbol e$ と表し、交点を $X=a+t\boldsymbol d$ とおく（図 3）. $X$ が $m$ 上にあることは $\boldsymbol e\times(X-c)=0$ と同値なので、

$$
\boldsymbol e\times(a-c)+t\,(\boldsymbol e\times\boldsymbol d)=0
\quad\Longrightarrow\quad
t\,(\boldsymbol d\times\boldsymbol e)=(c-a)\times\boldsymbol e
$$

となる（外積の反対称性 $\boldsymbol e\times\boldsymbol d=-\boldsymbol d\times\boldsymbol e$ を使った）. $t$ の係数 $\boldsymbol d\times\boldsymbol e$ が $0$ かどうかで、交点の個数が決まる.

| 条件 | 交点 |
| --- | --- |
| $\boldsymbol d\times\boldsymbol e\ne0$ | 1 個. $X=a+\dfrac{(c-a)\times\boldsymbol e}{\boldsymbol d\times\boldsymbol e}\,\boldsymbol d$ |
| $\boldsymbol d\times\boldsymbol e=0$, $(c-a)\times\boldsymbol e\ne0$ | なし（平行で一致しない） |
| $\boldsymbol d\times\boldsymbol e=0$, $(c-a)\times\boldsymbol e=0$ | 無数（一致する） |

ライブラリでは、`l.is_parallel(m)` で平行かを調べ、平行でなければ `cross_point(l, m)` で交点を求める. 平行なときは、`l.contains(m.a)` なら一致する.

<svg viewBox="0 0 480 240" role="img" aria-label="図 3: 直線 l と直線 m の交点 X. l は点 a と方向ベクトル d、m は点 c と方向ベクトル e で表す" class="geo-figure">
  <defs>
    <marker id="lsc-arrow3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
    </marker>
  </defs>
  <rect x="0.5" y="0.5" width="479" height="239" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <line x1="40" y1="190" x2="440" y2="50" stroke="currentColor" stroke-width="1.6" />
  <line x1="60" y1="50" x2="440" y2="210" stroke="currentColor" stroke-width="1.6" />
  <g stroke="currentColor" stroke-width="2.4" marker-end="url(#lsc-arrow3)">
    <line x1="80" y1="176" x2="157" y2="149" />
    <line x1="100" y1="66.8" x2="177" y2="99.2" />
  </g>
  <g fill="currentColor">
    <circle cx="80" cy="176" r="4" />
    <circle cx="100" cy="66.8" r="4" />
  </g>
  <circle cx="232.5" cy="122.6" r="5.5" class="geo-accent" fill="none" stroke-width="2.4" />
  <g fill="currentColor" font-size="17" font-family="serif" font-style="italic">
    <text x="70" y="200">a</text>
    <text x="88" y="56">c</text>
    <text x="226" y="150">X</text>
    <text x="420" y="45">l</text>
    <text x="422" y="226">m</text>
  </g>
  <g fill="currentColor" font-size="17" font-family="serif" font-weight="bold">
    <text x="118" y="140">d</text>
    <text x="148" y="76">e</text>
  </g>
</svg>

```cpp
line<long long> l(point<long long>(0, 0), point<long long>(2, 2));
line<long long> m(point<long long>(0, 2), point<long long>(2, 0));
if (!l.is_parallel(m)) {
  point<long double> X = cross_point(l, m);  // (1, 1)
}
```

### 4.6. 直線と円の交点

:::note[問題]
中心 $c$・半径 $r$ の円と、直線 $l$ が与えられる. 円と $l$ の交点を求めよ.
:::

直線 $l$ を $a+t\boldsymbol d$ と表す（図 4）. $c$ から $l$ に下ろした垂線の足を $H$、$c$ と $l$ の距離を $\delta$ とする.

交点の個数は $\delta$ と $r$ の大小で決まる.

| 条件 | 交点 |
| --- | --- |
| $\delta>r$ | なし |
| $\delta=r$ | 1 個（接する） |
| $\delta<r$ | 2 個 |

$\boldsymbol u=\boldsymbol d/|\boldsymbol d|$ とし、$l$ 上の点を $P=H+h\boldsymbol u$（$h$ は実数）と書く. $\overrightarrow{cH}$ と $\boldsymbol u$ は垂直なので、三平方の定理から

$$
|P-c|^2=\delta^2+h^2
$$

である. $P$ が円周上にある条件 $|P-c|^2=r^2$ は $h^2=r^2-\delta^2$ となる. $r^2-\delta^2<0$ なら $h$ は存在せず、$r^2-\delta^2=0$ なら $h=0$ で交点は $H$ だけになり、$r^2-\delta^2>0$ なら交点は次の 2 個である.

$$
P=H\pm\sqrt{r^2-\delta^2}\,\boldsymbol u
$$

4.1 節より $\delta^2=\dfrac{(\boldsymbol d\times(c-a))^2}{|\boldsymbol d|^2}$ なので、$r^2-\delta^2$ は平方根をとらずに計算できる.

`cross_points(l, c, r)` は交点を `l.dir()` の向きに並べて返す. `T` が整数でも $r^2-\delta^2$ は `long double` で計算するので、接するかどうかの判定は `EPS` に左右される.

<svg viewBox="0 0 480 250" role="img" aria-label="図 4: 中心 c、半径 r の円と直線 l の交点. 垂線の足 H、距離 δ、H から交点までの距離 h" class="geo-figure">
  <rect x="0.5" y="0.5" width="479" height="249" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <circle cx="240" cy="120" r="80" class="geo-accent-fill" stroke="currentColor" stroke-width="1.6" />
  <line x1="40" y1="170" x2="440" y2="170" stroke="currentColor" stroke-width="1.6" />
  <line x1="240" y1="120" x2="240" y2="170" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 4" />
  <line x1="240" y1="120" x2="302.4" y2="170" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 4" />
  <line x1="177.6" y1="170" x2="302.4" y2="170" class="geo-accent" stroke-width="3" />
  <polyline points="240,160 250,160 250,170" fill="none" stroke="currentColor" stroke-width="1.2" />
  <g fill="currentColor">
    <circle cx="240" cy="120" r="4" />
    <circle cx="240" cy="170" r="4" />
  </g>
  <g class="geo-accent" fill="none" stroke-width="2.4">
    <circle cx="177.6" cy="170" r="5.5" />
    <circle cx="302.4" cy="170" r="5.5" />
  </g>
  <g fill="currentColor" font-size="17" font-family="serif" font-style="italic">
    <text x="225" y="115">c</text>
    <text x="233" y="192">H</text>
    <text x="222" y="150">δ</text>
    <text x="276" y="138">r</text>
    <text x="268" y="192">h</text>
    <text x="420" y="162">l</text>
  </g>
</svg>

```cpp
line<long double> l(point<long double>(-2, 1), point<long double>(2, 1));
auto ps = cross_points(l, point<long double>(0, 0), 2);  // (-√3, 1), (√3, 1)
```

### 4.7. 円と円の交点

:::note[問題]
中心 $c_1$・半径 $r_1$ の円と、中心 $c_2$・半径 $r_2$ の円が与えられる. 2 つの円の交点を求めよ.
:::

$\boldsymbol v=c_2-c_1$, $d=|\boldsymbol v|$ とする（図 5）.

交点の個数は $d$ と $r_1,r_2$ の関係で決まる.

| 条件 | 2 つの円の位置関係 | 交点 |
| --- | --- | --- |
| $d>r_1+r_2$ | 離れている | なし |
| $d=r_1+r_2$ | 外接する | 1 個 |
| $\lvert r_1-r_2\rvert<d<r_1+r_2$ | 2 点で交わる | 2 個 |
| $0<d=\lvert r_1-r_2\rvert$ | 内接する | 1 個 |
| $d<\lvert r_1-r_2\rvert$ | 一方が他方の内側にある | なし |
| $d=0$, $r_1=r_2$ | 一致する | 無数 |

`cross_points` は $d=0$（同心円）のとき空を返す. 以下では $d>0$ とする.

$\boldsymbol v$ を反時計回りに 90° 回転したベクトルを $\boldsymbol v^{\perp}$ とすると、$\boldsymbol v$ と $\boldsymbol v^{\perp}$ は直交し、長さはどちらも $d$ である. 交点を $P=c_1+\alpha\boldsymbol v+\beta\boldsymbol v^{\perp}$ と書き、$M=c_1+\alpha\boldsymbol v$ とする. 三角形 $c_1MP$ と三角形 $c_2MP$ は $M$ で直角で、$|c_1M|=|\alpha|d$, $|c_2M|=|1-\alpha|d$, $|MP|=|\beta|d$ なので、$P$ が 2 つの円周上にある条件は次の 2 式である.

$$
r_1^2=(\alpha d)^2+(\beta d)^2
$$

$$
r_2^2=(d-\alpha d)^2+(\beta d)^2
$$

1 つ目の式から 2 つ目の式を引くと $r_1^2-r_2^2=2\alpha d^2-d^2$ なので

$$
\alpha=\frac{d^2+r_1^2-r_2^2}{2d^2}
$$

である. 求めた $\alpha$ を 1 つ目の式に代入すると

$$
\beta^2=\frac{r_1^2}{d^2}-\alpha^2
$$

となる.

<svg viewBox="0 0 480 250" role="img" aria-label="図 5: 中心 c1 半径 r1 の円と中心 c2 半径 r2 の円の交点. 交点を結ぶ線分は直線 c1c2 と点 M で垂直に交わる" class="geo-figure">
  <rect x="0.5" y="0.5" width="479" height="249" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <circle cx="190" cy="125" r="90" class="geo-accent-fill" stroke="currentColor" stroke-width="1.6" />
  <circle cx="310" cy="125" r="70" class="geo-accent-fill" stroke="currentColor" stroke-width="1.6" />
  <line x1="190" y1="125" x2="310" y2="125" stroke="currentColor" stroke-width="1.6" />
  <line x1="263.3" y1="72.8" x2="263.3" y2="177.2" class="geo-accent" stroke-width="2.4" />
  <line x1="190" y1="125" x2="263.3" y2="72.8" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 4" />
  <line x1="310" y1="125" x2="263.3" y2="72.8" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 4" />
  <polyline points="263.3,115 273.3,115 273.3,125" fill="none" stroke="currentColor" stroke-width="1.2" />
  <g fill="currentColor">
    <circle cx="190" cy="125" r="4" />
    <circle cx="310" cy="125" r="4" />
    <circle cx="263.3" cy="125" r="4" />
  </g>
  <g class="geo-accent" fill="none" stroke-width="2.4">
    <circle cx="263.3" cy="72.8" r="5.5" />
    <circle cx="263.3" cy="177.2" r="5.5" />
  </g>
  <g fill="currentColor" font-size="17" font-family="serif" font-style="italic">
    <text x="168" y="145">c<tspan font-size="12" dy="4">1</tspan></text>
    <text x="316" y="145">c<tspan font-size="12" dy="4">2</tspan></text>
    <text x="248" y="145">M</text>
    <text x="268" y="102">βd</text>
    <text x="210" y="90">r<tspan font-size="12" dy="4">1</tspan></text>
    <text x="292" y="90">r<tspan font-size="12" dy="4">2</tspan></text>
  </g>
</svg>

```cpp
auto ps = cross_points(point<long long>(0, 0), 2, point<long long>(2, 0), 2);  // (1, -√3), (1, √3)
```

### 4.8. 線分の交点

:::note[問題]
線分 $s,t$ が与えられる. $s$ と $t$ の共有部分を求めよ.
:::

4.3 節の方法で $s,t$ が共有点をもつことを確かめたあと、2 つの場合に分ける（図 6）.

- $s,t$ を含む 2 直線が平行でないとき、共有点は 2 直線の交点（4.5 節）の 1 個である.
- 平行なとき、共有点をもつので 4 端点は同一直線上にあり、共有部分は線分（1 点のこともある）になる. 共有部分の端点は、4 端点のうち $s$ と $t$ の両方の上にある点である.

`cross_points(s, t)` は、共有点がなければ空、1 点で交わるならその点、同一直線上で重なるなら共有部分の両端の 2 点を返す.

<svg viewBox="0 0 480 220" role="img" aria-label="図 6: 左は 2 直線が平行でなく、線分 s と t が 1 点 X で交わる場合. 右は線分 s と t が同一直線上で重なり、共有部分の両端が P と Q の場合" class="geo-figure">
  <rect x="0.5" y="0.5" width="479" height="219" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <line x1="240" y1="10" x2="240" y2="210" stroke="currentColor" stroke-opacity="0.3" />
  <line x1="40" y1="180" x2="200" y2="60" stroke="currentColor" stroke-width="2" />
  <line x1="40" y1="70" x2="210" y2="190" stroke="currentColor" stroke-width="2" />
  <g fill="currentColor">
    <circle cx="40" cy="180" r="4" />
    <circle cx="200" cy="60" r="4" />
    <circle cx="40" cy="70" r="4" />
    <circle cx="210" cy="190" r="4" />
  </g>
  <circle cx="115.6" cy="123.3" r="5.5" class="geo-accent" fill="none" stroke-width="2.4" />
  <line x1="330" y1="110" x2="400" y2="110" class="geo-accent" stroke-width="10" stroke-opacity="0.35" />
  <line x1="265" y1="110" x2="400" y2="110" stroke="currentColor" stroke-width="2" />
  <line x1="330" y1="110" x2="455" y2="110" stroke="currentColor" stroke-width="2" stroke-dasharray="7 4" />
  <g fill="currentColor">
    <circle cx="265" cy="110" r="4" />
    <circle cx="455" cy="110" r="4" />
  </g>
  <g class="geo-accent" fill="none" stroke-width="2.4">
    <circle cx="330" cy="110" r="5.5" />
    <circle cx="400" cy="110" r="5.5" />
  </g>
  <g fill="currentColor" font-size="17" font-family="serif" font-style="italic">
    <text x="78" y="172">s</text>
    <text x="74" y="84">t</text>
    <text x="130" y="128">X</text>
    <text x="290" y="100">s</text>
    <text x="425" y="100">t</text>
    <text x="323" y="140">P</text>
    <text x="393" y="140">Q</text>
  </g>
  <g fill="currentColor" font-size="14" text-anchor="middle">
    <text x="120" y="208">1 点で交わる</text>
    <text x="360" y="180">同一直線上で重なる（実線が s、破線が t）</text>
  </g>
</svg>

```cpp
segment<long long> s(point<long long>(0, 0), point<long long>(4, 0));
segment<long long> t(point<long long>(2, 0), point<long long>(6, 0));
auto ps = cross_points(s, t);  // (2, 0), (4, 0)
```

## 5. 参考資料

- [直線・線分・円 - AtCoder Algorithm Lectures](https://info.atcoder.jp/entry/algorithm_lectures/line_segment_circle)（直線の表し方、交点、交差判定、垂線の足と距離、円との交点）
- [Basic Geometry - cp-algorithms](https://cp-algorithms.com/geometry/basic-geometry.html)（点の構造体と内積・外積）
- [Intersection of Segments - cp-algorithms](https://cp-algorithms.com/geometry/segments-intersection.html)（平行な線分の共有部分）
- [Circle-Line Intersection - cp-algorithms](https://cp-algorithms.com/geometry/circle-line-intersection.html)（直線と円の交点）
- [Circle-Circle Intersection - cp-algorithms](https://cp-algorithms.com/geometry/circle-circle-intersection.html)（円と円の交点）
- [AOJ CGL_1_A Projection](https://onlinejudge.u-aizu.ac.jp/problems/CGL_1_A) / [CGL_1_B Reflection](https://onlinejudge.u-aizu.ac.jp/problems/CGL_1_B) / [CGL_1_C Counter-Clockwise](https://onlinejudge.u-aizu.ac.jp/problems/CGL_1_C)（垂線の足・線対称な点・ccw の検証）
- [AOJ CGL_2_A Parallel/Orthogonal](https://onlinejudge.u-aizu.ac.jp/problems/CGL_2_A) / [CGL_2_B Intersection](https://onlinejudge.u-aizu.ac.jp/problems/CGL_2_B) / [CGL_2_C Cross Point](https://onlinejudge.u-aizu.ac.jp/problems/CGL_2_C) / [CGL_2_D Distance](https://onlinejudge.u-aizu.ac.jp/problems/CGL_2_D)（平行・垂直、交差判定、交点、2 線分の距離の検証）
- [AOJ CGL_7_D Cross Points of a Circle and a Line](https://onlinejudge.u-aizu.ac.jp/problems/CGL_7_D) / [CGL_7_E Cross Points of Circles](https://onlinejudge.u-aizu.ac.jp/problems/CGL_7_E)（直線と円・円と円の交点の検証）

## 6. コード

### 6.1. Point（3.1 節・3.2 節）

- `point<T>`: 点（ベクトル）. `cin >>` と `cout <<` は `x y` の順に読み書きする.
- `point<T>::EPS`, `point<T>::sgn(x)`: 許容誤差と、$x$ の符号. `T` が浮動小数点数なら $|x|\le$ `EPS` を $0$ とみなす.
- `ccw(A, B, C)`: $+1$: 反時計回り, $-1$: 時計回り, $+2$: $C\to A\to B$ の順に一直線上, $-2$: $A\to B\to C$ の順に一直線上, $0$: $C$ が線分 $AB$ 上. $A\ne B$ とする.

```cpp title="point.cpp"
// 点 (ベクトル)
template <class T>
struct point {
  static constexpr long double EPS = 1e-10;

  // x の符号. T が浮動小数点数なら |x| <= EPS を 0 とみなす
  static int sgn(T x) {
    if constexpr (is_floating_point_v<T>) return x < -EPS ? -1 : (x > EPS ? 1 : 0);
    else return (x > 0) - (x < 0);
  }

  T x, y;

  point(T x = 0, T y = 0) : x(x), y(y) {}
  template <class U>
  explicit point(const point<U> &p) : x(p.x), y(p.y) {}

  point operator+(const point &p) const { return point(x + p.x, y + p.y); }
  point operator-(const point &p) const { return point(x - p.x, y - p.y); }
  point operator-() const { return point(-x, -y); }
  point operator*(T k) const { return point(x * k, y * k); }
  point operator/(T k) const { return point(x / k, y / k); }
  point &operator+=(const point &p) { return *this = *this + p; }
  point &operator-=(const point &p) { return *this = *this - p; }

  // 一致と (x, y) の辞書順. 浮動小数点数なら差が EPS 以下の座標を等しいとみなす
  bool operator==(const point &p) const { return sgn(x - p.x) == 0 && sgn(y - p.y) == 0; }
  bool operator!=(const point &p) const { return !(*this == p); }
  bool operator<(const point &p) const { return tie(x, y) < tie(p.x, p.y); }

  T dot(const point &p) const { return x * p.x + y * p.y; }
  T cross(const point &p) const { return x * p.y - y * p.x; }
  T norm() const { return x * x + y * y; }  // 長さの 2 乗
  long double abs() const { return hypotl(x, y); }
  long double arg() const { return atan2l(y, x); }  // 偏角 (-π, π]

  // 原点を中心に反時計回りに 90 度回転
  point rot90() const { return point(-y, x); }
  // 原点を中心に反時計回りに t 回転
  point<long double> rotate(long double t) const {
    long double c = cosl(t), s = sinl(t);
    return point<long double>(c * x - s * y, s * x + c * y);
  }

  friend istream &operator>>(istream &is, point &p) { return is >> p.x >> p.y; }
  friend ostream &operator<<(ostream &os, const point &p) { return os << p.x << ' ' << p.y; }
};

// AB と AC の外積. 正なら A→B→C は反時計回り
template <class T>
T cross(const point<T> &A, const point<T> &B, const point<T> &C) { return (B - A).cross(C - A); }

// +1: 反時計回り, -1: 時計回り,
// +2: C→A→B の順に一直線上, -2: A→B→C の順に一直線上, 0: C が線分 AB 上
template <class T>
int ccw(const point<T> &A, const point<T> &B, const point<T> &C) {
  point<T> b = B - A, c = C - A;
  int s = point<T>::sgn(b.cross(c));
  if (s != 0) return s;
  if (point<T>::sgn(b.dot(c)) < 0) return +2;
  if (point<T>::sgn(b.norm() - c.norm()) < 0) return -2;
  return 0;
}
```

### 6.2. Line（3.3 節）

- `line<T>`: 直線. 機能は 3.3 節の表のとおり.

```cpp title="line.cpp"
// 相異なる 2 点 a, b を通る直線
template <class T>
struct line {
  point<T> a, b;

  line() {}
  line(const point<T> &a, const point<T> &b) : a(a), b(b) {}

  // 点 p を通り, 方向ベクトルが d の直線 (d != 0)
  static line from_direction(const point<T> &p, const point<T> &d) { return line(p, p + d); }
  // 点 p を通り, ベクトル n に垂直な直線 (n != 0)
  static line from_normal(const point<T> &p, const point<T> &n) { return line(p, p + n.rot90()); }
  // 直線 A x + B y + C = 0. (A, B) != (0, 0). T は浮動小数点数
  static line from_equation(T A, T B, T C) {
    static_assert(is_floating_point_v<T>);
    if (std::abs(A) < std::abs(B)) return line(point<T>(0, -C / B), point<T>(1, -(A + C) / B));
    return line(point<T>(-C / A, 0), point<T>(-(B + C) / A, 1));
  }

  // 方向ベクトル {dx, dy}. T が整数なら gcd(|dx|, |dy|) = 1, 浮動小数点数なら長さ 1 で,
  // dx > 0 または (dx = 0 かつ dy > 0) に正規化する
  point<T> dir() const {
    point<T> d = b - a;
    if constexpr (is_integral_v<T>) d = d / gcd(d.x, d.y);
    else d = d / d.abs();
    if (point<T>::sgn(d.x) < 0 || (point<T>::sgn(d.x) == 0 && d.y < 0)) d = -d;
    return d;
  }

  // 方程式 A x + B y + C = 0 の係数 {A, B, C}.
  // T が整数なら gcd(|A|, |B|, |C|) = 1 で, A > 0 または (A = 0 かつ B > 0) に正規化する
  array<T, 3> equation() const {
    T A = a.y - b.y, B = b.x - a.x, C = a.x * b.y - a.y * b.x;
    if constexpr (is_integral_v<T>) {
      T g = gcd(gcd(A, B), C);
      A /= g, B /= g, C /= g;
      if (A < 0 || (A == 0 && B < 0)) A = -A, B = -B, C = -C;
    }
    return {A, B, C};
  }

  // 点 p が dir() の向きに見て左側なら +1, 右側なら -1, 直線上なら 0
  int side(const point<T> &p) const { return point<T>::sgn(dir().cross(p - a)); }
  bool contains(const point<T> &p) const { return side(p) == 0; }

  // 平行か (一致を含む) / 垂直か / 共有点をもつか
  bool is_parallel(const line &l) const { return point<T>::sgn(dir().cross(l.dir())) == 0; }
  bool is_orthogonal(const line &l) const { return point<T>::sgn(dir().dot(l.dir())) == 0; }
  bool intersects(const line &l) const { return !is_parallel(l) || contains(l.a); }

  // 点 p から下ろした垂線の足
  point<long double> projection(const point<T> &p) const {
    point<T> d = dir();
    long double t = (long double)(p - a).dot(d) / d.norm();
    return point<long double>(a) + point<long double>(d) * t;
  }
  // 直線に関して p と線対称な点
  point<long double> reflection(const point<T> &p) const {
    return projection(p) * 2 - point<long double>(p);
  }

  // 点 p / 直線 l との距離
  long double distance(const point<T> &p) const {
    return std::abs((long double)dir().cross(p - a)) / dir().abs();
  }
  long double distance(const line &l) const { return is_parallel(l) ? distance(l.a) : 0; }
};
```

### 6.3. Segment（3.4 節）

- `segment<T>`: 線分. 機能は 3.4 節の表のとおり. 6.2 節の `line` を使う.

```cpp title="segment.cpp"
// 端点 a, b の線分 (a != b)
template <class T>
struct segment {
  point<T> a, b;

  segment() {}
  segment(const point<T> &a, const point<T> &b) : a(a), b(b) {}

  // 線分を含む直線 / a から b へのベクトル / 長さ
  line<T> to_line() const { return line<T>(a, b); }
  point<T> vec() const { return b - a; }
  long double length() const { return vec().abs(); }

  // 点 p が線分上にあるか (端点を含む)
  bool contains(const point<T> &p) const { return ccw(a, b, p) == 0; }

  // 線分 s / 直線 l と共有点をもつか (端点を含む)
  bool intersects(const segment &s) const {
    return ccw(a, b, s.a) * ccw(a, b, s.b) <= 0 && ccw(s.a, s.b, a) * ccw(s.a, s.b, b) <= 0;
  }
  bool intersects(const line<T> &l) const { return l.side(a) * l.side(b) <= 0; }

  // 点 p / 線分 s / 直線 l との距離
  long double distance(const point<T> &p) const {
    if (point<T>::sgn((p - a).dot(vec())) < 0) return (p - a).abs();
    if (point<T>::sgn((p - b).dot(vec())) > 0) return (p - b).abs();
    return to_line().distance(p);
  }
  long double distance(const segment &s) const {
    if (intersects(s)) return 0;
    return min({distance(s.a), distance(s.b), s.distance(a), s.distance(b)});
  }
  long double distance(const line<T> &l) const {
    if (intersects(l)) return 0;
    return min(l.distance(a), l.distance(b));
  }
};
```

### 6.4. 交点（4 章）

- `cross_point(l, m)`: 直線 $l$ と直線 $m$ の交点. $l$ と $m$ は平行でないとする.
- `cross_points(l, c, r)`: 直線 $l$ と円（中心 $c$, 半径 $r$）の交点を、`l.dir()` の向きに並べて返す（0〜2 個）.
- `cross_points(c1, r1, c2, r2)`: 2 つの円の交点（0〜2 個）. 同心円なら空.
- `cross_points(s, t)`: 線分 $s$ と線分 $t$ の共有部分. 共有点がなければ空、1 点ならその点、重なるなら共有部分の両端の 2 点.

```cpp title="cross_point.cpp"
// 直線 l と直線 m の交点. l と m は平行でないこと
template <class T>
point<long double> cross_point(const line<T> &l, const line<T> &m) {
  point<T> d = l.dir(), e = m.dir();
  long double t = (long double)(m.a - l.a).cross(e) / d.cross(e);
  return point<long double>(l.a) + point<long double>(d) * t;
}

// 直線 l と円 (中心 c, 半径 r) の交点. l.dir() の向きに並べて返す
template <class T>
vector<point<long double>> cross_points(const line<T> &l, const point<T> &c, long double r) {
  using P = point<long double>;
  point<T> d = l.dir();
  long double cr = d.cross(c - l.a);
  long double h2 = r * r - cr * cr / d.norm();  // 交点と垂線の足の距離の 2 乗
  if (P::sgn(h2) < 0) return {};
  P H = l.projection(c);
  if (P::sgn(h2) == 0) return {H};
  P e = P(d) * (sqrtl(h2) / d.abs());
  return {H - e, H + e};
}

// 円 (中心 c1, 半径 r1) と円 (中心 c2, 半径 r2) の交点. c1 から c2 を見て右, 左の順に返す
// 同心円なら空
template <class T>
vector<point<long double>> cross_points(const point<T> &c1, long double r1, const point<T> &c2, long double r2) {
  using P = point<long double>;
  long double d2 = (c2 - c1).norm();
  long double s = (r1 + r2) * (r1 + r2), t = (r1 - r2) * (r1 - r2);
  if (P::sgn(d2) == 0 || P::sgn(d2 - s) > 0 || P::sgn(d2 - t) < 0) return {};
  P v(c2 - c1);
  long double a = (d2 + r1 * r1 - r2 * r2) / (2 * d2);  // 交点を結ぶ線分と直線 c1c2 の交点 M = c1 + a v
  P M = P(c1) + v * a;
  if (P::sgn(d2 - s) == 0 || P::sgn(d2 - t) == 0) return {M};
  P e = v.rot90() * sqrtl(max((long double)0, r1 * r1 / d2 - a * a));
  return {M - e, M + e};
}

// 線分 s と線分 t の共有部分. 共有点がなければ空, 1 点ならその点,
// 同一直線上で重なるなら共有部分の両端 2 点を返す
template <class T>
vector<point<long double>> cross_points(const segment<T> &s, const segment<T> &t) {
  if (!s.intersects(t)) return {};
  if (!s.to_line().is_parallel(t.to_line())) return {cross_point(s.to_line(), t.to_line())};
  vector<point<T>> ps;
  for (auto &p : {s.a, s.b}) if (t.contains(p)) ps.push_back(p);
  for (auto &p : {t.a, t.b}) if (s.contains(p)) ps.push_back(p);
  ranges::sort(ps, less{});  // point は < しか持たないので less{} を渡す
  ps.erase(ranges::unique(ps).begin(), ps.end());
  vector<point<long double>> res;
  for (auto &p : ps) res.push_back(point<long double>(p));
  return res;
}
```
