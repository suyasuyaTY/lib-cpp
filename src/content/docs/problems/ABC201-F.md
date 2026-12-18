---
title: ABC201 F - Insertion Sort
description: 動かさない人を増加部分列として選び、隣り合う 2 人の間に挿入するコストを累積和とセグメント木で処理する
problem: https://atcoder.jp/contests/abc201/tasks/abc201_f
problemCategory: inline-dp
uses: [dp/lis, data-structure/segment-tree]
status: verified
---
:::note[問題]
$1,\dots,N$ の順列 $P$ が与えられる. 左から $P_1,\dots,P_N$ の順に並んだ人を、番号の昇順に並べたい. 人 $i$ を選び、次のいずれかの移動を何度でも行える.

- $A_i$ を払って好きな位置に移す.
- $B_i$ を払って左端に移す.
- $C_i$ を払って右端に移す.

合計コストの最小値を求めよ. $1\le N\le 2\times 10^5$、$1\le A_i,B_i,C_i\le 10^9$. 入力はすべて整数である.
:::

## 動かさない人を選ぶ

人 $i$ の初期位置を $p_i$ とする. 一度も動かさない人どうしの相対順序は変わらない. したがって、動かさない人の番号を $x_1<\dots<x_k$ とすると、$p_{x_1}<\dots<p_{x_k}$ が必要である. つまり、$P$ の増加部分列を選べばよい.

:::note[主張]
最適な操作列では、少なくとも 1 人は動かさない.
:::

<details><summary>証明</summary>

全員を動かす操作列を考える. 各人の最後の移動のうち、最も早いものを人 $x$ の移動とする. 人 $x$ の最後の移動までの操作をすべて省く.

省略後も、人 $x$ 以外の全員が少なくとも 1 回移動する. 人 $x$ だけに注目して操作を再開し、移動した人を順次、注目する集合に加える. 各操作後に、集合内の人の相対順序を元の操作列と一致させる. 左端・右端への移動は同じ操作を行い、任意の位置への移動では相対順序が一致する隙間を選べる. 最後には全員の相対順序が一致し、合計コストは真に小さくなる.

</details>

## 動かさない人の間に挿入するコスト

増加部分列 $x_1,\dots,x_k$ を固定する. 人 $i$ を動かす最小コストは、番号 $i$ がどの区間に属するかで決まる.

| 番号の範囲 | 最小コスト | 最終的な位置 |
| --- | --- | --- |
| $i<x_1$ | $\min(A_i,B_i)$ | 人 $x_1$ より左 |
| $x_t<i<x_{t+1}$ | $A_i$ | 人 $x_t$ と人 $x_{t+1}$ の間 |
| $x_k<i$ | $\min(A_i,C_i)$ | 人 $x_k$ より右 |

<details><summary>証明</summary>

人 $i$ の最後の移動に注目する. 左端に移すと動かさない人全員より左に、右端に移すと動かさない人全員より右に入る. 人 $x_t$ と人 $x_{t+1}$ の間に入るには、必ず $A_i$ を払う必要がある.

各区間で表のコストを同時に達成できる. $i<x_1$ の人は番号の降順に左端へ、$i>x_k$ の人は番号の昇順に右端へ移す. 端への移動にも $A_i$ を使える. 各 $t$ について、$x_t<i<x_{t+1}$ の人は番号の昇順に人 $x_{t+1}$ の直前へ移す. 各人を 1 回ずつ動かすと全員が昇順に並ぶ.

</details>

## インライン DP

番号の小さい順に、次に動かさずに残す人を決める. $dp_i$ を、人 $i$ を動かさず、番号 $i$ 以下の人の移動コストだけを計上したときの最小値とする.

人 $i$ が最初に残す人なら、$i$ 未満の全員を左端に移す. 直前に残した人が $j$ なら、$j<i$ かつ $p_j<p_i$ が必要で、$j<h<i$ の人全員に $A_h$ を払う. よって

$$
dp_i=\min\left(
\sum_{h<i}\min(A_h,B_h),\quad
\min_{j<i,\ p_j<p_i}\left(dp_j+\sum_{j<h<i}A_h\right)
\right).
$$

人 $i$ を最後に残すなら、$i$ より大きい番号の人を右端に移す. 答えは

$$
\min_{1\le i\le N}\left(dp_i+\sum_{h>i}\min(A_h,C_h)\right)
$$

である.

### セグメント木で遷移を高速化する

$M_i=\sum_{h < i}A_h$ とおくと、

$$
dp_j+\sum_{j<h<i}A_h=(dp_j-M_{j+1})+M_{i}
$$

となる.

番号の昇順に $dp_i$ を求め、求めた直後にセグメント木の位置 $p_i$ に $dp_i-M_i$ を書き込む. $dp_i$ の計算時点で登録済みの人は $j<i$ を満たす人だけなので、位置 $p_i$ より左の区間最小値を取れば $p_j<p_i$ も満たす. 未登録の位置と空区間の最小値は $+\infty$ とする.

各人につき区間最小値の取得と一点更新を 1 回ずつ行うので、時間計算量は $O(N\log N)$、空間計算量は $O(N)$ である.

## コード

```cpp title="ABC201-F.cpp"
int main() {
  cin.tie(nullptr);
  ios_base::sync_with_stdio(false);

  int N;
  cin >> N;

  vector<int> P(N), A(N), B(N), C(N), pos(N);
  for (int i = 0; i < N; i++) {
    cin >> P[i];
    P[i]--;
    pos[P[i]] = i;
  }
  for (int i = 0; i < N; i++) cin >> A[i] >> B[i] >> C[i];

  vector<ll> pre_S(N + 1), mid_S(N + 1), suf_S(N + 1);
  for (int i = 0; i < N; i++) {
    pre_S[i + 1] = pre_S[i] + min(A[i], B[i]);
    mid_S[i + 1] = mid_S[i] + A[i];
    suf_S[i + 1] = suf_S[i] + min(A[i], C[i]);
  }

  vector<ll> dp(N, LINF);
  segtree<ll, [](ll a, ll b) { return min(a, b); }, []() { return LINF; }> seg(N);

  ll ans = LINF;
  for (int i = 0; i < N; i++) {
    dp[i] = min(pre_S[i], seg.prod(0, pos[i]) + mid_S[i]);
    chmin(ans, dp[i] + suf_S[N] - suf_S[i + 1]);
    seg.set(pos[i], dp[i] - mid_S[i + 1]);
  }
  cout << ans << endl;
}
```
