---
title: "サイクル検出"
status: verified
sidebar:
  order: 1
---

## 1. 概要

グラフ $G = (V, E)$ にサイクルがあるかを判定し、あれば 1 つ求めるアルゴリズム.
深さ優先探索（DFS）で、探索中の頂点に戻る辺を見つける.
頂点数を $N$、辺数を $M$ として $O(N + M)$ で動く.

有向グラフ・無向グラフの両方に使える.
求めたサイクルを、弦のない**極小なサイクル**に $O(N + M)$ で縮めることもできる（4 章）.

## 2. 前提知識

- 深さ優先探索（DFS）と DFS 木

## 3. 探索中の頂点に戻る辺

### 3.1. 頂点の 3 状態

DFS の途中で、各頂点 $v$ は次の 3 状態のどれかにある.

| 状態 | `visit[v]` | `finished[v]` | 意味 |
| --- | --- | --- | --- |
| 未訪問 | false | false | まだ $v$ に入っていない |
| 探索中 | true | false | $v$ に入ったが、まだ $v$ から戻っていない |
| 探索済み | true | true | $v$ から到達できる頂点をすべて調べ終えた |

探索中の頂点は DFS の根から現在の頂点 $u$ までの DFS 木上のパスにちょうど並んでいる.
根から $u$ までのパスを配列 `history` に持つ.

### 3.2. サイクルの判定

:::note[定理]
有向グラフ $G$ を、未訪問の頂点から DFS を繰り返して全頂点を訪問する.
$G$ にサイクルがあることと、DFS 中に「現在の頂点 $u$ から探索中の頂点 $w$ への辺 $u \to w$」が見つかることは同値である.
:::

<details><summary>証明</summary>

$(\Leftarrow)$ 頂点 $w$ が探索中なので、`history` 上に $w$ から $u$ への DFS 木のパスがある.
$w$ から $u$ へのパスに辺 $u \to w$ を加えるとサイクルになる.

$(\Rightarrow)$ $G$ のサイクル $C$ のうち、最初に訪問される頂点を $c$ とし、$C$ 上で $c$ の 1 つ手前の頂点を $u$ とする.
$c$ に入った時点で $C$ の他の頂点は未訪問なので、$c$ から戻るまでに $u$ は訪問される.
$u$ を調べている時点で $c$ は探索中であり、辺 $u \to c$ が見つかる.
辺 $u \to c$ を調べる前に別の「探索中の頂点への辺」が見つかって探索を打ち切った場合も、辺が見つかるという結論は変わらない.

</details>

サイクルを見つけたら、`history` を末尾から $w$ まで取り出すと、サイクルの頂点列が得られる.
`history` の先頭から $w$ の手前までの頂点は、DFS の根から $w$ へのパス上にあるだけで、サイクルには含まれない.

### 3.3. 動作例

6.1 節の `find_cycle` で、次の有向グラフのサイクルを求める. 各頂点の隣接頂点は番号の小さい順に調べる.
図は、辺 $8 \to 5$ でサイクルを検出した時点の状態を表す.
頂点の色は、オレンジが探索中、灰色が探索済み、青がサイクルを表す.

<svg viewBox="0 0 480 294" role="img" aria-label="サイクル 5→6→8→5 を復元した状態" class="geo-figure" style="max-width:480px">
  <path d="M56,130 L96,130" style="fill:none;stroke:var(--sl-color-orange);stroke-width:2.6;stroke-opacity:1" />
  <path d="M104,130 L95,134.5 L95,125.5 Z" style="fill:var(--sl-color-orange);fill-opacity:1" />
  <path d="M132,119.5 L181.9,75.8" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-opacity:1" />
  <path d="M188,70.5 L184.1,79.8 L178.2,73.1 Z" style="fill:currentColor;fill-opacity:1" />
  <path d="M132,140.5 L181.9,184.2" style="fill:none;stroke:var(--sl-color-orange);stroke-width:2.6;stroke-opacity:1" />
  <path d="M188,189.5 L178.2,186.9 L184.1,180.2 Z" style="fill:var(--sl-color-orange);fill-opacity:1" />
  <path d="M215.5,56.1 L296.7,35.8" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-opacity:1" />
  <path d="M304.5,33.9 L296.8,40.4 L294.7,31.7 Z" style="fill:currentColor;fill-opacity:1" />
  <path d="M214.8,66.2 L297.8,100.8" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-opacity:1" />
  <path d="M305.2,103.8 L295.2,104.5 L298.7,96.2 Z" style="fill:currentColor;fill-opacity:1" />
  <path d="M320,94 L320,54" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M320,46 L324.5,55 L315.5,55 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M212.8,190.4 L300.8,124.4" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M307.2,119.6 L302.7,128.6 L297.3,121.4 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M215.5,203.9 L296.7,224.2" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M304.5,226.1 L294.7,228.3 L296.8,219.6 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <path d="M336,230 L416,230" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-opacity:1" />
  <path d="M424,230 L415,234.5 L415,225.5 Z" style="fill:currentColor;fill-opacity:1" />
  <path d="M320,214 L320,189" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M320,181 L324.5,190 L315.5,190 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <path d="M304.6,169.5 L223,193.3" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M215.4,195.5 L222.7,188.7 L225.3,197.3 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <circle cx="40" cy="130" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:1.4" />
  <text x="40" y="135" text-anchor="middle" font-size="15" fill="currentColor">0</text>
  <circle cx="120" cy="130" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:1.4" />
  <text x="120" y="135" text-anchor="middle" font-size="15" fill="currentColor">1</text>
  <circle cx="200" cy="60" r="16" style="fill:currentColor;fill-opacity:0.18;stroke:currentColor;stroke-width:1.4" />
  <text x="200" y="65" text-anchor="middle" font-size="15" fill="currentColor">2</text>
  <circle cx="320" cy="30" r="16" style="fill:currentColor;fill-opacity:0.18;stroke:currentColor;stroke-width:1.4" />
  <text x="320" y="35" text-anchor="middle" font-size="15" fill="currentColor">3</text>
  <circle cx="320" cy="110" r="16" style="fill:currentColor;fill-opacity:0.18;stroke:currentColor;stroke-width:1.4" />
  <text x="320" y="115" text-anchor="middle" font-size="15" fill="currentColor">4</text>
  <circle cx="200" cy="200" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="200" y="205" text-anchor="middle" font-size="15" fill="currentColor">5</text>
  <circle cx="320" cy="230" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="320" y="235" text-anchor="middle" font-size="15" fill="currentColor">6</text>
  <circle cx="440" cy="230" r="16" style="fill:currentColor;fill-opacity:0.18;stroke:currentColor;stroke-width:1.4" />
  <text x="440" y="235" text-anchor="middle" font-size="15" fill="currentColor">7</text>
  <circle cx="320" cy="165" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="320" y="170" text-anchor="middle" font-size="15" fill="currentColor">8</text>
  <text x="240" y="282" text-anchor="middle" font-size="14" fill="currentColor">history = [0, 1, 5, 6, 8]</text>
</svg>

頂点 $4$ から辺 $4 \to 3$ を、頂点 $5$ から辺 $5 \to 4$ を調べたとき、頂点 $3$, $4$ は探索済みなのでスキップしている.
頂点 $8$ から辺 $8 \to 5$ を調べたとき、頂点 $5$ は探索中なのでサイクルを検出する.
`history` $= [0, 1, 5, 6, 8]$ を末尾から頂点 $5$ まで取り出すと、サイクル $5 \to 6 \to 8 \to 5$ が得られる.

### 3.4. 無向グラフ

無向グラフの辺 $\{u, v\}$ は $u \to v$ と $v \to u$ の 2 本の有向辺として持つ.
そのままでは、DFS 木の辺 $p \to u$ を逆にたどる $u \to p$ を「探索中の頂点への辺」と誤判定する.
そこで、DFS 木の親 $p$ へ戻る辺は無視する.

:::caution
親を**頂点**で判定しているので、$u$ と $p$ を結ぶ多重辺（長さ 2 のサイクル）は検出できない.
多重辺があるときは、辺に ID を付けて「親から来た辺」だけを無視する（[Lowlink](../../graph/lowlink/) のコードと同じ方法）.
:::

### 3.5. 計算量

各頂点に入るのは 1 回で、各辺を調べるのも高々 1 回なので $O(N + M)$.

## 4. 極小なサイクル

### 4.1. 弦と極小なサイクル

サイクル $C = (c_0, c_1, \dots, c_{k-1})$（辺 $c_i \to c_{i+1}$、添字は $\bmod k$）について、$C$ の頂点どうしを結ぶ辺のうち $C$ の辺でないものを $C$ の**弦**という.
有向グラフでは、辺 $c_i \to c_j$ で $j \ne i + 1$ のものが弦である.
弦のないサイクルを**極小なサイクル**という.

$C$ に弦 $c_i \to c_j$ があると、$c_i \to c_j \to c_{j+1} \to \dots \to c_i$ は $C$ より頂点の少ないサイクルになる.
極小なサイクル $C$ では、$C$ の頂点集合が誘導する部分グラフが $C$ 自身になる. 有向グラフなら、誘導部分グラフの各頂点の入次数と出次数がどちらも $1$ になる.

:::note
極小なサイクルは、頂点数が最小のサイクル（最短のサイクル）とは限らない.
:::

### 4.2. 弦による短絡

サイクル $C$ を配列 `nxt` で持つ. `nxt[v]` は $C$ 上で $v$ の次の頂点で、$v$ が $C$ 上にないときは $-1$ とする.
$G$ の辺 $a \to b$ を 1 本ずつ見て、$a \to b$ が現在の $C$ の弦なら、$C$ を $a \to b$ で短絡する.

1. `nxt[a]` $= -1$ または `nxt[b]` $= -1$ なら何もしない（$a \to b$ は弦ではない）.
2. `nxt[a]` $= b$ なら何もしない（$a \to b$ は $C$ の辺）. 無向グラフでは `nxt[b]` $= a$ のときも何もしない.
3. それ以外のとき、$C$ 上で $a$ の次の頂点から $b$ の 1 つ手前の頂点までを $C$ から取り除き（`nxt` を $-1$ にする）、`nxt[a]` $= b$ とする.

:::note[定理]
$G$ のすべての辺を 1 回ずつ見終えたとき、`nxt` が表すサイクルは極小である.
:::

<details><summary>証明</summary>

手順 3 の前の $C$ を $c_0 \to c_1 \to \dots \to c_{k-1} \to c_0$、$a = c_0$, $b = c_j$ とする.
手順 3 の後の $C$ は $c_0 \to c_j \to c_{j+1} \to \dots \to c_{k-1} \to c_0$ で、辺 $c_0 \to c_j$ は $G$ の辺なので、$C$ は常にサイクルである.
また、$C$ から頂点は取り除かれるだけで、新しく加わることはない.

辺 $a \to b$ を見た直後には、(i) $a$ と $b$ の少なくとも一方が $C$ 上にない、(ii) `nxt[a]` $= b$（無向グラフでは `nxt[b]` $= a$ も含む）のどちらかが成り立つ.

- (i) が成り立つとき: $C$ に頂点は加わらないので、最後まで (i) が成り立つ.
- (ii) が成り立つとき: `nxt[a]` が $b$ 以外に変わるのは、$a$ が $C$ から取り除かれるときか、$a$ を始点とする別の弦 $a \to b'$ で短絡するときである. 後者では $a$ の次の頂点 $b$ が取り除かれる. どちらの場合も (i) が成り立つようになる.

よって最後には、$G$ のどの辺も $C$ の辺であるか、端点の一方が $C$ 上にない. つまり $C$ に弦はない.

</details>

手順 3 で取り除かれた頂点は再び $C$ に加わらないので、取り除く操作は全体で $N$ 回以下である. 各辺を見るのは 1 回なので、全体で $O(N + M)$.

次の図の左は、`find_cycle` が返すサイクル $0 \to 1 \to 2 \to 3 \to 4 \to 0$ と、弦 $1 \to 3$, $4 \to 1$（点線）を表す.
弦 $1 \to 3$ で頂点 $2$ を、弦 $4 \to 1$ で頂点 $0$ を取り除くと、右の極小なサイクル $1 \to 3 \to 4 \to 1$ が得られる.

<svg viewBox="0 0 470 230" role="img" aria-label="左: find_cycle で求めたサイクル 0→1→2→3→4→0 と弦 1→3, 4→1. 右: 弦で短絡した極小なサイクル 1→3→4→1" class="geo-figure" style="max-width:470px">
  <path d="M122.9,36.4 L164.8,66.8" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M171.2,71.5 L161.3,69.8 L166.6,62.6 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <path d="M179.2,96.1 L163.3,145.3" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M160.8,152.9 L159.3,142.9 L167.9,145.7 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <path d="M139.8,168.1 L88.2,168.1" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M80.2,168.1 L89.2,163.6 L89.2,172.6 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <path d="M59.2,152.9 L43.2,103.7" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M40.8,96.1 L47.8,103.3 L39.3,106.1 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <path d="M48.8,71.5 L90.6,41.1" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M97.1,36.4 L92.4,45.3 L87.1,38.1 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <path d="M171.2,90.3 L83.6,154" style="fill:none;stroke:currentColor;stroke-width:2;stroke-opacity:1;stroke-dasharray:5 4" />
  <path d="M77.1,158.7 L81.7,149.8 L87,157 Z" style="fill:currentColor;fill-opacity:1" />
  <path d="M51.8,80.9 L160.2,80.9" style="fill:none;stroke:currentColor;stroke-width:2;stroke-opacity:1;stroke-dasharray:5 4" />
  <path d="M168.2,80.9 L159.2,85.4 L159.2,76.4 Z" style="fill:currentColor;fill-opacity:1" />
  <circle cx="110" cy="27" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="110" y="32" text-anchor="middle" font-size="15" fill="currentColor">0</text>
  <circle cx="184.2" cy="80.9" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="184.2" y="85.9" text-anchor="middle" font-size="15" fill="currentColor">1</text>
  <circle cx="155.8" cy="168.1" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="155.8" y="173.1" text-anchor="middle" font-size="15" fill="currentColor">2</text>
  <circle cx="64.2" cy="168.1" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="64.2" y="173.1" text-anchor="middle" font-size="15" fill="currentColor">3</text>
  <circle cx="35.8" cy="80.9" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="35.8" y="85.9" text-anchor="middle" font-size="15" fill="currentColor">4</text>
  <text x="110" y="218" text-anchor="middle" font-size="14" fill="currentColor">find_cycle の結果</text>
  <path d="M372.9,36.4 L414.8,66.8" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M421.2,71.5 L411.3,69.8 L416.6,62.6 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M429.2,96.1 L413.3,145.3" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M410.8,152.9 L409.3,142.9 L417.9,145.7 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M389.8,168.1 L338.2,168.1" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M330.2,168.1 L339.2,163.6 L339.2,172.6 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M309.2,152.9 L293.2,103.7" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M290.8,96.1 L297.8,103.3 L289.3,106.1 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <path d="M298.8,71.5 L340.6,41.1" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M347.1,36.4 L342.4,45.3 L337.1,38.1 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M421.2,90.3 L333.6,154" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M327.1,158.7 L331.7,149.8 L337,157 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <path d="M301.8,80.9 L410.2,80.9" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M418.2,80.9 L409.2,85.4 L409.2,76.4 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <circle cx="360" cy="27" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="360" y="32" text-anchor="middle" font-size="15" fill="currentColor">0</text>
  <circle cx="434.2" cy="80.9" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="434.2" y="85.9" text-anchor="middle" font-size="15" fill="currentColor">1</text>
  <circle cx="405.8" cy="168.1" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="405.8" y="173.1" text-anchor="middle" font-size="15" fill="currentColor">2</text>
  <circle cx="314.2" cy="168.1" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="314.2" y="173.1" text-anchor="middle" font-size="15" fill="currentColor">3</text>
  <circle cx="285.8" cy="80.9" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="285.8" y="85.9" text-anchor="middle" font-size="15" fill="currentColor">4</text>
  <text x="360" y="218" text-anchor="middle" font-size="14" fill="currentColor">極小なサイクル</text>
</svg>

## 5. 参考資料

- [Cycle (graph theory) - Wikipedia](https://en.wikipedia.org/wiki/Cycle_(graph_theory)#Cycle_detection)（DFS の後退辺によるサイクル検出）
- [グラフのサイクル検出 (閉路検出) by DFS - けんちょんの競プロ精進記録](https://drken1215.hatenablog.com/entry/2023/05/20/200517)（`seen` / `finished` による頂点の 3 状態と、`history` によるサイクルの復元. 3.3 節の図の描き方）
- [maspypy/library graph/find_cycle.hpp](https://github.com/maspypy/library/blob/main/graph/find_cycle.hpp)（`nxt` を使って弦で短絡し、極小なサイクルを求める方法）

## 6. コード

### 6.1. サイクル検出（3 章）

```cpp title="cycle_detection.cpp"
// G のサイクルを 1 つ求め, 頂点列 c_0, c_1, ..., c_{k-1} を返す（辺 c_i -> c_{i+1}, c_{k-1} -> c_0）.
// サイクルがなければ空の vector を返す.
// undirected = true のとき, G を無向グラフ（各辺を両方向に持つ）として扱う.
vector<int> find_cycle(const vector<vector<int>> &G, bool undirected = false) {
  int N = ssize(G);
  vector<bool> visit(N, false), finished(N, false);
  vector<int> history;  // 探索中の頂点

  // サイクルの始点を返す. 見つからなければ -1
  auto dfs = [&](auto &dfs, int v, int p) -> int {
    visit[v] = true;  // 行きがけ時に true になる
    history.push_back(v);
    for (int w : G[v]) {
      if (undirected && w == p) continue;  // 無向グラフでは親へ戻らない
      if (finished[w]) continue;           // w が探索済みならスキップ

      // w が探索中: サイクルを検出
      if (visit[w]) return w;

      int pos = dfs(dfs, w, v);
      if (pos != -1) return pos;
    }
    finished[v] = true;  // 帰りがけ時に true になる
    history.pop_back();  // 探索が完全に終了したので履歴から消す
    return -1;
  };

  for (int s = 0; s < N; s++) {
    if (visit[s]) continue;
    int pos = dfs(dfs, s, -1);
    if (pos == -1) continue;

    vector<int> cycle;
    while (true) {
      int v = history.back();
      history.pop_back();
      cycle.push_back(v);
      if (v == pos) break;
    }
    ranges::reverse(cycle);
    return cycle;
  }
  return {};
}
```

- `find_cycle(G, undirected)`: サイクルを 1 つ返す. なければ空. $O(N + M)$.
- 再帰の深さが最大 $N$ になるので、$N$ が大きいときはスタックサイズに注意する.

### 6.2. 極小なサイクル（4 章）

```cpp title="minimize_cycle.cpp"
// サイクル cycle（find_cycle の返り値）を極小なサイクル（弦のないサイクル）にして返す.
// 返り値の頂点はすべて cycle に含まれる. cycle が空なら空の vector を返す.
// undirected = true のとき, G を無向グラフ（各辺を両方向に持つ）として扱う.
vector<int> minimize_cycle(const vector<vector<int>> &G, const vector<int> &cycle, bool undirected = false) {
  int N = ssize(G), k = ssize(cycle);
  if (k == 0) return {};
  vector<int> nxt(N, -1);  // サイクル上で次の頂点. サイクル外なら -1
  for (int i = 0; i < k; i++) nxt[cycle[i]] = cycle[(i + 1) % k];

  for (int a = 0; a < N; a++) {
    for (int b : G[a]) {
      if (nxt[a] == -1 || nxt[b] == -1) continue;                // a か b がサイクル外
      if (nxt[a] == b || (undirected && nxt[b] == a)) continue;  // サイクルの辺

      // 弦 a -> b: a の次から b の手前までをサイクルから取り除く
      for (int v = nxt[a]; v != b;) {
        int t = nxt[v];
        nxt[v] = -1;
        v = t;
      }
      nxt[a] = b;
    }
  }

  int s = *ranges::find_if(cycle, [&](int v) { return nxt[v] != -1; });
  vector<int> res;
  for (int v = s;;) {
    res.push_back(v);
    v = nxt[v];
    if (v == s) break;
  }
  return res;
}
```

- `minimize_cycle(G, cycle, undirected)`: `cycle` を極小なサイクルにして返す. $O(N + M)$.

使用例:

```cpp
vector<int> cycle = minimize_cycle(G, find_cycle(G));
```
