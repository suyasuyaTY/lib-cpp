---
title: "外積・内積"
status: verified
category: basic
tags: [ベクトル]
sidebar:
  order: 1
---
## 1. 概要

:::note[問題]
次の問題を解け.

- 平面上の 3 点 $A,B,C$ が与えられる. $A\to B\to C$ が反時計回りか時計回りか一直線上かを判定せよ.
- 平面上の多角形が与えられる. 多角形の面積と、頂点の並びが反時計回りか時計回りかを求めよ.
- 平面上の多角形と点 $Q$ が与えられる. $Q$ が多角形の内部・境界・外部のどこにあるかを判定せよ.
:::

平面ベクトルの**内積**と**外積**の定義と図形的な意味をまとめる. 平面幾何の判定の多くは、内積と外積の符号に帰着できる.
外積を使う判定として、問題の 3 つの判定もまとめる.

座標が整数なら、どの判定も加減算と乗算だけで行えるので誤差が出ない.

## 2. 前提知識

- 平面ベクトルの成分表示.

## 3. 内積と外積

### 3.1. 定義

平面ベクトル $\boldsymbol a=(a_x,a_y)$, $\boldsymbol b=(b_x,b_y)$ の**内積**と**外積**を

$$
\boldsymbol a\cdot\boldsymbol b=a_xb_x+a_yb_y,\qquad
\boldsymbol a\times\boldsymbol b=a_xb_y-a_yb_x
$$

と定める. 外積は 3 次元の外積の $z$ 成分にあたる値で、平面ではスカラーとして扱う.
次の性質が成り立つ.

- 内積は対称: $\boldsymbol b\cdot\boldsymbol a=\boldsymbol a\cdot\boldsymbol b$. 特に $\boldsymbol a\cdot\boldsymbol a=|\boldsymbol a|^2$.
- 外積は反対称: $\boldsymbol b\times\boldsymbol a=-(\boldsymbol a\times\boldsymbol b)$. 特に $\boldsymbol a\times\boldsymbol a=0$.
- どちらも双線形: $(\boldsymbol a+\boldsymbol a')\times\boldsymbol b=\boldsymbol a\times\boldsymbol b+\boldsymbol a'\times\boldsymbol b$, $(k\boldsymbol a)\times\boldsymbol b=k(\boldsymbol a\times\boldsymbol b)$（$\boldsymbol b$ についても、内積についても同様）.
- $\boldsymbol a$ を反時計回りに 90° 回転したベクトルを $\boldsymbol a^{\perp}=(-a_y,a_x)$ とすると、$\boldsymbol a\times\boldsymbol b=\boldsymbol a^{\perp}\cdot\boldsymbol b$ である.

### 3.2. 図形的な意味

$\boldsymbol a$ から $\boldsymbol b$ へ反時計回りに測った角を $\theta$ とすると

$$
\boldsymbol a\cdot\boldsymbol b=|\boldsymbol a||\boldsymbol b|\cos\theta,\qquad
\boldsymbol a\times\boldsymbol b=|\boldsymbol a||\boldsymbol b|\sin\theta
$$

となる. 内積の式から次の 2 つが分かる.

- 内積の符号から角の大きさが分かる. $\boldsymbol a\cdot\boldsymbol b>0$ なら $\boldsymbol a$ と $\boldsymbol b$ のなす角は鋭角、$=0$ なら直角（垂直）、$<0$ なら鈍角である.
- $\boldsymbol a\ne\boldsymbol 0$ のとき、$\dfrac{\boldsymbol a\cdot\boldsymbol b}{|\boldsymbol a|}$ は $\boldsymbol b$ を $\boldsymbol a$ の方向へ正射影した長さ（符号付き）である.

外積の式から次の 2 つが分かる.

- 外積の符号から向きが分かる. $\boldsymbol a\times\boldsymbol b>0$ のとき $\boldsymbol b$ は $\boldsymbol a$ の左側（反時計回りに $0<\theta<\pi$ 回した側）にあり、$\boldsymbol a\times\boldsymbol b<0$ のとき右側にある. $\boldsymbol a\times\boldsymbol b=0$ のとき $\boldsymbol a$ と $\boldsymbol b$ は平行（どちらかが零ベクトルの場合を含む）.
- 外積の絶対値から面積が分かる. $|\boldsymbol a\times\boldsymbol b|$ は $\boldsymbol a$ と $\boldsymbol b$ が張る平行四辺形の面積で、$|\boldsymbol a\times\boldsymbol b|/2$ が $\boldsymbol a$ と $\boldsymbol b$ が張る三角形の面積である. 符号まで含めた $\boldsymbol a\times\boldsymbol b$ を**符号付き面積**という.

<details><summary>証明</summary>

$\boldsymbol a=|\boldsymbol a|(\cos\alpha,\sin\alpha)$, $\boldsymbol b=|\boldsymbol b|(\cos\beta,\sin\beta)$ と書くと $\theta=\beta-\alpha$ で

$$
\boldsymbol a\times\boldsymbol b=|\boldsymbol a||\boldsymbol b|(\cos\alpha\sin\beta-\sin\alpha\cos\beta)=|\boldsymbol a||\boldsymbol b|\sin(\beta-\alpha)
$$

となる. 内積も同様に加法定理から $|\boldsymbol a||\boldsymbol b|\cos(\beta-\alpha)$ になる.
平行四辺形の面積は（底辺 $|\boldsymbol a|$）×（高さ $|\boldsymbol b||\sin\theta|$）なので $|\boldsymbol a\times\boldsymbol b|$ に等しい.

</details>

### 3.3. 値の大きさ

座標の絶対値が $M$ 以下の整数のとき、差ベクトルの成分は絶対値 $2M$ 以下なので、差ベクトルどうしの外積と内積の絶対値は $2\cdot(2M)^2=8M^2$ 以下である.
$M=10^9$ なら $8\times10^{18}<2^{63}\approx9.22\times10^{18}$ なので `long long` に収まる. ただし外積どうしをさらに掛ける計算（線分の交点など）は `__int128` が必要になる.

## 4. 3 点の向き（ccw）

### 4.1. 外積の符号による判定

:::note[問題]
平面上の 3 点 $A,B,C$ が与えられる. $A\to B\to C$ が左に曲がるか、右に曲がるか、一直線上かを判定せよ.
:::

3 点 $A,B,C$ について、$\overrightarrow{AB}\times\overrightarrow{AC}$ の符号で $A\to B\to C$ の曲がり方が分かる.

| $\overrightarrow{AB}\times\overrightarrow{AC}$ | $A\to B\to C$ | $C$ の位置 |
| --- | --- | --- |
| $>0$ | 左に曲がる（反時計回り） | 有向直線 $AB$ の左側 |
| $=0$ | 一直線上 | 直線 $AB$ 上 |
| $<0$ | 右に曲がる（時計回り） | 有向直線 $AB$ の右側 |

図 1 の左は $\overrightarrow{AB}\times\overrightarrow{AC}>0$（$C$ が有向直線 $AB$ の左側）、右は $\overrightarrow{AB}\times\overrightarrow{AC}<0$（$C$ が有向直線 $AB$ の右側）の例である.

<svg viewBox="0 0 480 230" role="img" aria-label="左: C が有向直線 AB の左側にあり A→B→C は反時計回り. 右: C が右側にあり A→B→C は時計回り" class="geo-figure">
  <defs>
    <marker id="ori-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
    </marker>
  </defs>
  <rect x="0.5" y="0.5" width="479" height="229" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <line x1="240" y1="10" x2="240" y2="220" stroke="currentColor" stroke-opacity="0.3" />
  <polygon points="40,150 190,150 120,50" class="geo-accent-fill" />
  <polygon points="280,80 430,80 360,180" class="geo-accent-fill" />
  <g fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#ori-arrow)">
    <line x1="40" y1="150" x2="186" y2="150" />
    <line x1="40" y1="150" x2="118" y2="54" />
    <line x1="280" y1="80" x2="426" y2="80" />
    <line x1="280" y1="80" x2="358" y2="176" />
  </g>
  <g fill="none" class="geo-accent" stroke-width="1.6" marker-end="url(#ori-arrow)">
    <path d="M 80,150 A 40,40 0 0 0 68.3,121.7" />
    <path d="M 320,80 A 40,40 0 0 1 308.3,108.3" />
  </g>
  <g fill="currentColor">
    <circle cx="40" cy="150" r="4" />
    <circle cx="190" cy="150" r="4" />
    <circle cx="120" cy="50" r="4" />
    <circle cx="280" cy="80" r="4" />
    <circle cx="430" cy="80" r="4" />
    <circle cx="360" cy="180" r="4" />
  </g>
  <g fill="currentColor" font-size="17" font-family="serif" font-style="italic">
    <text x="24" y="170">A</text>
    <text x="194" y="170">B</text>
    <text x="126" y="46">C</text>
    <text x="264" y="74">A</text>
    <text x="434" y="74">B</text>
    <text x="366" y="198">C</text>
  </g>
  <g fill="currentColor" font-size="14" text-anchor="middle">
    <text x="120" y="205">反時計回り（AB×AC &gt; 0）</text>
    <text x="360" y="40">時計回り（AB×AC &lt; 0）</text>
  </g>
</svg>

$\overrightarrow{AB}\times\overrightarrow{AC}$ は三角形 $ABC$ の符号付き面積の 2 倍でもあり、$A,B,C$ が反時計回りに並ぶとき正になる.
また、$A,B,C$ を巡回的に入れ替えても値は変わらず、2 点を入れ替えると符号が反転する.

### 4.2. 一直線上の場合の細分

:::note[問題]
平面上の 3 点 $A,B,C$（$A\ne B$）が与えられる. $C$ が有向直線 $AB$ の左側・右側、直線 $AB$ 上で $A$ の後ろ・線分 $AB$ 上・$B$ の先のどこにあるかを判定せよ.
:::

$\overrightarrow{AB}\times\overrightarrow{AC}=0$ のとき、$C$ が直線 $AB$ 上のどこにあるかを内積と長さで区別すると、線分の交差判定などで場合分けが楽になる.
$\boldsymbol b=\overrightarrow{AB}$, $\boldsymbol c=\overrightarrow{AC}$ とおき、$A\ne B$ とする.

| 条件 | $C$ の位置 | 戻り値 |
| --- | --- | --- |
| $\boldsymbol b\times\boldsymbol c>0$ | 左側（反時計回り） | $+1$ |
| $\boldsymbol b\times\boldsymbol c<0$ | 右側（時計回り） | $-1$ |
| $\boldsymbol b\times\boldsymbol c=0$, $\boldsymbol b\cdot\boldsymbol c<0$ | $C\to A\to B$ の順に並ぶ（$A$ の後ろ） | $+2$ |
| $\boldsymbol b\times\boldsymbol c=0$, $\lvert\boldsymbol b\rvert<\lvert\boldsymbol c\rvert$ | $A\to B\to C$ の順に並ぶ（$B$ の先） | $-2$ |
| それ以外 | 線分 $AB$ 上（端点を含む） | $0$ |

表の戻り値を $\operatorname{ccw}(A,B,C)$ と書く. 戻り値の付け方は AOJ CGL_1_C の `ccw` と同じである.

図 2 は $A,B$ を固定したときの $C$ の位置と $\operatorname{ccw}(A,B,C)$ の値である. 直線 $AB$ の上側（有向直線 $AB$ の左側）が $+1$、下側（右側）が $-1$ で、直線 $AB$ 上は $A$ の後ろ・線分 $AB$ 上・$B$ の先の 3 つに分かれる.

<svg viewBox="0 0 480 240" role="img" aria-label="A, B を固定したときの C の位置と ccw(A,B,C) の値. 左側 +1, 右側 -1, A の後ろ +2, 線分 AB 上 0, B の先 -2" class="geo-figure">
  <defs>
    <marker id="ori-arrow2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
    </marker>
  </defs>
  <rect x="0.5" y="0.5" width="479" height="239" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <rect x="1" y="1" width="478" height="119" class="geo-accent-fill" />
  <line x1="10" y1="120" x2="470" y2="120" stroke="currentColor" stroke-width="1.2" stroke-dasharray="5 4" stroke-opacity="0.7" />
  <line x1="170" y1="120" x2="306" y2="120" stroke="currentColor" stroke-width="2.2" marker-end="url(#ori-arrow2)" />
  <g fill="currentColor">
    <circle cx="170" cy="120" r="4.5" />
    <circle cx="310" cy="120" r="4.5" />
  </g>
  <g class="geo-accent" fill="none" stroke-width="2">
    <circle cx="240" cy="55" r="5" />
    <circle cx="240" cy="185" r="5" />
    <circle cx="80" cy="120" r="5" />
    <circle cx="245" cy="120" r="5" />
    <circle cx="400" cy="120" r="5" />
  </g>
  <g fill="currentColor" font-size="17" font-family="serif" font-style="italic">
    <text x="163" y="144">A</text>
    <text x="303" y="144">B</text>
  </g>
  <g fill="currentColor" font-size="15" text-anchor="middle">
    <text x="240" y="38">+1（左側）</text>
    <text x="240" y="214">−1（右側）</text>
    <text x="80" y="104">+2</text>
    <text x="80" y="146">A の後ろ</text>
    <text x="245" y="104">0</text>
    <text x="245" y="146">線分 AB 上</text>
    <text x="400" y="104">−2</text>
    <text x="400" y="146">B の先</text>
  </g>
</svg>

$\operatorname{ccw}$ を使った線分の交差判定は [直線・線分・円](../../geometry/line-segment-circle/) の 3.4 節にまとめる.

## 5. 多角形の面積と向き

### 5.1. 靴紐公式

:::note[問題]
単純多角形の頂点 $P_0,P_1,\dots,P_{n-1}$ が境界に沿った順に与えられる. 多角形の面積を求めよ.
:::

多角形の頂点を境界に沿って $P_0,P_1,\dots,P_{n-1}$ とし、$P_n=P_0$ とする. 自己交差しない多角形（単純多角形）の面積 $S$ は

$$
2S=\left|\sum_{i=0}^{n-1}P_i\times P_{i+1}\right|
$$

で求められる（**靴紐公式**, shoelace formula）. ここで $P_i\times P_{i+1}$ は位置ベクトルどうしの外積 $x_iy_{i+1}-y_ix_{i+1}$ である.
座標が整数なら $2S$ は整数になるので、$S$ ではなく $2S$ を整数で持つと誤差が出ない.

絶対値を外した和 $D=\sum_{i=0}^{n-1}P_i\times P_{i+1}$ を多角形の**符号付き面積の 2 倍**という.

<details><summary>証明</summary>

原点を $O$ とすると、$P_i\times P_{i+1}$ は三角形 $OP_iP_{i+1}$ の符号付き面積の 2 倍である.
平面上の点 $Q$（$O$ と多角形の辺の上にない点）を 1 つ固定し、三角形 $OP_iP_{i+1}$ が $Q$ を含むとき、三角形 $OP_iP_{i+1}$ の向きに応じて $+1$ か $-1$ を数える.
$O$ から $Q$ を通る半直線を考えると、三角形 $OP_iP_{i+1}$ が $Q$ を含むことと、辺 $P_iP_{i+1}$ がその半直線の $Q$ より先の部分と交わることは同値である. 交わる向きが反時計回りなら $+1$、時計回りなら $-1$ になる.
したがって、全三角形について足した値は、多角形の境界が $Q$ のまわりを反時計回りに回る回数（**回転数**, winding number）に等しい.

:::note[回転数]
多角形の境界の上にない点 $Q$ について、境界上の点 $P$ が境界を一周するあいだに、ベクトル $P-Q$ が $Q$ のまわりを反時計回りに正味何周するかを表す整数を、$Q$ の**回転数**という. 時計回りの回転は負として数える.
$Q$ から伸ばした半直線を境界が横切るたびに、$Q$ のまわりを反時計回りに横切るなら $+1$、時計回りに横切るなら $-1$ を足すと、合計は回転数に等しい.
:::

単純多角形の回転数は、頂点が反時計回りに並ぶとき内部の点で $1$、時計回りのとき $-1$、外部の点で $0$ である.
よって $D$ は、反時計回りのとき $2S$、時計回りのとき $-2S$ になる.

</details>

原点からの位置ベクトルではなく $P_0$ からの相対ベクトルで $\sum_{i=1}^{n-2}\overrightarrow{P_0P_i}\times\overrightarrow{P_0P_{i+1}}$ と計算しても同じ値になる（$P_0$ を原点に平行移動しただけ）. 各項の大きさが 3.3. の範囲に収まるので、$P_0$ からの相対ベクトルで計算する方がオーバーフローしにくい.

### 5.2. 頂点の並びの向き

:::note[問題]
単純多角形の頂点 $P_0,P_1,\dots,P_{n-1}$ が境界に沿った順に与えられる. 頂点の並びが反時計回りか時計回りかを判定せよ.
:::

5.1. の証明から、単純多角形について次が成り立つ.

| $D$ | 頂点の並び |
| --- | --- |
| $>0$ | 反時計回り |
| $<0$ | 時計回り |

時計回りで与えられた多角形は、頂点列を反転すれば反時計回りにできる.

凸多角形なら、連続する 3 頂点 $P_{i-1},P_i,P_{i+1}$ の ccw がすべて同じ符号になり、すべて正なら反時計回り、すべて負なら時計回りである. 凸でない多角形では ccw の符号が頂点ごとに変わるので、向きは $D$ の符号で判定する.

### 5.3. コード

[直線・線分・円](../../geometry/line-segment-circle/) の `point<T>`（3.2 節）を使う. 外積と $\operatorname{ccw}$（3 章・4 章）は `a.cross(b)`, `cross(A, B, C)`, `ccw(A, B, C)` として実装されている.

- `area2(P)`: 符号付き面積の 2 倍 $D$. 反時計回りなら正、時計回りなら負. 面積は `abs(area2(P)) / 2`.
- `is_ccw(P)`: 頂点が反時計回りに並んでいるか.

```cpp title="polygon_area.cpp"
// 符号付き面積の 2 倍. 反時計回りなら正
template <class T>
T area2(const vector<point<T>> &P) {
  int n = P.size();
  T res = 0;
  for (int i = 1; i + 1 < n; i++) res += cross(P[0], P[i], P[i + 1]);
  return res;
}

template <class T>
bool is_ccw(const vector<point<T>> &P) { return area2(P) > 0; }
```

## 6. 多角形の内部と外部

### 6.1. どちら側が内部か

:::note[問題]
頂点が反時計回りに並んだ凸多角形 $P_0,\dots,P_{n-1}$ と点 $Q$ が与えられる. $Q$ が凸多角形に含まれる（境界を含む）か判定せよ.
:::

単純多角形の頂点が反時計回りに並んでいるとき、各辺 $P_iP_{i+1}$ を $P_i$ から $P_{i+1}$ へ向かう有向線分と見ると、**内部はつねに進行方向の左側**にある. 時計回りなら右側にある.

凸多角形では、点 $Q$ が内部（境界を含む）にあることは、すべての辺について $Q$ が有向線分の左側（または辺を延長した直線上）にあることと同値である.
すなわち反時計回りの凸多角形について

$$
Q\ \text{が凸多角形に含まれる}\iff \text{すべての }i\text{ で }\overrightarrow{P_iP_{i+1}}\times\overrightarrow{P_iQ}\ge0
$$

である. 凸でない多角形では、ある辺の右側にあっても内部にあることがあるので、すべての辺の左側にあるという条件は使えない. 6.2. の方法を使う.

### 6.2. 点と多角形の包含判定（交差数）

:::note[問題]
凸とは限らない単純多角形 $P_0,\dots,P_{n-1}$ と点 $Q$ が与えられる. $Q$ が多角形の内部・境界・外部のどれにあるかを判定せよ.
:::

$Q$ から $x$ 軸の正の向きに半直線 $R$ を伸ばし、多角形の辺と $R$ が交わる回数を数える. 交わる回数が奇数なら $Q$ は内部、偶数なら外部にある（**交差数**, crossing number）.
図 3 は、凹んだ多角形で内部の点 $Q_1$ と外部の点 $Q_2$ から右へ半直線を伸ばした例である. $Q_1$ からの半直線は境界を 3 回、$Q_2$ からの半直線は 2 回横切る.

:::note[交差数]
点 $Q$ から 1 つの向きに伸ばした半直線を、多角形の境界が横切る回数を $Q$ の**交差数**という. 半直線を $Q$ から遠くへたどると、境界を横切るたびに内部と外部が入れ替わり、十分遠くでは外部にいる. そのため、交差数の偶奇で $Q$ が内部にあるか外部にあるかが分かる.
:::

<svg viewBox="0 0 480 280" role="img" aria-label="図 3: 凹んだ多角形と 2 点. 内部の点 Q1 から右へ伸ばした半直線は境界を 3 回横切り, 外部の点 Q2 から右へ伸ばした半直線は 2 回横切る" class="geo-figure">
  <defs>
    <marker id="ori-arrow3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
    </marker>
  </defs>
  <rect x="0.5" y="0.5" width="479" height="279" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <polygon points="60,40 180,40 180,160 300,160 300,40 420,40 420,220 60,220" class="geo-accent-fill" stroke="currentColor" stroke-width="1.8" />
  <g stroke="currentColor" stroke-width="1.6" marker-end="url(#ori-arrow3)">
    <line x1="110" y1="90" x2="468" y2="90" />
    <line x1="240" y1="125" x2="468" y2="125" />
  </g>
  <g fill="currentColor">
    <circle cx="110" cy="90" r="4.5" />
    <circle cx="240" cy="125" r="4.5" />
  </g>
  <g class="geo-accent" fill="none" stroke-width="2.4">
    <circle cx="180" cy="90" r="5.5" />
    <circle cx="300" cy="90" r="5.5" />
    <circle cx="420" cy="90" r="5.5" />
    <circle cx="300" cy="125" r="5.5" />
    <circle cx="420" cy="125" r="5.5" />
  </g>
  <g fill="currentColor" font-size="13" text-anchor="middle">
    <text x="190" y="80">1</text>
    <text x="310" y="80">2</text>
    <text x="430" y="80">3</text>
    <text x="310" y="145">1</text>
    <text x="430" y="145">2</text>
  </g>
  <g fill="currentColor" font-size="17" font-family="serif" font-style="italic">
    <text x="88" y="84">Q<tspan font-size="12" dy="4">1</tspan></text>
    <text x="216" y="120">Q<tspan font-size="12" dy="4">2</tspan></text>
  </g>
  <g fill="currentColor" font-size="14" text-anchor="middle">
    <text x="240" y="245">Q₁: 3 回（奇数）なので内部</text>
    <text x="240" y="267">Q₂: 2 回（偶数）なので外部</text>
  </g>
</svg>

$R$ が頂点を通る場合や、辺が $R$ に重なる場合に二重に数えないように、各辺 $P_iP_{i+1}$ について $\boldsymbol a=P_i-Q$, $\boldsymbol b=P_{i+1}-Q$ とし、$a_y\le b_y$ となるように必要なら $\boldsymbol a,\boldsymbol b$ を入れ替えてから次のように判定する.

1. $\boldsymbol a\times\boldsymbol b=0$ かつ $\boldsymbol a\cdot\boldsymbol b\le0$ なら、$Q$ は辺 $P_iP_{i+1}$ 上にある. 境界と答えて終了する.
2. $a_y\le0<b_y$ かつ $\boldsymbol a\times\boldsymbol b>0$ なら、辺 $P_iP_{i+1}$ は $R$ と交わるので、交差の回数に 1 を足す.

条件 $a_y\le0<b_y$ は、辺の $y$ 座標の範囲を、下端を含み上端を含まない半開区間として扱う. そのため $R$ 上にある頂点は、上へ向かう辺の下端としてだけ数えられる.

頂点 $P_j$ が $R$ 上にあるとき、$P_j$ を共有する 2 辺の数え方は、2 辺の $P_j$ でない端点が $R$ の上下どちらにあるかで決まる（図 4）.

| 2 辺の $P_j$ でない端点 | 境界と $R$ の関係 | 数える辺 | 回数 |
| --- | --- | --- | --- |
| 一方が上、他方が下 | $P_j$ で横切る | 上へ向かう辺だけ | $1$ |
| 両方とも上 | 上から触れるだけ | 2 辺とも | $2$ |
| 両方とも下 | 下から触れるだけ | なし | $0$ |

境界が $R$ を横切るときは奇数回、触れるだけのときは偶数回になるので、交差数の偶奇は正しく保たれる.

水平な辺は $a_y=b_y$ なので $a_y\le0<b_y$ を満たさず、数えない. 水平な辺が $R$ に重なるときは、両端の頂点で隣の辺を表と同じ規則で数えることになり、偶奇は正しく保たれる.

<svg viewBox="0 0 480 240" role="img" aria-label="図 4: 半直線 R が頂点 P を通る場合. 左は境界が R を横切る場合で, P の上側の辺だけを数えて 1 回. 右は境界が R に上から触れるだけの場合で, P から上へ向かう 2 辺を数えて 2 回" class="geo-figure">
  <rect x="0.5" y="0.5" width="479" height="239" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <line x1="240" y1="10" x2="240" y2="230" stroke="currentColor" stroke-opacity="0.3" />
  <line x1="30" y1="120" x2="228" y2="120" stroke="currentColor" stroke-width="1.4" stroke-dasharray="6 4" />
  <line x1="260" y1="120" x2="468" y2="120" stroke="currentColor" stroke-width="1.4" stroke-dasharray="6 4" />
  <line x1="110" y1="195" x2="150" y2="120" stroke="currentColor" stroke-width="2" stroke-opacity="0.5" />
  <line x1="150" y1="120" x2="200" y2="45" class="geo-accent" stroke-width="3" />
  <line x1="380" y1="120" x2="335" y2="45" class="geo-accent" stroke-width="3" />
  <line x1="380" y1="120" x2="440" y2="50" class="geo-accent" stroke-width="3" />
  <g fill="currentColor">
    <circle cx="30" cy="120" r="4.5" />
    <circle cx="260" cy="120" r="4.5" />
    <circle cx="150" cy="120" r="4" />
    <circle cx="380" cy="120" r="4" />
  </g>
  <g fill="currentColor" font-size="17" font-family="serif" font-style="italic">
    <text x="24" y="110">Q</text>
    <text x="254" y="110">Q</text>
    <text x="156" y="140">P</text>
    <text x="374" y="142">P</text>
    <text x="214" y="114">R</text>
    <text x="452" y="114">R</text>
  </g>
  <g fill="currentColor" font-size="13">
    <text x="182" y="80">数える</text>
    <text x="70" y="180">数えない</text>
    <text x="290" y="70">数える</text>
    <text x="420" y="88">数える</text>
  </g>
  <g fill="currentColor" font-size="14" text-anchor="middle">
    <text x="120" y="225">横切る: 1 回</text>
    <text x="360" y="225">触れるだけ: 2 回（偶数）</text>
  </g>
</svg>

計算量は $O(n)$ で、頂点の並びの向きによらず使える.

### 6.3. コード

[直線・線分・円](../../geometry/line-segment-circle/) の `point<T>`（3.2 節）を使う. 外積と $\operatorname{ccw}$（3 章・4 章）は `a.cross(b)`, `cross(A, B, C)`, `ccw(A, B, C)` として実装されている.

- `contains(P, Q)`: 単純多角形 $P$ に対する点 $Q$ の位置を `OUT` / `ON` / `IN` で返す. $P$ の向きはどちらでもよい.

```cpp title="polygon_contains.cpp"
enum { OUT = 0, ON = 1, IN = 2 };

// 点 Q が単純多角形 P の外部・境界・内部のどこにあるか
template <class T>
int contains(const vector<point<T>> &P, const point<T> &Q) {
  int n = P.size();
  bool in = false;
  for (int i = 0; i < n; i++) {
    point<T> a = P[i] - Q, b = P[(i + 1) % n] - Q;
    if (a.cross(b) == 0 && a.dot(b) <= 0) return ON;
    if (a.y > b.y) swap(a, b);
    if (a.y <= 0 && 0 < b.y && a.cross(b) > 0) in = !in;
  }
  return in ? IN : OUT;
}
```

## 7. 参考資料

- [Dot product - Wikipedia](https://en.wikipedia.org/wiki/Dot_product)（内積の定義と図形的な意味）
- [Oriented area of a triangle - cp-algorithms](https://cp-algorithms.com/geometry/oriented-triangle-area.html)（外積と符号付き面積）
- [Finding area of simple polygon in O(N) - cp-algorithms](https://cp-algorithms.com/geometry/area-of-simple-polygon.html)（靴紐公式）
- [Shoelace formula - Wikipedia](https://en.wikipedia.org/wiki/Shoelace_formula)（靴紐公式と符号付き面積）
- [Point in polygon - Wikipedia](https://en.wikipedia.org/wiki/Point_in_polygon)（交差数と回転数による包含判定）
- [ABC251 解説 - AtCoder](https://atcoder.jp/contests/abc251/editorial/3961)（凸多角形の包含条件）
- [Point location in convex polygon - cp-algorithms](https://cp-algorithms.com/geometry/point-in-convex-polygon.html)（凸多角形の $O(\log n)$ 包含判定）
- [AOJ CGL_1_C Counter-Clockwise](https://onlinejudge.u-aizu.ac.jp/problems/CGL_1_C)（ccw の戻り値の付け方と検証）
- [AOJ CGL_3_A Area](https://onlinejudge.u-aizu.ac.jp/problems/CGL_3_A)（多角形の面積の検証）
- [AOJ CGL_3_C Polygon-Point Containment](https://onlinejudge.u-aizu.ac.jp/problems/CGL_3_C)（包含判定の検証）
