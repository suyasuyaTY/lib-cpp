---
title: "Wavelet Matrix（発展）"
sidebar:
  order: 7
---
## 1. 概要

[Wavelet Matrix（基礎）](../../data-structure/wavelet-matrix/) の探索に、各段の列に沿って載せた別のデータ構造を組み合わせ、個数以外の情報も扱えるようにする.

| 関数 | 4・5 章（静的） | 7 章（一点更新） |
| --- | --- | --- |
| （コンストラクタ） | $O(NH)$ | $O(M \log M)$ |
| `set` | — | $O(\log^2 M)$ |
| `range_freq` | 基礎 | $O(\log^2 M)$ |
| `kth_smallest` | 基礎 | $O(\log^2 M)$ |
| `range_sum` | $O(H)$ | $O(\log^2 M)$ |
| `min_largest_count` | $O(H)$ | $O(\log^2 M)$ |

7 章の構造は、更新クエリをすべて先読みできるときに、値の一点更新 $A_c \leftarrow x$ に対応する. $M$ は初期値と更新で現れる（値, 添字）の組の個数で、更新の回数を $Q$ とすると $M \le N + Q$ である.

## 2. 前提知識

- [Wavelet Matrix（基礎）](../../data-structure/wavelet-matrix/)（段の列、$b^{(h)}$、$z_h$、rank、主張 5.1 をそのまま使う）
- [セグメント木](../../data-structure/segment-tree/)（4.3 節）
- **Fenwick Tree**（4.3 節・7 章）: 長さ $n$ の列の一点加算と、先頭 $p$ 個の和を、どちらも $O(\log n)$ 時間で行うデータ構造.

## 3. 値に対する XOR

整数 $x$ が与えられたとき、列 $(A_l \oplus x, \dots, A_{r-1} \oplus x)$ の $k$ 番目に小さい値を求める.
$A_i \oplus x$ のビット $h$ が $0$ になるのは、$A_i$ のビット $h$ が $x$ のビット $h$ と等しいときである.
よって基礎の 5.2 節の探索で、$x$ のビット $h$ が $1$ の段だけ左の子と右の子の役割を入れかえればよく、$O(H)$ 時間で求まる. `range_freq` も同様である.

## 4. 総和などの集約値

### 4.1. 区間と値の範囲の分解

基礎の 3.3 節の探索で「$a$ 未満の個数」を数えるとき、右の子に進む各段で足している左の子の要素は、その段の列の連続する区間をなす.
よって、$\lbrace i \in [l, r) \mid A_i < a \rbrace$ は、各段の列の区間 $H$ 個以下に分かれる.
個数の代わりに、段の列の区間についての集約値を求められるデータ構造を各段に載せておけば、$[l, r)$ で値が $a$ 未満の要素についての集約値が求まる.

図 1 は基礎と同じ $A = (5, 2, 7, 1, 5, 6, 0, 3)$ で、$[1, 6)$ のうち $6$ 未満の個数を求める探索である. 太枠が各段での今の区間、塗った区間が個数を足す区間である.
$6 = 110_{(2)}$ なので、高さ $3$ と高さ $2$ の段では左の子の区間を足して右の子に進み、高さ $1$ の段では左の子に進む.
塗った区間の要素 $2, 1$ と $5$ が、$[1, 6)$ で値が $6$ 未満の要素のすべてである（総和なら $2 + 1 + 5 = 8$）.

<svg viewBox="0 0 540 378" role="img" aria-label="A = (5, 2, 7, 1, 5, 6, 0, 3) で区間 [1, 6) の 6 未満の個数を求める探索. 太枠は今の区間, 塗った区間は個数を足す区間" class="geo-figure">
  <rect x="0.5" y="0.5" width="539" height="377" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <g fill="currentColor">
    <text x="133" y="26" text-anchor="middle" font-size="11">0</text>
    <text x="179" y="26" text-anchor="middle" font-size="11">1</text>
    <text x="225" y="26" text-anchor="middle" font-size="11">2</text>
    <text x="271" y="26" text-anchor="middle" font-size="11">3</text>
    <text x="317" y="26" text-anchor="middle" font-size="11">4</text>
    <text x="363" y="26" text-anchor="middle" font-size="11">5</text>
    <text x="409" y="26" text-anchor="middle" font-size="11">6</text>
    <text x="455" y="26" text-anchor="middle" font-size="11">7</text>
    <text x="100" y="52" text-anchor="end" font-size="12">A（高さ 3）</text>
    <text x="100" y="78" text-anchor="end" font-size="12">b⁽2⁾</text>
    <rect x="110" y="34" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="133" y="52" text-anchor="middle" font-size="13">5</text>
    <rect x="110" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="133" y="78" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="156" y="34" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="179" y="52" text-anchor="middle" font-size="13">2</text>
    <rect x="156" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="179" y="78" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="202" y="34" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="225" y="52" text-anchor="middle" font-size="13">7</text>
    <rect x="202" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="225" y="78" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="248" y="34" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="271" y="52" text-anchor="middle" font-size="13">1</text>
    <rect x="248" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="271" y="78" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="294" y="34" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="317" y="52" text-anchor="middle" font-size="13">5</text>
    <rect x="294" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="317" y="78" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="340" y="34" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="363" y="52" text-anchor="middle" font-size="13">6</text>
    <rect x="340" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="363" y="78" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="386" y="34" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="409" y="52" text-anchor="middle" font-size="13">0</text>
    <rect x="386" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="409" y="78" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="432" y="34" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="455" y="52" text-anchor="middle" font-size="13">3</text>
    <rect x="432" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="455" y="78" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="156" y="32" width="230" height="30" fill="none" class="geo-accent" stroke-width="2.5" />
    <text x="110" y="104" text-anchor="start" font-size="12">upper のビット 2 は 1: 左の子 [0, 2) の 2 個を足して右の子へ</text>
    <text x="100" y="148" text-anchor="end" font-size="12">高さ 2</text>
    <text x="100" y="174" text-anchor="end" font-size="12">b⁽1⁾</text>
    <rect x="110" y="130" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="133" y="148" text-anchor="middle" font-size="13">2</text>
    <rect x="110" y="156" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="133" y="174" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="156" y="130" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="179" y="148" text-anchor="middle" font-size="13">1</text>
    <rect x="156" y="156" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="179" y="174" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="202" y="130" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="225" y="148" text-anchor="middle" font-size="13">0</text>
    <rect x="202" y="156" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="225" y="174" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="248" y="130" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="271" y="148" text-anchor="middle" font-size="13">3</text>
    <rect x="248" y="156" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="271" y="174" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="294" y="130" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="317" y="148" text-anchor="middle" font-size="13">5</text>
    <rect x="294" y="156" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="317" y="174" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="340" y="130" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="363" y="148" text-anchor="middle" font-size="13">7</text>
    <rect x="340" y="156" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="363" y="174" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="386" y="130" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="409" y="148" text-anchor="middle" font-size="13">5</text>
    <rect x="386" y="156" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="409" y="174" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="432" y="130" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="455" y="148" text-anchor="middle" font-size="13">6</text>
    <rect x="432" y="156" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="455" y="174" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="340" y="128" width="138" height="30" fill="none" class="geo-accent" stroke-width="2.5" />
    <text x="110" y="200" text-anchor="start" font-size="12">upper のビット 1 は 1: 左の子 [3, 4) の 1 個を足して右の子へ</text>
    <text x="100" y="244" text-anchor="end" font-size="12">高さ 1</text>
    <text x="100" y="270" text-anchor="end" font-size="12">b⁽0⁾</text>
    <rect x="110" y="226" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="133" y="244" text-anchor="middle" font-size="13">1</text>
    <rect x="110" y="252" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="133" y="270" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="156" y="226" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="179" y="244" text-anchor="middle" font-size="13">0</text>
    <rect x="156" y="252" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="179" y="270" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="202" y="226" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="225" y="244" text-anchor="middle" font-size="13">5</text>
    <rect x="202" y="252" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="225" y="270" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="248" y="226" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="271" y="244" text-anchor="middle" font-size="13">5</text>
    <rect x="248" y="252" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="271" y="270" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="294" y="226" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="317" y="244" text-anchor="middle" font-size="13">2</text>
    <rect x="294" y="252" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="317" y="270" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="340" y="226" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="363" y="244" text-anchor="middle" font-size="13">3</text>
    <rect x="340" y="252" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="363" y="270" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="386" y="226" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="409" y="244" text-anchor="middle" font-size="13">7</text>
    <rect x="386" y="252" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="409" y="270" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="432" y="226" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="455" y="244" text-anchor="middle" font-size="13">6</text>
    <rect x="432" y="252" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="455" y="270" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="386" y="224" width="92" height="30" fill="none" class="geo-accent" stroke-width="2.5" />
    <text x="110" y="296" text-anchor="start" font-size="12">upper のビット 0 は 0: 左の子へ</text>
    <text x="100" y="340" text-anchor="end" font-size="12">高さ 0</text>
    <rect x="110" y="322" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="133" y="340" text-anchor="middle" font-size="13">0</text>
    <rect x="156" y="322" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="179" y="340" text-anchor="middle" font-size="13">2</text>
    <rect x="202" y="322" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="225" y="340" text-anchor="middle" font-size="13">6</text>
    <rect x="248" y="322" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="271" y="340" text-anchor="middle" font-size="13">1</text>
    <rect x="294" y="322" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="317" y="340" text-anchor="middle" font-size="13">5</text>
    <rect x="340" y="322" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="363" y="340" text-anchor="middle" font-size="13">5</text>
    <rect x="386" y="322" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="409" y="340" text-anchor="middle" font-size="13">3</text>
    <rect x="432" y="322" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="455" y="340" text-anchor="middle" font-size="13">7</text>
    <rect x="202" y="320" width="46" height="30" fill="none" class="geo-accent" stroke-width="2.5" />
    <text x="110" y="366" text-anchor="start" font-size="12">答えは 3</text>
  </g>
</svg>

### 4.2. 総和

各高さ $h$ $(0 \le h \le H)$ の段の列について、値の累積和を前計算しておく（高さ $H$ の段は $A$ そのもの）.
「$a$ 未満の個数」の探索で左の子の要素数を足す代わりに、左の子の区間の値の和を足せば、$[l, r)$ で値が $a$ 未満の要素の総和が $O(H)$ 時間で求まる.
値の代わりに、各要素に付けた重み $X_i$（可換群の元）を $A_i$ と一緒に並べ替えて累積和をとってもよい.

### 4.3. 最大値と重みの一点更新

最大値のように差を取れない演算は、各段の列にセグメント木（静的ならスパーステーブルなど）を載せ、4.1 節の $H$ 個以下の区間で取ればよい. $O(H \log N)$ 時間である.

重み $X_i$ の一点更新もできる. 主張 5.1 の証明のとおり、高さ $h+1$ の段で位置 $p$ にある要素は、$b^{(h)}_p = 0$ なら高さ $h$ の段の位置 $p - \mathrm{rank}^{(h)}(p)$ に、$b^{(h)}_p = 1$ なら位置 $z_h + \mathrm{rank}^{(h)}(p)$ に移る.
そこで、高さ $H$ の段の位置 $i$ から順に各段での位置をたどり、各段のセグメント木（和なら Fenwick Tree）を更新すれば、$O(H \log N)$ 時間である.
値 $A_i$ 自体を変えると段の列の並び方が変わるので、この方法では扱えない（7 章）.

## 5. 総和に関する二分探索

$A$ の値はすべて非負とする. $A_l, \dots, A_{r-1}$ から大きい順に取っていき、取った値の総和が $s$ 以上になる最小の個数 $m$ を求める. 全部取っても $s$ 未満なら $-1$ とする.
$s \le 0$ なら $m = 0$ なので、$s > 0$ とする. $[l, r)$ の総和が $s$ 未満なら $-1$ を返す.

それ以外は、$m = 0$ とし、根（高さ $H$、区間 $[l, r)$）から「今の区間の値の総和が $s$ 以上、かつ $s > 0$」を保ちながら降りる.
各段で、主張 5.1 で左の子・右の子の区間を求め、右の子の区間の要素数 $c$ と値の総和 $t$（4.2 節の累積和）を求めて、

1. $t \ge s$ なら、右の子に進む. 右の子の要素だけで総和が $s$ 以上になり、右の子の要素の値は左の子の要素の値より大きいので、大きい順に取ると右の子の要素を取り終える前に総和が $s$ 以上になる.
2. $t < s$ なら、右の子の要素はすべて取ることになる. $m \leftarrow m + c$、$s \leftarrow s - t$ として左の子に進む.

高さ $0$ の段に着いたとき、今の区間の要素はすべて同じ値 $v$ で、総和が $s > 0$ 以上なので $v > 0$ である. 答えは $m + \lceil s / v \rceil$ で、全体で $O(H)$ 時間である.

同じように根から降りれば、「$[l, r)$ で値が $x$ 未満の要素の総和が $S$ 以下となる最大の $x$」なども $O(H)$ 時間で求まる.

## 6. 二次元の矩形クエリ

点 $(x_i, y_i)$ を $x$ 座標の昇順に並べ、$y$ 座標を座標圧縮して並べた列を $A$ とする.
「$x$ が $[x_l, x_r)$、$y$ が $[y_l, y_r)$ に入る点の個数」は、$x$ 座標が $[x_l, x_r)$ に入る点の並び順での区間 $[l, r)$（二分探索で求まる）で、$A$ の値が $[y_l', y_r')$（$y_l, y_r$ を圧縮した値）に入る個数であり、`range_freq` で $O(\log N)$ 時間で求まる.
点の重みの総和や最大値は 4 章の方法で求まり、重みの更新は 4.3 節の方法でできる.
点の追加・削除があるときは、追加される点もすべて先読みして最初から登録しておき、7 章と同じく有効な点だけを数えればよい.

## 7. クエリ先読みによる値の一点更新

値 $A_c$ を変えると、各段の列での並び方が変わるので、4.3 節の方法では扱えない.
そこで、更新 $A_c \leftarrow x$ をすべて先に読めるとし、現れうる（値, 添字）の組をすべて最初から Wavelet Matrix に入れておく. 各組が今の $A$ に含まれるかどうかは、各段に載せた Fenwick Tree で管理する.

### 7.1. スロット

更新の回数を $Q$ とする. 初期の組 $(A_i, i)$ $(0 \le i < N)$ と、更新の組 $(x, c)$ をすべて集め、重複を除いて辞書順に並べた列を $e_0, \dots, e_{M-1}$ とする（$M \le N + Q$）. $e_w$ を**スロット** $w$ とよぶ.

ある時点で、$e_w = (y, i)$ について $A_i = y$ であるとき、スロット $w$ は**有効**であるという.
各添字 $i$ について有効なスロットはちょうど 1 つで、$A_l, \dots, A_{r-1}$ は、有効なスロットのうち添字が $[l, r)$ に入るものの値をすべて集めたものである.
更新 $A_c \leftarrow x$ は、スロット $(A_c, c)$ を無効にしてスロット $(x, c)$ を有効にする操作になる.

スロットは値の昇順に並んでいるので、値が $x$ 未満のスロットは番号が $[0, p_x)$ のものであり、$p_x$ は二分探索で求まる.

例えば $A = (3, 1, 2)$ で、更新が $A_0 \leftarrow 2$、$A_2 \leftarrow 1$ のとき、スロットは次のようになる.

| 番号 $w$ | 0 | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- |
| $e_w$ | $(1, 1)$ | $(1, 2)$ | $(2, 0)$ | $(2, 2)$ | $(3, 0)$ |
| 最初に有効か | ✓ | | | ✓ | ✓ |

更新 $A_0 \leftarrow 2$ ではスロット $4$ を無効にしてスロット $2$ を有効にし、更新 $A_2 \leftarrow 1$ ではスロット $3$ を無効にしてスロット $1$ を有効にする.

### 7.2. 構造

スロットを添字の昇順（添字が等しければ番号の昇順）に並べた長さ $M$ の列を $B$ とし、$B$ の各スロットの**番号** $w$ を値とみて Wavelet Matrix を作る. 番号は $0$ 以上 $M$ 未満で互いに異なるので、段数は $H = \lceil \log_2 M \rceil$ である.
さらに各高さ $h$ $(0 \le h \le H)$ の段の列の上に Fenwick Tree を 2 つ載せ、各位置のスロットについて「有効なら $1$、無効なら $0$」と「有効ならスロットの値、無効なら $0$」を管理する.

$B$ は添字の昇順なので、添字が $[l, r)$ に入るスロットは $B$ の連続する位置 $[L, R)$ を占め、$L, R$ は二分探索で求まる.

7.1 節の例では、$B$ はスロット $2, 4, 0, 1, 3$ の順（添字は $0, 0, 1, 2, 2$）で、Wavelet Matrix は列 $(2, 4, 0, 1, 3)$ に対して作る. 最初の有効・無効は $B$ の順に $(0, 1, 1, 0, 1)$ である.
添字の区間 $[0, 2)$ は $B$ の位置 $[0, 3)$ になり、そのうち有効なスロット $4, 0$ の値 $3, 1$ が $A_0, A_1$ である.
探索は根（高さ $H$、区間 $[L, R)$）から始め、基礎と同じく主張 5.1 で子の区間を求めながら降りる. ただし、子の区間の要素数の代わりに、Fenwick Tree で求めた子の区間の**有効なスロットの個数**を使う. 各段で Fenwick Tree を $O(1)$ 回使うので、探索は $O(H \log M) = O(\log^2 M)$ 時間である.

スロット $w$ の有効・無効を切りかえるときは、4.3 節と同じく高さ $H$ の段での位置から各段での位置をたどり、各段の Fenwick Tree を更新する. よって一点更新も $O(\log^2 M)$ 時間である.
メモリは Fenwick Tree が $H + 1$ 段ぶんで、$O(M \log M)$ である.

### 7.3. クエリ

いずれも $O(\log^2 M)$ 時間である.

- **値が $x$ 未満の個数・総和**: 番号の上限 $p_x$ について基礎の 3.3 節の探索をし、左の子の有効なスロットの個数（総和なら値の和）を Fenwick Tree で求めて足す.
- **$k$ 番目に小さい値**: 基礎の 3.2 節の探索で、左の子の要素数として有効なスロットの個数を使う. 高さ $0$ の段に着いたときの番号 $w$ について、$e_w$ の値が答えである.
- **大きい方から取って総和が $s$ 以上になる最小の個数**: 5 章の探索で、$c, t$ を有効なスロットの個数と値の総和にする. 番号は互いに異なるので、高さ $0$ の段に着いたとき今の区間の有効なスロットはちょうど 1 つで、その値は $s$ 以上である. 答えは $m + 1$ になる.

6 章の矩形クエリで点の追加・削除があるときも、追加される点をすべてスロットとして登録しておけば、同じ方法で扱える.

## 8. 参考資料

- [Wavelet Matrix（発展） - AtCoder Algorithm Lectures](https://info.atcoder.jp/entry/algorithm_lectures/wavelet_matrix_advanced)（章立て. XOR した列、総和・最大値などの集約値、重みの一点更新、総和に関する二分探索、二次元の矩形処理とクエリ先読み）
- [ABC467 G 解説 - AtCoder](https://atcoder.jp/contests/abc467/editorial/23435)（5 章・7 章: 大きい方から取る総和の探索を根から 1 回降りて行うことと、累積和を Fenwick Tree に置きかえて更新に対応すること. 解説は同じ考え方を Merge Sort Tree で説明している）
- [Fenwick Tree - AtCoder Library](https://atcoder.github.io/ac-library/production/document_ja/fenwicktree.html)（Fenwick Tree の操作と計算量）

## 9. コード

どちらも [Wavelet Matrix（基礎）](../../data-structure/wavelet-matrix/) のコードの `bit_vector` を使う.

### 9.1. 総和（4・5 章）

- `wavelet_matrix_sum<T, U = long long>`: $0$ 以上 $2^h$ 未満の整数（型 `T`）の列を管理する. 総和は型 `U` で計算する.
- `wavelet_matrix_sum(a, h)`: 列 `a` で構築する. $O(nh)$.
- `range_sum(l, r, upper)`: $l \le i < r$ かつ $A_i < \mathrm{upper}$ となる $A_i$ の総和を返す. $O(h)$.
- `range_sum(l, r, lower, upper)`: $l \le i < r$ かつ $\mathrm{lower} \le A_i < \mathrm{upper}$ となる $A_i$ の総和を返す. $O(h)$.
- `min_largest_count(l, r, s)`: $A_l, \dots, A_{r-1}$ から大きい順に取っていき、総和が $s$ 以上になる最小の個数を返す. 全部取っても $s$ 未満なら $-1$. $O(h)$.

```cpp title="wavelet_matrix_sum.cpp"
// 各段に値の累積和を載せた Wavelet Matrix. 0 以上 2^h 未満の整数の列を管理する
template <class T, class U = long long>
struct wavelet_matrix_sum {
  // 列 a で構築する. O(nh)
  wavelet_matrix_sum(vector<T> a, int h) : n(a.size()), h(h), dat(h), zeros(h), acc(h + 1) {
    acc[h] = prefix_sum(a);
    for (int k = h - 1; k >= 0; k--) {
      bit_vector bv(n);
      vector<T> left, right;
      for (int i = 0; i < n; i++) {
        assert(0 <= a[i] && (h >= numeric_limits<T>::digits || a[i] >> h == 0));
        if (a[i] >> k & 1) {
          bv.set(i);
          right.push_back(a[i]);
        } else {
          left.push_back(a[i]);
        }
      }
      bv.build();
      dat[k] = bv;
      zeros[k] = left.size();
      copy(right.begin(), right.end(), copy(left.begin(), left.end(), a.begin()));
      acc[k] = prefix_sum(a);  // 高さ k の段の列の累積和
    }
  }

  // l <= i < r かつ a[i] < upper を満たす a[i] の総和. O(h)
  U range_sum(int l, int r, T upper) const {
    assert(0 <= l && l <= r && r <= n);
    if (upper <= 0) return 0;
    if (h < numeric_limits<T>::digits && upper >> h) return level_sum(h, l, r);  // upper >= 2^h
    U res = 0;
    for (int d = h - 1; d >= 0; d--) {
      auto [l0, r0, l1, r1] = child(d, l, r);
      if (upper >> d & 1) {
        res += level_sum(d, l0, r0);  // ビット d が 0 の要素はすべて upper 未満
        l = l1, r = r1;
      } else {
        l = l0, r = r0;
      }
    }
    return res;
  }

  // l <= i < r かつ lower <= a[i] < upper を満たす a[i] の総和. O(h)
  U range_sum(int l, int r, T lower, T upper) const {
    if (lower >= upper) return 0;
    return range_sum(l, r, upper) - range_sum(l, r, lower);
  }

  // a[l, r) から大きい順に取っていき、総和が s 以上になる最小の個数. 全部取っても s 未満なら -1. O(h)
  int min_largest_count(int l, int r, U s) const {
    assert(0 <= l && l <= r && r <= n);
    if (s <= 0) return 0;
    if (level_sum(h, l, r) < s) return -1;
    int res = 0;
    // 今の区間の総和が s 以上, s > 0 を保つ
    for (int d = h - 1; d >= 0; d--) {
      auto [l0, r0, l1, r1] = child(d, l, r);
      U t = level_sum(d, l1, r1);
      if (t >= s) {
        l = l1, r = r1;
      } else {
        s -= t;
        res += r1 - l1;
        l = l0, r = r0;
      }
    }
    // 高さ 0 の区間 [l, r) の要素はすべて同じ値 v > 0
    U v = level_sum(0, l, l + 1);
    return res + (s + v - 1) / v;
  }

 private:
  int n, h;
  vector<bit_vector> dat;  // dat[k]: 高さ k + 1 の段の各要素のビット k
  vector<int> zeros;       // zeros[k]: dat[k] の 0 の個数
  vector<vector<U>> acc;   // acc[k][i]: 高さ k の段の列の先頭 i 個の総和

  static vector<U> prefix_sum(const vector<T>& a) {
    vector<U> s(a.size() + 1);
    for (size_t i = 0; i < a.size(); i++) s[i + 1] = s[i] + a[i];
    return s;
  }

  U level_sum(int k, int l, int r) const { return acc[k][r] - acc[k][l]; }

  tuple<int, int, int, int> child(int d, int l, int r) const {
    int a1 = dat[d].rank(l), b1 = dat[d].rank(r);
    return {l - a1, r - b1, zeros[d] + a1, zeros[d] + b1};
  }
};
```

使用例:

```cpp
wavelet_matrix_sum<int> wm(a, 30);          // 0 <= a[i] < 2^30
long long s = wm.range_sum(l, r, lo, hi);   // a[l, r) のうち lo 以上 hi 未満の要素の総和
int cnt = wm.min_largest_count(l, r, k);    // a[l, r) から大きい順に何個取れば総和が k 以上になるか
```

### 9.2. 一点更新（7 章）

- `updatable_wavelet_matrix<T, U = long long>`: 型 `T` の列を管理する. 総和は型 `U` で計算する. 以下 $m = n + |\mathrm{upd}|$.
- `updatable_wavelet_matrix(a, upd)`: 列 `a` で構築する. `upd` には、後で `set(i, x)` で使う組 `(i, x)` をすべて入れる. $O(m \log m)$.
- `set(i, x)`: $A_i \leftarrow x$. `(i, x)` は `upd` に入れたものであること. $O(\log^2 m)$.
- `get(i)`: $A_i$ を返す. $O(1)$.
- `range_freq(l, r, upper)` / `range_freq(l, r, lower, upper)`: $l \le i < r$ かつ $A_i < \mathrm{upper}$（$\mathrm{lower} \le A_i < \mathrm{upper}$）となる $i$ の個数を返す. $O(\log^2 m)$.
- `range_sum(l, r, upper)` / `range_sum(l, r, lower, upper)`: 同じ条件の $A_i$ の総和を返す. $O(\log^2 m)$.
- `kth_smallest(l, r, k)`: $A_l, \dots, A_{r-1}$ のうち $k$ 番目（0-indexed）に小さい値を返す. $0 \le k < r - l$. $O(\log^2 m)$.
- `min_largest_count(l, r, s)`: 9.1 節と同じ. $A$ の値はすべて非負であること. $O(\log^2 m)$.

```cpp title="updatable_wavelet_matrix.cpp"
// クエリ先読みで値の一点更新に対応した Wavelet Matrix. set で使う (i, x) は構築時にすべて渡す
template <class T, class U = long long>
struct updatable_wavelet_matrix {
  // 列 a と、set(i, x) で使う (i, x) の一覧 upd で構築する. m = n + |upd| として O(m log m)
  updatable_wavelet_matrix(const vector<T>& a, const vector<pair<int, T>>& upd)
      : n(a.size()), cur(a) {
    // スロット: 現れうる (値, 添字) を昇順に並べたもの. 番号 w をスロットの「値」とする
    for (int i = 0; i < n; i++) keys.emplace_back(a[i], i);
    for (auto [i, x] : upd) keys.emplace_back(x, i);
    sort(keys.begin(), keys.end());
    keys.erase(unique(keys.begin(), keys.end()), keys.end());
    m = keys.size();
    h = 1;
    while ((1 << h) < m) h++;
    // 高さ h の段: スロットを (添字, 値) の昇順に並べた列
    vector<int> w(m);
    iota(w.begin(), w.end(), 0);
    sort(w.begin(), w.end(), [&](int x, int y) {
      return pair(keys[x].second, x) < pair(keys[y].second, y);
    });
    for (int x : w) idx.push_back(keys[x].second);
    top_pos.resize(m);
    for (int p = 0; p < m; p++) top_pos[w[p]] = p;
    dat.resize(h), zeros.resize(h);
    for (int k = h - 1; k >= 0; k--) {
      bit_vector bv(m);
      vector<int> left, right;
      for (int p = 0; p < m; p++) {
        if (w[p] >> k & 1) {
          bv.set(p);
          right.push_back(w[p]);
        } else {
          left.push_back(w[p]);
        }
      }
      bv.build();
      dat[k] = bv;
      zeros[k] = left.size();
      copy(right.begin(), right.end(), copy(left.begin(), left.end(), w.begin()));
    }
    fw_cnt.assign(h + 1, vector<int>(m + 1));
    fw_sum.assign(h + 1, vector<U>(m + 1));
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
  int range_freq(int l, int r, T upper) const { return count_sum(l, r, upper).first; }

  // l <= i < r かつ lower <= a[i] < upper を満たす i の個数. O(log^2 m)
  int range_freq(int l, int r, T lower, T upper) const {
    if (lower >= upper) return 0;
    return range_freq(l, r, upper) - range_freq(l, r, lower);
  }

  // l <= i < r かつ a[i] < upper を満たす a[i] の総和. O(log^2 m)
  U range_sum(int l, int r, T upper) const { return count_sum(l, r, upper).second; }

  // l <= i < r かつ lower <= a[i] < upper を満たす a[i] の総和. O(log^2 m)
  U range_sum(int l, int r, T lower, T upper) const {
    if (lower >= upper) return 0;
    return range_sum(l, r, upper) - range_sum(l, r, lower);
  }

  // a[l, r) の中で k 番目 (0-indexed) に小さい値. O(log^2 m)
  T kth_smallest(int l, int r, int k) const {
    assert(0 <= l && l < r && r <= n && 0 <= k && k < r - l);
    tie(l, r) = top_range(l, r);
    int res = 0;
    for (int d = h - 1; d >= 0; d--) {
      auto [l0, r0, l1, r1] = child(d, l, r);
      int c = range(d, l0, r0).first;
      if (k < c) {
        l = l0, r = r0;
      } else {
        k -= c;
        res |= 1 << d;
        l = l1, r = r1;
      }
    }
    return keys[res].first;
  }

  // a[l, r) から大きい順に取っていき、総和が s 以上になる最小の個数. 全部取っても s 未満なら -1.
  // a の値はすべて非負であること. O(log^2 m)
  int min_largest_count(int l, int r, U s) const {
    assert(0 <= l && l <= r && r <= n);
    if (s <= 0) return 0;
    tie(l, r) = top_range(l, r);
    if (range(h, l, r).second < s) return -1;
    int res = 0;
    // 今の区間の有効なスロットの総和が s 以上, s > 0 を保つ
    for (int d = h - 1; d >= 0; d--) {
      auto [l0, r0, l1, r1] = child(d, l, r);
      auto [c, t] = range(d, l1, r1);
      if (t >= s) {
        l = l1, r = r1;
      } else {
        s -= t;
        res += c;
        l = l0, r = r0;
      }
    }
    return res + 1;  // 高さ 0 の区間には有効なスロットが 1 つだけあり、その値は s 以上
  }

 private:
  int n, m, h;
  vector<T> cur;               // 現在の a
  vector<pair<T, int>> keys;   // keys[w]: スロット w の (値, 添字)
  vector<int> idx;             // idx[p]: 高さ h の段の p 番目のスロットの添字
  vector<int> top_pos;         // top_pos[w]: スロット w の高さ h の段での位置
  vector<bit_vector> dat;      // dat[k]: 高さ k + 1 の段の各スロットの番号のビット k
  vector<int> zeros;           // zeros[k]: dat[k] の 0 の個数
  vector<vector<int>> fw_cnt;  // fw_cnt[k]: 高さ k の段の上の Fenwick Tree（有効なスロットの個数）
  vector<vector<U>> fw_sum;    // fw_sum[k]: 高さ k の段の上の Fenwick Tree（有効なスロットの値の総和）

  int slot(T x, int i) const {
    int w = lower_bound(keys.begin(), keys.end(), pair<T, int>(x, i)) - keys.begin();
    assert(w < m && (keys[w] == pair<T, int>(x, i)));
    return w;
  }

  // スロット w を有効 (d = +1) / 無効 (d = -1) にする
  void toggle(int w, int d) {
    int p = top_pos[w];
    for (int k = h;; k--) {
      for (int q = p + 1; q <= m; q += q & -q) fw_cnt[k][q] += d, fw_sum[k][q] += d * U(keys[w].first);
      if (k == 0) break;
      int r = dat[k - 1].rank(p);
      p = (w >> (k - 1) & 1) ? zeros[k - 1] + r : p - r;
    }
  }

  // 高さ k の段の位置 [l, r) にある有効なスロットの (個数, 総和). 先頭 r 個の和から先頭 l 個の和を引く（共通部分は足さない）
  pair<int, U> range(int k, int l, int r) const {
    int c = 0;
    U t = 0;
    for (; r > l; r -= r & -r) c += fw_cnt[k][r], t += fw_sum[k][r];
    for (; l > r; l -= l & -l) c -= fw_cnt[k][l], t -= fw_sum[k][l];
    return {c, t};
  }

  // 添字の区間 [l, r) を、高さ h の段の位置の区間に直す
  pair<int, int> top_range(int l, int r) const {
    return {lower_bound(idx.begin(), idx.end(), l) - idx.begin(),
            lower_bound(idx.begin(), idx.end(), r) - idx.begin()};
  }

  tuple<int, int, int, int> child(int d, int l, int r) const {
    int a1 = dat[d].rank(l), b1 = dat[d].rank(r);
    return {l - a1, r - b1, zeros[d] + a1, zeros[d] + b1};
  }

  // l <= i < r かつ a[i] < upper を満たす i の (個数, 総和)
  pair<int, U> count_sum(int l, int r, T upper) const {
    assert(0 <= l && l <= r && r <= n);
    tie(l, r) = top_range(l, r);
    // 値が upper 未満のスロットは番号が [0, p) のもの
    int p = lower_bound(keys.begin(), keys.end(), pair<T, int>(upper, INT_MIN)) - keys.begin();
    if (p == m) return range(h, l, r);
    int c = 0;
    U t = 0;
    for (int d = h - 1; d >= 0; d--) {
      auto [l0, r0, l1, r1] = child(d, l, r);
      if (p >> d & 1) {
        auto [dc, dt] = range(d, l0, r0);
        c += dc, t += dt;
        l = l1, r = r1;
      } else {
        l = l0, r = r0;
      }
    }
    return {c, t};
  }
};
```

使用例:

```cpp
// upd: 後で set(i, x) する (i, x) をすべて先読みして入れておく
updatable_wavelet_matrix<long long> wm(a, upd);
wm.set(i, x);                                  // a[i] <- x
int med = wm.kth_smallest(l, r, (r - l) / 2);  // a[l, r) の中央値
int cnt = wm.min_largest_count(l, r, k);       // a[l, r) から大きい順に何個取れば総和が k 以上になるか
```
