---
title: "分割統治 FFT"
sidebar:
  order: 4
---
## 1. 概要

:::note[問題]
数列 $g_1, g_2, \dots$ と関数 $\varphi$ が与えられる. 数列 $f$ は

$$
f_n = \varphi(n, s_n), \qquad s_n = \sum_{i=0}^{n-1} f_i \, g_{n-i}
$$

で決まる（$s_0 = 0$）. $f_0, \dots, f_{N-1}$ を求めよ.
:::

$f$ は小さい添字から順に決めていく DP である. 愚直に計算すると先頭 $N$ 項で $O(N^2)$ かかる.
$s$ は $f$ と $g$ の [畳み込み](../../fps/convolution/) だが、$f_n$ を決めるのに $s_n$ が必要なので、$f$ が全部決まってから 1 回畳み込む方法は使えない.

**分割統治 FFT** は添字の区間 $[l, r)$ を $[l, m)$ と $[m, r)$ に分け、$[l, m)$ で確定した $f$ から $[m, r)$ の $s$ への寄与をまとめて畳み込むことで、$O(N \log^2 N)$ で $f$ を求める. オンライン畳み込みとも呼ばれる.

実装は 5 章の 2 つの関数を使う.

- `online_convolution(n, g, phi)`：$s_n = \sum_{i<n} f_i g_{n-i}$ から $f_n$ が決まるとき（3.2 節）.
- `online_convolution_self(n, phi)`：$s_n = \sum_{i+j=n,\ i,j<n} f_i f_j$ から $f_n$ が決まるとき（3.4 節）.

## 2. 前提知識

- [畳み込み](../../fps/convolution/)
- [形式的冪級数](../../fps/formal-power-series/)：3.3 節の例で使う.

## 3. 分割統治 FFT

### 3.1. 解く問題

:::note[問題]
数列 $g_1, g_2, \dots$ と、$O(1)$ で計算できる関数 $\varphi$ が与えられる. 数列 $f$ は

$$
f_n = \varphi(n, s_n), \qquad s_n = \sum_{i=0}^{n-1} f_i \, g_{n-i}
$$

で決まる（$s_0 = 0$）. $f_0, \dots, f_{N-1}$ を求めよ.
:::

### 3.2. アルゴリズム

再帰関数 $\mathrm{solve}(l, r)$ は、次の条件のもとで $f_l, \dots, f_{r-1}$ を確定させる.

- **呼び出し時の条件**：全ての $n \in [l, r)$ について、配列 $s[n]$ に $i < l$ の項 $\sum_{i=0}^{l-1} f_i g_{n-i}$ が足されている.

$\mathrm{solve}(l, r)$ は次のように動く. $m = \lfloor (l + r) / 2 \rfloor$ とする.

1. $r - l = 1$ なら、$s[l] = s_l$ なので $f_l = \varphi(l, s[l])$ として終わる.
2. $\mathrm{solve}(l, m)$ を呼び、$f_l, \dots, f_{m-1}$ を確定させる.
3. $f_l, \dots, f_{m-1}$ から $s[m], \dots, s[r-1]$ への寄与を足す. $t \in [m, r)$ について $s[t]$ に $\sum_{i=l}^{m-1} f_i g_{t-i}$ を足す.
4. $\mathrm{solve}(m, r)$ を呼ぶ.

$\mathrm{solve}(0, N)$ を呼べば $f_0, \dots, f_{N-1}$ が求まる.

手順 3 の和は列 $(f_l, \dots, f_{m-1})$ と列 $(g_0, \dots, g_{r-l-1})$ の畳み込みを $C$ とすると $C_{t-l}$ である. $t - i$ は $1$ 以上 $r - l - 1$ 以下なので、$g$ は先頭 $r - l$ 項だけ渡せばよい.

<details><summary>証明</summary>

**正しさ.** 呼び出し時の条件が保たれることを示す. $\mathrm{solve}(l, m)$ の呼び出し時の条件は $\mathrm{solve}(l, r)$ の条件と同じである. $\mathrm{solve}(m, r)$ を呼ぶ時点では、$n \in [m, r)$ について $s[n]$ に $i < l$ の項（$\mathrm{solve}(l, r)$ の呼び出し時から）と $l \le i < m$ の項（手順 3）が足されているので、$i < m$ の項が全て足されている. 長さ $1$ の区間 $[l, l+1)$ では $s[l] = \sum_{i<l} f_i g_{l-i} = s_l$ である.

**計算量.** 長さ $p$ と $q$ の列の畳み込みは、ある定数 $C$ を使って $C (p + q) \log (p + q)$ 以下の時間で計算できる. 長さ $L \ge 2$ の区間の手順 3 は、長さ $m - l \le L$ と $r - l = L$ の列の畳み込みと、$s$ への足し込みである. $C$ を十分大きくとれば、足し込みの時間も含めて $C \cdot 2L \log 2L$ 以下である. 再帰の同じ深さの区間は互いに交わらないので長さの和は $N$ 以下で、どの区間でも $\log 2L \le \log 2N$ だから、1 つの深さの時間の合計は $2 C N \log 2N$ 以下である. 長さ $2$ 以上の区間の深さは $\lceil \log_2 N \rceil$ 段以下なので、全体の時間は $2 C N \log 2N \cdot \lceil \log_2 N \rceil$ 以下、つまり $O(N \log^2 N)$ である.

</details>

### 3.3. 例

**逆元.** FPS $A$ の逆元 $B = 1 / A$ の係数は（[形式的冪級数](../../fps/formal-power-series/) の 4.1 節）

$$
b_0 = a_0^{-1}, \qquad b_n = -a_0^{-1} \sum_{i=1}^{n} a_i b_{n-i} = -a_0^{-1} \sum_{j=0}^{n-1} b_j a_{n-j}
$$

なので、$f = b$、$g = a$、$\varphi(0, s) = a_0^{-1}$、$\varphi(n, s) = -a_0^{-1} s$（$n \ge 1$）とすれば求まる. 逆元は Newton 法の方が速い（$O(N \log N)$）が、$\varphi$ が線形でない場合には Newton 法を使えず、分割統治 FFT が必要になる.

**複数の数列.** グラフの頂点ごとに数列 $f^{(v)}$ があり、辺 $e = (u, v)$ ごとに既知の数列 $g^{(e)}$ があって

$$
f^{(v)}_n = \sum_{e = (u, v)} \sum_{i=0}^{n-1} f^{(u)}_i \, g^{(e)}_{n-i}
$$

となる DP（時刻 $n$ に頂点 $v$ にいる場合の数など）も、同じ分割統治で求まる. 手順 3 で辺ごとに $f^{(u)}$ と $g^{(e)}$ を畳み込み、$f^{(v)}$ 側の $s$ に足せばよい. 辺の数を $M$ として $O(M N \log^2 N)$ である. 5.1 節のコードの手順 3 を書き換えて使う.

### 3.4. 自分自身との畳み込み

:::note[問題]
関数 $\varphi$ が与えられる. $g$ の代わりに $f$ 自身を畳み込んだ

$$
f_n = \varphi(n, s_n), \qquad s_n = \sum_{\substack{i + j = n \\ 0 \le i, j < n}} f_i f_j
$$

で決まる数列 $f$ の $f_0, \dots, f_{N-1}$ を求めよ.
:::

例えば $f_1 = 1$、$f_n = \sum_{i=1}^{n-1} f_i f_{n-i}$（$n \ge 2$）は、葉が $n$ 個の二分木の数（Catalan 数）である.

3.2 節の手順 3 で $\sum_{i=l}^{m-1} f_i f_{t-i}$ を足そうとすると、$t - i$ が $m$ 以上になることがあり、$f_{t-i}$ がまだ確定していない. そこで $N$ を 2 冪に切り上げ、区間 $[l, r)$ の長さを常に 2 冪にした上で、手順 3 を次のように変える.

- $l = 0$ のとき：列 $(f_0, \dots, f_{m-1})$ と自分自身の畳み込みを $C$ とし、$t \in [m, r)$ について $s[t]$ に $C_t$ を足す.
- $l > 0$ のとき：列 $(f_l, \dots, f_{m-1})$ と列 $(f_0, \dots, f_{r-l-1})$ の畳み込みを $C$ とし、$t \in [m, r)$ について $s[t]$ に $2 C_{t-l}$ を足す.

区間の長さが 2 冪なので、$l > 0$ なら $l$ は $r - l$ の倍数で、$r - l \le l$ である. よって $f_0, \dots, f_{r-l-1}$ は確定済みで、2 つの区間 $[l, m)$ と $[0, r - l)$ は交わらない. $2$ 倍するのは、組 $(i, j)$ と $(j, i)$ を両方数えるためである. 計算量は 3.2 節と同じ $O(N \log^2 N)$.

<details><summary>証明</summary>

$t$ と、$i + j = t$、$0 \le i, j < t$ を満たす組 $(i, j)$ を固定する. $u = \max(i, j)$、$v = \min(i, j)$ とし、$u \in [l, m)$ かつ $t \in [m, r)$ となる再帰の区間 $[l, r)$ を考える（$u < t$ なので、$u$ と $t$ が初めて別の半分に分かれる区間がちょうど 1 つある）. 組 $(i, j)$ はこの区間でだけ数えられることを示す.

- $l = 0$ のとき：$v \le u < m$ なので、$(i, j)$ は $(f_0, \dots, f_{m-1})$ の自分自身との畳み込みで 1 回数えられる.
- $l > 0$ のとき：$v = t - u < r - l \le l \le u$ なので、$u \in [l, m)$、$v \in [0, r - l)$ であり、$u \ne v$ である. $(u, v)$ は畳み込み $C$ で 1 回数えられ、$2$ 倍することで $(i, j)$ と $(j, i)$ の両方の分が足される.

逆に、組 $(i, j)$ が区間 $[l, r)$ で数えられるのは $u \in [l, m)$ かつ $t \in [m, r)$ のときだけである（$l > 0$ の区間で $[l, m)$ に入るのは大きい方の添字 $u$ であり、$l = 0$ の区間では $u \in [0, m)$ が必要）. $u \in [l, m)$ かつ $t \in [m, r)$ を満たす区間は 1 つだけなので、重複して数えられることはない.

</details>

## 4. 参考資料

- [AtCoder Beginner Contest 213 H 解説](https://atcoder.jp/contests/abc213/editorial/2396)（分割統治 FFT の手順と、頂点ごとの数列を持つ DP への適用）
- [AtCoder Beginner Contest 260 Ex 解説](https://atcoder.jp/contests/abc260/editorial/4434)（FPS の逆元を分割統治 FFT で求める方法）

## 5. コード

### 5.1. 分割統治 FFT（3.2 節）

- `online_convolution<mint>(n, g, phi)`：3.1 節の $f_0, \dots, f_{n-1}$ を返す. `phi(k, s)` は $f_k$ を返す関数で、$f_0, \dots, f_{k-1}$ が確定した後に呼ばれる. `g[0]` は使わない. $O(n \log^2 n)$.

```cpp title="online_convolution.cpp"
// 分割統治 FFT
// s[n] = sum_{i=0}^{n-1} f[i] g[n-i] として、f[n] = phi(n, s[n]) で決まる f の先頭 n 項を返す
// phi(n, s) は f[0], ..., f[n-1] が確定した後に呼ばれる（s[0] = 0）
template <class mint, class F>
vector<mint> online_convolution(int n, vector<mint> g, F phi) {
  g.resize(n, mint(0));
  vector<mint> f(n), s(n);
  auto solve = [&](auto&& self, int l, int r) -> void {
    if (r - l == 1) {
      f[l] = phi(l, s[l]);
      return;
    }
    int m = (l + r) / 2;
    self(self, l, m);
    // f[l, m) から s[m, r) への寄与を足す
    vector<mint> A(f.begin() + l, f.begin() + m);
    vector<mint> B(g.begin(), g.begin() + (r - l));
    vector<mint> C = convolution(A, B);
    for (int t = m; t < r; t++) s[t] += C[t - l];
    self(self, m, r);
  };
  if (n > 0) solve(solve, 0, n);
  return f;
}
```

使用例（逆元）：

```cpp
// 1 / a の先頭 n 項
mint i0 = a[0].inv();
vector<mint> b = online_convolution<mint>(n, a, [&](int k, mint s) {
  return k == 0 ? i0 : -i0 * s;
});
```

### 5.2. 自分自身との分割統治 FFT（3.4 節）

- `online_convolution_self<mint>(n, phi)`：3.4 節の $f_0, \dots, f_{n-1}$ を返す. `phi` は 5.1 節と同じ. $O(n \log^2 n)$.

```cpp title="online_convolution_self.cpp"
// 自分自身との分割統治 FFT
// s[n] = sum_{i+j=n, 0<=i,j<n} f[i] f[j] として、f[n] = phi(n, s[n]) で決まる f の先頭 n 項を返す
template <class mint, class F>
vector<mint> online_convolution_self(int n, F phi) {
  int sz = 1;
  while (sz < n) sz <<= 1;
  vector<mint> f(sz), s(sz);
  auto solve = [&](auto&& self, int l, int r) -> void {
    if (l >= n) return;
    if (r - l == 1) {
      f[l] = phi(l, s[l]);
      return;
    }
    int m = (l + r) / 2;
    self(self, l, m);
    vector<mint> C;
    if (l == 0) {
      // i, j がともに [0, m) にある組
      vector<mint> A(f.begin(), f.begin() + m);
      C = convolution(A, A);
    } else {
      // 一方が [l, m)、他方が [0, r - l) にある組。r - l <= l なので 2 つの区間は交わらない
      vector<mint> A(f.begin() + l, f.begin() + m);
      vector<mint> B(f.begin(), f.begin() + (r - l));
      C = convolution(A, B);
      for (auto& x : C) x *= 2;
    }
    for (int t = m; t < r; t++) {
      if (t - l < (int)C.size()) s[t] += C[t - l];
    }
    self(self, m, r);
  };
  if (n > 0) solve(solve, 0, sz);
  f.resize(n);
  return f;
}
```

使用例（葉が $k$ 個の二分木の数）：

```cpp
vector<mint> f = online_convolution_self<mint>(n, [&](int k, mint s) {
  if (k == 0) return mint(0);
  if (k == 1) return mint(1);
  return s;
});
```
