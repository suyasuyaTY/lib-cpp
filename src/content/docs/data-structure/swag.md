---
title: "SWAG（Sliding Window Aggregation）"
status: verified
sidebar:
  order: 13
---
## 1. 概要

:::note[問題]
モノイドの元を入れるキュー $q$ がある. はじめ $q$ は空である. 次のクエリに答えよ.

- $x$ が与えられる. $q$ の末尾に $x$ を追加せよ.
- $q$ の先頭の要素を削除せよ.
- $q$ の要素を先頭から順に掛けた積を求めよ.
:::

キューに入っている要素全体の積（集約値）を高速に求めるデータ構造.
モノイドであれば何でもよく、min / max / sum / gcd のほか、行列積やアフィン変換の合成のような**非可換な演算**でも使える.

| 関数 | 計算量 | 操作 |
| --- | --- | --- |
| `push` | $O(1)$ | 末尾に追加 |
| `pop` | 償却 $O(1)$ | 先頭を削除 |
| `all_prod` | $O(1)$ | 全体の積 |

区間の左端・右端がともに単調に動く「しゃくとり法」で、区間の積を取りながら進めたいときに使う.

## 2. 前提知識

- **モノイド** $(S, \cdot, e)$: 集合 $S$ と二項演算 $\cdot$ の組で、次を満たすもの.
  - 結合法則: $(x \cdot y) \cdot z = x \cdot (y \cdot z)$
  - 単位元 $e$ をもつ: $x \cdot e = e \cdot x = x$
  - 交換法則は要らない.
- **スタック**: 末尾への追加と末尾からの削除が $O(1)$ でできる列.

## 3. SWAG

### 3.1. 2 つのスタックでキューを作る

キューの中身を $q_1, q_2, \dots, q_n$（$q_1$ が先頭）とし、これを前半 $q_1, \dots, q_k$ と後半 $q_{k+1}, \dots, q_n$ に分けて、2 つのスタックで持つ.

- **front**: 前半を、**先頭 $q_1$ がスタックの一番上**になるように持つ. 
- **back**: 後半を、**末尾 $q_n$ がスタックの一番上**になるように持つ. 

図 1 は $n=7$, $k=3$ の例である. 上の段が front、下の段が back で、どちらも左が底、右が一番上である. front は底から $q_3, q_2, q_1$ と積まれ、一番上の $q_1$ を `pop` で取り除く. back は底から $q_4,\dots,q_7$ と積まれ、`push` で右に積む.

<svg viewBox="0 0 470 240" role="img" aria-label="SWAG の 2 つのスタック. 上の段の front は左が底で q3, q2, q1 の順に並び一番上は q1. 下の段の back は左が底で q4 から q7 の順に並び一番上は q7. front の各マスには底までの積 F_i を, back は全体の積 B を持つ" class="geo-figure">
  <defs>
    <marker id="swag-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
    </marker>
  </defs>
  <rect x="0.5" y="0.5" width="469" height="239" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <g fill="currentColor">
    <rect x="80" y="50" width="70" height="50" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.6" />
    <text x="115.0" y="70" text-anchor="middle" font-size="15" fill="currentColor"><tspan dy="0">q</tspan><tspan dy="4" font-size="10">3</tspan></text>
    <text x="115.0" y="90" text-anchor="middle" font-size="12" fill="currentColor"><tspan dy="0">q</tspan><tspan dy="4" font-size="10">3</tspan></text>
    <rect x="150" y="50" width="70" height="50" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.6" />
    <text x="185.0" y="70" text-anchor="middle" font-size="15" fill="currentColor"><tspan dy="0">q</tspan><tspan dy="4" font-size="10">2</tspan></text>
    <text x="185.0" y="90" text-anchor="middle" font-size="12" fill="currentColor"><tspan dy="0">q</tspan><tspan dy="4" font-size="10">2</tspan><tspan dy="-4">q</tspan><tspan dy="4" font-size="10">3</tspan></text>
    <rect x="220" y="50" width="70" height="50" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.6" />
    <text x="255.0" y="70" text-anchor="middle" font-size="15" fill="currentColor"><tspan dy="0">q</tspan><tspan dy="4" font-size="10">1</tspan></text>
    <text x="255.0" y="90" text-anchor="middle" font-size="12" fill="currentColor"><tspan dy="0">q</tspan><tspan dy="4" font-size="10">1</tspan><tspan dy="-4">q</tspan><tspan dy="4" font-size="10">2</tspan><tspan dy="-4">q</tspan><tspan dy="4" font-size="10">3</tspan></text>
    <rect x="80" y="150" width="70" height="50" fill="#e5484d" fill-opacity="0.2" stroke="currentColor" stroke-opacity="0.6" />
    <text x="115.0" y="181" text-anchor="middle" font-size="15" fill="currentColor"><tspan dy="0">q</tspan><tspan dy="4" font-size="10">4</tspan></text>
    <rect x="150" y="150" width="70" height="50" fill="#e5484d" fill-opacity="0.2" stroke="currentColor" stroke-opacity="0.6" />
    <text x="185.0" y="181" text-anchor="middle" font-size="15" fill="currentColor"><tspan dy="0">q</tspan><tspan dy="4" font-size="10">5</tspan></text>
    <rect x="220" y="150" width="70" height="50" fill="#e5484d" fill-opacity="0.2" stroke="currentColor" stroke-opacity="0.6" />
    <text x="255.0" y="181" text-anchor="middle" font-size="15" fill="currentColor"><tspan dy="0">q</tspan><tspan dy="4" font-size="10">6</tspan></text>
    <rect x="290" y="150" width="70" height="50" fill="#e5484d" fill-opacity="0.2" stroke="currentColor" stroke-opacity="0.6" />
    <text x="325.0" y="181" text-anchor="middle" font-size="15" fill="currentColor"><tspan dy="0">q</tspan><tspan dy="4" font-size="10">7</tspan></text>
    <text x="68" y="80" text-anchor="end" font-size="14" fill="currentColor">front</text>
    <text x="68" y="180" text-anchor="end" font-size="14" fill="currentColor">back</text>
    <text x="115.0" y="42" text-anchor="middle" font-size="12" fill="currentColor">底</text>
    <text x="255.0" y="42" text-anchor="middle" font-size="12" fill="currentColor">一番上</text>
    <text x="115.0" y="142" text-anchor="middle" font-size="12" fill="currentColor">底</text>
    <text x="325.0" y="142" text-anchor="middle" font-size="12" fill="currentColor">一番上</text>
    <line x1="294" y1="75.0" x2="344" y2="75.0" stroke="currentColor" stroke-width="2" marker-end="url(#swag-arr)" />
    <text x="352" y="80.0" text-anchor="start" font-size="13" fill="currentColor">pop</text>
    <line x1="414" y1="175.0" x2="366" y2="175.0" stroke="currentColor" stroke-width="2" marker-end="url(#swag-arr)" />
    <text x="422" y="180.0" text-anchor="start" font-size="13" fill="currentColor">push</text>
    <text x="80" y="120" text-anchor="start" font-size="12" fill="currentColor">各マスの下段: <tspan dy="0">F</tspan><tspan dy="4" font-size="10">1</tspan><tspan dy="-4">, </tspan><tspan dy="0">F</tspan><tspan dy="4" font-size="10">2</tspan><tspan dy="-4">, </tspan><tspan dy="0">F</tspan><tspan dy="4" font-size="10">3</tspan><tspan dy="-4">（その位置から底までの積）</tspan></text>
    <text x="80" y="222" text-anchor="start" font-size="13" fill="currentColor"><tspan>B = </tspan><tspan dy="0">q</tspan><tspan dy="4" font-size="10">4</tspan><tspan dy="-4">q</tspan><tspan dy="4" font-size="10">5</tspan><tspan dy="-4">q</tspan><tspan dy="4" font-size="10">6</tspan><tspan dy="-4">q</tspan><tspan dy="4" font-size="10">7</tspan><tspan dy="-4">（back 全体の積）</tspan></text>
  </g>
</svg>

`pop` しようとして front が空のときは、back の要素を上から順に（$q_n, q_{n-1}, \dots, q_{k+1}$ の順に）front に積み替える.
すると front の一番上は back の底にあった要素、つまり先頭の要素になり、上の形が保たれる.

### 3.2. 累積の持ち方

:::note[問題]
キューの中身 $q_1, \dots, q_n$ を 3.1 節の 2 つのスタックで持つ. 追加・削除のたびに $O(1)$ で更新できる情報だけを使って、$q_1 \cdot q_2 \cdots q_n$ を $O(1)$ 時間で求めよ.
:::

各スタックには、
要素に加えて**キューの並び順で**掛けた累積を持たせる.
スタックは一番上でしか変化しないので、一番上を含む累積を持っておけば、追加・削除のたびに $O(1)$ で更新できる.

**front** の各位置には、その要素から front の底までをキューの順に掛けたもの、すなわち**右から左への累積**を持つ.
要素 $q_i$ の位置の累積は

$$
F_i = q_i \cdot q_{i+1} \cdots q_k
$$

であり、$q_i$ を積むときは一つ下の累積に $F_i = q_i \cdot F_{i+1}$ と**左から**掛ける.

**back** には、底から一番上までをキューの順に掛けたもの、すなわち**左から右への累積**

$$
B = q_{k+1} \cdot q_{k+2} \cdots q_n
$$

を持つ. $q_{n+1}$ を積むときは $B \leftarrow B \cdot q_{n+1}$ と**右から**掛ける.

すると、キュー全体の積は

$$
q_1 \cdot q_2 \cdots q_n = F_1 \cdot B
$$

で $O(1)$ で求まる.

### 3.3. 計算量

`push` と `all_prod` は $O(1)$ である. `pop` は積み替えが起きると $O(n)$ かかるが、各要素は

1. back に積まれる（1 回）
2. back から front へ積み替えられる（高々 1 回）
3. front から取り除かれる（高々 1 回）

という順にしか動かないので、操作を $Q$ 回行ったときの積み替えの合計は $Q$ 回以下である.
したがって `pop` は償却 $O(1)$ である.

## 4. 参考資料

- [Sliding Window Aggregation - data-structures (Scrapbox)](https://scrapbox.io/data-structures/Sliding_Window_Aggregation)（2 つのスタックで半群の積を持つ方法と償却計算量）
- [Minimum stack / Minimum queue - cp-algorithms](https://cp-algorithms.com/data_structures/stack_queue_modification.html)（累積の最小値を持つスタックと、2 つのスタックによるキュー）
- [Segtree - AtCoder Library](https://atcoder.github.io/ac-library/production/document_ja/segtree.html)（テンプレート引数 `op`, `e` のインターフェース）

## 5. コード

- `swag<S, op, e>`: モノイド $(S, \mathrm{op})$ の要素のキューを管理する. `e()` は単位元を返す. 交換法則は仮定しない.
- `push(x)`: 末尾に $x$ を追加する. $O(1)$.
- `pop()`: 先頭の要素を削除する. キューが空でないこと. 償却 $O(1)$.
- `all_prod()`: $\mathrm{op}(q_1, \dots, q_n)$ を返す. 空なら `e()`. $O(1)$.
- `size()`, `empty()`: 要素数、空かどうか. $O(1)$.

```cpp title="swag.cpp"
template <class S, S (*op)(S, S), S (*e)()>
struct swag {
  // 末尾に x を追加する. O(1)
  void push(S x) {
    back_val.push_back(x);
    back_sum = op(back_sum, x);
  }

  // 先頭の要素を削除する. 償却 O(1)
  void pop() {
    assert(!empty());
    if (front_agg.empty()) {
      // back の要素を右から順に front へ移す. front_agg は右から左への累積になる
      for (int i = (int)back_val.size() - 1; i >= 0; i--) {
        front_agg.push_back(front_agg.empty() ? back_val[i] : op(back_val[i], front_agg.back()));
      }
      back_val.clear();
      back_sum = e();
    }
    front_agg.pop_back();
  }

  // op(先頭, ..., 末尾) を返す. 空なら e(). O(1)
  S all_prod() const {
    return op(front_agg.empty() ? e() : front_agg.back(), back_sum);
  }

  int size() const { return front_agg.size() + back_val.size(); }
  bool empty() const { return size() == 0; }

 private:
  // キュー全体は f[m - 1], ..., f[1], f[0], back_val[0], back_val[1], ... の順に並ぶ（f は front のスタック. 底が f[0]）
  // front_agg[k] = op(f[k], f[k - 1], ..., f[0]). f の値そのものは使わないので持たない
  vector<S> front_agg;
  vector<S> back_val;  // back の要素（左から右の順）
  S back_sum = e();    // back_val の総積
};
```