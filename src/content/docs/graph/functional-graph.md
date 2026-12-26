---
title: "Functional Graph"
status: verified
category: traversal
tags: [閉路]
sidebar:
  order: 2
---

## 1. 概要

:::note[問題]
整数 $N$ と、各頂点 $v$（$0 \le v < N$）の行き先 $f(v)$（$0 \le f(v) < N$ または $f(v) = -1$）が与えられる. 辺 $v \to f(v)$（$f(v) = -1$ なら辺なし）からなる有向グラフについて、各連結成分のサイクル、またはサイクルのない連結成分の $f(v) = -1$ の頂点を求めよ.
:::

各頂点 $v$ から出る辺が高々 1 本の有向グラフ（$v \to f(v)$）を **Functional Graph** という.
$f(v) = -1$ は「$v$ から出る辺がない」ことを表す.

Functional Graph の各連結成分は、**サイクル 1 つ**または**終端の頂点 1 つ**（$f(v) = -1$ の頂点）を根とし、根に向かって木がぶら下がった形をしている.
このページの `functional_graph` は、根（サイクルまたは終端）と、辺の向きを逆にしたグラフを $O(N)$ で求める.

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

### 3.3. 動作例

5 章の `functional_graph` で、次の Functional Graph の根を求める. $f(9) = -1$ で、他の頂点 $v$ は図の辺 $v \to f(v)$ を持つ.
図は、すべての頂点を処理し終えた状態を表す. 青の頂点が根、灰色の頂点が根以外の頂点である.

<svg viewBox="0 0 500 304" role="img" aria-label="すべての頂点を処理した状態. 根はサイクル 1→2→3→1, サイクル 6→7→8→6, 終端 9" class="geo-figure" style="max-width:500px">
  <path d="M56,50 L106,50" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-opacity:1" />
  <path d="M114,50 L105,54.5 L105,45.5 Z" style="fill:currentColor;fill-opacity:1" />
  <path d="M142.8,59.6 L190.8,95.6" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M197.2,100.4 L187.3,98.6 L192.7,91.4 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <path d="M197.2,119.6 L149.2,155.6" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M142.8,160.4 L147.3,151.4 L152.7,158.6 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <path d="M130,154 L130,74" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M130,66 L134.5,75 L125.5,75 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <path d="M277.2,160.4 L229.2,124.4" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-opacity:1" />
  <path d="M222.8,119.6 L232.7,121.4 L227.3,128.6 Z" style="fill:currentColor;fill-opacity:1" />
  <path d="M346,50 L386,50" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-opacity:1" />
  <path d="M394,50 L385,54.5 L385,45.5 Z" style="fill:currentColor;fill-opacity:1" />
  <path d="M419.6,62.8 L455.6,110.8" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M460.4,117.2 L451.4,112.7 L458.6,107.3 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <path d="M457.2,139.6 L409.2,175.6" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M402.8,180.4 L407.3,171.4 L412.7,178.6 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <path d="M392.3,174.2 L406.6,73.8" style="fill:none;stroke:var(--sl-color-accent);stroke-width:3;stroke-opacity:1" />
  <path d="M407.7,65.8 L410.9,75.4 L402,74.1 Z" style="fill:var(--sl-color-accent);fill-opacity:1" />
  <path d="M146,240 L206,240" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-opacity:1" />
  <path d="M214,240 L205,244.5 L205,235.5 Z" style="fill:currentColor;fill-opacity:1" />
  <circle cx="40" cy="50" r="16" style="fill:currentColor;fill-opacity:0.18;stroke:currentColor;stroke-width:1.4" />
  <text x="40" y="55" text-anchor="middle" font-size="15" fill="currentColor">0</text>
  <circle cx="130" cy="50" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="130" y="55" text-anchor="middle" font-size="15" fill="currentColor">1</text>
  <circle cx="210" cy="110" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="210" y="115" text-anchor="middle" font-size="15" fill="currentColor">2</text>
  <circle cx="130" cy="170" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="130" y="175" text-anchor="middle" font-size="15" fill="currentColor">3</text>
  <circle cx="290" cy="170" r="16" style="fill:currentColor;fill-opacity:0.18;stroke:currentColor;stroke-width:1.4" />
  <text x="290" y="175" text-anchor="middle" font-size="15" fill="currentColor">4</text>
  <circle cx="330" cy="50" r="16" style="fill:currentColor;fill-opacity:0.18;stroke:currentColor;stroke-width:1.4" />
  <text x="330" y="55" text-anchor="middle" font-size="15" fill="currentColor">5</text>
  <circle cx="410" cy="50" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="410" y="55" text-anchor="middle" font-size="15" fill="currentColor">6</text>
  <circle cx="470" cy="130" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="470" y="135" text-anchor="middle" font-size="15" fill="currentColor">7</text>
  <circle cx="390" cy="190" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="390" y="195" text-anchor="middle" font-size="15" fill="currentColor">8</text>
  <circle cx="230" cy="240" r="16" style="fill:var(--sl-color-accent);fill-opacity:0.3;stroke:var(--sl-color-accent);stroke-width:1.4" />
  <text x="230" y="245" text-anchor="middle" font-size="15" fill="currentColor">9</text>
  <circle cx="130" cy="240" r="16" style="fill:currentColor;fill-opacity:0.18;stroke:currentColor;stroke-width:1.4" />
  <text x="130" y="245" text-anchor="middle" font-size="15" fill="currentColor">10</text>
  <text x="250" y="292" text-anchor="middle" font-size="14" fill="currentColor">path = [（空）]</text>
</svg>

- 頂点 $0$ から $0, 1, 2, 3$ とたどると、$f(3) = 1$ が `path` 上にあるので、サイクル $1 \to 2 \to 3 \to 1$ が根になる.
- 頂点 $4$ からたどると、$f(4) = 2$ が処理済みなので、新しい根はない.
- 頂点 $5$ から $5, 6, 7, 8$ とたどると、$f(8) = 6$ が `path` 上にあるので、サイクル $6 \to 7 \to 8 \to 6$ が根になる.
- 頂点 $9$ は $f(9) = -1$ なので、頂点 $9$ だけからなる根（終端）になる. 頂点 $10$ からたどると、$f(10) = 9$ が処理済みなので、新しい根はない.

## 4. 参考資料

- [Pseudoforest - Wikipedia](https://en.wikipedia.org/wiki/Pseudoforest)（Functional Graph の連結成分がサイクルを高々 1 つ含むこと）
- [グラフのサイクル検出 (閉路検出) by DFS - けんちょんの競プロ精進記録](https://drken1215.hatenablog.com/entry/2023/05/20/200517)（Functional グラフでのサイクルの求め方. 3.3 節の図の描き方）

## 5. コード

- `functional_graph(f)`: $f(v)$（行き先がなければ $-1$）から構築する. $O(N)$.
- `roots`: 連結成分ごとの根. `V` は根の頂点列で、`cycle = true` のときサイクルの頂点（$f$ でたどる順）、`cycle = false` のとき終端の頂点 1 つ.
- `G`: 辺の向きを逆にしたグラフ. `G[u]` は $f(v) = u$ となる頂点 $v$ の一覧.

```cpp title="functional_graph.cpp"
struct functional_graph {
 private:
  int N;
  vector<int> f;  // 行き先. なければ -1

  void build() {
    G.assign(N, {});
    roots.clear();

    for (int v = 0; v < N; v++) {
      if (f[v] != -1) G[f[v]].push_back(v);
    }

    vector<int> state(N, -1);  // -1: 未訪問, 0: 今回の path 上, 1: 処理済み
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
  struct root {
    vector<int> V;
    bool cycle;  // V がサイクルなら true, 終端なら false
  };

  vector<root> roots;
  vector<vector<int>> G;  // 辺を逆向きにしたグラフ

  functional_graph(const vector<int> &f) : N(ssize(f)), f(f) { build(); }
};
```


:::caution
`G` にはサイクル上の辺（の逆向き）も含まれる.
根がサイクルのとき、`G` で木をたどるには、サイクルの頂点へ戻る辺をスキップする.

根 `r` がサイクルのとき、`r.V` $= (c_0, c_1, \dots, c_{k-1})$ は $f(c_i) = c_{i+1}$（添字は $\bmod k$）の順に並んでいる.
そのため、`G[`$c_i$`]` に含まれるサイクルの頂点は $c_{i-1}$ だけで、木の頂点 $v$ の `G[v]` にサイクルの頂点は含まれない.
したがって、各 $c_i$ から `G[`$c_i$`]` のうち $c_{i-1}$ 以外をたどれば、$c_i$ を根とする木だけをたどれる（$k = 1$ のときは $c_{i-1} = c_0$ で、自己ループを除く）.

```cpp
for (auto &r : fg.roots) {
  int k = ssize(r.V);
  for (int i = 0; i < k; i++) {
    int c = r.V[i];
    int prev = r.cycle ? r.V[(i + k - 1) % k] : -1;  // f(prev) = c となるサイクルの頂点
    for (int w : fg.G[c]) {
      if (w == prev) continue;
      dfs(w);  // w 以下は木の頂点だけなので, G をそのままたどってよい
    }
  }
}
```
:::
