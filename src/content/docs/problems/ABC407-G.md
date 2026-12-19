---
title: ABC407 G - Domino Covering SUM
description: 最小費用流、重み付き二部マッチング
problem: https://atcoder.jp/contests/abc407/tasks/abc407_g
problemCategory: flow
uses: [flow/bipartite-matching, flow/min-cost-flow]
status: verified
---
:::note[問題]
$H$ 行 $W$ 列のマス目が与えられる. マス $(i,j)$ には整数 $A_{i,j}$ が書かれている.
上下左右に隣り合う $2$ マスを覆うドミノを、どのマスも重複して覆わないように $0$ 個以上置く.

ドミノで覆われていないマスに書かれた整数の和の最大値を求めよ.

$1\le H,W$、$HW\le 2000$、$-10^{12}\le A_{i,j}\le 10^{12}$.
:::

## ドミノで覆う値の和を最小化する

全マスの値の和を $S$、マス $u$ の値を $A_u$ とする.
ドミノでマス $u,v$ を覆うと、スコアから $A_u+A_v$ が引かれる.
例えば値が $-5,2$ の隣接マスを覆うと、スコアは $3$ 増える.

$i+j$ が偶数のマスを黒、奇数のマスを白に塗る. 隣り合うマスは必ず黒と白の組なので、ドミノの置き方は隣接する黒マスと白マスを結んだグラフの[二部マッチング](../../flow/bipartite-matching/)に対応する.

マッチングを $M$ とすると、スコアは

$$
S-\sum_{(u,v)\in M}(A_u+A_v)
$$

となる. 辺の重みを $A_u+A_v$ として、空のマッチングも含めて重みの総和を最小化すればよい.

## ドミノの個数を自由に選ぶ

最小費用流のグラフで経路 $s\to u\to v\to t$ に $1$ 流す操作を、黒マス $u$ と白マス $v$ にドミノを置く操作に対応させる.

ドミノは最大でも $F=\lfloor HW/2\rfloor$ 個しか置けない. 流量を $F$ に固定し、ドミノを置かない分は直通辺 $s\to t$ に流す.
例えば $F=3$ でドミノを $1$ 個だけ置くなら、直通辺に $2$ 流す.

AC Library の `mcf_graph` では辺のコストを非負にする必要がある. [最小費用流 5.1 節](../../flow/min-cost-flow/#51-道ごとの加算額をそろえる)の方法で、どの道でも加算額が等しくなるようにする.
$A_u+A_v\ge -2\times 10^{12}$ より、$C=2\times 10^{12}$ をドミノを置く場合と置かない場合の両方に加える.

| 辺 | 容量 | コスト |
| --- | --- | --- |
| $s\to u$（黒マス $u$） | $1$ | $0$ |
| $u\to v$（隣り合う黒マス $u$ と白マス $v$） | $1$ | $C+A_u+A_v$ |
| $v\to t$（白マス $v$） | $1$ | $0$ |
| $s\to t$ | $F$ | $C$ |

$s\to u$ と $v\to t$ の容量が $1$ なので、整数フローで流量が $1$ の辺 $u\to v$ はマッチングをなす.
逆に、任意のマッチング $M$ に対し、各辺に対応する経路に $1$ ずつ、直通辺に $F-|M|$ 流せる.

総費用は

$$
\begin{aligned}
\sum_{(u,v)\in M}(C+A_u+A_v)+(F-|M|)C
&=FC+\sum_{(u,v)\in M}(A_u+A_v).
\end{aligned}
$$

加算分 $FC$ は $|M|$ によらず一定なので、最小費用を $D$ とすると答えは $S+FC-D$ である.

## コード

行と列は $0$ 始まりとし、マス $(i,j)$ の頂点番号を $iW+j$ とする. 黒マスからだけ上下左右を調べ、隣接する組ごとに辺を $1$ 本張る.
容量は `int`、コストとスコアは `ll` で持つ.

頂点数と辺数はともに $O(HW)$、流量は $O(HW)$ なので、時間計算量は $O((HW)^2\log(HW))$、空間計算量は $O(HW)$ である.

```cpp title="ABC407-G.cpp"
int main() {
    int h, w;
    cin >> h >> w;
    int n = h * w;
    vector<ll> a(n);
    ll sum = 0;
    for (ll& x : a) {
        cin >> x;
        sum += x;
    }

    constexpr ll C = 2'000'000'000'000LL;
    int s = n, t = n + 1, f = n / 2;
    atcoder::mcf_graph<int, ll> g(n + 2);
    g.add_edge(s, t, f, C);
    for (int i = 0; i < h; ++i) {
        for (int j = 0; j < w; ++j) {
            int u = i * w + j;
            if ((i + j) % 2 == 1) {
                g.add_edge(u, t, 1, 0);
                continue;
            }
            g.add_edge(s, u, 1, 0);
            for (int k = 0; k < 4; ++k) {
                int x = i + dx[k], y = j + dy[k];
                if (x < 0 || x >= h || y < 0 || y >= w) continue;
                int v = x * w + y;
                g.add_edge(u, v, 1, C + a[u] + a[v]);
            }
        }
    }

    ll cost = g.flow(s, t, f).second;
    cout << sum + C * f - cost << '\n';
}
```
