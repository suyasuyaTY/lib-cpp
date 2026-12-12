---
problemCategory: concatenation
description: 数字列を K 個選んで並べ、連結した整数を最大化する
title: ABC471 F - Concat (maximize)
problem: https://atcoder.jp/contests/abc471/tasks/abc471_f
uses: [string/lexicographical-order]
---
[問題](https://atcoder.jp/contests/abc471/tasks/abc471_f)

## 問題

数字からなる $N$ 個の文字列 $S_1,\dots,S_N$ から、ちょうど $K$ 個を選んで好きな順に連結する. 連結した文字列を（先頭の 0 を無視して）十進数の整数とみたときの最大値を求めよ.

制約は $1\le K\le N\le10^5$、$1\le|S_i|\le10$.

## 1. 条件の言いかえ

$\mathrm{INT}(S)$ を文字列 $S$ を十進数とみた整数とする.
選ぶ $K$ 個を決めると、連結の長さは並べ方によらない. 長さが等しい数字列どうしの整数の大小は辞書順の大小と一致するので、整数の最大化は連結の辞書順の最大化と同じである. [文字列の辞書順と連結の並べ方](../../string/lexicographical-order/) の定理 4.2 より、$v$ の降順に並べればよい.

> どの $K$ 個を選べば、$v$ の降順に並べた連結の整数値が最大になるかを求めよ.

## 2. 選ぶ集合の候補

全体を $(|S|,\mathrm{INT}(S))$ の辞書順で降順に並べ替えたものを $R_1,\dots,R_N$ とする. $R_K,\dots,R_N$ のうち $\mathrm{INT}$ が最大のものを $R_m$ とする.

<a id="claim-2-1"></a>
:::note[主張 2.1]
最適な選び方は、$\lbrace R_1,\dots,R_K\rbrace$ と $\lbrace R_1,\dots,R_{K-1},R_m\rbrace$ のどちらかである.
:::

<details><summary>証明</summary>

最適解の並べ方を $T_1,\dots,T_K$ とする. 選んだ文字列がすべて 0 だけからなるなら値は $0$ で、どの候補の値も $0$ 以上である. そうでないとき、先頭の $T_1$ が 0 だけからなるなら $T_1$ を末尾に移しても値は減らない（$T_2+\dots+T_K$ の値が $10^{|T_1|}$ 倍になる）ので、$\mathrm{INT}(T_1)\ge1$ としてよい.
$W=T_2+\dots+T_K$、$\ell=|W|$ とおくと、値は $\mathrm{INT}(T_1)\cdot10^{\ell}+\mathrm{INT}(W)$ で、$\mathrm{INT}(W)<10^{\ell}$ なので、$T_1$ を固定すると値は $(\ell,\mathrm{INT}(W))$ の辞書順について単調に増える.

$T_1$ 以外の $K-1$ 個の候補の中で、$T_1$ を除いた $R$ の先頭 $K-1$ 個の集合 $G$ が最もよいことを示す. 任意の $K-1$ 個の集合 $C$ について、長さの和は $G$ の方が大きいか等しい. 等しいときは $C$ と $G$ の長さの多重集合が一致し、各長さの中で $G$ は $\mathrm{INT}$ の大きいものを選んでいる. $C$ の最適な並べ方の各文字列を、同じ長さの $G$ の文字列に置き換える（同じ長さの中で $\mathrm{INT}$ の降順どうしで対応させる）と、各位置の桁の並びは小さくならないので $\mathrm{INT}(W)$ は減らない.

$T_1$ が $R_1,\dots,R_K$ のどれかなら、$G\cup\lbrace T_1\rbrace=\lbrace R_1,\dots,R_K\rbrace$ である. そうでなければ $G=\lbrace R_1,\dots,R_{K-1}\rbrace$ で、$\ell$ と $W$ を固定すると値は $\mathrm{INT}(T_1)$ が大きいほど大きいので、$T_1$ を $R_m$ に替えても値は減らない. どちらの場合も、最適値は 2 つの候補の集合の最適値以下である.

</details>

## 3. 計算量

$(|S|,\mathrm{INT}(S))$ での並べ替えは $O(N\log N)$. 2 つの候補それぞれを $v$ の降順に並べて連結するのは、$|S_i|\le10$ なので比較を愚直に行っても $O(K\log K)$ である.
2 つの候補の連結を比べるときは、先頭の 0 を取り除いてから長さ、次に辞書順で比べる. 答えも先頭の 0 を取り除いて出力し、すべて 0 なら $0$ を出力する.
