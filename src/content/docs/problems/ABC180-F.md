---
title: ABC180 F - Unbranched
description: 次数が 2 以下で最大連結成分のサイズが L の多重グラフを数える
problem: https://atcoder.jp/contests/abc180/tasks/abc180_f
problemCategory: graph-counting
---

:::info[問題]
頂点にラベルがあり, 辺にラベルがない $N$ 頂点 $M$ 辺の無向グラフを考える. 自己ループは禁止し, 多重辺は許す.
全頂点の次数が $2$ 以下で, 最大の連結成分の頂点数がちょうど $L$ であるグラフの個数を $10^9+7$ で割った余りを求めよ.

$2\le N\le 300$, $1\le M\le N$, $1\le L\le N$.
:::

## 連結成分の形を数える

次数が $2$ 以下なので, 孤立点を除く各成分は端点から一本道をたどれるパスか, 全頂点の次数が $2$ の閉路になる.
頂点集合を固定し, 頂点数を $k$ とする.

| 形 | 辺数 | 個数 |
| --- | --- | --- |
| 孤立点 ($k=1$) | $0$ | $1$ |
| パス ($k\ge 2$) | $k-1$ | $k!/2$ |
| 二重辺 ($k=2$) | $2$ | $1$ |
| 閉路 ($k\ge 3$) | $k$ | $(k-1)!/2$ |

パスは頂点の順列を逆順にしても同じ辺集合になる. 閉路では始点も自由に選べるので $k!/(2k)$ 通りになる.
二重辺では始点を固定すると進む向きを変えても頂点列が変わらないため, $2$ で割らない.

## 最小ラベルの頂点を含む成分を選ぶ

連結成分のサイズの上限を $B$ とする. 固定した $i$ 頂点上で辺数が $j$ のグラフの個数を $D_B(i,j)$ とおく.
ラベルを付け替えても条件は変わらないので, 頂点集合の情報は $i$ だけで足りる.

最小ラベルの頂点を含む成分のサイズを $k$ とすると, 同じ成分に入る $k-1$ 頂点の選び方は $\binom{i-1}{k-1}$ 通り.
表の各行の辺数を $e$, 個数を $w$ として, $1\le k\le\min(i,B)$ かつ $e\le j$ の各形について

$$
D_B(i,j)\mathrel{+}=\binom{i-1}{k-1}wD_B(i-k,j-e).
$$

最小ラベルの頂点を含む成分は一意に決まるので, 成分の並べ方による重複はない.
初期値は $D_B(0,0)=1$ とし, 答えは $D_L(N,M)-D_{L-1}(N,M)$ となる.

## コード

`dp[i][j]` に $D_B(i,j)$ を持ち, 孤立点をサイズ $1$ のパス, 二重辺をサイズ $2$ の閉路として扱う.
`path`, `cycle` には頂点の選び方も掛けておく. 上限が $0$ なら空グラフだけが初期値として残る.
時間計算量は $O(N^2+NML)$, 空間計算量は $O(N^2+NM)$.

```cpp title="ABC180-F.cpp"
int main() {
    using mint = modint1000000007;
    int n, m, l;
    cin >> n >> m >> l;
    vector c(n + 1, vector<mint>(n + 1));
    vector<mint> fact(n + 1, 1);
    c[0][0] = 1;
    for (int i = 1; i <= n; ++i) {
        fact[i] = fact[i - 1] * i;
        c[i][0] = 1;
        for (int k = 1; k <= i; ++k)
            c[i][k] = c[i - 1][k - 1] + c[i - 1][k];
    }
    auto solve = [&](int b) {
        vector dp(n + 1, vector<mint>(m + 1));
        dp[0][0] = 1;
        for (int i = 1; i <= n; ++i) {
            for (int k = 1; k <= min(i, b); ++k) {
                mint ways = c[i - 1][k - 1];
                mint path = ways * (k == 1 ? mint(1) : fact[k] / 2);
                mint cycle = ways * (k == 2 ? mint(1) : fact[k - 1] / 2);
                for (int j = k - 1; j <= m; ++j) {
                    dp[i][j] += path * dp[i - k][j - k + 1];
                    if (k >= 2 && j >= k)
                        dp[i][j] += cycle * dp[i - k][j - k];
                }
            }
        }
        return dp[n][m];
    };
    cout << (solve(l) - solve(l - 1)).val() << '\n';
}
```
