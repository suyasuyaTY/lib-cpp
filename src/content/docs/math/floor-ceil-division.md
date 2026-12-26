---
title: 切り下げ・切り上げと範囲条件
description: 負数を含む整数除算の丸め方を説明し、床関数・天井関数を含む不等式を外し、分子や分母の範囲を求める。商が一定の区間を列挙する。
category: summation
tags: [切り上げ, 切り捨て]
sidebar:
  order: 10
status: verified
---

## 1. 概要

:::note[問題]
整数 $a,b$ $(b\ne0)$ が与えられる. $\lfloor a/b\rfloor$ と $\lceil a/b\rceil$ を求めよ.

また、正整数 $N,q$ が与えられる.
$\lfloor N/x\rfloor=q$ を満たす正整数 $x$ の範囲と、$\lceil N/x\rceil=q$ を満たす正整数 $x$ の範囲をそれぞれ求めよ.
:::

切り下げ（切り捨て）は **左端を含み、右端を含まない**. 切り上げは **左端を含まず、右端を含む**.
まず実数の不等式に直し、最後に整数の端点を決める.

## 2. 前提知識

整数の商と余り、不等式の基本的な変形を使う.

実数 $t$ 以下の最大の整数を $\lfloor t\rfloor$、$t$ 以上の最小の整数を $\lceil t\rceil$ と書く.

## 3. 整数除算の切り下げ・切り上げ

:::note[問題]
整数 $a,b$ $(b\ne0)$ が与えられる. $a,b$ が負の場合も含め、$\lfloor a/b\rfloor$ と $\lceil a/b\rceil$ を整数演算で求めよ.
:::

C++ の整数除算 `a / b` は商を $0$ に向かって丸める. 例えば `-7 / 3` は $-2$ で、切り下げた値 $-3$ より $1$ 大きい.

`a / b` を $q$、`a % b` を $r$ とすると、$a=bq+r$ より

$$
\frac{a}{b}=q+\frac{r}{b},\qquad -1<\frac{r}{b}<1.
$$

$r/b$ の符号だけで $q$ の補正量が決まる.

| 条件 | 切り下げ | 切り上げ |
| --- | --- | --- |
| $r=0$ | $q$ | $q$ |
| $r\ne0$ で $r,b$ が同符号 | $q$ | $q+1$ |
| $r\ne0$ で $r,b$ が異符号 | $q-1$ | $q$ |

### 3.1. コード

```cpp title="floor_ceil_div.cpp"
// floor(a / b)
template <class T>
T floor_div(T a, T b) {
    assert(b != 0);

    T q = a / b;
    T r = a % b;

    if (r != 0 && ((r > 0) != (b > 0))) {
        --q;
    }

    return q;
}

// ceil(a / b)
template <class T>
T ceil_div(T a, T b) {
    assert(b != 0);

    T q = a / b;
    T r = a % b;

    if (r != 0 && ((r > 0) == (b > 0))) {
        ++q;
    }

    return q;
}
```

## 4. 切り下げ・切り上げの変換公式

$N,k$ を整数、$x,y$ を正整数、$t$ を実数とする. $N$ は負でもよい.

### 4.1. 分子をずらして切り下げと切り上げを入れ替える

<span id="property-1"></span>

:::note[性質 1]
$$
\begin{aligned}
\left\lceil\frac N x\right\rceil
&=\left\lfloor\frac{N-1}{x}\right\rfloor+1
=\left\lfloor\frac{N+x-1}{x}\right\rfloor,\\
\left\lfloor\frac N x\right\rfloor
&=\left\lceil\frac{N+1}{x}\right\rceil-1
=\left\lceil\frac{N-x+1}{x}\right\rceil.
\end{aligned}
$$
:::

<details><summary>証明</summary>

$q=\lceil N/x\rceil$ とおく. $N$ と $x$ が整数なので、

$$
(q-1)x<N\le qx
\iff (q-1)x\le N-1<qx.
$$

よって $\lfloor(N-1)/x\rfloor=q-1$ である. 各辺に $x$ を足すと $qx\le N+x-1<(q+1)x$ も得られる.
切り下げの式は、切り上げの式の $N$ にそれぞれ $N+1$ と $N-x+1$ を代入すれば得られる.

</details>

例えば $N=12,x=4$ のとき、$\lfloor12/4\rfloor+1=4$ では $1$ 大きい.
分子から先に $1$ を引けば $\lfloor11/4\rfloor+1=3$ となり、割り切れる場合も扱える.

:::caution
C++ で `(N + x - 1) / x` を使う場合は、$N\ge0$ かつ途中の加算が型の範囲に収まることを確認する.
$N=0,x=4$ で `(N - 1) / x + 1` を計算すると、整数除算が $0$ に向かって丸めるため $1$ になる. 負の値を扱う場合は 3 章の `ceil_div(N, x)` が使える.
:::

### 4.2. 整数の加減算を丸めの外に出す

<span id="property-2"></span>

:::note[性質 2]
$$
\begin{aligned}
\lfloor k+t\rfloor &= k+\lfloor t\rfloor, &
\lceil k+t\rceil &= k+\lceil t\rceil,\\
\lfloor k-t\rfloor &= k-\lceil t\rceil, &
\lceil k-t\rceil &= k-\lfloor t\rfloor.
\end{aligned}
$$
:::

<details><summary>証明</summary>

$q=\lfloor t\rfloor$ とおく. $q\le t<q+1$ より

$$
k+q\le k+t<k+q+1,\qquad k-q-1<k-t\le k-q.
$$

よって $\lfloor k+t\rfloor=k+q$、$\lceil k-t\rceil=k-q$ である.
同様に $r=\lceil t\rceil$ とおいて $r-1<t\le r$ を使うと、$\lceil k+t\rceil=k+r$、$\lfloor k-t\rfloor=k-r$ を得る.

</details>

特に $k=0$ とすると、符号を反転して切り下げと切り上げを入れ替えられる.

$$
\lfloor-t\rfloor=-\lceil t\rceil,\qquad
\lceil-t\rceil=-\lfloor t\rfloor.
$$

### 4.3. 同じ向きの丸めをまとめる

<span id="property-3"></span>

:::note[性質 3]
$$
\begin{aligned}
\left\lfloor\frac{\lfloor N/x\rfloor}{y}\right\rfloor
&=\left\lfloor\frac{N}{xy}\right\rfloor,\\
\left\lceil\frac{\lceil N/x\rceil}{y}\right\rceil
&=\left\lceil\frac{N}{xy}\right\rceil.
\end{aligned}
$$
:::

<details><summary>証明</summary>

任意の整数 $k$ に対して、$ky$ も整数なので、切り下げ・切り上げの定義より

$$
\begin{aligned}
\left\lfloor\frac{\lfloor N/x\rfloor}{y}\right\rfloor\ge k
&\iff \lfloor N/x\rfloor\ge ky
\iff N\ge kxy
\iff \left\lfloor\frac{N}{xy}\right\rfloor\ge k,\\
\left\lceil\frac{\lceil N/x\rceil}{y}\right\rceil\le k
&\iff \lceil N/x\rceil\le ky
\iff N\le kxy
\iff \left\lceil\frac{N}{xy}\right\rceil\le k.
\end{aligned}
$$

各行で比較している整数は、すべての整数 $k$ に対して同じ比較結果を与えるので等しい.

</details>

丸めの向きが異なると一般にはまとめられない. 例えば $N=3,x=y=2$ では

$$
\left\lfloor\frac{\lceil3/2\rceil}{2}\right\rfloor=1,
\qquad
\left\lfloor\frac34\right\rfloor=0.
$$

## 5. 丸めを外す

<span id="property-4"></span>

:::note[性質 4]
実数 $t$ と整数 $q$ について、各列の関数 $f$ について、条件を $t$ の不等式に書き換えられる.

| 条件 | 切り下げ $f(t)=\lfloor t\rfloor$ | 切り上げ $f(t)=\lceil t\rceil$ |
| --- | --- | --- |
| $f(t)=q$ | $q\le t<q+1$ | $q-1<t\le q$ |
| $f(t)\le q$ | $t<q+1$ | $t\le q$ |
| $f(t)<q$ | $t<q$ | $t\le q-1$ |
| $f(t)\ge q$ | $t\ge q$ | $t>q-1$ |
| $f(t)>q$ | $t\ge q+1$ | $t>q$ |
:::

<details><summary>証明</summary>

定義より、切り下げで $q$ になる区間は $[q,q+1)$、切り上げで $q$ になる区間は $(q-1,q]$ である.
$f(t)\le q$ なら整数 $k\le q$ に対応する区間の和集合を取ればよい. $f(t)\ge q$ も同様である.
$f(t)$ は整数なので、$f(t)<q$ は $f(t)\le q-1$、$f(t)>q$ は $f(t)\ge q+1$ と同値である.

</details>

### 5.1. 分子が変数の場合

:::note[問題]
正整数 $b$ と整数 $q$ が与えられる.
$\lfloor x/b\rfloor=q$ または $\lceil x/b\rceil=q$ となる整数 $x$ の範囲をそれぞれ求めよ.
:::

性質 4 に $t=x/b$ を代入し、各辺に $b>0$ を掛ける. 両端が整数なので、等号を含まない端点を $1$ だけ内側にずらせばよい.

$$
\begin{aligned}
\lfloor x/b\rfloor=q &\iff bq\le x\le b(q+1)-1,\\
\lceil x/b\rceil=q &\iff b(q-1)+1\le x\le bq.
\end{aligned}
$$

### 5.2. 分母が変数の場合

:::note[問題]
正整数 $N,q$ が与えられる. 
$\lfloor N/x\rfloor=q$ または $\lceil N/x\rceil=q$ となる整数 $x$ の範囲をそれぞれ求めよ.
:::

性質 4 に $t=N/x$ を代入し、各辺に $x>0$ を掛ける. 

$$
\begin{aligned}
\lfloor N/x\rfloor=q
&\iff qx\le N<(q+1)x\\
&\iff \frac{N}{q+1}<x\le\frac{N}{q},\\[4pt]
\lceil N/x\rceil=q
&\iff (q-1)x<N\le qx\\
&\iff \frac{N}{q}\le x<\frac{N}{q-1}\quad(q\ge2).
\end{aligned}
$$

実数 $a$ より大きい最小の整数は $\lfloor a\rfloor+1$、$a$ より小さい最大の整数は $\lceil a\rceil-1$ である. 整数の閉区間 $[L,R]$ に直すと次の表になる.

| 条件 | $L$ | $R$ |
| --- | --- | --- |
| 切り下げ | $\lfloor N/(q+1)\rfloor+1$ | $\lfloor N/q\rfloor$ |
| 切り上げ（$q\ge2$） | $\lceil N/q\rceil$ | $\lceil N/(q-1)\rceil-1$ |

$L>R$ なら解はない. 例えば $N=10,q=4$ の切り下げでは $L=3,R=2$ となり、商は $5$ から $3$ に飛ぶ.

:::caution
切り上げで $q=1$ のときは $0<N\le x$ より $x\ge N$ で、上限はない.
切り下げで商 $0$ も考える場合は $x>N$ が条件になる.
:::

## 6. 商が一定の区間の列挙

:::note[問題]
正整数 $N$ が与えられる. $1\le x\le N$ を $\lfloor N/x\rfloor$ が一定となる極大な整数区間に分割し、左端の昇順に列挙せよ. 切り上げについても同様に求めよ.
:::

未処理の最小値を $L$ とする. 切り下げでは $q=\lfloor N/L\rfloor$ を計算すれば、5.2 節より右端は $R=\lfloor N/q\rfloor$ である.
区間 $[L,R]$ を出力し、$L$ を $R+1$ に更新する.

例えば $N=10$ では $L=4$ で商が $2$ になり、$R=\lfloor10/2\rfloor=5$ まで一度に進める.

| $[L,R]$ | $[1,1]$ | $[2,2]$ | $[3,3]$ | $[4,5]$ | $[6,10]$ |
| --- | --- | --- | --- | --- | --- |
| 商 | $10$ | $5$ | $3$ | $2$ | $1$ |

切り上げでは [性質 1](#property-1) より $\lceil N/x\rceil=\lfloor(N-1)/x\rfloor+1$ なので、分子を $N-1$ に変えて切り下げの区間を列挙し、各商に $1$ を足す.
$\lfloor(N-1)/x\rfloor=0$ の区間は $N$ で打ち切る.

<span id="property-5"></span>

:::note[性質 5]
切り下げ、切り上げのどちらも区間数は $O(\sqrt N)$ である.
:::

<details><summary>証明</summary>

$B=\lfloor\sqrt N\rfloor$ とする. $x\le B$ では $x$ が高々 $B$ 通りである.
$x>B$ では $N/x<B+1$ より切り下げは高々 $B$、切り上げは高々 $B+1$ である.
商は単調非増加なので、同じ商が離れた区間に現れることはない. よって区間数は高々 $2B+1$ である.

</details>

### 6.1. コード

- `quotient_ranges(n)` は切り下げ、`quotient_ranges(n, true)` は切り上げの区間を列挙する. $n\ge1$ とする.
- 各要素 `[l, r, q]` は閉区間 $[l,r]$ と商 $q$ を表す. 時間・空間計算量はともに $O(\sqrt n)$.

```cpp title="quotient_ranges.cpp"
vector<array<ll, 3>> quotient_ranges(ll n, bool round_up = false) {
    vector<array<ll, 3>> res;
    ll a = n - round_up;
    for (ll l = 1; ; ) {
        ll q = a / l;
        ll r = q == 0 ? n : a / q;
        res.push_back({l, r, q + round_up});
        if (r == n) break;
        l = r + 1;
    }
    return res;
}
```

## 7. 参考資料

- [C++ 規格草案 – Multiplicative operators](https://eel.is/c++draft/expr.mul) — 整数除算と剰余の定義
- [床関数と天井関数](https://ja.wikipedia.org/wiki/床関数と天井関数) — 定義と不等式
- [Library Checker – Enumerate Quotients](https://judge.yosupo.jp/problem/enumerate_quotients) — 切り下げた商の列挙問題
