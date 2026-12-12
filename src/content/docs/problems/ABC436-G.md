---
title: ABC436 G - Linear Inequation
description: 下位桁からの桁 DP の k 桁目から k+1 桁目への遷移を畳み込みでまとめる
problemCategory: digit-dp
problem: https://atcoder.jp/contests/abc436/tasks/abc436_g
uses: [dp/knapsack, dp/lsb-first-digit-dp, fps/convolution]
---
:::info[問題]
正整数列 $A$ と正整数 $M$ が与えられる. $\sum_{i=1}^N A_i x_i\le M$ を満たす非負整数列 $X$ の個数を $998244353$ で割った余りを求めよ.

$1\le N\le 100$、$1\le A_i\le 100$、$1\le M\le 10^{18}$.
:::

## 下位桁からの桁 DP の状態

[下位桁からの桁 DP](../../dp/lsb-first-digit-dp/) の不等式の場合をそのまま使う. 記号も記事に合わせる.

- $K=\sum_i A_i$、$B_k=\lfloor M/2^k\rfloor$ とする.
- $g[s]$: 1 桁ぶんの bit $r_1,\ldots,r_N\in\{0,1\}$ のうち、寄与 $\sum_i A_ir_i$ が $s$ になるものの個数（$0\le s\le K$）. 係数 $A_i$ は桁によらないので、[ナップサック DP](../../dp/knapsack/) で $O(NK)$ 時間で一度だけ求める.
- $dp_k[d]$: 各 $x_i$ の下位 $k$ 桁の決め方のうち、上位桁に課す条件が $\sum_i A_i\lfloor x_i/2^k\rfloor\le B_k-d$ となるものの個数.

記事の主張 4.1 より $0\le d\le K$ の範囲だけ持てばよい. 初期状態は $B_0=M$ なので $dp_0[0]=1$、他は $0$ である.

## $k\to k+1$ の遷移

$M$ の第 $k$ bit を $b$ とすると $B_k=2B_{k+1}+b$ である. $dp_k[d]$ で数えた決め方に、第 $k$ bit の寄与が $s$ となる bit の選び方を付け加える. $u=d+s$ とおくと、上位桁に課す条件は

$$
\left\lfloor\frac{B_k-u}{2}\right\rfloor
=B_{k+1}-\left\lceil\frac{u-b}{2}\right\rceil
$$

以下となる. 不等式なので偶奇によらず遷移でき、遷移先は $u$ だけで決まる. よって

$$
H[u]=\sum_{d+s=u}dp_k[d]\,g[s]\qquad(0\le u\le 2K)
$$

を[畳み込み](../../fps/convolution/)で求め、

$$
dp_{k+1}\left[\left\lceil\frac{u-b}{2}\right\rceil\right]\mathrel{+}=H[u]
$$

と更新する. $-1\le u-b\le 2K$ なので、遷移先は $0$ 以上 $K$ 以下に収まる.

例えば $b=1$ のとき、$u=0$ は $\lceil -1/2\rceil=0$ へ、$u=1,2$ は $1$ へ、$u=3,4$ は $2$ へ移る. $b=0$ のときは $u=0$ が $0$ へ、$u=1,2$ が $1$ へ移る.

## 答え

$B_k=0$ になったら終える. 上位桁に課す条件は $\sum_i A_i\lfloor x_i/2^k\rfloor\le -d$ で、満たせるのは $d=0$ で上位桁が全て $0$ の場合だけなので、答えは $dp_k[0]$ である.

桁数は $O(\log M)$ で、1 桁の遷移は畳み込みで $O(K\log K)$ 時間かかる. 全体で $O(NK+K\log K\log M)$ 時間、$O(K)$ 空間である.

## コード

変数 `m` に $B_k$ を持ち、`dp` を $dp_k$ から $dp_{k+1}$ に書き換えるたびに `m` を 1 bit 右シフトする. 畳み込み結果 `h` を作ってから `dp` を $0$ で埋め、`h[u]` を遷移先に足す. $u-b\ge -1$ なので、$\lceil(u-b)/2\rceil$ は `(u + 1 - b) / 2` で計算できる.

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
