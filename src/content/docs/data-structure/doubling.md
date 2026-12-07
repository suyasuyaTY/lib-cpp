---
title: "ダブリング"
sidebar:
  order: 11
---
## 1. 概要

各頂点 $i$ の行き先 $f(i)$ が 1 つずつ決まっている遷移について、$i$ から $K$ 回たどった先 $f^K(i)$ を求めるデータ構造.
$2^k$ 回先の表を前計算しておき、$K$ を 2 進数で分解してたどる.

| 関数 | 計算量 | 操作 |
| --- | --- | --- |
| （コンストラクタ） | $O(N \log K_{\max})$ 時間・空間 | 構築 |
| `query` | $O(\log K)$ | $f^K(s)$ を求める |

ここで $N$ は頂点数、$K_{\max}$ はたどる回数の上限である.

## 2. 前提知識

- [Functional Graph](../../graph/functional-graph/): 各頂点から出る辺が高々 1 本のグラフ. ダブリングはこのグラフ上の移動を速くする.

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

$K = \sum_{k \in B} 2^k$（$B$ は $K$ の 2 進表記で立っているビットの集合）と書くと、

$$
f^K = \prod_{k \in B} f^{2^k}
$$

である. $f$ の合成は同じ関数どうしなので順序によらない. したがって $x \gets s$ から始めて、$k = 0, 1, \dots$ の順に $k \in B$ なら $x \gets \mathrm{nxt}_{k}(x)$ と更新すれば、最後の $x$ が $f^K(s)$ になる. 計算量は $O(\log K)$ である.

途中で $x = -1$ になったら、以降の更新でも $x = -1$ のままなので打ち切ってよい.

:::note
同じ考え方で、$2^k$ 回先の頂点に加えて「$2^k$ 回たどる間の辺の重みの和（モノイドの積）」も持てば、$K$ 回たどる間の積も $O(\log K)$ で求められる. 根付き木で親をたどる遷移に使うと、LCA を $O(\log N)$ で求められる.
:::

## 4. 参考資料

- [ダブリングの基本概念とその応用 | アルゴリズムロジック](https://algo-logic.info/doubling/)（テーブルの定義と $K$ 回先の求め方）
- [Lowest Common Ancestor - Binary Lifting | cp-algorithms](https://cp-algorithms.com/graph/lca_binary_lifting.html)（木の LCA への応用）

## 5. コード

- `doubling(next_nodes, max_steps)`: `next_nodes[i]` $= f(i)$（行き先がなければ $-1$）、`max_steps` $= K_{\max}$ として構築する.
- `query(start, steps)`: $f^{\mathrm{steps}}(\mathrm{start})$ を返す. 途中で進めなくなったら $-1$. $0 \le \mathrm{steps} \le K_{\max}$ であること.

```cpp title="doubling.cpp"
class doubling {
 private:
  int n;
  int log_k;
  vector<vector<int>> dp;  // dp[k][i] = f^(2^k)(i)

 public:
  doubling(const vector<int> &next_nodes, long long max_steps) {
    n = ssize(next_nodes);

    log_k = 1;
    while ((1LL << log_k) <= max_steps) log_k++;

    dp.assign(log_k, vector<int>(n, -1));

    for (int i = 0; i < n; i++) {
      dp[0][i] = next_nodes[i];
    }

    for (int k = 0; k < log_k - 1; k++) {
      for (int i = 0; i < n; i++) {
        if (dp[k][i] != -1) dp[k + 1][i] = dp[k][dp[k][i]];
      }
    }
  }

  int query(int start, long long steps) {
    int now = start;
    for (int k = 0; steps > 0 && now >= 0; k++) {
      if (steps & 1) now = dp[k][now];
      steps >>= 1;
    }
    return now;
  }
};
```
