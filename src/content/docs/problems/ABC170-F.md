---
title: ABC170 F - Pond Skater
problem: https://atcoder.jp/contests/abc170/tasks/abc170_f
---
[問題](https://atcoder.jp/contests/abc170/tasks/abc170_f)

:::info[問題]
$H \times W$ のグリッドがあり、各マスは水（`.`）か蓮の葉（`@`）である.
1 回水をかくと、上下左右のどれか 1 方向に $1$ マス以上 $K$ マス以下進む. グリッドの外に出たり、蓮の葉のあるマスを通過したり、蓮の葉のあるマスに止まったりはできない.
マス $A$ からマス $B$ へ移動するのに必要な、水をかく回数の最小値を求めよ. 移動できなければ $-1$ を出力せよ.

制約: $1 \le H, W, K \le 10^6$、$HW \le 10^6$、$A \ne B$、$A, B$ は水のマス.
:::

## 状態に向きを持たせる

1 回で最大 $K$ マス進めるので、マスを頂点にして「1 回で行けるマス」に辺を張ると、辺の数が $O(HWK)$ になって間に合わない.

そこで 1 回の水かきを「同じ向きに 1 マスずつ進むこと」に分解し、**1 マス進むごとに回数が $1/K$ 増える**と考える. 状態を (マス $p$, 向き $k$) の組にして、「向き $k$ に進んでいる途中で、マス $p$ にいる」ことを表す.

| 移動 | 回数の変化 |
| --- | --- |
| $(p, k) \to (p + \delta_k, k)$: 1 マス進む（$p + \delta_k$ がグリッド内の水のマスのとき） | $t \to t + 1/K$ |
| $(p, k) \to (p, k')$: 向きを $k'$ に変える | $t \to \lceil t \rceil$ |

ここで $\delta_k$ は向き $k$ への 1 マスの移動である. 向きを変えるときは、今の水かきで残っている分（$\lceil t \rceil - t$）を捨てて、次の水かきを始める.
4 つの状態 $(A, 0), \dots, (A, 3)$ から回数 $0$ で始め、$(B, k)$ に着いたときの回数の最小値を $T$ とすると、答えは $\lceil T \rceil$ である.

同じ向きに $K$ マスより長く進むと、$t$ が整数をまたぐ. このとき $\lceil t \rceil$ が 1 増えるので、水かきの回数は正しく数えられる. 例えば $K = 2$ で同じ向きに $3$ マス進むと $t = 3/2$ で、$\lceil 3/2 \rceil = 2$ 回になる.

## 向きを変える辺は「切り上げ」でも Dijkstra 法が使える

向きを変える辺は重みが一定ではなく、今の回数 $t$ によって $\lceil t \rceil - t$ だけ増える. それでも、次の 2 つが成り立つので Dijkstra 法がそのまま使える（緩和を「$f(d_v) < d_u$ なら $d_u \leftarrow f(d_v)$」にする）.

- どの辺の「到着時の回数」$f(t)$（$t + 1/K$ と $\lceil t \rceil$）も $t$ 以上である（重みが非負であることに対応する）.
- $f(t)$ は $t$ について単調非減少である. つまり、早く着いておいて損をすることはない.

<details><summary>証明</summary>

Dijkstra 法で状態 $u$ を確定した時点で $d_u$ が最小値 $T(u)$ より大きかったとする. $u$ に回数 $T(u)$ で着く経路 $p_0, p_1, \dots, p_m = u$ をとり、$p_i$ に着いたときの回数を $a_i$ とする. $f(t) \ge t$ より $a_0 \le a_1 \le \dots \le a_m = T(u)$ である.

経路上で最初の未確定の状態を $p_j$ とすると、$p_{j-1}$ は確定済みで、帰納法の仮定から $d_{p_{j-1}} = T(p_{j-1}) \le a_{j-1}$ である. $p_{j-1}$ を確定したときに辺 $p_{j-1} \to p_j$ で緩和しているので、$f$ の単調性より

$$
d_{p_j} \le f(d_{p_{j-1}}) \le f(a_{j-1}) = a_j \le T(u) < d_u
$$

となる. 未確定の $p_j$ の方が $d$ が小さいので、$u$ が先に確定されたことに矛盾する.

</details>

状態数は $4HW \le 4 \times 10^6$ で、各状態から出る辺は 5 本なので、計算量は $O(HW \log(HW))$ である.

## コード

回数 $t$ を $K$ 倍した整数 $Kt$ で持つ. 1 マス進むと $+1$、向きを変えると $K$ の倍数に切り上げ、最後に $\lceil Kt / K \rceil$ を出力する. $Kt$ は $4HW \cdot K$ 程度まで大きくなりうるので `long long` にする.

```cpp title="abc170_f.cpp"
int main() {
    int H, W;
    long long K;
    cin >> H >> W >> K;
    int sx, sy, gx, gy;
    cin >> sx >> sy >> gx >> gy;
    --sx, --sy, --gx, --gy;
    vector<string> C(H);
    for (auto &c : C) cin >> c;

    constexpr int dx[] = {1, -1, 0, 0}, dy[] = {0, 0, 1, -1};
    constexpr long long INF = numeric_limits<long long>::max() / 4;
    // dist[(x * W + y) * 4 + k]: 向き k に進んでいる途中でマス (x, y) にいるときの、かいた回数の K 倍
    vector<long long> dist(H * W * 4, INF);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
    for (int k = 0; k < 4; ++k) {
        dist[(sx * W + sy) * 4 + k] = 0;
        pq.emplace(0, (sx * W + sy) * 4 + k);
    }
    auto relax = [&](int u, long long d) {
        if (d < dist[u]) {
            dist[u] = d;
            pq.emplace(d, u);
        }
    };
    while (!pq.empty()) {
        auto [d, v] = pq.top();
        pq.pop();
        if (d > dist[v]) continue;
        int x = v / 4 / W, y = v / 4 % W, k = v % 4;
        // 1 マス進む: 1/K 回
        int nx = x + dx[k], ny = y + dy[k];
        if (0 <= nx && nx < H && 0 <= ny && ny < W && C[nx][ny] == '.') relax((nx * W + ny) * 4 + k, d + 1);
        // 向きを変える: 回数を整数に切り上げる
        for (int k2 = 0; k2 < 4; ++k2) relax((x * W + y) * 4 + k2, (d + K - 1) / K * K);
    }
    long long ans = INF;
    for (int k = 0; k < 4; ++k) ans = min(ans, dist[(gx * W + gy) * 4 + k]);
    cout << (ans == INF ? -1 : (ans + K - 1) / K) << '\n';
}
```

## 参考資料

- [ABC170 F 公式解説](https://atcoder.jp/contests/abc170/editorial)（1 マスの移動を $1/K$ 回とし、向きを変えるときに切り上げる方法）
- [Dijkstra Algorithm - Algorithms for Competitive Programming](https://cp-algorithms.com/graph/dijkstra.html)（Dijkstra 法の正当性）
