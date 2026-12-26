---
title: "Longest Common Extension"
status: verified
category: suffix
tags: [共通接頭辞]
sidebar:
  order: 6
---
## 1. 概要

:::note[問題]
長さ $n$ の列 $S$（文字列や整数列）が与えられる. $S$ は変化しない. 次のクエリに答えよ.

- $i, j$ が与えられる. 接尾辞 $S[i, n)$ と接尾辞 $S[j, n)$ の最長共通接頭辞の長さ $\mathrm{LCE}(i, j)$ を求めよ.
:::

**Longest Common Extension**（LCE）は、列の 2 つの位置から同時に読み進めて、何文字目まで一致するかを答えるクエリである.

- 接尾辞配列（SA）と LCP 配列の上で区間最小値を求めれば、$\mathrm{LCE}(i, j)$ が決定的に $O(1)$ で求まる.
- 位置 $i$ を $0$ に固定したときの $\mathrm{LCE}(0, j)$（$j = 0, \dots, n - 1$）は、Z algorithm で全部まとめて $O(n)$ で求まる.
- $S$ を逆向きにした列 $R$（$R_k = S_{n-1-k}$）を作り、$R$ の上の $\mathrm{LCE}$ を $\mathrm{LCE}_R$ と書く. 接頭辞 $S[0, i)$ を逆向きにした列は接尾辞 $R[n-i, n)$ なので、2 つの接頭辞 $S[0, i)$ と $S[0, j)$ の最長共通接尾辞の長さは $\mathrm{LCE}_R(n-i, n-j)$ で、同じ方法で求まる.

| 方法 | 前計算 | クエリ | 備考 |
| --- | --- | --- | --- |
| SA + LCP 配列 + [スパーステーブル](../../data-structure/sparse-table/)（4 章） | $O(n \log n)$ | $O(1)$ | 決定的 |
| Z algorithm | $O(n)$ | $O(1)$ | $i = 0$ のときだけ |

## 2. 前提知識

- 接尾辞配列と LCP 配列（[AtCoder Library の `suffix_array`, `lcp_array`](https://atcoder.github.io/ac-library/production/document_ja/string.html)）: $\mathrm{sa}$ は接尾辞の開始位置を辞書順に並べた配列、$\mathrm{lcp}_a$ は接尾辞 $S[\mathrm{sa}_a, n)$ と接尾辞 $S[\mathrm{sa}_{a+1}, n)$ の最長共通接頭辞の長さ.
- [スパーステーブル](../../data-structure/sparse-table/): 静的な列の区間最小値を $O(1)$ で求める.

## 3. Longest Common Extension

### 3.1. 定義

長さ $n$ の列 $S$ と $0 \le i, j \le n$ について、

$$
\mathrm{LCE}(i, j) = \max\lbrace k \mid i + k \le n,\ j + k \le n,\ S[i, i + k) = S[j, j + k) \rbrace
$$

と定める. 接尾辞 $S[i, n)$ と接尾辞 $S[j, n)$ の最長共通接頭辞の長さである. $\mathrm{LCE}(i, i) = n - i$ で、$\mathrm{LCE}(i, n) = 0$ である.

例えば $S = \texttt{banana}$ なら、$S[1, 6) = \texttt{anana}$ と $S[3, 6) = \texttt{ana}$ の最長共通接頭辞は $\texttt{ana}$ なので $\mathrm{LCE}(1, 3) = 3$ である.

### 3.2. 部分文字列の比較

:::note[問題]
長さ $n$ の列 $S$ と、$\mathrm{LCE}$ を $O(1)$ で求める方法が与えられる. 区間 $S[l_1, r_1)$ と区間 $S[l_2, r_2)$ の辞書順の大小（一致するかどうかを含む）を $O(1)$ で判定せよ.
:::

$\ell_1 = r_1 - l_1$、$\ell_2 = r_2 - l_2$ とし、2 つの区間の最長共通接頭辞の長さ

$$
k = \min(\mathrm{LCE}(l_1, l_2),\ \ell_1,\ \ell_2)
$$

を求める.

- $k = \ell_1 = \ell_2$ なら、2 つの区間は一致する.
- $k = \ell_1 < \ell_2$ なら、$S[l_1, r_1)$ は $S[l_2, r_2)$ の真の接頭辞なので、$S[l_1, r_1)$ の方が小さい. $k = \ell_2 < \ell_1$ なら逆である.
- $k < \min(\ell_1, \ell_2)$ なら、$S_{l_1 + k} \ne S_{l_2 + k}$ で、$S_{l_1 + k}$ と $S_{l_2 + k}$ の大小が 2 つの区間の大小である.

### 3.3. 2 つの列の LCE

:::note[問題]
長さ $n$ の列 $A$ と長さ $m$ の列 $B$ が与えられる. $A$ と $B$ は変化しない. $i, j$ が与えられたときの、接尾辞 $A[i, n)$ と接尾辞 $B[j, m)$ の最長共通接頭辞の長さ $\mathrm{LCP}(A[i, n), B[j, m))$ を求めよ.
:::

$A$ の後ろに $B$ を連結した列 $U = A + B$（長さ $n + m$）を作り、$U$ の上の $\mathrm{LCE}$ を $\mathrm{LCE}_U$ と書く. 区切り文字を挟まなくても、

$$
\mathrm{LCP}(A[i, n), B[j, m)) = \min(\mathrm{LCE}_U(i, n + j),\ n - i)
$$

が成り立つ. 1 つの列のときと同じ前計算で答えられる.

<details>
<summary>証明</summary>

$k = \mathrm{LCP}(A[i, n), B[j, m))$ とおく. $k \le \min(n - i, m - j)$ である. $U[i, n + m) = A[i, n) + B$、$U[n + j, n + m) = B[j, m)$ なので、$U[i, n + m)$ と $U[n + j, n + m)$ の先頭 $k$ 文字は一致し、$\mathrm{LCE}_U(i, n + j) \ge k$ である.

- $k = n - i$ のとき: $\min(\mathrm{LCE}_U(i, n + j),\ n - i) = n - i = k$.
- $k = m - j < n - i$ のとき: $U[n + j, n + m)$ の長さが $m - j$ なので $\mathrm{LCE}_U(i, n + j) \le m - j = k$ で、$\mathrm{LCE}_U(i, n + j) = k$.
- $k < \min(n - i, m - j)$ のとき: $A_{i + k} \ne B_{j + k}$ で、$U_{i + k} = A_{i + k}$、$U_{n + j + k} = B_{j + k}$ なので $\mathrm{LCE}_U(i, n + j) = k$.

どの場合も右辺は $k$ に等しい.

</details>

## 4. 接尾辞配列による LCE

:::note[問題]
長さ $n$ の列 $S$ が与えられる. $S$ は変化しない. $i, j$ が与えられたときの $\mathrm{LCE}(i, j)$ を、$O(n \log n)$ の前計算のもとで $O(1)$ で求めよ.
:::

### 4.1. LCP 配列の区間最小値

$\mathrm{sa}$ の逆配列を $\mathrm{rank}$ とする（$\mathrm{rank}_{\mathrm{sa}_a} = a$）. $\mathrm{rank}_i$ は、接尾辞 $S[i, n)$ が辞書順で何番目かを表す.

<a id="claim-4-1"></a>

:::note[主張 4.1]
$0 \le a < b < n$ について、

$$
\mathrm{LCE}(\mathrm{sa}_a, \mathrm{sa}_b) = \min(\mathrm{lcp}_a, \mathrm{lcp}_{a+1}, \dots, \mathrm{lcp}_{b-1})
$$

である.
:::

<details>
<summary>証明</summary>

$X_t = S[\mathrm{sa}_t, n)$ とおくと $X_a < X_{a+1} < \dots < X_b$ である. 右辺を $m$ とし、$\mathrm{LCE}(\mathrm{sa}_a, \mathrm{sa}_b) = \mathrm{LCP}(X_a, X_b)$ を $k$ とおく.

$k \ge m$ であること: $a \le t < b$ について $X_t$ と $X_{t+1}$ の先頭 $m$ 文字は一致するので、$X_a, X_{a+1}, \dots, X_b$ の先頭 $m$ 文字はすべて一致する.

$k \le m$ であること: $X_a$ と $X_b$ の共通の接頭辞で長さ $k$ のものを $P$ とする. $a \le t \le b$ の $X_t$ がすべて $P$ で始まることを示す. $X_t$ が $P$ で始まらないとすると、

- $X_t$ が $P$ の真の接頭辞なら、$X_t$ は $X_a$ の真の接頭辞なので $X_t < X_a$ となり、$a \le t$ に反する.
- そうでなければ $X_t$ と $P$ が初めて異なる位置 $q < k$ がある. $X_{t,q} < P_q$ なら $X_t < X_a$、$X_{t,q} > P_q$ なら $X_t > X_b$ となり、どちらも $a \le t \le b$ に反する.

よって $X_a, \dots, X_b$ はすべて $P$ で始まり、$\mathrm{lcp}_t \ge k$（$a \le t < b$）なので $m \ge k$ である.

</details>

したがって $i \ne j$ なら、$a = \min(\mathrm{rank}_i, \mathrm{rank}_j)$、$b = \max(\mathrm{rank}_i, \mathrm{rank}_j)$ として

$$
\mathrm{LCE}(i, j) = \min(\mathrm{lcp}_a, \dots, \mathrm{lcp}_{b-1})
$$

である. $i = j$ なら $\mathrm{LCE}(i, i) = n - i$ である.

例えば $S = \texttt{banana}$ では次のようになる.

| $a$ | $\mathrm{sa}_a$ | 接尾辞 | $\mathrm{lcp}_a$ |
| --- | --- | --- | --- |
| 0 | 5 | $\texttt{a}$ | 1 |
| 1 | 3 | $\texttt{ana}$ | 3 |
| 2 | 1 | $\texttt{anana}$ | 0 |
| 3 | 0 | $\texttt{banana}$ | 0 |
| 4 | 4 | $\texttt{na}$ | 2 |
| 5 | 2 | $\texttt{nana}$ | |

$\mathrm{LCE}(5, 1)$ は $\mathrm{rank}_5 = 0$、$\mathrm{rank}_1 = 2$ なので $\min(\mathrm{lcp}_0, \mathrm{lcp}_1) = \min(1, 3) = 1$ である.

### 4.2. 計算量

$\mathrm{lcp}$ の区間最小値は、[スパーステーブル](../../data-structure/sparse-table/)を使えば $O(n \log n)$ の前計算で $O(1)$ で求まる. $\mathrm{sa}$ と $\mathrm{lcp}$ は AtCoder Library で求まり、計算量は文字列なら $O(n)$、整数列なら $O(n \log n)$（値が $0$ 以上 $\mathrm{upper}$ 以下なら $O(n + \mathrm{upper})$）である.

全体で前計算 $O(n \log n)$、クエリ $O(1)$ である. ハッシュを使わないので、[ローリングハッシュ](../../string/rolling-hash/)と違って答えは常に正しい.

## 5. 参考資料

- [LCP array - Wikipedia](https://en.wikipedia.org/wiki/LCP_array)（LCP 配列の区間最小値で任意の 2 つの接尾辞の最長共通接頭辞を $O(1)$ で求める方法）
- [Suffix Array - cp-algorithms](https://cp-algorithms.com/string/suffix-array.html)（2 つの部分文字列の比較、LCP 配列と RMQ による 2 つの部分文字列の最長共通接頭辞）
- [String - AtCoder Library](https://atcoder.github.io/ac-library/production/document_ja/string.html)（`suffix_array`、`lcp_array`、`z_algorithm` の仕様と計算量）

## 6. コード

AtCoder Library の `suffix_array` と `lcp_array` を使う.

- `longest_common_extension(s)`: 列 `s`（`string` や `vector<int>` など）から構築する. $O(n \log n)$.
- `lce(i, j)`: $\mathrm{LCE}(i, j)$. $0 \le i, j \le n$. $O(1)$.
- `compare(l1, r1, l2, r2)`: 区間 $S[l_1, r_1)$ と区間 $S[l_2, r_2)$ を辞書順で比べる（3.2 節）. `strong_ordering` を返す. $O(1)$.

2 つの列 $A, B$ の接尾辞どうしの最長共通接頭辞は、`longest_common_extension` を $A + B$ で作り、`min(lce(i, n + j), n - i)` で求める（3.3 節）.

```cpp title="longest_common_extension.cpp"
template <class Seq>
struct longest_common_extension {
  Seq s;
  int n;
  vector<int> rank;
  vector<vector<int>> table;  // table[k][a] = min(lcp[a], ..., lcp[a + 2^k - 1])

  explicit longest_common_extension(const Seq &s) : s(s), n(s.size()), rank(n) {
    if (n == 0) return;
    vector<int> sa = suffix_array(s), lcp = lcp_array(s, sa);
    for (int a = 0; a < n; a++) rank[sa[a]] = a;
    table.push_back(lcp);
    for (int k = 0; (2 << k) <= n - 1; k++) {
      int m = n - 1 - (2 << k) + 1;
      table.emplace_back(m);
      for (int a = 0; a < m; a++) {
        table[k + 1][a] = min(table[k][a], table[k][a + (1 << k)]);
      }
    }
  }

  // S[i, n) と S[j, n) の最長共通接頭辞の長さ
  int lce(int i, int j) const {
    if (i == n || j == n) return 0;
    if (i == j) return n - i;
    auto [a, b] = minmax(rank[i], rank[j]);  // lcp[a], ..., lcp[b - 1] の最小値
    int k = bit_width((unsigned)(b - a)) - 1;
    return min(table[k][a], table[k][b - (1 << k)]);
  }

  // S[l1, r1) と S[l2, r2) を辞書順で比べる
  strong_ordering compare(int l1, int r1, int l2, int r2) const {
    int len1 = r1 - l1, len2 = r2 - l2;
    int k = min({lce(l1, l2), len1, len2});
    if (k < len1 && k < len2) return s[l1 + k] <=> s[l2 + k];
    return len1 <=> len2;
  }
};
```

使用例:

```cpp
longest_common_extension t(string("banana"));
t.lce(1, 3);            // 3（anana と ana）
t.compare(1, 4, 3, 6);  // equal（ana と ana）
t.compare(0, 2, 2, 4);  // less（ba と na）
```
