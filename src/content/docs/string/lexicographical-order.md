---
title: "文字列の辞書順と連結の並べ方"
sidebar:
  order: 6
---
## 1. 概要

:::note[問題]
$N$ 個の文字列 $S_1, \dots, S_N$ が与えられる. $S_1, \dots, S_N$ を好きな順に並べて連結した文字列のうち、辞書順最小のものを求めよ.
:::

文字列の辞書順の性質と、複数の文字列を連結した文字列を辞書順で最小（最大）にする並べ方をまとめる.

- 辞書順は連結と相性が悪く、$A<B$ でも $A+C<B+C$ とは限らない. 一方で、共通の接頭辞を付けても大小は変わらない（$C+A<C+B\iff A<B$）.
- 空でない文字列 $X,Y$ を「$X+Y<Y+X$ なら $X$ が先」という比較でソートして連結すると、すべての並べ方の中で辞書順最小の文字列になる. $X+Y<Y+X$ による比較は、各文字列に実数 $v(X)$ を対応させて $v$ の大小を比べることと同値なので、ソートの比較関数として矛盾しない.
- $X+Y$ と $Y+X$ の比較は、Z algorithm の前計算を使うと $O(\min(|X|,|Y|))$ でできる. マージソートでソートすると、全体の計算量は文字列の長さの総和を $L$ として $O(L\log N)$ になる.

## 2. 前提知識

- Z algorithm（[AtCoder Library の `z_algorithm`](https://atcoder.github.io/ac-library/production/document_ja/string.html)）: 文字列 $s$ について、各 $i$ での $s$ と $s[i,|s|)$ の最長共通接頭辞の長さ $Z_s[i]$ を $O(|s|)$ で求める.

## 3. 辞書順

### 3.1. 定義

文字の集合 $\Sigma$ に全順序があるとする. 文字列 $A,B$ について、$A$ が $B$ より辞書順で小さい（$A<B$）とは、次のどちらかが成り立つことをいう.

- ある $k$ があって、$A$ と $B$ の先頭 $k$ 文字が一致し、$A_k<B_k$.
- $A$ が $B$ の真の接頭辞.

辞書順は文字列全体の全順序である. $A+B$ は $A$ と $B$ の連結を表す.

### 3.2. 連結と辞書順

連結と辞書順の間には次の関係がある.

- $C+A<C+B\iff A<B$. 共通の接頭辞 $C$ を付けても外しても大小は変わらない.
- $A<B$ で、$A$ が $B$ の接頭辞でないなら、任意の $X,Y$ について $A+X<B+Y$. 最初に異なる文字の位置が $A,B$ の中にあるからである.
- $A$ が $B$ の真の接頭辞のときは、$A<B$ でも $A+X<B+Y$ とは限らない. 例えば $\texttt{b}<\texttt{ba}$ だが $\texttt{b}+\texttt{c}=\texttt{bc}>\texttt{bac}=\texttt{ba}+\texttt{c}$ である.
- 長さが等しい文字列どうしの辞書順は、各文字を $|\Sigma|$ 進数の 1 桁とみたときの整数の大小と一致する.

## 4. 連結を最小にする並べ方

:::note[問題]
$N$ 個の空でない文字列 $S_1,\dots,S_N$ が与えられる. $S_1,\dots,S_N$ を好きな順に並べて連結した文字列のうち、辞書順最小のものを求めよ.
:::

$S_1,\dots,S_N$ を辞書順で小さい順に並べるだけでは最小にならない（$\texttt{b},\texttt{ba}$ なら $\texttt{bba}$ より $\texttt{bab}$ が小さい）.

### 4.1. 連結による比較

空でない文字列 $X,Y$ について

$$
X\prec Y\ :\iff\ X+Y<Y+X
$$

と定める. $X+Y$ と $Y+X$ は長さが等しいので、3.2 節の最後の性質から次が分かる.

:::note[定理 4.1]
$\sigma=|\Sigma|$ とし、文字を $0,\dots,\sigma-1$ の数字とみる. 文字列 $X$ を $\sigma$ 進数とみた整数を $x$ とし、

$$
v(X)=\frac{x}{\sigma^{|X|}-1}
$$

とおく. 空でない文字列 $X,Y$ について

$$
X+Y<Y+X\iff v(X)<v(Y),\qquad X+Y=Y+X\iff v(X)=v(Y)
$$

が成り立つ.
:::

<details><summary>証明</summary>

$X+Y$ を $\sigma$ 進数とみた整数は $x\sigma^{|Y|}+y$、$Y+X$ は $y\sigma^{|X|}+x$ である. $X+Y$ と $Y+X$ は長さが等しいので、辞書順の大小は整数の大小と一致し

$$
X+Y<Y+X\iff x\sigma^{|Y|}+y<y\sigma^{|X|}+x\iff x(\sigma^{|Y|}-1)<y(\sigma^{|X|}-1)
$$

となる. $|X|,|Y|\ge1$ より $\sigma^{|X|}-1,\sigma^{|Y|}-1>0$ なので、両辺を $(\sigma^{|X|}-1)(\sigma^{|Y|}-1)$ で割ると $v(X)<v(Y)$ になる. 等号の場合も同様である.

</details>

定理 4.1 より、$\prec$ による比較は $v$ の値による比較と同じなので、ソートの比較関数として使える（狭義弱順序になる）. $v(X)=v(Y)$ の 2 つは $X+Y=Y+X$ を満たし、どちらを先に置いても連結は変わらない.

空文字列は $v$ が定義できず、どの文字列とも $X+Y=Y+X$ になるので、比較関数が矛盾する. 空文字列は連結に影響しないので、ソートの前に取り除く.

### 4.2. ソートした順の連結が最小になること

:::note[定理 4.2]
$S_1,\dots,S_N$ を $v$ の昇順（同じ値の順は任意）に並べて連結した文字列は、すべての並べ方の連結の中で辞書順最小である. $v$ の昇順の並べ方が複数あっても、連結した文字列は同じである.
:::

<details><summary>証明</summary>

並べ方 $T_1,\dots,T_N$ で、隣り合う $T_i,T_{i+1}$ が $v(T_i)>v(T_{i+1})$ を満たすとする. $T_i$ と $T_{i+1}$ を入れ替えると、連結は

$$
P+T_i+T_{i+1}+Q\ \to\ P+T_{i+1}+T_i+Q\qquad(P=T_1+\dots+T_{i-1},\ Q=T_{i+2}+\dots+T_N)
$$

と変わる. 定理 4.1 より $T_{i+1}+T_i<T_i+T_{i+1}$ で、両者は長さが等しいので 3.2 節の 2 つ目の性質から $T_{i+1}+T_i+Q<T_i+T_{i+1}+Q$、1 つ目の性質から連結全体も小さくなる.
任意の並べ方から、$v$ が逆順の隣り合う組を入れ替えることを繰り返すと（バブルソート）、連結は真に小さくなり続け、$v$ の昇順の並べ方に至る. したがって最小値は $v$ の昇順の並べ方でとられる.
$v$ の昇順の並べ方どうしは、$v$ が等しい隣り合う組の入れ替えで移り合う. $v$ が等しい組を入れ替えても連結は変わらない. よって $v$ の昇順の並べ方の連結はすべて等しい.

</details>

辞書順最大にしたいときは、$v$ の降順に並べればよい（証明は不等号の向きを逆にするだけ）.

定理 4.2 の証明から、$v$ が等しい隣り合う組がなければ $v$ の昇順の並べ方は 1 通りで、$v$ の昇順以外の並べ方の連結はすべて真に大きいことも分かる.

### 4.3. 比較の高速化

:::note[問題]
空でない文字列 $X,Y$ と、$X, Y$ それぞれの Z 配列が与えられる. $X+Y$ と $Y+X$ の辞書順の大小を $O(\min(|X|,|Y|))$ 時間で判定せよ.
:::

$X+Y$ と $Y+X$ を作って比較すると $O(|X|+|Y|)$ かかる. 長い文字列が何度も比較されると遅くなるので、各文字列の Z 配列を前計算して $O(\min(|X|,|Y|))$ で比較する.

$|X|=n\ge|Y|=m$ とする. $X+Y$ と $Y+X$ を次のように 3 つの部分に分けて、先頭から順に比べる.

| | 先頭 $m$ 文字 | 次の $n-m$ 文字 | 末尾 $m$ 文字 |
| --- | --- | --- | --- |
| $X+Y$ | $X[0,m)$ | $X[m,n)$ | $Y$ |
| $Y+X$ | $Y$ | $X[0,n-m)$ | $X[n-m,n)$ |

1. $X[0,m)$ と $Y$ を 1 文字ずつ比べる. $O(m)$.
2. $X[m,n)$ と $X[0,n-m)$ を比べる. $X$ の Z 配列の値 $z=Z_X[m]$ が最初に異なる位置を表し、$z<n-m$ なら $X_{m+z}$ と $X_z$ の大小で決まる. $O(1)$.
3. $Y$ と $X[n-m,n)$ を 1 文字ずつ比べる. $O(m)$.

最初に異なる部分で大小が決まり、3 つとも一致すれば $X+Y=Y+X$ である.

Z 配列を使った比較関数でマージソート（`stable_sort`）を使うと、全体の計算量は $L=\sum|S_i|$ として $O(L\log N)$ になる. マージの 1 回の比較では、取り出される側の文字列 $S$ について比較のコストが $O(|S|)$ 以下で、マージソートの各段で各文字列は 1 回ずつ取り出されるので、1 段あたり $O(L)$、段数が $O(\log N)$ だからである.

## 5. 参考資料

- [ABC225 F 解説 - AtCoder](https://atcoder.jp/contests/abc225/editorial/2833)（比較 $X+Y<Y+X$ と、$\sigma$ 進数による $v(X)$ への言い換え）
- [ABC434 F 解説 - AtCoder](https://atcoder.jp/contests/abc434/editorial/14670)（Z 配列を使った $O(\min(|X|,|Y|))$ の比較）
- [ABC471 F 解説 - AtCoder](https://atcoder.jp/contests/abc471/editorial/23914)（10 進数で同じ言い換えをして全順序になることを示す議論）
- [AtCoder Library - String](https://atcoder.github.io/ac-library/production/document_ja/string.html)（`z_algorithm` の仕様）

## 6. コード

AtCoder Library の `z_algorithm` を使う.

- `concat_order(S)`: 文字列の列 `S` から構築する. 各文字列の Z 配列を $O(L)$ で求める.
- `compare(i, j)`: `S[i] + S[j]` と `S[j] + S[i]` を比較し、小さければ負、等しければ $0$、大きければ正を返す. $O(\min(|S_i|,|S_j|))$.
- `sorted()`: 連結が辞書順最小になる添字の並び（$v$ の昇順）. $O(L\log N)$. 空文字列を含んでもよい（空文字列は先頭に集まる）.

```cpp title="concat_order.cpp"
struct concat_order {
  vector<string> S;
  vector<vector<int>> Z;

  explicit concat_order(const vector<string> &S) : S(S) {
    for (const auto &s : S) Z.push_back(z_algorithm(s));
  }

  // S[i] + S[j] と S[j] + S[i] の比較. 負: <, 0: =, 正: >
  int compare(int i, int j) const {
    if (S[i].size() < S[j].size()) return -compare(j, i);
    const string &X = S[i], &Y = S[j];
    int n = X.size(), m = Y.size();
    // X + Y = X[0, m) + X[m, n) + Y
    // Y + X = Y + X[0, n - m) + X[n - m, n)
    for (int k = 0; k < m; k++) {
      if (X[k] != Y[k]) return X[k] < Y[k] ? -1 : 1;
    }
    if (m < n) {
      int z = Z[i][m];
      if (z < n - m) return X[m + z] < X[z] ? -1 : 1;
    }
    for (int k = 0; k < m; k++) {
      if (Y[k] != X[n - m + k]) return Y[k] < X[n - m + k] ? -1 : 1;
    }
    return 0;
  }

  vector<int> sorted() const {
    vector<int> ord;
    for (int i = 0; i < (int)S.size(); i++) {
      if (S[i].empty()) ord.push_back(i);
    }
    int e = ord.size();
    for (int i = 0; i < (int)S.size(); i++) {
      if (!S[i].empty()) ord.push_back(i);
    }
    ranges::stable_sort(ord.begin() + e, ord.end(), [&](int i, int j) { return compare(i, j) < 0; });
    return ord;
  }
};
```
