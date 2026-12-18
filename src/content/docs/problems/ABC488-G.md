---
title: ABC488 G - Simple Math ?
description: 分母が N 以下で √A を超えない最大の分数を Stern–Brocot 木で求め、各項の床関数の値を保ったまま floor_sum に帰着する
problem: https://atcoder.jp/contests/abc488/tasks/abc488_g
problemCategory: stern-brocot-tree
uses: [math/stern-brocot-tree]
status: unverified
---
:::note[問題]
正整数 $N,A$ が与えられる.

$$
\sum_{i=1}^N \lfloor i\sqrt A\rfloor
$$

を $998244353$ で割った余りを求めよ. テストケース数は $1\le T\le 2\times 10^5$、各テストケースで $1\le N,A\le 10^9$.
:::

## 床関数の値が変わる境界

$\sqrt A$ を分数 $p/q$ に置き換えられれば、$\lfloor pi/q\rfloor$ の和は ACL の `floor_sum` で計算できる. 各項の値を保つには、どこまで近似すればよいか？

:::note[主張]
分母が $N$ 以下で $\sqrt A$ 以下の最大の分数を $p/q$ とする. すべての $1\le i\le N$ について

$$
\left\lfloor i\sqrt A\right\rfloor
=\left\lfloor\frac{pi}{q}\right\rfloor
$$

が成り立つ.
:::

<details><summary>証明</summary>

$j=\lfloor i\sqrt A\rfloor$ とおく. $j/i\le\sqrt A$ かつ $i\le N$ なので、$p/q$ の最大性から

$$
\frac ji\le\frac pq\le\sqrt A<\frac{j+1}{i}.
$$

各辺に $i$ を掛けると $j\le pi/q<j+1$ を得る.

</details>

## Stern–Brocot 木で下から近似する

$s=\lfloor\sqrt A\rfloor$ とし、初期区間を $(s/1,(s+1)/1)$ とする. [Stern–Brocot 木 性質 1](../../math/stern-brocot-tree/#property-1) と [Stern–Brocot 木 性質 2](../../math/stern-brocot-tree/#property-2) に従い、媒介分数 $m=(a+c)/(b+d)$ と $\sqrt A$ を比較する. 等号の場合も左端を $m$ に更新し、$a/b\le\sqrt A<c/d$ を保つ.

**$b+d>N$ になったら、左端 $a/b$ が求める $p/q$ である.** [Stern–Brocot 木 性質 3](../../math/stern-brocot-tree/#property-3) より、開区間 $(a/b,c/d)$ 内の分数の分母はすべて $N$ を超える. 左端の分母 $b$ は $N$ 以下なので、$a/b$ より大きく $\sqrt A$ 以下の候補はない.

## 同じ端点の更新をまとめる

[Stern–Brocot 木 性質 6](../../math/stern-brocot-tree/#property-6) より、同じ端点を連続で更新できる最大回数 $k$ は、次の条件で二分探索できる.

| 更新する端点 | 分母の条件 | $\sqrt A$ との比較 |
| --- | --- | --- |
| 左端 | $b+kd\le N$ | $(a+kc)^2\le A(b+kd)^2$ |
| 右端 | $d+kb\le N$ | $(c+ka)^2>A(d+kb)^2$ |

$b+d\le N$ の間だけ探索し、媒介分数との比較で更新する端点を選ぶので、$k=1$ は必ず条件を満たす. 両端の分母は $1$ 以上なので、$k=N$ では更新後の分母が必ず $N$ を超える. よって `lo = 1, hi = n` から始められる.

更新する端点は交互に変わる. 直前に更新した大きい方の分母を固定して、もう一方の分母に少なくとも 1 回足すので、分母の和は毎回 $3/2$ 倍以上になる. 分母の和は最大 $2N$ なので、二分探索を行う回数は $O(\log(N+1))$ である.

## コード

`advance_bound` は更新する端点を $x/y$、固定する端点を $u/v$ として受け取る. `lower` は左端を更新する場合に真とする. 分子は最大 $(s+1)N$ なので、平方の比較には `i128` を使う.

和は $64$ bit に収まらない場合がある. $p=hq+r$（$0\le r<q$）と分解し、整数部分の寄与は `modint998244353` で計算する.

$$
\sum_{i=1}^N\left\lfloor\frac{pi}{q}\right\rfloor
=h\frac{N(N+1)}2+
\sum_{j=0}^{N-1}\left\lfloor\frac{rj+r}{q}\right\rfloor.
$$

`floor_sum(n, m, a, b)` は $0\le j<n$ に対する $\lfloor(aj+b)/m\rfloor$ の和を返す. $j=i-1$ としたので、定数項にも $r$ を渡す. 各項は $j$ 以下で、和は `ll` に収まる.

$s$ の二分探索と `floor_sum` を含めて、1 ケースあたり時間計算量は $O(\log(A+1)+\log^2(N+1))$、追加空間計算量は $O(1)$ である.

```cpp title="ABC488-G.cpp"
using mint = modint998244353;

mint solve(ll n, ll A) {
  ll s = 0, hi = A + 1;
  while (hi - s > 1) {
    ll mid = (s + hi) / 2;
    if (mid * mid <= A) s = mid;
    else hi = mid;
  }

  ll a = s, b = 1, c = s + 1, d = 1;
  auto le = [&](ll x, ll y) {
    return (i128)x * x <= (i128)A * y * y;
  };
  auto advance_bound = [&](ll &x, ll &y, ll u, ll v, bool lower) {
    auto ok = [&](ll k) {
      return y + k * v <= n && le(x + k * u, y + k * v) == lower;
    };
    ll lo = 1, hi = n;
    while (hi - lo > 1) {
      ll mid = (lo + hi) / 2;
      if (ok(mid)) lo = mid;
      else hi = mid;
    }
    x += lo * u;
    y += lo * v;
  };

  while (b + d <= n) {
    if (le(a + c, b + d)) advance_bound(a, b, c, d, true);
    else advance_bound(c, d, a, b, false);
  }

  ll h = a / b, r = a % b;
  return mint(h) * (n * (n + 1) / 2) + floor_sum(n, b, r, r);
}

int main() {
  cin.tie(nullptr);
  ios::sync_with_stdio(false);

  int T;
  cin >> T;
  while (T--) {
    ll n, A;
    cin >> n >> A;
    cout << solve(n, A).val() << '\n';
  }
}
```
