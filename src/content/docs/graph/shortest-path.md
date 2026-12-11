---
title: "最短路"
sidebar:
  order: 6
---
## 1. 概要

:::note[問題]
頂点数 $N$、辺数 $M$ の有向グラフ $G = (V, E)$ と、各辺 $e \in E$ の重み $w(e)$ が与えられる.

- **単一始点最短路**: 始点 $s$ が与えられる. 各頂点 $v$ について、$s$ から $v$ への最短距離 $\mathrm{dist}(s, v)$ を求めよ.
- **全点対最短路**: すべての頂点の組 $(u, v)$ について $\mathrm{dist}(u, v)$ を求めよ.
:::

辺の重みの条件と、求めたいもの（単一始点か全点対か）でアルゴリズムを使い分ける.

| アルゴリズム | 求めるもの | 辺の重み | 計算量 |
| --- | --- | --- | --- |
| BFS | 単一始点 | すべて $1$ | $O(N + M)$ |
| 0-1 BFS | 単一始点 | $0$ か $1$ | $O(N + M)$ |
| Dijkstra 法 | 単一始点 | 非負 | $O((N + M) \log N)$ |
| Bellman–Ford 法 | 単一始点 | 負でもよい（負閉路を検出できる） | $O(NM)$ |
| Warshall–Floyd 法 | 全点対 | 負でもよい（負閉路を検出できる） | $O(N^3)$ |

無向グラフは、各辺を両向きの 2 本の有向辺に置き換えて扱う. 重みが負の無向辺 $\{u, v\}$ があると、閉路 $u \to v \to u$ が負閉路になる.

## 2. 前提知識

- 幅優先探索（BFS）
- 優先度付きキュー（`priority_queue`）と両端キュー（`deque`）

## 3. 最短距離の性質

### 3.1. 定義

頂点の列 $P = (p_0, p_1, \dots, p_k)$ で、各 $i$ について $(p_{i-1}, p_i) \in E$ となるものを $p_0$ から $p_k$ への**ウォーク**といい、$P$ の長さを $w(P) = \sum_{i=1}^k w(p_{i-1}, p_i)$ とする. 頂点が重複しないウォークを**パス**という.

$\mathrm{dist}(u, v)$ は $u$ から $v$ へのウォークの長さの下限である. ウォークがなければ $\mathrm{dist}(u, v) = +\infty$ とする.

長さが負の閉路を**負閉路**という.

- $u$ から到達でき、$v$ へ到達できる負閉路 $C$ があるとき、$C$ を何周もすることで長さをいくらでも小さくできるので、$\mathrm{dist}(u, v) = -\infty$ である.
- そのような負閉路がないとき、$u$ から $v$ へのウォークから閉路を取り除いても長さは増えない. したがって $\mathrm{dist}(u, v)$ は、辺数 $N - 1$ 以下のパスの長さの最小値として達成される.

### 3.2. 三角不等式と緩和

:::note[性質 3.1（三角不等式）]
$\mathrm{dist}(s, u)$ が有限のとき、すべての辺 $(u, v)$ について $\mathrm{dist}(s, v) \le \mathrm{dist}(s, u) + w(u, v)$ が成り立つ.
:::

$s$ から $u$ へのウォークの末尾に辺 $(u, v)$ を付けると $s$ から $v$ へのウォークになることから従う.

:::note[性質 3.2（最短路の部分路）]
$s$ から $v$ への最短路 $P = (p_0, \dots, p_k)$ について、各 $i$ に対し $P$ の先頭部分 $(p_0, \dots, p_i)$ は $s$ から $p_i$ への最短路である. つまり $\mathrm{dist}(s, p_i) = \mathrm{dist}(s, p_{i-1}) + w(p_{i-1}, p_i)$.
:::

先頭部分 $(p_0, \dots, p_i)$ より短いウォークがあれば、それに $P$ の残りの辺 $(p_i, \dots, p_k)$ をつなげると $P$ より短いウォークになるからである.

単一始点最短路のアルゴリズムは、どれも暫定の距離 $d_v$（最初は $d_s = 0$、$v \ne s$ で $d_v = +\infty$）を持ち、次の**緩和**を繰り返す.

> 辺 $(u, v)$ について $d_u + w(u, v) < d_v$ ならば $d_v \leftarrow d_u + w(u, v)$ とする.

$d_v$ は常に $+\infty$ か、$s$ から $v$ へのあるウォークの長さなので、常に $d_v \ge \mathrm{dist}(s, v)$ である.
アルゴリズムの違いは、どの辺をどの順に緩和するかの違いである.

## 4. Dijkstra 法

:::note[問題]
有向グラフ $G$、非負の辺の重み $w$、始点 $s$ が与えられる. 各頂点 $v$ について $\mathrm{dist}(s, v)$ を求めよ.
:::

### 4.1. アルゴリズム

最初、すべての頂点を未確定にする.

1. 未確定の頂点のうち $d_u$ が最小のもの $u$ を選ぶ. $d_u = +\infty$ なら終了する.
2. $u$ を確定し、$u$ から出るすべての辺を緩和する. 1 に戻る.

:::note[定理 4.1]
辺の重みが非負なら、頂点 $u$ を確定した時点で $d_u = \mathrm{dist}(s, u)$ である.
:::

<details><summary>証明</summary>

確定した順の帰納法で示す. $u$ を確定する時点で $d_u > \mathrm{dist}(s, u)$ だったと仮定する. $\mathrm{dist}(s, u) < d_u \le +\infty$ なので $u$ は $s$ から到達でき、$s$ から $u$ への最短路 $P = (p_0, \dots, p_k)$ がとれる.
$s = p_0$ は最初に確定され、$u = p_k$ はまだ確定されていないので、$P$ 上で最初の未確定の頂点 $y = p_j$（$j \ge 1$）がある. $x = p_{j-1}$ とする.

$x$ は確定済みなので、帰納法の仮定より $d_x = \mathrm{dist}(s, x)$ で、$x$ を確定したときに辺 $(x, y)$ を緩和している. 性質 3.2 より

$$
d_y \le \mathrm{dist}(s, x) + w(x, y) = \mathrm{dist}(s, y).
$$

辺の重みが非負なので $\mathrm{dist}(s, y) \le \mathrm{dist}(s, u)$ であり、$d_y \le \mathrm{dist}(s, u) < d_u$ となる. 未確定の $y$ の方が $d$ が小さいので、1 で $u$ が選ばれたことに矛盾する.

</details>

最短路そのものが欲しいときは、緩和で $d_v$ を更新したときに $\mathrm{prev}_v \leftarrow u$ と記録し、$t$ から $\mathrm{prev}$ をたどる.

### 4.2. 実装と計算量

1 の「$d_u$ が最小の未確定頂点」は、優先度付きキューに組 $(d_v, v)$ を入れて求める.
緩和で $d_v$ を更新するたびに $(d_v, v)$ を push し、取り出した組 $(x, v)$ が $x > d_v$ なら古い組なので読み飛ばす.

push は高々 $M + 1$ 回なので、計算量は $O((N + M) \log N)$ である.
辺が非常に多い（$M = \Theta(N^2)$）ときは、キューを使わずに 1 で毎回 $N$ 頂点を走査する $O(N^2)$ の実装の方が速い.

### 4.3. 辺の重みが距離に依存する場合

:::note[問題]
有向グラフ $G$ と始点 $s$ が与えられる. 各辺 $e = (u, v)$ には関数 $f_e$ が与えられ、時刻 $t$ に $u$ から辺 $e$ を通ると時刻 $f_e(t)$ に $v$ に着く. どの $f_e$ も単調非減少で、$f_e(t) \ge t$ を満たす. 時刻 $0$ に $s$ を出発するとき、各頂点 $v$ に着ける最も早い時刻 $T(v)$ を求めよ.
:::

緩和を「$f_e(d_u) < d_v$ ならば $d_v \leftarrow f_e(d_u)$」に置き換えるだけで、Dijkstra 法がそのまま使える.
通常の最短路は $f_e(t) = t + w(e)$（$w(e) \ge 0$）の場合である.

:::note[定理 4.2]
$f_e$ が単調非減少で $f_e(t) \ge t$ なら、頂点 $u$ を確定した時点で $d_u = T(u)$ である.
:::

<details><summary>証明</summary>

定理 4.1 と同様に、$u$ を確定する時点で $d_u > T(u)$ だったと仮定する. $u$ に時刻 $T(u)$ に着くウォーク $P = (p_0, \dots, p_k)$ をとり、$p_i$ に着く時刻を $a_i$ とする（$a_0 = 0$, $a_i = f_{(p_{i-1}, p_i)}(a_{i-1})$）. $f_e(t) \ge t$ より $a_0 \le a_1 \le \dots \le a_k = T(u)$ である.

$P$ 上で最初の未確定の頂点を $y = p_j$、$x = p_{j-1}$ とする. 帰納法の仮定より $d_x = T(x) \le a_{j-1}$ で、$x$ を確定したときに辺 $(x, y)$ を緩和しているので、$f$ の単調性より

$$
d_y \le f_{(x, y)}(d_x) \le f_{(x, y)}(a_{j-1}) = a_j \le a_k = T(u) < d_u
$$

となり、$u$ が選ばれたことに矛盾する.

</details>

## 5. Bellman–Ford 法

:::note[問題]
有向グラフ $G$、辺の重み $w$（負でもよい）、始点 $s$ が与えられる. 各頂点 $v$ について $\mathrm{dist}(s, v)$ を求めよ. $\mathrm{dist}(s, v) = -\infty$ のときはそのことを判定せよ.
:::

### 5.1. アルゴリズム

「すべての辺を 1 回ずつ緩和する」ことを 1 ラウンドとし、ラウンドを $N - 1$ 回繰り返す.

:::note[定理 5.1]
$s$ から到達できる負閉路がなければ、$N - 1$ ラウンドの後、すべての頂点 $v$ で $d_v = \mathrm{dist}(s, v)$ である.
:::

<details><summary>証明</summary>

$v$ が $s$ から到達できなければ $d_v = +\infty = \mathrm{dist}(s, v)$ のままである.
到達できるとき、3.1 より $s$ から $v$ への辺数 $k \le N - 1$ の最短路 $P = (p_0, \dots, p_k)$ がとれる.
$i$ ラウンドの後 $d_{p_i} = \mathrm{dist}(s, p_i)$ であることを $i$ の帰納法で示す. $i$ ラウンド目には辺 $(p_{i-1}, p_i)$ を緩和するので、帰納法の仮定と性質 3.2 より

$$
d_{p_i} \le \mathrm{dist}(s, p_{i-1}) + w(p_{i-1}, p_i) = \mathrm{dist}(s, p_i)
$$

となる. 常に $d_{p_i} \ge \mathrm{dist}(s, p_i)$ なので等号が成り立つ.

</details>

計算量は $O(NM)$ である. あるラウンドで 1 回も更新が起きなければ、そこで打ち切ってよい.

### 5.2. 負閉路の検出

:::note[定理 5.2]
$s$ から到達できる負閉路 $C$ があれば、$N - 1$ ラウンドの後に行う $N$ ラウンド目で、$C$ 上のある頂点の $d$ が更新される.
:::

<details><summary>証明</summary>

$C$ の頂点はすべて $s$ から到達できるので、$N - 1$ ラウンドの後には $d$ が有限である（定理 5.1 の証明と同様に、辺数 $N - 1$ 以下のパスで到達できる）.
$N$ ラウンド目で $C$ 上の頂点の $d$ が 1 つも更新されなかったとすると、$C$ 上の $d$ は $N$ ラウンド目の間変化せず、$C$ の各辺 $(u, v)$ を緩和したときに更新が起きなかったので $d_v \le d_u + w(u, v)$ である.
この不等式を $C$ の辺すべてについて足すと、両辺の $d$ が打ち消し合って $0 \le w(C)$ となり、$C$ が負閉路であることに矛盾する.

</details>

逆に、$s$ から到達できる負閉路がなければ、定理 5.1 より $N - 1$ ラウンドで $d$ が確定するので、$N$ ラウンド目に更新は起きない.
したがって **$N$ ラウンド目に更新が起きることと、$s$ から到達できる負閉路があることは同値**である.

$s$ に依らずグラフ全体に負閉路があるかを知りたいときは、すべての $d_v$ を $0$ で初期化して同じことをする（すべての頂点へ重み $0$ の辺を張った超頂点を始点にするのと同じ）.

### 5.3. 距離が $-\infty$ の頂点

3.1 より、$\mathrm{dist}(s, v) = -\infty$ となるのは、$s$ から到達できる負閉路から $v$ へ到達できるときである.
そこでラウンドを $2N$ 回まで続け、$N$ ラウンド目以降に $d_v$ が更新されたら $d_v \leftarrow -\infty$ とする. $-\infty$ からの緩和では $-\infty$ を伝える.

:::note[定理 5.3]
$2N$ ラウンドの後、$d_v = -\infty$ であることと $\mathrm{dist}(s, v) = -\infty$ であることは同値である.
:::

<details><summary>証明</summary>

$\mathrm{dist}(s, v)$ が有限の頂点 $v$ は、$N - 1$ ラウンドで $d_v = \mathrm{dist}(s, v)$ となり、$d_v \ge \mathrm{dist}(s, v)$ なので以後更新されない（$-\infty$ が伝わってくることもない. $\mathrm{dist}(s, u) = -\infty$ の頂点 $u$ から辺 $(u, v)$ があれば $\mathrm{dist}(s, v) = -\infty$ となるため）.

$s$ から到達できる負閉路 $C$ について、定理 5.2 より $N$ ラウンド目に $C$ 上のある頂点 $c$ が $d_c = -\infty$ となる. $c$ から $v$ へは辺数 $N - 1$ 以下のパスがあり、$-\infty$ は 1 ラウンドで少なくとも 1 辺先まで伝わるので、$2N - 1$ ラウンド目までに $d_v = -\infty$ となる.

</details>

## 6. Warshall–Floyd 法

:::note[問題]
有向グラフ $G$ と辺の重み $w$（負でもよい）が与えられる. 負閉路がないとき、すべての頂点の組 $(i, j)$ について $\mathrm{dist}(i, j)$ を求めよ. 負閉路があるときはそのことを判定せよ.
:::

### 6.1. アルゴリズム

頂点を $0, 1, \dots, N - 1$ とする. $d^{(k)}_{ij}$ を、途中で経由する頂点（$i$, $j$ 以外）を $\{0, 1, \dots, k - 1\}$ に制限したときの $i$ から $j$ への最短距離とする.

- $d^{(0)}_{ii} = 0$、$i \ne j$ で $d^{(0)}_{ij} = w(i, j)$（多重辺があれば最小のもの. 辺がなければ $+\infty$）.
- $d^{(k + 1)}_{ij} = \min\left(d^{(k)}_{ij},\ d^{(k)}_{ik} + d^{(k)}_{kj}\right)$.

$d^{(N)}_{ij} = \mathrm{dist}(i, j)$ である. 計算量は $O(N^3)$.

<details><summary>証明</summary>

負閉路がないとき、経由する頂点を $\{0, \dots, k\}$ に制限した $i$ から $j$ への最短路 $P$ はパスにとれる. $P$ が頂点 $k$ を経由しなければ長さは $d^{(k)}_{ij}$ である. 経由するなら $k$ はちょうど 1 回現れ、$P$ を $k$ で分けた $i \to k$ と $k \to j$ はどちらも経由する頂点が $\{0, \dots, k - 1\}$ に含まれるので、長さは $d^{(k)}_{ik} + d^{(k)}_{kj}$ である.

</details>

$d$ を 1 つの 2 次元配列で持ち、$k$ を外側のループにして $d_{ij} \leftarrow \min(d_{ij}, d_{ik} + d_{kj})$ をその場で更新してよい. $k$ 段目の更新で $d_{ik}$ と $d_{kj}$ は変化しないからである（$d_{kk} = 0$ のため）.
$d_{ik}$ や $d_{kj}$ が $+\infty$ のときは更新を飛ばす.

**負閉路の判定**: 終了後に $d_{ii} < 0$ となる $i$ があることと、負閉路があることは同値である. 負閉路があると $d$ の値が指数的に小さくなりうるので、オーバーフローに注意する.

### 6.2. 辺の追加による更新

:::note[問題]
負閉路のない有向グラフ $G$ の全点対最短距離 $d_{ij} = \mathrm{dist}(i, j)$ が与えられる. $G$ に辺 $(a, b)$（重み $c$）を追加したグラフ（または既存の辺 $(a, b)$ の重みを $c$ に減らしたグラフ）の全点対最短距離 $d'_{ij}$ を求めよ. 追加後も負閉路はないとする.
:::

$$
d'_{ij} = \min\left(d_{ij},\ d_{ia} + c + d_{bj}\right)
$$

で、$O(N^2)$ で更新できる.

<details><summary>証明</summary>

追加後のグラフの $i$ から $j$ への最短路 $P$ はパスにとれる. $P$ が新しい辺 $(a, b)$ を使わなければ長さは $d_{ij}$ 以上である. 使うならちょうど 1 回で、$P$ のうち $i \to a$ の部分と $b \to j$ の部分は新しい辺を使わないので、長さは $d_{ia} + c + d_{bj}$ 以上である. 逆に、どちらの値もあるウォークの長さとして実現できる.

</details>

- 無向辺 $\{a, b\}$（重み $c \ge 0$）を追加するときは、追加前の $d$ を使って $d'_{ij} = \min(d_{ij},\ d_{ia} + c + d_{bj},\ d_{ib} + c + d_{aj})$ とする.
- 追加で負閉路ができるかは、$d_{ba} + c < 0$ で判定できる.
- 辺の削除や重みの増加はこの方法では扱えず、計算し直す.

### 6.3. 頂点の追加による更新

:::note[問題]
有向グラフ $G$ の頂点が、順番 $v_1, v_2, \dots, v_N$ で 1 つずつ使えるようになる. 各 $k$ について、$v_1, \dots, v_k$ だけを経由してよいときの全点対最短距離を求めよ.
:::

6.1 の証明は、経由点を追加する順番が $0, 1, \dots, N - 1$ でなくても成り立つ. したがって $v_k$ が使えるようになるたびに、$k$ のループの 1 回分

$$
d_{ij} \leftarrow \min(d_{ij},\ d_{i v_k} + d_{v_k j})
$$

を $O(N^2)$ で行えばよい.

## 7. 0-1 BFS

:::note[問題]
有向グラフ $G$、各辺の重みが $0$ または $1$、始点 $s$ が与えられる. 各頂点 $v$ について $\mathrm{dist}(s, v)$ を求めよ.
:::

Dijkstra 法の優先度付きキューを両端キュー（deque）に置き換える.

1. deque に $s$ を入れ、$d_s = 0$ とする.
2. deque の先頭から頂点 $u$ を取り出す（確定済みなら読み飛ばして、$u$ を確定する）. $u$ から出る各辺 $(u, v)$ を緩和し、$d_v$ が更新されたら、重みが $0$ なら $v$ を **先頭**に、$1$ なら **末尾**に入れる.
3. deque が空になるまで 2 を繰り返す.

:::note[定理 7.1]
deque に入っている頂点の、入れた時点での $d$ の値を先頭から並べると、単調非減少で、最大値と最小値の差は $1$ 以下である.
:::

<details><summary>証明</summary>

操作の回数の帰納法で示す. 先頭から取り出した頂点の値を $x$ とすると、帰納法の仮定より deque の値はすべて $x$ か $x + 1$ である. 重み $0$ の辺で更新した頂点は値 $x$ で先頭に、重み $1$ の辺で更新した頂点は値 $x + 1$ で末尾に入るので、性質は保たれる.

</details>

定理 7.1 より deque の先頭は常に値が最小の頂点なので、0-1 BFS は Dijkstra 法と同じ順に頂点を確定し、定理 4.1 より正しい.
各頂点は高々「入次数 $+ 1$」回 deque に入るので、計算量は $O(N + M)$ である.

始点が複数あるときは、すべての始点を同じ値で deque に入れて始めればよい.

## 8. 参考資料

- [Dijkstra Algorithm - Algorithms for Competitive Programming](https://cp-algorithms.com/graph/dijkstra.html)（Dijkstra 法の正当性と、$O(N^2)$ 版・ヒープ版の実装）
- [Bellman-Ford Algorithm - Algorithms for Competitive Programming](https://cp-algorithms.com/graph/bellman_ford.html)（Bellman–Ford 法の正当性と負閉路の検出）
- [Floyd-Warshall Algorithm - Algorithms for Competitive Programming](https://cp-algorithms.com/graph/all-pair-shortest-path-floyd-warshall.html)（Warshall–Floyd 法と、負閉路があるときの扱い）
- [0-1 BFS - Algorithms for Competitive Programming](https://cp-algorithms.com/graph/01_bfs.html)（0-1 BFS）
- [01-BFSのちょっと丁寧な解説 - ARMERIA](https://betrue12.hateblo.jp/entry/2018/12/08/000020)（0-1 BFS の deque の中身が値 $x, x + 1$ だけになることの説明）
- [Dijkstra (単一始点最短路) - Luzhiled's Library](https://ei1333.github.io/library/graph/shortest-path/dijkstra.hpp.html)、[Bellman Ford (単一始点最短路) - Luzhiled's Library](https://ei1333.github.io/library/graph/shortest-path/bellman-ford.hpp.html)（実装）

## 9. コード

### 9.1. Bellman–Ford 法（5 章）

```cpp title="bellman_ford.cpp"
constexpr long long INF = numeric_limits<long long>::max() / 4;

struct edge {
  int from, to;
  long long cost;
};

// dist[v] = INF: s から到達できない, dist[v] = -INF: いくらでも短くできる
vector<long long> bellman_ford(int n, const vector<edge>& edges, int s) {
  vector<long long> dist(n, INF);
  dist[s] = 0;
  for (int i = 0; i < 2 * n; ++i) {
    bool updated = false;
    for (auto [u, v, w] : edges) {
      if (dist[u] == INF) continue;
      long long nd = dist[u] == -INF ? -INF : dist[u] + w;
      if (nd < dist[v]) {
        dist[v] = i >= n - 1 ? -INF : nd;
        updated = true;
      }
    }
    if (!updated) break;
  }
  return dist;
}
```

- `bellman_ford(n, edges, s)`: 頂点数 `n`、辺のリスト `edges`、始点 `s` から各頂点への最短距離を返す. $O(NM)$.
  - `dist[v] == INF`: `s` から `v` へ到達できない.
  - `dist[v] == -INF`: `s` から到達できる負閉路から `v` へ到達でき、いくらでも短くできる（5.3 節）.
- `s` から到達できる負閉路があるかは、`-INF` の頂点があるかで判定できる.
- グラフ全体に負閉路があるかを判定したいときは、`dist` をすべて `0` で初期化する（5.2 節）.
