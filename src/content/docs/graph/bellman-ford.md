---
title: "ベルマンフォード法"
status: verified
category: constraints
tags: [最短路, 負閉路]
sidebar:
  order: 6
---
## 1. 概要

:::note[問題]
$N$ 頂点 $M$ 辺の重み付き有向グラフ $G$ が与えられる. 辺の重みは負でもよく、同じ頂点や辺を何度通ってもよい.
頂点 $1$ から頂点 $N$ までの最短距離を求めよ. 到達できない場合と、距離をいくらでも小さくできる場合は、区別して報告せよ.
:::

ベルマンフォード法（Bellman–Ford 法）は、負の重みの辺があっても使える単一始点最短路アルゴリズムである.
全辺を繰り返し調べることで、始点から到達できる**負閉路**（重みの和が負の閉路）も検出できる.

:::caution[終点が決まっている場合]
頂点 $1$ から負閉路に行けても、負閉路から頂点 $N$ に行けなければ、負閉路は答えに影響しない.
更新の有無だけで負閉路を判定する場合は、**頂点 $N$ にたどり着けない辺を先に削除する**.
:::

## 2. 前提知識

- DFS または BFS による到達可能性の判定
- 逆グラフ（すべての辺の向きを反転したグラフ）

## 3. ベルマンフォード法

### 3.1. 辺の緩和

始点を $s$ とし、現時点で見つかった $s$ から頂点 $v$ への経路の重みの最小値を $d_v$ とする.
初期値は $d_s = 0$、$v \ne s$ について $d_v = +\infty$ とする.

重み $w$ の辺 $u \to v$ があれば、$s$ から $u$ まで重み $d_u$ で移動した後に $u \to v$ を通ると、重み $d_u + w$ で $v$ に着く.
そこで、$d_u \ne +\infty$ のときに

$$
d_v \gets \min(d_v, d_u + w)
$$

と更新する. 辺を使って距離の上界を小さくする操作を**緩和**という.

全辺を順に 1 回ずつ緩和する操作を 1 周とする. 同じ周の中で更新した値はすぐに使ってよい.
例えば $s \to a$, $a \to b$ の順に調べれば 1 周で $b$ に到達し、逆順なら 2 周かかる.

### 3.2. なぜ $N$ 周目で負閉路が分かるか

<span id="property-1"></span>

:::note[性質 1]
$N$ 周目に少なくとも 1 頂点の距離が小さくなることと、$s$ から到達できる負閉路が存在することは同値である.
:::

<details><summary>証明</summary>

$s$ から到達できる負閉路が存在しないとする.
経路に含まれる閉路を取り除いても重みは増えないので、到達可能な各頂点への最短路は $N-1$ 辺以下で選べる.

最短路を $s = v_0 \to v_1 \to \dots \to v_k$ とする.
$i$ 周目には辺 $v_{i-1} \to v_i$ を必ず調べるので、遅くとも $i$ 周目の終了時には $d_{v_i}$ が最短距離になる.
よって $N-1$ 周で全頂点の距離が確定し、$N$ 周目には更新がない.

逆に、$s$ から到達できる負閉路 $C$ が存在するとする.
$C$ 上の各頂点には単純路で到達できるので、$N-1$ 周後には $C$ 上のすべての $d_v$ が有限である.
$N$ 周目に更新がなければ、$C$ 上のすべての辺 $u \to v$ について $d_v - d_u \le w(u,v)$ が成り立つ.
不等式を足すと

$$
0 \le \sum_{(u,v) \in C} w(u,v)
$$

となり、$C$ が負閉路であることに矛盾する.

</details>

途中で 1 周しても更新がなければ、次の周も同じ値から始まるため、直ちに終了できる.

## 4. 頂点 $1$ から頂点 $N$ への最短距離

:::note[問題]
負の重みの辺を許す重み付き有向グラフ $G$ が与えられる. 頂点 $1$ から頂点 $N$ への移動で負閉路を何度でも通り、距離をいくらでも小さくできるか判定せよ.
:::

### 4.1. 負閉路を検出しすぎる例

$N = 4$ とし、矢印の上に辺の重みを書く.

$$
1 \xrightarrow{5} 4, \qquad
1 \xrightarrow{0} 2 \xrightarrow{-2} 3 \xrightarrow{1} 2
$$

閉路 $2 \to 3 \to 2$ を 1 周するたびに重みは $1$ 減るので、4 周目にも更新が起こる.
しかし、頂点 $2,3$ から頂点 $4$ に行く辺はない. 頂点 $4$ に着く経路は $1 \to 4$ だけなので、答えは $5$ である.

一方、重み $0$ の辺 $3 \to 4$ を追加すると、閉路を $k$ 周してから $2 \to 3 \to 4$ と進む経路の重みは $-k-2$ になる.
$k$ をいくらでも大きくできるので、答えは $-\infty$ になる.

### 4.2. 緩和の前に辺を削除する

辺 $u \to v$ を通って頂点 $1$ から頂点 $N$ へ行ける条件は、次の 2 つである.

1. 頂点 $1$ から $u$ に到達できる.
2. $v$ から頂点 $N$ に到達できる.

条件 1 は緩和時に $d_u = +\infty$ の辺を無視すればよい.
条件 2 を調べるには、逆グラフで頂点 $N$ から探索する. 訪れた頂点の集合を $R$ として、**$v \notin R$ である辺 $u \to v$ をすべて削除する**.
辺を削除しても、頂点 $1$ から頂点 $N$ に着く経路はすべて残る.

削除後のグラフで頂点 $1$ から到達できる負閉路は、必ず頂点 $N$ へ抜けられる.
したがって、性質 1 を使って次のように判定できる.

| 条件 | 答え |
| --- | --- |
| $1 \notin R$ | 到達不能 |
| $1 \in R$ かつ $N$ 周目に更新あり | $-\infty$ |
| $1 \in R$ かつ $N$ 周目に更新なし | $d_N$ |

逆グラフの構築と探索、辺の削除に $O(N+M)$ 時間かかる. 削除後の辺数を $M'$ とすると、緩和は最大 $NM'$ 回である. 全体の時間計算量は $O(N+M+NM')$、空間計算量は $O(N+M)$ である.

:::caution[グラフ全体の負閉路を調べる場合]
[牛ゲー（差分制約系）](../../graph/difference-constraints/) の実行可能性判定では、どこに負閉路があっても制約を満たせない.
辺を削除せず、全頂点の距離を $0$ に初期化して緩和する.
:::

## 5. 参考資料

- [Bellman-Ford Algorithm - Algorithms for Competitive Programming](https://cp-algorithms.com/graph/bellman_ford.html)（緩和と負閉路判定の証明）
- [AtCoder Beginner Contest 137 公式解説 E - Coins Respawn](https://img.atcoder.jp/abc137/editorial.pdf#page=6)（終点への移動に影響しない負閉路）

## 6. コード

- `Edge{u, v, w}` は重み `w` の有向辺 `u -> v` を表す. 頂点番号は 0-indexed.
- `bellman_ford(n, edges, s, t)` は `s` から `t` への最短距離を返す. 到達不能なら `LINF`、いくらでも小さくできるなら `-LINF` を返す. 辺の削除はコピー上で行う.
- 本文の頂点 $1$ から頂点 $N$ への最短距離は `bellman_ford(n, edges, 0, n - 1)` で求める.

有限な最短距離の絶対値は `LINF` 未満とする. 負閉路があると 1 周の間にも何度も距離が減るため、緩和中の距離は `i128` で持つ.

```cpp title="bellman-ford.cpp"
struct Edge {
  int u, v;
  ll w;
};

ll bellman_ford(int n, vector<Edge> edges, int s, int t) {
  vector<vector<int>> rev(n);
  for (auto [u, v, w] : edges) rev[v].push_back(u);

  vector<bool> can_reach(n);
  queue<int> q;
  can_reach[t] = true;
  q.push(t);
  while (!q.empty()) {
    int v = q.front();
    q.pop();
    for (int u : rev[v]) {
      if (can_reach[u]) continue;
      can_reach[u] = true;
      q.push(u);
    }
  }
  if (!can_reach[s]) return LINF;
  erase_if(edges, [&](const Edge &e) { return !can_reach[e.v]; });

  const i128 inf = i128(1) << 120;
  vector<i128> d(n, inf);
  d[s] = 0;
  for (int i = 0; i < n; ++i) {
    bool updated = false;
    for (auto [u, v, w] : edges) {
      if (d[u] == inf) continue;
      if (chmin(d[v], d[u] + w)) updated = true;
    }
    if (!updated) return ll(d[t]);
  }
  return -LINF;
}
```
