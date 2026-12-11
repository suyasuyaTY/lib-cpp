---
title: ABC150 F - Xor Shift
problem: https://atcoder.jp/contests/abc150/tasks/abc150_f
---
[問題](https://atcoder.jp/contests/abc150/tasks/abc150_f)

## 問題

長さ $N$ の非負整数列 $a = (a_0, \dots, a_{N-1})$、$b = (b_0, \dots, b_{N-1})$ が与えられる.
$0 \le k < N$ と非負整数 $x$ の組で、すべての $i$ について $a_{(i + k) \bmod N} \oplus x = b_i$ となるもの（$\oplus$ は XOR）をすべて、$k$ の昇順（$k$ が同じなら $x$ の昇順）に求めよ.

制約は $N \le 2 \times 10^5$、$0 \le a_i, b_i < 2^{30}$.

以下、$a, b$ などの添字は $\bmod N$ で考える.

## 1. 条件の言いかえ

$a$ を $k$ だけ巡回シフトして、各項と $x$ の XOR をとった列を

$$
a'_k = (a_k \oplus x,\ a_{k+1} \oplus x,\ \dots,\ a_{k+N-1} \oplus x)
$$

とおく. 求めるのは $a'_k = b$ となる $(k, x)$ である.

隣り合う項の XOR をとった列 $c, d$ を

$$
c_i = a_i \oplus a_{i+1}, \qquad d_i = b_i \oplus b_{i+1} \qquad (0 \le i < N)
$$

と定める. $(a_{i+k} \oplus x) \oplus (a_{i+k+1} \oplus x) = c_{i+k}$ なので、$a'_k$ の隣り合う項の XOR には $x$ が現れない.

<a id="claim-1-1"></a>

:::note[主張 1.1]
$0 \le k < N$ を固定する. $a'_k = b$ となる $x$ が存在することは、すべての $i$ で $d_i = c_{i+k}$ となることと同値である. 存在するとき、$x = b_0 \oplus a_k$ でただ 1 つに決まる.
:::

<details>
<summary>証明</summary>

$x$ が存在するなら、$i = 0$ の項から $x = b_0 \oplus a_k$ に決まる. また $d_i = b_i \oplus b_{i+1} = (a_{i+k} \oplus x) \oplus (a_{i+k+1} \oplus x) = c_{i+k}$ である.

逆に、すべての $i$ で $d_i = c_{i+k}$ とする. $x = b_0 \oplus a_k$ とおき、$a_{i+k} \oplus x = b_i$ を $i$ についての帰納法で示す. $i = 0$ では $x$ の定め方から成り立つ. $a_{i+k} \oplus x = b_i$ なら

$$
a_{i+k+1} \oplus x = (a_{i+k} \oplus c_{i+k}) \oplus x = b_i \oplus d_i = b_{i+1}
$$

である. $\square$

</details>

各 $k$ について $x$ は高々 1 つなので、条件を満たす $k$ を昇順に求めれば、出力の順番もそのまま正しい.

> $c$ を $k$ だけ巡回シフトした列 $(c_k, c_{k+1}, \dots, c_{k+N-1})$ が $d$ に一致する $k$ をすべて求めよ. 答えは $(k,\ b_0 \oplus a_k)$ である.

## 2. Z algorithm への帰着

$d, c, c$ をこの順に連結した長さ $3N$ の列を $S = d + c + c$ とし、$S$ の Z 配列を $Z$ とする（$Z[j]$ は $S$ と $S[j, 3N)$ の最長共通接頭辞の長さ. [AtCoder Library の `z_algorithm`](https://atcoder.github.io/ac-library/production/document_ja/string.html) で求まる）.

$0 \le k < N$ について $S[N + k, 2N + k) = (c_k, c_{k+1}, \dots, c_{k+N-1})$ で、$S[0, N) = d$ である. よって

$$
(c_k, \dots, c_{k+N-1}) = d \iff Z[N + k] \ge N
$$

である.

## 3. 計算量

$c_i, d_i$ は $2^{30}$ 未満の整数なので、`vector<int>` のまま `z_algorithm` に渡せる. Z 配列の計算が $O(N)$、各 $k$ の判定が $O(1)$ で、全体で $O(N)$.
