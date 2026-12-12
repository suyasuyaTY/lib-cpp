---
problemCategory: dijkstra
description: 障害物を避けて上下左右に最大 K マスずつ進む最小手数を求める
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

## 頂点倍化, 移動コストを 1/K にする

1 回で最大 $K$ マス進めるので、マスを頂点にして「1 回で行けるマス」に辺を張ると、辺の数が $O(HWK)$ になって間に合わない.

そこで 1 回の水かきを「同じ向きに 1 マスずつ進むこと」に分解し、**1 マス進むごとに回数が $1/K$ 増える**と考える. 状態を (マス $p$, 向き $k$) の組にして、「向き $k$ に進んでいる途中で、マス $p$ にいる」ことを表す.

| 移動 | 回数の変化 |
| --- | --- |
| $(p, k) \to (p + \delta_k, k)$: 1 マス進む（$p + \delta_k$ がグリッド内の水のマスのとき） | $t \to t + 1/K$ |
| $(p, k) \to (p, k')$: 向きを $k'$ に変える | $t \to \lceil t \rceil$ |

ここで $\delta_k$ は向き $k$ への 1 マスの移動である. 向きを変えるときは、今の水かきで残っている分（$\lceil t \rceil - t$）を捨てて、次の水かきを始める.

4 つの状態 $(A, 0), \dots, (A, 3)$ から回数 $0$ で始め、$(B, k)$ に着いたときの回数の最小値を $T$ とすると、答えは $\lceil T \rceil$ である.

## コストを $K$ 倍して整数にする

回数 $t$ を `double` などの小数で持つと、$1/K$ を足し続けたときに誤差が出て、切り上げ $\lceil t \rceil$ や大小の比較を間違える可能性がある.
そこで回数を $K$ 倍した整数 $s = Kt$ で持つ.

| 移動 | $s$ の変化 |
| --- | --- |
| 1 マス進む | $s \to s + 1$ |
| 向きを $k'$ に変える | $s \to K \lceil s / K \rceil$（$K$ の倍数に切り上げる） |

答えは $\lceil s / K \rceil$ である. $s$ は $4HW \cdot K$ 程度まで大きくなりうるので `long long` で持つ.

## コード

`dist[x][y][k]` を、向き $k$ に進んでいる途中でマス $(x, y)$ にいるときの $s$ の最小値とする. `LINF`・`dx`・`dy`・`pq`・`chmin` は[テンプレート](../../cpp/template/)のものを使う. $s$ は `int` の範囲に収まらないので、無限大には `INF` ではなく `LINF` を使う.

```cpp title="abc170_f.cpp"
int main() {
    int H, W;
    ll K;
    cin >> H >> W >> K;
    int sx, sy, gx, gy;
    cin >> sx >> sy >> gx >> gy;
    --sx, --sy, --gx, --gy;
    vector<string> C(H);
    for (auto &c : C) cin >> c;

    vector dist(H, vector<array<ll, 4>>(W, {LINF, LINF, LINF, LINF}));
    pq<tuple<ll, int, int, int>> que;
    for (int k = 0; k < 4; ++k) {
        dist[sx][sy][k] = 0;
        que.emplace(0, sx, sy, k);
    }
    while (!que.empty()) {
        auto [d, x, y, k] = que.top();
        que.pop();
        if (d > dist[x][y][k]) continue;
        // 1 マス進む: s + 1
        int nx = x + dx[k], ny = y + dy[k];
        if (0 <= nx && nx < H && 0 <= ny && ny < W && C[nx][ny] == '.') {
            if (chmin(dist[nx][ny][k], d + 1)) que.emplace(d + 1, nx, ny, k);
        }
        // 向きを変える: K の倍数に切り上げる
        ll nd = (d + K - 1) / K * K;
        for (int k2 = 0; k2 < 4; ++k2) {
            if (chmin(dist[x][y][k2], nd)) que.emplace(nd, x, y, k2);
        }
    }
    ll ans = ranges::min(dist[gx][gy]);
    cout << (ans == LINF ? -1 : (ans + K - 1) / K) << '\n';
}
```

## 参考資料

- [ABC170 F 公式解説](https://atcoder.jp/contests/abc170/editorial)（1 マスの移動を $1/K$ 回とし、向きを変えるときに切り上げる方法）
- [Dijkstra Algorithm - Algorithms for Competitive Programming](https://cp-algorithms.com/graph/dijkstra.html)（Dijkstra 法の正当性）
