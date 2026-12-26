---
title: "ポテンシャル"
category: constraints
tags: [最短路]
sidebar:
  order: 8
---
## 1. 概要

:::note[問題]
有向グラフ $G$ と始点 $s$ が与えられる. 辺 $(i, j)$ の重み $\mathrm{dist}(i, j)$ は負でもよいが、$G$ に負閉路はない. 辺の重みを非負にした上で Dijkstra 法を使い、$s$ から各頂点への最短距離を求めよ.
:::

負の重みの辺を含む有向グラフで、Dijkstra 法を使って最短路を求めるための手法.
各頂点 $v$ に値 $p_v$（**ポテンシャル**）を割り当て、辺 $(i, j)$ の重み $\mathrm{dist}(i, j)$ を

$$
\mathrm{dist}'(i, j) = \mathrm{dist}(i, j) + p_i - p_j
$$

に置き換える. $p$ をうまく選ぶと $\mathrm{dist}'(i, j) \ge 0$ にでき、重み $\mathrm{dist}'$ のグラフで Dijkstra 法が使える.
重み $\mathrm{dist}'$ での最短路は重み $\mathrm{dist}$ での最短路と一致し、最短距離も $p$ を使って元に戻せる.

全点対最短路の Johnson のアルゴリズムや、最小費用流の primal-dual 法（Dijkstra 法で増加路を探す方法）で使われる.

## 2. 前提知識

- Dijkstra 法（辺の重みが非負のグラフの単一始点最短路）
- [ベルマンフォード法](../../graph/bellman-ford/)（負の重みの辺があってもよい単一始点最短路）

## 3. ポテンシャルによる重みの変換

### 3.1. 最短距離の特徴付け

始点を $s$ とし、$s$ から各頂点 $i$ への最短距離を $d_i$ とする（負閉路はないとする）.

:::note
$d$ は次の条件を満たす値の中で、各成分が最大のものである.

- $d_s = 0$
- 全ての辺 $(i, j)$ において $d_j \le d_i + \mathrm{dist}(i, j)$
:::

### 3.2. 最短距離の復元

:::note[問題]
ポテンシャル $p$ と、重み $\mathrm{dist}'$ のグラフでの $s$ から各頂点 $i$ への最短距離 $d'_i$ が与えられる. 重み $\mathrm{dist}$ のグラフでの $s$ から各頂点への最短距離を求めよ.
:::

3.1 節の条件から、すべての辺 $(i, j)$ について次が成り立つ.

$$
\begin{align*}
d'_j &\le d'_i + \mathrm{dist}'(i, j) \\
d'_j &\le d'_i + \mathrm{dist}(i, j) + p_i - p_j \\
d'_j + p_j &\le d'_i + p_i + \mathrm{dist}(i, j)
\end{align*}
$$

$e_i = d'_i + p_i$ とおくと、$e$ は 3.1 節の 2 つ目の条件を満たす.
$e_s = d'_s + p_s = p_s$ なので、$e_i - p_s$ は 3.1 節の条件をすべて満たす.
実際に $e_i - p_s$ は最短距離に一致し、元のグラフでの最短距離は

$$
d_i = d'_i + p_i - p_s
$$

と求められる.

<details><summary>証明</summary>

$s = v_0, v_1, \dots, v_k = t$ のパス $P$ の重みは、重み $\mathrm{dist}'$ では

$$
\sum_{l=0}^{k-1} \bigl(\mathrm{dist}(v_l, v_{l+1}) + p_{v_l} - p_{v_{l+1}}\bigr)
= \sum_{l=0}^{k-1} \mathrm{dist}(v_l, v_{l+1}) + p_s - p_t
$$

となる. $p_s - p_t$ は $s$ から $t$ へのパスすべてに共通なので、$\mathrm{dist}'$ での最短路は $\mathrm{dist}$ での最短路と一致し、$d'_t = d_t + p_s - p_t$ が成り立つ.

</details>

### 3.3. ポテンシャルの選び方

:::note[問題]
負閉路のない有向グラフ $G$ が与えられる. すべての辺 $(i, j)$ で $\mathrm{dist}(i, j) + p_i - p_j \ge 0$ となるポテンシャル $p$ を 1 つ求めよ.
:::

Dijkstra 法を使うには、すべての辺 $(i, j)$ で

$$
\mathrm{dist}'(i, j) = \mathrm{dist}(i, j) + p_i - p_j \ge 0
$$

つまり $p_j \le p_i + \mathrm{dist}(i, j)$ であればよい.
条件 $p_j \le p_i + \mathrm{dist}(i, j)$ は 3.1 節の 2 つ目の条件と同じ形なので、**ある始点からの最短距離をポテンシャルに使えばよい**.

- 全頂点へ重み $0$ の辺を張った仮想的な始点を加え、Bellman–Ford 法で最短距離を求めて $p$ にする（Johnson のアルゴリズム）. 全点対最短路が $O(NM + N(N + M)\log N)$ で求まる.
- 最小費用流では、前回の Dijkstra 法で求めた最短距離を次のポテンシャルにする.

## 4. 参考資料

- [Johnson's algorithm - Wikipedia](https://en.wikipedia.org/wiki/Johnson%27s_algorithm)（重みの変換とポテンシャルの選び方）
