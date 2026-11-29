---
title: "Trie"
tags: [string-search]
sidebar:
  order: 2
---
## 1. 概要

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

- `Trie<char_size, base>`: 文字 `c` を `c - base`（$0$ 以上 `char_size` 未満）に写して扱う. 英小文字なら `Trie<26, 'a'>`.
- `insert(word, id)`: 文字列 `word` を番号 `id` で挿入する. `insert(word)` は挿入済みの個数を番号にする. 計算量 $O(|\mathit{word}|)$.
- `search(word)`: `word` を挿入したことがあるか. $O(|\mathit{word}|)$.
- `start_with(prefix)`: `prefix` を接頭辞にもつ文字列を挿入したことがあるか. $O(|\mathit{prefix}|)$.
- `count_prefix(prefix)`: `prefix` を接頭辞にもつ挿入済みの文字列の個数（重複を含む）. $O(|\mathit{prefix}|)$.
- `count()`: 挿入した文字列の個数. `size()`: 頂点数.
- `nodes[v].next[c]` で子を、`nodes[v].accept` で頂点 `v` で終わる文字列の番号を参照できる. 根は頂点 $0$.

```cpp title="trie.cpp"
template <int char_size, int base>
struct Trie {
  struct Node {
    array<int, char_size> next;  // 子の頂点番号. なければ -1
    vector<int> accept;          // この頂点で終わる文字列の番号
    int common = 0;              // この頂点を通る文字列の個数
    Node() { next.fill(-1); }
  };
  vector<Node> nodes;

  Trie() : nodes(1) {}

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
