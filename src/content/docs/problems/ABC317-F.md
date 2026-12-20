---
title: ABC317 F - Nim
description: 3 数の XOR が 0 になる bit の組だけを列挙し、上限との大小と剰余を桁 DP で管理する.
problemCategory: digit-dp
problem: https://atcoder.jp/contests/abc317/tasks/abc317_f
status: unverified
---
:::note[問題]
正整数 $N,A_1,A_2,A_3$ が与えられる.
各 $i$ について $1\le X_i\le N$ かつ $A_i\mid X_i$ を満たし、$X_1\oplus X_2\oplus X_3=0$ となる順序付き三つ組 $(X_1,X_2,X_3)$ の個数を $998244353$ で割った余りを求めよ.

$1\le N\le 10^{18}$、$1\le A_i\le 10$.
:::

## 3 数の同じ桁を一度に決める

まず $X_i=0$ も許して数える. $N$ と各 $X_i$ を先頭に $0$ を補った 60 bit の整数として、上位桁から順に決める.

XOR には繰り上がりがない. 各桁で $X_1,X_2,X_3$ に書き込む bit を $b_1,b_2,b_3$ とすると、$b_3=b_1\oplus b_2$ が必要十分なので、候補は

$$
(b_1,b_2,b_3)\in\{(0,0,0),(0,1,1),(1,0,1),(1,1,0)\}
$$

の 4 通りに絞れる. **XOR の条件は各桁で完結する**ので、次の桁には上限と倍数の判定に必要な情報だけを渡す.

## 上限との大小と剰余を持つ

決めた桁を整数として読んだ値を $P_i$、$N$ の同じ桁数の接頭辞を $Q$ とする.
$P_i\le Q$ を保ちながら、$P_i<Q$ である添字の集合 $S$ と、$r_i=P_i\bmod A_i$ を状態に持つ.
初期状態は $S=\varnothing$、$r_1=r_2=r_3=0$ の 1 通り.

$N$ の次の bit を $d$ とする. $P_i$ と $Q$ はそれぞれ $2P_i+b_i$ と $2Q+d$ に変わる.

- $i\in S$ なら $2P_i+b_i\le 2Q-1$ なので、$b_i$ は自由に選べる.
- $i\notin S$ なら $P_i=Q$ なので、$b_i>d$ の候補を捨て、$b_i<d$ なら $i$ を $S$ に加える.

採用した候補ごとに $r_i$ を $(2r_i+b_i)\bmod A_i$ に更新し、遷移先に通り数を加える.
全桁を決めたら、$r_1=r_2=r_3=0$ の通り数をすべての $S$ について足す.

## 0 を含む組を除く

$X_1=0$ なら XOR の条件から $X_2=X_3$ となる. 共通の値が正なら、$N$ 以下の $\operatorname{lcm}(A_2,A_3)$ の正の倍数を選べばよい.
また、2 数が $0$ なら 3 数とも $0$ になる.

したがって、全成分が $0$ の 1 通りと、ちょうど 1 成分が $0$ の場合を合わせて

$$
1+\sum_{1\le i<j\le 3}
\left\lfloor\frac{N}{\operatorname{lcm}(A_i,A_j)}\right\rfloor
$$

を引けばよい. 各 $X_i$ に $1$ の bit が現れたかを DP で管理する必要はない.

## コード

`dp[s][x][y][z]` は集合 $S$ を表すマスクが `s`、剰余が $(x,y,z)$ の通り数.
`s` と候補 `bits` の下位 3 bit は下位から順に $X_1,X_2,X_3$ に対応する.
$d=0$ なら `bits` の立っている bit がすべて `s` に含まれる必要があり、$d=1$ なら `bits` の立っていない bit を `s` に加える.

各桁で $8A_1A_2A_3$ 状態から 4 通りを試す. DP の時間計算量は $O(A_1A_2A_3\log(N+1))$、空間計算量は 2 層分の $O(A_1A_2A_3)$.

```cpp title="ABC317-F.cpp"
int main() {
    using mint = atcoder::modint998244353;
    ll n;
    int a, b, c;
    cin >> n >> a >> b >> c;

    using Table = mint[8][10][10][10];
    Table dp{};
    dp[0][0][0][0] = 1;
    for (int k = 59; k >= 0; --k) {
        int d = n >> k & 1;
        Table ndp{};
        for (int s = 0; s < 8; ++s) {
            for (int bits : {0, 3, 5, 6}) {
                if (!d && (bits & ~s)) continue;
                int t = d ? (s | (7 ^ bits)) : s;
                for (int x = 0; x < a; ++x) {
                    int nx = (2 * x + (bits & 1)) % a;
                    for (int y = 0; y < b; ++y) {
                        int ny = (2 * y + (bits >> 1 & 1)) % b;
                        for (int z = 0; z < c; ++z) {
                            int nz = (2 * z + (bits >> 2)) % c;
                            ndp[t][nx][ny][nz] += dp[s][x][y][z];
                        }
                    }
                }
            }
        }
        ranges::swap(dp, ndp);
    }

    mint ans = 0;
    for (int s = 0; s < 8; ++s) ans += dp[s][0][0][0];
    ans -= 1;
    ans -= n / lcm(a, b);
    ans -= n / lcm(b, c);
    ans -= n / lcm(c, a);
    cout << ans.val() << '\n';
}
```
