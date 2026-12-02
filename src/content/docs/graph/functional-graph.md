---
title: "Functional Graph"
sidebar:
  order: 2
---
## 1. 概要

各頂点 $v$ から出る辺が高々 1 本の有向グラフ（$v \to f(v)$）を **Functional Graph** という.
$f(v) = -1$ は「$v$ から出る辺がない」ことを表す.

Functional Graph の各連結成分は、**サイクル 1 つ**または**終端の頂点 1 つ**（$f(v) = -1$ の頂点）を根とし、根に向かって木がぶら下がった形をしている.
このページの `Functional_Graph` は、根（サイクルまたは終端）と、辺の向きを逆にしたグラフを $O(N)$ で求める.

辺を逆向きにすると、各連結成分は根から外向きに伸びる根付き木（根がサイクルのときは、サイクルの各頂点から伸びる木の集まり）になるので、木 DP などがそのまま使える.

## 2. 前提知識

- 有向グラフ・連結成分の基本的な用語

## 3. Functional Graph の構造

### 3.1. 連結成分の形

:::note[定理]
Functional Graph $G$ の各連結成分 $C$ について、次のどちらか一方だけが成り立つ.

1. $C$ はサイクルをちょうど 1 つ含み、$f(v) = -1$ の頂点を含まない.
2. $C$ はサイクルを含まず、$f(v) = -1$ の頂点をちょうど 1 つ含む.

どちらの場合も、$C$ の任意の頂点から $f$ をたどると、1 ならサイクルに、2 なら終端の頂点に到達する.
:::

<details><summary>証明</summary>

$C$ の頂点数を $k$ とする. 各頂点から出る辺は高々 1 本なので、$C$ の辺数は $k$ 以下である.
$C$ は（向きを無視して）連結なので、辺数は $k - 1$ 以上である.

- 辺数が $k - 1$ のとき: $C$ は木なのでサイクルを含まない. 出る辺のない頂点はちょうど 1 つ.
- 辺数が $k$ のとき: 出る辺のない頂点はない. 向きを無視したとき、連結で辺数が頂点数に等しいグラフはサイクル $Z$ をちょうど 1 つ含む. 各頂点の出次数が 1 なので、$Z$ は有向サイクルになる.

任意の頂点 $v$ から $v, f(v), f(f(v)), \dots$ とたどると、$C$ は有限なので、終端の頂点で止まるか、同じ頂点を 2 回通ってサイクルに入る.

</details>

### 3.2. 根の求め方

各頂点の状態を「未訪問」「今回たどっているパス上」「処理済み」の 3 つで管理する.
未訪問の頂点 $s$ から $s, f(s), f(f(s)), \dots$ とたどり、通った頂点を配列 `path` に積む.
たどっている途中の頂点 $v$ で、次のどれかが起きたら止まる.

| 止まった理由 | 根 |
| --- | --- |
| $v = -1$ になった | `path` の末尾の頂点（終端）が新しい根 |
| $v$ が今回の `path` 上にある | `path` の中で $v$ 以降の頂点が新しいサイクル |
| $v$ が処理済み | 新しい根はない（既に見つけた根に合流する） |

止まったら `path` 上の頂点をすべて処理済みにする.
各頂点は 1 回ずつ `path` に積まれるので、全体で $O(N)$.

## 4. 参考資料

- [Pseudoforest - Wikipedia](https://en.wikipedia.org/wiki/Pseudoforest)（Functional Graph の連結成分がサイクルを高々 1 つ含むこと）

## 5. コード

```cpp title="functional_graph.cpp"
struct Functional_Graph {
 private:
  int N;          // 頂点数
  vector<int> f;  // 入力, -1の場合行き先なし

  void build() {
    G.assign(N, {});
    roots.clear();

    for (int v = 0; v < N; v++) {
      if (f[v] != -1) G[f[v]].push_back(v);
    }

    vector<int> state(N, -1);  // -1: 未訪問, 0: 今回の探索パス上にある, 1:処理済み
    for (int sv = 0; sv < N; sv++) {
      if (state[sv] != -1) continue;

      vector<int> path;
      int v = sv;

      while (true) {
        if (v == -1) {
          if (!path.empty()) {
            roots.push_back({{path.back()}, false});
          }
          break;
        }

        if (state[v] == -1) {
          state[v] = 0;
          path.push_back(v);
          v = f[v];
          continue;
        }

        if (state[v] == 0) {
          vector<int> cycle;
          bool in_cycle = false;
          for (int u : path) {
            if (u == v) in_cycle = true;
            if (in_cycle) cycle.push_back(u);
          }
          roots.push_back({cycle, true});
          break;
        }

        if (state[v] == 1) {
          break;
        }
      }

      for (int u : path) state[u] = 1;
    }
  }

 public:
  // functional_graphの向きを逆にした時に、根となるグループ
  struct Root {
    vector<int> V;
    bool cycle;  // 根がサイクルになっていない場合はfalse
  };

  vector<Root> roots;     // 根
  vector<vector<int>> G;  // functional_graphの向きを逆にした辺

  Functional_Graph(const vector<int> &f) : N(ssize(f)), f(f) { build(); }
};
```

- `Functional_Graph(f)`: $f(v)$（行き先がなければ $-1$）から構築する. $O(N)$.
- `roots`: 連結成分ごとの根. `V` は根の頂点列で、`cycle = true` のときサイクルの頂点（$f$ でたどる順）、`cycle = false` のとき終端の頂点 1 つ.
- `G`: 辺の向きを逆にしたグラフ. `G[u]` は $f(v) = u$ となる頂点 $v$ の一覧.

:::caution
`G` にはサイクル上の辺（の逆向き）も含まれる.
根がサイクルのとき、`G` で木をたどるには、サイクルの頂点へ戻る辺をスキップする.
:::
