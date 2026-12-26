---
title: "二部マッチング"
category: network
tags: [二部グラフ]
sidebar:
  order: 3
---
## 1. 概要

:::note[問題]
二部グラフ $(U, W; E)$ が与えられる. 端点を共有しない辺の集合（マッチング）のうち、辺の数が最大のものを 1 つ求めよ.
:::

最大マッチングは、容量 $1$ の辺を張ったネットワークの最大流に帰着でき、AC Library の `mf_graph` で解ける（3 章）.
$U$ のすべての頂点をマッチングで覆えるかどうかは、Hall の結婚定理で判定できる（4 章）.

ネットワークの頂点数を $N$、辺数を $M$ とすると、容量がすべて $1$ なので `mf_graph` の `flow` の計算量は $O(\min(N^{2/3} M, M^{3/2}))$ である.

## 2. 前提知識

- [最大流](../../flow/max-flow/): 最大流最小カット定理と AC Library の `mf_graph`.
- **マッチング**: 辺の集合で、どの 2 本も端点を共有しないもの.

## 3. 最大流への帰着

新しい頂点 $s, t$ を追加し、次の辺を張ったネットワークを作る. 辺の容量はすべて $1$ である.

- $u \in U$ ごとに $s \to u$
- $(u, w) \in E$ ごとに $u \to w$
- $w \in W$ ごとに $w \to t$

図 1 は $|U| = |W| = 3$ の例である. 強調した辺はマッチング $\{(u_1, w_1), (u_2, w_3), (u_3, w_2)\}$ に対応する.

<svg viewBox="0 0 400 260" role="img" aria-label="二部グラフ U = {u1, u2, u3}, W = {w1, w2, w3} から作るネットワーク. s から U の各頂点, 二部グラフの辺 u1w1, u1w2, u2w1, u2w3, u3w2, W の各頂点から t に容量 1 の辺を張る. マッチング u1w1, u2w3, u3w2 に対応する辺を強調" class="geo-figure" style="max-width:400px">
  <defs>
    <marker id="bm-net-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker>
    <marker id="bm-net-arr-acc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--sl-color-accent)" /></marker>
  </defs>
  <path d="M53.3,119.4 Q90.0,90.0 125.2,61.9" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#bm-net-arr)" />
  <path d="M57.0,130.0 Q90.0,130.0 121.0,130.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#bm-net-arr)" />
  <path d="M53.3,140.6 Q90.0,170.0 125.2,198.1" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#bm-net-arr)" />
  <path d="M273.3,60.6 Q310.0,90.0 345.2,118.1" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#bm-net-arr)" />
  <path d="M277.0,130.0 Q310.0,130.0 341.0,130.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#bm-net-arr)" />
  <path d="M273.3,199.4 Q310.0,170.0 345.2,141.9" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#bm-net-arr)" />
  <path d="M157.0,50.0 Q200.0,50.0 241.0,50.0" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#bm-net-arr-acc)" />
  <path d="M154.1,59.4 Q200.0,90.0 244.2,119.5" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#bm-net-arr)" />
  <path d="M154.1,120.6 Q200.0,90.0 244.2,60.5" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#bm-net-arr)" />
  <path d="M154.1,139.4 Q200.0,170.0 244.2,199.5" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#bm-net-arr-acc)" />
  <path d="M154.1,200.6 Q200.0,170.0 244.2,140.5" fill="none" stroke="var(--sl-color-accent)" stroke-width="2.2" marker-end="url(#bm-net-arr-acc)" />
  <circle cx="40" cy="130" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="40" y="135" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">s</text>
  <circle cx="140" cy="50" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="140" y="55" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">u₁</text>
  <circle cx="140" cy="130" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="140" y="135" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">u₂</text>
  <circle cx="140" cy="210" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="140" y="215" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">u₃</text>
  <circle cx="260" cy="50" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="260" y="55" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">w₁</text>
  <circle cx="260" cy="130" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="260" y="135" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">w₂</text>
  <circle cx="260" cy="210" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="260" y="215" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">w₃</text>
  <circle cx="360" cy="130" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="360" y="135" text-anchor="middle" font-size="15" font-style="italic" fill="currentColor">t</text>
</svg>

:::note[定理]
$s$ から $t$ への最大流の値は、最大マッチングの辺の数に等しい. 整数値の最大流で流量が $1$ の辺 $u \to w$（$u \in U$、$w \in W$）を集めると、最大マッチングになる.
:::

<details><summary>証明</summary>

マッチング $M$ から、$M$ の辺 $(u, w)$ ごとに $s \to u \to w \to t$ に $1$ ずつ流すと、$M$ の辺は端点を共有しないので容量制約を満たし、流量 $|M|$ のフローになる.

逆に、増加道に沿って流すアルゴリズムは容量が整数なら整数値の最大流を返すので、各辺の流量は $0$ か $1$ である.
$u \in U$ に入る辺は $s \to u$ の 1 本で容量 $1$ なので、流量保存から $u$ から出る辺のうち流量 $1$ のものは高々 1 本である. 同様に $w \in W$ から出る辺は $w \to t$ の 1 本なので、$w$ に入る辺のうち流量 $1$ のものは高々 1 本である.
よって流量 $1$ の辺 $u \to w$ の集合はマッチングで、辺の数は流量に等しい.

</details>

## 4. Hall の結婚定理

:::note[問題]
二部グラフ $(U, W; E)$ が与えられる. $U$ のすべての頂点を端点に持つマッチングが存在するか判定せよ.
:::

頂点の集合 $A \subseteq U$ に隣接する $W$ の頂点の集合を $\Gamma(A)$ とする.

:::note[定理（Hall の結婚定理）]
次の 2 条件は同値である.

1. $U$ のすべての頂点を端点に持つマッチングが存在する.
2. 任意の $A \subseteq U$ に対して $|\Gamma(A)| \ge |A|$.
:::

条件 2 が成り立たないとき、$|\Gamma(A)| < |A|$ となる $A$ が、最大マッチングの大きさが $|U|$ に届かない理由を表す.

<details><summary>証明</summary>

条件 1 から条件 2 は、$A$ の各頂点のマッチング相手が $\Gamma(A)$ の相異なる頂点になることから従う.

条件 2 から条件 1 を $|U|$ に関する帰納法で示す. $|U| = 1$ のときは明らか.

- 任意の空でない真部分集合 $A \subsetneq U$ に対して $|\Gamma(A)| \ge |A| + 1$ が成り立つ場合: 辺 $(u, w) \in E$ を 1 本選んでマッチングに加え、$u$ と $w$ を除いたグラフを考える. 除いた後のグラフでは、任意の空でない $A \subseteq U \setminus \{u\}$ について隣接頂点が高々 1 個（$w$）減るだけなので $|\Gamma(A)| \ge |A|$ が成り立つ. 帰納法の仮定から $U \setminus \{u\}$ をすべて含むマッチングが存在する.
- ある空でない真部分集合 $A_0 \subsetneq U$ に対して $|\Gamma(A_0)| = |A_0|$ が成り立つ場合: $A_0$ と $\Gamma(A_0)$ からなる部分グラフは条件 2 を満たすので、帰納法の仮定から $A_0$ をすべて含むマッチング $M_0$ が存在する. $U \setminus A_0$ と $W \setminus \Gamma(A_0)$ からなる部分グラフでも、任意の $B \subseteq U \setminus A_0$ について $|\Gamma(B \cup A_0)| \ge |B| + |A_0|$ から $|\Gamma(B) \setminus \Gamma(A_0)| \ge |B|$ が成り立つので、$U \setminus A_0$ をすべて含むマッチング $M_1$ が存在する. $M_0 \cup M_1$ が求めるマッチングである.

</details>

## 5. 参考資料

- [Hallの結婚定理とその証明 | 高校数学の美しい物語](https://manabitimes.jp/math/904)（Hall の結婚定理の証明）
- [AC Library ドキュメント: MaxFlow](https://atcoder.github.io/ac-library/production/document_ja/maxflow.html)（`mf_graph` の API と、容量がすべて $1$ のときの計算量）

## 6. コード

```cpp title="bipartite_matching.cpp"
// U = {0, ..., nu - 1}, W = {0, ..., nw - 1}, edges[i] = {u, w}
// 最大マッチングの辺 {u, w} の一覧を返す
vector<pair<int, int>> bipartite_matching(int nu, int nw, const vector<pair<int, int>>& edges) {
  int s = nu + nw, t = s + 1;
  mf_graph<int> g(nu + nw + 2);
  for (int u = 0; u < nu; u++) g.add_edge(s, u, 1);
  for (int w = 0; w < nw; w++) g.add_edge(nu + w, t, 1);
  vector<int> id;
  for (auto [u, w] : edges) id.push_back(g.add_edge(u, nu + w, 1));
  g.flow(s, t);
  vector<pair<int, int>> res;
  for (int i = 0; i < (int)edges.size(); i++) {
    if (g.get_edge(id[i]).flow == 1) res.push_back(edges[i]);
  }
  return res;
}
```

- `bipartite_matching(nu, nw, edges)`: $|U| = $ `nu`、$|W| = $ `nw`、辺の一覧 `edges` の二部グラフの最大マッチングを返す.
