---
title: "Merge Sort Tree"
sidebar:
  order: 6
---
## 1. 概要

更新のない列 $A = (A_0, \dots, A_{N-1})$ に対して、区間 $[l, r)$ と値 $x$ が与えられるたびに、**$A_l, \dots, A_{r-1}$ のうち $x$ 未満の要素の個数や総和**を求めるデータ構造.
セグメント木の各ノードに、そのノードの区間の値を昇順に並べた列を持たせる. 構築の手順がマージソートそのものなので、この名前で呼ばれる.

| 関数 | 3 章（基本形） | 4 章（fractional cascading） | 5 章（一点更新） |
| --- | --- | --- | --- |
| （コンストラクタ） | $O(N \log N)$ | $O(N \log N)$ | $O(M \log M)$ |
| `set`（一点更新） | — | — | $O(\log^2 M)$ |
| `count`（区間で値が $x$ 未満の個数） | $O(\log^2 N)$ | $O(\log N)$ | $O(\log^2 M)$ |
| `sum`（区間で値が $x$ 未満の要素の総和） | $O(\log^2 N)$ | $O(\log N)$ | $O(\log^2 M)$ |
| `kth_smallest`（区間の $k$ 番目に小さい値） | — | $O(\log^2 N)$ | $O(\log^2 M)$ |
| `min_largest_count`（大きい方から取って総和が $s$ 以上になる最小の個数） | — | — | $O(\log^2 M)$ |
| メモリ | $O(N \log N)$ | $O(N \log N)$ | $O(M \log M)$ |

5 章の構造は、更新クエリをすべて先読みできるとき（オフライン）に、値の一点更新 $A_c \leftarrow x$ に対応する. $M$ は初期値と更新で現れる（値, 添字）の組の個数で、更新の回数を $Q$ とすると $M \le N + Q$ である.

更新がなければ、同じクエリには [Wavelet Matrix](../../data-structure/wavelet-matrix/) でも答えられ、メモリも少ない.
Merge Sort Tree は実装が素直で、各ノードの列に累積和や Fenwick Tree などの別のデータ構造を載せやすい.

## 2. 前提知識

- [セグメント木](../../data-structure/segment-tree/)（区間 $[l, r)$ を $O(\log N)$ 個のノードの区間に分解すること）
- **マージ**: 昇順の列 2 つを、合わせて昇順になるように 1 本にまとめる操作. 長さの和に比例する時間でできる（C++ では `std::merge`）.
- **Fenwick Tree**（5 章のみ）: 長さ $n$ の列の一点加算と、先頭 $p$ 個の和を、どちらも $O(\log n)$ 時間で行うデータ構造.

## 3. Merge Sort Tree

### 3.1. 構造

$N$ 以上の最小の 2 冪を $N'$ とし、長さ $N'$ のセグメント木を考える. ノード $v$ $(1 \le v < 2N')$ が表す添字の区間を $I_v$ とする.
各ノード $v$ に、多重集合 $\lbrace A_i \mid i \in I_v \rbrace$ を昇順に並べた列 $S_v$ を持たせる.
葉 $N' + i$ の列は $S_{N'+i} = (A_i)$（$i \ge N$ なら空）で、内部ノードの列 $S_v$ は子の列 $S_{2v}$ と $S_{2v+1}$ をマージすれば得られる.

図 1 は $A = (5, 2, 7, 1, 5, 6, 0, 3)$ のMerge Sort Treeである. 色を付けたノードは 3.2 節の区間 $[1, 7)$ の分解に現れるノードである.

<svg viewBox="0 0 498 282" role="img" aria-label="A = (5, 2, 7, 1, 5, 6, 0, 3) のMerge Sort Tree. 区間 [1, 7) は 4 つのノードに分解される" class="geo-figure">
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
- **二次元の矩形クエリ**: 点 $(x_i, y_i)$ を $x$ 座標の昇順に並べ、$y$ 座標を並べた列を $A$ とする. 「$x$ が $[x_l, x_r)$、$y$ が $[y_l, y_r)$ に入る点の個数」は、$x$ 座標が $[x_l, x_r)$ に入る点の並び順での区間 $[l, r)$（二分探索で求まる）で $A$ の値が $[y_l, y_r)$ に入る個数である. Merge Sort Treeはこの形の領域木（range tree）である.
- **重みの一点更新**: 累積和の代わりに各ノードに Fenwick Tree を載せると、点の重み $w_i$ の更新と総和の取得がどちらも $O(\log^2 N)$ でできる（値 $A_i$ 自体の更新は 5 章）.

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

$\mathrm{left}_v$ で子の列での位置を求めるのは、[Wavelet Tree](../../data-structure/wavelet-matrix/) で rank を使って子の区間を求めるのと同じ考え方である（Wavelet Tree は添字の順に並べた列を値で振り分け、Merge Sort Treeは値の順に並べた列を添字で振り分ける）.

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

## 5. 一点更新

3 章・4 章の構造では、$A_c$ を変えると、$A_c$ を含む各ノード $v$ の列 $S_v$ の中で $A_c$ の位置が変わるので、更新に対応しにくい.
5 章では次の 2 つの工夫で、一点更新 $A_c \leftarrow x$ に対応する.

- 更新で現れる値を先読みして（オフライン）、各列の中での位置が変わらないようにする.
- 3 章とは添字と値の役割を入れかえ、ノードを値の順に分け、各ノードの中では添字の順に並べる. こうすると根から降りて $k$ 番目の値などを探せる.

### 5.1. スロット

更新 $A_c \leftarrow x$ をすべて先に読めるとし、更新の回数を $Q$ とする.
初期の組 $(A_i, i)$ $(0 \le i < N)$ と、更新の組 $(x, c)$ をすべて集め、重複を除いて辞書順に並べた列を $e_0, \dots, e_{M-1}$ とする（$M \le N + Q$）. $e_s$ を**スロット** $s$ とよぶ.

ある時点で、$e_s = (y, i)$ について $A_i = y$ であるとき、スロット $s$ は**有効**であるという.
各添字 $i$ について有効なスロットはちょうど 1 つで、$A_l, \dots, A_{r-1}$ は、有効なスロットのうち添字が $[l, r)$ に入るものの値をすべて集めたものである.
更新 $A_c \leftarrow x$ は、スロット $(A_c, c)$ を無効にしてスロット $(x, c)$ を有効にする操作になる.

スロットは値の昇順に並んでいるので、値が $x$ 未満のスロットは先頭の $p_x$ 個 $e_0, \dots, e_{p_x - 1}$ であり、$p_x$ は二分探索で求まる.

### 5.2. 構造

$M$ 以上の最小の 2 冪を $M'$ とし、長さ $M'$ のセグメント木を**スロットの番号**の上に作る. ノード $v$ が表すスロットの番号の区間を $J_v$ とする.
各ノード $v$ に、$J_v$ のスロットを添字の昇順（添字が等しければスロットの番号の昇順）に並べた列 $T_v$ を持たせる. $T_v$ は 3 章と同じく、子の列 $T_{2v}, T_{2v+1}$ をマージすれば作れる.
さらに $T_v$ の上に Fenwick Tree を 2 つ載せ、$T_v$ の各位置のスロットについて「有効なら $1$、無効なら $0$」と「有効なら値、無効なら $0$」を管理する.

$T_v$ は添字の昇順なので、$T_v$ のスロットのうち添字が $[l, r)$ に入るものは $T_v$ の連続する位置 $[\alpha, \beta)$ を占め、$\alpha, \beta$ は二分探索で求まる.
2 つの Fenwick Tree で位置 $[\alpha, \beta)$ の和をとれば、

- $\mathrm{cnt}_v(l, r)$: $J_v$ のスロットのうち、有効で添字が $[l, r)$ に入るものの個数
- $\mathrm{sum}_v(l, r)$: $J_v$ のスロットのうち、有効で添字が $[l, r)$ に入るものの値の総和

が $O(\log M)$ 時間で求まる. 5.1 節より、$\mathrm{cnt}_v(l, r)$ は $A_l, \dots, A_{r-1}$ のうちスロットが $J_v$ に入る要素の個数である.

スロット $s$ の有効・無効を切りかえるときは、$s$ を含むノード（葉 $M' + s$ とその祖先、$O(\log M)$ 個）それぞれで、$T_v$ の中の $s$ の位置を二分探索で求めて Fenwick Tree を更新する.
よって一点更新は $O(\log^2 M)$ 時間である. メモリは 3 章と同じく $O(M \log M)$ である.

更新がないときは、5.2 節の木は（各ノードの列を値で振り分ける）[Wavelet Tree](../../data-structure/wavelet-matrix/) と同じものである.

### 5.3. 個数と総和

$[l, r)$ で値が $x$ 未満の要素の個数は、スロットの区間 $[0, p_x)$ をセグメント木で $O(\log M)$ 個のノード $v_1, \dots, v_m$ に分解し、$\mathrm{cnt}_{v_1}(l, r) + \cdots + \mathrm{cnt}_{v_m}(l, r)$ を計算すればよい.
総和は $\mathrm{cnt}$ の代わりに $\mathrm{sum}$ を足す. どちらも $O(\log^2 M)$ 時間である.

### 5.4. 根から降りる

5.2 節の木では、各ノード $v$ について、$J_{2v}$ のスロットの値はすべて $J_{2v+1}$ のスロットの値以下である. そこで、根から葉へ 1 本の道を降りながら答えを探せる.
各ノードで $\mathrm{cnt}$ や $\mathrm{sum}$ を $O(\log M)$ 時間で求めるので、どちらのクエリも $O(\log^2 M)$ 時間である.

**$k$ 番目に小さい値（0-indexed）**: 根から始め、ノード $v$ で $c = \mathrm{cnt}_{2v}(l, r)$ を求める.

1. $k < c$ なら、ノード $2v$ に進む.
2. $c \le k$ なら、$k \leftarrow k - c$ としてノード $2v+1$ に進む.

葉 $M' + s$ に着いたら、$e_s$ の値が答えである. 3 章で答えの値を二分探索するのと違い、二分探索の分の $\log$ がかからない.

**大きい方から取って総和が $s$ 以上になる最小の個数**: $A$ の値はすべて非負とする. $A_l, \dots, A_{r-1}$ から大きい順に取っていき、取った値の総和が $s$ 以上になる最小の個数 $m$ を求める. 全部取っても $s$ 未満なら $-1$ とする.
$s \le 0$ なら $m = 0$ なので、$s > 0$ とする. $\mathrm{sum}_1(l, r) < s$ なら $-1$ を返す.
それ以外は、$m = 0$、ノード $v = 1$ から始めて、「ノード $v$ の $\mathrm{sum}_v(l, r) \ge s$ かつ $s > 0$」を保ちながら降りる. ノード $v$ で $c = \mathrm{cnt}_{2v+1}(l, r)$、$t = \mathrm{sum}_{2v+1}(l, r)$ を求め、

1. $t \ge s$ なら、ノード $2v+1$ に進む. スロットが $J_{2v+1}$ に入る要素だけで総和が $s$ 以上になり、それらの要素はスロットが $J_{2v}$ に入る要素以上の値なので、大きい順に取ると $J_{2v+1}$ の要素を取り終える前に総和が $s$ 以上になる.
2. $t < s$ なら、スロットが $J_{2v+1}$ に入る要素はすべて取ることになる. $m \leftarrow m + c$、$s \leftarrow s - t$ としてノード $2v$ に進む.

葉に着いたら、葉のスロットの値は $s$ 以上なので、$m + 1$ が答えである.

## 6. 参考資料

- [Segment Tree - cp-algorithms](https://cp-algorithms.com/data_structures/segment_tree.html)（"Saving the entire subarrays in each vertex" の節: 各ノードにソート済みの列を持つMerge Sort Treeの構造と計算量. "Acceleration with fractional cascading" の節: 子の列での位置を前計算して二分探索を根の 1 回にする方法. 区間の $k$ 番目に小さい値をMerge Sort Treeで $O(\log^3 n)$ で求める方法）
- [Fractional cascading - Wikipedia](https://en.wikipedia.org/wiki/Fractional_cascading)（関連する複数の列での同じ値の二分探索をまとめて速くする、一般の fractional cascading）
- [Range tree - Wikipedia](https://en.wikipedia.org/wiki/Range_tree)（領域木: 各ノードに下の次元の構造を持たせる矩形クエリのデータ構造と、fractional cascading でクエリの $\log$ を 1 つ落とせること）
- [ABC467 G 解説 - AtCoder](https://atcoder.jp/contests/abc467/editorial/23435)（5 章: 添字と値の役割を入れかえた Merge Sort Tree で根から降りる方法と、累積和を Fenwick Tree に置きかえて一点更新に対応すること）
- [Fenwick Tree - AtCoder Library](https://atcoder.github.io/ac-library/production/document_ja/fenwicktree.html)（Fenwick Tree の操作と計算量）

## 7. コード

### 7.1. Merge Sort Tree（3 章）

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

### 7.2. Fractional cascading 版（4 章）

- `merge_sort_tree_fc<T, U = long long>`: 型 `T` の列を管理する. 総和は型 `U` で計算する.
- `merge_sort_tree_fc(a)`: 列 `a` で構築する. $O(n \log n)$.
- `count(l, r, upper)` / `count(l, r, lower, upper)`: 7.1 節と同じ. $O(\log n)$.
- `sum(l, r, upper)` / `sum(l, r, lower, upper)`: 7.1 節と同じ. $O(\log n)$.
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

### 7.3. 一点更新版（5 章）

- `updatable_merge_sort_tree<T, U = long long>`: 型 `T` の列を管理する. 総和は型 `U` で計算する. 以下 $m = n + |\mathrm{upd}|$.
- `updatable_merge_sort_tree(a, upd)`: 列 `a` で構築する. `upd` には、後で `set(i, x)` で使う組 `(i, x)` をすべて入れる. $O(m \log m)$.
- `set(i, x)`: $A_i \leftarrow x$. `(i, x)` は `upd` に入れたものであること. $O(\log^2 m)$.
- `get(i)`: $A_i$ を返す. $O(1)$.
- `count(l, r, upper)` / `count(l, r, lower, upper)`: 7.1 節と同じ. $O(\log^2 m)$.
- `sum(l, r, upper)` / `sum(l, r, lower, upper)`: 7.1 節と同じ. $O(\log^2 m)$.
- `kth_smallest(l, r, k)`: $A_l, \dots, A_{r-1}$ のうち $k$ 番目（0-indexed）に小さい値を返す. $0 \le k < r - l$. $O(\log^2 m)$.
- `min_largest_count(l, r, s)`: $A_l, \dots, A_{r-1}$ から大きい順に取っていき、総和が $s$ 以上になる最小の個数を返す. 全部取っても $s$ 未満なら $-1$. $A$ の値はすべて非負であること. $O(\log^2 m)$.

```cpp title="updatable_merge_sort_tree.cpp"
// 一点更新に対応した Merge Sort Tree. set で使う (i, x) は構築時にすべて渡す
template <class T, class U = long long>
struct updatable_merge_sort_tree {
  // 列 a と、set(i, x) で使う (i, x) の一覧 upd で構築する. m = n + |upd| として O(m log m)
  updatable_merge_sort_tree(const vector<T>& a, const vector<pair<int, T>>& upd)
      : n(a.size()), cur(a) {
    // スロット: 現れうる (値, 添字) を昇順に並べたもの
    for (int i = 0; i < n; i++) keys.emplace_back(a[i], i);
    for (auto [i, x] : upd) keys.emplace_back(x, i);
    sort(keys.begin(), keys.end());
    keys.erase(unique(keys.begin(), keys.end()), keys.end());
    int m = keys.size();
    sz = 1;
    while (sz < m) sz <<= 1;
    pos.resize(2 * sz);
    fw_cnt.resize(2 * sz);
    fw_sum.resize(2 * sz);
    for (int s = 0; s < m; s++) pos[sz + s] = {{keys[s].second, s}};
    for (int v = sz - 1; v >= 1; v--) {
      merge(pos[2 * v].begin(), pos[2 * v].end(), pos[2 * v + 1].begin(), pos[2 * v + 1].end(),
            back_inserter(pos[v]));
    }
    for (int v = 1; v < 2 * sz; v++) {
      fw_cnt[v].assign(pos[v].size() + 1, 0);
      fw_sum[v].assign(pos[v].size() + 1, U(0));
    }
    for (int i = 0; i < n; i++) toggle(slot(a[i], i), +1);
  }

  // a[i] <- x. (i, x) は構築時に渡したものであること. O(log^2 m)
  void set(int i, T x) {
    assert(0 <= i && i < n);
    toggle(slot(cur[i], i), -1);
    cur[i] = x;
    toggle(slot(x, i), +1);
  }

  // a[i] を返す. O(1)
  T get(int i) const { return cur[i]; }

  // l <= i < r かつ a[i] < upper を満たす i の個数. O(log^2 m)
  int count(int l, int r, T upper) const { return count_sum(l, r, upper).first; }

  // l <= i < r かつ lower <= a[i] < upper を満たす i の個数. O(log^2 m)
  int count(int l, int r, T lower, T upper) const {
    if (lower >= upper) return 0;
    return count(l, r, upper) - count(l, r, lower);
  }

  // l <= i < r かつ a[i] < upper を満たす a[i] の総和. O(log^2 m)
  U sum(int l, int r, T upper) const { return count_sum(l, r, upper).second; }

  // l <= i < r かつ lower <= a[i] < upper を満たす a[i] の総和. O(log^2 m)
  U sum(int l, int r, T lower, T upper) const {
    if (lower >= upper) return 0;
    return sum(l, r, upper) - sum(l, r, lower);
  }

  // a[l, r) の中で k 番目 (0-indexed) に小さい値. O(log^2 m)
  T kth_smallest(int l, int r, int k) const {
    assert(0 <= l && l < r && r <= n && 0 <= k && k < r - l);
    int v = 1;
    while (v < sz) {
      int c = block(2 * v, l, r).first;
      if (k < c) {
        v = 2 * v;
      } else {
        k -= c;
        v = 2 * v + 1;
      }
    }
    return keys[v - sz].first;
  }

  // a[l, r) から大きい順に取っていき、総和が s 以上になる最小の個数. 全部取っても s 未満なら -1.
  // a の値はすべて非負であること. O(log^2 m)
  int min_largest_count(int l, int r, U s) const {
    assert(0 <= l && l <= r && r <= n);
    if (s <= 0) return 0;
    if (block(1, l, r).second < s) return -1;
    int v = 1, res = 0;
    // 部分木 v の [l, r) の要素の総和が s 以上, s > 0 を保つ
    while (v < sz) {
      auto [c, t] = block(2 * v + 1, l, r);
      if (t >= s) {
        v = 2 * v + 1;
      } else {
        s -= t;
        res += c;
        v = 2 * v;
      }
    }
    return res + 1;
  }

 private:
  int n, sz;
  vector<T> cur;                     // 現在の a
  vector<pair<T, int>> keys;         // keys[s]: スロット s の (値, 添字)
  vector<vector<pair<int, int>>> pos;  // pos[v]: ノード v のスロットの (添字, スロット) を昇順に並べた列
  vector<vector<int>> fw_cnt;        // fw_cnt[v]: pos[v] の上の Fenwick Tree（有効なスロットの個数）
  vector<vector<U>> fw_sum;          // fw_sum[v]: pos[v] の上の Fenwick Tree（有効なスロットの値の総和）

  int slot(T x, int i) const {
    int s = lower_bound(keys.begin(), keys.end(), pair<T, int>(x, i)) - keys.begin();
    assert(s < (int)keys.size() && (keys[s] == pair<T, int>(x, i)));
    return s;
  }

  // スロット s を有効 (d = +1) / 無効 (d = -1) にする
  void toggle(int s, int d) {
    auto [x, i] = keys[s];
    for (int v = sz + s; v >= 1; v >>= 1) {
      int p = lower_bound(pos[v].begin(), pos[v].end(), pair<int, int>(i, s)) - pos[v].begin();
      for (p++; p <= (int)pos[v].size(); p += p & -p) fw_cnt[v][p] += d, fw_sum[v][p] += d * U(x);
    }
  }

  // ノード v の列の先頭 p 個のうち有効なスロットの (個数, 総和)
  pair<int, U> prefix(int v, int p) const {
    int c = 0;
    U t = 0;
    for (; p > 0; p -= p & -p) c += fw_cnt[v][p], t += fw_sum[v][p];
    return {c, t};
  }

  // ノード v の有効なスロットのうち、添字が [l, r) に入るものの (個数, 総和)
  pair<int, U> block(int v, int l, int r) const {
    int lo = lower_bound(pos[v].begin(), pos[v].end(), pair<int, int>(l, -1)) - pos[v].begin();
    int hi = lower_bound(pos[v].begin(), pos[v].end(), pair<int, int>(r, -1)) - pos[v].begin();
    auto [c1, t1] = prefix(v, hi);
    auto [c0, t0] = prefix(v, lo);
    return {c1 - c0, t1 - t0};
  }

  // l <= i < r かつ a[i] < upper を満たす i の (個数, 総和)
  pair<int, U> count_sum(int l, int r, T upper) const {
    assert(0 <= l && l <= r && r <= n);
    int p = lower_bound(keys.begin(), keys.end(), pair<T, int>(upper, INT_MIN)) - keys.begin();
    int c = 0;
    U t = 0;
    // スロットの区間 [0, p) をノードに分解する
    for (int a = sz, b = sz + p; a < b; a >>= 1, b >>= 1) {
      if (a & 1) {
        auto [dc, dt] = block(a++, l, r);
        c += dc, t += dt;
      }
      if (b & 1) {
        auto [dc, dt] = block(--b, l, r);
        c += dc, t += dt;
      }
    }
    return {c, t};
  }
};
```

使用例:

```cpp
// upd: 後で set(i, x) する (i, x) をすべて先読みして入れておく
updatable_merge_sort_tree<long long> mst(a, upd);
mst.set(i, x);                                  // a[i] <- x
int med = mst.kth_smallest(l, r, (r - l) / 2);  // a[l, r) の中央値
int cnt = mst.min_largest_count(l, r, s);       // a[l, r) から大きい順に何個取れば総和が s 以上になるか
```
