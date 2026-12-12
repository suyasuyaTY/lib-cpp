---
title: ABC436 G - Linear Inequation
description: 線形不等式を満たす非負整数列を桁 DP と畳み込みで数える
problemCategory: digit-dp
problem: https://atcoder.jp/contests/abc436/tasks/abc436_g
uses: [dp/knapsack, dp/lsb-first-digit-dp, fps/convolution]
---
[問題](https://atcoder.jp/contests/abc436/tasks/abc436_g)

:::info[問題]
正整数列 $A$ と正整数 $M$ が与えられる. $\sum_{i=1}^N A_i x_i\le M$ を満たす非負整数列 $X$ の個数を $998244353$ で割った余りを求めよ.

$1\le N\le 100$、$1\le A_i\le 100$、$1\le M\le 10^{18}$.
:::

## 最下位 bit の寄与を前計算する

上限が $m$ のときの答えを $f(m)$ とする. $x_i=2q_i+r_i$（$r_i\in\{0,1\}$）とおくと、$s=\sum_i A_i r_i$ を決めた後の上限は $\lfloor(m-s)/2\rfloor$ になる.

$K=\sum_i A_i\le 10^4$ とし、寄与が $s$ となる bit 列の個数を $g[s]$ とおく. $g[0]=1$ から始め、各 $A_i$ を選ぶかどうかの部分和 DP で $g$ を求める. $m>0$ について

$$
f(m)=\sum_{s=0}^{K}g[s]f\left(\left\lfloor\frac{m-s}{2}\right\rfloor\right)
$$

が成り立つ. $f(0)=1$、$m<0$ なら $f(m)=0$ である.

## 上限の差と寄与を畳み込む

$M$ を右シフトした値を $B$ とし、答えを $\sum_{d=0}^K dp[d]f(B-d)$ と表す. 初期状態は $B=M$、$dp[0]=1$ である.

$B=2B'+b$（$b\in\{0,1\}$）とおくと、上限は

$$
\left\lfloor\frac{B-d-s}{2}\right\rfloor
=B'-\left\lfloor\frac{d+s+1-b}{2}\right\rfloor
$$

に変わる. $d$ と $s$ を全探索すると 1 桁に $O(K^2)$ 時間かかるが、必要なのは和 $u=d+s$ ごとの個数だけである. [畳み込み](../../fps/convolution/)で $H[u]=\sum_{d+s=u}dp[d]g[s]$ を求めると、

$$
\mathrm{next}\left[\left\lfloor\frac{u+1-b}{2}\right\rfloor\right]
\mathrel{+}=H[u]
$$

と更新できる. $0\le u\le 2K$ なので更新先は $0$ 以上 $K$ 以下に収まる.
$B=0$ で $f(-d)$ が非零になるのは $d=0$ の場合だけなので、答えは $dp[0]$ である.

計算量は前計算が $O(NK)$、桁 DP が $O(K\log(K+1)\log(M+1))$、空間計算量は $O(K)$.

## コード

変数 `m` に $B$ を持つ. 畳み込み結果 `h` を作ってから `dp` を空にし、同じ添字に移る項を足し合わせる.

```cpp title="ABC436-G.cpp"
using mint = modint998244353;

int main() {
    int n;
    ll m;
    cin >> n >> m;
    vector<int> a(n);
    int k = 0;
    for (int &x : a) {
        cin >> x;
        k += x;
    }

    vector<mint> g(k + 1), dp(k + 1);
    g[0] = dp[0] = 1;
    for (int x : a) {
        for (int s = k; s >= x; --s) g[s] += g[s - x];
    }

    while (m > 0) {
        int b = m & 1;
        auto h = convolution(dp, g);
        ranges::fill(dp, mint(0));
        for (int u = 0; u <= 2 * k; ++u) {
            dp[(u + 1 - b) / 2] += h[u];
        }
        m >>= 1;
    }
    cout << dp[0].val() << '\n';
}
```
