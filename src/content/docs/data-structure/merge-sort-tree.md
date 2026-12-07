---
title: "Mergesort Tree"
sidebar:
  order: 6
---
## 1. 概要

更新のない列 $A = (A_0, \dots, A_{N-1})$ に対して、区間 $[l, r)$ と値 $x$ が与えられるたびに、**$A_l, \dots, A_{r-1}$ のうち $x$ 未満の要素の個数や総和**を求めるデータ構造.
セグメント木の各ノードに、そのノードの区間の値を昇順に並べた列を持たせる. 構築の手順がマージソートそのものなので、この名前で呼ばれる.

| 関数 | 3 章（基本形） | 4 章（fractional cascading） |
| --- | --- | --- |
| （コンストラクタ） | $O(N \log N)$ | $O(N \log N)$ |
| `count`（区間で値が $x$ 未満の個数） | $O(\log^2 N)$ | $O(\log N)$ |
| `sum`（区間で値が $x$ 未満の要素の総和） | $O(\log^2 N)$ | $O(\log N)$ |
| `kth_smallest`（区間の $k$ 番目に小さい値） | — | $O(\log^2 N)$ |
| メモリ | $O(N \log N)$ | $O(N \log N)$ |

同じクエリには [Wavelet Matrix](../../data-structure/wavelet-matrix/) でも答えられ、メモリも少ない.
マージソートツリーは実装が素直で、各ノードの列に累積和などの別のデータ構造を載せやすい.

## 2. 前提知識

- [セグメント木](../../data-structure/segment-tree/)（区間 $[l, r)$ を $O(\log N)$ 個のノードの区間に分解すること）
- **マージ**: 昇順の列 2 つを、合わせて昇順になるように 1 本にまとめる操作. 長さの和に比例する時間でできる（C++ では `std::merge`）.

## 3. マージソートツリー

### 3.1. 構造

$N$ 以上の最小の 2 冪を $N'$ とし、長さ $N'$ のセグメント木を考える. ノード $v$ $(1 \le v < 2N')$ が表す添字の区間を $I_v$ とする.
各ノード $v$ に、多重集合 $\lbrace A_i \mid i \in I_v \rbrace$ を昇順に並べた列 $S_v$ を持たせる.
葉 $N' + i$ の列は $S_{N'+i} = (A_i)$（$i \ge N$ なら空）で、内部ノードの列 $S_v$ は子の列 $S_{2v}$ と $S_{2v+1}$ をマージすれば得られる.

図 1 は $A = (5, 2, 7, 1, 5, 6, 0, 3)$ のマージソートツリーである. 色を付けたノードは 3.2 節の区間 $[1, 7)$ の分解に現れるノードである.

<svg viewBox="0 0 498 282" role="img" aria-label="A = (5, 2, 7, 1, 5, 6, 0, 3) のマージソートツリー. 区間 [1, 7) は 4 つのノードに分解される" class="geo-figure">
  <rect x="0.5" y="0.5" width="497" height="281" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <g fill="currentColor">
    <text x="133.0" y="30" text-anchor="middle" font-size="11">0</text>
    <text x="179.0" y="30" text-anchor="middle" font-size="11">1</text>
    <text x="225.0" y="30" text-anchor="middle" font-size="11">2</text>
    <text x="271.0" y="30" text-anchor="middle" font-size="11">3</text>
    <text x="317.0" y="30" text-anchor="middle" font-size="11">4</text>
    <text x="363.0" y="30" text-anchor="middle" font-size="11">5</text>
    <text x="409.0" y="30" text-anchor="middle" font-size="11">6</text>
    <text x="455.0" y="30" text-anchor="middle" font-size="11">7</text>
    <text x="100" y="59" text-anchor="end" font-size="12">幅 8</text>
    <rect x="113" y="40" width="362" height="30" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1" />
    <text x="133.0" y="60" text-anchor="middle" font-size="13">0</text>
    <text x="179.0" y="60" text-anchor="middle" font-size="13">1</text>
    <text x="225.0" y="60" text-anchor="middle" font-size="13">2</text>
    <text x="271.0" y="60" text-anchor="middle" font-size="13">3</text>
    <text x="317.0" y="60" text-anchor="middle" font-size="13">5</text>
    <text x="363.0" y="60" text-anchor="middle" font-size="13">5</text>
    <text x="409.0" y="60" text-anchor="middle" font-size="13">6</text>
    <text x="455.0" y="60" text-anchor="middle" font-size="13">7</text>
    <line x1="294.0" y1="70" x2="202.0" y2="104" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <line x1="294.0" y1="70" x2="386.0" y2="104" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <text x="100" y="123" text-anchor="end" font-size="12">幅 4</text>
    <rect x="113" y="104" width="178" height="30" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1" />
    <text x="133.0" y="124" text-anchor="middle" font-size="13">1</text>
    <text x="179.0" y="124" text-anchor="middle" font-size="13">2</text>
    <text x="225.0" y="124" text-anchor="middle" font-size="13">5</text>
    <text x="271.0" y="124" text-anchor="middle" font-size="13">7</text>
    <line x1="202.0" y1="134" x2="156.0" y2="168" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <line x1="202.0" y1="134" x2="248.0" y2="168" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <rect x="297" y="104" width="178" height="30" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1" />
    <text x="317.0" y="124" text-anchor="middle" font-size="13">0</text>
    <text x="363.0" y="124" text-anchor="middle" font-size="13">3</text>
    <text x="409.0" y="124" text-anchor="middle" font-size="13">5</text>
    <text x="455.0" y="124" text-anchor="middle" font-size="13">6</text>
    <line x1="386.0" y1="134" x2="340.0" y2="168" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <line x1="386.0" y1="134" x2="432.0" y2="168" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <text x="100" y="187" text-anchor="end" font-size="12">幅 2</text>
    <rect x="113" y="168" width="86" height="30" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1" />
    <text x="133.0" y="188" text-anchor="middle" font-size="13">2</text>
    <text x="179.0" y="188" text-anchor="middle" font-size="13">5</text>
    <line x1="156.0" y1="198" x2="133.0" y2="232" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <line x1="156.0" y1="198" x2="179.0" y2="232" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <rect x="205" y="168" width="86" height="30" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" />
    <text x="225.0" y="188" text-anchor="middle" font-size="13">1</text>
    <text x="271.0" y="188" text-anchor="middle" font-size="13">7</text>
    <line x1="248.0" y1="198" x2="225.0" y2="232" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <line x1="248.0" y1="198" x2="271.0" y2="232" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <rect x="297" y="168" width="86" height="30" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" />
    <text x="317.0" y="188" text-anchor="middle" font-size="13">5</text>
    <text x="363.0" y="188" text-anchor="middle" font-size="13">6</text>
    <line x1="340.0" y1="198" x2="317.0" y2="232" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <line x1="340.0" y1="198" x2="363.0" y2="232" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <rect x="389" y="168" width="86" height="30" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1" />
    <text x="409.0" y="188" text-anchor="middle" font-size="13">0</text>
    <text x="455.0" y="188" text-anchor="middle" font-size="13">3</text>
    <line x1="432.0" y1="198" x2="409.0" y2="232" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <line x1="432.0" y1="198" x2="455.0" y2="232" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <text x="100" y="251" text-anchor="end" font-size="12">A（葉）</text>
    <rect x="113" y="232" width="40" height="30" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1" />
    <text x="133.0" y="252" text-anchor="middle" font-size="13">5</text>
    <rect x="159" y="232" width="40" height="30" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" />
    <text x="179.0" y="252" text-anchor="middle" font-size="13">2</text>
    <rect x="205" y="232" width="40" height="30" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1" />
    <text x="225.0" y="252" text-anchor="middle" font-size="13">7</text>
    <rect x="251" y="232" width="40" height="30" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1" />
    <text x="271.0" y="252" text-anchor="middle" font-size="13">1</text>
    <rect x="297" y="232" width="40" height="30" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1" />
    <text x="317.0" y="252" text-anchor="middle" font-size="13">5</text>
    <rect x="343" y="232" width="40" height="30" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1" />
    <text x="363.0" y="252" text-anchor="middle" font-size="13">6</text>
    <rect x="389" y="232" width="40" height="30" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.8" />
    <text x="409.0" y="252" text-anchor="middle" font-size="13">0</text>
    <rect x="435" y="232" width="40" height="30" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1" />
    <text x="455.0" y="252" text-anchor="middle" font-size="13">3</text>
  </g>
</svg>

セグメント木の同じ深さのノードの区間は $[0, N')$ を分割するので、各深さの列の長さの和は $N$ である.
深さは $\log_2 N' + 1$ 段あるので、列の長さの総和は $O(N \log N)$ で、マージによる構築も $O(N \log N)$ 時間である.

### 3.2. $x$ 未満の要素の個数

区間 $[l, r)$ を、セグメント木と同じように $O(\log N)$ 個のノード $v_1, \dots, v_m$ の区間 $I_{v_1}, \dots, I_{v_m}$ に分解する.
各 $S_{v_j}$ は昇順なので、$S_{v_j}$ のうち $x$ 未満の要素の個数は二分探索（`lower_bound`）で $O(\log N)$ 時間で求まる. $S_{v_1}, \dots, S_{v_m}$ での個数の和が答えである.
全体で $O(\log^2 N)$ 時間である.

例えば図 1 で $[1, 7)$ のうち $5$ 未満の個数を求めると、$[1, 7)$ は $I = [1, 2), [2, 4), [4, 6), [6, 7)$ のノードに分解され、それぞれの列 $(2), (1, 7), (5, 6), (0)$ の $5$ 未満の個数は $1, 1, 0, 1$ なので、答えは $3$ である.

「$a$ 以上 $b$ 未満の個数」は「$b$ 未満の個数」から「$a$ 未満の個数」を引けばよい.

### 3.3. $x$ 未満の要素の総和

各ノード $v$ で、$S_v$ の累積和 $\mathrm{acc}_v(p) = (S_v \text{ の先頭 } p \text{ 個の総和})$ を前計算しておく.
3.2 節と同じく、分解した各ノード $v_j$ で $S_{v_j}$ のうち $x$ 未満の個数 $p_j$ を二分探索で求め、$\mathrm{acc}_{v_j}(p_j)$ を足せばよい.
$S_{v_j}$ の先頭 $p_j$ 個がちょうど $S_{v_j}$ の $x$ 未満の要素なので正しい. 時間は $O(\log^2 N)$ である.

### 3.4. 応用

- **別の重みの総和**: 各要素に重み $w_i$ があるとき、$S_v$ の各要素について $w_i$ の累積和を持てば、「$[l, r)$ で $A_i < x$ となる $i$ の $w_i$ の総和」が求まる.
- **二次元の矩形クエリ**: 点 $(x_i, y_i)$ を $x$ 座標の昇順に並べ、$y$ 座標を並べた列を $A$ とする. 「$x$ が $[x_l, x_r)$、$y$ が $[y_l, y_r)$ に入る点の個数」は、$x$ 座標が $[x_l, x_r)$ に入る点の並び順での区間 $[l, r)$（二分探索で求まる）で $A$ の値が $[y_l, y_r)$ に入る個数である. マージソートツリーはこの形の領域木（range tree）である.
- **重みの一点更新**: 累積和の代わりに各ノードに Fenwick Tree を載せると、点の重み $w_i$ の更新と総和の取得がどちらも $O(\log^2 N)$ でできる（点の集合自体は変えられない）.

## 4. Fractional Cascading

3 章では分解した $O(\log N)$ 個のノードそれぞれで二分探索をするので $O(\log^2 N)$ かかる.
親の列 $S_v$ での位置から子の列 $S_{2v}, S_{2v+1}$ での位置を $O(1)$ で求められるようにしておくと、二分探索は根で 1 回するだけで済む.
このように、関連する複数の列で同じ値を二分探索するときに、1 つの列での結果から次の列での結果を求めて速くする手法を **fractional cascading** という.

### 4.1. 子の列での位置

各内部ノード $v$ と $0 \le p \le |S_v|$ について

$$
\mathrm{left}_v(p) = (S_v \text{ の先頭 } p \text{ 個のうち、} S_{2v} \text{ から来た要素の個数})
$$

とおく. $\mathrm{left}_v$ は、$S_{2v}$ と $S_{2v+1}$ をマージするときに、各ステップで $S_{2v}$ から取り出した個数を記録すれば求まる.
$A_i$ が等しい要素は区別し、マージで $S_{2v}$ と $S_{2v+1}$ のどちらから来たかを固定して考える.

<a id="claim-4-1"></a>

:::note[主張 4.1]
内部ノード $v$ と $0 \le p \le |S_v|$ について、$S_v$ の先頭 $p$ 個の要素は、$S_{2v}$ の先頭 $\mathrm{left}_v(p)$ 個と $S_{2v+1}$ の先頭 $p - \mathrm{left}_v(p)$ 個を合わせたものである.
特に、$S_v$ のうち $x$ 未満の要素の個数を $p$ とすると、$S_{2v}$ のうち $x$ 未満の要素の個数は $\mathrm{left}_v(p)$、$S_{2v+1}$ のうち $x$ 未満の要素の個数は $p - \mathrm{left}_v(p)$ である.
:::

<details>
<summary>証明</summary>

マージは $S_{2v}$ と $S_{2v+1}$ のそれぞれから先頭の要素を順に取り出して $S_v$ の末尾に置く操作なので、$S_v$ の先頭 $p$ 個のうち $S_{2v}$ から来た $\mathrm{left}_v(p)$ 個は $S_{2v}$ の先頭 $\mathrm{left}_v(p)$ 個であり、$S_{2v+1}$ から来た $p - \mathrm{left}_v(p)$ 個は $S_{2v+1}$ の先頭 $p - \mathrm{left}_v(p)$ 個である.

後半の主張を示す. $S_v$ は昇順なので、$S_v$ の先頭 $p$ 個は $I_v$ の要素のうち値が $x$ 未満のものすべてである. $S_v$ の先頭 $p$ 個のうち $S_{2v}$ から来たものは、$I_{2v}$ の要素のうち値が $x$ 未満のものすべてなので、$S_{2v}$ のうち $x$ 未満の要素の個数は $\mathrm{left}_v(p)$ である. $S_{2v+1}$ も同様である. $\square$

</details>

例えば図 1 の根 $v = 1$ では、$S_1 = (0, 1, 2, 3, 5, 5, 6, 7)$ は $S_2 = (1, 2, 5, 7)$ と $S_3 = (0, 3, 5, 6)$ のマージで、$\mathrm{left}_1$ は次のようになる（等しい $5$ は $S_2$ から先に取り出す）.

| $p$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $S_1$ の $p$ 番目（0-indexed）の要素の出どころ | $S_3$ | $S_2$ | $S_2$ | $S_3$ | $S_2$ | $S_3$ | $S_3$ | $S_2$ | — |
| $\mathrm{left}_1(p)$ | 0 | 0 | 1 | 2 | 2 | 3 | 3 | 3 | 4 |

$x = 5$ なら、$S_1$ のうち $5$ 未満の個数は $p = 4$ で、$S_2$ では $\mathrm{left}_1(4) = 2$ 個（$1, 2$）、$S_3$ では $4 - 2 = 2$ 個（$0, 3$）である.

$\mathrm{left}_v$ で子の列での位置を求めるのは、[Wavelet Tree](../../data-structure/wavelet-matrix/) で rank を使って子の区間を求めるのと同じ考え方である（Wavelet Tree は添字の順に並べた列を値で振り分け、マージソートツリーは値の順に並べた列を添字で振り分ける）.

### 4.2. 個数と総和

区間 $[l, r)$ を固定する. ノード $v$ と $0 \le p \le |S_v|$ について、$S_v$ の先頭 $p$ 個のうち、元の添字が $[l, r)$ に入る要素の個数を $c_v(p)$ とおく. 主張 4.1 より

$$
c_v(p) = \begin{cases}
p & (I_v \subseteq [l, r)) \\
0 & (I_v \cap [l, r) = \emptyset) \\
c_{2v}(\mathrm{left}_v(p)) + c_{2v+1}(p - \mathrm{left}_v(p)) & (\text{それ以外})
\end{cases}
$$

である. この再帰で訪れるノードは、セグメント木の再帰による区間クエリと同じく各深さで $O(1)$ 個なので、$c_1(p)$ は $O(\log N)$ 時間で求まる.

$[l, r)$ で値が $x$ 未満の要素の個数は、根で二分探索して $S_1$ のうち $x$ 未満の個数 $p$ を求め、$c_1(p)$ を計算すればよい. 全体で $O(\log N)$ 時間である.
総和は、$I_v \subseteq [l, r)$ のときに $p$ の代わりに $\mathrm{acc}_v(p)$ を返せばよい.

メモリは、$\mathrm{left}_v$ と $\mathrm{acc}_v$ を各ノードに持つので $O(N \log N)$ である. 根以外の $S_v$ はクエリで使わないので、構築後に捨ててよい.

### 4.3. $k$ 番目に小さい値

$c_1(p)$ は $p$ について単調増加で、$c_1(p) - c_1(p-1) = 1$ となるのは $S_1$ の $p - 1$ 番目（0-indexed）の要素の添字が $[l, r)$ に入るときである.
よって、$c_1(p) \ge k + 1$ となる最小の $p$ を $p^\ast$ とすると、$S_1$ の $p^\ast - 1$ 番目の要素が $A_l, \dots, A_{r-1}$ の $k$ 番目（0-indexed）に小さい値である.
$p^\ast$ は $p$ についての二分探索で求まり、各ステップで $c_1(p)$ を $O(\log N)$ 時間で計算するので、全体で $O(\log^2 N)$ 時間である.

3 章の基本形でも、答えの値を二分探索して `count` を呼べば $O(\log^3 N)$ 時間で求まる.

## 5. 参考資料

- [Segment Tree - cp-algorithms](https://cp-algorithms.com/data_structures/segment_tree.html)（"Saving the entire subarrays in each vertex" の節: 各ノードにソート済みの列を持つマージソートツリーの構造と計算量. "Acceleration with fractional cascading" の節: 子の列での位置を前計算して二分探索を根の 1 回にする方法. 区間の $k$ 番目に小さい値をマージソートツリーで $O(\log^3 n)$ で求める方法）
- [Fractional cascading - Wikipedia](https://en.wikipedia.org/wiki/Fractional_cascading)（関連する複数の列での同じ値の二分探索をまとめて速くする、一般の fractional cascading）
- [Range tree - Wikipedia](https://en.wikipedia.org/wiki/Range_tree)（領域木: 各ノードに下の次元の構造を持たせる矩形クエリのデータ構造と、fractional cascading でクエリの $\log$ を 1 つ落とせること）

## 6. コード

### 6.1. マージソートツリー（3 章）

- `merge_sort_tree<T, U = long long>`: 型 `T` の列を管理する. 総和は型 `U` で計算する.
- `merge_sort_tree(a)`: 列 `a` で構築する. $O(n \log n)$.
- `count(l, r, upper)`: $l \le i < r$ かつ $A_i < \mathrm{upper}$ となる $i$ の個数を返す. $O(\log^2 n)$.
- `count(l, r, lower, upper)`: $l \le i < r$ かつ $\mathrm{lower} \le A_i < \mathrm{upper}$ となる $i$ の個数を返す. $O(\log^2 n)$.
- `sum(l, r, upper)`: $l \le i < r$ かつ $A_i < \mathrm{upper}$ となる $A_i$ の総和を返す. $O(\log^2 n)$.
- `sum(l, r, lower, upper)`: $l \le i < r$ かつ $\mathrm{lower} \le A_i < \mathrm{upper}$ となる $A_i$ の総和を返す. $O(\log^2 n)$.

```cpp title="merge_sort_tree.cpp"
// 列 a の区間 [l, r) について、値が upper 未満の要素の個数・総和を求める
template <class T, class U = long long>
struct merge_sort_tree {
  // 列 a で構築する. O(n log n)
  merge_sort_tree(const vector<T>& a) : n(a.size()), sz(1) {
    while (sz < n) sz <<= 1;
    vals.resize(2 * sz);
    acc.resize(2 * sz);
    for (int i = 0; i < n; i++) vals[sz + i] = {a[i]};
    // 子の列をマージして親の列を作る
    for (int v = sz - 1; v >= 1; v--) {
      merge(vals[2 * v].begin(), vals[2 * v].end(), vals[2 * v + 1].begin(),
            vals[2 * v + 1].end(), back_inserter(vals[v]));
    }
    // acc[v][p]: vals[v] の先頭 p 個の総和
    for (int v = 1; v < 2 * sz; v++) {
      acc[v].assign(vals[v].size() + 1, U(0));
      for (size_t p = 0; p < vals[v].size(); p++) acc[v][p + 1] = acc[v][p] + vals[v][p];
    }
  }

  // l <= i < r かつ a[i] < upper を満たす i の個数. O(log^2 n)
  int count(int l, int r, T upper) const {
    assert(0 <= l && l <= r && r <= n);
    int res = 0;
    for (l += sz, r += sz; l < r; l >>= 1, r >>= 1) {
      if (l & 1) res += lower(l++, upper);
      if (r & 1) res += lower(--r, upper);
    }
    return res;
  }

  // l <= i < r かつ lower <= a[i] < upper を満たす i の個数. O(log^2 n)
  int count(int l, int r, T lower, T upper) const {
    if (lower >= upper) return 0;
    return count(l, r, upper) - count(l, r, lower);
  }

  // l <= i < r かつ a[i] < upper を満たす a[i] の総和. O(log^2 n)
  U sum(int l, int r, T upper) const {
    assert(0 <= l && l <= r && r <= n);
    U res = 0;
    for (l += sz, r += sz; l < r; l >>= 1, r >>= 1) {
      if (l & 1) res += acc[l][lower(l, upper)], l++;
      if (r & 1) --r, res += acc[r][lower(r, upper)];
    }
    return res;
  }

  // l <= i < r かつ lower <= a[i] < upper を満たす a[i] の総和. O(log^2 n)
  U sum(int l, int r, T lower, T upper) const {
    if (lower >= upper) return 0;
    return sum(l, r, upper) - sum(l, r, lower);
  }

 private:
  int n, sz;
  vector<vector<T>> vals;  // vals[v]: ノード v の区間の値を昇順に並べた列
  vector<vector<U>> acc;   // acc[v][p]: vals[v] の先頭 p 個の総和

  // vals[v] のうち upper 未満の個数
  int lower(int v, T upper) const {
    return lower_bound(vals[v].begin(), vals[v].end(), upper) - vals[v].begin();
  }
};
```

使用例:

```cpp
merge_sort_tree<int> mst(a);
int cnt = mst.count(l, r, lo, hi);      // a[l, r) のうち lo 以上 hi 未満の個数
long long s = mst.sum(l, r, lo, hi);    // その総和
```

### 6.2. Fractional cascading 版（4 章）

- `merge_sort_tree_fc<T, U = long long>`: 型 `T` の列を管理する. 総和は型 `U` で計算する.
- `merge_sort_tree_fc(a)`: 列 `a` で構築する. $O(n \log n)$.
- `count(l, r, upper)` / `count(l, r, lower, upper)`: 6.1 節と同じ. $O(\log n)$.
- `sum(l, r, upper)` / `sum(l, r, lower, upper)`: 6.1 節と同じ. $O(\log n)$.
- `kth_smallest(l, r, k)`: $A_l, \dots, A_{r-1}$ のうち $k$ 番目（0-indexed）に小さい値を返す. $0 \le k < r - l$. $O(\log^2 n)$.

```cpp title="merge_sort_tree_fc.cpp"
// merge_sort_tree に fractional cascading を入れて、二分探索を根の 1 回にしたもの
template <class T, class U = long long>
struct merge_sort_tree_fc {
  // 列 a で構築する. O(n log n)
  merge_sort_tree_fc(const vector<T>& a) : n(a.size()), sz(1) {
    while (sz < n) sz <<= 1;
    vector<vector<T>> vals(2 * sz);
    left.resize(sz);
    acc.resize(2 * sz);
    for (int i = 0; i < n; i++) vals[sz + i] = {a[i]};
    for (int v = sz - 1; v >= 1; v--) {
      const auto &L = vals[2 * v], &R = vals[2 * v + 1];
      auto& S = vals[v];
      S.reserve(L.size() + R.size());
      left[v].reserve(L.size() + R.size() + 1);
      left[v].push_back(0);
      // マージしながら、S の先頭 p 個のうち左の子から来た個数 left[v][p] を記録する
      size_t i = 0, j = 0;
      while (i < L.size() || j < R.size()) {
        if (j == R.size() || (i < L.size() && L[i] <= R[j])) {
          S.push_back(L[i++]);
        } else {
          S.push_back(R[j++]);
        }
        left[v].push_back(i);
      }
    }
    for (int v = 1; v < 2 * sz; v++) {
      acc[v].assign(vals[v].size() + 1, U(0));
      for (size_t p = 0; p < vals[v].size(); p++) acc[v][p + 1] = acc[v][p] + vals[v][p];
    }
    sorted = move(vals[1]);
  }

  // l <= i < r かつ a[i] < upper を満たす i の個数. O(log n)
  int count(int l, int r, T upper) const {
    assert(0 <= l && l <= r && r <= n);
    return count_prefix(1, 0, sz, l, r, root_pos(upper));
  }

  // l <= i < r かつ lower <= a[i] < upper を満たす i の個数. O(log n)
  int count(int l, int r, T lower, T upper) const {
    if (lower >= upper) return 0;
    return count(l, r, upper) - count(l, r, lower);
  }

  // l <= i < r かつ a[i] < upper を満たす a[i] の総和. O(log n)
  U sum(int l, int r, T upper) const {
    assert(0 <= l && l <= r && r <= n);
    return sum_prefix(1, 0, sz, l, r, root_pos(upper));
  }

  // l <= i < r かつ lower <= a[i] < upper を満たす a[i] の総和. O(log n)
  U sum(int l, int r, T lower, T upper) const {
    if (lower >= upper) return 0;
    return sum(l, r, upper) - sum(l, r, lower);
  }

  // a[l, r) の中で k 番目 (0-indexed) に小さい値. O(log^2 n)
  T kth_smallest(int l, int r, int k) const {
    assert(0 <= l && l < r && r <= n && 0 <= k && k < r - l);
    // count_prefix(.., lo) <= k < count_prefix(.., hi) を保つ
    int lo = 0, hi = n;
    while (hi - lo > 1) {
      int mid = (lo + hi) / 2;
      (count_prefix(1, 0, sz, l, r, mid) > k ? hi : lo) = mid;
    }
    return sorted[hi - 1];
  }

 private:
  int n, sz;
  vector<T> sorted;         // 根の列（a を昇順に並べたもの）
  vector<vector<int>> left;  // left[v][p]: ノード v の列の先頭 p 個のうち左の子から来た個数
  vector<vector<U>> acc;     // acc[v][p]: ノード v の列の先頭 p 個の総和

  int root_pos(T upper) const { return lower_bound(sorted.begin(), sorted.end(), upper) - sorted.begin(); }

  // ノード v（区間 [a, b)）の列の先頭 p 個のうち、添字が [l, r) に入る要素の個数
  int count_prefix(int v, int a, int b, int l, int r, int p) const {
    if (p == 0 || r <= a || b <= l) return 0;
    if (l <= a && b <= r) return p;
    int m = (a + b) / 2, q = left[v][p];
    return count_prefix(2 * v, a, m, l, r, q) + count_prefix(2 * v + 1, m, b, l, r, p - q);
  }

  // ノード v（区間 [a, b)）の列の先頭 p 個のうち、添字が [l, r) に入る要素の総和
  U sum_prefix(int v, int a, int b, int l, int r, int p) const {
    if (p == 0 || r <= a || b <= l) return 0;
    if (l <= a && b <= r) return acc[v][p];
    int m = (a + b) / 2, q = left[v][p];
    return sum_prefix(2 * v, a, m, l, r, q) + sum_prefix(2 * v + 1, m, b, l, r, p - q);
  }
};
```

使用例:

```cpp
merge_sort_tree_fc<int> mst(a);
int cnt = mst.count(l, r, lo, hi);                  // a[l, r) のうち lo 以上 hi 未満の個数
int med = mst.kth_smallest(l, r, (r - l) / 2);      // a[l, r) の中央値
```
