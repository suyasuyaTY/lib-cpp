---
title: ABC485 F - Big Bridge
description: 割引回数を逆順にたどり、選んだ個数ごとに料金の更新を遅延する
problemCategory: knapsack
problem: https://atcoder.jp/contests/abc485/tasks/abc485_f
uses: [dp/knapsack]
---
[問題](https://atcoder.jp/contests/abc485/tasks/abc485_f)

:::info[問題]
料金 $c_i$、価値 $v_i$ の商品が $N$ 個ある. 橋を $j$ 回渡ると商品 $i$ の料金は $\max(0,c_i-j)$ になる.
$j=0,\ldots,M$ のそれぞれについて、合計料金 $M$ 以下で購入できる商品の価値の総和の最大値を求めよ. 各商品は 1 個しか買えない.

$1\le N\le 100$、$1\le c_i\le M\le 10^4$、$1\le v_i\le 10^9$.
:::

## 無料の商品を切り離す

各 $j$ についてナップサック DP をやり直すと $O(NM^2)$ 時間かかる. 表を使い回したいが、値下げで予算内に入る組合せを拾うには、予算を超えた状態も保存する必要がある.

[公式解説](https://atcoder.jp/contests/abc485/editorial/29667) に沿って、全商品が無料の $j=M$ から逆順に考える. 料金は増えるだけなので、予算を超えた組合せは捨ててよい.

価値は全て正なので、無料の商品は全て買う. 無料の商品の価値の総和を $F$ とし、有料の商品だけを DP に登録する.
$j$ 回から $j-1$ 回に戻す操作は次の順に行う.

1. 登録済みの全商品の料金を $1$ 増やす.
2. $c_i=j$ の商品を無料の集合から外す. $F$ から $v_i$ を引き、料金 $1$、価値 $v_i$ で DP に登録する.
3. $F$ に有料の商品の最大価値を足して $j-1$ 回の答えとする.

例えば $c_i=4$ の商品は $j=4$ では無料、$j=3$ で料金 $1$ の商品として登録され、$j=2$ では一律加算で料金 $2$ になる.

## 値上げを次の登録まで遅延する

最後の登録時に、有料の商品をちょうど $k$ 個、合計料金 $b$ 以下で買うときの最大価値を $D[k][b]$ とする. 登録後に $a$ 回戻したなら、$k$ 個の合計料金は $ka$ 増える. 答えは

$$
F+\max_{0\le k\le N,\ ka\le M}D[k][M-ka]
$$

となる. 新規登録のない回は $a$ を 1 増やして各行の 1 要素を読むだけでよい.

新しい商品を選ぶ場合、以前から有料だった商品は $k-1$ 個なので、登録時の遷移は

$$
D'[k][b]=\max\bigl(D[k][b-ka],D[k-1][b-1-(k-1)a]+v_i\bigr)
$$

となる. 負の予算や到達不能な状態は $-\infty$ とする. 登録ごとに $a$ を $0$ に戻すので、同じ回に複数の商品を登録しても値上げは重複しない.

商品登録が $N$ 回で各 $O(NM)$ 時間、答えの取得が $M+1$ 回で各 $O(N)$ 時間なので、全体で $O(N^2M)$ 時間、$O(NM)$ 空間である.

## コード

[ナップサック DP](../../dp/knapsack/) の `LazyKnapsack` を使う. `items[j]` は初期料金が $j$ の商品の価値の一覧、`free_value` は $F$ である. 答えは逆順に求めて `ans` に保存し、渡った回数の昇順で出力する.

```cpp title="ABC485-F.cpp"
struct LazyKnapsack {
    int W;
    ll lazy = 0;
    vector<vector<ll>> dp;

    explicit LazyKnapsack(int W) : W(W), dp(1, vector<ll>(W + 1)) {}

    void increase(int a) {
        lazy = min<ll>(W + 1LL, lazy + a);
    }

    void add(int w, ll v) {
        int n = dp.size();
        dp.emplace_back(W + 1, -LINF);
        for (int k = n; k >= 1; --k) {
            ll skip = k * lazy, take = w + (k - 1) * lazy;
            for (int c = W; c >= 0; --c) {
                ll x = c >= skip ? dp[k][c - skip] : -LINF;
                if (c >= take && dp[k - 1][c - take] != -LINF) {
                    chmax(x, dp[k - 1][c - take] + v);
                }
                dp[k][c] = x;
            }
        }
        lazy = 0;
    }

    ll best() const {
        ll ans = 0;
        for (int k = 1; k < (int)dp.size() && k * lazy <= W; ++k) {
            chmax(ans, dp[k][W - k * lazy]);
        }
        return ans;
    }
};

int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<ll>> items(m + 1);
    ll free_value = 0;
    for (int i = 0; i < n; ++i) {
        int c;
        ll v;
        cin >> c >> v;
        items[c].push_back(v);
        free_value += v;
    }

    LazyKnapsack dp(m);
    vector<ll> ans(m + 1);
    ans[m] = free_value;
    for (int j = m; j >= 1; --j) {
        dp.increase(1);
        for (ll v : items[j]) {
            free_value -= v;
            dp.add(1, v);
        }
        ans[j - 1] = free_value + dp.best();
    }
    for (ll x : ans) cout << x << '\n';
}
```
