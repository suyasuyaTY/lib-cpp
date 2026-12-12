---
problemCategory: suffix-tree
description: 各連の長さと値が等しい連続部分列の種類数を求める
title: ABC452 G - 221 Substring
problem: https://atcoder.jp/contests/abc452/tasks/abc452_g
submission: https://atcoder.jp/contests/abc452/submissions/81204895
uses: [string/compressed-suffix-tree]
---
[問題](https://atcoder.jp/contests/abc452/tasks/abc452_g) / [提出コード](https://atcoder.jp/contests/abc452/submissions/81204895)

## 問題

正整数列 $X$ を連長圧縮したとき、どの連（同じ値が極大に続く区間）でも長さと値が等しいなら、$X$ を **221 数列**という. 例えば $(2,2,3,3,3,1,2,2)$ は 221 数列である.
長さ $N$ の正整数列 $A$ の空でない連続部分列として現れる 221 数列の種類数を求めよ（異なる位置から取り出しても、数列として等しければ 1 通りと数える）.

制約は $N\le5\times10^5$、$1\le A_i\le9$.

## 1. 条件の言いかえ

$A$ を連長圧縮し、$i$ 番目の連を「値 $v_i$ が $m_i$ 個」とする. 221 数列は各連の長さが値に等しいので、値の並び $(w_1,\dots,w_k)$ だけで決まる.
$A$ の連続部分列が 221 数列になるのは、部分列が $A$ の連 $l,l+1,\dots,r$ にまたがり、次を満たすときである.

- 両端の連 $l,r$ では、値の個数だけ取り出せる: $v_l\le m_l$, $v_r\le m_r$. 部分列は連 $l$ の末尾 $v_l$ 個から始まり、連 $r$ の先頭 $v_r$ 個で終わる（$l=r$ なら連 $l$ から $v_l$ 個を取る）.
- 内側の連 $l<i<r$ は丸ごと含まれるので、$v_i=m_i$.

> $(v_l,\dots,v_r)$ が上の条件を満たす連の区間 $[l,r]$ について、値の並び $(v_l,\dots,v_r)$ の種類数を求めよ.

## 2. 0 を含まない部分文字列の種類数への帰着

各連 $i$ を次の文字列 $B_i$ に置き換えて、$T=B_1B_2\cdots$ を作る（数字 $1$〜$9$ を文字とし、$0$ を区切りに使う）.

| 連の条件 | $B_i$ |
| --- | --- |
| $v_i>m_i$ | $0$ |
| $v_i=m_i$ | $v_i$ |
| $v_i<m_i$ | $v_i\,0\,v_i$ |

<a id="claim-2-1"></a>
:::note[主張 2.1]
1 章の値の並びの集合は、$T$ の部分文字列のうち $0$ を含まない空でないものの集合と一致する. よって答えは、$T$ の $0$ を含まない空でない部分文字列の種類数である.
:::

<details><summary>証明</summary>

$T$ の $0$ を含まない空でない部分文字列 $U$ が、連 $l,\dots,r$ の $B_l,\dots,B_r$ にまたがるとする. $B_i=0$ の連にはまたがれないので $v_i\le m_i$ である. $B_i=v_i0v_i$ の連は $0$ を挟むので、$U$ はその片方の $v_i$ しか含めず、$U$ の端（$l$ か $r$）にしかなれない. よって内側の連は $B_i=v_i$、すなわち $v_i=m_i$ で、$U=(v_l,\dots,v_r)$ は 1 章の条件を満たす.
逆に 1 章の条件を満たす区間 $[l,r]$ について、$B_l$ の末尾の $v_l$ から $B_r$ の先頭の $v_r$ までの $T$ の部分文字列は $0$ を含まず、$(v_l,\dots,v_r)$ に等しい.

</details>

$|T|\le3N$ である.

## 3. 接尾辞木での数え上げ

$T$ の接尾辞木（[Compressed Suffix Tree](../../string/compressed-suffix-tree/)）では、空でない部分文字列が「根以外の頂点 $v$ と、親 $p$ から $v$ への辺の上の深さ $d$（$\operatorname{depth}(p)<d\le\operatorname{depth}(v)$）」の組と 1 対 1 に対応する（3.4 節）. 組 $(v,d)$ が表す文字列は $T[\operatorname{start}(v),\ \operatorname{start}(v)+d)$ である.

$T$ の位置 $i$ から $0$ でない文字が続く長さを $z_i$ とする（$T_i=0$ なら $z_i=0$、それ以外は $z_i=z_{i+1}+1$）. 組 $(v,d)$ の文字列が $0$ を含まないことは $d\le z_{\operatorname{start}(v)}$ と同値なので、答えは

$$
\sum_{v\ne\text{根}}\max\Bigl(0,\ \min\bigl(\operatorname{depth}(v),\ z_{\operatorname{start}(v)}\bigr)-\operatorname{depth}(p)\Bigr)
$$

である. 接尾辞木は SA・LCP から $O(|T|)$ で作れ、$z$ も後ろから $O(|T|)$ で求まるので、SA の構築を除いて $O(N)$ である.
