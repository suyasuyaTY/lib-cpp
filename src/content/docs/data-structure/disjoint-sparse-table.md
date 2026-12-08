---
title: "Disjoint Sparse Table"
status: verified
sidebar:
  order: 10
---
## 1. 概要

:::note[問題]
モノイドの元の列 $a_0, \dots, a_{N-1}$ が与えられる. $a$ は変化しない. 次のクエリに答えよ.

- $l < r$ が与えられる. 積 $a_l \cdot a_{l+1} \cdots a_{r-1}$ を、演算 $O(1)$ 回で求めよ.
:::

更新のない列 $a_0, \dots, a_{N-1}$ に対して、**モノイド**の区間積を $O(1)$ で求めるデータ構造.
区間を**重ならない**左右の 2 区間に分け、それぞれの前計算済みの積を 1 回掛けて答える.

| 関数 | 計算量 | 操作 |
| --- | --- | --- |
| （コンストラクタ） | $O(N \log N)$ 時間・空間 | 構築 |
| `prod` | $O(1)$（演算 1 回） | 区間積 |
| `get` | $O(1)$ | 一点取得 |

前計算を $O(N \log \log N)$ に減らした Sqrt Tree（クエリは演算 2 回）もあるが、競技プログラミングでは DST で足りることが多い.

## 2. 前提知識

- **モノイド** $(S, \cdot, e)$: 集合 $S$ と二項演算 $\cdot$ の組で、次を満たすもの.
  - 結合法則: $(x \cdot y) \cdot z = x \cdot (y \cdot z)$
  - 単位元 $e$ をもつ: $x \cdot e = e \cdot x = x$
  - 交換法則は要らない.
- [スパーステーブル](../../data-structure/sparse-table/)

## 3. Disjoint Sparse Table

### 3.1. 段とブロック

簡単のため $N = 2^K$ とする. 段 $k$（$0 \le k < K$）では、列を長さ $2^{k+1}$ のブロック $[j 2^{k+1}, (j+1) 2^{k+1})$ に区切り、各ブロックをさらに長さ $2^k$ の左半分と右半分に分ける.
$l<r$ について、区間 $[l,r)$ の積 $a_l\cdot a_{l+1}\cdots a_{r-1}$ を $a[l:r)$ と書く. ブロックの中央を $m = j 2^{k+1} + 2^k$ として、

$$
\mathrm{table}_{k, i} =
\begin{cases}
a[i:m) & (i \text{ が左半分 } [m - 2^k, m) \text{ にある}) \\
a[m:i+1) & (i \text{ が右半分 } [m, m + 2^k) \text{ にある})
\end{cases}
$$

を持つ. つまり、左半分では中央から左へ伸ばした累積積（suffix 積）、右半分では中央から右へ伸ばした累積積（prefix 積）である.
どちらも中央から 1 要素ずつ伸ばしながら

$$
\mathrm{table}_{k, i} = a_i \cdot \mathrm{table}_{k, i+1} \ (\text{左半分}), \\
\mathrm{table}_{k, i} = \mathrm{table}_{k, i-1} \cdot a_i \ (\text{右半分})
$$

で計算できるので、各段 $O(N)$、全体で $O(N \log N)$ 時間・空間である.
段 $0$ では左右の半分の長さが $1$ なので、$\mathrm{table}_{0, i} = a[i:i+1) = a_i$ となる.

図 1 は $N=8$ のときの各段の $\mathrm{table}_{k,i}$ の中身である（セルの $a[l:r)$ は区間 $[l,r)$ の積）. 太い青線がブロックの中央 $m$、太い黒線がブロックの境界で、青く塗った左半分には中央から左へ、赤く塗った右半分には中央から右へ伸ばした積が入る.

<svg viewBox="0 0 530 262" role="img" aria-label="N = 8 の Disjoint Sparse Table の各段の中身. a[l:r) は区間 [l, r) の積. 太い青線がブロックの中央, 太い黒線がブロックの境界" class="geo-figure">
  <rect x="0.5" y="0.5" width="529" height="261" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <g fill="currentColor">
    <text x="105.0" y="42" text-anchor="middle" font-size="12" fill="currentColor">i=0</text>
    <text x="159.0" y="42" text-anchor="middle" font-size="12" fill="currentColor">i=1</text>
    <text x="213.0" y="42" text-anchor="middle" font-size="12" fill="currentColor">i=2</text>
    <text x="267.0" y="42" text-anchor="middle" font-size="12" fill="currentColor">i=3</text>
    <text x="321.0" y="42" text-anchor="middle" font-size="12" fill="currentColor">i=4</text>
    <text x="375.0" y="42" text-anchor="middle" font-size="12" fill="currentColor">i=5</text>
    <text x="429.0" y="42" text-anchor="middle" font-size="12" fill="currentColor">i=6</text>
    <text x="483.0" y="42" text-anchor="middle" font-size="12" fill="currentColor">i=7</text>
    <text x="66" y="85.0" text-anchor="end" font-size="13" fill="currentColor">段 2</text>
    <rect x="78" y="60" width="54" height="40" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="105.0" y="85.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[0:4)</text>
    <rect x="132" y="60" width="54" height="40" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="159.0" y="85.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[1:4)</text>
    <rect x="186" y="60" width="54" height="40" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="213.0" y="85.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[2:4)</text>
    <rect x="240" y="60" width="54" height="40" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="267.0" y="85.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[3:4)</text>
    <rect x="294" y="60" width="54" height="40" fill="#e5484d" fill-opacity="0.2" stroke="currentColor" stroke-opacity="0.5" />
    <text x="321.0" y="85.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[4:5)</text>
    <rect x="348" y="60" width="54" height="40" fill="#e5484d" fill-opacity="0.2" stroke="currentColor" stroke-opacity="0.5" />
    <text x="375.0" y="85.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[4:6)</text>
    <rect x="402" y="60" width="54" height="40" fill="#e5484d" fill-opacity="0.2" stroke="currentColor" stroke-opacity="0.5" />
    <text x="429.0" y="85.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[4:7)</text>
    <rect x="456" y="60" width="54" height="40" fill="#e5484d" fill-opacity="0.2" stroke="currentColor" stroke-opacity="0.5" />
    <text x="483.0" y="85.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[4:8)</text>
    <line x1="294" y1="55" x2="294" y2="105" class="geo-accent" stroke-width="3" />
    <line x1="78" y1="60" x2="78" y2="100" stroke="currentColor" stroke-width="2.2" />
    <line x1="510" y1="60" x2="510" y2="100" stroke="currentColor" stroke-width="2.2" />
    <text x="66" y="143.0" text-anchor="end" font-size="13" fill="currentColor">段 1</text>
    <rect x="78" y="118" width="54" height="40" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="105.0" y="143.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[0:2)</text>
    <rect x="132" y="118" width="54" height="40" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="159.0" y="143.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[1:2)</text>
    <rect x="186" y="118" width="54" height="40" fill="#e5484d" fill-opacity="0.2" stroke="currentColor" stroke-opacity="0.5" />
    <text x="213.0" y="143.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[2:3)</text>
    <rect x="240" y="118" width="54" height="40" fill="#e5484d" fill-opacity="0.2" stroke="currentColor" stroke-opacity="0.5" />
    <text x="267.0" y="143.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[2:4)</text>
    <rect x="294" y="118" width="54" height="40" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="321.0" y="143.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[4:6)</text>
    <rect x="348" y="118" width="54" height="40" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="375.0" y="143.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[5:6)</text>
    <rect x="402" y="118" width="54" height="40" fill="#e5484d" fill-opacity="0.2" stroke="currentColor" stroke-opacity="0.5" />
    <text x="429.0" y="143.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[6:7)</text>
    <rect x="456" y="118" width="54" height="40" fill="#e5484d" fill-opacity="0.2" stroke="currentColor" stroke-opacity="0.5" />
    <text x="483.0" y="143.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[6:8)</text>
    <line x1="186" y1="113" x2="186" y2="163" class="geo-accent" stroke-width="3" />
    <line x1="402" y1="113" x2="402" y2="163" class="geo-accent" stroke-width="3" />
    <line x1="78" y1="118" x2="78" y2="158" stroke="currentColor" stroke-width="2.2" />
    <line x1="294" y1="118" x2="294" y2="158" stroke="currentColor" stroke-width="2.2" />
    <line x1="510" y1="118" x2="510" y2="158" stroke="currentColor" stroke-width="2.2" />
    <text x="66" y="201.0" text-anchor="end" font-size="13" fill="currentColor">段 0</text>
    <rect x="78" y="176" width="54" height="40" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="105.0" y="201.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[0:1)</text>
    <rect x="132" y="176" width="54" height="40" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="159.0" y="201.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[1:2)</text>
    <rect x="186" y="176" width="54" height="40" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="213.0" y="201.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[2:3)</text>
    <rect x="240" y="176" width="54" height="40" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="267.0" y="201.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[3:4)</text>
    <rect x="294" y="176" width="54" height="40" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="321.0" y="201.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[4:5)</text>
    <rect x="348" y="176" width="54" height="40" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="375.0" y="201.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[5:6)</text>
    <rect x="402" y="176" width="54" height="40" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="429.0" y="201.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[6:7)</text>
    <rect x="456" y="176" width="54" height="40" fill="none" stroke="currentColor" stroke-opacity="0.5" />
    <text x="483.0" y="201.0" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a[7:8)</text>
    <rect x="78" y="236" width="16" height="12" class="geo-accent-fill" stroke="currentColor" stroke-opacity="0.5" />
    <text x="100" y="247" text-anchor="start" font-size="12" fill="currentColor">左半分: 中央から左へ伸ばした積</text>
    <rect x="308" y="236" width="16" height="12" fill="#e5484d" fill-opacity="0.2" stroke="currentColor" stroke-opacity="0.5" />
    <text x="330" y="247" text-anchor="start" font-size="12" fill="currentColor">右半分: 中央から右へ伸ばした積</text>
  </g>
</svg>

### 3.2. 区間積

:::note[問題]
$l < r$ が与えられる. $a[l:r)$ を、$\mathrm{table}$ を使って演算 $O(1)$ 回で求めよ.
:::

$[l, r)$ の積を、閉区間 $[l, r-1]$ として考える. $l = r - 1$ なら $a_l$ を返せばよいので、$l < r - 1$ とする.

$l$ と $r - 1$ が**同じブロックの別の半分**（$l$ が左半分、$r - 1$ が右半分）に入る段 $k$ が見つかれば、

$$
a[l:r) = a[l:m) \cdot a[m:r) = \mathrm{table}_{k, l} \cdot \mathrm{table}_{k, r-1}
$$

と、重ならない 2 区間の積で答えられる. この段は $l$ と $r - 1$ の XOR から求まる.

<a id="claim-3-1"></a>

:::note[主張 3.1]
$l < r - 1$ のとき、$k$ を $l \oplus (r - 1)$ の最上位ビットの位置とすると、段 $k$ で $l$ は左半分、$r - 1$ は右半分にあり、2 つは同じブロックに入る.
:::

<details>
<summary>証明</summary>

段 $k$ で $i$ が入るブロックの番号は $\lfloor i / 2^{k+1} \rfloor$ で、これは $i$ のビット $k+1$ 以上で決まる. $i$ が左右どちらの半分にあるかは、ビット $k$ が $0$ か $1$ かで決まる.

$k$ は $l$ と $r - 1$ が異なる最上位のビットなので、ビット $k+1$ 以上は一致し、2 つは段 $k$ で同じブロックに入る.
ビット $k$ は異なり、上位のビットが等しいうえで $l < r - 1$ なので、$l$ のビット $k$ が $0$、$r - 1$ のビット $k$ が $1$ である. よって $l$ は左半分、$r - 1$ は右半分にある. $\square$

</details>

### 3.3. $N$ が $2$ のべきでないとき

$N$ を超えない範囲だけテーブルを作ればよい. 段 $k$ のブロックのうち、中央 $m$ が $m < N$ となるものについて、左半分全体と右半分の $[m, \min(m + 2^k, N))$ を埋める.
中央が $N$ 以上のブロックでは、$[l, r-1]$ が左半分に収まるので、そのブロックで答えることはない.
段数は $l \oplus (r - 1) < 2^{\lceil \log_2 N \rceil}$ より $\lceil \log_2 N \rceil$ 段で足りる.

### 3.4. オフライン版（分割統治）

:::note[問題]
$Q$ 個の区間 $[l_1, r_1), \dots, [l_Q, r_Q)$（各 $l_j < r_j$）がまとめて与えられる. 各 $j$ について $a[l_j:r_j)$ を求めよ.
:::

クエリがすべて先に分かっているので、テーブルを全段保存しなくてよい.
区間 $[l, r)$ を中央 $m$ で分け、作業配列に $m$ から左右へ伸ばした累積を作って、$m$ をまたぐクエリ（$q_l < m < q_r$）にその場で答える.
左半分 $[l, m)$ に収まるクエリ・右半分 $[m, r)$ に収まるクエリは、それぞれ再帰先に渡す.

各クエリはちょうど 1 回答えられ、再帰の深さは $O(\log N)$ なので、クエリ数を $Q$ として時間計算量は $O((N + Q) \log N)$ である.
作業配列は再帰のたびに上書きしてよいので、区間の情報を保持する空間は $O(N)$ で済む.

## 4. 参考資料

- [Disjoint Sparse Table - AtCoder Algorithm Lectures](https://info.atcoder.jp/entry/algorithm_lectures/disjoint_sparse_table)（段とブロックの切り方、XOR の最上位ビットによる段の決め方、$N$ が $2$ のべきでないときの扱い、オフラインクエリへの分割統治の応用）
- [静的な列の区間積クエリ - AtCoder Algorithm Lectures](https://info.atcoder.jp/entry/algorithm_lectures/static_range_product)（DST・Sqrt Tree などの前計算量とクエリの演算回数のトレードオフ）
- [Segtree - AtCoder Library](https://atcoder.github.io/ac-library/production/document_ja/segtree.html)（テンプレート引数 `op`, `e` と `prod` のインターフェース）

## 5. コード

### 5.1. オンライン

モノイドの形をしていない区間クエリ用のひな形. 区間の情報を表す `S` と、左右への要素の追加・クエリへの回答を用途に応じて定義する.
長さ 1 の区間は `query_single` で個別に扱う. 計算量は、これらの操作と `S` のコピーを $O(1)$ で行える場合、構築 $O(N \log N)$、クエリ $O(1)$ である.

```cpp title="disjoint_sparse_table_online.cpp"
// 区間について保持したい情報
struct S {
};

// クエリ
struct query_t {
  int l, r;  // [l, r), l < r
};

// 要素 i 単体から状態を作る
auto make_single = [&](int i) -> S {
};

// 要素 i を既存区間の「左」に追加する
auto merge_left = [&](int i, const S &right) -> S {
};

// 要素 i を既存区間の「右」に追加する
auto merge_right = [&](const S &left, int i) -> S {
};

// left = [l, m) の情報と right = [m, r) の情報を使ってクエリに答える
auto query = [&](const S &left, const S &right, const query_t &q) {
};

// 区間長が 1 の場合
auto query_single = [&](int i, const query_t &q) {
};

// DST 構築
int K = 0;
while ((1 << K) < N) K++;
vector<vector<S>> table(K, vector<S>(N));
for (int k = 0; k < K; k++) {
  int half = 1 << k;
  for (int l = 0; l < N; l += 2 * half) {
    int m = l + half;  // ブロック [l, l + 2 * half) の中央
    int r = min(l + 2 * half, N);
    if (m >= N) break;

    table[k][m - 1] = make_single(m - 1);
    for (int i = m - 2; i >= l; i--) table[k][i] = merge_left(i, table[k][i + 1]);

    table[k][m] = make_single(m);
    for (int i = m + 1; i < r; i++) table[k][i] = merge_right(table[k][i - 1], i);
  }
}

// クエリ q に答える
for (const query_t &q : queries) {
  if (q.r - q.l == 1) {
    query_single(q.l, q);
  } else {
    int k = bit_width((unsigned)(q.l ^ (q.r - 1))) - 1;
    query(table[k][q.l], table[k][q.r - 1], q);
  }
}
```

### 5.2. オフライン

3.4 節の分割統治. `S`・`query_t`・`make_single`・`merge_left`・`merge_right`・`query`・`query_single` は 5.1 節と同じものを定義し、クエリを `queries` に入れておく.
時間計算量は $O((N + Q) \log N)$、区間の情報を保持する作業配列は $O(N)$ 個である.

```cpp title="disjoint_sparse_table_offline.cpp"
// 分割統治用の作業配列. 再帰ごとに上書きしてよい
vector<S> dp(N);
auto solve = [&](auto &solve, int l, int r, const vector<int> &query_id) -> void {
  // この区間にクエリがない
  if (query_id.empty()) return;

  if (l + 1 == r) {
    for (int id : query_id) query_single(l, queries[id]);
    return;
  }

  int m = (l + r) / 2;

  // m から左右へ伸ばした累積を作る
  dp[m - 1] = make_single(m - 1);
  for (int i = m - 2; i >= l; i--) dp[i] = merge_left(i, dp[i + 1]);
  dp[m] = make_single(m);
  for (int i = m + 1; i < r; i++) dp[i] = merge_right(dp[i - 1], i);

  vector<int> left_query, right_query;
  for (int id : query_id) {
    const query_t &q = queries[id];
    if (q.r <= m) {
      left_query.push_back(id);  // 完全に左
    } else if (q.l >= m) {
      right_query.push_back(id);  // 完全に右
    } else {
      query(dp[q.l], dp[q.r - 1], q);  // m をまたぐ
    }
  }

  solve(solve, l, m, left_query);
  solve(solve, m, r, right_query);
};

vector<int> all(queries.size());
ranges::iota(all, 0);
solve(solve, 0, N, all);
```
