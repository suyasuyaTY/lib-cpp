---
title: "最大流"
sidebar:
  order: 1
---
## 1. 概要

有向グラフ $G = (V, E)$ の各辺 $e$ に容量 $c(e) \ge 0$ があり、始点 $s$ と終点 $t$ が決まっているとき、$s$ から $t$ へ流せる量の最大値を求める問題.
最大流の値は $s$-$t$ カットの容量の最小値に等しい（最大流最小カット定理、3 章）. 最小カットに帰着できる問題も、最大流最小カット定理を使えば最大流のアルゴリズムで解ける.
各辺に流量の下限があるときも、超頂点を追加して普通の最大流に帰着できる（4 章）.

実装は AC Library の `mf_graph` を使う. 頂点数 $N$、辺数 $M$ に対して計算量は $O(N^2 M)$ で、実際にはこれよりかなり速いことが多い.

| 関数 | 操作 |
| --- | --- |
| `mf_graph<Cap> g(n)` | 頂点数 $n$、辺のないグラフを作る |
| `g.add_edge(from, to, cap)` | 容量 `cap` の辺を追加し、辺の番号を返す |
| `g.flow(s, t)` / `g.flow(s, t, limit)` | $s$ から $t$ へ流せるだけ（`limit` まで）流し、流量を返す |
| `g.min_cut(s)` | `flow` の後、残余グラフで $s$ から到達できる頂点を `true` にした配列を返す |
| `g.get_edge(i)` / `g.edges()` | 辺の現在の流量を取得する |
| `g.change_edge(i, new_cap, new_flow)` | 辺 $i$ の容量と流量を変更する |

`flow` は呼ぶたびに、それまでの流量を残したまま残余グラフで流せるだけ流す. 4 章では、それまでの流量が残ることを使って、始点と終点を変えながら `flow` を何度か呼ぶ.

## 2. 前提知識

- **フロー**: 各辺 $e$ に流量 $f(e)$ を割り当てたもので、次を満たすもの.
  - 容量制約: $0 \le f(e) \le c(e)$
  - 流量保存: $s, t$ 以外の頂点 $v$ で、$v$ に入る流量の和と $v$ から出る流量の和が等しい
- **流量**: $s$ から出る流量の和から $s$ に入る流量の和を引いた値.
- **残余グラフ**: フロー $f$ に対して、辺 $e = (u, v)$ ごとに、容量 $c(e) - f(e)$ の辺 $u \to v$ と容量 $f(e)$ の辺 $v \to u$ を置いたグラフ. 容量 $0$ の辺は省く.
- **増加道**: 残余グラフの $s$ から $t$ への道. 増加道に沿って、道の辺の容量の最小値だけ流すと、流量が増える.

図 1 は辺に「流量/容量」を書いたフローの例で、流量は $3$ である.

<svg viewBox="0 0 340 220" role="img" aria-label="4 頂点 s, a, b, t のネットワーク. 辺 s→a は流量 2 容量 3, s→b は 1/2, a→b は 0/1, a→t は 2/2, b→t は 1/3. 流量は 3" class="geo-figure" style="max-width:340px">
  <defs>
    <marker id="mf-flow-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker>
    <marker id="mf-flow-arr-acc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--sl-color-accent)" /></marker>
  </defs>
  <path d="M55.0,101.9 Q105.0,75.0 153.3,49.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#mf-flow-arr)" />
  <text x="111.6" y="91.3" text-anchor="middle" font-size="13" fill="currentColor">2/3</text>
  <path d="M55.0,118.1 Q105.0,145.0 153.3,171.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#mf-flow-arr)" />
  <text x="111.6" y="136.7" text-anchor="middle" font-size="13" fill="currentColor">1/2</text>
  <path d="M170.0,57.0 Q170.0,110.0 170.0,161.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#mf-flow-arr)" />
  <text x="186.0" y="114.0" text-anchor="middle" font-size="13" fill="currentColor">0/1</text>
  <path d="M185.0,48.1 Q235.0,75.0 283.3,101.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#mf-flow-arr)" />
  <text x="241.6" y="66.7" text-anchor="middle" font-size="13" fill="currentColor">2/2</text>
  <path d="M185.0,171.9 Q235.0,145.0 283.3,119.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#mf-flow-arr)" />
  <text x="241.6" y="161.3" text-anchor="middle" font-size="13" fill="currentColor">1/3</text>
  <circle cx="40" cy="110" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="40" y="115" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">s</text>
  <circle cx="170" cy="40" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="170" y="45" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">a</text>
  <circle cx="170" cy="180" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="170" y="185" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">b</text>
  <circle cx="300" cy="110" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="300" y="115" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">t</text>
</svg>

図 2 は図 1 のフローの残余グラフである. 例えば辺 $s \to a$ は容量 $3$ のうち $2$ が流れているので、残余グラフには容量 $1$ の辺 $s \to a$ と容量 $2$ の辺 $a \to s$ がある. 強調した道 $s \to a \to b \to t$ は増加道で、容量の最小値 $1$ だけ流すと流量が $4$ になる.

<svg viewBox="0 0 340 220" role="img" aria-label="図 1 のフローの残余グラフ. s→a 1, a→s 2, s→b 1, b→s 1, a→b 1, t→a 2, b→t 2, t→b 1. 増加道 s→a→b→t を強調" class="geo-figure" style="max-width:340px">
  <defs>
    <marker id="mf-res-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker>
    <marker id="mf-res-arr-acc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--sl-color-accent)" /></marker>
  </defs>
  <path d="M51.7,97.7 Q93.6,53.9 151.3,43.4" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#mf-res-arr-acc)" />
  <text x="94.6" y="59.6" text-anchor="middle" font-size="13" fill="currentColor">1</text>
  <path d="M158.3,52.3 Q116.4,96.1 58.7,106.6" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#mf-res-arr)" />
  <text x="115.4" y="98.4" text-anchor="middle" font-size="13" fill="currentColor">2</text>
  <path d="M51.7,122.3 Q93.6,166.1 151.3,176.6" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#mf-res-arr)" />
  <text x="94.6" y="168.4" text-anchor="middle" font-size="13" fill="currentColor">1</text>
  <path d="M158.3,167.7 Q116.4,123.9 58.7,113.4" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#mf-res-arr)" />
  <text x="115.4" y="129.6" text-anchor="middle" font-size="13" fill="currentColor">1</text>
  <path d="M170.0,57.0 Q170.0,110.0 170.0,161.0" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#mf-res-arr-acc)" />
  <text x="182.0" y="114.0" text-anchor="middle" font-size="13" fill="currentColor">1</text>
  <path d="M285.0,101.9 Q235.0,75.0 186.7,49.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#mf-res-arr)" />
  <text x="240.7" y="68.4" text-anchor="middle" font-size="13" fill="currentColor">2</text>
  <path d="M181.7,167.7 Q223.6,123.9 281.3,113.4" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#mf-res-arr-acc)" />
  <text x="224.6" y="129.6" text-anchor="middle" font-size="13" fill="currentColor">2</text>
  <path d="M288.3,122.3 Q246.4,166.1 188.7,176.6" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#mf-res-arr)" />
  <text x="245.4" y="168.4" text-anchor="middle" font-size="13" fill="currentColor">1</text>
  <circle cx="40" cy="110" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="40" y="115" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">s</text>
  <circle cx="170" cy="40" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="170" y="45" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">a</text>
  <circle cx="170" cy="180" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="170" y="185" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">b</text>
  <circle cx="300" cy="110" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="300" y="115" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">t</text>
</svg>

## 3. 最大流最小カット定理

頂点集合を $s \in S$、$t \in T$ となる 2 つの集合 $S, T$ に分けたものを **$s$-$t$ カット** $(S, T)$ という.
カット $(S, T)$ の容量を、$S$ から $T$ へ向かう辺の容量の和

$$
c(S, T) = \sum_{e = (u, v) \in E,\ u \in S,\ v \in T} c(e)
$$

で定める. $T$ から $S$ へ向かう辺の容量は数えない.

図 3 は図 1 のグラフのカット $S = \{s, a\}$、$T = \{b, t\}$ である. $S$ から $T$ へ向かう辺は $s \to b$、$a \to b$、$a \to t$ の 3 本で、カットの容量は $2 + 1 + 2 = 5$ である. 図 1 のグラフの最大流も $5$ なので、カット $(\{s, a\}, \{b, t\})$ は最小カットである.

<svg viewBox="0 0 340 220" role="img" aria-label="カット S = {s, a}, T = {b, t}. S から T へ向かう辺 s→b (容量 2), a→b (容量 1), a→t (容量 2) を強調. 容量は 5" class="geo-figure" style="max-width:340px">
  <defs>
    <marker id="mf-cut-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker>
    <marker id="mf-cut-arr-acc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--sl-color-accent)" /></marker>
  </defs>
  <path d="M 12,118 C 10,60 120,0 205,22 C 236,34 214,74 150,98 C 104,124 60,160 20,140 Z" class="geo-accent-fill" stroke="var(--sl-color-accent)" stroke-dasharray="5 4" />
  <text x="20" y="40" font-size="15" font-style="italic" fill="currentColor">S</text>
  <text x="300" y="190" font-size="15" font-style="italic" fill="currentColor">T</text>
  <path d="M55.0,101.9 Q105.0,75.0 153.3,49.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#mf-cut-arr)" />
  <text x="111.6" y="91.3" text-anchor="middle" font-size="13" fill="currentColor">3</text>
  <path d="M55.0,118.1 Q105.0,145.0 153.3,171.0" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#mf-cut-arr-acc)" />
  <text x="111.6" y="136.7" text-anchor="middle" font-size="13" fill="currentColor">2</text>
  <path d="M170.0,57.0 Q170.0,110.0 170.0,161.0" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#mf-cut-arr-acc)" />
  <text x="184.0" y="114.0" text-anchor="middle" font-size="13" fill="currentColor">1</text>
  <path d="M185.0,48.1 Q235.0,75.0 283.3,101.0" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#mf-cut-arr-acc)" />
  <text x="241.6" y="66.7" text-anchor="middle" font-size="13" fill="currentColor">2</text>
  <path d="M185.0,171.9 Q235.0,145.0 283.3,119.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#mf-cut-arr)" />
  <text x="241.6" y="161.3" text-anchor="middle" font-size="13" fill="currentColor">3</text>
  <circle cx="40" cy="110" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="40" y="115" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">s</text>
  <circle cx="170" cy="40" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="170" y="45" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">a</text>
  <circle cx="170" cy="180" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="170" y="185" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">b</text>
  <circle cx="300" cy="110" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="300" y="115" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">t</text>
</svg>

:::note[定理（最大流最小カット定理）]
$s$ から $t$ への流量の最大値は、$s$-$t$ カットの容量の最小値に等しい.
:::

<details><summary>証明</summary>

**流量 $\le$ カットの容量.** 任意のフロー $f$ と任意のカット $(S, T)$ を考える. $S$ に含まれる頂点 $v$ ごとに「$v$ から出る流量の和 $-$ $v$ に入る流量の和」を足し合わせる. 流量保存から $v \ne s$ の項は $0$ なので、和は $f$ の流量に等しい.
一方、両端が $S$ に含まれる辺の流量は、出る側と入る側で 1 回ずつ数えられて打ち消し合う. よって $f$ の流量は

$$
\sum_{e:\ S \to T} f(e) - \sum_{e:\ T \to S} f(e)
$$

に等しい. 第 1 項は $c(S, T)$ 以下で、第 2 項は $0$ 以上なので、$f$ の流量は $c(S, T)$ 以下である.

**等号が成り立つフローとカットがある.** $f$ を最大流とし、$f$ の残余グラフで $s$ から到達できる頂点の集合を $S$、$T = V \setminus S$ とする.
$t \in S$ だとすると増加道があり、流量を増やせるので $f$ が最大であることに反する. よって $t \in T$ で、$(S, T)$ は $s$-$t$ カットである.
$S$ から $T$ へ向かう辺 $e$ は、残余グラフの辺 $u \to v$（容量 $c(e) - f(e)$）が $S$ の外へ出るので容量 $0$、つまり $f(e) = c(e)$ である.
$T$ から $S$ へ向かう辺 $e = (u, v)$ は、残余グラフの辺 $v \to u$（容量 $f(e)$）が $S$ の外へ出るので $f(e) = 0$ である.
よって $f$ の流量 $\sum_{e:\ S \to T} f(e) - \sum_{e:\ T \to S} f(e)$ は $c(S, T) - 0 = c(S, T)$ に等しい.

</details>

証明で示したとおり、最大流を流した後の残余グラフで $s$ から到達できる頂点の集合 $S$ が最小カットの $s$ 側になる. AC Library では `min_cut(s)` で $S$ を得られる.

## 4. 最小流量制限付き最大流

各辺 $e = (u, v)$ に流量の下限 $a_e$ と上限 $b_e$（$0 \le a_e \le b_e$）があるグラフで、次の 2 つを求める.

- 下限と上限を守って $s$ から $t$ へ流せるか（実行可能性の判定）
- 流せるとき、$s$ から $t$ への流量の最大値

4 章では流量が $0$ 以上のフローだけを考える.

### 4.1. 下限制約の除去

辺 $e$ の流量を $f(e) = a_e + g(e)$ と書くと、上下限の条件は $0 \le g(e) \le b_e - a_e$ になる.
$g$ を普通のフローとして扱うために、新しい頂点 $S, T$ を追加して辺を張り直したグラフ $H$ を作る. 元のグラフの辺 $e = (u, v)$ ごとに、図 4 のように次の 3 本を張る.

| 辺 | 容量 |
| --- | --- |
| $u \to v$ | $b_e - a_e$ |
| $S \to v$ | $a_e$ |
| $u \to T$ | $a_e$ |

<svg viewBox="0 0 540 270" role="img" aria-label="下限 a 上限 b の辺 u→v を, 容量 b−a の辺 u→v, 容量 a の辺 S→v, 容量 a の辺 u→T の 3 本に置き換える" class="geo-figure" style="max-width:540px">
  <defs>
    <marker id="lb-edge-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker>
    <marker id="lb-edge-arr-acc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--sl-color-accent)" /></marker>
  </defs>
  <path d="M57.0,130.0 Q105.0,130.0 151.0,130.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#lb-edge-arr)" />
  <text x="105.0" y="148.0" text-anchor="middle" font-size="13" fill="currentColor">[a, b]</text>
  <path d="M297.0,130.0 Q375.0,130.0 451.0,130.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#lb-edge-arr)" />
  <text x="375.0" y="148.0" text-anchor="middle" font-size="13" fill="currentColor">b − a</text>
  <path d="M343.8,39.9 Q400.0,80.0 454.5,119.0" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#lb-edge-arr-acc)" />
  <text x="391.9" y="95.4" text-anchor="middle" font-size="13" fill="currentColor">a</text>
  <path d="M293.8,139.9 Q350.0,180.0 404.5,219.0" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#lb-edge-arr-acc)" />
  <text x="358.1" y="172.6" text-anchor="middle" font-size="13" fill="currentColor">a</text>
  <circle cx="40" cy="130" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="40" y="135" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">u</text>
  <circle cx="170" cy="130" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="170" y="135" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">v</text>
  <circle cx="330" cy="30" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="330" y="35" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">S</text>
  <circle cx="280" cy="130" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="280" y="135" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">u</text>
  <circle cx="470" cy="130" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="470" y="135" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">v</text>
  <circle cx="420" cy="230" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="420" y="235" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">T</text>
  <path d="M205,130 L240,130" stroke="currentColor" stroke-width="1.4" marker-end="url(#lb-edge-arr)" />
</svg>

$S \to v$ は $v$ に入る下限の分 $a_e$ を $S$ から補うことを、$u \to T$ は $u$ から出る下限の分 $a_e$ を $T$ へ捨てることを表す.
同じ頂点への $S \to v$ や $u \to T$ はまとめて 1 本にしてよい. $S$ から出る辺を **$S$ の辺**、$T$ に入る辺を **$T$ の辺** と呼ぶ. $A = \sum_e a_e$ とすると、$S$ の辺の容量の和と $T$ の辺の容量の和はどちらも $A$ である.

$H$ では $S, s$ から流し出し、$T, t$ に流し込む. $S, T, s, t$ 以外の頂点では流量保存を課す.
$S$ の辺と $T$ の辺がすべて飽和している（流量が容量に等しい）$H$ のフロー $g$ から、$f(e) = a_e + g(e)$ で元のグラフの下限と上限を守るフローが得られる. 逆に、元のグラフの下限と上限を守るフロー $f$ から、$g(e) = f(e) - a_e$ とし $S$ の辺と $T$ の辺を飽和させて、$H$ のフローが得られる. どちらでも $s$-$t$ 流量は変わらない.

<details><summary>証明</summary>

$s, t, S, T$ 以外の頂点 $v$ を考える. $v$ に入る下限の和を $A_{\mathrm{in}}(v)$、$v$ から出る下限の和を $A_{\mathrm{out}}(v)$ とする.
$S$ の辺と $T$ の辺が飽和しているとき、$S \to v$ の流量は $A_{\mathrm{in}}(v)$、$v \to T$ の流量は $A_{\mathrm{out}}(v)$ なので、$H$ での $v$ の流量保存は

$$
\sum_{e \text{ が } v \text{ に入る}} g(e) + A_{\mathrm{in}}(v) = \sum_{e \text{ が } v \text{ から出る}} g(e) + A_{\mathrm{out}}(v)
$$

となる. 左辺は $v$ に入る $f$ の和、右辺は $v$ から出る $f$ の和なので、$H$ での $v$ の流量保存と元のグラフでの $v$ の流量保存は同値である.
上下限 $a_e \le f(e) \le b_e$ と $0 \le g(e) \le b_e - a_e$ も同値である.
$s$ についても同じ式で、$H$ で $s$ から出る流量（$s \to T$ を含む）から入る流量（$S \to s$ を含む）を引いた値は、元のグラフでの $f$ の流量に等しい.

</details>

### 4.2. 流す順番と実行可能性の判定

$H$ で何も考えずに $s$ から $t$ へ流すと、下限を補う $S$ の辺や $T$ の辺を使わないまま流量を増やしてしまう. そこで、$S$ の辺と $T$ の辺を先に使うように、`flow` を次の順に呼ぶ.

1. $S \to T$: 下限どうしで帳尻を合わせる.
2. $s \to T$: $T$ へ捨てる下限の分を始点 $s$ から供給する.
3. $S \to t$: $S$ から補った下限の分を終点 $t$ に吸収させる.
4. $s \to t$: 残余グラフで $s$ から $t$ へ流せるだけ流す.

手順 1, 2, 3 の流量をそれぞれ $F_1, F_2, F_3$ とする. $S$ の辺の流量の和は $F_1 + F_3$、$T$ の辺の流量の和は $F_1 + F_2$ である.

:::note[判定方法]
$F_1 + F_3 = A$ かつ $F_1 + F_2 = A$ のとき、またそのときに限り、下限と上限を守るフローが存在する.
:::

$F_1 + F_3 = A$ かつ $F_1 + F_2 = A$ なら、手順 1〜3 のフローは $S$ の辺と $T$ の辺をすべて飽和させているので、4.1 節の対応で元のグラフのフローになる. 下限と上限を守るフローが存在すれば判定の条件が成り立つことは、次のように示せる.

<details><summary>証明</summary>

**準備.** 元のグラフに下限と上限を守る流量 $F \ge 0$ のフロー $f^\ast$ があるとし、4.1 節の対応で得られる $H$ のフローを $g^\ast$ とする.
$S \in X$、$T \notin X$ を満たす頂点集合 $X$ で、「$t \in X$ かつ $s \notin X$」ではないものを考える. $H$ で $X$ から出る辺の容量の和を $c_H(X)$ と書く.
3 章の証明と同じく、$X$ の各頂点について「出る流量 $-$ 入る流量」を足し合わせると、$g^\ast$ で $X$ から出る辺の流量の和から $X$ に入る辺の流量の和を引いた値になる. 流量保存が成り立たない頂点は $S$（出る量 $A$）、$T$（入る量 $A$）、$s$（出る量 $F$）、$t$（入る量 $F$）で、$T \notin X$ なので、足し合わせた値は

$$
A + [s \in X]\, F - [t \in X]\, F \ge A
$$

である（$[P]$ は $P$ が真なら $1$、偽なら $0$）. 不等号は「$t \in X$ かつ $s \notin X$」でないことから従う. 足し合わせた値は $c_H(X)$ 以下なので、$c_H(X) \ge A$ である.
よって、条件を満たす $X$ で $c_H(X) < A$ となるものが見つかれば、下限と上限を守るフローは存在しない.

**閉じた集合.** 残余グラフで、頂点集合 $R$ から $R$ の外へ出る辺がすべて容量 $0$ のとき、$R$ は閉じているという. $R$ が閉じているとき、$R$ の外から始まり $R$ の外で終わる増加道は $R$ に入らない（入ると出られない）. $R$ の中から始まる増加道は $R$ から出ない. どちらの増加道に沿って流しても、変わる辺は両端とも $R$ の外か両端とも $R$ の中なので、$R$ は閉じたままである.
残余グラフで $X$ が閉じているとき、$X$ から出る $H$ の辺はすべて飽和し、$X$ に入る $H$ の辺の流量は $0$ なので、$X$ の各頂点の「出る流量 $-$ 入る流量」の和は $c_H(X)$ に等しい.

**手順 1, 2 の後.** 手順 1 の後に残余グラフで $S$ から到達できる頂点の集合を $R_1$ とすると、$R_1$ は閉じていて $T \notin R_1$ である.
$s \in R_1$ なら、手順 2 の増加道は $R_1$ から出られず $T$ に届かないので、$F_2 = 0$ である. $s \notin R_1$ なら、手順 2 の増加道は $R_1$ に入らない. どちらでも、手順 2 の後も $S$ から到達できる頂点の集合は $R_1$ のままである.

$F_1 + F_2 < A$ のとき: 手順 2 の後に $S$ または $s$ から到達できる頂点の集合を $Y$ とする. $Y$ は閉じていて、$S, s \in Y$、$T \notin Y$ である（$s$ からは手順 2 で、$S$ からは $R_1$ が変わらないことから $T$ に届かない）.
手順 1, 2 では $t$ から流し出すことも $t$ に流し込むこともないので、$Y$ の各頂点の「出る流量 $-$ 入る流量」の和は、$S$ と $s$ から出た量の和 $F_1 + F_2$ に等しい. よって $c_H(Y) = F_1 + F_2 < A$ で、$Y$ は準備の条件を満たす.

**手順 3 の後.** 手順 3 の増加道は $S$ から始まるので $R_1$ から出ない. よって $T$ の辺の流量は手順 3 で変わらず、$T$ の辺の流量の和は $F_1 + F_2$ のままである.

$F_1 + F_2 = A$ かつ $F_1 + F_3 < A$ のとき: 手順 3 の後に $S$ から到達できる頂点の集合を $X$ とする. $X$ は閉じていて、$X \subseteq R_1$ なので $T \notin X$、手順 3 で流しきったので $t \notin X$ である.
$s \in X$ なら $s \in R_1$ なので $F_2 = 0$ で、手順 3 の増加道が $s$ を通っても $s$ の「出る流量 $-$ 入る流量」は変わらず $0$ である. よって $X$ の各頂点の「出る流量 $-$ 入る流量」の和は $S$ から出た量 $F_1 + F_3$ に等しく、$c_H(X) = F_1 + F_3 < A$ である. $t \notin X$ なので $X$ は準備の条件を満たす.

</details>

### 4.3. 最大流を求める

4.2 節の判定で実行可能だったとき、手順 1〜3 のフローの $s$-$t$ 流量は $F_2$ である（$s$ から出るのは手順 2 だけで、手順 3 の増加道が $s$ を通っても $s$ の収支は変わらない）.
手順 4 の流量を $F_4$ とすると、答えは $F_2 + F_4$ である.

$S$ の辺はすべて飽和しているので、残余グラフで $S$ から出る辺はなく、手順 4 の増加道は $S$ を通らない. $T$ の辺もすべて飽和しているので、$T$ を通る増加道もない. よって手順 4 は $S$ の辺と $T$ の辺の流量を変えずに $s$-$t$ 流量だけを増やし、4.1 節の対応で元のグラフの最大流を求めることになる.

:::note[$t \to s$ の辺を使う方法]
$H$ に $t \to s$ の容量 $\infty$ の辺を追加して $S$ から $T$ への最大流を求め、最大流が $A$ に等しいかで判定する方法もある. $t$ に流れ着いた分が $t \to s$ を通って $s$ へ戻るので、手順 2, 3 をまとめて行うことになる.
最大流を求めるときは、$t \to s$ の辺の流量 $F_0$ を記録してから `change_edge` で容量 $0$、流量 $0$ に変え、$s$ から $t$ へ流した量を $F_0$ に足す. $t \to s$ の辺を残したままだと、逆辺 $s \to t$ を通って $F_0$ を打ち消すだけの増加道が見つかってしまう.
:::

## 5. 参考資料

- [うさぎでもわかる離散数学（グラフ理論）　第15羽　最大フロー・最小カットの求め方](http://momoyama-usagi.com/entry/math-risan15)（最大流最小カット定理）
- [最小流量制限付き最大流 - あなたは嘘つきですかと聞かれたら「YES」と答えるブログ](https://snuke.hatenablog.com/entry/2016/07/10/043918)（下限制約の除去と、$S \to T$、$s \to T$、$S \to t$、$s \to t$ の順に流す方法）
- [AC Library ドキュメント: MaxFlow](https://atcoder.github.io/ac-library/production/document_ja/maxflow.html)（`mf_graph` の API と計算量）

## 6. コード

```cpp title="lower_bound_flow.cpp"
template <class Cap>
struct LowerBoundFlow {
  int n;
  mf_graph<Cap> g;
  vector<Cap> demand;  // demand[v] = (v に入る下限の和) - (v から出る下限の和)

  explicit LowerBoundFlow(int n) : n(n), g(n + 2), demand(n) {}

  // 下限 lo, 上限 hi の辺 from -> to を追加する
  void add_edge(int from, int to, Cap lo, Cap hi) {
    assert(0 <= lo && lo <= hi);
    g.add_edge(from, to, hi - lo);
    demand[to] += lo;
    demand[from] -= lo;
  }

  // 実行可能でなければ nullopt, 実行可能なら s-t 流量の最大値を返す
  optional<Cap> max_flow(int s, int t) {
    int S = n, T = n + 1;
    Cap need = 0;
    for (int v = 0; v < n; v++) {
      if (demand[v] > 0) g.add_edge(S, v, demand[v]), need += demand[v];
      if (demand[v] < 0) g.add_edge(v, T, -demand[v]);
    }
    Cap f1 = g.flow(S, T);
    Cap f2 = g.flow(s, T);
    Cap f3 = g.flow(S, t);
    if (f1 + f3 != need || f1 + f2 != need) return nullopt;
    return f2 + g.flow(s, t);
  }
};
```

- `LowerBoundFlow<Cap> lf(n)`: 頂点数 $n$ のグラフを作る.
- `lf.add_edge(from, to, lo, hi)`: 下限 `lo`、上限 `hi` の辺を追加する.
- `lf.max_flow(s, t)`: 4.2 節の手順 1〜3 で判定し、実行可能なら手順 4 で求めた $s$-$t$ 流量の最大値を返す. 1 回だけ呼べる.
