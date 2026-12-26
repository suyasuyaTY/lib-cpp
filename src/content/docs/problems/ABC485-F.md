---
title: ABC485 F - Big Bridge
description: ナップサック DP、逆順処理、料金の遅延更新
problemCategory: knapsack
problem: https://atcoder.jp/contests/abc485/tasks/abc485_f
status: verified
---
:::note[問題]
料金 $c_i$、価値 $v_i$ の商品が $N$ 個ある. 橋を $j$ 回渡ると商品 $i$ の料金は $\max(0,c_i-j)$ になる.
$j=0,\ldots,M$ のそれぞれについて、合計料金 $M$ 以下で購入できる商品の価値の総和の最大値を求めよ. 各商品は 1 個しか買えない.

$1\le N\le 100$、$1\le c_i\le M\le 10^4$、$1\le v_i\le 10^9$.
:::

## 逆順に考える

値下げで予算内に入る組合せがあるため、順方向に DP を更新するには合計料金が $M$ を超える状態も必要になる.
逆に $j=M$ から $0$ へ戻れば、料金は上がるだけなので予算 $M$ までの表で済む.

無料の商品は全て買い、価値の総和を $F$ とする. 有料の商品だけを DP で扱う.
$j$ 回から $j-1$ 回に戻るとき、すでに有料の商品を一律 $1$ 円値上げし、$c_i=j$ の各商品について $F$ から $v_i$ を引き、料金 $1$ 円で DP に加える.

## 値上げの反映を遅らせる

有料の商品をちょうど $k$ 個、合計料金 $b$ 円以下で買うときの最大価値を $D[k][b]$ とする.
負の予算や到達不能な状態は $-\infty$ とする.

:::note[主張]
全ての有料商品を一律 $a$ 円値上げすると、$k$ 個の合計料金は $ka$ 円増える. よって値上げ後の表は

$$
D'[k][b]=D[k][b-ka]
$$
:::

毎回表全体を更新すると $O(M\cdot NM)$ 時間かかる.
そこで、次の商品追加までは値上げ額 $a$ だけを累積する. 各回の答えは $F+\max_k D[k][M-ka]$ なので、各行を $1$ 箇所ずつ読むだけでよい.

$c_i=j$ の商品がある回だけ、累積した値上げを表全体に一度反映し、$a=0$ に戻す.
続いて、$c_i=j$ の商品を全て料金 $1$ 円で順に追加する.

:::note[主張]
料金 $1$ 円、価値 $v_i$ の商品を $1$ 個追加するとき、$k\ge 1$ について

$$
D'[k][b]=\max\bigl(D[k][b],D[k-1][b-1]+v_i\bigr).
$$
:::

値上げの反映は高々 $N$ 回、商品追加は $N$ 回で、各 $O(NM)$ 時間かかる.
答えの取得は各 $O(N)$ 時間なので、全体で $O(N^2M)$ 時間、$O(NM)$ 空間となる.

## コード

`LazyKnapsack` の `dp[k][b]` が $D[k][b]$、`lazy` が $a$ に対応する.
`apply` では予算 $b$ の降順に値上げを反映する. `add` では更新前の第 $k-1$ 行を参照するため、$k$ の降順に更新する.
`items[j]` は初期料金が $j$ の商品の価値の一覧、`free_value` は $F$ である. 答えは逆順に求めて `ans` に保存し、渡った回数の昇順で出力する.

```cpp title="ABC485-F.cpp"
struct LazyKnapsack {
    int W;
    ll lazy = 0;
    vector<vector<ll>> dp;

    explicit LazyKnapsack(int W) : W(W), dp(1, vector<ll>(W + 1)) {}

    void increase(int a) {
        lazy = min<ll>(W + 1LL, lazy + a);
    }

    void apply() {
        for (int k = 1; k < (int)dp.size(); ++k) {
            ll shift = k * lazy;
            for (int b = W; b >= 0; --b) {
                dp[k][b] = b >= shift ? dp[k][b - shift] : -LINF;
            }
        }
        lazy = 0;
    }

    void add(int w, ll v) {
        int n = dp.size();
        dp.emplace_back(W + 1, -LINF);
        for (int k = n; k >= 1; --k) {
            for (int b = w; b <= W; ++b) {
                if (dp[k - 1][b - w] != -LINF) {
                    chmax(dp[k][b], dp[k - 1][b - w] + v);
                }
            }
        }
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
        if (!items[j].empty()) dp.apply();
        for (ll v : items[j]) {
            free_value -= v;
            dp.add(1, v);
        }
        ans[j - 1] = free_value + dp.best();
    }
    for (ll x : ans) cout << x << '\n';
}
```
