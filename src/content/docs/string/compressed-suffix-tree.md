---
title: "Compressed Suffix Tree"
category: suffix
tags: [部分文字列]
sidebar:
  order: 5
---
## 1. 概要

:::note[問題]
文字列 $S$ が与えられる. 次の値を求めよ.

- $S$ の異なる部分文字列の個数.
- $S$ の部分文字列 $T$ が与えられたときの、$S$ における $T$ の出現回数.
- $i, j$ が与えられたときの、2 つの接尾辞 $S[i, \dots)$ と $S[j, \dots)$ の最長共通接頭辞の長さ.
:::

文字列 $S$ の**接尾辞木**（Compressed Suffix Tree）は、$S$ のすべての接尾辞を入れた Trie で、子が 1 つしかない頂点をつぶして辺を文字列にしたものである.

- 頂点数は $2|S|$ 以下で、根から辿れる文字列が $S$ の部分文字列と 1 対 1 に対応する.
- 接尾辞配列（SA）と LCP 配列から、スタックを使って $O(|S|)$ で構築できる.
- 異なる部分文字列の個数、部分文字列の出現回数（部分木の葉の数）、2 つの接尾辞の最長共通接頭辞（最小共通祖先の深さ）などが木の上の計算になる.

## 2. 前提知識

- [Trie](../../string/trie/): 文字列の集合を共通の接頭辞を共有する木で表す.
- 接尾辞配列と LCP 配列（[AtCoder Library の `suffix_array`, `lcp_array`](https://atcoder.github.io/ac-library/production/document_ja/string.html)）: $\mathrm{sa}$ は接尾辞の開始位置を辞書順に並べた配列、$\mathrm{lcp}_i$ は接尾辞 $S[\mathrm{sa}_i,\dots)$ と $S[\mathrm{sa}_{i+1},\dots)$ の最長共通接頭辞の長さ.

## 3. 接尾辞木

### 3.1. 定義

$S$ の接尾辞をすべて入れた Trie では、頂点が $S$ の部分文字列に 1 対 1 に対応する. 接尾辞をすべて入れた Trie で、子がちょうど 1 つで接尾辞の終わりでもない頂点を取り除き、前後の辺をつないで辺のラベルを文字列にしたものを接尾辞木という.
各頂点 $v$ には、根から $v$ までのラベルをつないだ文字列の長さ $\operatorname{depth}(v)$ を持たせる. 辺のラベルは、$v$ の部分木の葉の接尾辞の開始位置 $\operatorname{start}(v)$ を 1 つ持っておけば $S[\operatorname{start}(v)+\operatorname{depth}(\text{親}),\ \operatorname{start}(v)+\operatorname{depth}(v))$ と復元できるので、文字列としては持たない.

終端文字を付けないので、ほかの接尾辞の接頭辞になっている接尾辞（$\texttt{banana}$ の $\texttt{a}$ など）は内部の頂点で終わる. ここでは、接尾辞が終わる内部の頂点の下に長さ 0 の辺で葉をつなぎ、どの接尾辞にもちょうど 1 つの葉を対応させる.

図 1 は $S=\texttt{banana}$ の接尾辞木である. 丸は内部の頂点（中の数は $\operatorname{depth}$）、四角は葉（中の数は接尾辞の開始位置、下は接尾辞）で、破線は長さ 0 の辺である.

<svg viewBox="0 0 540 345" role="img" aria-label="文字列 banana の接尾辞木. 丸は内部ノードで中の数は depth, 四角は葉で中の数は接尾辞の開始位置. 破線は長さ 0 の辺" class="geo-figure">
  <defs>
    <marker id="cst-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" style="fill:currentColor" />
    </marker>
  </defs>
  <rect x="0.5" y="0.5" width="539" height="344" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <g fill="currentColor">
    <path d="M 265.0,48.0 L 136.3,116.3" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#cst-a)" />
    <path d="M 280.0,57.0 L 280.0,108.5" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#cst-a)" />
    <path d="M 294.8,48.4 L 413.9,115.9" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#cst-a)" />
    <path d="M 110.6,139.1 L 69.2,201.3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#cst-a)" />
    <path d="M 129.4,139.1 L 169.7,199.6" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#cst-a)" />
    <path d="M 420.6,139.1 L 379.2,201.3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#cst-a)" />
    <path d="M 439.4,139.1 L 480.8,201.3" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#cst-a)" />
    <path d="M 171.4,229.7 L 138.4,285.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#cst-a)" />
    <path d="M 188.6,229.7 L 221.6,285.8" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#cst-a)" />
    <circle cx="280" cy="40" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="280" y="45" text-anchor="middle" font-size="14">0</text>
    <circle cx="120" cy="125" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="120" y="130" text-anchor="middle" font-size="14">1</text>
    <rect x="265" y="110" width="30" height="30" rx="3" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="280" y="130" text-anchor="middle" font-size="14" fill="currentColor">0</text>
    <text x="280" y="158" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">banana</text>
    <circle cx="430" cy="125" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="430" y="130" text-anchor="middle" font-size="14">2</text>
    <rect x="45" y="200" width="30" height="30" rx="3" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="60" y="220" text-anchor="middle" font-size="14" fill="currentColor">5</text>
    <text x="60" y="248" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a</text>
    <circle cx="180" cy="215" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="180" y="220" text-anchor="middle" font-size="14">3</text>
    <rect x="355" y="200" width="30" height="30" rx="3" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="370" y="220" text-anchor="middle" font-size="14" fill="currentColor">4</text>
    <text x="370" y="248" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">na</text>
    <rect x="475" y="200" width="30" height="30" rx="3" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="490" y="220" text-anchor="middle" font-size="14" fill="currentColor">2</text>
    <text x="490" y="248" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">nana</text>
    <rect x="115" y="285" width="30" height="30" rx="3" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="130" y="305" text-anchor="middle" font-size="14" fill="currentColor">3</text>
    <text x="130" y="333" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">ana</text>
    <rect x="215" y="285" width="30" height="30" rx="3" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="230" y="305" text-anchor="middle" font-size="14" fill="currentColor">1</text>
    <text x="230" y="333" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">anana</text>
    <text x="206.4" y="98.8" text-anchor="middle" font-family="monospace" font-size="15">a</text>
    <text x="319.0" y="87.6" text-anchor="middle" font-family="monospace" font-size="15">banana</text>
    <text x="361.1" y="76.0" text-anchor="middle" font-family="monospace" font-size="15">na</text>
    <text x="100.7" y="182.3" text-anchor="middle" font-family="monospace" font-size="15">ε</text>
    <text x="139.0" y="181.9" text-anchor="middle" font-family="monospace" font-size="15">na</text>
    <text x="410.7" y="182.3" text-anchor="middle" font-family="monospace" font-size="15">ε</text>
    <text x="449.3" y="182.3" text-anchor="middle" font-family="monospace" font-size="15">na</text>
    <text x="166.1" y="269.2" text-anchor="middle" font-family="monospace" font-size="15">ε</text>
    <text x="193.9" y="269.2" text-anchor="middle" font-family="monospace" font-size="15">na</text>
  </g>
</svg>

### 3.2. 頂点数

葉は $|S|$ 個ある. 根以外の内部の頂点は子を 2 つ以上もつ（子が 1 つの頂点は取り除いたか、長さ 0 の辺で葉をつないで子が 2 つ以上になった）ので、内部の頂点は $|S|$ 個以下で、頂点数は $2|S|$ 以下である.

### 3.3. SA・LCP との対応

葉を左から順に見ると、接尾辞が辞書順に並ぶ（子を辺のラベルの先頭の文字の順に並べた場合）. $\mathrm{sa}_i$ と $\mathrm{sa}_j$（$i<j$）の葉の最小共通祖先の $\operatorname{depth}$ は、2 つの接尾辞の最長共通接頭辞の長さ $\min(\mathrm{lcp}_i,\dots,\mathrm{lcp}_{j-1})$ に等しい.

### 3.4. 木の上で求まるもの

- 異なる部分文字列の個数: 根から辿れる文字列が部分文字列に対応するので、辺の長さの和 $\sum_{v\ne\text{根}}\bigl(\operatorname{depth}(v)-\operatorname{depth}(\text{親})\bigr)$ である. $\dfrac{|S|(|S|+1)}{2}-\sum_i\mathrm{lcp}_i$ とも書ける.
- 部分文字列 $T$ の出現回数: 根から $T$ を辿って止まった辺の下の頂点の、部分木の葉の数である.

## 4. SA と LCP からの構築

:::note[問題]
文字列 $S$ と、$S$ の接尾辞配列 $\mathrm{sa}$・LCP 配列 $\mathrm{lcp}$ が与えられる. $S$ の接尾辞木を $O(|S|)$ 時間で構築せよ.
:::

接尾辞を辞書順 $\mathrm{sa}_0,\mathrm{sa}_1,\dots$ に 1 つずつ葉として追加していく. 直前に追加した葉への経路上の、根と内部の頂点をスタック $\mathit{st}$ に持つ（葉は入れない）. スタックの底から上に向かって $\operatorname{depth}$ は狭義単調増加する.

接尾辞 $\mathrm{sa}_i$ を追加するとき、直前の接尾辞との最長共通接頭辞の長さを $x$（$i=0$ なら $x=0$、それ以外は $x=\mathrm{lcp}_{i-1}$）とする. 新しい葉は、直前の葉への経路上の深さ $x$ の位置から枝分かれする.

1. スタックの一番上の頂点の $\operatorname{depth}$ が $x$ より大きい間、スタックから取り出す. 深さ $x$ より先は新しい接尾辞と共通でないからで、木の頂点や辺は消さない. 根の $\operatorname{depth}$ は $0$ なので根は残る.
2. スタックの一番上の頂点 $u$ について、$\operatorname{depth}(u)<x$ なら、深さ $x$ の内部の頂点 $w$ を新しく作り、$u$ の最後の子 $c$ との間に挟む（$u$ の最後の子を $w$ に替え、$w$ の子を $c$ にする）. $w$ をスタックに積む. $\operatorname{depth}(u)=x$ なら $u$ をそのまま使う.
3. $\operatorname{depth}=|S|-\mathrm{sa}_i$ の葉を作り、スタックの一番上の頂点の最後の子として追加する.

手順 2 で挟む位置が $u$ の最後の子 $c$ の辺の上でよいのは、直前の接尾辞と深さ $x$ まで共通な接尾辞は辞書順で連続するので、新しい葉と共有する経路は直前の葉への経路、すなわち $u$ の最後の子の側にあるからである. $c$ が内部の頂点なら、$c$ の部分木全体が $w$ の下に移る.

例えば $\texttt{banana}$ で $\texttt{a}$ の次に $\texttt{ana}$ を追加するときは $x=1$ で、根と $\texttt{a}$ の葉の間に深さ 1 の頂点を挟み、深さ 1 の頂点の下に $\texttt{ana}$ の葉を追加する. 図 1 の深さ 1 の頂点がこの頂点で、$\texttt{a}$ の葉への辺は長さ 0 になる.

接尾辞 1 つにつき葉を 1 つ、内部の頂点を高々 1 つ作り、各内部の頂点はスタックに 1 回積まれて高々 1 回取り出されるので、SA と LCP が求まっていれば構築は $O(|S|)$ である. SA と LCP は AtCoder Library で $O(|S|)$（文字の種類数が多いときは $O(|S|\log|S|)$）で求まる.

## 5. 参考資料

- [Suffix tree - Wikipedia](https://en.wikipedia.org/wiki/Suffix_tree)（接尾辞木の定義、頂点数、部分文字列の検索や最長共通接頭辞への応用）
- [String - AtCoder Library](https://atcoder.github.io/ac-library/production/document_ja/string.html)（`suffix_array` と `lcp_array` の仕様）

## 6. コード

AtCoder Library の `suffix_array` と `lcp_array` を使う.

- `suffix_tree(s)`: 文字列 `s` の接尾辞木を作る. $O(|s|)$（SA の構築を除く）.
- `tree[v].depth`: 根から頂点 `v` までの文字列の長さ. `tree[v].start`: `v` の部分木の葉の接尾辞の開始位置の 1 つ（葉なら自身の接尾辞の開始位置）.
- `tree[v].child`: 子の頂点番号. 辞書順に並ぶ. 子がなければ葉. 根は頂点 $0$.
- `label(p, v)`: 親 `p` から子 `v` への辺のラベル（長さ 0 のこともある）.

```cpp title="suffix_tree.cpp"
struct suffix_tree {
  struct node {
    int depth, start;
    vector<int> child;
  };
  string s;
  vector<node> tree;

  explicit suffix_tree(const string &s) : s(s) {
    int n = s.size();
    tree.push_back({0, 0, {}});  // 根
    if (n == 0) return;
    vector<int> sa = suffix_array(s), lcp = lcp_array(s, sa);
    vector<int> st = {0};  // 直前の葉への経路上の根と内部の頂点
    for (int i = 0; i < n; i++) {
      int x = (i == 0 ? 0 : lcp[i - 1]);
      while (tree[st.back()].depth > x) st.pop_back();
      if (tree[st.back()].depth < x) {
        // 深さ x の頂点を, 最後の子との間に挟む
        int u = st.back(), c = tree[u].child.back();
        int w = tree.size();
        tree.push_back({x, tree[c].start, {c}});
        tree[u].child.back() = w;
        st.push_back(w);
      }
      int leaf = tree.size();
      tree.push_back({n - sa[i], sa[i], {}});
      tree[st.back()].child.push_back(leaf);
    }
  }

  string label(int p, int v) const {
    return s.substr(tree[v].start + tree[p].depth, tree[v].depth - tree[p].depth);
  }
};
```
