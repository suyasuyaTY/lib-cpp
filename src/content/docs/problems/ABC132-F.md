---
title: ABC132 F - Small Products
problem: https://atcoder.jp/contests/abc132/tasks/abc132_f
problemCategory: sqrt-decomposition
description: 商列挙、区間の圧縮、累積和 DP
uses: [math/floor-ceil-division]
status: verified
---

:::note[問題]
整数 $N,K$ が与えられる. 長さ $K$ の正整数列 $A$ で、すべての $1\le i<K$ について $A_i A_{i+1}\le N$ を満たすものの個数を $10^9+7$ で割った余りを求めよ.

$1\le N\le10^9$, $2\le K\le100$.
:::

## 末尾の値を固定する

$K\ge2$ なので各要素には隣がある. 隣の値は $1$ 以上なので、各要素は $N$ 以下である.

$1$ 以上 $N$ 以下の整数からなる長さ $k$ の条件を満たす列のうち、末尾が $x$ の列の個数を $d_k(x)$ とする.
初期値は $d_1(x)=1$ である. $x$ の直前の値 $y$ は $xy\le N$ を満たすので、

$$
d_{k+1}(x)=\sum_{y=1}^{\lfloor N/x\rfloor}d_k(y).
$$

累積和を使えば各 $x$ の遷移は $O(1)$ になるが、$N$ 個の状態を持つと $O(KN)$ 時間かかる.

## 商が同じ末尾をまとめる

$\lfloor N/x\rfloor$ が等しい $x$ では、直前に置ける値の集合が等しい.
[商が一定の区間の列挙](../../math/floor-ceil-division/#6-商が一定の区間の列挙)を使い、商が一定の極大区間を左から $I_1,\ldots,I_m$ とする.
$I_i$ の右端を $r_i$、商を $q_i$ とし、$r_0=0$ とおく.

$N=10$ の場合、商を並べた列は右端を逆順に並べた列と一致する.

| $i$ | $I_i$ | 右端 $r_i$ | 商 $q_i$ | 直前に使える区間 |
| --- | --- | --- | --- | --- |
| 1 | $[1,1]$ | 1 | 10 | $I_1,\ldots,I_5$ |
| 2 | $[2,2]$ | 2 | 5 | $I_1,\ldots,I_4$ |
| 3 | $[3,3]$ | 3 | 3 | $I_1,\ldots,I_3$ |
| 4 | $[4,5]$ | 5 | 2 | $I_1,I_2$ |
| 5 | $[6,10]$ | 10 | 1 | $I_1$ |

:::note[主張]
任意の $N$ で $q_i=r_{m+1-i}$ が成り立つ.
:::

<details><summary>証明</summary>

商が $q_i$ となる最大の整数は $r_i=\lfloor N/q_i\rfloor$ である.
したがって $x=q_i$ のとき商は $r_i$ となり、すべての右端が商として現れる.
右端も商も相異なる $m$ 個の値を取るので、値の集合は一致する.
$r_i$ は狭義単調増加、$q_i$ は狭義単調減少なので $q_i=r_{m+1-i}$ である.

</details>

## 区間ごとの個数を累積和で更新する

末尾が $I_i$ に属する列の総数を $D_k(i)$、先頭 $j$ 区間の総数を $S_k(j)$ とする.

$$
D_k(i)=\sum_{x\in I_i}d_k(x),\qquad
S_k(j)=\sum_{i=1}^j D_k(i).
$$

末尾を $I_i$ 内の **一つの値** に固定すると、直前の値は $1$ から $q_i=r_{m+1-i}$ まで選べるので、列は $S_k(m+1-i)$ 通りある.
末尾の選び方は $r_i-r_{i-1}$ 通りあるため、

$$
D_1(i)=r_i-r_{i-1},\qquad
D_{k+1}(i)=(r_i-r_{i-1})S_k(m+1-i).
$$

例えば $N=10$ で末尾を $4$ または $5$ にすると、直前の値はどちらも $1,2$ から選べる. よって $D_2(4)=2(1+1)=4$ となる.
入力例 2 の各段階の個数は次のようになる.

| $k$ | $D_k(1)$ | $D_k(2)$ | $D_k(3)$ | $D_k(4)$ | $D_k(5)$ | 合計 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | 1 | 1 | 2 | 5 | 10 |
| 2 | 10 | 5 | 3 | 4 | 5 | 27 |
| 3 | 27 | 22 | 18 | 30 | 50 | 147 |

答えは $S_K(m)$ である. [切り下げ・切り上げと範囲条件 性質 5](../../math/floor-ceil-division/#property-5) より $m=O(\sqrt N)$ なので、時間計算量は $O(K\sqrt N)$、空間計算量は $O(\sqrt N)$ である.

## コード

`width[i]` は $I_{i+1}$ の要素数、`dp[i]` は $D_k(i+1)$ を表す.
`pref[j]` は先頭 $j$ 区間の合計なので、添字 $i$ の遷移には `pref[m - i]` を使う.
累積和を作り終えてから `dp` を上書きする.

```cpp title="ABC132-F.cpp"
using mint = modint1000000007;

int main() {
    int n, k;
    cin >> n >> k;

    vector<mint> width;
    for (int l = 1; l <= n; ) {
        int r = n / (n / l);
        width.push_back(r - l + 1);
        l = r + 1;
    }

    int m = width.size();
    vector<mint> dp = width, pref(m + 1);
    for (int len = 1; len < k; ++len) {
        for (int i = 0; i < m; ++i) {
            pref[i + 1] = pref[i] + dp[i];
        }
        for (int i = 0; i < m; ++i) {
            dp[i] = width[i] * pref[m - i];
        }
    }
    cout << reduce(dp.begin(), dp.end()).val() << '\n';
}
```
