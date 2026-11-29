---
title: "直線と線分"
tags: [precision]
sidebar:
  order: 2
---
## 1. 概要

平面上の直線と線分について、表し方と基本的な計算をまとめる.

- 直線はパラメータ表示 $\overrightarrow{OP}=\overrightarrow{OA}+t\boldsymbol d$ か方程式 $ax+by+c=0$ で表す. 座標が整数なら、方程式の係数を正規化して直線を一意な整数の 3 つ組で持てる.
- 2 直線の交点と、2 線分が交わるかどうかは、外積の符号と比だけで求まる. 座標が整数なら、交わるかどうかの判定は整数演算だけで誤差なく行える.
- 垂線の足・線対称な点・点と直線（線分）の距離は内積で求まる.

## 2. 前提知識

- [外積と向きの判定](../../geometry/orientation/): 外積 $\boldsymbol a\times\boldsymbol b$ の符号と向きの関係（3.2 節）、$\overrightarrow{AB}\times\overrightarrow{AC}$ による 3 点の向き（4.1 節）、`Point` と `cross`（8.1 節）.

## 3. 直線の表し方

### 3.1. パラメータ表示

相異なる 2 点 $A,B$ と $\boldsymbol d=\overrightarrow{AB}$ について、点 $P$ が直線 $AB$ 上にあることは、ある実数 $t$ で

$$
\overrightarrow{OP}=\overrightarrow{OA}+t\boldsymbol d
$$

と書けることと同値である. 線分 $AB$ 上にあることは $0\le t\le1$ と同値である.
零ベクトルでない $\boldsymbol d$ を直線の**方向ベクトル**という.

### 3.2. 方程式

$(a,b)\ne(0,0)$ のとき、方程式 $ax+by+c=0$ を満たす点 $(x,y)$ 全体は直線になる. 逆に、どの直線もこの形の方程式で表せる.
相異なる 2 点 $A=(a_x,a_y)$, $B=(b_x,b_y)$ を通る直線の方程式は、$P=(x,y)$ が直線 $AB$ 上にある条件 $\overrightarrow{AB}\times\overrightarrow{AP}=0$ を展開して

$$
(a_y-b_y)x+(b_x-a_x)y+(a_xb_y-a_yb_x)=0
$$

となる. $\boldsymbol n=(a,b)$ は直線に垂直なベクトル（**法線ベクトル**）で、方向ベクトルは $(b,-a)$ である.

方程式は 0 でない定数倍しても同じ直線を表す. 係数が整数のときは、次の 2 つで正規化すると、直線と整数の 3 つ組 $(a,b,c)$ が 1 対 1 に対応する.

- $g=\gcd(|a|,|b|,|c|)$ で $a,b,c$ を割る.
- $a>0$、または $a=0$ かつ $b>0$ となるように、必要なら $a,b,c$ の符号を反転する.

正規化した $(a,b,c)$ を `set` や `map` のキーにすると、点の組から作った直線の重複を除いたり、同じ直線上にある点の組を数えたりできる.
平行な直線をまとめたいときは、$(a,b)$ だけを同じ手順で正規化する.

### 3.3. 平行と垂直

直線 $\ell_1: a_1x+b_1y+c_1=0$ と $\ell_2: a_2x+b_2y+c_2=0$ について、法線ベクトルどうしの外積と内積から次が分かる.

| 条件 | 関係 |
| --- | --- |
| $a_1b_2-a_2b_1=0$ | $\ell_1$ と $\ell_2$ は平行（一致を含む） |
| $a_1a_2+b_1b_2=0$ | $\ell_1$ と $\ell_2$ は垂直 |

点 $(x_0,y_0)$ を通る直線は、法線ベクトルを決めると定まる.

- 法線ベクトル $(a,b)$（方向ベクトル $(b,-a)$）の直線: $a(x-x_0)+b(y-y_0)=0$.
- 方向ベクトル $(a,b)$ の直線: $b(x-x_0)-a(y-y_0)=0$.

したがって、点 $(x_0,y_0)$ を通り $\ell_1$ に平行な直線は $a_1x+b_1y-(a_1x_0+b_1y_0)=0$、垂直な直線は $b_1x-a_1y-(b_1x_0-a_1y_0)=0$ である.

## 4. 交点と交差判定

### 4.1. 2 直線の交点

直線 $\ell_1:\overrightarrow{OP}=\overrightarrow{OA}+t\boldsymbol d$ と直線 $\ell_2:\overrightarrow{OP}=\overrightarrow{OC}+s\boldsymbol e$ の交点を求める.
点 $P$ が $\ell_2$ 上にある条件は $\boldsymbol e\times\overrightarrow{CP}=0$ である. $\overrightarrow{CP}=\overrightarrow{CA}+t\boldsymbol d$ を代入すると $\boldsymbol e\times\overrightarrow{CA}+t(\boldsymbol e\times\boldsymbol d)=0$ なので

$$
t(\boldsymbol d\times\boldsymbol e)=\overrightarrow{AC}\times\boldsymbol e
$$

となる. $\boldsymbol d\times\boldsymbol e$ と $\overrightarrow{AC}\times\boldsymbol e$ が $0$ かどうかで、交点の個数が分かる.

| 条件 | 交点 |
| --- | --- |
| $\boldsymbol d\times\boldsymbol e\ne0$ | 1 個. $t=\dfrac{\overrightarrow{AC}\times\boldsymbol e}{\boldsymbol d\times\boldsymbol e}$ の点 |
| $\boldsymbol d\times\boldsymbol e=0$, $\overrightarrow{AC}\times\boldsymbol e\ne0$ | なし（平行で一致しない） |
| $\boldsymbol d\times\boldsymbol e=0$, $\overrightarrow{AC}\times\boldsymbol e=0$ | 無数（一致する） |

座標が整数のとき、交点の座標は分母 $\boldsymbol d\times\boldsymbol e$ の有理数になる. 有理数のまま扱うと分子に外積どうしの積が現れ、座標の絶対値が $10^9$ 程度なら `__int128` が必要になる.

### 4.2. 線分の交差判定

線分 $AB$ と線分 $CD$（$A\ne B$, $C\ne D$）が共有点をもつかを判定する. $\boldsymbol d=\overrightarrow{AB}$, $\boldsymbol e=\overrightarrow{CD}$ とし、

$$
p=\overrightarrow{AB}\times\overrightarrow{AC},\quad
q=\overrightarrow{AB}\times\overrightarrow{AD},\quad
r=\overrightarrow{CD}\times\overrightarrow{CA},\quad
s=\overrightarrow{CD}\times\overrightarrow{CB}
$$

とおく. $p,q$ は $C,D$ が有向直線 $AB$ のどちら側にあるかを、$r,s$ は $A,B$ が有向直線 $CD$ のどちら側にあるかを表す.

:::note[定理 4.1]
1. $\boldsymbol d\times\boldsymbol e\ne0$ のとき、線分 $AB$ と線分 $CD$ が共有点をもつことは

    $$
    \min(p,q)\le0\le\max(p,q)\ \text{かつ}\ \min(r,s)\le0\le\max(r,s)
    $$

    と同値である. 共有点は 1 個である.
2. $\boldsymbol d\times\boldsymbol e=0$ かつ $p\ne0$ のとき、共有点はない.
3. $\boldsymbol d\times\boldsymbol e=0$ かつ $p=0$ のとき、4 点は同一直線上にある. $c=\overrightarrow{AC}\cdot\boldsymbol d$, $c'=\overrightarrow{AD}\cdot\boldsymbol d$ とし、必要なら入れ替えて $c\le c'$ とする. $L=\max(0,c)$, $R=\min(|\boldsymbol d|^2,c')$ とおくと、共有点は $L>R$ なら 0 個、$L=R$ なら 1 個（端点どうしが接する）、$L<R$ なら無数にある.
:::

<details><summary>証明</summary>

1. 直線 $AB$ と直線 $CD$ はちょうど 1 点 $X$ で交わる（4.1 節）. 線分どうしが共有点をもつことは、$X$ が線分 $AB$ 上にも線分 $CD$ 上にもあることと同値である.
直線 $CD$ 上の点 $C+u\boldsymbol e$ について $\overrightarrow{AB}\times\overrightarrow{A(C+u\boldsymbol e)}=(1-u)p+uq$ は $u$ の 1 次式である. $p-q=\overrightarrow{AB}\times\overrightarrow{DC}=-(\boldsymbol d\times\boldsymbol e)\ne0$ なので、$(1-u)p+uq=0$ となるのは $u=p/(p-q)$ のときだけなので、$X=C+\frac{p}{p-q}\boldsymbol e$ である.
$X$ が線分 $CD$ 上にあることは $0\le u\le1$ と同値で、$u=p/(p-q)$ について $0\le u\le1$ となるのは $p$ と $q$ の一方が $0$ 以下で他方が $0$ 以上のとき、すなわち $\min(p,q)\le0\le\max(p,q)$ のときである.
$X$ が線分 $AB$ 上にあることも、$A,B$ と $C,D$ の役割を入れ替えて同様に $\min(r,s)\le0\le\max(r,s)$ と同値である.

2. 直線 $AB$ と直線 $CD$ は平行で、$p\ne0$ より $C$ は直線 $AB$ 上にないので、2 直線は一致しない. よって線分どうしも共有点をもたない.

3. $p=0$ より $C$ は直線 $AB$ 上にあり、2 直線は平行なので一致する. 直線 $AB$ 上の点 $P$ を $f(P)=\overrightarrow{AP}\cdot\boldsymbol d$ に写すと、$f(A+t\boldsymbol d)=t|\boldsymbol d|^2$ なので $f$ は直線上の点の並びを保つ 1 対 1 の写像である. 線分 $AB$ は区間 $[0,|\boldsymbol d|^2]$ に、線分 $CD$ は区間 $[c,c']$ に写るので、共有部分は区間 $[L,R]$ になる.

</details>

座標が整数なら $p,q,r,s,c,c'$ はすべて整数で、定理 4.1 の判定は誤差なく行える. 座標の絶対値が $M$ 以下のとき $p,q,r,s,c,c'$ の絶対値は $8M^2$ 以下で、$M=10^9$ でも `long long` に収まる. ただし $pq\le0$ のように積で判定するとオーバーフローするので、符号を取ってから掛ける.

浮動小数点数で計算するときは、$p=0$ のような判定が誤差で変わる. $|p|\le\varepsilon$ を $0$ とみなすことが多いが、適切な $\varepsilon$ は入力の範囲と計算の内容によって変わる.

:::tip
[外積と向きの判定](../../geometry/orientation/) 4.2 節の $\operatorname{ccw}$ を使うと、定理 4.1 の 3 つの場合をまとめて「$\operatorname{ccw}(A,B,C)\cdot\operatorname{ccw}(A,B,D)\le0$ かつ $\operatorname{ccw}(C,D,A)\cdot\operatorname{ccw}(C,D,B)\le0$」と書ける.
:::

### 4.3. 線分の交点

線分 $AB$ と線分 $CD$ が $\boldsymbol d\times\boldsymbol e\ne0$ で共有点をもつとき、共有点は 4.1 節の 2 直線の交点である.

## 5. 射影と距離

### 5.1. 垂線の足と線対称な点

点 $P$ から直線 $\ell:\overrightarrow{OX}=\overrightarrow{OA}+t\boldsymbol d$ に下ろした垂線の足を $H$ とする. $\overrightarrow{HP}\cdot\boldsymbol d=0$ を $t$ について解くと

$$
t=\frac{\overrightarrow{AP}\cdot\boldsymbol d}{|\boldsymbol d|^2},\qquad
\overrightarrow{OH}=\overrightarrow{OA}+t\boldsymbol d
$$

となる. $H$ は $P$ と、$\ell$ に関して $P$ と線対称な点 $P'$ の中点なので、$\overrightarrow{OP'}=2\overrightarrow{OH}-\overrightarrow{OP}$ である.

### 5.2. 点と直線・線分の距離

点 $P$ と直線 $AB$ の距離は、$\overrightarrow{AB}$ と $\overrightarrow{AP}$ が張る平行四辺形の高さなので

$$
\frac{|\overrightarrow{AB}\times\overrightarrow{AP}|}{|\overrightarrow{AB}|}
$$

である.
点 $P$ と線分 $AB$ の距離は、5.1 節の $t$ で場合分けする. 線分 $AB$ 上で $P$ に最も近い点は、$t<0$ なら $A$、$t>1$ なら $B$、$0\le t\le1$ なら垂線の足 $H$ である. $\boldsymbol d=\overrightarrow{AB}$ として、$t<0$ は $\overrightarrow{AP}\cdot\boldsymbol d<0$、$t>1$ は $\overrightarrow{BP}\cdot\boldsymbol d>0$ と同値なので、割り算をせずに判定できる.

| 条件 | 距離 |
| --- | --- |
| $\overrightarrow{AP}\cdot\boldsymbol d<0$ | $\lvert\overrightarrow{AP}\rvert$ |
| $\overrightarrow{BP}\cdot\boldsymbol d>0$ | $\lvert\overrightarrow{BP}\rvert$ |
| $\overrightarrow{AP}\cdot\boldsymbol d\ge0$ かつ $\overrightarrow{BP}\cdot\boldsymbol d\le0$ | 点 $P$ と直線 $AB$ の距離 |

### 5.3. 2 線分の距離

線分 $AB$ と線分 $CD$ の距離は、共有点をもつ（定理 4.1）なら $0$ で、そうでなければ

$$
\min\bigl(\operatorname{dist}(A,CD),\ \operatorname{dist}(B,CD),\ \operatorname{dist}(C,AB),\ \operatorname{dist}(D,AB)\bigr)
$$

である. ここで $\operatorname{dist}(P,XY)$ は点 $P$ と線分 $XY$ の距離である.

<details><summary>証明</summary>

$X(u)=A+u\overrightarrow{AB}$, $Y(v)=C+v\overrightarrow{CD}$ とし、$[0,1]^2$ 上の関数 $F(u,v)=|X(u)-Y(v)|^2$ の最小値を考える. 最小値が $u,v$ の一方が $0$ か $1$ の点でとれれば、最小値は 4 つの「端点と線分の距離」の 2 乗のどれかに等しい.
最小値をとる点 $(u,v)$ が $0<u<1$, $0<v<1$ を満たすとする. 偏微分が $0$ なので、$\boldsymbol w=X(u)-Y(v)$ は $\overrightarrow{AB}$ とも $\overrightarrow{CD}$ とも直交する.

- $\overrightarrow{AB}$ と $\overrightarrow{CD}$ が平行でないとき、2 つに直交する平面ベクトルは零ベクトルだけなので $\boldsymbol w=\boldsymbol 0$ となり、線分どうしが共有点をもたないことに反する.
- 平行なとき、$\overrightarrow{AB}=k\overrightarrow{CD}$ とおく. $(u,v)$ から $(u+\delta,v+k\delta)$ へ動かしても $\boldsymbol w$ は変わらないので、$F$ の値を保ったまま $u,v$ の一方が $0$ か $1$ になるまで動かせる.

どちらの場合も、最小値は $u,v$ の一方が $0$ か $1$ の点でとれる.

</details>

## 6. 参考資料

- [直線・線分・円 - AtCoder Algorithm Lectures](https://info.atcoder.jp/entry/algorithm_lectures/line_segment_circle)（パラメータ表示と方程式、方程式の正規化、2 直線の交点、線分の交差判定、垂線の足、点と線分・2 線分の距離）
- [Basic Geometry - cp-algorithms](https://cp-algorithms.com/geometry/basic-geometry.html)（内積・外積と直線の表し方）
- [Intersection of Segments - cp-algorithms](https://cp-algorithms.com/geometry/segments-intersection.html)（平行な線分の共有部分を区間の共通部分として求める方法）
- [AOJ CGL_2_A Parallel/Orthogonal](https://onlinejudge.u-aizu.ac.jp/problems/CGL_2_A)（平行・垂直の判定の検証）
- [AOJ CGL_2_B Intersection](https://onlinejudge.u-aizu.ac.jp/problems/CGL_2_B)（線分の交差判定の検証）
- [AOJ CGL_2_C Cross Point](https://onlinejudge.u-aizu.ac.jp/problems/CGL_2_C)（線分の交点の検証）
- [AOJ CGL_2_D Distance](https://onlinejudge.u-aizu.ac.jp/problems/CGL_2_D)（2 線分の距離の検証）
- [AOJ CGL_1_A Projection](https://onlinejudge.u-aizu.ac.jp/problems/CGL_1_A) / [CGL_1_B Reflection](https://onlinejudge.u-aizu.ac.jp/problems/CGL_1_B)（垂線の足と線対称な点の検証）

## 7. コード

[外積と向きの判定](../../geometry/orientation/) 8.1 節の `Point`, `dot`, `cross`, `norm` を使う.

### 7.1. 整数係数の直線（3 章）

- `Line(a, b, c)`: 直線 $ax+by+c=0$. 3.2 節の正規化をしてから持つ. `==` と `<` で比較できる.
- `Line::through(P, Q)`: 相異なる 2 点 $P,Q$ を通る直線.
- `is_parallel(l, m)` / `is_perpendicular(l, m)`: 平行（一致を含む）か / 垂直か.
- `parallel_line(l, P)` / `perpendicular_line(l, P)`: 点 $P$ を通り $l$ に平行な直線 / 垂直な直線.

座標の絶対値が $M$ 以下のとき、`through` の係数の絶対値は $|a|,|b|\le2M$, $|c|\le2M^2$ で、$M=10^9$ でも `long long` に収まる.

```cpp title="line.cpp"
// 整数係数の直線 a x + b y + c = 0
// gcd(|a|, |b|, |c|) = 1 で, a > 0 または (a = 0 かつ b > 0) に正規化して持つ
struct Line {
  long long a, b, c;

  Line(long long a, long long b, long long c) : a(a), b(b), c(c) { normalize(); }

  // 相異なる 2 点 P, Q を通る直線
  static Line through(const Point<long long> &P, const Point<long long> &Q) {
    return Line(P.y - Q.y, Q.x - P.x, P.x * Q.y - P.y * Q.x);
  }

  void normalize() {
    long long g = gcd(gcd(abs(a), abs(b)), abs(c));
    a /= g, b /= g, c /= g;
    if (a < 0 || (a == 0 && b < 0)) a = -a, b = -b, c = -c;
  }

  bool operator==(const Line &l) const { return a == l.a && b == l.b && c == l.c; }
  bool operator<(const Line &l) const { return tie(a, b, c) < tie(l.a, l.b, l.c); }
};

// 平行か (一致を含む)
bool is_parallel(const Line &l, const Line &m) { return l.a * m.b - l.b * m.a == 0; }

// 垂直か
bool is_perpendicular(const Line &l, const Line &m) { return l.a * m.a + l.b * m.b == 0; }

// 点 P を通り l に平行な直線
Line parallel_line(const Line &l, const Point<long long> &P) {
  return Line(l.a, l.b, -(l.a * P.x + l.b * P.y));
}

// 点 P を通り l に垂直な直線
Line perpendicular_line(const Line &l, const Point<long long> &P) {
  return Line(l.b, -l.a, -(l.b * P.x - l.a * P.y));
}
```

### 7.2. 交差判定と交点（4 章）

- `segments_intersect(A, B, C, D)`: 線分 $AB$ と線分 $CD$ が共有点をもつか（端点を含む）. $A\ne B$, $C\ne D$ とする. 座標が整数なら誤差なく判定する.
- `line_intersection(A, B, C, D)`: 直線 $AB$ と直線 $CD$ の交点. 2 直線は平行でないとする. 線分の交点も、交わることを確かめてからこの関数で求める.

```cpp title="segment_intersection.cpp"
template <class T>
int sign(T x) { return (x > 0) - (x < 0); }

// 線分 AB と線分 CD が共有点をもつか (端点を含む). A != B, C != D
template <class T>
bool segments_intersect(const Point<T> &A, const Point<T> &B, const Point<T> &C, const Point<T> &D) {
  Point<T> d = B - A, e = D - C;
  if (cross(d, e) != 0) {
    return sign(cross(d, C - A)) * sign(cross(d, D - A)) <= 0 &&
           sign(cross(e, A - C)) * sign(cross(e, B - C)) <= 0;
  }
  if (cross(d, C - A) != 0) return false;  // 平行で一致しない
  // 4 点が同一直線上にある. AB 方向への射影で区間の共通部分を調べる
  T c = dot(C - A, d), c2 = dot(D - A, d);
  if (c > c2) swap(c, c2);
  return max(T(0), c) <= min(norm(d), c2);
}

// 直線 AB と直線 CD の交点. 平行でないこと
template <class T>
Point<long double> line_intersection(const Point<T> &A, const Point<T> &B, const Point<T> &C, const Point<T> &D) {
  Point<T> d = B - A, e = D - C;
  long double t = (long double)cross(C - A, e) / cross(d, e);
  return Point<long double>(A.x + t * d.x, A.y + t * d.y);
}
```

### 7.3. 射影と距離（5 章）

- `projection(A, B, P)`: 点 $P$ から直線 $AB$ に下ろした垂線の足.
- `reflection(A, B, P)`: 直線 $AB$ に関して $P$ と線対称な点.
- `dist_point_line(A, B, P)` / `dist_point_segment(A, B, P)`: 点 $P$ と直線 $AB$ / 線分 $AB$ の距離.
- `dist_segments(A, B, C, D)`: 線分 $AB$ と線分 $CD$ の距離.

いずれも $A\ne B$（`dist_segments` では $C\ne D$ も）とする.

```cpp title="line_distance.cpp"
// 点 P から直線 AB に下ろした垂線の足
template <class T>
Point<long double> projection(const Point<T> &A, const Point<T> &B, const Point<T> &P) {
  Point<T> d = B - A;
  long double t = (long double)dot(P - A, d) / norm(d);
  return Point<long double>(A.x + t * d.x, A.y + t * d.y);
}

// 直線 AB に関して P と線対称な点
template <class T>
Point<long double> reflection(const Point<T> &A, const Point<T> &B, const Point<T> &P) {
  Point<long double> H = projection(A, B, P);
  return Point<long double>(2 * H.x - P.x, 2 * H.y - P.y);
}

template <class T>
long double dist_point_line(const Point<T> &A, const Point<T> &B, const Point<T> &P) {
  return fabsl((long double)cross(B - A, P - A)) / sqrtl((long double)norm(B - A));
}

template <class T>
long double dist_point_segment(const Point<T> &A, const Point<T> &B, const Point<T> &P) {
  Point<T> d = B - A;
  if (dot(P - A, d) < 0) return sqrtl((long double)norm(P - A));
  if (dot(P - B, d) > 0) return sqrtl((long double)norm(P - B));
  return dist_point_line(A, B, P);
}

template <class T>
long double dist_segments(const Point<T> &A, const Point<T> &B, const Point<T> &C, const Point<T> &D) {
  if (segments_intersect(A, B, C, D)) return 0;
  return min({dist_point_segment(C, D, A), dist_point_segment(C, D, B),
              dist_point_segment(A, B, C), dist_point_segment(A, B, D)});
}
```
