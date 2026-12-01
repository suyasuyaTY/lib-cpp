---
title: "点と直線のライブラリ"
tags: [precision]
sidebar:
  order: 1
---
## 1. 概要

幾何の問題では点（ベクトル）の演算と、直線・線分の基本的な計算をほぼ毎回使う.
点と直線のライブラリを、座標の型に応じて整数版と浮動小数版の 2 つ用意する. 幾何の他の記事のコードは、点と直線のライブラリを使う前提で書く.

| 版 | 点の型 | 向いている計算 |
| --- | --- | --- |
| 整数版 | `struct Point`（成分は `long long`） | 向き・交差・包含の判定、直線の重複除去など、整数の範囲で済む計算 |
| 浮動小数版 | `complex<long double>` | 交点・垂線の足・距離など、答えが整数にならない計算 |

- 整数版は誤差が出ない. 座標の絶対値が $10^9$ 以下なら、外積・内積は `long long` に収まる.
- 浮動小数版は `complex` の四則演算・`abs`・`arg`・`polar` をそのまま使える. $0$ との比較は許容誤差 $\varepsilon$ を使って行う.
- 座標の絶対値が $10^9$ 以下の整数なら、浮動小数版でも外積・内積は誤差なく計算され、判定も正確になる（4.2 節）. 整数座標で交点や距離も求める問題では、浮動小数版だけを使えばよい.

整数版と浮動小数版は同じ名前（`Point`, `Line`, `dot`, `cross`, `ccw` など）を使う. 両方を同時に使うときは、片方を `namespace` で囲む.

## 2. 前提知識

- [外積と向きの判定](../../geometry/orientation/): 外積の定義と符号の意味（3 章）、3 点の向き $\operatorname{ccw}(A,B,C)$ の戻り値（4.2 節）.
- [直線と線分](../../geometry/line/): 直線の表し方と整数係数の方程式の正規化（3 章）、2 直線の交点と線分の交差判定（4 章）、垂線の足と距離（5 章）.

## 3. 整数版

### 3.1. 点

点 $(x,y)$ を `long long` の組 `Point` で表し、位置ベクトルと同一視する. 演算は次のとおり.

| 書き方 | 意味 |
| --- | --- |
| `p + q`, `p - q`, `-p`, `p * k` | ベクトルの和・差・符号反転・整数倍 |
| `dot(a, b)`, `cross(a, b)` | 内積 $\boldsymbol a\cdot\boldsymbol b$、外積 $\boldsymbol a\times\boldsymbol b$ |
| `norm(a)` | 長さの 2 乗 $\lvert\boldsymbol a\rvert^2$ |
| `rot90(a)` | 原点を中心に反時計回りに 90° 回転した $(-a_y,a_x)$ |
| `cross(A, B, C)` | $\overrightarrow{AB}\times\overrightarrow{AC}$ |
| `ccw(A, B, C)` | [外積と向きの判定](../../geometry/orientation/) 4.2 節の $\operatorname{ccw}(A,B,C)$ |
| `p < q`, `p == q` | $(x,y)$ の辞書順による比較と、一致の判定 |

辞書順の `<` と `==` があるので、`sort`・`unique`・`set`・`map` に点をそのまま使える.

座標の絶対値が $M$ 以下のとき、差ベクトルの成分の絶対値は $2M$ 以下で、`cross(A, B, C)` と、差ベクトルどうしの内積・`norm` の絶対値は $8M^2$ 以下になる. $M=10^9$ なら $8\times10^{18}<2^{63}$ なので `long long` に収まる. ただし外積どうしの積などはオーバーフローするので、符号を取ってから掛けるか `__int128` を使う.

### 3.2. 直線

直線は [直線と線分](../../geometry/line/) 3.2 節の方法で正規化した整数係数の方程式 $ax+by+c=0$ で持つ（`Line`）.
同じ直線は同じ 3 つ組 $(a,b,c)$ になるので、`Line` を `set` や `map` のキーにすると、点の組から作った直線の重複を除いたり、同じ直線上にある点の組を数えたりできる.

座標の絶対値が $M$ 以下の相異なる 2 点を通る直線の係数は $|a|,|b|\le2M$, $|c|\le2M^2$ を満たし、$M=10^9$ でも `long long` に収まる.

### 3.3. 線分の交差判定

線分 $AB$ と線分 $CD$（$A\ne B$, $C\ne D$）が共有点をもつことは

$$
\operatorname{ccw}(A,B,C)\cdot\operatorname{ccw}(A,B,D)\le0\ \text{かつ}\ \operatorname{ccw}(C,D,A)\cdot\operatorname{ccw}(C,D,B)\le0
$$

と同値である（[直線と線分](../../geometry/line/) 4.2 節）. $\operatorname{ccw}$ の値は $-2$ 以上 $2$ 以下の整数なので、積をとってもオーバーフローしない.

<details><summary>証明</summary>

$\boldsymbol d=\overrightarrow{AB}$, $\boldsymbol e=\overrightarrow{CD}$ とする. $\operatorname{ccw}(A,B,X)$ は、$\overrightarrow{AB}\times\overrightarrow{AX}$ が正なら $+1$、負なら $-1$ で、$0$ なら $+2,0,-2$ のどれかである.
また $\operatorname{ccw}(B,A,X)=-\operatorname{ccw}(A,B,X)$ なので、$A$ と $B$、$C$ と $D$ をそれぞれ入れ替えても、線分 $AB$ と線分 $CD$ を入れ替えても、判定の条件は変わらない.

- $\boldsymbol d\times\boldsymbol e\ne0$ のとき. 直線 $AB$ と直線 $CD$ はちょうど 1 点 $X$ で交わり、線分どうしが共有点をもつことは、$X$ が線分 $AB$ 上にも線分 $CD$ 上にもあることと同値である.
    - $X$ が $A,B,C,D$ のどれとも異なるとき. 4 点のどれも、もう一方の線分を含む直線の上にないので、$\operatorname{ccw}$ の値はすべて $\pm1$ である. 判定の条件は [直線と線分](../../geometry/line/) の定理 4.1 の 1 の条件と一致する.
    - $X$ が $A,B,C,D$ のどれかと一致するとき. 入れ替えにより $X=C$ としてよい. $X$ は線分 $CD$ 上にあるので、$C$ が線分 $AB$ 上にあることと判定の条件が同値であることを示す. $D$ は直線 $AB$ 上にないので $\operatorname{ccw}(A,B,D)=\pm1$ である.
    $C$ が線分 $AB$ 上にあるとき、$\operatorname{ccw}(A,B,C)=0$ より 1 つ目の条件が成り立つ. $\overrightarrow{CA}$ と $\overrightarrow{CB}$ は $\boldsymbol d$ の実数倍で、零ベクトルでなければ互いに逆向きなので、$\boldsymbol e\times\overrightarrow{CA}$ と $\boldsymbol e\times\overrightarrow{CB}$ は異符号か一方が $0$ である. 一方が $0$ なら $A=C$ か $B=C$ で、$\operatorname{ccw}$ の値は $0$ になる. よって 2 つ目の条件も成り立つ.
    $C$ が線分 $AB$ 上にないとき、$\overrightarrow{CA}$ と $\overrightarrow{CB}$ は同じ向きの $\boldsymbol d$ の 0 でない実数倍なので、$\boldsymbol e\times\overrightarrow{CA}$ と $\boldsymbol e\times\overrightarrow{CB}$ は同符号で 0 でない. $\operatorname{ccw}(C,D,A)=\operatorname{ccw}(C,D,B)=\pm1$ となり、2 つ目の条件が成り立たない.
- $\boldsymbol d\times\boldsymbol e=0$ で、4 点が同一直線上にないとき. 直線 $CD$ は直線 $AB$ と平行で一致しないので、$\operatorname{ccw}(A,B,C)=\operatorname{ccw}(A,B,D)=\pm1$ となり、1 つ目の条件が成り立たない. 線分どうしも共有点をもたない.
- 4 点が同一直線上にあるとき. $\operatorname{ccw}$ の値はすべて $+2,0,-2$ のどれかで、1 つ目の条件が成り立たないことは、$C,D$ がともに $A$ の後ろにあるか、ともに $B$ の先にあることと同値である. 線分どうしが共有点をもたないなら、線分 $CD$ は線分 $AB$ の外側の片方にあるので、1 つ目の条件が成り立たない. 逆に 1 つ目の条件が成り立たなければ共有点はなく、2 つ目の条件が成り立たないときも同様に共有点はない.

</details>

交点や距離は一般に整数にならないので、浮動小数版で求める.

## 4. 浮動小数版

### 4.1. complex で点を表す

点 $(x,y)$ を複素数 $x+yi$ と同一視し、`complex<long double>` で表す. 複素数の和・差・実数倍はベクトルの和・差・実数倍に一致する.
また、$z=r(\cos\theta+i\sin\theta)$ を掛けると、点は原点を中心に $\theta$ 回転し、原点からの距離が $r$ 倍になる.

内積と外積は、$\overline{a}$ を $a$ の共役複素数として

$$
\overline{a}\,b=(a_x-a_yi)(b_x+b_yi)=(a_xb_x+a_yb_y)+(a_xb_y-a_yb_x)i
$$

の実部と虚部である. コードでは乗算を減らすため、成分から直接計算する.

| 書き方 | 意味 |
| --- | --- |
| `Point(x, y)` | 点 $(x,y)$ |
| `p.real()`, `p.imag()` | $x$ 座標、$y$ 座標 |
| `p + q`, `p - q`, `p * k` | ベクトルの和・差・実数倍 |
| `abs(p)` | 長さ $\lvert\boldsymbol p\rvert$ |
| `arg(p)` | 偏角（$-\pi$ より大きく $\pi$ 以下） |
| `polar(r, t)` | 長さ $r$、偏角 $t$ の点 $(r\cos t,r\sin t)$ |
| `p * polar(Real(1), t)` | 原点を中心に $t$ 回転した点 |
| `p * Point(0, 1)` | 原点を中心に反時計回りに 90° 回転した点 |
| `dot(a, b)`, `cross(a, b)` | 内積 $\boldsymbol a\cdot\boldsymbol b$、外積 $\boldsymbol a\times\boldsymbol b$ |
| `cross(A, B, C)`, `ccw(A, B, C)` | 整数版と同じ |

`complex` を使うときは、次の点に注意する.

- `p * 2` のように整数を掛けるとコンパイルエラーになる. `complex<long double>` と演算できるのは `long double` だけなので、`p * Real(2)` や `p * 2.0L` と書く.
- `cin >> p` は `(x,y)` の形式を読む. 空白区切りの 2 つの実数は、`read_point()` のように実数 2 つを読んでから `Point(x, y)` を作る.
- libstdc++（GCC の標準ライブラリ）の `norm(p)` は `abs(p)` を 2 乗して計算するので、成分が整数でも誤差が出る. 長さの 2 乗は `dot(p, p)` で求める.
- `complex` には `<` がないので、`sort` や `set` に使うときは比較関数を渡す.

### 4.2. 誤差と許容誤差

浮動小数点数の計算には丸め誤差があるので、`cross(b, c) == 0` のような比較は誤差で結果が変わる.
許容誤差 $\varepsilon$（コードの `EPS`）を決め、$|x|\le\varepsilon$ なら $0$ とみなす関数 `sgn(x)` で符号を判定する. 2 点が一致するかも `sgn(abs(p - q)) == 0` で判定する.

$\varepsilon$ は比べる値の誤差より大きく、本当は $0$ でない値の絶対値より小さくなければならない. 適切な値は入力の範囲と計算の内容によって変わる. 外積の値は座標の 2 乗程度の大きさなので、座標が大きいほど $\varepsilon$ も大きくとる必要がある.

座標が整数のときは誤差が出ない場合がある. GCC の x86 向けの `long double` は仮数部が 64 ビットで、絶対値が $2^{64}\approx1.8\times10^{19}$ 以下の整数を正確に表せる. 座標の絶対値が $10^9$ 以下の整数なら、`cross(A, B, C)` や差ベクトルの `dot` の計算に現れる値の絶対値は $8\times10^{18}$ 以下なので、計算は誤差なく行われる. $0<\varepsilon<1$ なら `sgn` も正確になり、`ccw` や交差判定の結果は整数版と一致する.

### 4.3. 直線と線分

直線は通る相異なる 2 点 $a,b$ の組で持つ（`Line`）. [直線と線分](../../geometry/line/) 3.1 節のパラメータ表示 $a+t(b-a)$ に対応し、`l.dir()` が方向ベクトル $b-a$ を返す. 線分は端点 $a,b$ の組で持つ（`Segment`）.
`Segment` は `Line` を継承しているので、直線の関数に線分を渡すと、線分を含む直線として扱われる. たとえば `cross_point(s, t)` は線分 $s,t$ を含む 2 直線の交点を返す.

各関数は [直線と線分](../../geometry/line/) の次の節に対応する.

| 関数 | 内容 | 直線と線分 |
| --- | --- | --- |
| `Line::from_equation(a, b, c)` | 方程式 $ax+by+c=0$ の直線 | 3.2 節 |
| `is_parallel`, `is_orthogonal` | 平行（一致を含む）か、垂直か | 3.3 節 |
| `cross_point` | 2 直線の交点 | 4.1 節 |
| `intersect` | 共有点をもつか | 4.2 節、3.3 節 |
| `projection`, `reflection` | 垂線の足、線対称な点 | 5.1 節 |
| `dist` | 距離 | 5.2 節、5.3 節 |

`intersect` と `dist` では、引数が直線か線分かによって呼ばれる関数が変わる. 直線 $\ell$ と線分 $s$ が共有点をもつ条件は、$s$ の両端点が $\ell$ に対して真に同じ側にはないことである. 共有点がないとき、$\ell$ と $s$ の距離は、$s$ の両端点と $\ell$ の距離の小さいほうである.

## 5. 参考資料

- [直線・線分・円 - AtCoder Algorithm Lectures](https://info.atcoder.jp/entry/algorithm_lectures/line_segment_circle)（直線の表し方、交点、交差判定、垂線の足と距離）
- [Basic Geometry - cp-algorithms](https://cp-algorithms.com/geometry/basic-geometry.html)（点の構造体と内積・外積）
- [std::complex - cppreference.com](https://en.cppreference.com/w/cpp/numeric/complex)（`complex` の演算、`abs`・`arg`・`norm`・`polar`、入出力の形式）
- [Extended precision - Wikipedia](https://en.wikipedia.org/wiki/Extended_precision)（x86 の 80 ビット拡張倍精度の仮数部が 64 ビットであること）
- [AOJ CGL_1_A Projection](https://onlinejudge.u-aizu.ac.jp/problems/CGL_1_A) / [CGL_1_B Reflection](https://onlinejudge.u-aizu.ac.jp/problems/CGL_1_B) / [CGL_1_C Counter-Clockwise](https://onlinejudge.u-aizu.ac.jp/problems/CGL_1_C)（垂線の足・線対称な点・ccw の検証）
- [AOJ CGL_2_A Parallel/Orthogonal](https://onlinejudge.u-aizu.ac.jp/problems/CGL_2_A) / [CGL_2_B Intersection](https://onlinejudge.u-aizu.ac.jp/problems/CGL_2_B) / [CGL_2_C Cross Point](https://onlinejudge.u-aizu.ac.jp/problems/CGL_2_C) / [CGL_2_D Distance](https://onlinejudge.u-aizu.ac.jp/problems/CGL_2_D)（平行・垂直、交差判定、交点、2 線分の距離の検証）

## 6. コード

### 6.1. 整数版の点（3.1 節）

- `Point(x, y)`: 整数座標の点. `+`, `-`, 整数倍, `<`（辞書順）, `==` と、`cin >>`（`x y` の順に読む）を使える.
- `dot(a, b)` / `cross(a, b)` / `norm(a)`: 内積・外積・長さの 2 乗.
- `rot90(a)`: 原点を中心に反時計回りに 90° 回転した点.
- `cross(A, B, C)`: $\overrightarrow{AB}\times\overrightarrow{AC}$. 正なら $A\to B\to C$ は反時計回り.
- `ccw(A, B, C)`: $+1$: 反時計回り, $-1$: 時計回り, $+2$: $C\to A\to B$ の順に一直線上, $-2$: $A\to B\to C$ の順に一直線上, $0$: $C$ が線分 $AB$ 上. $A\ne B$ とする.

```cpp title="point_int.cpp"
// 整数座標の点 (ベクトル)
struct Point {
  long long x, y;

  Point(long long x = 0, long long y = 0) : x(x), y(y) {}

  Point operator+(const Point &p) const { return Point(x + p.x, y + p.y); }
  Point operator-(const Point &p) const { return Point(x - p.x, y - p.y); }
  Point operator-() const { return Point(-x, -y); }
  Point operator*(long long k) const { return Point(x * k, y * k); }
  Point &operator+=(const Point &p) { return *this = *this + p; }
  Point &operator-=(const Point &p) { return *this = *this - p; }

  // (x, y) の辞書順
  bool operator<(const Point &p) const { return x != p.x ? x < p.x : y < p.y; }
  bool operator==(const Point &p) const { return x == p.x && y == p.y; }
  bool operator!=(const Point &p) const { return !(*this == p); }

  friend istream &operator>>(istream &is, Point &p) { return is >> p.x >> p.y; }
  friend ostream &operator<<(ostream &os, const Point &p) { return os << p.x << ' ' << p.y; }
};

long long dot(const Point &a, const Point &b) { return a.x * b.x + a.y * b.y; }
long long cross(const Point &a, const Point &b) { return a.x * b.y - a.y * b.x; }

// 長さの 2 乗
long long norm(const Point &a) { return dot(a, a); }

// 原点を中心に反時計回りに 90 度回転
Point rot90(const Point &a) { return Point(-a.y, a.x); }

// AB と AC の外積. 正なら A→B→C は反時計回り
long long cross(const Point &A, const Point &B, const Point &C) { return cross(B - A, C - A); }

// +1: 反時計回り, -1: 時計回り,
// +2: C→A→B の順に一直線上, -2: A→B→C の順に一直線上, 0: C が線分 AB 上
int ccw(const Point &A, const Point &B, const Point &C) {
  Point b = B - A, c = C - A;
  long long cr = cross(b, c);
  if (cr > 0) return +1;
  if (cr < 0) return -1;
  if (dot(b, c) < 0) return +2;
  if (norm(b) < norm(c)) return -2;
  return 0;
}
```

### 6.2. 整数版の直線と線分（3.2 節・3.3 節）

- `Line(a, b, c)`: 直線 $ax+by+c=0$. 正規化してから持つ. `==` と `<` で比較できる. $(a,b)\ne(0,0)$ とする.
- `Line::through(P, Q)`: 相異なる 2 点 $P,Q$ を通る直線.
- `is_parallel(l, m)` / `is_perpendicular(l, m)`: 平行（一致を含む）か / 垂直か.
- `parallel_line(l, P)` / `perpendicular_line(l, P)`: 点 $P$ を通り $l$ に平行な直線 / 垂直な直線.
- `segments_intersect(A, B, C, D)`: 線分 $AB$ と線分 $CD$ が共有点をもつか（端点を含む）. $A\ne B$, $C\ne D$ とする.

```cpp title="line_int.cpp"
// 整数係数の直線 a x + b y + c = 0
// gcd(|a|, |b|, |c|) = 1 で, a > 0 または (a = 0 かつ b > 0) に正規化して持つ
struct Line {
  long long a, b, c;

  Line(long long a, long long b, long long c) : a(a), b(b), c(c) { normalize(); }

  // 相異なる 2 点 P, Q を通る直線
  static Line through(const Point &P, const Point &Q) {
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
Line parallel_line(const Line &l, const Point &P) { return Line(l.a, l.b, -(l.a * P.x + l.b * P.y)); }

// 点 P を通り l に垂直な直線
Line perpendicular_line(const Line &l, const Point &P) { return Line(l.b, -l.a, -(l.b * P.x - l.a * P.y)); }

// 線分 AB と線分 CD が共有点をもつか (端点を含む). A != B, C != D
bool segments_intersect(const Point &A, const Point &B, const Point &C, const Point &D) {
  return ccw(A, B, C) * ccw(A, B, D) <= 0 && ccw(C, D, A) * ccw(C, D, B) <= 0;
}
```

### 6.3. 浮動小数版の点（4.1 節・4.2 節）

- `Point`: `complex<long double>`. `Point(x, y)` で作る.
- `sgn(x)`: $x$ の符号. $|x|\le$ `EPS` なら $0$.
- `equals(p, q)`: 2 点が一致するか（距離が `EPS` 以下か）.
- `dot(a, b)` / `cross(a, b)`: 内積・外積.
- `cross(A, B, C)` / `ccw(A, B, C)`: 整数版と同じ. 一直線上かどうかは `sgn` で判定する.
- `read_point()`: 空白区切りの実数 2 つを読んで点を返す.

```cpp title="point_real.cpp"
using Real = long double;
using Point = complex<Real>;
const Real EPS = 1e-10;

// x の符号. |x| <= EPS なら 0
int sgn(Real x) { return x < -EPS ? -1 : (x > EPS ? 1 : 0); }

bool equals(const Point &a, const Point &b) { return sgn(abs(a - b)) == 0; }

Real dot(const Point &a, const Point &b) { return a.real() * b.real() + a.imag() * b.imag(); }
Real cross(const Point &a, const Point &b) { return a.real() * b.imag() - a.imag() * b.real(); }

// AB と AC の外積. 正なら A→B→C は反時計回り
Real cross(const Point &A, const Point &B, const Point &C) { return cross(B - A, C - A); }

// +1: 反時計回り, -1: 時計回り,
// +2: C→A→B の順に一直線上, -2: A→B→C の順に一直線上, 0: C が線分 AB 上
int ccw(const Point &A, const Point &B, const Point &C) {
  Point b = B - A, c = C - A;
  int s = sgn(cross(b, c));
  if (s != 0) return s;
  if (sgn(dot(b, c)) < 0) return +2;
  if (sgn(dot(b, b) - dot(c, c)) < 0) return -2;
  return 0;
}

Point read_point() {
  Real x, y;
  cin >> x >> y;
  return Point(x, y);
}
```

### 6.4. 浮動小数版の直線と線分（4.3 節）

- `Line(a, b)`: 相異なる 2 点 $a,b$ を通る直線. `l.dir()` は方向ベクトル $b-a$.
- `Line::from_equation(a, b, c)`: 直線 $ax+by+c=0$. $(a,b)\ne(0,0)$ とする.
- `Segment(a, b)`: 端点 $a,b$ の線分. $a\ne b$ とする. 直線を受け取る関数に渡すと、線分を含む直線として扱われる.
- `projection(l, P)` / `reflection(l, P)`: 点 $P$ から直線 $l$ に下ろした垂線の足 / 直線 $l$ に関して $P$ と線対称な点.
- `is_parallel(l, m)` / `is_orthogonal(l, m)`: 平行（一致を含む）か / 垂直か.
- `cross_point(l, m)`: 直線 $l$ と直線 $m$ の交点. $l$ と $m$ は平行でないとする.
- `intersect(x, y)`: 直線・線分 $x,y$ が共有点をもつか（端点を含む）.
- `dist(x, y)`: 点・直線・線分 $x,y$ の距離. 点と直線・線分の組は、直線・線分を先に書く.

```cpp title="line_real.cpp"
// 相異なる 2 点 a, b を通る直線
struct Line {
  Point a, b;

  Line() {}
  Line(const Point &a, const Point &b) : a(a), b(b) {}

  // 直線 A x + B y + C = 0. (A, B) != (0, 0)
  static Line from_equation(Real A, Real B, Real C) {
    if (abs(A) < abs(B)) return Line(Point(0, -C / B), Point(1, -(A + C) / B));
    return Line(Point(-C / A, 0), Point(-(B + C) / A, 1));
  }

  // 方向ベクトル
  Point dir() const { return b - a; }
};

// 端点 a, b の線分 (a != b)
struct Segment : Line {
  using Line::Line;
};

// 点 P から直線 l に下ろした垂線の足
Point projection(const Line &l, const Point &P) {
  Point d = l.dir();
  return l.a + d * (dot(P - l.a, d) / dot(d, d));
}

// 直線 l に関して P と線対称な点
Point reflection(const Line &l, const Point &P) { return projection(l, P) * Real(2) - P; }

// 平行か (一致を含む)
bool is_parallel(const Line &l, const Line &m) { return sgn(cross(l.dir(), m.dir())) == 0; }

// 垂直か
bool is_orthogonal(const Line &l, const Line &m) { return sgn(dot(l.dir(), m.dir())) == 0; }

// 直線 l と直線 m の交点. 平行でないこと
Point cross_point(const Line &l, const Line &m) {
  Point d = l.dir(), e = m.dir();
  return l.a + d * (cross(m.a - l.a, e) / cross(d, e));
}

// 共有点をもつか (端点を含む)
bool intersect(const Line &l, const Line &m) {
  return !is_parallel(l, m) || sgn(cross(l.dir(), m.a - l.a)) == 0;
}
bool intersect(const Line &l, const Segment &s) {
  return sgn(cross(l.dir(), s.a - l.a)) * sgn(cross(l.dir(), s.b - l.a)) <= 0;
}
bool intersect(const Segment &s, const Line &l) { return intersect(l, s); }
bool intersect(const Segment &s, const Segment &t) {
  return ccw(s.a, s.b, t.a) * ccw(s.a, s.b, t.b) <= 0 && ccw(t.a, t.b, s.a) * ccw(t.a, t.b, s.b) <= 0;
}

// 距離
Real dist(const Point &P, const Point &Q) { return abs(P - Q); }
Real dist(const Line &l, const Point &P) { return abs(cross(l.dir(), P - l.a)) / abs(l.dir()); }
Real dist(const Segment &s, const Point &P) {
  Point d = s.dir();
  if (sgn(dot(P - s.a, d)) < 0) return abs(P - s.a);
  if (sgn(dot(P - s.b, d)) > 0) return abs(P - s.b);
  return dist(Line(s), P);
}
Real dist(const Line &l, const Line &m) { return is_parallel(l, m) ? dist(l, m.a) : 0; }
Real dist(const Line &l, const Segment &s) {
  if (intersect(l, s)) return 0;
  return min(dist(l, s.a), dist(l, s.b));
}
Real dist(const Segment &s, const Line &l) { return dist(l, s); }
Real dist(const Segment &s, const Segment &t) {
  if (intersect(s, t)) return 0;
  return min({dist(s, t.a), dist(s, t.b), dist(t, s.a), dist(t, s.b)});
}
```
