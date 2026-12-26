---
title: Alien Trick
category: convex
tags: [DP 高速化, 二分探索, ラグランジュ緩和, WQS]
status: unverified
sidebar:
  order: 7
---

## 1. 概要

:::note[問題]
ちょうど $k$ 個選ぶときの最小コストを $f(k)$ とする. $f(0),\dots,f(M)$ は有限な整数で、差 $f(k)-f(k-1)$ は広義単調増加する.

整数 $\lambda$ を指定すると $f(k)+\lambda k$ の最小値と、最小値をとる最小の $k$ を返す関数が与えられる. 指定された $0\le K\le M$ について $f(K)$ を求めよ.
:::

**Alien Trick** は、選んだ個数を DP の添字から取り除き、1 個あたりの追加料金 $\lambda$ を二分探索する手法である. $\lambda$ は負でもよい. 例えば $K$ 個選ぶ DP に $O(NK)$ 時間かかっても、料金を固定した問題が $O(N)$ 時間で解ければ、探索範囲の幅を $W$ として $O(N\log(W+2))$ 時間で最適値を求められる.

## 2. 前提知識

- 整数上の二分探索
- 動的計画法、組の辞書順比較

## 3. 追加料金と最適な個数

$f=(0,1,4,7,12)$ を例に、$K=2$ の答えを求める. 隣り合う値の差は $1,3,3,5$ である.

| $\lambda$ | $f(k)+\lambda k$ を $k=0,1,2,3,4$ の順に並べた列 | 最小の最適個数 |
| ---: | --- | ---: |
| $-4$ | $0,-3,-4,-5,-4$ | $3$ |
| $-3$ | $0,-2,-2,-2,0$ | $1$ |
| $-2$ | $0,-1,0,1,4$ | $1$ |

料金を $-4$ から $-3$ に上げると、選ぶ個数は $3$ から $1$ に飛ぶ. それでも $\lambda=-3$ では **$2$ 個選んでも最小値 $-2$ を達成できる**. 料金を $2$ 個分引けば $f(2)=-2-(-3)\cdot 2=4$ と分かる.

### 3.1. 二分探索の境界

$d_i=f(i)-f(i-1)$ とおく. 料金込みの最小値を $g(\lambda)$、最小値をとる最小の個数を $c(\lambda)$ とする.

<span id="property-1"></span>

:::note[性質 1]
$c(\lambda)$ は $d_i+\lambda<0$ を満たす $i$ の個数であり、$\lambda$ について広義単調減少する.
:::

<details><summary>証明</summary>

$f(k)+\lambda k=f(0)+\sum_{i=1}^k(d_i+\lambda)$ である. $d_i+\lambda$ は $i$ について広義単調増加するので、負の項をすべて足した時点で初めて最小値をとる.

</details>

<span id="property-2"></span>

:::note[性質 2]
$|d_i|\le B$ とする. 整数区間 $[-B,B]$ で $c(\lambda)\le K$ となる最小の料金を $\lambda^*$ とすると、

$$
f(K)=g(\lambda^*)-\lambda^* K
$$

が成り立つ.
:::

<details><summary>証明</summary>

$K<M$ なら性質 1 より $c(\lambda)\le K$ は $d_{K+1}+\lambda\ge 0$ と同値なので、$\lambda^*=-d_{K+1}$ である. $i\le K$ では $d_i+\lambda^*\le 0$、$i>K$ では $d_i+\lambda^*\ge 0$ となるため、$K$ 個選ぶ解も最適である.

$K=M$ なら $\lambda^*=-B$ であり、すべての差が非正なので $M$ 個選ぶ解が最適である. どちらの場合も $g(\lambda^*)=f(K)+\lambda^*K$ を得る.

</details>

:::caution
最適個数の単調性だけでは復元できない. 例えば $f=(0,2,0)$ では、どの料金でも $1$ 個の解は最適にならない. 個数に関する凸性を問題ごとに確認する必要がある.
:::

最大化では、最大利益の列が上に凸なら利益の符号を反転して最小化し、求めた値の符号を戻す.

## 4. 隣り合わない要素を選ぶ

:::note[問題]
静的な整数列 $A_0,\dots,A_{N-1}$ が与えられる. 隣り合う添字を同時に選ばずにちょうど $K$ 個選び、選んだ値の和の最小値を求めよ. $N\ge 1,\ 0\le K\le\lceil N/2\rceil$ とする.
:::

### 4.1. 凸性の確認

<span id="property-3"></span>

:::note[性質 3]
$k$ 個選ぶときの最小値を $f(k)$ とすると、$1\le k<\lceil N/2\rceil$ について $2f(k)\le f(k-1)+f(k+1)$ である.
:::

<details><summary>証明</summary>

$k-1$ 個の最適解を赤、$k+1$ 個の最適解を青で塗る. 両方に含まれる添字は両方に残し、片方だけに含まれる添字を連続する区間に分ける.

各区間では同じ色が隣り合えないので赤と青が交互に並ぶ. 青の総数が赤より $2$ 多いため、青が $1$ 個多い区間が存在する. 区間内の赤と青を交換すると、隣接の禁止条件を保ったまま両方の個数が $k$ になる. 区間の外で両色を持つ添字は区間に隣接できない.

交換で 2 組のコストの和は変わらず、交換後の各組のコストは $f(k)$ 以上なので主張を得る.

</details>

### 4.2. 料金を固定した DP

先頭 $i$ 個を使ったときの（料金込みコスト、選んだ個数）の辞書順最小値を $D_i$ とする. $D_{-1}=D_0=(0,0)$ として、添字 $i$ を選ぶかどうかで分けると

$$
D_{i+1}=\min\bigl(D_i,\ D_{i-1}+(A_i+\lambda,1)\bigr)
$$

となる. 組の加算は成分ごとに行う. $D_N$ が $(g(\lambda),c(\lambda))$ なので 1 回の評価は $O(N)$ 時間、追加領域は $O(1)$ である.

$B=\sum_i|A_i|$ とすれば、任意の 2 つの選び方のコスト差の絶対値が $B$ 以下なので、隣り合う最適値の差も $B$ 以下である.

### 4.3. コード

- `alien_trick(k, bound, solve)` は性質 2 の $f(K)$ を返す. `solve(lambda)` は `pair<i128, int>` で料金込みコストと最小の最適個数を返す. `bound` は非負で、計算途中の値は `i128` に収まるとする.
- `min_non_adjacent(a, k)` は 4 章の最小値を返す. 計算量は $O(N\log(B+2))$ 時間、追加領域は $O(1)$.

```cpp title="alien_trick.cpp"
template <class F>
i128 alien_trick(int k, i128 bound, F solve) {
    i128 l = -bound, r = bound;
    while (l < r) {
        i128 mid = l + (r - l) / 2;
        if (solve(mid).second <= k) r = mid;
        else l = mid + 1;
    }
    return solve(l).first - l * k;
}

i128 min_non_adjacent(const vector<ll> &a, int k) {
    i128 bound = 0;
    for (i128 x : a) bound += x < 0 ? -x : x;
    auto solve = [&](i128 lambda) {
        using State = pair<i128, int>;
        State prev{}, cur{};
        for (ll x : a) {
            State take{prev.first + x + lambda, prev.second + 1};
            prev = cur;
            cur = ranges::min(cur, take);
        }
        return cur;
    };
    return alien_trick(k, bound, solve);
}
```

## 5. 参考資料

- [AtCoder Algorithm Lectures：Alien Trick](https://info.atcoder.jp/entry/algorithm_lectures/alien_trick)（個数制約の緩和と凸性の証明）
