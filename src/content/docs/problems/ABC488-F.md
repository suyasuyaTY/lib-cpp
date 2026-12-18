---
title: ABC488 F - Visible Numbers
description: 種類数の 2 乗を値の組に分解し、2 つの値が同じカードに書かれているかで場合分けする
problemCategory: expected-value-linearity
problem: https://atcoder.jp/contests/abc488/tasks/abc488_f
uses: [math/probability]
status: verified
---
:::info[問題]
$N$ 枚のカードがあり、カード $k$ の表には $A_k$、裏には $B_k$ が書かれている. 各カードを独立に確率 $1/2$ ずつで表か裏を上にして置く.
上を向いている面に書かれた整数の種類数を $X$ とするとき、$\mathrm{E}[X^2]$ を $\bmod 998244353$ で求めよ.

$1\le N\le 2\times 10^5$、$1\le A_k,B_k\le 2N$.
:::

## 種類数の 2 乗を値の組に分解する

値 $i$（$1\le i\le 2N$）が上を向いている面に出るとき $1$、出ないとき $0$ をとる確率変数を $X_i$ とし、

- $p_i$: $i$ が出る確率 $\Pr(X_i=1)$
- $q_i$: $i$ が出ない確率 $\Pr(X_i=0)=1-p_i$

と書く. $X=\sum_i X_i$ なので、[確率と期待値 性質 1](../../math/probability/#property-1)（期待値の線形性） より

$$
\mathrm{E}[X^2]=\sum_i\sum_j\mathrm{E}[X_iX_j]=\sum_i\mathrm{E}[X_i^2]+\sum_{i\ne j}\mathrm{E}[X_iX_j]
$$

となる. 2 つ目の和は順序付きの組 $(i,j)$ を走る. $X_i$ は $0$ か $1$ しかとらないので

$$
\mathrm{E}[X_i^2]=\sum_{x\in\{0,1\}}x^2\Pr(X_i=x)=\Pr(X_i=1)=p_i
$$

であり、

$$
\mathrm{E}[X^2]=\sum_i p_i+\sum_{i\ne j}\mathrm{E}[X_iX_j]
$$

となる. 

## 値が出ない確率

:::note[主張 1（$q_i$ の値）]
数字 $i$ を一方の面だけに持つカードの枚数を $C[i]$ とする. 数字 $i$ が出ない確率 $q_i$ は

$$
q_i=
\begin{cases}
0 & (A_k=B_k=i\text{ となるカード }k\text{ がある})\\
2^{-C[i]} & (\text{otherwise})
\end{cases}
$$

である. 数字 $i$ が出る確率は $p_i=1-q_i$ である.
:::

<details><summary>証明</summary>

$i$ が出ないのは、どのカードも $i$ を上に向けないときである. カードの向きは独立なので、$q_i$ はカードごとの「$i$ を上に向けない確率」の積になる.

- $A_k=B_k=i$ のカード $k$ は必ず $i$ を上に向けるので、$i$ を上に向けない確率は $0$ である.
- $A_k,B_k$ の一方だけが $i$ のカード $k$ は、確率 $1/2$ で $i$ を上に向けない.
- $i$ が書かれていないカードは、確率 $1$ で $i$ を上に向けない.

</details>

## 2 つの値が両方出る確率

$i\ne j$ に対して、表と裏が $i$ と $j$ であるカードを $(i,j)$ のカードと呼ぶ. 値を頂点とし、$A_k\ne B_k$ のカードごとに辺 $\{A_k,B_k\}$ を張った単純グラフを $G$ とすると、$(i,j)$ のカードが存在することは $i$ と $j$ が $G$ で隣接することと同じである.

**$(i,j)$ のカードが存在しない場合.** $X_i$ は $i$ が書かれたカードの向きだけで決まり、$X_j$ は $j$ が書かれたカードの向きだけで決まる. $i$ と $j$ の両方が書かれたカードはないので、$X_i$ と $X_j$ は独立であり、

$$
\mathrm{E}[X_iX_j]=p_ip_j
$$

となる.

**$(i,j)$ のカードが存在する場合.** 包除原理から、

$$
\begin{aligned}
\mathrm{E}[X_iX_j]
&=1-\Pr(i\text{ が出ない})-\Pr(j\text{ が出ない})+\Pr(i\text{ も }j\text{ も出ない})\\
&=1-q_i-q_j
\end{aligned}
$$

となる. $(i,j)$ のカードが 1 枚でもあれば、必ず $i$ か $j$ のどちらかは出るので、$\Pr(i\text{ も }j\text{ も出ない})=0$ である.

## 場合分けの削除

さらに、

$$
\begin{aligned}
1-q_i-q_j
&=(1-q_i)(1-q_j)-q_iq_j\\
&=p_ip_j-q_iq_j
\end{aligned}
$$

なので、全部独立だと思って計算してから、隣接しているペアについて $q_iq_j$ を引くだけでいい. $\sum_{i\ne j}p_ip_j=\bigl(\sum_i p_i\bigr)^2-\sum_i p_i^2$ であり、隣接する順序付きの組は $G$ の辺 1 本につき 2 個あるので、

$$
\boxed{
\mathrm{E}[X^2]
=\left(\sum_i p_i\right)^2
+\sum_i(p_i-p_i^2)
-2\sum_{\{i,j\}\in E(G)}q_iq_j
}
$$

となる.

## コード

頂点 `i` ごとに、隣接しない頂点の $p$ の和 `sum_i` を $S$ から引き算で求めて $p_i\cdot$`sum_i` を足し、隣接する頂点 `j` ごとに $1-q_i-q_j$ を足す. どちらも順序付きの組を数えるので、各辺は両方向から 1 回ずつ足される.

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
