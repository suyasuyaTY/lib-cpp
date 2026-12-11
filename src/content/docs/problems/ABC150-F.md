---
title: ABC150 F - Xor Shift
problem: https://atcoder.jp/contests/abc150/tasks/abc150_f
uses: [string/longest-common-extension]
---
[問題](https://atcoder.jp/contests/abc150/tasks/abc150_f)

## 問題

長さ $N$ の非負整数列 $a = (a_0, \dots, a_{N-1})$、$b = (b_0, \dots, b_{N-1})$ が与えられる.
$0 \le k < N$ と非負整数 $x$ の組で、すべての $i$ について $a_{(i + k) \bmod N} \oplus x = b_i$ となるもの（$\oplus$ は XOR）をすべて、$k$ の昇順（$k$ が同じなら $x$ の昇順）に求めよ.

制約は $N \le 2 \times 10^5$、$0 \le a_i, b_i < 2^{30}$.

以下、$a, b$ などの添字は $\bmod N$ で考える.

## 1. 条件の言いかえ

隣り合う項の XOR をとった列 $c, d$ を

$$
c_i = a_i \oplus a_{i+1}, \qquad d_i = b_i \oplus b_{i+1} \qquad (0 \le i < N)
$$

と定める. $x$ は隣り合う 2 項の XOR では打ち消し合うので、$c, d$ には $x$ が現れない.

<a id="claim-1-1"></a>

:::note[主張 1.1]
$0 \le k < N$ を固定する. すべての $i$ で $a_{i+k} \oplus x = b_i$ となる $x$ が存在することは、すべての $i$ で $c_{i+k} = d_i$ となることと同値である. 存在するとき、$x = a_k \oplus b_0$ でただ 1 つに決まる.
:::

<details>
<summary>証明</summary>

$x$ が存在するなら、$i = 0$ の式から $x = a_k \oplus b_0$ に決まる. また $b_i \oplus b_{i+1} = (a_{i+k} \oplus x) \oplus (a_{i+k+1} \oplus x) = a_{i+k} \oplus a_{i+k+1}$ なので、$d_i = c_{i+k}$ である.

逆に、すべての $i$ で $c_{i+k} = d_i$ とする. $x = a_k \oplus b_0$ とおき、$a_{i+k} \oplus x = b_i$ を $i$ についての帰納法で示す. $i = 0$ では $x$ の定め方から成り立つ. $a_{i+k} \oplus x = b_i$ なら

$$
a_{i+k+1} \oplus x = (a_{i+k} \oplus c_{i+k}) \oplus x = b_i \oplus d_i = b_{i+1}
$$

である. $\square$

</details>

各 $k$ について $x$ は高々 1 つなので、条件を満たす $k$ を昇順に求めれば、出力の順番もそのまま正しい.

> $c$ を $k$ だけ巡回シフトした列 $(c_k, c_{k+1}, \dots, c_{k+N-1})$ が $d$ に一致する $k$ をすべて求めよ. 答えは $(k,\ a_k \oplus b_0)$ である.

## 2. 2 つの列の LCE への帰着

$c$ を 2 回連結した列 $C = c + c$（長さ $2N$）を作ると、$c$ を $k$ だけ巡回シフトした列は $C[k, k + N)$ である. よって条件は、接尾辞 $C[k, 2N)$ と $d$ の最長共通接頭辞の長さが $N$ 以上であることと同値である.

[Longest Common Extension](../../string/longest-common-extension/) の 3.3 節を $A = C$（長さ $2N$）、$B = d$（長さ $N$）に使う. $U = c + c + d$（長さ $3N$）の上の $\mathrm{LCE}$ を $\mathrm{LCE}_U$ とすると、

$$
\mathrm{LCP}(C[k, 2N), d) = \min(\mathrm{LCE}_U(k, 2N),\ 2N - k)
$$

である. $0 \le k < N$ では $2N - k > N$ なので、条件は

$$
\mathrm{LCE}_U(k, 2N) \ge N
$$

と同値である.

## 3. 計算量

$U$ の接尾辞配列・LCP 配列とスパーステーブルを作るのに $O(N \log N)$ かかり（$c_i, d_i$ は $2^{30}$ 未満の整数なので、整数列として `suffix_array` に渡す）、各 $k$ の判定は $O(1)$ である. 全体で $O(N \log N)$.
