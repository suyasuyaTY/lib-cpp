---
title: ABC246 E - Bishop 2
problem: https://atcoder.jp/contests/abc246/tasks/abc246_e
---
[問題](https://atcoder.jp/contests/abc246/tasks/abc246_e)

:::info[問題]
$N \times N$ の盤面があり、各マスは空（`.`）かポーン（`#`）である.
ビショップは 1 手で、斜め 4 方向のどれか 1 つに 1 マス以上進む. 盤外に出たり、ポーンのあるマスを通過したり、ポーンのあるマスに止まったりはできない.
ビショップをマス $A$ からマス $B$ へ動かす最小の手数を求めよ. 移動できなければ $-1$ を出力せよ.

制約: $2 \le N \le 1500$、$A \ne B$、$A, B$ は空きマス.
:::

## 状態に向きを持たせる

1 手で何マスも進めるので、マスを頂点にして「1 手で行けるマス」に辺を張ると、辺の数が $O(N^3)$ になって間に合わない.

そこで 1 手を「同じ向きに 1 マスずつ進むこと」に分解する. 状態を (マス $p$, 向き $k$) の組にして、「今の手で向き $k$ に進んでいる途中で、マス $p$ にいる」ことを表す. 状態の間には次の 2 種類の移動があり、そのときに増える手数は次のようになる.

| 移動 | 増える手数 |
| --- | --- |
| $(p, k) \to (p + \delta_k, k)$: 同じ手のまま 1 マス進む（$p + \delta_k$ が盤内の空きマスのとき） | $0$ |
| $(p, k) \to (p, k')$: 新しい手を始めて、向きを $k'$ に変える | $1$ |

ここで $\delta_k$ は向き $k$ への 1 マスの移動である.
最初の 1 手の分があるので、4 つの状態 $(A, 0), \dots, (A, 3)$ から手数 $1$ で始め、$(B, k)$ の手数の最小値（4 つの $k$ での最小値）が答えになる.

状態数は $4N^2 \approx 9 \times 10^6$ で、各状態から出る移動は 4 つだけなので、手数の最小値は状態を頂点とするグラフの最短路で求められる.

## 0-1 BFS

辺の重みが $0$ か $1$ しかないので、Dijkstra 法の優先度付きキューを両端キュー（deque）に置き換えた **0-1 BFS** で $O(N^2)$ で解ける.

- deque の先頭から状態 $v$ を取り出し、$v$ から出る辺で距離を更新する.
- 重み $0$ の辺で更新した状態は先頭に、重み $1$ の辺で更新した状態は末尾に入れる.

先頭から取り出した状態の距離を $x$ とすると、deque に入っている状態の距離は先頭から順に $x, \dots, x, x + 1, \dots, x + 1$ と並んでいる. 重み $0$ の辺の先（距離 $x$）を先頭に、重み $1$ の辺の先（距離 $x + 1$）を末尾に入れても、この並びは崩れない. したがって deque の先頭は常に距離が最小の状態で、Dijkstra 法と同じ順に状態を確定できる.

始点が 4 つあるが、どれも距離 $1$ なので、最初にすべて deque に入れておけばよい.

## コード

状態 (マス $(x, y)$, 向き $k$) を整数 $4(xN + y) + k$ で表し、辺は隣接リストを作らずに取り出したときにその場で列挙する.
距離が更新されて古くなった状態を取り出しても、今の `dist` を使って処理するので答えは変わらない.

```cpp title="abc246_e.cpp"
int main() {
    int N;
    cin >> N;
    int ax, ay, bx, by;
    cin >> ax >> ay >> bx >> by;
    --ax, --ay, --bx, --by;
    vector<string> S(N);
    for (auto &s : S) cin >> s;

    constexpr int dx[] = {1, 1, -1, -1}, dy[] = {1, -1, 1, -1};
    constexpr int INF = 1e9;
    // dist[(x * N + y) * 4 + k]: 向き k に進む手の途中でマス (x, y) にいるときの手数
    vector<int> dist(N * N * 4, INF);
    deque<int> dq;
    for (int k = 0; k < 4; ++k) {
        dist[(ax * N + ay) * 4 + k] = 1;
        dq.push_back((ax * N + ay) * 4 + k);
    }
    while (!dq.empty()) {
        int v = dq.front();
        dq.pop_front();
        int x = v / 4 / N, y = v / 4 % N, k = v % 4, d = dist[v];
        // 同じ手のまま 1 マス進む（重み 0）
        int nx = x + dx[k], ny = y + dy[k];
        if (0 <= nx && nx < N && 0 <= ny && ny < N && S[nx][ny] == '.') {
            int u = (nx * N + ny) * 4 + k;
            if (d < dist[u]) {
                dist[u] = d;
                dq.push_front(u);
            }
        }
        // 新しい手を始めて向きを変える（重み 1）
        for (int k2 = 0; k2 < 4; ++k2) {
            int u = (x * N + y) * 4 + k2;
            if (d + 1 < dist[u]) {
                dist[u] = d + 1;
                dq.push_back(u);
            }
        }
    }
    int ans = INF;
    for (int k = 0; k < 4; ++k) ans = min(ans, dist[(bx * N + by) * 4 + k]);
    cout << (ans == INF ? -1 : ans) << '\n';
}
```

## 参考資料

- [0-1 BFS - Algorithms for Competitive Programming](https://cp-algorithms.com/graph/01_bfs.html)（0-1 BFS）
- [01-BFSのちょっと丁寧な解説 - ARMERIA](https://betrue12.hateblo.jp/entry/2018/12/08/000020)（deque の中の距離が $x, x + 1$ だけになることの説明）
