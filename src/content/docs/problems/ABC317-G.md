---
title: ABC317 G - Rearranging
description: 正則二部多重グラフ、完全マッチング分解
problem: https://atcoder.jp/contests/abc317/tasks/abc317_g
problemCategory: flow
status: verified
uses: [flow/bipartite-matching, flow/max-flow]
---

:::note[問題]
$N$ 行 $M$ 列の整数の表 $A$ が与えられる. $1,\ldots,N$ は表全体にちょうど $M$ 個ずつ現れる.
各行を独立に並べ替えて、すべての列を $1,\ldots,N$ の順列にできるか判定せよ. 可能なら並べ替えた表 $B$ を $1$ つ出力せよ.

$1\le N,M\le 100$, $1\le A_{i,j}\le N$.
:::

## 1 列を作るには

各行を自由に並べ替えられるので、入力で何列目にあったかは忘れてよい. $B$ の $1$ 列目を作るには、**各行から $1$ 個ずつ、値がすべて異なるように選ぶ**.

例えば、次の $A$ で $1$ 行目から $1$、$2$ 行目から $2$ を選ぶと、$3$ 行目から選べる値がなくなる.

$$
A=\begin{pmatrix}
1&1&3\\
2&3&3\\
1&2&2
\end{pmatrix}
$$

$2$ 行目から $3$ を選べば、$3$ 行目から $2$ を選べる. 行ごとの選択をまとめて決めるために、行と値を結ぶ二部グラフ $G$ を作る.

- 左側に各行を表す頂点 $R_1,\ldots,R_N$ を置く.
- 右側に各値を表す頂点 $V_1,\ldots,V_N$ を置く.
- マス $(i,j)$ ごとに、$R_i$ と $V_{A_{i,j}}$ を結ぶ辺を $1$ 本張る.

例えば $1$ 行目には $1$ が $2$ 個あるので、$R_1$ と $V_1$ の間には辺を $2$ 本張る.

辺 $R_i V_x$ を選ぶことは、$i$ 行目から値 $x$ を $1$ 個選ぶことに対応する. 各 $R_i$ からも各 $V_x$ からも辺をちょうど $1$ 本ずつ選びたいので、**$B$ の $1$ 列を作るには $G$ の完全マッチングを $1$ つ求めればよい**.

例の完全マッチング $R_1V_1, R_2V_3, R_3V_2$ を太線で示す. 選んだ辺が水平になるように、値の頂点を上から $V_1,V_3,V_2$ の順に並べた.

<svg viewBox="0 0 640 300" role="img" aria-label="左は各頂点の次数が 3 の二部グラフ. 行 1 と値 1、行 2 と値 3、行 3 と値 2 を結ぶ多重辺から各 1 本を選ぶ. 右は選んだ 3 本を削除したグラフで、全頂点の次数が 2 になる." class="geo-figure" style="width:100%;max-width:640px">
  <defs>
    <g id="abc317-g-base">
      <path d="M44 84 Q140 44 236 84 M44 174 Q140 134 236 174 M44 264 Q140 224 236 264 M44 84 L236 174 M44 174 L236 264 M44 264 L236 84" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".65"/>
    </g>
    <g id="abc317-g-nodes">
      <g fill="var(--sl-color-bg)" stroke="currentColor" stroke-width="2">
        <circle cx="44" cy="84" r="22"/>
        <circle cx="44" cy="174" r="22"/>
        <circle cx="44" cy="264" r="22"/>
        <circle cx="236" cy="84" r="22"/>
        <circle cx="236" cy="174" r="22"/>
        <circle cx="236" cy="264" r="22"/>
      </g>
      <text x="44" y="91">R₁</text>
      <text x="44" y="181">R₂</text>
      <text x="44" y="271">R₃</text>
      <text x="236" y="91">V₁</text>
      <text x="236" y="181">V₃</text>
      <text x="236" y="271">V₂</text>
    </g>
  </defs>
  <g fill="currentColor" text-anchor="middle" font-size="21">
    <g transform="translate(8 0)">
      <text x="140" y="28">1 列目を選ぶ</text>
      <use href="#abc317-g-base"/>
      <path d="M44 84 H236 M44 174 H236 M44 264 H236" stroke="var(--sl-color-accent-high)" stroke-width="6"/>
      <use href="#abc317-g-nodes"/>
    </g>
    <path d="M290 174 H348 M334 160 L348 174 L334 188" stroke="currentColor" stroke-width="3" fill="none"/>
    <g transform="translate(352 0)">
      <text x="140" y="28">選んだ辺を削除</text>
      <use href="#abc317-g-base"/>
      <use href="#abc317-g-nodes"/>
    </g>
  </g>
</svg>

## どの完全マッチングを選んでもよい理由

例で $1$ 列目を $(1,3,2)^\top$ とすると、未使用の値は次のようになる.

| 行 | 初期状態 | 1 列目を作った後 | 2 列目に $(3,2,1)^\top$ を選んだ後 |
| --- | --- | --- | --- |
| $1$ | $1,1,3$ | $1,3$ | $1$ |
| $2$ | $2,3,3$ | $2,3$ | $3$ |
| $3$ | $1,2,2$ | $1,2$ | $2$ |

$1$ 列目を作った後は、各行に $2$ 個ずつ値があり、各値も表全体に $2$ 個ずつある. つまり、列数を $3$ から $2$ に減らした同じ問題になる.

一般に、未作成の列数を $d$ とする. 未使用のマスに対応する辺だけを持つグラフを $G_d$ とすると、初期状態の $G_M$ では全頂点の次数が $M$ である. 完全マッチングの辺を削除すると、**全頂点の次数がちょうど $1$ ずつ減る**. よって $G_d$ は常に $d$ 正則である.

:::note[主張]
$d\ge 1$ のとき、$d$ 正則な二部多重グラフ $G_d$ には完全マッチングが存在する.
:::

<details><summary>証明</summary>

行の集合 $S$ を任意に選び、$S$ に属する行に現れる未使用の値の集合を $\Gamma(S)$ とする.

$S$ の各行に未使用のマスは $d$ 個あるので、$S$ から出る辺は多重辺も数えて $d|S|$ 本ある. 辺の行き先はすべて $\Gamma(S)$ に属し、各値には表全体でも $d$ 本しか辺が入らない. よって

$$
d|S|\le d|\Gamma(S)|.
$$

$d>0$ より $|S|\le |\Gamma(S)|$ である. [二部マッチングの Hall の結婚定理](../../flow/bipartite-matching/#4-hall-の結婚定理) より、全行を覆うマッチングが存在する. 行と値はともに $N$ 個なので、全行を覆うマッチングは完全マッチングである.

</details>

したがって、完全マッチングを任意に $1$ つ求めて辺を削除する操作を $M$ 回くり返せる. 各マスをちょうど $1$ 回使い、各列が順列になるので、答えは常に `Yes` である.

## コード

行と値を $0$ 始まりにし、`edges` に未使用のマスを組 $(i,x)$ として持つ. 頂点番号は行 $i$ が $i$、値 $x$ が $N+x$ である.

列ごとに、始点から各行へ、各値から終点へ容量 $1$ の辺を張る. また、未使用のマス $(i,x)$ ごとに行 $i$ から値 $x$ へ容量 $1$ の辺を張る. 行から値への辺のうち、流量 $1$ の辺を出力に使い、流量 $0$ の辺だけを次の列に引き継ぐ. 多重辺にも別々の辺番号を割り当てるので、同じ組 $(i,x)$ が複数あっても $1$ 個ずつ使える.

$G_d$ に対する最大流の頂点数は $O(N)$、辺数は $O(Nd)$ である. 最大流量は $N$ なので、増加路を $1$ 本ずつ探す場合でも $1$ 列あたり $O(N^2d)$ 時間で済む. $d=1,\ldots,M$ について足すと、全体の時間計算量は $O(N^2M^2)$、空間計算量は $O(NM)$ である.

```cpp title="ABC317-G.cpp"
int main() {
  int n, m;
  cin >> n >> m;
  vector<pii> edges;
  for (int i = 0; i < n; i++) {
    for (int j = 0; j < m; j++) {
      int x;
      cin >> x;
      edges.emplace_back(i, x - 1);
    }
  }

  vector b(n, vector<int>(m));
  int s = 2 * n, t = s + 1;
  for (int j = 0; j < m; j++) {
    mf_graph<int> g(t + 1);
    for (int i = 0; i < n; i++) {
      g.add_edge(s, i, 1);
      g.add_edge(n + i, t, 1);
    }
    vector<int> ids;
    for (auto [i, x] : edges) ids.push_back(g.add_edge(i, n + x, 1));
    g.flow(s, t);

    edges.clear();
    for (int id : ids) {
      auto e = g.get_edge(id);
      int i = e.from, x = e.to - n;
      if (e.flow) b[i][j] = x + 1;
      else edges.emplace_back(i, x);
    }
  }

  Yes();
  for (auto& row : b) {
    for (int j = 0; j < m; j++) cout << row[j] << (j + 1 == m ? '\n' : ' ');
  }
}
```
