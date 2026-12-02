---
title: "サイクル検出"
sidebar:
  order: 1
---
## 1. 概要

グラフ $G = (V, E)$ にサイクルがあるかを判定し、あれば 1 つ求めるアルゴリズム.
深さ優先探索（DFS）で、探索中の頂点に戻る辺を見つける.
頂点数を $N$、辺数を $M$ として $O(N + M)$ で動く.

有向グラフ・無向グラフの両方に使える.

## 2. 前提知識

- 深さ優先探索（DFS）と DFS 木

## 3. 探索中の頂点に戻る辺

### 3.1. 頂点の 3 状態

DFS の途中で、各頂点 $v$ は次の 3 状態のどれかにある.

| 状態 | `visit[v]` | `finished[v]` | 意味 |
| --- | --- | --- | --- |
| 未訪問 | false | false | まだ $v$ に入っていない |
| 探索中 | true | false | $v$ に入ったが、まだ $v$ から戻っていない |
| 探索済み | true | true | $v$ から到達できる頂点をすべて調べ終えた |

探索中の頂点は DFS の根から現在の頂点 $u$ までの DFS 木上のパスにちょうど並んでいる.
根から $u$ までのパスを配列 `history` に持つ.

### 3.2. サイクルの判定

:::note[定理]
有向グラフ $G$ を、未訪問の頂点から DFS を繰り返して全頂点を訪問する.
$G$ にサイクルがあることと、DFS 中に「現在の頂点 $u$ から探索中の頂点 $w$ への辺 $u \to w$」が見つかることは同値である.
:::

<details><summary>証明</summary>

$(\Leftarrow)$ 頂点 $w$ が探索中なので、`history` 上に $w$ から $u$ への DFS 木のパスがある.
$w$ から $u$ へのパスに辺 $u \to w$ を加えるとサイクルになる.

$(\Rightarrow)$ $G$ のサイクル $C$ のうち、最初に訪問される頂点を $c$ とし、$C$ 上で $c$ の 1 つ手前の頂点を $u$ とする.
$c$ に入った時点で $C$ の他の頂点は未訪問なので、$c$ から戻るまでに $u$ は訪問される.
$u$ を調べている時点で $c$ は探索中であり、辺 $u \to c$ が見つかる.
辺 $u \to c$ を調べる前に別の「探索中の頂点への辺」が見つかって探索を打ち切った場合も、辺が見つかるという結論は変わらない.

</details>

サイクルを見つけたら、`history` を末尾から $w$ まで取り出すと、サイクルの頂点列が得られる.

### 3.3. 無向グラフ

無向グラフの辺 $\{u, v\}$ は $u \to v$ と $v \to u$ の 2 本の有向辺として持つ.
そのままでは、DFS 木の辺 $p \to u$ を逆にたどる $u \to p$ を「探索中の頂点への辺」と誤判定する.
そこで、DFS 木の親 $p$ へ戻る辺は無視する.

:::caution
親を**頂点**で判定しているので、$u$ と $p$ を結ぶ多重辺（長さ 2 のサイクル）は検出できない.
多重辺があるときは、辺に ID を付けて「親から来た辺」だけを無視する（[Lowlink](../../graph/lowlink/) のコードと同じ方法）.
:::

### 3.4. 計算量

各頂点に入るのは 1 回で、各辺を調べるのも高々 1 回なので $O(N + M)$.

## 4. 参考資料

- [Cycle (graph theory) - Wikipedia](https://en.wikipedia.org/wiki/Cycle_(graph_theory)#Cycle_detection)（DFS の後退辺によるサイクル検出）

## 5. コード

```cpp title="cycle_detection.cpp"
// G のサイクルを 1 つ求め, 頂点列 c_0, c_1, ..., c_{k-1} を返す（辺 c_i -> c_{i+1}, c_{k-1} -> c_0）.
// サイクルがなければ空の vector を返す.
// undirected = true のとき, G を無向グラフ（各辺を両方向に持つ）として扱う.
vector<int> find_cycle(const vector<vector<int>> &G, bool undirected = false) {
  int N = ssize(G);
  vector<bool> visit(N, false), finished(N, false);
  vector<int> history;  // 探索中の頂点

  // サイクルの始点を返す. 見つからなければ -1
  auto dfs = [&](auto &dfs, int v, int p) -> int {
    visit[v] = true;  // 行きがけ時に true になる
    history.push_back(v);
    for (int w : G[v]) {
      if (undirected && w == p) continue;  // 無向グラフでは親へ戻らない
      if (finished[w]) continue;           // w が探索済みならスキップ

      // w が探索中: サイクルを検出
      if (visit[w]) return w;

      int pos = dfs(dfs, w, v);
      if (pos != -1) return pos;
    }
    finished[v] = true;  // 帰りがけ時に true になる
    history.pop_back();  // 探索が完全に終了したので履歴から消す
    return -1;
  };

  for (int s = 0; s < N; s++) {
    if (visit[s]) continue;
    int pos = dfs(dfs, s, -1);
    if (pos == -1) continue;

    vector<int> cycle;
    while (true) {
      int v = history.back();
      history.pop_back();
      cycle.push_back(v);
      if (v == pos) break;
    }
    ranges::reverse(cycle);
    return cycle;
  }
  return {};
}
```

- `find_cycle(G, undirected)`: サイクルを 1 つ返す. なければ空. $O(N + M)$.
- 再帰の深さが最大 $N$ になるので、$N$ が大きいときはスタックサイズに注意する.
