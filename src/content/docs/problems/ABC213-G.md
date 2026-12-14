---
title: ABC213 G - Connectivity 2
description: 頂点 1 と各頂点が連結になる辺の選び方を数える
problem: https://atcoder.jp/contests/abc213/tasks/abc213_g
problemCategory: graph-counting
uses: [bitwise/connected-components-dp]
---

:::info[問題]
$N$ 頂点 $M$ 辺の単純無向グラフ $G$ が与えられる. 辺の部分集合を選んで残す $2^M$ 通りのうち, 頂点 $1$ と $k$ が連結になる選び方の個数を $998244353$ で割った余りを $k=2,\ldots,N$ について求めよ.

$2\le N\le 17$, $0\le M\le N(N-1)/2$. 各辺は $1\le a_i<b_i\le N$ を満たし, 端点の組は相異なる.
:::

## 頂点 1 を含む連結成分を固定する

頂点集合 $S$ の内部にある辺の本数を $m(S)$ とする. 各辺を独立に残すか決められるので, $S$ 上のグラフの総数は $f(S)=2^{m(S)}$ となる.
同じサイズの集合でも $m(S)$ は異なるため, $S$ をビットマスクで持つ.

$1\in S$ について, $S$ 上で連結になる選び方を $g(S)$ とする.
頂点 $1$ の連結成分が真部分集合 $T$ になる場合を総数から引くと

$$
g(S)=f(S)-\sum_{1\in T\subsetneq S}g(T)f(S\setminus T).
$$

$T$ と $S\setminus T$ を結ぶ辺はすべて削除する 1 通りしかない.

## 全頂点での答えに戻す

全頂点集合を $V$ とする. 頂点 $1$ の連結成分がちょうど $S$ になる選び方は $g(S)f(V\setminus S)$ 通りある.
$S$ に含まれるすべての $k\ne 1$ の答えに同じ値を足せばよい.

## コード

頂点 $v$ に下から $v-1$ 番目のビットを割り当てる. `adj[v]` は 0 始まりの頂点番号で持つ隣接集合とする.
$S$ から最下位ビットの頂点を外した集合を $R$ とすると, 新たに選べる辺は外した頂点と $R$ の間の辺だけなので, $f(R)$ から $f(S)$ を求められる.

`g` の計算では奇数の `s` だけを調べる. 頂点 $1$ を含まない空でない部分集合 $U=S\setminus T$ を `s ^ 1` の部分集合として列挙する.
時間計算量は $O(3^N+N2^N)$, 空間計算量は $O(2^N)$.

```cpp title="ABC213-G.cpp"
int main() {
    using mint = modint998244353;
    int n, m;
    cin >> n >> m;
    vector<int> adj(n);
    for (int i = 0; i < m; ++i) {
        int a, b;
        cin >> a >> b;
        --a;
        --b;
        adj[a] |= 1 << b;
        adj[b] |= 1 << a;
    }
    int full = (1 << n) - 1;
    vector<mint> f(full + 1), g(full + 1), ans(n);
    f[0] = 1;
    for (int s = 1; s <= full; ++s) {
        int v = countr_zero(unsigned(s));
        int r = s & (s - 1);
        f[s] = f[r] * (1 << popcount(unsigned(adj[v] & r)));
    }
    for (int s = 1; s <= full; s += 2) {
        g[s] = f[s];
        int mask = s ^ 1;
        for (int u = mask; u; u = (u - 1) & mask)
            g[s] -= g[s ^ u] * f[u];
        mint ways = g[s] * f[full ^ s];
        for (int k = 1; k < n; ++k)
            if (s >> k & 1) ans[k] += ways;
    }
    for (int k = 1; k < n; ++k) cout << ans[k].val() << '\n';
}
```
