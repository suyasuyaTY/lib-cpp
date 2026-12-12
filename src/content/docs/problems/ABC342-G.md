---
problemCategory: dual-segment-tree
description: 区間 chmax と更新の取り消しを処理し、指定位置の値を答える
title: ABC342 G - Retroactive Range Chmax
problem: https://atcoder.jp/contests/abc342/tasks/abc342_g
submission: https://atcoder.jp/contests/abc342/submissions/78663136
uses: [data-structure/dual-segment-tree]
status: verified
---
[問題](https://atcoder.jp/contests/abc342/tasks/abc342_g) / [提出コード](https://atcoder.jp/contests/abc342/submissions/78663136)

## 問題

長さ $N$ の整数列 $A$ に対して、次の 3 種類の操作を $Q$ 回順に処理する.

1. $l \le i \le r$ について $A_i \leftarrow \max(A_i, x)$ とする.
2. $i$ 回目の操作（まだ取り消されていないタイプ 1 の操作）を取り消す.
3. 現在の $A_i$ を出力する.

制約は $N, Q \le 2 \times 10^5$.

## 1. 条件の言いかえ

chmax は何回かけても、かけた順番によらず「$x$ の最大値をとる」だけである.
したがって、取り消しを含めた現在の値は

$$
A_i = \max\Bigl(A_i^{\text{初期}},\ \max \lbrace x : \text{取り消されていない操作 } (l, r, x) \text{ で } l \le i \le r \rbrace\Bigr)
$$

と書ける. よって問題は次のように言いかえられる.

> 区間 $[l, r]$ に値 $x$ を追加する・取り除く操作と、位置 $i$ を含む区間に追加されている値の最大値を求める操作を処理せよ.

## 2. 双対セグメント木への帰着

[双対セグメント木](../../data-structure/dual-segment-tree/) と同じく、区間 $[l, r]$ を $O(\log N)$ 個のノードに分解し、それらのノードに $x$ を書き込む.
位置 $i$ の値は、葉 $i$ から根までのノードに書き込まれた値の最大値である.

ただし取り消しがあるので、各ノードに 1 つの値ではなく**値の多重集合**を持たせる.

- 追加: 分解した各ノードの多重集合に $x$ を入れる.
- 取り消し: 同じ区間を同じノードに分解し、各ノードの多重集合から $x$ を 1 つ消す.
- 取得: 葉から根までの各ノードの多重集合の最大値と、初期値の $\max$ をとる.

$\max$ は可換で、値を書き込んだ順序によらず最大値は変わらないので、作用を子へ下ろす `push` は不要であるので、ライブラリをもとに簡易的な双対セグメント木を実装する.

- `range_insert(l, r, x)` / `range_erase(l, r, x)`: 区間 $[l, r)$ を分解した各ノードに $x$ を追加する / $x$ を 1 つ削除する.
- `get(i, init_value)`: 葉 $i$ から根までの各ノードの最大値と `init_value` の最大値を返す.

```cpp
struct dual_segtree {
  int n;
  vector<erasable_priority_queue> node;

  dual_segtree(int n) : n(n), node(2 * n) {}

  void range_insert(int l, int r, int x) {
    l += n;
    r += n;

    while (l < r) {
      if (l & 1) {
        node[l++].push(x);
      }
      if (r & 1) {
        node[--r].push(x);
      }

      l >>= 1;
      r >>= 1;
    }
  }

  void range_erase(int l, int r, int x) {
    l += n;
    r += n;

    while (l < r) {
      if (l & 1) {
        node[l++].remove(x);
      }
      if (r & 1) {
        node[--r].remove(x);
      }

      l >>= 1;
      r >>= 1;
    }
  }

  int get(int i, int init_value) {
    int res = init_value;

    for (int k = i + n; k > 0; k >>= 1) {
      res = max(res, node[k].top());
    }
    return res;
  }
};
```

## 3. 削除できる優先度付きキュー

各ノードで必要なのは「追加」「削除」「最大値」なので、`priority_queue` を 2 本使って削除を遅延させる.

- `add`: 追加された値.
- `erase`: `add` から消したい値.
- 最大値を求めるときは、`add.top() == erase.top()` の間、両方から取り除く. その後の `add.top()` が最大値である（空なら $-\infty$）.

1 回の操作で $O(\log N)$ 個のノードを触り、各ノードの操作はならし $O(\log Q)$ なので、全体で $O(Q \log N \log Q)$ である.

- `push(x)` / `remove(x)`: $x$ を追加する / $x$ を 1 つ削除する. `remove` する値は追加済みであること.
- `top()`: 最大値を返す. 空なら $-\infty$ の代わりに $0$ を返す（$A_i$ と $x$ は $1$ 以上なので、`get` の結果は変わらない）.

```cpp
struct erasable_priority_queue {
  priority_queue<int> add;
  priority_queue<int> erase;

  void push(int x) {
    add.push(x);
  }

  void remove(int x) {
    erase.push(x);
  }

  int top() {
    while (!erase.empty() && !add.empty() && add.top() == erase.top()) {
      add.pop();
      erase.pop();
    }
    if (add.empty()) return 0;
    return add.top();
  }
};
```
