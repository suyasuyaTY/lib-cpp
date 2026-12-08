---
title: "ダブリング"
status: verified
sidebar:
  order: 11
---
## 1. 概要

:::note[問題]
頂点集合 $\{0, 1, \dots, N-1\}$ 上の遷移 $f$（各頂点 $i$ の行き先 $f(i)$ は 1 つ、または行き先なし）と、各辺 $i \to f(i)$ の値 $a_i$（モノイドの元）、たどる回数の上限 $K_{\max}$ が与えられる. 次のクエリに答えよ.

- $s, K$（$0 \le K \le K_{\max}$）が与えられる. $s$ から $K$ 回たどった先 $f^K(s)$ と、たどる間の辺の値の積を $O(\log K)$ 時間で求めよ.
:::

各頂点 $i$ の行き先 $f(i)$ が 1 つずつ決まっている遷移について、$i$ から $K$ 回たどった先 $f^K(i)$ と、たどる間の辺の値の積を求めるデータ構造.
$2^k$ 回先の頂点の表と、$2^k$ 回たどる間の辺の値の積の表を分けて前計算しておき、$K$ を 2 進数で分解してたどる.

| 関数 | 計算量 | 操作 |
| --- | --- | --- |
| （コンストラクタ） | $O(N \log K_{\max})$ 時間・空間 | 構築 |
| `query` | $O(\log K)$ | $f^K(s)$ と、$s$ から $K$ 回たどる間の辺の値の積を求める |

ここで $N$ は頂点数、$K_{\max}$ はたどる回数の上限である.

## 2. 前提知識

- [Functional Graph](../../graph/functional-graph/): 各頂点から出る辺が高々 1 本のグラフ. ダブリングはこのグラフ上の移動を速くする.
- モノイド: 結合法則を満たす二項演算 $\cdot$ と単位元 $e$ をもつ集合. 辺の値の積に使う.

## 3. ダブリング

### 3.1. テーブル

頂点集合を $V = \{0, 1, \dots, N-1\}$ とし、遷移 $f \colon V \to V \cup \{-1\}$ が与えられているとする. $f(i) = -1$ は「$i$ からは進めない」ことを表す. $f(-1) = -1$ と約束する.

$L = \lfloor \log_2 K_{\max} \rfloor + 1$ とし、$k = 0, 1, \dots, L-1$ について

$$
\mathrm{nxt}_{k}(i) = f^{2^k}(i)
$$

を持つ. $f^{2^{k+1}} = f^{2^k} \circ f^{2^k}$ なので、

$$
\mathrm{nxt}_{0}(i) = f(i), \qquad
\mathrm{nxt}_{k+1}(i) = \mathrm{nxt}_{k}(\mathrm{nxt}_{k}(i))
$$

で $k$ の小さい順に埋められる. 各段は $N$ 個なので、時間・空間とも $O(NL) = O(N \log K_{\max})$ である.

### 3.2. $K$ 回先を求める

:::note[問題]
$s \in V$ と $0 \le K \le K_{\max}$ が与えられる. $f^K(s)$ を求めよ.
:::

$K = \sum_{k \in B} 2^k$（$B$ は $K$ の 2 進表記で立っているビットの集合）と書くと、

$$
f^K = \prod_{k \in B} f^{2^k}
$$

である. $f$ の合成は同じ関数どうしなので順序によらない. したがって $x \gets s$ から始めて、$k = 0, 1, \dots$ の順に $k \in B$ なら $x \gets \mathrm{nxt}_{k}(x)$ と更新すれば、最後の $x$ が $f^K(s)$ になる. 計算量は $O(\log K)$ である.

途中で $x = -1$ になったら、以降の更新でも $x = -1$ のままなので打ち切ってよい.

### 3.3. 辺の値の積

各辺 $i \to f(i)$ に、モノイド $(S, \cdot, e)$ の値 $a_i$ が付いているとする.
$i$ から $K$ 回たどる間の辺の値の積を

$$
P_K(i) = a_{i} \cdot a_{f(i)} \cdot \dots \cdot a_{f^{K-1}(i)}
$$

とする（$K = 0$ なら $P_0(i) = e$）.

:::note[問題]
$s \in V$ と $0 \le K \le K_{\max}$ が与えられる. $P_K(s)$ を求めよ.
:::

行き先の表
 $\mathrm{nxt}_k$ とは別に、値の表

$$
\mathrm{val}_k(i) = P_{2^k}(i)
$$

を持つ. $i$ から $2^{k+1}$ 回たどる道は、$i$ から $2^k$ 回たどる道と、$\mathrm{nxt}_k(i)$ から $2^k$ 回たどる道をつないだものなので、

$$
\mathrm{val}_0(i) = a_i, \qquad
\mathrm{val}_{k+1}(i) = \mathrm{val}_k(i) \cdot \mathrm{val}_k(\mathrm{nxt}_k(i))
$$

で埋められる. $\mathrm{nxt}_{k+1}(i) = -1$ のときは $\mathrm{val}_{k+1}(i)$ を使わないので、埋めなくてよい.

$K$ 回先を求めるときは、$x \gets s$, $p \gets e$ から始めて、$k = 0, 1, \dots$ の順に $k \in B$ なら

$$
p \gets p \cdot \mathrm{val}_k(x), \qquad x \gets \mathrm{nxt}_k(x)
$$

と更新する. 更新ごとに、$x$ から $2^k$ 回たどる道を、それまでたどった道の後ろにつなぐので、$p$ は道の順に掛けた積 $P_K(s)$ になる. $\cdot$ が可換でなくてよい.

:::note
根付き木で親をたどる遷移に使うと、LCA や、パス上の辺の値の積を $O(\log N)$ で求められる.
:::

## 4. 参考資料

- [ダブリングの基本概念とその応用 | アルゴリズムロジック](https://algo-logic.info/doubling/)（テーブルの定義と $K$ 回先の求め方）
- [Lowest Common Ancestor - Binary Lifting | cp-algorithms](https://cp-algorithms.com/graph/lca_binary_lifting.html)（木の LCA への応用）

## 5. コード

`S` はモノイドの型、`op` は積 $\cdot$、`e` は単位元を返す関数である.

- `doubling<S, op, e>(next_nodes, values, max_steps)`: `next_nodes[i]` $= f(i)$（行き先がなければ $-1$）、`values[i]` $= a_i$（辺 $i \to f(i)$ の値）、`max_steps` $= K_{\max}$ として構築する. $O(N \log K_{\max})$.
- `query(start, steps)`: $\bigl(f^{\mathrm{steps}}(\mathrm{start}),\ P_{\mathrm{steps}}(\mathrm{start})\bigr)$ を返す. 途中で進めなくなったら $(-1, e)$. $0 \le \mathrm{steps} \le K_{\max}$ であること. $O(\log \mathrm{steps})$.

```cpp title="doubling.cpp"
template <class S, auto op, auto e>
struct doubling {
 private:
  int n;
  int log_k;
  vector<vector<int>> nxt;  // nxt[k][i] = f^(2^k)(i). 進めなければ -1
  vector<vector<S>> val;    // val[k][i] = i から 2^k 回たどる間の辺の値の積

 public:
  doubling(const vector<int> &next_nodes, const vector<S> &values, long long max_steps) {
    n = ssize(next_nodes);

    log_k = 1;
    while ((1LL << log_k) <= max_steps) log_k++;

    nxt.assign(log_k, vector<int>(n, -1));
    val.assign(log_k, vector<S>(n, e()));
    nxt[0] = next_nodes;
    val[0] = values;

    for (int k = 0; k < log_k - 1; k++) {
      for (int i = 0; i < n; i++) {
        int j = nxt[k][i];
        if (j == -1) continue;
        nxt[k + 1][i] = nxt[k][j];
        val[k + 1][i] = op(val[k][i], val[k][j]);
      }
    }
  }

  // {start から steps 回たどった先, その間の辺の値の積}. 途中で進めなくなったら {-1, e()}
  pair<int, S> query(int start, long long steps) const {
    int now = start;
    S prod = e();
    for (int k = 0; steps > 0; k++, steps >>= 1) {
      if (!(steps & 1)) continue;
      prod = op(prod, val[k][now]);
      now = nxt[k][now];
      if (now == -1) return {-1, e()};
    }
    return {now, prod};
  }
};
```