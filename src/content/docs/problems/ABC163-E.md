---
title: ABC163 E - Active Infants
description: 活発度の高い幼児から順に空き区間の両端に置く区間 DP
problemCategory: interval-dp
problem: https://atcoder.jp/contests/abc163/tasks/abc163_e
---
:::info[問題]
一列に並んだ $N$ 人の幼児を自由に並べ替える. 元の位置が $i$ の幼児を位置 $j$ に置くと、うれしさは $A_i |i-j|$ になる. うれしさの合計の最大値を求めよ.

入力はすべて整数で、$2 \le N \le 2000$, $1 \le A_i \le 10^9$.
:::

## 活発度の高い幼児から両端に置く

位置を $0,\ldots,N-1$ とする. 活発度 $A_i$ が大きい幼児ほど、移動距離を $1$ 伸ばしたときに得られるうれしさが大きい. そこで、活発度の降順に幼児の置き場所を決める. 同じ活発度の幼児の順序は任意に固定する.

:::note[主張]
空いている位置が区間 $[L,R]$ のとき、次の幼児を $L$ または $R$ に置く最適解が存在する.
:::

<details><summary>証明</summary>

配置済みの幼児の位置を固定し、未配置の幼児を最適に並べたとする. 次に配置する幼児の元の位置を $i$、最適な並べ方での位置を $p$ とする.

$p \le i$ なら $q=L$、$p > i$ なら $q=R$ とする. $p=q$ なら幼児 $i$ はすでに端にいる. $p \ne q$ の場合、位置 $q$ にいる幼児の元の位置を $j$ とし、幼児 $i,j$ を入れ替える.

- 幼児 $i$ は元の位置 $i$ からさらに $|p-q|$ だけ遠ざかるので、うれしさは $A_i |p-q|$ 増える.
- 幼児 $j$ の移動距離は三角不等式 $|j-q| \le |j-p|+|p-q|$ より、高々 $|p-q|$ しか短くならない.

$A_i \ge A_j$ より、合計は少なくとも $(A_i-A_j)|p-q| \ge 0$ だけ増える. よって入れ替えた後も最適である.

</details>

幼児を端に置くたびに空き区間は $1$ つ縮むので、毎回 $2$ 通りの置き方を考えればよい.

## 左端に置いた人数を記録する

$k$ 人を配置し、左端を選んだ回数が $l$ 回のとき、右端を選んだ回数は $k-l$ 回である. 次の幼児の候補位置は

$$
L=l, \qquad R=N-1-(k-l)
$$

と決まる. $k,l$ が同じなら未配置の幼児も空き区間も同じなので、配置済みの幼児のうれしさの合計の最大値 $dp[k][l]$ だけを持てばよい.

初期値は $dp[0][0]=0$ とする. $0 \le k < N$, $0 \le l \le k$ について、次の幼児の元の位置を $i$ として、次の候補で各状態の最大値を更新する.

| 置き場所 | 更新先 | 候補 |
| --- | --- | --- |
| 左端 $L$ | $dp[k+1][l+1]$ | $dp[k][l]+A_i \lvert i-L\rvert$ |
| 右端 $R$ | $dp[k+1][l]$ | $dp[k][l]+A_i \lvert i-R\rvert$ |

答えは $\max_{0 \le l \le N} dp[N][l]$ である. 状態数は $O(N^2)$、各状態からの遷移は $O(1)$ なので、時間計算量は $O(N^2)$ である.

参考資料は [ABC163 公式解説の E 問題](https://img.atcoder.jp/abc163/editorial.pdf#page=6).

## コード

活発度と元の位置の組を降順にソートする. `dp[l]` に $dp[k][l]$、`ndp[l]` に $dp[k+1][l]$ を持ち、$k$ ごとに配列を交換するので、空間計算量は $O(N)$ である. うれしさの合計は最大でも $N(N-1) \cdot 10^9$ なので、積から `ll` で計算する.

```cpp title="ABC163-E.cpp"
int main() {
  int n;
  cin >> n;
  vector<pair<ll, int>> a(n);
  for (int i = 0; i < n; ++i) {
    cin >> a[i].first;
    a[i].second = i;
  }
  ranges::sort(a, greater{});

  vector<ll> dp(n + 1, -LINF);
  dp[0] = 0;
  for (int k = 0; k < n; ++k) {
    auto [w, i] = a[k];
    vector<ll> ndp(n + 1, -LINF);
    for (int l = 0; l <= k; ++l) {
      int r = n - 1 - (k - l);
      chmax(ndp[l + 1], dp[l] + w * abs(i - l));
      chmax(ndp[l], dp[l] + w * abs(i - r));
    }
    dp.swap(ndp);
  }
  cout << ranges::max(dp) << '\n';
}
```
