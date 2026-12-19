---
title: ABC462 G - Completely Wrong
description: 包除原理、母関数、畳み込み
problem: https://atcoder.jp/contests/abc462/tasks/abc462_g
problemCategory: probability
uses: [math/inclusion-exclusion, fps/convolution, fps/formal-power-series]
status: unverified
---
:::note[問題]
箱に番号 $1,\dots,N$ のボールがあり、ボール $i$ の色は $C_i$ である.
$k=1,\dots,N$ の順に、箱からボールを一様ランダムに $1$ 個取り出して捨て、取り出したボールの色が $G_k$ なら $1$ 点を得る.

合計得点が $0$ 点となる確率を $998244353$ を法として求めよ.

$1\le N\le 2\times 10^5$、$1\le C_i,G_k\le N$.
:::

## 得点する回を指定して包除原理を使う

同じ色のボールも番号で区別すると、取り出す順番は $N!$ 通りあり、どの順番も確率は $1/N!$ である.

全ての回で得点を避けようとすると、ある回にどの色を使うかが別の回の選択肢に影響する.
一方、**指定した回で必ず得点する**という条件なら、各回に使う色は $G_k$ に決まる.
指定していない回では得点してもよいので、ボールを自由に並べられる.

$r$ 回を選んで印を付け、印を付けた全ての回で得点するようにボールを並べる方法の数を $F_r$ とする.
印の付け方も区別する. 例えば $3$ 回得点する並べ方は、得点した $3$ 回のうち $2$ 回に印を付けるたびに $F_2$ で数えるので、$\binom{3}{2}=3$ 回数えられる.

:::note[主張]
合計得点が $0$ 点となる並べ方の数は、[包除原理 性質 3](../../math/inclusion-exclusion/#property-3) で $K=0$ として

$$
\sum_{r=0}^N(-1)^r F_r
$$

である.
:::

<details><summary>証明</summary>

合計得点が $s$ 点の並べ方を $1$ つ固定する. 得点した $s$ 回から印を付ける $r$ 回を選べるので、固定した並べ方の寄与は

$$
\sum_{r=0}^s(-1)^r\binom{s}{r}
$$

となる. $s=0$ なら $r=0$ の項だけで $1$、$s\ge 1$ なら二項定理より $(1-1)^s=0$ である.

</details>

## 色ごとに印を付けてボールを割り当てる

色 $c$ のボールの個数を $a_c$、$G_k=c$ となる回の個数を $b_c$ とする.
色 $c$ での得点を $j$ 回分指定するには、次の手順で印を付けてボールを割り当てる.

1. $G_k=c$ となる $b_c$ 回から印を付ける $j$ 回を選ぶ. $\binom{b_c}{j}$ 通り.
2. 色 $c$ のボール $a_c$ 個から使う $j$ 個を選ぶ. $\binom{a_c}{j}$ 通り.
3. 印を付けた $j$ 回に、選んだ $j$ 個を並べる. $j!$ 通り.

例えば $a_c=2,b_c=3,j=2$ なら、印の付け方が $3$ 通り、ボールの順番が $2$ 通りで、合計 $6$ 通りある.

色が異なれば、印を付けられる回も使えるボールも重複しない.
色ごとに独立に選べるので、印の個数を指数に持つ多項式

$$
P_c(x)=\sum_{j=0}^{\min(a_c,b_c)}
\binom{b_c}{j}\binom{a_c}{j}j!\,x^j
$$

を作り、積 $P(x)=\prod_{c=1}^N P_c(x)$ を考える.
積を展開すると、各色で選んだ印の個数の和が $x$ の指数になる.
従って $p_r=[x^r]P(x)$ は、合計 $r$ 回に印を付け、印を付けた回にボールを割り当てる方法の数である.

印のない $N-r$ 回には未使用の $N-r$ 個を任意の順に並べられるので、$F_r=p_r(N-r)!$ となる.
よって求める確率は

$$
\frac{1}{N!}\sum_{r=0}^N(-1)^r p_r(N-r)!
$$

である.

## 入力例 1

$C=(1,2,3)$、$G=(1,1,2)$ のとき、色 $1$ のボールは $1$ 個なので、$1$ 回目と $2$ 回目の両方に印を付けることはできない.
色 $2$ では $3$ 回目だけに印を付けられ、色 $3$ では印を付けられない.

$$
P(x)=\underbrace{(1+2x)}_{P_1(x)}
     \underbrace{(1+x)}_{P_2(x)}
     \underbrace{1}_{P_3(x)}
     =1+3x+2x^2.
$$

例えばボールを $(1,3,2)$ の順に取り出すと、$1$ 回目と $3$ 回目に得点する.
印を付ける回の集合は $\varnothing,\{1\},\{3\},\{1,3\}$ の $4$ 通りなので、並べ方 $(1,3,2)$ の寄与は $1-2+1=0$ となる.

全ての並べ方をまとめると、求める確率は

$$
\frac{1\cdot 3!-3\cdot 2!+2\cdot 1!}{3!}=\frac13
$$

となる.

## コード

色は $1$ 始まりとし、`prod(l, r)` は $l\le c<r$ を満たす色の多項式の積を係数列で返す.
各色の係数は階乗と逆階乗を前計算し、$\binom{b_c}{j}\binom{a_c}{j}j!=\binom{b_c}{j}a_c!/(a_c-j)!$ を使って $1$ 項あたり $O(1)$ 時間で求める.

[形式的冪級数 9 章](../../fps/formal-power-series/#9-多くの多項式の積)のように色の区間を半分ずつに分け、区間ごとの積を[畳み込み](../../fps/convolution/)で掛け合わせる.
次数の和は $D=\sum_c\min(a_c,b_c)\le N$ なので、再帰の同じ深さにある係数列の長さの和は、定数項を含めても $D+N$ 以下である.
深さごとに $O(N\log N)$ 時間かかり、全体の時間計算量は $O(N\log^2 N)$、空間計算量は $O(N)$ である.

`p[r]` は $p_r$ を表す. $r>D$ なら $p_r=0$ なので、包除原理の和は $r=D$ まで計算すればよい.

```cpp title="ABC462-G.cpp"
using mint = modint998244353;

int main() {
    cin.tie(nullptr);
    ios::sync_with_stdio(false);

    int n;
    cin >> n;
    vector<int> a(n + 1), b(n + 1);
    for (int i = 0; i < n; ++i) {
        int c;
        cin >> c;
        ++a[c];
    }
    for (int k = 0; k < n; ++k) {
        int g;
        cin >> g;
        ++b[g];
    }

    vector<mint> fact(n + 1, 1), inv_fact(n + 1);
    for (int i = 1; i <= n; ++i) fact[i] = fact[i - 1] * i;
    inv_fact[n] = fact[n].inv();
    for (int i = n; i > 0; --i) inv_fact[i - 1] = inv_fact[i] * i;
    auto binom = [&](int m, int j) {
        return fact[m] * inv_fact[j] * inv_fact[m - j];
    };

    auto prod = [&](this auto&& self, int l, int r) -> vector<mint> {
        if (r - l == 1) {
            int d = min(a[l], b[l]);
            vector<mint> f(d + 1);
            for (int j = 0; j <= d; ++j) {
                f[j] = binom(b[l], j) * fact[a[l]] * inv_fact[a[l] - j];
            }
            return f;
        }
        int m = (l + r) / 2;
        return convolution(self(l, m), self(m, r));
    };

    auto p = prod(1, n + 1);
    mint ans = 0;
    for (int r = 0; r < (int)p.size(); ++r) {
        mint ways = p[r] * fact[n - r];
        ans += r % 2 == 0 ? ways : -ways;
    }
    cout << (ans * inv_fact[n]).val() << '\n';
}
```
