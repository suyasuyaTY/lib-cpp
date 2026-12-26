---
title: "Trie"
category: automaton
tags: [接頭辞]
sidebar:
  order: 1
---
## 1. 概要

:::note[問題]
文字列の集合 $S$（最初は空）に対して、次のクエリを処理せよ.

- 文字列 $s$ が与えられる. $s$ を $S$ に追加せよ.
- 文字列 $s$ が与えられる. $s \in S$ か判定せよ.
- 文字列 $s$ が与えられる. $S$ の文字列のうち $s$ を接頭辞にもつものの個数を求めよ.
:::

**Trie**（トライ木、接頭辞木）は、文字列の集合を、共通の接頭辞を共有する根付き木で表すデータ構造である.

- 文字列 $s$ の挿入・完全一致の検索・「$s$ を接頭辞にもつ文字列があるか」の検索が、いずれも $O(|s|)$ でできる. 集合の大きさによらない.
- 各頂点 $v$ に $v$ を通る文字列の個数を持たせると、「$s$ を接頭辞にもつ文字列の個数」も $O(|s|)$ で求まる.
- 根から子を文字の順に深さ優先で辿ると、挿入した文字列を辞書順に列挙できる.

## 2. 前提知識

- 根付き木と深さ優先探索.

## 3. Trie

### 3.1. 構造

文字の集合を $\Sigma$ とし、文字列の集合 $S$ を考える. $S$ の Trie は次の性質をもつ根付き木である.

- 各頂点は、$S$ のいずれかの文字列の接頭辞と 1 対 1 に対応する. 根は空文字列に対応する.
- 接頭辞 $t$ に対応する頂点から、接頭辞 $tc$（$c\in\Sigma$）に対応する頂点へ、文字 $c$ のラベルが付いた辺がある.
- $S$ の文字列に対応する頂点に、印（受理）を付ける.

根から頂点 $v$ への辺のラベルを順に並べると、$v$ に対応する接頭辞になる. 頂点数は $1+\sum_{s\in S}|s|$ 以下である.

図 1 は $S=\lbrace\texttt{an},\texttt{and},\texttt{ant},\texttt{be},\texttt{bed}\rbrace$ の Trie で、各頂点の横に対応する接頭辞を書いた. 二重円は印の付いた頂点で、円の中の数は 3.2 節の $\mathrm{common}(v)$ である.

<svg viewBox="0 0 500 305" role="img" aria-label="an, and, ant, be, bed の 5 語を入れた Trie. 円の中の数はその頂点を通る単語の個数で, 二重円は単語の終わり" class="geo-figure">
  <defs>
    <marker id="trie-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" style="fill:currentColor" />
    </marker>
  </defs>
  <rect x="0.5" y="0.5" width="499" height="304" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <g fill="currentColor">
    <path d="M 236.4,50.2 L 164.8,103.9" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#trie-a)" />
    <path d="M 150.0,132.0 L 150.0,171.5" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#trie-a)" />
    <path d="M 140.4,204.0 L 105.5,254.8" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#trie-a)" />
    <path d="M 159.6,204.0 L 194.5,254.8" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#trie-a)" />
    <path d="M 263.6,50.2 L 335.2,103.9" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#trie-a)" />
    <path d="M 350.0,132.0 L 350.0,171.5" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#trie-a)" />
    <path d="M 350.0,207.0 L 350.0,251.5" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#trie-a)" />
    <circle cx="250" cy="40" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="250" y="45" text-anchor="middle" font-size="14">5</text>
    <circle cx="150" cy="115" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="150" y="120" text-anchor="middle" font-size="14">3</text>
    <text x="174" y="120" text-anchor="start" font-size="13" font-family="monospace" fill="currentColor">a</text>
    <circle cx="150" cy="190" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <circle cx="150" cy="190" r="13" fill="none" stroke="currentColor" stroke-width="1.2" />
    <text x="150" y="195" text-anchor="middle" font-size="14">3</text>
    <text x="174" y="195" text-anchor="start" font-size="13" font-family="monospace" fill="currentColor">an</text>
    <circle cx="95" cy="270" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <circle cx="95" cy="270" r="13" fill="none" stroke="currentColor" stroke-width="1.2" />
    <text x="95" y="275" text-anchor="middle" font-size="14">1</text>
    <text x="71" y="275" text-anchor="end" font-size="13" font-family="monospace" fill="currentColor">and</text>
    <circle cx="205" cy="270" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <circle cx="205" cy="270" r="13" fill="none" stroke="currentColor" stroke-width="1.2" />
    <text x="205" y="275" text-anchor="middle" font-size="14">1</text>
    <text x="229" y="275" text-anchor="start" font-size="13" font-family="monospace" fill="currentColor">ant</text>
    <circle cx="350" cy="115" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="350" y="120" text-anchor="middle" font-size="14">2</text>
    <text x="374" y="120" text-anchor="start" font-size="13" font-family="monospace" fill="currentColor">b</text>
    <circle cx="350" cy="190" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <circle cx="350" cy="190" r="13" fill="none" stroke="currentColor" stroke-width="1.2" />
    <text x="350" y="195" text-anchor="middle" font-size="14">2</text>
    <text x="374" y="195" text-anchor="start" font-size="13" font-family="monospace" fill="currentColor">be</text>
    <circle cx="350" cy="270" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <circle cx="350" cy="270" r="13" fill="none" stroke="currentColor" stroke-width="1.2" />
    <text x="350" y="275" text-anchor="middle" font-size="14">1</text>
    <text x="374" y="275" text-anchor="start" font-size="13" font-family="monospace" fill="currentColor">bed</text>
    <text x="276" y="45" text-anchor="start" font-size="12" fill="currentColor">(根)</text>
    <text x="193.1" y="72.7" text-anchor="middle" font-family="monospace" font-size="15">a</text>
    <text x="162.0" y="157.1" text-anchor="middle" font-family="monospace" font-size="15">n</text>
    <text x="112.8" y="227.9" text-anchor="middle" font-family="monospace" font-size="15">d</text>
    <text x="187.2" y="227.9" text-anchor="middle" font-family="monospace" font-size="15">t</text>
    <text x="306.9" y="72.7" text-anchor="middle" font-family="monospace" font-size="15">b</text>
    <text x="362.0" y="157.1" text-anchor="middle" font-family="monospace" font-size="15">e</text>
    <text x="362.0" y="234.6" text-anchor="middle" font-family="monospace" font-size="15">d</text>
  </g>
</svg>

### 3.2. 操作

文字列 $s$ について、根から $s$ の文字を 1 文字ずつ読んで辺を辿る.

- 挿入: 辿る辺がなければ新しい頂点を作って辿り、最後の頂点に印を付ける.
- 完全一致の検索: 辿る辺がなくなれば $s\notin S$. 最後まで辿れたら、最後の頂点に印があるかで判定する.
- 接頭辞の検索: 最後まで辿れたら、$s$ を接頭辞にもつ文字列が $S$ にある.

どの操作も 1 文字あたり子を 1 回引くだけなので $O(|s|)$ である（子を配列で持つ場合. 3.3 節）.

挿入のときに辿った各頂点のカウンタ $\mathrm{common}(v)$ を 1 増やしておくと、$\mathrm{common}(v)$ は $v$ に対応する接頭辞をもつ挿入済みの文字列の個数になる. 接頭辞 $s$ を辿り終えた頂点の $\mathrm{common}$ を見れば、$s$ を接頭辞にもつ文字列の個数が分かる.

### 3.3. 子の持ち方

各頂点の子の持ち方で、時間と空間のトレードオフがある.

| 子の持ち方 | 子を引く時間 | 空間 |
| --- | --- | --- |
| 長さ $\lvert\Sigma\rvert$ の配列 | $O(1)$ | $O(\lvert\Sigma\rvert)$ / 頂点 |
| `map`（平衡二分探索木） | $O(\log\lvert\Sigma\rvert)$ | $O(\text{子の数})$ / 頂点 |

英小文字（$|\Sigma|=26$）程度なら配列で持つのが速い. 文字の種類が多いときや頂点数が多くメモリが足りないときは `map` などを使う.

### 3.4. 辞書順と最長共通接頭辞

Trie は文字列の順序に関する性質をもつ.

- 根から深さ優先で辿り、各頂点で子を文字の小さい順に訪れると、印の付いた頂点は辞書順に訪れられる. 文字列 $s$ の頂点は $s$ を真の接頭辞にもつ文字列の頂点より先に訪れられるので、辞書順の「接頭辞は小さい」という規則とも合う.
- 2 つの文字列 $s,t\in S$ の最長共通接頭辞の長さは、$s$ と $t$ の頂点の最小共通祖先の深さに等しい.

整数を上位ビットから 0/1 の文字列とみて Trie に入れたものを Binary Trie という.

## 4. 参考資料

- [Trie - Wikipedia](https://en.wikipedia.org/wiki/Trie)（定義と、挿入・検索の計算量）
- [トライ木(Trie木) の解説と実装 - アルゴリズムロジック](https://algo-logic.info/trie-tree/)（5 章のコードの元になった実装. `common` による共有数の管理）

## 5. コード

- `trie<char_size, base>`: 文字 `c` を `c - base`（$0$ 以上 `char_size` 未満）に写して扱う. 英小文字なら `trie<26, 'a'>`.
- `insert(word, id)`: 文字列 `word` を番号 `id` で挿入する. `insert(word)` は挿入済みの個数を番号にする. 計算量 $O(|\mathit{word}|)$.
- `search(word)`: `word` を挿入したことがあるか. $O(|\mathit{word}|)$.
- `start_with(prefix)`: `prefix` を接頭辞にもつ文字列を挿入したことがあるか. $O(|\mathit{prefix}|)$.
- `count_prefix(prefix)`: `prefix` を接頭辞にもつ挿入済みの文字列の個数（重複を含む）. $O(|\mathit{prefix}|)$.
- `count()`: 挿入した文字列の個数. `size()`: 頂点数.
- `nodes[v].next[c]` で子を、`nodes[v].accept` で頂点 `v` で終わる文字列の番号を参照できる. 根は頂点 $0$.

```cpp title="trie.cpp"
template <int char_size, int base>
struct trie {
  struct node {
    array<int, char_size> next;  // 子の頂点番号. なければ -1
    vector<int> accept;          // この頂点で終わる文字列の番号
    int common = 0;              // この頂点を通る文字列の個数
    node() { next.fill(-1); }
  };
  vector<node> nodes;

  trie() : nodes(1) {}

  void insert(const string &word, int id) {
    int v = 0;
    nodes[v].common++;
    for (char ch : word) {
      int c = ch - base;
      if (nodes[v].next[c] == -1) {
        nodes[v].next[c] = nodes.size();
        nodes.emplace_back();
      }
      v = nodes[v].next[c];
      nodes[v].common++;
    }
    nodes[v].accept.push_back(id);
  }
  void insert(const string &word) { insert(word, count()); }

  // word を辿り終えた頂点. 辿れなければ -1
  int find(const string &word) const {
    int v = 0;
    for (char ch : word) {
      v = nodes[v].next[ch - base];
      if (v == -1) return -1;
    }
    return v;
  }

  bool search(const string &word) const {
    int v = find(word);
    return v != -1 && !nodes[v].accept.empty();
  }
  bool start_with(const string &prefix) const { return find(prefix) != -1; }
  int count_prefix(const string &prefix) const {
    int v = find(prefix);
    return v == -1 ? 0 : nodes[v].common;
  }

  int count() const { return nodes[0].common; }
  int size() const { return nodes.size(); }
};
```
