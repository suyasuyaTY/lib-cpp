---
title: ABC232 G - Modulo Shortest Path
description: グラフの変換、縮約、ダイクストラ法
problem: https://atcoder.jp/contests/abc232/tasks/abc232_g
problemCategory: shortest-path
status: unverified
---

:::note[問題]
整数 $N,M$ と長さ $N$ の整数列 $A,B$ が与えられる.
相異なる頂点 $i,j$ の各組に対して重み $(A_i+B_j)\bmod M$ の有向辺 $i\to j$ を持つ完全有向グラフで、頂点 $1$ から頂点 $N$ への最短距離を求めよ.

$2\le N\le 2\times 10^5$, $2\le M\le 10^9$, $0\le A_i,B_i<M$.
:::

## グラフの変換

元のグラフ $G$ には $N(N-1)$ 本の辺がある. 辺の重みを **円周上を一方向に進む距離** と解釈すると、異なる辺で経路を共有できる.

円周上に $0,1,\ldots,M-1$ を順に並べ、$M-1$ の次を $0$ とする. 位置 $x$ から位置 $y$ まで進む距離は $(y-x)\bmod M$ である.
そこで、頂点 $i$ から円周に入る位置を $x_i=(-A_i)\bmod M$、円周から頂点 $j$ に出る位置を $y_j=B_j$ とすれば、

$$
(y_j-x_i)\bmod M=(A_i+B_j)\bmod M
$$

が成り立つ. 例えば $M=12$, $A_i=6$, $B_j=1$ なら、$6\to7\to8\to9\to10\to11\to0\to1$ と進むので距離は $7$ になる.

元の $N$ 頂点と、各位置 $r$ に対応する補助頂点 $v_r$ を使い、次の辺だけを持つグラフ $H$ を作る.

| 有向辺 | 重み | 役割 |
| --- | --- | --- |
| $i\to v_{x_i}$ | $0$ | 円周に入る |
| $v_r\to v_{(r+1)\bmod M}$ | $1$ | 円周を進む |
| $v_{y_j}\to j$ | $0$ | 円周から出る |

:::note[主張]
元の頂点間の最短距離は $G$ と $H$ で等しい.
:::

<details><summary>証明</summary>

$G$ の各辺 $i\to j$ は、$H$ で $i$ から $v_{x_i}$ に入り、最初に $v_{y_j}$ に着いた時点で $j$ に出る同じ重みの経路に置き換えられる. $x_i=y_j$ なら円周上を進む必要はない.

逆に、$H$ の経路を元の頂点を訪れるたびに区切る. 区間の両端を $i,j$ とすると、円周上を余分に回った周数を $k\ge 0$ として区間の重みは $(A_i+B_j)\bmod M+kM$ である.
$i\ne j$ なら $G$ の辺 $i\to j$ に置き換え、$i=j$ なら区間を削除すれば、重みは増えない.

よって両方向の不等式が成り立つ.

</details>

## 円周上の経路の縮約

$M$ は最大 $10^9$ なので、補助頂点をすべて作ることはできない.
円周に出入りできる位置は $x_i,y_i$ に限られる. 出入りできる位置を重複なく昇順に並べて $c_0,\ldots,c_{K-1}$ とし、$c_K=c_0+M$ とおく.

隣り合う位置の間では途中で分岐できないので、$0\le t<K$ について円周上の経路を次の $1$ 辺にまとめる.

$$
v_{c_t}\xrightarrow{\ c_{t+1}-c_t\ }v_{c_{(t+1)\bmod K}}.
$$

例えば出入りできる位置が $1,4,6,8$ で $M=12$ なら、縮約後の円周は

$$
v_1\xrightarrow{3}v_4\xrightarrow{2}v_6\xrightarrow{2}v_8\xrightarrow{5}v_1
$$

となる. $v_6$ から $v_1$ までの距離は $2+5=7$ のままである.

$K\le 2N$ より、縮約後は $N+K$ 頂点、$2N+K$ 辺である. 全辺の重みが非負なのでダイクストラ法を使える.
ソートとグラフの構築を含めて時間計算量は $O(N\log N)$、空間計算量は $O(N)$ となる.

## コード

元の頂点を $0,\ldots,N-1$、補助頂点 $v_{c_t}$ を $N+t$ とする. `id(r)` は位置 $r$ に対応する補助頂点の番号を二分探索で求める.
`dist[u]` は頂点 $0$ から $u$ への暫定距離で、優先度付きキューから取り出した距離が更新済みなら処理を飛ばす.

```cpp title="ABC232-G.cpp"
int main() {
    int n, m;
    cin >> n >> m;
    vector<int> x(n), y(n);
    for (int &a : x) {
        cin >> a;
        a = (m - a) % m;
    }
    for (int &b : y) cin >> b;

    vector<int> c = x;
    c.append_range(y);
    ranges::sort(c);
    c.erase(ranges::unique(c).begin(), c.end());
    int k = c.size();
    auto id = [&](int r) {
        return n + int(ranges::lower_bound(c, r) - c.begin());
    };

    vector<vector<pair<int, int>>> g(n + k);
    for (int i = 0; i < n; ++i) {
        g[i].emplace_back(id(x[i]), 0);
        g[id(y[i])].emplace_back(i, 0);
    }
    c.push_back(c[0] + m);
    for (int t = 0; t < k; ++t) {
        g[n + t].emplace_back(n + (t + 1) % k, c[t + 1] - c[t]);
    }

    vector<ll> dist(n + k, LINF);
    pq<pair<ll, int>> que;
    dist[0] = 0;
    que.emplace(0, 0);
    while (!que.empty()) {
        auto [d, u] = que.top();
        que.pop();
        if (d != dist[u]) continue;
        for (auto [v, w] : g[u]) {
            if (chmin(dist[v], d + w)) que.emplace(dist[v], v);
        }
    }
    cout << dist[n - 1] << '\n';
}
```
