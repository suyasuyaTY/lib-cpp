---
title: "最大流"
sidebar:
  order: 1
---
## 1. 概要

有向グラフ $G = (V, E)$ の各辺 $e$ に容量 $c(e) \ge 0$ があり、始点 $s$ と終点 $t$ が決まっているとき、$s$ から $t$ へ流せる量の最大値を求める問題.
最大流の値は $s$-$t$ カットの容量の最小値に等しい. 最小カットに帰着できる問題も、最大流最小カット定理を使えば最大流のアルゴリズムで解ける.
各辺に流量の下限があるときも、超頂点を追加して普通の最大流に帰着でき、流量の最大値と最小値を求められる.

実装は AC Library の `mf_graph` を使う. 頂点数 $N$、辺数 $M$ に対して計算量は $O(N^2 M)$ で、実際にはこれよりかなり速いことが多い.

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

## 4. 最小流量制限付き最大流・最小流

各辺 $e = (u, v)$ に流量の下限 $a_e$ と上限 $b_e$（$0 \le a_e \le b_e$）があるグラフで、次の 3 つを求める.

- 下限と上限を守って $s$ から $t$ へ流せるか（実行可能性の判定）
- 流せるとき、$s$ から $t$ への流量の最大値
- 流せるとき、$s$ から $t$ への流量の最小値

下限と上限を守り、$s, t$ 以外の頂点で流量保存を満たすフローを**実行可能なフロー**と呼ぶ. 4 章では流量が $0$ 以上のフローだけを考える.

考え方は次の 3 段階に分かれる.

1. 下限の分を先に流したことにして、辺の容量から下限を消す（4.1 節）.
2. 先に流した分で崩れた流量保存を、超頂点 $S, T$ を使って補う. 補いきれるかで実行可能性を判定し、実行可能なフローを 1 つ作る（4.2〜4.4 節）.
3. 作ったフローから、残余グラフで流量を増やす（最大流）か減らす（最小流）（4.5, 4.6 節）.

### 4.1. 下限の分を先に流す

図 4 の辺 $u \to v$ には、$3$ 以上 $8$ 以下を流さなければならない.

<svg viewBox="0 0 300 90" role="img" aria-label="辺 u→v. 流量 f は 3 以上 8 以下" class="geo-figure" style="max-width:300px">
  <defs>
    <marker id="lb-bound-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker>
    <marker id="lb-bound-arr-acc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--sl-color-accent)" /></marker>
  </defs>
  <path d="M67.0,45.0 Q150.0,45.0 231.0,45.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#lb-bound-arr)" />
  <text x="150.0" y="63.0" text-anchor="middle" font-size="13" fill="currentColor">3 ≤ f ≤ 8</text>
  <circle cx="50" cy="45" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="50" y="50" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">u</text>
  <circle cx="250" cy="45" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="250" y="50" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">v</text>
</svg>

少なくとも $3$ は流れるので、はじめから $3$ 流れていると考え、$3$ を超えて流す量を $g$ とする. $f = 3 + g$ と書くと、条件 $3 \le f \le 8$ は $0 \le g \le 5$ になる.
一般に、辺 $e$ の流量を $f(e) = a_e + g(e)$ と書くと、条件 $a_e \le f(e) \le b_e$ は

$$
0 \le g(e) \le b_e - a_e
$$

になる. $g$ には下限がないので、$g$ は容量 $b_e - a_e$ の普通のフローとして扱える.

### 4.2. 流量保存が崩れる

ところが、図 5 のように辺 $u \to v$ に先に $3$ 流すと、$u$ は出る量が $3$ 多くなり、$v$ は入る量が $3$ 多くなる. $g$ だけを見ると、$u$ と $v$ で流量保存が成り立たない.

<svg viewBox="0 0 300 140" role="img" aria-label="辺 u→v に先に 3 流すと, u は出る量が 3 多くなり, v は入る量が 3 多くなる" class="geo-figure" style="max-width:300px">
  <defs>
    <marker id="lb-imb-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker>
    <marker id="lb-imb-arr-acc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--sl-color-accent)" /></marker>
  </defs>
  <path d="M67.0,45.0 Q150.0,45.0 231.0,45.0" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#lb-imb-arr-acc)" />
  <text x="150.0" y="63.0" text-anchor="middle" font-size="13" fill="currentColor">先に 3 流す</text>
  <circle cx="50" cy="45" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="50" y="50" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">u</text>
  <circle cx="250" cy="45" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="250" y="50" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">v</text>
  <text x="50" y="92" text-anchor="middle" font-size="13" fill="currentColor">出る量が</text>
  <text x="50" y="110" text-anchor="middle" font-size="13" fill="currentColor">3 多い</text>
  <text x="250" y="92" text-anchor="middle" font-size="13" fill="currentColor">入る量が</text>
  <text x="250" y="110" text-anchor="middle" font-size="13" fill="currentColor">3 多い</text>
</svg>

流量保存を成り立たせるには、$u$ にどこかから $3$ 流し込み、$v$ からどこかへ $3$ 流し出す必要がある.
すべての頂点でこの崩れを補えれば、下限と上限を守るフローができる.

### 4.3. 超頂点で崩れた流量保存を補う

新しい頂点 $S, T$ を追加して、グラフ $H$ を作る. 元のグラフの辺 $e = (u, v)$ ごとに、図 6 のように次の 3 本を張る.

| 辺 | 容量 | 意味 |
| --- | --- | --- |
| $u \to v$ | $b_e - a_e$ | 下限を超えて流せる量 $g(e)$ |
| $S \to v$ | $a_e$ | 先に流した $a_e$ のうち $v$ に入る分 |
| $u \to T$ | $a_e$ | 先に流した $a_e$ のうち $u$ から出る分 |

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

辺 $u \to v$ に先に流した $a_e$ を、2 本の辺 $S \to v$ と $u \to T$ で表している. $S \to v$ と $u \to T$ に容量いっぱいまで流せれば、$S \to v$ と $u \to T$ を取り除いて元の辺 $u \to v$ に $a_e$ 流すことに戻しても、各頂点の流量保存は変わらない.

同じ頂点への $S \to v$ や $u \to T$ はまとめて 1 本にしてよい. $S$ から出る辺を **$S$ の辺**、$T$ に入る辺を **$T$ の辺** と呼ぶ. $A = \sum_e a_e$ とすると、$S$ の辺の容量の和と $T$ の辺の容量の和はどちらも $A$ である.

$S$ の辺と $T$ の辺がすべて飽和している（流量が容量に等しい）$H$ のフロー $g$ から、$f(e) = a_e + g(e)$ で元のグラフの実行可能なフローが得られる. 逆に、元のグラフの実行可能なフロー $f$ から、$g(e) = f(e) - a_e$ とし $S$ の辺と $T$ の辺を飽和させて、$H$ のフローが得られる. どちらでも $s$-$t$ 流量は変わらない.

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

### 4.4. $t \to s$ の辺で実行可能性を判定する

$H$ で $S$ から $T$ へ最大流を流し、$S$ の辺をすべて飽和させたい. ところが、$H$ で $S$ から $T$ へ流すだけでは、実行可能なフローがあるのに $S$ の辺を飽和させられないことがある.

図 7 の元のグラフは、辺 $s \to u$（容量 $5$）、$u \to v$（下限 $3$、上限 $8$）、$v \to t$（容量 $5$）からなる. $s \to u \to v \to t$ に $3$ 流せば下限を守れる.
しかし $H$ では、$S \to v$ から $v \to t$ に進んだ先で $t$ から出る辺がなく、$S$ から $T$ への道がない.

そこで、$H$ に $t \to s$ の容量 $\infty$ の辺（図 7 の破線）を追加する. 強調した道 $S \to v \to t \to s \to u \to T$ に $3$ 流せて、$S$ の辺と $T$ の辺が飽和する.
$S \to v$ と $u \to T$ を取り除いて $u \to v$ に $3$ 流すことに戻し、$t \to s$ も取り除くと、元のグラフのフロー $s \xrightarrow{3} u \xrightarrow{3} v \xrightarrow{3} t$ が得られる.

<svg viewBox="0 0 450 290" role="img" aria-label="元のグラフは辺 s→u 容量 5, u→v 下限 3 上限 8, v→t 容量 5. 変換後のグラフ H は s→u 5, u→v 5, v→t 5, S→v 3, u→T 3 に, t→s 容量無限大の辺を加えたもの. 道 S→v→t→s→u→T を強調" class="geo-figure" style="max-width:450px">
  <defs>
    <marker id="lb-ts-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker>
    <marker id="lb-ts-arr-acc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--sl-color-accent)" /></marker>
  </defs>
  <path d="M57.0,170.0 Q100.0,170.0 141.0,170.0" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#lb-ts-arr-acc)" />
  <text x="100.0" y="187.0" text-anchor="middle" font-size="13" fill="currentColor">5</text>
  <path d="M177.0,170.0 Q225.0,170.0 271.0,170.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#lb-ts-arr)" />
  <text x="225.0" y="187.0" text-anchor="middle" font-size="13" fill="currentColor">5</text>
  <path d="M307.0,170.0 Q350.0,170.0 391.0,170.0" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#lb-ts-arr-acc)" />
  <text x="350.0" y="187.0" text-anchor="middle" font-size="13" fill="currentColor">5</text>
  <path d="M290.0,67.0 Q290.0,110.0 290.0,151.0" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#lb-ts-arr-acc)" />
  <text x="302.0" y="114.0" text-anchor="middle" font-size="13" fill="currentColor">3</text>
  <path d="M160.0,153.0 Q160.0,110.0 160.0,69.0" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#lb-ts-arr-acc)" />
  <text x="148.0" y="114.0" text-anchor="middle" font-size="13" fill="currentColor">3</text>
  <path d="M396.4,180.3 Q225.0,310.0 55.2,181.5" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" stroke-dasharray="5 4" marker-end="url(#lb-ts-arr-acc)" />
  <text x="225.0" y="258.0" text-anchor="middle" font-size="13" fill="currentColor">∞</text>
  <circle cx="40" cy="170" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="40" y="175" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">s</text>
  <circle cx="160" cy="170" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="160" y="175" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">u</text>
  <circle cx="290" cy="170" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="290" y="175" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">v</text>
  <circle cx="410" cy="170" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="410" y="175" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">t</text>
  <circle cx="290" cy="50" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="290" y="55" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">S</text>
  <circle cx="160" cy="50" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="160" y="55" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">T</text>
</svg>

$t \to s$ の辺は、$t$ に流れ着いた分を $s$ に戻す. $s$ から $t$ へ $F$ 流すことと、$t \to s$ で $F$ 戻して $s, t$ でも流量保存が成り立つ循環を作ることは同じである. $t \to s$ を追加したことで、すべての頂点で流量保存が成り立つ問題になる.

:::note[定理（実行可能性の判定）]
$H$ に $t \to s$（容量 $\infty$）を追加したグラフで $S$ から $T$ への最大流を求める. 最大流が $A$ に等しいとき、またそのときに限り、実行可能なフローが存在する.
:::

<details><summary>証明</summary>

最大流が $A$ に等しければ、$S$ の辺と $T$ の辺はすべて飽和している. $t \to s$ を取り除くと $s, t$ 以外では流量保存が成り立ったままなので、4.3 節の対応で元のグラフの実行可能なフローが得られ、$t \to s$ の流量がその流量になる.

逆に、元のグラフに流量 $F \ge 0$ の実行可能なフロー $f$ があるとする. $g(e) = f(e) - a_e$、$t \to s$ の流量を $F$ とし、$S$ の辺と $T$ の辺を飽和させると、4.3 節の証明の式を逆にたどって $S, T$ 以外のすべての頂点で流量保存が成り立つ. 得られた $S$-$T$ フローの流量は $A$ で、$S$ の辺の容量の和も $A$ なので、最大流は $A$ である.

</details>

判定で最大流が $A$ になったとき、$t \to s$ の辺の流量 $F_0$ が、得られた実行可能なフローの流量である.

### 4.5. 最大流を求める

4.4 節で得た実行可能なフローは、下限と上限を守るだけで、流量が最大とは限らない. $t \to s$ の辺を取り除き、残余グラフで $s$ から $t$ へ流せるだけ流して流量を増やす.

$H$ で辺 $u \to v$ の流量が $g(e)$ のとき、残余グラフには容量 $(b_e - a_e) - g(e)$ の辺 $u \to v$ と容量 $g(e)$ の辺 $v \to u$ がある. $f(e) = a_e + g(e)$ で書き直すと、図 8 のように容量 $b_e - f(e)$ の辺 $u \to v$ と容量 $f(e) - a_e$ の辺 $v \to u$ になる.

<svg viewBox="0 0 300 130" role="img" aria-label="下限 a 上限 b で流量 f の辺 u→v の残余グラフ. 容量 b−f の辺 u→v と容量 f−a の辺 v→u" class="geo-figure" style="max-width:300px">
  <defs>
    <marker id="lb-res-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker>
    <marker id="lb-res-arr-acc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--sl-color-accent)" /></marker>
  </defs>
  <path d="M66.2,59.8 Q150.0,33.0 231.9,59.2" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#lb-res-arr)" />
  <text x="150.0" y="41.0" text-anchor="middle" font-size="13" fill="currentColor">b − f</text>
  <path d="M233.8,70.2 Q150.0,97.0 68.1,70.8" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#lb-res-arr)" />
  <text x="150.0" y="97.0" text-anchor="middle" font-size="13" fill="currentColor">f − a</text>
  <circle cx="50" cy="65" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="50" y="70" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">u</text>
  <circle cx="250" cy="65" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="250" y="70" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">v</text>
</svg>

逆向きの辺の容量が $f(e) - a_e$ なので、残余グラフで押し戻しても流量は下限を下回らない. よって $H$ の残余グラフで普通の最大流のアルゴリズムを使えば、下限と上限を守ったまま流量を変えられる.

$S$ の辺はすべて飽和しているので、残余グラフで $S$ から出る辺はなく、増加道は $S$ を通らない. $T$ の辺も飽和しているので、増加道は $T$ も通らない. よって残余グラフでの $s \to t$ の流れは、$S$ の辺と $T$ の辺を飽和させたまま、元のグラフの流量だけを増やす.

:::note[最大流]
$t \to s$ の辺を容量 $0$、流量 $0$ に変え（`change_edge`）、残余グラフで $s$ から $t$ への最大流 $F_+$ を求める. 実行可能なフローの流量の最大値は $F_0 + F_+$ である.
:::

$t \to s$ の辺を残したままだと、逆辺 $s \to t$（容量 $F_0$）を通って $F_0$ を打ち消すだけの増加道が見つかってしまう.

<details><summary>証明</summary>

$F_+$ を流した後のフローを $f$ とし、$f$ より流量の大きい実行可能なフロー $f'$ があるとする. 各辺で $f'(e) - f(e)$ が正なら残余グラフの辺 $u \to v$ に、負なら辺 $v \to u$ に $|f'(e) - f(e)|$ を流すと、残余容量 $b_e - f(e)$ と $f(e) - a_e$ に収まり、$s, t$ 以外で流量保存を満たす. $s$ から出る量は正なので、残余グラフに $s$ から $t$ への道があり、$F_+$ を流しきったことに反する.

</details>

### 4.6. 最小流を求める

流量を最小にするときは、残余グラフで流す向きを逆にする. $t$ から $s$ へ流すと、$s$-$t$ 流量が減る.

:::note[最小流]
$t \to s$ の辺を容量 $0$、流量 $0$ に変え、残余グラフで $t$ から $s$ へ、$F_0$ を上限として流せるだけ流す. 流した量を $F_-$ とすると、実行可能なフローの流量の最小値は $F_0 - F_-$ である.
:::

上限を $F_0$ にするのは、流量を $0$ 以上に保つためである（`flow(t, s, F0)`）.

<details><summary>証明</summary>

4.5 節の証明と同じく、流した後のフロー $f$ より流量の小さい実行可能なフロー $f'$ があれば、$f - f'$ を残余グラフの $t$ から $s$ への流れとして表せるので、残余グラフに $t$ から $s$ への道がある.
$F_- < F_0$ のときは $t$ から $s$ へ流しきっているので、$f$ より流量の小さい実行可能なフローはない. $F_- = F_0$ のときは $f$ の流量が $0$ で、流量 $0$ 以上のフローの中で最小である.

</details>

### 4.7. 4 回流す方法

$t \to s$ の辺を追加する代わりに、`flow` を次の順に 4 回呼ぶ方法もある. 4.4 節で $S \rightsquigarrow t \to s \rightsquigarrow T$ と通っていた道を、$t \to s$ の辺のところで $S \rightsquigarrow t$ と $s \rightsquigarrow T$ に分けて流すことに当たる.

1. $S \to T$: 下限どうしで帳尻を合わせる.
2. $s \to T$: $T$ へ捨てる下限の分を始点 $s$ から供給する.
3. $S \to t$: $S$ から補った下限の分を終点 $t$ に吸収させる.
4. $s \to t$: 残余グラフで $s$ から $t$ へ流せるだけ流す.

手順 1, 2, 3, 4 の流量をそれぞれ $F_1, F_2, F_3, F_4$ とする. $S$ の辺の流量の和は $F_1 + F_3$、$T$ の辺の流量の和は $F_1 + F_2$ である.

:::note[判定方法と最大流]
$F_1 + F_3 = A$ かつ $F_1 + F_2 = A$ のとき、またそのときに限り、実行可能なフローが存在する. 実行可能なとき、流量の最大値は $F_2 + F_4$ である.
:::

手順 1〜3 の後の $s$-$t$ 流量は $F_2$ である（$s$ から出るのは手順 2 だけで、手順 3 の増加道が $s$ を通っても $s$ の収支は変わらない）. 手順 4 は 4.5 節と同じく $S$ の辺と $T$ の辺を飽和させたまま流量を増やす.
$F_1 + F_3 = A$ かつ $F_1 + F_2 = A$ なら、手順 1〜3 のフローは $S$ の辺と $T$ の辺をすべて飽和させているので、4.3 節の対応で元のグラフの実行可能なフローになる. 実行可能なフローが存在すれば判定の条件が成り立つことは、次のように示せる.

<details><summary>証明</summary>

**準備.** 元のグラフに流量 $F \ge 0$ の実行可能なフロー $f^\ast$ があるとし、4.3 節の対応で得られる $H$ のフローを $g^\ast$ とする.
$S \in X$、$T \notin X$ を満たす頂点集合 $X$ で、「$t \in X$ かつ $s \notin X$」ではないものを考える. $H$ で $X$ から出る辺の容量の和を $c_H(X)$ と書く.
3 章の証明と同じく、$X$ の各頂点について「出る流量 $-$ 入る流量」を足し合わせると、$g^\ast$ で $X$ から出る辺の流量の和から $X$ に入る辺の流量の和を引いた値になる. 流量保存が成り立たない頂点は $S$（出る量 $A$）、$T$（入る量 $A$）、$s$（出る量 $F$）、$t$（入る量 $F$）で、$T \notin X$ なので、足し合わせた値は

$$
A + [s \in X]\, F - [t \in X]\, F \ge A
$$

である（$[P]$ は $P$ が真なら $1$、偽なら $0$）. 不等号は「$t \in X$ かつ $s \notin X$」でないことから従う. 足し合わせた値は $c_H(X)$ 以下なので、$c_H(X) \ge A$ である.
よって、条件を満たす $X$ で $c_H(X) < A$ となるものが見つかれば、実行可能なフローは存在しない.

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

## 5. 参考資料

- [うさぎでもわかる離散数学（グラフ理論）　第15羽　最大フロー・最小カットの求め方](http://momoyama-usagi.com/entry/math-risan15)（最大流最小カット定理）
- [最小流量制限付き最大流 - あなたは嘘つきですかと聞かれたら「YES」と答えるブログ](https://snuke.hatenablog.com/entry/2016/07/10/043918)（下限制約の除去と、$S \to T$、$s \to T$、$S \to t$、$s \to t$ の順に流す方法）
- [ChatGPT との会話「最小制限付き最大流の解説」](https://chatgpt.com/share/6b1233d6-2dc8-83ee-b6d0-32fcd144a7fe)（下限の分を先に流して崩れた流量保存を超頂点で補う、という説明の流れと、最小流の求め方）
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
    auto f0 = feasible(s, t);
    if (!f0) return nullopt;
    return *f0 + g.flow(s, t);
  }

  // 実行可能でなければ nullopt, 実行可能なら s-t 流量の最小値（0 以上）を返す
  optional<Cap> min_flow(int s, int t) {
    auto f0 = feasible(s, t);
    if (!f0) return nullopt;
    return *f0 - g.flow(t, s, *f0);
  }

 private:
  // 4.4 節: 実行可能なフローを 1 つ作り、その s-t 流量 F0 を返す
  optional<Cap> feasible(int s, int t) {
    int S = n, T = n + 1;
    Cap need = 0;
    for (int v = 0; v < n; v++) {
      if (demand[v] > 0) g.add_edge(S, v, demand[v]), need += demand[v];
      if (demand[v] < 0) g.add_edge(v, T, -demand[v]);
    }
    int ts = g.add_edge(t, s, numeric_limits<Cap>::max() / 2);
    if (g.flow(S, T) != need) return nullopt;
    Cap f0 = g.get_edge(ts).flow;
    g.change_edge(ts, 0, 0);
    return f0;
  }
};
```

- `LowerBoundFlow<Cap> lf(n)`: 頂点数 $n$ のグラフを作る.
- `lf.add_edge(from, to, lo, hi)`: 下限 `lo`、上限 `hi` の辺を追加する.
- `lf.max_flow(s, t)`: 4.4 節の方法で判定し、実行可能なら 4.5 節の方法で求めた $s$-$t$ 流量の最大値を返す.
- `lf.min_flow(s, t)`: 4.4 節の方法で判定し、実行可能なら 4.6 節の方法で求めた $s$-$t$ 流量の最小値を返す.
- `max_flow` と `min_flow` は、どちらか一方を 1 回だけ呼べる.
