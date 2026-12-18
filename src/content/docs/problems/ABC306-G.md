---
title: ABC306 G - Return to 1
description: DFS 木の深さから閉歩道の長さの最大公約数を求め、フロベニウスの硬貨問題の定理で指定歩数の実現可能性を示す
problem: https://atcoder.jp/contests/abc306/tasks/abc306_g
problemCategory: cycle-gcd
uses: [math/linear-diophantine-equation]
status: verified
---
:::note[問題]
$N$ 頂点 $M$ 辺の有向グラフが与えられる. 頂点 $1$ から出発し、有向辺をちょうど $K=10^{10^{100}}$ 回たどって頂点 $1$ に戻れるか判定せよ. 同じ頂点や辺を何度使ってもよい.

テストケース数は $1\le T\le 2\times 10^5$. 各ケースで $2\le N\le 2\times 10^5$、$1\le M\le 2\times 10^5$、$1\le U_i,V_i\le N$. 自己ループと多重辺はない. 全ケースの $N$ の総和、$M$ の総和はそれぞれ $2\times 10^5$ 以下.
:::

## 頂点 1 に戻れる歩数の最大公約数

頂点 $1$ から出発して頂点 $1$ に戻る歩道を、ここでは閉歩道と呼ぶ. 正の長さの閉歩道の長さ全体を $L$ とする. $L$ が空なら答えは `No` なので、まず $L\ne\varnothing$ とし、$G=\gcd L$ とおく.

:::note[主張]
ちょうど $K=10^{10^{100}}$ 歩で頂点 $1$ に戻れる必要十分条件は $G\mid K$ である.
:::

### 必要条件

$K$ 歩で戻れるなら $K\in L$ である. $G$ は $L$ の全ての要素を割り切るので $G\mid K$ である.

### 十分条件

$G\mid K$ とする. $L$ のうち $2N$ 未満の長さを $\ell_1,\ldots,\ell_k$ とする. **$\gcd(\ell_1,\ldots,\ell_k)=G$ となることは次章で示す.**

閉歩道は頂点 $1$ で何度でもつなげられるので、長さ $\ell_i$ を硬貨の額面とみなす.

:::note[定理]
[フロベニウスの硬貨問題（一次不定方程式 4.4 節）](../../math/linear-diophantine-equation/) より、$m=\min_i\ell_i$、$A=\max_i\ell_i$ とすると、$(m/G-1)A$ 以上の $G$ の倍数は全て額面 $\ell_1,\ldots,\ell_k$ の硬貨で支払える.
:::

本問では $m,A<2N$ より

$$
(m/G-1)A<(2N)^2\le (4\times 10^5)^2<K.
$$

従って $K=\ell_1x_1+\cdots+\ell_kx_k$ を満たす非負整数 $x_1,\ldots,x_k$ が存在する. 長さ $\ell_i$ の閉歩道を $x_i$ 回ずつつなげれば、ちょうど $K$ 歩で頂点 $1$ に戻れる.

## 無数の閉歩道から最大公約数を求める

頂点 $1$ から到達でき、かつ頂点 $1$ に戻れる頂点を有効と呼ぶ. 有効な頂点間の辺だけを考える. 有効性は元のグラフと逆グラフで頂点 $1$ から探索すれば判定できる.

頂点 $1$ を根とする DFS 木を作り、頂点 $v$ の深さを $d_v$ とする. 辺 $u\to v$ ごとに、頂点 $1$ から $v$ に到達する次の $2$ 通りの歩数を比べる.

| 経路 | 歩数 |
| --- | --- |
| DFS 木をたどって $v$ に行く | $d_v$ |
| DFS 木をたどって $u$ に行き、辺 $u\to v$ を使う | $d_u+1$ |

歩数の差を $\Delta(u,v)=d_u+1-d_v$ とおく. 木辺なら $d_v=d_u+1$ なので $\Delta(u,v)=0$ である. 非木辺では負になる場合もある.

:::note[主張]
任意の正整数 $a$ について、次の条件は同値である.

- 全ての有効な辺 $u\to v$ で $a\mid\Delta(u,v)$.
- 全ての閉歩道の長さが $a$ の倍数である.
:::

### 全ての差が $a$ の倍数なら、任意の閉歩道の長さも $a$ の倍数

<details><summary>証明</summary>

長さ $h$ の閉歩道 $v_0\to v_1\to\cdots\to v_h$（$v_0=v_h=1$）を取る. 各辺の差を足し合わせると、途中の頂点の深さが全て打ち消し合う.

$$
\begin{aligned}
\sum_{i=0}^{h-1}\Delta(v_i,v_{i+1})
&=(d_{v_0}+1-d_{v_1})+\cdots+(d_{v_{h-1}}+1-d_{v_h})\\
&=h+d_{v_0}-d_{v_h}=h.
\end{aligned}
$$

各項が $a$ の倍数なので $a\mid h$ である. 木辺の項は $0$ なので、閉歩道の長さは通過した非木辺の $\Delta$ の総和に等しい.

</details>

### 全ての閉歩道の長さが $a$ の倍数なら、各辺の差も $a$ の倍数

<details><summary>証明</summary>

有効な非木辺 $u\to v$ を固定する. 頂点 $v$ から $1$ への単純な帰路 $R_v$ を $1$ 本選び、長さを $r_v$ とする. $v=1$ なら空の帰路を使う.

頂点 $v$ に着くまでの $2$ 通りの経路に **同じ帰路 $R_v$** をつなげる.

| 閉歩道 | 長さ |
| --- | --- |
| $1$ から木辺で $v$ に行き、$R_v$ で戻る | $d_v+r_v$ |
| $1$ から木辺で $u$ に行き、辺 $u\to v$ を通り、$R_v$ で戻る | $d_u+1+r_v$ |

両方の長さが $a$ の倍数なので、差

$$
(d_u+1+r_v)-(d_v+r_v)=\Delta(u,v)
$$

も $a$ の倍数である. 長さ $0$ の場合も $a\mid 0$ なので議論は変わらない.

</details>

### 長さが $2N$ 未満の閉歩道だけで十分な理由

$L\ne\varnothing$ とする. 全閉歩道の正の長さの最大公約数を $G=\gcd L$ とおいた. 有効な辺の差と閉歩道の長さは公約数が一致するので、

$$
G=\gcd\{|\Delta(u,v)|\mid u\to v\text{ は有効な辺}\}.
$$

DFS 木の深さ $d_u,d_v$ と単純な帰路の長さ $r_v$ はいずれも高々 $N-1$ なので、

$$
\Delta(u,v)
=\underbrace{(d_u+1+r_v)}_{\le 2N-1}
-\underbrace{(d_v+r_v)}_{\le 2N-2}.
$$

:::note[性質]
$L'=\{\ell\in L\mid \ell\le 2N-1\}$、$G'=\gcd L'$ とする. 閉歩道の長さを $2N-1$ 以下に限定しても最大公約数は変わらない.

$$
\boxed{G=G'}
$$
:::

<details><summary>証明</summary>

- $G\mid G'$：$L'\subseteq L$ なので、$G$ は $L'$ の全ての要素を割り切る.
- $G'\mid G$：各有効辺 $u\to v$ について、$d_u+1+r_v$ は $L'$ の要素であり、$d_v+r_v$ も $0$ または $L'$ の要素である. 従って $G'$ は差 $\Delta(u,v)$ を割り切る. 全有効辺の差の最大公約数は $G$ なので $G'\mid G$ である.

$G,G'$ は正整数なので $G=G'$ が成り立つ.

</details>

従って十分条件の証明では、硬貨の額面を $L'$ に限定できる. 実装では $L'$ を列挙せず、各辺の $\Delta(u,v)$ から $G$ を求める.

## 判定

最大公約数の初期値を $0$ とする. 正の長さの閉歩道があれば、辺の差の総和が正になるので、少なくとも $1$ 本の辺の差は非零である. 従って最大公約数が $0$ のままなら `No` である.

$G>0$ のとき、$K=2^{10^{100}}5^{10^{100}}$ かつ $G<2N$ より、$G\mid K$ かどうかは **$G$ を $2$ と $5$ で割れるだけ割って $1$ になるか** で判定できる.

## コード

頂点は $0$ 始まりとする. `dfs_depth` は再帰の代わりにスタックを使い、未到達の頂点には $-1$ を返す. 逆グラフの探索結果 `back` は頂点 $1$ に戻れるかの判定に使う. `gcd` は負の差も絶対値で扱う.

各ケースの時間計算量は $O(N+M\log N)$ 以内、空間計算量は $O(N+M)$ である.

```cpp title="ABC306-G.cpp"
vector<int> dfs_depth(const vector<vector<int>>& graph) {
  int n = graph.size();
  vector<int> depth(n, -1), next_edge(n);
  vector<int> st = {0};
  depth[0] = 0;
  while (!st.empty()) {
    int u = st.back();
    if (next_edge[u] == (int)graph[u].size()) {
      st.pop_back();
      continue;
    }
    int v = graph[u][next_edge[u]++];
    if (depth[v] != -1) continue;
    depth[v] = depth[u] + 1;
    st.push_back(v);
  }
  return depth;
}

bool solve() {
  int n, m;
  cin >> n >> m;
  vector<vector<int>> graph(n), rev(n);
  while (m--) {
    int u, v;
    cin >> u >> v;
    --u;
    --v;
    graph[u].push_back(v);
    rev[v].push_back(u);
  }

  auto depth = dfs_depth(graph);
  auto back = dfs_depth(rev);
  int g = 0;
  for (int u = 0; u < n; ++u) {
    if (depth[u] == -1 || back[u] == -1) continue;
    for (int v : graph[u]) {
      if (back[v] == -1) continue;
      g = gcd(g, depth[u] + 1 - depth[v]);
    }
  }

  if (g == 0) return false;
  while (g % 2 == 0) g /= 2;
  while (g % 5 == 0) g /= 5;
  return g == 1;
}

int main() {
  int t;
  cin >> t;
  while (t--) Yes(solve());
}
```
