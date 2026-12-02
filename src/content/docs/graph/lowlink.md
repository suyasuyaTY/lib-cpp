---
title: "Lowlink"
sidebar:
  order: 4
---
## 1. 概要

Lowlink は無向グラフを DFS して、橋や関節点を $O(N+M)$ で求めるアルゴリズムである.

- **橋**: 削除すると連結成分の個数が増える辺
- **関節点**: 自身と接続する辺をすべて削除すると、連結成分の個数が増える頂点

各頂点 $v$ について DFS の訪問順 $ord[v]$ と、$v$ の部分木から後退辺で戻れる先 $low[v]$ を求め、$ord$ と $low$ の大小で橋・関節点を判定する.

## 2. 前提知識

- 深さ優先探索（DFS）と DFS 木
- **後退辺**: DFS 木の辺ではない、頂点とその祖先を結ぶ辺. 無向グラフを DFS すると、DFS 木の辺でない辺はすべて後退辺になる.

## 3. ord と low

各頂点 $v$ について、次の 2 つの値を持つ.

- $ord[v]$: DFS で $v$ を訪問した順番
- $low[v]$: $v$ の部分木から、木の辺を 0 本以上下り、後退辺を高々 1 本使って到達できる頂点の $ord$ の最小値

$v$ の子を $w_1, \dots, w_k$ とすると、$low[v]$ は帰りがけに次の式で計算できる.

$$
low[v] = \min\bigl(ord[v],\ \min_{l} low[w_l],\ \min \{\, ord[u] \mid (v, u) \text{ は後退辺} \,\}\bigr)
$$

## 4. 橋と関節点の判定

:::note[定理]
- DFS 木の辺 $(v,w)$（$v$ が親、$w$ が子）が橋であることと $ord[v] < low[w]$ は同値.
- 根でない頂点 $v$ が関節点であることと、ある子 $w$ について $ord[v] \leq low[w]$ は同値.
- DFS 木の根が関節点であることと、根の子が 2 個以上であることは同値.

DFS 木の辺でない辺（後退辺）は橋にならない.
:::

<details><summary>証明</summary>

DFS 木の辺 $(v,w)$ を考える. ただし $v$ は親、$w$ は子とする.
$low[w] \le ord[w]$ であり、$w$ の部分木から後退辺で戻れる先は $w$ の部分木か $w$ の祖先なので、$low[w]$ と $ord[v]$ の大小で 3 通りに分ける.

**$low[w] < ord[v]$ の場合.**
$w$ の部分木から、$v$ より前に訪問された祖先への後退辺が存在する.
つまり、$w$ の部分木から

$$
w\text{ の部分木} \rightarrow v\text{ の祖先} \rightarrow v
$$

という迂回路を通れる. 迂回路は辺 $(v,w)$ を使わないため、$(v,w)$ を削除しても $w$ の部分木は $v$ 側とつながっている.
頂点 $v$ を削除しても、$w$ の部分木は $v$ の祖先とつながっている.

**$low[w] = ord[v]$ の場合.**
$w$ の部分木から $v$ 自身へ戻る後退辺はあるが、$v$ より上の祖先へ戻る後退辺はない.
そのため、辺 $(v,w)$ を削除しても $v$ への迂回路があり、$(v,w)$ は**橋ではない**.
一方で頂点 $v$ 自体を削除すると、その迂回路の行き先も消えるので、$w$ の部分木は $v$ の親側から切り離される. よって $v$ は（根でなければ）**関節点である**.

**$low[w] > ord[v]$ の場合.**
$w$ の部分木から $v$ または $v$ より上の祖先へ戻る後退辺がない.
したがって、$w$ の部分木とそれより上の部分を結ぶ経路は DFS 木の辺 $(v,w)$ しかない. この辺を削除するとグラフが分断されるので、$(v,w)$ は**橋である**.
また、頂点 $v$ 自体を削除すると、$w$ の部分木は $v$ の親側から切り離されるため、$v$ は（根でなければ）**関節点である**.

以上から、橋の条件と、根でない頂点の関節点の条件が得られる.
根でない頂点 $v$ を削除したとき、どの子 $w$ についても $low[w] < ord[v]$ なら、すべての子の部分木が $v$ の祖先とつながっているので、$v$ は関節点ではない.

**DFS 木の根.**
根には親側がないため、上の関節点の条件をそのまま使えない.
根を削除したとき、DFS 木の子ごとの部分木を互いにつなぐ辺があれば、後から訪れる側はその辺を使って既訪問頂点へ到達し、根の別の子にはならない.
したがって、DFS 木において根の子が 2 個以上であることと、根が関節点であることは同値である.

</details>

:::note
多重辺があるとき、DFS で使ってきた親の**辺**だけを無視する.
`w == parent` として親頂点をすべて無視すると、同じ 2 頂点を結ぶ多重辺を後退辺として扱えず、誤って橋と判定することがある.
:::

## 5. 参考資料

- [Bridge (graph theory) - Wikipedia](https://en.wikipedia.org/wiki/Bridge_(graph_theory))（low を使った橋の判定）
- [Biconnected component - Wikipedia](https://en.wikipedia.org/wiki/Biconnected_component)（関節点の判定、根の扱い）

## 6. コード

```cpp title="lowlink.cpp"
struct LowLink {
  vector<int> ord, low;
  vector<int> articulation_points;    // 関節点
  vector<pair<int, int>> bridges;     // 橋 (親, 子)

  // 頂点数 N, 辺 edges[i] = (u_i, v_i) の無向グラフ
  LowLink(int N, const vector<pair<int, int>> &edges) : ord(N, -1), low(N) {
    vector<vector<pair<int, int>>> G(N);  // (行き先, 辺 ID)
    for (int id = 0; id < ssize(edges); id++) {
      auto [u, v] = edges[id];
      G[u].emplace_back(v, id);
      G[v].emplace_back(u, id);
    }

    int timer = 0;
    auto dfs = [&](auto &dfs, int v, int parent_edge) -> void {
      ord[v] = low[v] = timer++;

      int child_count = 0;
      bool is_articulation = false;

      for (auto [w, edge_id] : G[v]) {
        if (edge_id == parent_edge) continue;

        if (ord[w] == -1) {
          // (v, w) は DFS 木の辺
          child_count++;
          dfs(dfs, w, edge_id);
          low[v] = min(low[v], low[w]);

          if (ord[v] < low[w]) {
            bridges.push_back({v, w});
          }

          if (parent_edge != -1 && ord[v] <= low[w]) {
            is_articulation = true;
          }
        } else if (ord[w] < ord[v]) {
          // (v, w) は祖先 w へ戻る後退辺
          // 既に探索した子孫への辺の可能性もあるため, ord[w] < ord[v] の条件を付けている
          low[v] = min(low[v], ord[w]);
        }
      }

      if (parent_edge == -1 && child_count >= 2) {
        is_articulation = true;
      }

      if (is_articulation) articulation_points.push_back(v);
    };

    // 非連結グラフにも対応する
    for (int v = 0; v < N; v++) {
      if (ord[v] == -1) dfs(dfs, v, -1);
    }
  }
};
```

- `LowLink(N, edges)`: 無向グラフ（多重辺・非連結でもよい）から構築する. $O(N + M)$.
- `bridges`: 橋の一覧. 各要素は DFS 木での (親, 子).
- `articulation_points`: 関節点の一覧.
- `ord[v]`, `low[v]`: 3 章の値.
- 再帰の深さが最大 $N$ になるので、$N$ が大きいときはスタックサイズに注意する.
