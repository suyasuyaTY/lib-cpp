---
title: "Wavelet Matrix（基礎）"
status: verified
sidebar:
  order: 6
---
## 1. 概要

:::note[問題]
長さ $N$ の非負整数列 $A = (A_0, \dots, A_{N-1})$（各 $A_i < 2^H$）が与えられる. $A$ は変化しない. 次のクエリに答えよ.

- $l, r, k$ が与えられる. $A_l, \dots, A_{r-1}$ のうち $k$ 番目（0-indexed）に小さい値を求めよ.
- $l, r, a, b$ が与えられる. $A_l, \dots, A_{r-1}$ のうち値が $[a, b)$ に入るものの個数を求めよ.
:::

Wavelet Matrix は、更新のない非負整数列 $A = (A_0, \dots, A_{N-1})$（各 $A_i < 2^H$）に対して、区間 $[l, r)$ が与えられるたびに、多重集合 $\lbrace A_l, A_{l+1}, \dots, A_{r-1} \rbrace$ を入れた **Binary Trie を探索できる**データ構造.
例えば次のクエリに答えられる.

| 関数 | 計算量 | 操作 |
| --- | --- | --- |
| （コンストラクタ） | $O(NH)$ | 構築 |
| `kth_smallest` / `kth_largest` | $O(H)$ | 区間の $k$ 番目に小さい値 |
| `range_freq` | $O(H)$ | 区間で値が $[a, b)$ に入る要素の個数 |
| `prev_value` / `next_value` | $O(H)$ | 区間で $x$ 未満の最大値・$x$ 以上の最小値 |

空間は 0/1 列 $H$ 本ぶんで、$NH$ ビットとその $1/64$ 程度の補助配列である.
値が大きいときは座標圧縮して $H = \lceil \log_2 N \rceil$ にすればよい.
各段に累積和や Fenwick Tree を載せると、区間内の値の総和、二次元の矩形クエリ、クエリ先読みによる値の更新にも応用できる（[Wavelet Matrix（発展）](../../data-structure/wavelet-matrix-advanced/)）.

## 2. 前提知識

- [Trie](../../string/trie/)

## 3. Binary Trie

### 3.1. 構造

$0$ 以上 $2^H$ 未満の整数の多重集合を、2 進表記の上位ビットから順に分類していく高さ $H$ の二分木で表す.
高さ $h$ のノードは値の区間 $[i \cdot 2^h, (i+1) \cdot 2^h)$ に対応し、ビット $h-1$ が $0$ の値は左の子、$1$ の値は右の子に進む. 葉（高さ $0$）は値 1 つに対応する.
どのノードがどの値の範囲を表すかは根からの経路で分かるので、ノードには要素数などの集約値だけを持てばよい.

図 1 は $A = (5, 2, 7, 1, 5, 6, 0, 3)$（$H = 3$）の要素を入れた Binary Trie である. 円の中が要素数、円の上の $[s, t)$ がノードの値の範囲、辺の $0, 1$ が分類に使うビットである.

<svg viewBox="0 0 498 322" role="img" aria-label="A = (5, 2, 7, 1, 5, 6, 0, 3) の Binary Trie. 円の中は要素数. 4 番目に小さい値を探す道を色付きで示す" class="geo-figure">
  <rect x="0.5" y="0.5" width="497" height="321" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <g fill="currentColor">
    <text x="96" y="45" text-anchor="end" font-size="12">高さ 3</text>
    <text x="96" y="123" text-anchor="end" font-size="12">高さ 2</text>
    <text x="96" y="201" text-anchor="end" font-size="12">高さ 1</text>
    <text x="96" y="279" text-anchor="end" font-size="12">高さ 0</text>
    <line x1="294" y1="55" x2="202" y2="103" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <text x="240" y="83" text-anchor="middle" font-size="11" font-family="monospace">0</text>
    <line x1="294" y1="55" x2="386" y2="103" class="geo-accent" stroke-width="2.2" />
    <text x="348" y="83" text-anchor="middle" font-size="11" font-family="monospace">1</text>
    <line x1="202" y1="133" x2="156" y2="181" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <text x="171" y="161" text-anchor="middle" font-size="11" font-family="monospace">0</text>
    <line x1="202" y1="133" x2="248" y2="181" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <text x="233" y="161" text-anchor="middle" font-size="11" font-family="monospace">1</text>
    <line x1="386" y1="133" x2="340" y2="181" class="geo-accent" stroke-width="2.2" />
    <text x="355" y="161" text-anchor="middle" font-size="11" font-family="monospace">0</text>
    <line x1="386" y1="133" x2="432" y2="181" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <text x="417" y="161" text-anchor="middle" font-size="11" font-family="monospace">1</text>
    <line x1="156" y1="211" x2="133" y2="259" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <text x="136.5" y="239" text-anchor="middle" font-size="11" font-family="monospace">0</text>
    <line x1="156" y1="211" x2="179" y2="259" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <text x="175.5" y="239" text-anchor="middle" font-size="11" font-family="monospace">1</text>
    <line x1="248" y1="211" x2="225" y2="259" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <text x="228.5" y="239" text-anchor="middle" font-size="11" font-family="monospace">0</text>
    <line x1="248" y1="211" x2="271" y2="259" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <text x="267.5" y="239" text-anchor="middle" font-size="11" font-family="monospace">1</text>
    <line x1="340" y1="211" x2="317" y2="259" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <text x="320.5" y="239" text-anchor="middle" font-size="11" font-family="monospace">0</text>
    <line x1="340" y1="211" x2="363" y2="259" class="geo-accent" stroke-width="2.2" />
    <text x="359.5" y="239" text-anchor="middle" font-size="11" font-family="monospace">1</text>
    <line x1="432" y1="211" x2="409" y2="259" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <text x="412.5" y="239" text-anchor="middle" font-size="11" font-family="monospace">0</text>
    <line x1="432" y1="211" x2="455" y2="259" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2" />
    <text x="451.5" y="239" text-anchor="middle" font-size="11" font-family="monospace">1</text>
    <circle cx="294" cy="40" r="15" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.8" stroke-width="1.6" />
    <text x="294" y="45" text-anchor="middle" font-size="13">8</text>
    <text x="294" y="19" text-anchor="middle" font-size="10">[0, 8)</text>
    <circle cx="202" cy="118" r="15" fill="none" stroke="currentColor" stroke-opacity="0.6" />
    <text x="202" y="123" text-anchor="middle" font-size="13">4</text>
    <text x="202" y="97" text-anchor="middle" font-size="10">[0, 4)</text>
    <circle cx="386" cy="118" r="15" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.8" stroke-width="1.6" />
    <text x="386" y="123" text-anchor="middle" font-size="13">4</text>
    <text x="386" y="97" text-anchor="middle" font-size="10">[4, 8)</text>
    <circle cx="156" cy="196" r="15" fill="none" stroke="currentColor" stroke-opacity="0.6" />
    <text x="156" y="201" text-anchor="middle" font-size="13">2</text>
    <text x="156" y="175" text-anchor="middle" font-size="10">[0, 2)</text>
    <circle cx="248" cy="196" r="15" fill="none" stroke="currentColor" stroke-opacity="0.6" />
    <text x="248" y="201" text-anchor="middle" font-size="13">2</text>
    <text x="248" y="175" text-anchor="middle" font-size="10">[2, 4)</text>
    <circle cx="340" cy="196" r="15" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.8" stroke-width="1.6" />
    <text x="340" y="201" text-anchor="middle" font-size="13">2</text>
    <text x="340" y="175" text-anchor="middle" font-size="10">[4, 6)</text>
    <circle cx="432" cy="196" r="15" fill="none" stroke="currentColor" stroke-opacity="0.6" />
    <text x="432" y="201" text-anchor="middle" font-size="13">2</text>
    <text x="432" y="175" text-anchor="middle" font-size="10">[6, 8)</text>
    <circle cx="133" cy="274" r="15" fill="none" stroke="currentColor" stroke-opacity="0.6" />
    <text x="133" y="279" text-anchor="middle" font-size="13">1</text>
    <text x="133" y="306" text-anchor="middle" font-size="11">値 0</text>
    <circle cx="179" cy="274" r="15" fill="none" stroke="currentColor" stroke-opacity="0.6" />
    <text x="179" y="279" text-anchor="middle" font-size="13">1</text>
    <text x="179" y="306" text-anchor="middle" font-size="11">値 1</text>
    <circle cx="225" cy="274" r="15" fill="none" stroke="currentColor" stroke-opacity="0.6" />
    <text x="225" y="279" text-anchor="middle" font-size="13">1</text>
    <text x="225" y="306" text-anchor="middle" font-size="11">値 2</text>
    <circle cx="271" cy="274" r="15" fill="none" stroke="currentColor" stroke-opacity="0.6" />
    <text x="271" y="279" text-anchor="middle" font-size="13">1</text>
    <text x="271" y="306" text-anchor="middle" font-size="11">値 3</text>
    <circle cx="317" cy="274" r="15" fill="none" stroke="currentColor" stroke-opacity="0.6" />
    <text x="317" y="279" text-anchor="middle" font-size="13">0</text>
    <text x="317" y="306" text-anchor="middle" font-size="11">値 4</text>
    <circle cx="363" cy="274" r="15" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.8" stroke-width="1.6" />
    <text x="363" y="279" text-anchor="middle" font-size="13">2</text>
    <text x="363" y="306" text-anchor="middle" font-size="11">値 5</text>
    <circle cx="409" cy="274" r="15" fill="none" stroke="currentColor" stroke-opacity="0.6" />
    <text x="409" y="279" text-anchor="middle" font-size="13">1</text>
    <text x="409" y="306" text-anchor="middle" font-size="11">値 6</text>
    <circle cx="455" cy="274" r="15" fill="none" stroke="currentColor" stroke-opacity="0.6" />
    <text x="455" y="279" text-anchor="middle" font-size="13">1</text>
    <text x="455" y="306" text-anchor="middle" font-size="11">値 7</text>
  </g>
</svg>

### 3.2. $k$ 番目に小さい値（0-indexed）

:::note[問題]
Binary Trie のノード $v$ と整数 $k$ が与えられる. $v$ に入っている多重集合の $k$ 番目（0-indexed）に小さい値を求めよ.
:::

$v$ が葉なら、$v$ に対応する値が答えである. $v$ が葉でないときは次のようにする.

1. 左の子の要素数 $x$ を求める.
2. $k < x$ なら、左の子に進んで $k$ 番目を求める.
3. $x \le k$ なら、右の子に進んで $(k - x)$ 番目を求める.

左の子の値はすべて右の子の値より小さいので正しい.

例えば図 1 で $k = 4$ のとき、根の左の子 $[0, 4)$ の要素数は $4$ で $k \ge 4$ なので、右の子 $[4, 8)$ に進んで $k = 0$ とする. $[4, 8)$ の左の子 $[4, 6)$ の要素数は $2$ で $k < 2$ なので $[4, 6)$ に進む. $[4, 6)$ の左の子 $[4, 5)$ の要素数は $0$ なので右の子 $[5, 6)$ に進み、答えは $5$ である（図 1 の色付きの道）.

### 3.3. $a$ 未満の要素の個数

:::note[問題]
Binary Trie と整数 $a$ が与えられる. Trie に入っている要素のうち、値が $a$ 未満のものの個数を求めよ.
:::

$a$ 以上 $b$ 未満の個数は、$b$ 未満の個数から $a$ 未満の個数を引けば求まる.
値の区間 $[s, t)$ のノードにいるとき、境界 $m = (s + t)/2$ と比べて

1. $a \le m$ なら、右の子の値はすべて $a$ 以上なので、左の子に進む.
2. $m < a$ なら、左の子の値はすべて $a$ 未満なので、左の子の要素数を答えに足して右の子に進む.

$a$ の 2 進表記で見ると、ビット $h-1$ が $0$ なら左、$1$ なら（左の要素数を足して）右に進むことになる.

## 4. Wavelet Tree

:::note[問題]
列 $A$ と区間 $[l, r)$ が与えられる. 多重集合 $\lbrace A_l, \dots, A_{r-1} \rbrace$ を入れた Binary Trie の上で、3.2 節・3.3 節の探索を行え.
:::

区間 $[l, r)$ ごとに Binary Trie を作り直すわけにはいかないので、**全体の** Binary Trie の各ノードに、そのノードに入る要素を**元の列での添字順**に並べた列を持たせる.
すると、区間 $[l, r)$ の要素だけを入れた Binary Trie の各ノードは、全体の Trie の同じノードの列のうちの連続する区間になる.

図 2 は図 1 と同じ $A$ の Wavelet Tree で、各ノードの上の段が添字順に並べた列、下の段が後で使う 0/1 列 $b$ である. 添字が $[1, 6)$ の要素 $2, 7, 1, 5, 6$ に色を付けた. どのノードでも色付きの要素は連続している.

<svg viewBox="0 0 568 356" role="img" aria-label="A = (5, 2, 7, 1, 5, 6, 0, 3) の Wavelet Tree. 添字が [1, 6) の要素を色付きで示す" class="geo-figure">
  <rect x="0.5" y="0.5" width="567" height="355" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <g fill="currentColor">
    <text x="100" y="52" text-anchor="end" font-size="12">高さ 3</text>
    <text x="100" y="78" text-anchor="end" font-size="12">0/1</text>
    <text x="329" y="28" text-anchor="middle" font-size="10">[0, 8)</text>
    <rect x="145" y="34" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="168" y="52" text-anchor="middle" font-size="13">5</text>
    <rect x="145" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="168" y="78" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="191" y="34" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="214" y="52" text-anchor="middle" font-size="13">2</text>
    <rect x="191" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="214" y="78" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="237" y="34" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="260" y="52" text-anchor="middle" font-size="13">7</text>
    <rect x="237" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="260" y="78" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="283" y="34" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="306" y="52" text-anchor="middle" font-size="13">1</text>
    <rect x="283" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="306" y="78" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="329" y="34" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="352" y="52" text-anchor="middle" font-size="13">5</text>
    <rect x="329" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="352" y="78" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="375" y="34" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="398" y="52" text-anchor="middle" font-size="13">6</text>
    <rect x="375" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="398" y="78" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="421" y="34" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="444" y="52" text-anchor="middle" font-size="13">0</text>
    <rect x="421" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="444" y="78" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="467" y="34" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="490" y="52" text-anchor="middle" font-size="13">3</text>
    <rect x="467" y="60" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="490" y="78" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <text x="100" y="144" text-anchor="end" font-size="12">高さ 2</text>
    <text x="100" y="170" text-anchor="end" font-size="12">0/1</text>
    <text x="217" y="120" text-anchor="middle" font-size="10">[0, 4)</text>
    <rect x="125" y="126" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="148" y="144" text-anchor="middle" font-size="13">2</text>
    <rect x="125" y="152" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="148" y="170" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="171" y="126" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="194" y="144" text-anchor="middle" font-size="13">1</text>
    <rect x="171" y="152" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="194" y="170" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="217" y="126" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="240" y="144" text-anchor="middle" font-size="13">0</text>
    <rect x="217" y="152" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="240" y="170" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="263" y="126" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="286" y="144" text-anchor="middle" font-size="13">3</text>
    <rect x="263" y="152" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="286" y="170" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <text x="441" y="120" text-anchor="middle" font-size="10">[4, 8)</text>
    <rect x="349" y="126" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="372" y="144" text-anchor="middle" font-size="13">5</text>
    <rect x="349" y="152" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="372" y="170" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="395" y="126" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="418" y="144" text-anchor="middle" font-size="13">7</text>
    <rect x="395" y="152" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="418" y="170" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="441" y="126" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="464" y="144" text-anchor="middle" font-size="13">5</text>
    <rect x="441" y="152" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="464" y="170" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="487" y="126" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="510" y="144" text-anchor="middle" font-size="13">6</text>
    <rect x="487" y="152" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="510" y="170" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <text x="100" y="236" text-anchor="end" font-size="12">高さ 1</text>
    <text x="100" y="262" text-anchor="end" font-size="12">0/1</text>
    <text x="161" y="212" text-anchor="middle" font-size="10">[0, 2)</text>
    <rect x="115" y="218" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="138" y="236" text-anchor="middle" font-size="13">1</text>
    <rect x="115" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="138" y="262" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="161" y="218" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="184" y="236" text-anchor="middle" font-size="13">0</text>
    <rect x="161" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="184" y="262" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <text x="273" y="212" text-anchor="middle" font-size="10">[2, 4)</text>
    <rect x="227" y="218" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="250" y="236" text-anchor="middle" font-size="13">2</text>
    <rect x="227" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="250" y="262" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <rect x="273" y="218" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="296" y="236" text-anchor="middle" font-size="13">3</text>
    <rect x="273" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="296" y="262" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <text x="385" y="212" text-anchor="middle" font-size="10">[4, 6)</text>
    <rect x="339" y="218" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="362" y="236" text-anchor="middle" font-size="13">5</text>
    <rect x="339" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="362" y="262" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="385" y="218" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="408" y="236" text-anchor="middle" font-size="13">5</text>
    <rect x="385" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="408" y="262" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <text x="497" y="212" text-anchor="middle" font-size="10">[6, 8)</text>
    <rect x="451" y="218" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="474" y="236" text-anchor="middle" font-size="13">7</text>
    <rect x="451" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="474" y="262" text-anchor="middle" font-size="13" font-family="monospace">1</text>
    <rect x="497" y="218" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="520" y="236" text-anchor="middle" font-size="13">6</text>
    <rect x="497" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="520" y="262" text-anchor="middle" font-size="13" font-family="monospace">0</text>
    <text x="100" y="328" text-anchor="end" font-size="12">高さ 0</text>
    <text x="133" y="304" text-anchor="middle" font-size="10">[0, 1)</text>
    <rect x="110" y="310" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="133" y="328" text-anchor="middle" font-size="13">0</text>
    <text x="189" y="304" text-anchor="middle" font-size="10">[1, 2)</text>
    <rect x="166" y="310" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="189" y="328" text-anchor="middle" font-size="13">1</text>
    <text x="245" y="304" text-anchor="middle" font-size="10">[2, 3)</text>
    <rect x="222" y="310" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="245" y="328" text-anchor="middle" font-size="13">2</text>
    <text x="301" y="304" text-anchor="middle" font-size="10">[3, 4)</text>
    <rect x="278" y="310" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="301" y="328" text-anchor="middle" font-size="13">3</text>
    <text x="357" y="304" text-anchor="middle" font-size="10">[4, 5)</text>
    <rect x="337" y="310" width="40" height="26" fill="none" stroke="currentColor" stroke-opacity="0.4" stroke-width="1" stroke-dasharray="4 3" />
    <text x="413" y="304" text-anchor="middle" font-size="10">[5, 6)</text>
    <rect x="390" y="310" width="23" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="401.5" y="328" text-anchor="middle" font-size="13">5</text>
    <rect x="413" y="310" width="23" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="424.5" y="328" text-anchor="middle" font-size="13">5</text>
    <text x="469" y="304" text-anchor="middle" font-size="10">[6, 7)</text>
    <rect x="446" y="310" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="469" y="328" text-anchor="middle" font-size="13">6</text>
    <text x="525" y="304" text-anchor="middle" font-size="10">[7, 8)</text>
    <rect x="502" y="310" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" stroke-width="1" />
    <text x="525" y="328" text-anchor="middle" font-size="13">7</text>
    <line x1="329" y1="89" x2="217" y2="108" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
    <line x1="329" y1="89" x2="441" y2="108" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
    <line x1="217" y1="181" x2="161" y2="200" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
    <line x1="217" y1="181" x2="273" y2="200" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
    <line x1="441" y1="181" x2="385" y2="200" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
    <line x1="441" y1="181" x2="497" y2="200" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
    <line x1="161" y1="273" x2="133" y2="292" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
    <line x1="161" y1="273" x2="189" y2="292" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
    <line x1="273" y1="273" x2="245" y2="292" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
    <line x1="273" y1="273" x2="301" y2="292" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
    <line x1="385" y1="273" x2="357" y2="292" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
    <line x1="385" y1="273" x2="413" y2="292" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
    <line x1="497" y1="273" x2="469" y2="292" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
    <line x1="497" y1="273" x2="525" y2="292" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2" />
  </g>
</svg>

あとは、あるノードでの区間 $[l, r)$ が、左右の子の列でどの区間になるかが分かればよい.
そこで、ノードの列の各要素について、左の子に行くなら $0$、右の子に行くなら $1$ とした 0/1 列 $b = (b_0, b_1, \dots)$ を持つ.
さらに、$b$ の先頭 $i$ 個にある $1$ の個数を

$$
\mathrm{rank}(i) = b_0 + b_1 + \cdots + b_{i-1}
$$

と書き、$b$ の **rank** とよぶ. $b$ の先頭 $i$ 個にある $0$ の個数は $i - \mathrm{rank}(i)$ である.

ノードの列の要素は添字順を保ったまま左右の子に振り分けられるので、ノードの列の位置 $i$ にある要素は

- $b_i = 0$ なら、左の子の列の位置 $i - \mathrm{rank}(i)$（自分より前にある $0$ の個数）に移り、
- $b_i = 1$ なら、右の子の列の位置 $\mathrm{rank}(i)$（自分より前にある $1$ の個数）に移る.

よって、ノードでの区間 $[l, r)$ は

- 左の子での区間: $[l - \mathrm{rank}(l), \ r - \mathrm{rank}(r))$
- 右の子での区間: $[\mathrm{rank}(l), \ \mathrm{rank}(r))$

になる.
例えば図 2 の根では $b = (1, 0, 1, 0, 1, 1, 0, 0)$、$[l, r) = [1, 6)$ で、$\mathrm{rank}(1) = 1$（$b_0 = 1$）、$\mathrm{rank}(6) = 4$（$b_0, \dots, b_5$ のうち $b_0, b_2, b_4, b_5$ が $1$）なので、左の子での区間は $[1 - 1, 6 - 4) = [0, 2)$、右の子での区間は $[1, 4)$ である.

## 5. Wavelet Matrix

### 5.1. ノードを段ごとに並べる

Wavelet Tree はノードごとに 0/1 列を持つので、実装が面倒になる. そこで、同じ高さのノードの列をつなげて 1 本の列にする.
ただし、つなげる順番を次のように変える.

- 高さ $h$ の段の列は、高さ $h+1$ の段の列から、**左の子に行く要素をすべて前に、右の子に行く要素をすべて後ろに**、それぞれ順序を保って並べたものとする.

こうしても、各ノードの要素は段の列の中で連続する区間をなし、ノード内では元の添字順のままである.
高さ $h+1$ の段の列の各要素について、ビット $h$ を並べた 0/1 列を $b^{(h)}$ とする. $b^{(h)}$ の $0$ の個数を $z_h$ とおく.

<svg viewBox="0 0 530 392" role="img" aria-label="A = (5, 2, 7, 1, 5, 6, 0, 3) の Wavelet Matrix. 各段で, ビットが 0 の要素を前に, 1 の要素を後ろに順序を保って並べ替える" class="geo-figure">
  <rect x="0.5" y="0.5" width="529" height="391" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <g fill="currentColor">
    <text x="100" y="28" text-anchor="end" font-size="13" fill="currentColor"></text>
    <text x="133.0" y="30" text-anchor="middle" font-size="11" fill="currentColor">0</text>
    <text x="179.0" y="30" text-anchor="middle" font-size="11" fill="currentColor">1</text>
    <text x="225.0" y="30" text-anchor="middle" font-size="11" fill="currentColor">2</text>
    <text x="271.0" y="30" text-anchor="middle" font-size="11" fill="currentColor">3</text>
    <text x="317.0" y="30" text-anchor="middle" font-size="11" fill="currentColor">4</text>
    <text x="363.0" y="30" text-anchor="middle" font-size="11" fill="currentColor">5</text>
    <text x="409.0" y="30" text-anchor="middle" font-size="11" fill="currentColor">6</text>
    <text x="455.0" y="30" text-anchor="middle" font-size="11" fill="currentColor">7</text>
    <text x="100" y="58.0" text-anchor="end" font-size="12" fill="currentColor">A（高さ 3）</text>
    <text x="100" y="84.0" text-anchor="end" font-size="12" fill="currentColor">b⁽²⁾</text>
    <rect x="110" y="40" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="133.0" y="58.0" text-anchor="middle" font-size="13" fill="currentColor">5</text>
    <text x="133.0" y="58.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="110" y="66" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="133.0" y="84.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">1</text>
    <rect x="156" y="40" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="179.0" y="58.0" text-anchor="middle" font-size="13" fill="currentColor">2</text>
    <text x="179.0" y="58.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="156" y="66" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="179.0" y="84.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">0</text>
    <rect x="202" y="40" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="225.0" y="58.0" text-anchor="middle" font-size="13" fill="currentColor">7</text>
    <text x="225.0" y="58.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="202" y="66" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="225.0" y="84.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">1</text>
    <rect x="248" y="40" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="271.0" y="58.0" text-anchor="middle" font-size="13" fill="currentColor">1</text>
    <text x="271.0" y="58.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="248" y="66" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="271.0" y="84.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">0</text>
    <rect x="294" y="40" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="317.0" y="58.0" text-anchor="middle" font-size="13" fill="currentColor">5</text>
    <text x="317.0" y="58.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="294" y="66" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="317.0" y="84.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">1</text>
    <rect x="340" y="40" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="363.0" y="58.0" text-anchor="middle" font-size="13" fill="currentColor">6</text>
    <text x="363.0" y="58.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="340" y="66" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="363.0" y="84.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">1</text>
    <rect x="386" y="40" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="409.0" y="58.0" text-anchor="middle" font-size="13" fill="currentColor">0</text>
    <text x="409.0" y="58.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="386" y="66" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="409.0" y="84.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">0</text>
    <rect x="432" y="40" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="455.0" y="58.0" text-anchor="middle" font-size="13" fill="currentColor">3</text>
    <text x="455.0" y="58.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="432" y="66" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="455.0" y="84.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">0</text>
    <text x="488" y="84.0" text-anchor="start" font-size="12" fill="currentColor">z₂ = 4</text>
    <line x1="133.0" y1="95" x2="317.0" y2="139" class="geo-accent" stroke-dasharray="5 3" stroke-width="1.4" />
    <line x1="179.0" y1="95" x2="133.0" y2="139" stroke="currentColor" stroke-width="1.4" />
    <line x1="225.0" y1="95" x2="363.0" y2="139" class="geo-accent" stroke-dasharray="5 3" stroke-width="1.4" />
    <line x1="271.0" y1="95" x2="179.0" y2="139" stroke="currentColor" stroke-width="1.4" />
    <line x1="317.0" y1="95" x2="409.0" y2="139" class="geo-accent" stroke-dasharray="5 3" stroke-width="1.4" />
    <line x1="363.0" y1="95" x2="455.0" y2="139" class="geo-accent" stroke-dasharray="5 3" stroke-width="1.4" />
    <line x1="409.0" y1="95" x2="225.0" y2="139" stroke="currentColor" stroke-width="1.4" />
    <line x1="455.0" y1="95" x2="271.0" y2="139" stroke="currentColor" stroke-width="1.4" />
    <text x="100" y="160.0" text-anchor="end" font-size="12" fill="currentColor">高さ 2</text>
    <text x="100" y="186.0" text-anchor="end" font-size="12" fill="currentColor">b⁽¹⁾</text>
    <rect x="110" y="142" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="133.0" y="160.0" text-anchor="middle" font-size="13" fill="currentColor">2</text>
    <text x="133.0" y="160.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="110" y="168" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="133.0" y="186.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">1</text>
    <rect x="156" y="142" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="179.0" y="160.0" text-anchor="middle" font-size="13" fill="currentColor">1</text>
    <text x="179.0" y="160.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="156" y="168" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="179.0" y="186.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">0</text>
    <rect x="202" y="142" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="225.0" y="160.0" text-anchor="middle" font-size="13" fill="currentColor">0</text>
    <text x="225.0" y="160.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="202" y="168" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="225.0" y="186.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">0</text>
    <rect x="248" y="142" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="271.0" y="160.0" text-anchor="middle" font-size="13" fill="currentColor">3</text>
    <text x="271.0" y="160.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="248" y="168" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="271.0" y="186.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">1</text>
    <rect x="294" y="142" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="317.0" y="160.0" text-anchor="middle" font-size="13" fill="currentColor">5</text>
    <text x="317.0" y="160.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="294" y="168" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="317.0" y="186.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">0</text>
    <rect x="340" y="142" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="363.0" y="160.0" text-anchor="middle" font-size="13" fill="currentColor">7</text>
    <text x="363.0" y="160.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="340" y="168" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="363.0" y="186.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">1</text>
    <rect x="386" y="142" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="409.0" y="160.0" text-anchor="middle" font-size="13" fill="currentColor">5</text>
    <text x="409.0" y="160.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="386" y="168" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="409.0" y="186.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">0</text>
    <rect x="432" y="142" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="455.0" y="160.0" text-anchor="middle" font-size="13" fill="currentColor">6</text>
    <text x="455.0" y="160.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="432" y="168" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="455.0" y="186.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">1</text>
    <text x="488" y="186.0" text-anchor="start" font-size="12" fill="currentColor">z₁ = 4</text>
    <line x1="133.0" y1="197" x2="317.0" y2="241" class="geo-accent" stroke-dasharray="5 3" stroke-width="1.4" />
    <line x1="179.0" y1="197" x2="133.0" y2="241" stroke="currentColor" stroke-width="1.4" />
    <line x1="225.0" y1="197" x2="179.0" y2="241" stroke="currentColor" stroke-width="1.4" />
    <line x1="271.0" y1="197" x2="363.0" y2="241" class="geo-accent" stroke-dasharray="5 3" stroke-width="1.4" />
    <line x1="317.0" y1="197" x2="225.0" y2="241" stroke="currentColor" stroke-width="1.4" />
    <line x1="363.0" y1="197" x2="409.0" y2="241" class="geo-accent" stroke-dasharray="5 3" stroke-width="1.4" />
    <line x1="409.0" y1="197" x2="271.0" y2="241" stroke="currentColor" stroke-width="1.4" />
    <line x1="455.0" y1="197" x2="455.0" y2="241" class="geo-accent" stroke-dasharray="5 3" stroke-width="1.4" />
    <text x="100" y="262.0" text-anchor="end" font-size="12" fill="currentColor">高さ 1</text>
    <text x="100" y="288.0" text-anchor="end" font-size="12" fill="currentColor">b⁽⁰⁾</text>
    <rect x="110" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="133.0" y="262.0" text-anchor="middle" font-size="13" fill="currentColor">1</text>
    <text x="133.0" y="262.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="110" y="270" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="133.0" y="288.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">1</text>
    <rect x="156" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="179.0" y="262.0" text-anchor="middle" font-size="13" fill="currentColor">0</text>
    <text x="179.0" y="262.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="156" y="270" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="179.0" y="288.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">0</text>
    <rect x="202" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="225.0" y="262.0" text-anchor="middle" font-size="13" fill="currentColor">5</text>
    <text x="225.0" y="262.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="202" y="270" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="225.0" y="288.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">1</text>
    <rect x="248" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="271.0" y="262.0" text-anchor="middle" font-size="13" fill="currentColor">5</text>
    <text x="271.0" y="262.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="248" y="270" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="271.0" y="288.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">1</text>
    <rect x="294" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="317.0" y="262.0" text-anchor="middle" font-size="13" fill="currentColor">2</text>
    <text x="317.0" y="262.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="294" y="270" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="317.0" y="288.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">0</text>
    <rect x="340" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="363.0" y="262.0" text-anchor="middle" font-size="13" fill="currentColor">3</text>
    <text x="363.0" y="262.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="340" y="270" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="363.0" y="288.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">1</text>
    <rect x="386" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="409.0" y="262.0" text-anchor="middle" font-size="13" fill="currentColor">7</text>
    <text x="409.0" y="262.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="386" y="270" width="46" height="26" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="409.0" y="288.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">1</text>
    <rect x="432" y="244" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="455.0" y="262.0" text-anchor="middle" font-size="13" fill="currentColor">6</text>
    <text x="455.0" y="262.0" text-anchor="middle" font-size="1" fill="currentColor"></text>
    <rect x="432" y="270" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="455.0" y="288.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">0</text>
    <text x="488" y="288.0" text-anchor="start" font-size="12" fill="currentColor">z₀ = 3</text>
    <line x1="133.0" y1="299" x2="271.0" y2="343" class="geo-accent" stroke-dasharray="5 3" stroke-width="1.4" />
    <line x1="179.0" y1="299" x2="133.0" y2="343" stroke="currentColor" stroke-width="1.4" />
    <line x1="225.0" y1="299" x2="317.0" y2="343" class="geo-accent" stroke-dasharray="5 3" stroke-width="1.4" />
    <line x1="271.0" y1="299" x2="363.0" y2="343" class="geo-accent" stroke-dasharray="5 3" stroke-width="1.4" />
    <line x1="317.0" y1="299" x2="179.0" y2="343" stroke="currentColor" stroke-width="1.4" />
    <line x1="363.0" y1="299" x2="409.0" y2="343" class="geo-accent" stroke-dasharray="5 3" stroke-width="1.4" />
    <line x1="409.0" y1="299" x2="455.0" y2="343" class="geo-accent" stroke-dasharray="5 3" stroke-width="1.4" />
    <line x1="455.0" y1="299" x2="225.0" y2="343" stroke="currentColor" stroke-width="1.4" />
    <text x="100" y="364.0" text-anchor="end" font-size="12" fill="currentColor">高さ 0</text>
    <rect x="110" y="346" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="133.0" y="364.0" text-anchor="middle" font-size="13" fill="currentColor">0</text>
    <rect x="156" y="346" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="179.0" y="364.0" text-anchor="middle" font-size="13" fill="currentColor">2</text>
    <rect x="202" y="346" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="225.0" y="364.0" text-anchor="middle" font-size="13" fill="currentColor">6</text>
    <rect x="248" y="346" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="271.0" y="364.0" text-anchor="middle" font-size="13" fill="currentColor">1</text>
    <rect x="294" y="346" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="317.0" y="364.0" text-anchor="middle" font-size="13" fill="currentColor">5</text>
    <rect x="340" y="346" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="363.0" y="364.0" text-anchor="middle" font-size="13" fill="currentColor">5</text>
    <rect x="386" y="346" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="409.0" y="364.0" text-anchor="middle" font-size="13" fill="currentColor">3</text>
    <rect x="432" y="346" width="46" height="26" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="455.0" y="364.0" text-anchor="middle" font-size="13" fill="currentColor">7</text>
  </g>
</svg>

### 5.2. 子の区間

<a id="claim-5-1"></a>

:::note[主張 5.1]
高さ $h+1$ の段の列で区間 $[l, r)$ をなすノードについて、左の子・右の子は高さ $h$ の段の列で

$$
\begin{aligned}
\text{左の子}&: [\, l - \mathrm{rank}^{(h)}(l), \ r - \mathrm{rank}^{(h)}(r) \,) \\
\text{右の子}&: [\, z_h + \mathrm{rank}^{(h)}(l), \ z_h + \mathrm{rank}^{(h)}(r) \,)
\end{aligned}
$$

となる. ここで $\mathrm{rank}^{(h)}$ は $b^{(h)}$ の rank である.
:::

<details>
<summary>証明</summary>

高さ $h$ の段の列では、$b^{(h)}$ が $0$ の要素が元の順に $[0, z_h)$ に、$1$ の要素が元の順に $[z_h, N)$ に並ぶ.
高さ $h+1$ の段で位置 $i$ にあった要素は、$b^{(h)}_i = 0$ なら位置 $i - \mathrm{rank}^{(h)}(i)$（自分より前の $0$ の個数）に、$b^{(h)}_i = 1$ なら位置 $z_h + \mathrm{rank}^{(h)}(i)$ に移る.

</details>

よって、$H$ 本の 0/1 列 $b^{(H-1)}, \dots, b^{(0)}$ と $z_h$ だけで、Binary Trie の探索を区間 $[l, r)$ に制限して行える.
探索は根（高さ $H$、区間 $[l, r)$）から始め、3.2 節・3.3 節と同じ手順で、左右の子の区間を主張 5.1 で求めながら降りていく.
`kth_smallest` で右の子に進むときは、答えのビット $h$ を $1$ にする.

図 4 は `kth_smallest(1, 6, 2)`（$A_1, \dots, A_5 = 2, 7, 1, 5, 6$ の $2$ 番目に小さい値）の探索である. 太枠が各段での今の区間、塗った区間が要素数を調べる左の子の区間である.
右の子に進んだのは高さ $3$ と高さ $1$ の段なので、答えはビット $2$ とビット $0$ が $1$ の $5 = 101_{(2)}$ である.

<svg viewBox="0 0 540 378" role="img" aria-label="A = (5, 2, 7, 1, 5, 6, 0, 3) で区間 [1, 6) の 0 番目に小さい値を求める探索. 太枠は今の区間, 塗った区間は個数を数える左の子の区間" class="geo-figure">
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
    <text x="110" y="104" text-anchor="start" font-size="12">左の子 [0, 2) は 2 個. k = 2 ≥ 2 なので右の子へ, k ← 0</text>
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
    <text x="110" y="200" text-anchor="start" font-size="12">左の子 [3, 4) は 1 個. k = 0 &lt; 1 なので左の子へ</text>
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
    <rect x="248" y="224" width="46" height="30" fill="none" class="geo-accent" stroke-width="2.5" />
    <text x="110" y="296" text-anchor="start" font-size="12">左の子 [1, 1) は 0 個. k = 0 ≥ 0 なので右の子へ, k ← 0</text>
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
    <rect x="340" y="320" width="46" height="30" fill="none" class="geo-accent" stroke-width="2.5" />
    <text x="110" y="366" text-anchor="start" font-size="12">区間 [5, 6) の値 5 が答え</text>
  </g>
</svg>

`prev_value(l, r, x)`（$x$ 未満の最大値）は、$x$ 未満の個数 $c$ を数えて $c - 1$ 番目に小さい値を、`next_value(l, r, x)`（$x$ 以上の最小値）は、$x$ 未満の個数 $c$ を数えて $c$ 番目に小さい値を返せばよい.

### 5.3. rank の計算

:::note[問題]
長さ $n$ の 0/1 列 $b$ が与えられる. $i$ $(0 \le i \le n)$ が与えられるたびに、$\mathrm{rank}(i)$ を $O(1)$ 時間で求めよ.
:::

0/1 列を 64 bit 整数の配列 $w_0, w_1, \dots$ に詰め、各 $j$ について $\mathrm{rank}(64j)$ を前計算しておく.
$i = 64q + s$（$0 \le s < 64$）とすると

$$
\mathrm{rank}(i) = \mathrm{rank}(64q) + \mathrm{popcount}\left(w_q \mathbin{\&} (2^s - 1)\right)
$$

で $O(1)$ で求まる.

```cpp
// i = 64q + s として、[0, 64q) の 1 の個数 + bits[q] の下位 s ビットの 1 の個数
int rank(int i) const {
  return cnt[i / 64] + popcount(bits[i / 64] & ((uint64_t(1) << (i % 64)) - 1));
}
```

各段の構築は $O(N)$、探索は各段で rank を $O(1)$ 回呼ぶので、構築 $O(NH)$、クエリ $O(H)$ である.

## 6. 参考資料

- [Wavelet Matrix（基礎） - AtCoder Algorithm Lectures](https://info.atcoder.jp/entry/algorithm_lectures/wavelet_matrix_basic)（Binary Trie → Wavelet Tree → Wavelet Matrix の流れ、子の区間の求め方、`get_subtree_range` の実装、BitVector による rank）

## 7. コード

- `wavelet_matrix<T>`: $0$ 以上 $2^h$ 未満の整数（型 `T`）の列を管理する.
- `wavelet_matrix(a, h)`: 列 `a` で構築する. $O(nh)$.
- `kth_smallest(l, r, k)`: $A_l, \dots, A_{r-1}$ のうち $k$ 番目（0-indexed）に小さい値を返す. $0 \le k < r - l$. $O(h)$.
- `kth_largest(l, r, k)`: $k$ 番目（0-indexed）に大きい値を返す. $O(h)$.
- `range_freq(l, r, upper)`: $l \le i < r$ かつ $A_i < \mathrm{upper}$ となる $i$ の個数を返す. $O(h)$.
- `range_freq(l, r, lower, upper)`: $l \le i < r$ かつ $\mathrm{lower} \le A_i < \mathrm{upper}$ となる $i$ の個数を返す. $O(h)$.
- `prev_value(l, r, upper)`: $A_l, \dots, A_{r-1}$ のうち $\mathrm{upper}$ 未満の最大値を返す. なければ $-1$. $O(h)$.
- `next_value(l, r, lower)`: $A_l, \dots, A_{r-1}$ のうち $\mathrm{lower}$ 以上の最小値を返す. なければ $-1$. $O(h)$.

```cpp title="wavelet_matrix.cpp"
// 長さ n の 0/1 列. rank(i) = [0, i) にある 1 の個数を O(1) で返す
struct bit_vector {
  bit_vector(int n = 0) : bits(n / 64 + 1), cnt(n / 64 + 2) {}

  void set(int i) { bits[i / 64] |= uint64_t(1) << (i % 64); }

  void build() {
    for (size_t j = 0; j < bits.size(); j++) cnt[j + 1] = cnt[j] + popcount(bits[j]);
  }

  // i = 64q + s として、[0, 64q) の 1 の個数 + bits[q] の下位 s ビットの 1 の個数
  int rank(int i) const {
    return cnt[i / 64] + popcount(bits[i / 64] & ((uint64_t(1) << (i % 64)) - 1));
  }

 private:
  vector<uint64_t> bits;
  vector<int> cnt;
};

// 0 以上 2^h 未満の整数の列を管理する
template <class T>
struct wavelet_matrix {
  // 列 a で構築する. O(nh)
  wavelet_matrix(vector<T> a, int h) : n(a.size()), h(h), dat(h), zeros(h) {
    for (int k = h - 1; k >= 0; k--) {
      // 高さ k + 1 の段 → 高さ k の段: ビット k が 0 なら左、1 なら右へ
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
      // 左に行った要素を前に、右に行った要素を後ろに（それぞれ順序は保つ）
      copy(right.begin(), right.end(), copy(left.begin(), left.end(), a.begin()));
    }
  }

  // a[l, r) の中で k 番目 (0-indexed) に小さい値. O(h)
  T kth_smallest(int l, int r, int k) const {
    assert(0 <= l && l < r && r <= n && 0 <= k && k < r - l);
    T res = 0;
    for (int d = h - 1; d >= 0; d--) {
      auto [l0, r0, l1, r1] = child(d, l, r);
      if (k < r0 - l0) {
        l = l0, r = r0;
      } else {
        k -= r0 - l0;
        res |= T(1) << d;
        l = l1, r = r1;
      }
    }
    return res;
  }

  // a[l, r) の中で k 番目 (0-indexed) に大きい値. O(h)
  T kth_largest(int l, int r, int k) const {
    assert(0 <= l && l < r && r <= n && 0 <= k && k < r - l);
    return kth_smallest(l, r, r - l - k - 1);
  }

  // l <= i < r かつ a[i] < upper を満たす i の個数. O(h)
  int range_freq(int l, int r, T upper) const {
    assert(0 <= l && l <= r && r <= n);
    if (upper <= 0) return 0;
    if (h < numeric_limits<T>::digits && upper >> h) return r - l;  // upper >= 2^h
    int res = 0;
    for (int d = h - 1; d >= 0; d--) {
      auto [l0, r0, l1, r1] = child(d, l, r);
      if (upper >> d & 1) {
        res += r0 - l0;  // ビット d が 0 の要素はすべて upper 未満
        l = l1, r = r1;
      } else {
        l = l0, r = r0;
      }
    }
    return res;
  }

  // l <= i < r かつ lower <= a[i] < upper を満たす i の個数. O(h)
  int range_freq(int l, int r, T lower, T upper) const {
    if (lower >= upper) return 0;
    return range_freq(l, r, upper) - range_freq(l, r, lower);
  }

  // a[l, r) の中で upper 未満の最大値. なければ -1. O(h)
  T prev_value(int l, int r, T upper) const {
    int cnt = range_freq(l, r, upper);
    return cnt == 0 ? T(-1) : kth_smallest(l, r, cnt - 1);
  }

  // a[l, r) の中で lower 以上の最小値. なければ -1. O(h)
  T next_value(int l, int r, T lower) const {
    int cnt = range_freq(l, r, lower);
    return cnt == r - l ? T(-1) : kth_smallest(l, r, cnt);
  }

 private:
  int n, h;
  vector<bit_vector> dat;  // dat[k]: 高さ k + 1 の段の各要素のビット k
  vector<int> zeros;       // zeros[k]: dat[k] の 0 の個数

  // 高さ d + 1 の段の区間 [l, r) が、高さ d の段の左の子 [l0, r0)・右の子 [l1, r1) に移る
  tuple<int, int, int, int> child(int d, int l, int r) const {
    int a1 = dat[d].rank(l), b1 = dat[d].rank(r);
    return {l - a1, r - b1, zeros[d] + a1, zeros[d] + b1};
  }
};
```

使用例:

```cpp
wavelet_matrix<int> wm(a, 30);          // 0 <= a[i] < 2^30
int med = wm.kth_smallest(l, r, (r - l) / 2);
int cnt = wm.range_freq(l, r, lo, hi);  // a[l, r) のうち lo 以上 hi 未満の個数
```
