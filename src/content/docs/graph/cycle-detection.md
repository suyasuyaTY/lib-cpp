---
title: "サイクル検出"
sidebar:
  order: 1
---

## 1. 概要

グラフ $G = (V, E)$ にサイクルがあるかを判定し、あれば 1 つ求めるアルゴリズム.
深さ優先探索（DFS）で、探索中の頂点に戻る辺を見つける.
頂点数を $N$、辺数を $M$ として $O(N + M)$ で動く.

有向グラフ・無向グラフの両方に使える.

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

5 章の `find_cycle` が有向グラフを探索する様子を示す. 各頂点の隣接頂点は番号の小さい順に調べる.
頂点の色は、白が未訪問、オレンジが探索中、灰色が探索済み、青がサイクルを表す. 太枠の頂点は現在の頂点 $u$ である.
辺の色は、オレンジが DFS 木のうち `history` 上の辺、点線がスキップした辺、青がサイクルの辺を表す.

<svg viewBox="0 0 480 294" role="img" aria-label="dfs(0), dfs(1), dfs(2), dfs(3) と呼んだ状態. 頂点 0, 1, 2, 3 が探索中" class="geo-figure" style="max-width:480px">
  <path d="M56,130 L96,130" style="fill:none;stroke:var(--sl-color-orange);stroke-width:2.6;stroke-opacity:1" />
  <path d="M104,130 L95,134.5 L95,125.5 Z" style="fill:var(--sl-color-orange);fill-opacity:1" />
  <path d="M132,119.5 L181.9,75.8" style="fill:none;stroke:var(--sl-color-orange);stroke-width:2.6;stroke-opacity:1" />
  <path d="M188,70.5 L184.1,79.8 L178.2,73.1 Z" style="fill:var(--sl-color-orange);fill-opacity:1" />
  <path d="M132,140.5 L181.9,184.2" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M188,189.5 L178.2,186.9 L184.1,180.2 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M215.5,56.1 L296.7,35.8" style="fill:none;stroke:var(--sl-color-orange);stroke-width:2.6;stroke-opacity:1" />
  <path d="M304.5,33.9 L296.8,40.4 L294.7,31.7 Z" style="fill:var(--sl-color-orange);fill-opacity:1" />
  <path d="M214.8,66.2 L297.8,100.8" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M305.2,103.8 L295.2,104.5 L298.7,96.2 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M320,94 L320,54" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M320,46 L324.5,55 L315.5,55 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M212.8,190.4 L300.8,124.4" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M307.2,119.6 L302.7,128.6 L297.3,121.4 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M215.5,203.9 L296.7,224.2" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M304.5,226.1 L294.7,228.3 L296.8,219.6 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M336,230 L416,230" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M424,230 L415,234.5 L415,225.5 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M320,214 L320,189" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M320,181 L324.5,190 L315.5,190 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M304.6,169.5 L223,193.3" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M215.4,195.5 L222.7,188.7 L225.3,197.3 Z" style="fill:currentColor;fill-opacity:0.45" />
  <circle cx="40" cy="130" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:1.4" />
  <text x="40" y="135" text-anchor="middle" font-size="15" fill="currentColor">0</text>
  <circle cx="120" cy="130" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:1.4" />
  <text x="120" y="135" text-anchor="middle" font-size="15" fill="currentColor">1</text>
  <circle cx="200" cy="60" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:1.4" />
  <text x="200" y="65" text-anchor="middle" font-size="15" fill="currentColor">2</text>
  <circle cx="320" cy="30" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:3.5" />
  <text x="320" y="35" text-anchor="middle" font-size="15" fill="currentColor">3</text>
  <circle cx="320" cy="110" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="320" y="115" text-anchor="middle" font-size="15" fill="currentColor">4</text>
  <circle cx="200" cy="200" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="200" y="205" text-anchor="middle" font-size="15" fill="currentColor">5</text>
  <circle cx="320" cy="230" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="320" y="235" text-anchor="middle" font-size="15" fill="currentColor">6</text>
  <circle cx="440" cy="230" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="440" y="235" text-anchor="middle" font-size="15" fill="currentColor">7</text>
  <circle cx="320" cy="165" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="320" y="170" text-anchor="middle" font-size="15" fill="currentColor">8</text>
  <text x="240" y="282" text-anchor="middle" font-size="14" fill="currentColor">history = [0, 1, 2, 3]</text>
</svg>

**Step 1.** 頂点 $0$ から DFS を始め、$0 	o 1 	o 2 	o 3$ と進む. 頂点 $0, 1, 2, 3$ が探索中で、`history` に積まれている.

<svg viewBox="0 0 480 294" role="img" aria-label="頂点 3 が探索済みになり, 頂点 4 から辺 4→3 を調べている状態" class="geo-figure" style="max-width:480px">
  <path d="M56,130 L96,130" style="fill:none;stroke:var(--sl-color-orange);stroke-width:2.6;stroke-opacity:1" />
  <path d="M104,130 L95,134.5 L95,125.5 Z" style="fill:var(--sl-color-orange);fill-opacity:1" />
  <path d="M132,119.5 L181.9,75.8" style="fill:none;stroke:var(--sl-color-orange);stroke-width:2.6;stroke-opacity:1" />
  <path d="M188,70.5 L184.1,79.8 L178.2,73.1 Z" style="fill:var(--sl-color-orange);fill-opacity:1" />
  <path d="M132,140.5 L181.9,184.2" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M188,189.5 L178.2,186.9 L184.1,180.2 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M215.5,56.1 L296.7,35.8" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-opacity:1" />
  <path d="M304.5,33.9 L296.8,40.4 L294.7,31.7 Z" style="fill:currentColor;fill-opacity:1" />
  <path d="M214.8,66.2 L297.8,100.8" style="fill:none;stroke:var(--sl-color-orange);stroke-width:2.6;stroke-opacity:1" />
  <path d="M305.2,103.8 L295.2,104.5 L298.7,96.2 Z" style="fill:var(--sl-color-orange);fill-opacity:1" />
  <path d="M320,94 L320,54" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-opacity:1;stroke-dasharray:5 4" />
  <path d="M320,46 L324.5,55 L315.5,55 Z" style="fill:currentColor;fill-opacity:1" />
  <path d="M212.8,190.4 L300.8,124.4" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M307.2,119.6 L302.7,128.6 L297.3,121.4 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M215.5,203.9 L296.7,224.2" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M304.5,226.1 L294.7,228.3 L296.8,219.6 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M336,230 L416,230" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M424,230 L415,234.5 L415,225.5 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M320,214 L320,189" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M320,181 L324.5,190 L315.5,190 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M304.6,169.5 L223,193.3" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M215.4,195.5 L222.7,188.7 L225.3,197.3 Z" style="fill:currentColor;fill-opacity:0.45" />
  <circle cx="40" cy="130" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:1.4" />
  <text x="40" y="135" text-anchor="middle" font-size="15" fill="currentColor">0</text>
  <circle cx="120" cy="130" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:1.4" />
  <text x="120" y="135" text-anchor="middle" font-size="15" fill="currentColor">1</text>
  <circle cx="200" cy="60" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:1.4" />
  <text x="200" y="65" text-anchor="middle" font-size="15" fill="currentColor">2</text>
  <circle cx="320" cy="30" r="16" style="fill:currentColor;fill-opacity:0.18;stroke:currentColor;stroke-width:1.4" />
  <text x="320" y="35" text-anchor="middle" font-size="15" fill="currentColor">3</text>
  <circle cx="320" cy="110" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:3.5" />
  <text x="320" y="115" text-anchor="middle" font-size="15" fill="currentColor">4</text>
  <circle cx="200" cy="200" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="200" y="205" text-anchor="middle" font-size="15" fill="currentColor">5</text>
  <circle cx="320" cy="230" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="320" y="235" text-anchor="middle" font-size="15" fill="currentColor">6</text>
  <circle cx="440" cy="230" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="440" y="235" text-anchor="middle" font-size="15" fill="currentColor">7</text>
  <circle cx="320" cy="165" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="320" y="170" text-anchor="middle" font-size="15" fill="currentColor">8</text>
  <text x="240" y="282" text-anchor="middle" font-size="14" fill="currentColor">history = [0, 1, 2, 4]</text>
</svg>

**Step 2.** 頂点 $3$ は出る辺がないので探索済みになる. 頂点 $2$ から頂点 $4$ に進み、辺 $4 	o 3$ を調べる. 頂点 $3$ は探索済みなのでスキップする. 頂点 $3$ から到達できる頂点はすべて調べ終えていて、その中に頂点 $4$ はないので、辺 $4 	o 3$ はサイクルを作らない.

<svg viewBox="0 0 480 294" role="img" aria-label="頂点 2, 3, 4 が探索済みになり, 頂点 5 から辺 5→4 を調べている状態" class="geo-figure" style="max-width:480px">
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
  <path d="M212.8,190.4 L300.8,124.4" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-opacity:1;stroke-dasharray:5 4" />
  <path d="M307.2,119.6 L302.7,128.6 L297.3,121.4 Z" style="fill:currentColor;fill-opacity:1" />
  <path d="M215.5,203.9 L296.7,224.2" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M304.5,226.1 L294.7,228.3 L296.8,219.6 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M336,230 L416,230" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M424,230 L415,234.5 L415,225.5 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M320,214 L320,189" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M320,181 L324.5,190 L315.5,190 Z" style="fill:currentColor;fill-opacity:0.45" />
  <path d="M304.6,169.5 L223,193.3" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M215.4,195.5 L222.7,188.7 L225.3,197.3 Z" style="fill:currentColor;fill-opacity:0.45" />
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
  <circle cx="200" cy="200" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:3.5" />
  <text x="200" y="205" text-anchor="middle" font-size="15" fill="currentColor">5</text>
  <circle cx="320" cy="230" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="320" y="235" text-anchor="middle" font-size="15" fill="currentColor">6</text>
  <circle cx="440" cy="230" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="440" y="235" text-anchor="middle" font-size="15" fill="currentColor">7</text>
  <circle cx="320" cy="165" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="320" y="170" text-anchor="middle" font-size="15" fill="currentColor">8</text>
  <text x="240" y="282" text-anchor="middle" font-size="14" fill="currentColor">history = [0, 1, 5]</text>
</svg>

**Step 3.** 頂点 $4$, $2$ も探索済みになり、`history` から取り除かれる. 頂点 $1$ から頂点 $5$ に進み、辺 $5 	o 4$ を調べる. 頂点 $4$ は探索済みなのでスキップする.

<svg viewBox="0 0 480 294" role="img" aria-label="頂点 8 から探索中の頂点 5 への辺 8→5 が見つかった状態" class="geo-figure" style="max-width:480px">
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
  <path d="M215.5,203.9 L296.7,224.2" style="fill:none;stroke:var(--sl-color-orange);stroke-width:2.6;stroke-opacity:1" />
  <path d="M304.5,226.1 L294.7,228.3 L296.8,219.6 Z" style="fill:var(--sl-color-orange);fill-opacity:1" />
  <path d="M336,230 L416,230" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-opacity:1" />
  <path d="M424,230 L415,234.5 L415,225.5 Z" style="fill:currentColor;fill-opacity:1" />
  <path d="M320,214 L320,189" style="fill:none;stroke:var(--sl-color-orange);stroke-width:2.6;stroke-opacity:1" />
  <path d="M320,181 L324.5,190 L315.5,190 Z" style="fill:var(--sl-color-orange);fill-opacity:1" />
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
  <circle cx="200" cy="200" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:1.4" />
  <text x="200" y="205" text-anchor="middle" font-size="15" fill="currentColor">5</text>
  <circle cx="320" cy="230" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:1.4" />
  <text x="320" y="235" text-anchor="middle" font-size="15" fill="currentColor">6</text>
  <circle cx="440" cy="230" r="16" style="fill:currentColor;fill-opacity:0.18;stroke:currentColor;stroke-width:1.4" />
  <text x="440" y="235" text-anchor="middle" font-size="15" fill="currentColor">7</text>
  <circle cx="320" cy="165" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:3.5" />
  <text x="320" y="170" text-anchor="middle" font-size="15" fill="currentColor">8</text>
  <text x="240" y="282" text-anchor="middle" font-size="14" fill="currentColor">history = [0, 1, 5, 6, 8]</text>
</svg>

**Step 4.** 頂点 $5 	o 6 	o 7$ と進み、頂点 $7$ は探索済みになる. 頂点 $6$ から頂点 $8$ に進み、辺 $8 	o 5$ を調べる. 頂点 $5$ は探索中なので、サイクルを検出する.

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

**Step 5.** `history` $= [0, 1, 5, 6, 8]$ を末尾から頂点 $5$ まで取り出すと、サイクル $5 	o 6 	o 8 	o 5$ が得られる. 頂点 $0, 1$ は DFS の根から頂点 $5$ へのパス上にあるだけで、サイクルには含まれない.

### 3.4. 無向グラフ

無向グラフの辺 $\{u, v\}$ は $u \to v$ と $v \to u$ の 2 本の有向辺として持つ.
そのままでは、DFS 木の辺 $p \to u$ を逆にたどる $u \to p$ を「探索中の頂点への辺」と誤判定する.
そこで、DFS 木の親 $p$ へ戻る辺は無視する.

<svg viewBox="0 0 380 234" role="img" aria-label="頂点 1 から親 0 へ戻る辺を無視する状態" class="geo-figure" style="max-width:380px">
  <path d="M56,100 L114,100" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-opacity:1;stroke-dasharray:5 4" />
  <path d="M130,84 L130,46" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M146,100 L214,100" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M243.7,91.8 L316.3,48.2" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M330,56 L330,144" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <path d="M316.3,151.8 L243.7,108.2" style="fill:none;stroke:currentColor;stroke-width:1.4;stroke-opacity:0.45" />
  <circle cx="40" cy="100" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:1.4" />
  <text x="40" y="105" text-anchor="middle" font-size="15" fill="currentColor">0</text>
  <circle cx="130" cy="100" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:3.5" />
  <text x="130" y="105" text-anchor="middle" font-size="15" fill="currentColor">1</text>
  <circle cx="130" cy="30" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="130" y="35" text-anchor="middle" font-size="15" fill="currentColor">2</text>
  <circle cx="230" cy="100" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="230" y="105" text-anchor="middle" font-size="15" fill="currentColor">3</text>
  <circle cx="330" cy="40" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="330" y="45" text-anchor="middle" font-size="15" fill="currentColor">4</text>
  <circle cx="330" cy="160" r="16" style="fill:none;stroke:currentColor;stroke-width:1.4" />
  <text x="330" y="165" text-anchor="middle" font-size="15" fill="currentColor">5</text>
  <text x="190" y="222" text-anchor="middle" font-size="14" fill="currentColor">history = [0, 1]</text>
</svg>

**Step 1.** 頂点 $1$ から辺 $1 	o 0$ を調べる. 頂点 $0$ は探索中だが、親 $0$ へ戻る辺なので無視する.

<svg viewBox="0 0 380 234" role="img" aria-label="頂点 5 から探索中の頂点 3 への辺が見つかり, サイクル 3→4→5→3 を復元した状態" class="geo-figure" style="max-width:380px">
  <path d="M56,100 L114,100" style="fill:none;stroke:var(--sl-color-orange);stroke-width:2.6;stroke-opacity:1" />
  <path d="M130,84 L130,46" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-opacity:1" />
  <path d="M146,100 L214,100" style="fill:none;stroke:var(--sl-color-orange);stroke-width:2.6;stroke-opacity:1" />
  <path d="M243.7,91.8 L316.3,48.2" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M330,56 L330,144" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M316.3,151.8 L243.7,108.2" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <circle cx="40" cy="100" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:1.4" />
  <text x="40" y="105" text-anchor="middle" font-size="15" fill="currentColor">0</text>
  <circle cx="130" cy="100" r="16" style="fill:var(--sl-color-orange);fill-opacity:0.3;stroke:var(--sl-color-orange);stroke-width:1.4" />
  <text x="130" y="105" text-anchor="middle" font-size="15" fill="currentColor">1</text>
  <circle cx="130" cy="30" r="16" style="fill:currentColor;fill-opacity:0.18;stroke:currentColor;stroke-width:1.4" />
  <text x="130" y="35" text-anchor="middle" font-size="15" fill="currentColor">2</text>
  <circle cx="230" cy="100" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="230" y="105" text-anchor="middle" font-size="15" fill="currentColor">3</text>
  <circle cx="330" cy="40" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="330" y="45" text-anchor="middle" font-size="15" fill="currentColor">4</text>
  <circle cx="330" cy="160" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="330" y="165" text-anchor="middle" font-size="15" fill="currentColor">5</text>
  <text x="190" y="222" text-anchor="middle" font-size="14" fill="currentColor">history = [0, 1, 3, 4, 5]</text>
</svg>

**Step 2.** 頂点 $5$ から辺 $5 	o 3$ を調べる. 頂点 $3$ は探索中で親ではないので、サイクル $3 	o 4 	o 5 	o 3$ を検出する.

:::caution
親を**頂点**で判定しているので、$u$ と $p$ を結ぶ多重辺（長さ 2 のサイクル）は検出できない.
多重辺があるときは、辺に ID を付けて「親から来た辺」だけを無視する（[Lowlink](../../graph/lowlink/) のコードと同じ方法）.
:::

### 3.5. 計算量

各頂点に入るのは 1 回で、各辺を調べるのも高々 1 回なので $O(N + M)$.

## 4. 参考資料

- [Cycle (graph theory) - Wikipedia](https://en.wikipedia.org/wiki/Cycle_(graph_theory)#Cycle_detection)（DFS の後退辺によるサイクル検出）
- [グラフのサイクル検出 (閉路検出) by DFS - けんちょんの競プロ精進記録](https://drken1215.hatenablog.com/entry/2023/05/20/200517)（`seen` / `finished` による頂点の 3 状態と、`history` によるサイクルの復元. 3.3 節の図の描き方）

## 5. コード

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
