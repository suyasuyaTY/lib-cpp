---
title: ABC488 F - Visible Numbers
description: 種類数の 2 乗を指示関数の組の和に分解し、2 つの値が同じカードに書かれているかで場合分けする
problemCategory: expected-value-linearity
problem: https://atcoder.jp/contests/abc488/tasks/abc488_f
uses: [math/probability]
---
[問題](https://atcoder.jp/contests/abc488/tasks/abc488_f)

:::info[問題]
$N$ 枚のカードがあり、カード $i$ の表には $A_i$、裏には $B_i$ が書かれている. 各カードを独立に確率 $1/2$ ずつで表か裏を上にして置く.
上を向いている面に書かれた整数の種類数を $X$ とするとき、$\mathrm{E}[X^2]$ を $\bmod 998244353$ で求めよ.

$1\le N\le 2\times 10^5$、$1\le A_i,B_i\le 2N$.
:::

## 種類数の 2 乗を値の組の和に分解する

値 $v$（$1\le v\le 2N$）が上を向いている面に現れるとき $1$、現れないとき $0$ をとる確率変数を $I_v$ とする. $X=\sum_v I_v$ なので

$$
X^2=\sum_u\sum_v I_uI_v=\sum_v I_v+\sum_{u\ne v}I_uI_v
$$

となる（$I_v^2=I_v$ を使った. 2 つ目の和は順序付きの組 $(u,v)$ を走る）. [期待値の線形性](../../math/probability/) より

$$
\mathrm{E}[X^2]=\sum_v p_v+\sum_{u\ne v}\Pr(I_u=1\land I_v=1)
$$

である. ここで $p_v=\Pr(I_v=1)$、$q_v=1-p_v$ とする. $X^2$ は $X$ の分布全体に依存するが、値の組ごとの確率に分ければ 2 つの値の関係だけを見ればよくなる.

## 1 つの値が現れる確率

カードは独立なので、$q_v$ は「どのカードも $v$ を上に向けない」確率として各カードの寄与の積になる.

- $A_i=B_i=v$ のカード: 必ず $v$ が上を向くので $q_v=0$.
- $A_i,B_i$ の一方だけが $v$ のカード: 確率 $1/2$ で $v$ が上を向かない.
- それ以外のカード: $v$ に関係しない.

よって、$A_i=B_i=v$ のカードがあれば $q_v=0$、なければ $v$ を一方の面だけに持つカードの枚数を $c_v$ として $q_v=2^{-c_v}$ である.

## 2 つの値が両方現れる確率

$u\ne v$ に対して、$\{A_i,B_i\}=\{u,v\}$ を満たすカード $i$ があるかどうかで場合分けする. 値を頂点とし、$A_i\ne B_i$ のカードごとに辺 $\{A_i,B_i\}$ を張った単純グラフを $G$ とすると、$u$ と $v$ が $G$ で隣接するかどうかの場合分けである.

**$u$ と $v$ が隣接しないとき.** $I_u$ は $u$ が書かれたカードの向きだけで決まり、$I_v$ は $v$ が書かれたカードの向きだけで決まる. $u$ と $v$ の両方が書かれたカードはないので、2 つのカードの集合は共通部分をもたず、$I_u$ と $I_v$ は独立である. よって

$$
\Pr(I_u=1\land I_v=1)=p_up_v.
$$

**$u$ と $v$ が隣接するとき.** $\{A_i,B_i\}=\{u,v\}$ のカード $i$ は $u$ か $v$ のどちらかを必ず上に向けるので、$\Pr(I_u=0\land I_v=0)=0$ である. 包除原理より

$$
\Pr(I_u=1\land I_v=1)=1-\Pr(I_u=0)-\Pr(I_v=0)+\Pr(I_u=0\land I_v=0)=1-q_u-q_v.
$$

## まとめて計算する

$u$ に隣接する頂点の集合を $N(u)$、$S=\sum_v p_v$ とすると

$$
\mathrm{E}[X^2]=S+\sum_u p_u\Bigl(S-p_u-\sum_{v\in N(u)}p_v\Bigr)+\sum_u\sum_{v\in N(u)}(1-q_u-q_v)
$$

である. 括弧の中は、$u$ 自身と $u$ に隣接する頂点を $S$ から除いた、$u$ に隣接しない頂点 $v\ne u$ についての $p_v$ の和である.
$G$ の辺は $N$ 本以下なので、隣接リストを作れば $O(N)$ 時間で計算できる（多重辺を取り除くソートを含めて $O(N\log N)$ 時間）.

入力例 1（カード $(1,3),(3,2),(2,3)$）では $q_1=1/2$、$q_2=1/4$、$q_3=1/8$、$S=17/8$ で、$G$ の辺は $\{1,3\},\{2,3\}$ である.
隣接しない組 $(1,2),(2,1)$ の寄与が $2\cdot\frac12\cdot\frac34=\frac68$、隣接する組の寄与が $2(1-\frac12-\frac18)+2(1-\frac14-\frac18)=\frac{16}{8}$ なので、$\mathrm{E}[X^2]=\frac{17+6+16}{8}=\frac{39}{8}$ となり、出力例と一致する.

## コード

値は $0$-indexed で $0,\ldots,2N-1$ とし、`q[v]` に $q_v$ を持つ. 各カードを読むとき、$A_i=B_i$ なら `q[a]` を $0$ にし、そうでなければ `q[a]`, `q[b]` に $1/2$ を掛けて $G$ に辺を張る. 同じ組のカードが複数あっても $q_v$ には枚数分の $1/2$ を掛けるが、$G$ は単純グラフなので `ranges::unique` で多重辺を取り除く.

`sum` が $S$ である. 頂点 `i` ごとに、隣接しない頂点の $p$ の和 `sum_i` を $S$ から引き算で求めて $p_i\cdot$`sum_i` を足し、隣接する頂点 `j` ごとに $1-q_i-q_j$ を足す. どちらも順序付きの組を数えるので、各辺は両方向から 1 回ずつ足される.

```cpp title="ABC488-F.cpp"
using mint = modint998244353;

int main() {
  cin.tie(nullptr);
  ios_base::sync_with_stdio(false);

  int N;
  cin >> N;

  vector<mint> q(2 * N, 1);  // q[i]: i が出ない確率
  vector<vector<int>> G(2 * N);

  mint inv = mint(2).inv();

  for (int i = 0; i < N; i++) {
    int a, b;
    cin >> a >> b;
    a--, b--;

    if (a == b) {
      q[a] = 0;
    } else {
      q[a] *= inv;
      q[b] *= inv;
      G[a].push_back(b);
      G[b].push_back(a);
    }
  }

  mint ans = 0;
  mint sum = 0;  // p[i] の総和

  for (int i = 0; i < 2 * N; i++) {
    ranges::sort(G[i]);
    G[i].erase(ranges::unique(G[i]).begin(), G[i].end());

    mint p = 1 - q[i];
    ans += p;
    sum += p;
  }

  for (int i = 0; i < 2 * N; i++) {
    // (i,j) \nin G
    mint p_i = 1 - q[i];
    mint sum_i = sum - p_i;

    for (int j : G[i]) {
      mint p_j = 1 - q[j];
      sum_i -= p_j;
    }
    ans += p_i * sum_i;

    // (i,j) \in G
    for (int j : G[i]) {
      ans += 1 - q[i] - q[j];
    }
  }
  cout << ans.val() << endl;
}
```
