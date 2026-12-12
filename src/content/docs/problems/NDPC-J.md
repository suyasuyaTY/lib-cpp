---
title: NDPC J - 個数と総和
description: 個数と重み付き総和の繰り上がりを同時に持つ桁 DP
problemCategory: digit-dp
problem: https://atcoder.jp/contests/ndpc/tasks/ndpc2026_j
uses: [dp/knapsack, dp/lsb-first-digit-dp]
---
[問題](https://atcoder.jp/contests/ndpc/tasks/ndpc2026_j)

:::info[問題]
正整数列 $A$ と正整数 $S,T$ が与えられる. $\sum_i c_i=S$、$\sum_i A_i c_i=T$ を同時に満たす非負整数列 $C$ の個数を $998244353$ で割った余りを求めよ.

$1\le N\le 20$、$1\le S,T\le 10^{18}$、$1\le A_i\le 200$、$\sum_i A_i\le 200$.
:::

## 2 つの繰り上がりを持つ

各 $c_i$ の第 $k$ bit を $1$ にすると、個数の和には $2^k$、重み付き総和には $A_i 2^k$ が加わる. 個数と総和を別々に数えると、同じ添字 $i$ を選んだかどうかが分からなくなる.

下位 $k$ 桁がそれぞれ $S,T$ と一致し、第 $k$ 桁への繰り上がりが $s,t$ となる決め方の数を $dp[s][t]$ とする. 初期状態は $dp[0][0]=1$ である.

第 $k$ bit が $1$ となる添字集合を $B$ とし、$x=|B|$、$y=\sum_{i\in B}A_i$ とおく. 第 $k$ 桁の合計は $u=s+x$、$v=t+y$ になる.
$S,T$ の第 $k$ bit を $b_S,b_T$ とすると、必要な条件は

$$
u\equiv b_S\pmod 2,\qquad v\equiv b_T\pmod 2.
$$

条件を満たすとき、次の繰り上がりは $(\lfloor u/2\rfloor,\lfloor v/2\rfloor)$ である.
$K=\sum_i A_i$ とおく. $x\le N$、$y\le K$ なので、$s\le N$、$t\le K$ なら次の繰り上がりも同じ範囲に収まる.

## 集合の選び方をナップサック DP で加える

$D[u][v]$ を第 $k$ 桁の合計が $(u,v)$ になる決め方の数とする. $D$ を $dp$ で初期化し、添字 $i$ ごとに

$$
D[u+1][v+A_i]\mathrel{+}=D[u][v]
$$

と更新する. $u$ を降順に走査すると、添字 $i$ を重複して選ばずに済む. 全添字を処理した後は、偶奇の合う要素だけを取り出す.

$$
\mathrm{next}[s][t]=D[2s+b_S][2t+b_T]
$$

$S,T$ の全桁を処理した時点で、繰り上がりが両方とも $0$ なら両式が成立する. $c_i\le S$ なので、$S,T$ の桁数を超える位置に $1$ を立てる必要はない.

1 桁につき $O(NK)$ 要素の配列を $N$ 回更新する. 時間計算量は $O(N^2K\log(1+\max(S,T)))$、空間計算量は $O(NK)$.

## コード

`s` と `t` は入力の $S,T$ を毎回右シフトした値とする. 作業配列 `d` は合計の最大値 $(2N,2K)$ より各方向に 1 マス広く取り、奇数の添字 $2N+1,2K+1$ も $0$ として読めるようにする.

```cpp title="NDPC-J.cpp"
using mint = modint998244353;

int main() {
    int n;
    ll s, t;
    cin >> n >> s >> t;
    vector<int> a(n);
    int k = 0;
    for (int &x : a) {
        cin >> x;
        k += x;
    }

    vector dp(n + 1, vector<mint>(k + 1));
    dp[0][0] = 1;
    while (s || t) {
        vector d(2 * n + 2, vector<mint>(2 * k + 2));
        for (int i = 0; i <= n; ++i) {
            ranges::copy(dp[i], d[i].begin());
        }
        for (int x : a) {
            for (int u = 2 * n - 1; u >= 0; --u) {
                for (int v = 0; v <= 2 * k - x; ++v) {
                    d[u + 1][v + x] += d[u][v];
                }
            }
        }
        for (int i = 0; i <= n; ++i) {
            for (int j = 0; j <= k; ++j) {
                dp[i][j] = d[2 * i + (s & 1)][2 * j + (t & 1)];
            }
        }
        s >>= 1;
        t >>= 1;
    }
    cout << dp[0][0].val() << '\n';
}
```
