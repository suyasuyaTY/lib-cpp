---
title: ABC423 G - Small Multiple 2
problem: https://atcoder.jp/contests/abc423/tasks/abc423_g
problemCategory: floor-sum
uses: [math/summation-techniques]
description: 指定した数字列を連続して含む最小の正の倍数を求める
---

[問題](https://atcoder.jp/contests/abc423/tasks/abc423_g)

:::info[問題]
正整数 $K$ と先頭が `0` でない数字列 $S$ が与えられる. 十進表記に $S$ を部分文字列として含む正の $K$ の倍数のうち、最小のものを求めよ.

- $1 \le T \le 200$ テストケース
- $1 \le K \le 10^9$
- $1 \le |S| \le 5 \times 10^5$、全テストケースの $|S|$ の総和も $5 \times 10^5$ 以下
:::

## $S$ を含む整数を 3 つの部分に分ける

十進表記に $S$ を含む正整数を $n$ とする. $n$ が $K$ の倍数かどうかは後で調べる.
例えば $S=\texttt{414}$ のとき、$n=34146$ は `3`、`414`、`6` に分けられる.
$n$ に $S$ が何度も現れる場合は、出現箇所を 1 つ選んで分ける.

| 記号 | 意味 | $n=34146$ の例 |
| --- | --- | --- |
| $x$ | $S$ の左に付ける整数. 何も付けない場合は $0$ | $3$ |
| $m$ | $S$ の桁数 | $3$ |
| $s$ | $S$ を整数として読んだ値 | $414$ |
| $d$ | $S$ の右に付ける桁数 | $1$ |
| $y$ | 右に付ける $d$ 桁を整数として読んだ値 | $6$ |

右に付ける数字列は先頭に `0` を許す. 例えば $d=3$、$y=6$ なら `006` を付ける. $d=0$ なら $y=0$ として何も付けない.

$x$ に $S$ を連結すると $10^m x+s$ になる. さらに $d$ 桁分だけ左にずらして $y$ を足すと、

$$
n=(10^m x+s)10^d+y,\qquad 0\le y<10^d
$$

となる. 求めたいのは、$x,d,y$ を選んで作れる $n$ のうち、$K$ で割り切れる最小の整数である.

## 右に何桁付ければ十分か

まず $x=0$ として、$S$ の右に $d$ 桁付けると、作れる整数は

$$
s \cdot 10^d,\ s \cdot 10^d + 1,\ \ldots,\ s \cdot 10^d + 10^d - 1
$$

と連続する. 例えば $S = \texttt{23}$、$d = 2$ なら $2300$ から $2399$ までを作れる.

$10^D\ge K$ を満たす最小の非負整数を $D$ とする. $K\le 10^9$ より $D\le 9$ である.

:::note[主張 1（左右に付ける桁数の上限）]
最小解では、$S$ の左右に付ける桁数の合計は高々 $D$ である.
したがって、$d=0,\ldots,D$ を全探索し、各 $d$ について $0\le x<10^{D-d}$ を調べれば十分である.
:::

<details><summary>証明</summary>

連続する $K$ 個の整数を $K$ で割った余りには $0,\ldots,K-1$ が 1 回ずつ現れる.
$x=0$、$d=D$ とすると $10^D\ge K$ 個の連続する整数を作れるので、少なくとも 1 つは $K$ の倍数である.

よって最小解は高々 $m+D$ 桁である. $S$ に $m$ 桁、右に $d$ 桁使うので、左に使える桁数は高々 $D-d$ である. $d=D$ のときは $x=0$ だけを調べる.

</details>

$d$ を固定すると、$x$ を $1$ 増やすたびに $n$ の最小値は $10^m\cdot 10^d$ 増える. 一方、$y$ を変えても $n$ は最大で $10^d-1$ しか変わらない.
したがって、各 $d$ について **$n$ を $K$ の倍数にできる最小の $x$** を探し、次に $x$ に対して最小の $y$ を求めたい.

## 二分探索できる条件を探す

$d$ を固定し、$w=10^d$ とする. $x$ も固定したときに作れる最小の整数、すなわち $y=0$ のときの $n$ を $L_x=(10^m x+s)w$ とおく.

:::note[主張 2（下位の数字列が存在する条件）]
$d,x$ を固定したとき、$n$ が $K$ の倍数になるように下位 $d$ 桁を選べる必要十分条件は、半開区間 $[L_x,L_x+w)$ に $K$ の倍数が存在することである.
:::

<details><summary>証明</summary>

$n=L_x+y$ であり、$y$ は $0$ から $w-1$ までの整数をすべて取れる. よって作れる $n$ は $[L_x,L_x+w)$ に含まれる整数全体に一致する.

</details>

例えば $K=271$、$S=\texttt{414}$、$d=1$ なら $w=10$ である.

| $x$ | $[L_x,L_x+w)$ | 区間内の $271$ の倍数 |
| --- | --- | --- |
| 0 | $[4140,4150)$ | なし |
| 1 | $[14140,14150)$ | なし |
| 2 | $[24140,24150)$ | なし |
| 3 | $[34140,34150)$ | $34146$ |
| 4 | $[44140,44150)$ | なし |

$x=3$ で解があっても $x=4$ で解がなくなるので、主張 2 の条件を直接二分探索することはできない.
そこで、$x$ を 1 つ指定する代わりに、**$0\le x<t$ のどこかに解があるか**を調べる.

:::note[定義（倍数の累積個数）]
$B=10^{D-d}$ を $x$ の探索範囲の上端とする. $0\le t\le B$ に対して、$x=0,\ldots,t-1$ の各区間に含まれる $K$ の倍数の個数を合計した値を $C(t)$ とする.

$$
C(t)=\sum_{x=0}^{t-1}\#\{n\in\mathbb Z\mid L_x\le n<L_x+w,\ K\mid n\}
$$
:::

:::note[主張 3（二分探索の判定条件）]
$C(t)>0$ と、$0\le x<t$ の範囲に解が存在することは同値である.
$C(B)>0$ なら、$C(t)>0$ を満たす最小の $t$ から $1$ を引いた値が、解の存在する最小の $x$ である.
:::

<details><summary>証明</summary>

主張 2 より、$C(t)$ の各項は非負で、解が存在する $x$ の項だけが正になる.
よって $C(t)$ は単調非減少であり、$C(t-1)=0$ かつ $C(t)>0$ なら、$x=t-1$ で初めて解が存在する.

</details>

表の例では $C(3)=0$、$C(4)=1$、$C(5)=1$ なので、求める $x$ は $4-1=3$ である.
$B$ は最大 $10^9$ になるため、二分探索のたびに $t$ 個の区間を列挙せずに $C(t)$ を求めたい.

## floor_sum で $C(t)$ を高速に求める

$[L_x,L_x+w)$ に含まれる最大の整数は $L_x+w-1$ である. $L_x+w-1$ 以下の正の倍数の個数から、$L_x-1$ 以下の正の倍数の個数を引くと、

$$
C(t)=\sum_{x=0}^{t-1}
\left(
\left\lfloor\frac{L_x+w-1}{K}\right\rfloor
-
\left\lfloor\frac{L_x-1}{K}\right\rfloor
\right).
$$

$L_x=10^m w x+sw$ は $x$ の一次式なので、床関数の和を 2 回計算すればよい. ただし $10^m w$ と $sw$ は数十万桁にもなる.

:::note[主張 4（分子から同じ倍数を引く）]
整数 $u,v,q$ に対して

$$
\left\lfloor\frac{u-qK}{K}\right\rfloor-
\left\lfloor\frac{v-qK}{K}\right\rfloor
=
\left\lfloor\frac{u}{K}\right\rfloor-
\left\lfloor\frac{v}{K}\right\rfloor.
$$
:::

<details><summary>証明</summary>

$q$ は整数なので、$\lfloor (u-qK)/K\rfloor=\lfloor u/K\rfloor-q$ である. $v$ についても同様に $-q$ が現れ、差を取ると打ち消し合う.

</details>

$a=10^m w\bmod K$、$b=sw\bmod K$ とおく. 各 $x$ について $L_x-(ax+b)$ は $K$ の倍数なので、主張 4 より両方の分子に現れる $L_x$ を $ax+b$ に置き換えられる.
さらに $b-1$ が負にならないように、両方の分子に $K$ を足す.

[AtCoder Library の floor_sum](https://atcoder.github.io/ac-library/production/document_ja/math.html) を使い、分子の定数項を $c$ とする床関数の和を

$$
F(t,c)=\operatorname{floor\_sum}(t,K,a,c)
=\sum_{x=0}^{t-1}\left\lfloor\frac{ax+c}{K}\right\rfloor
$$

と書くと、$C(t)$ は次の式で $O(\log(K+1))$ 時間で求まる.

$$
C(t)=F(t,b+K+w-1)-F(t,b+K-1).
$$

## 最小の $x$ から答えを復元する

$C(B)=0$ なら桁数 $d$ を飛ばす. $C(B)>0$ なら主張 3 の二分探索で最小の $x$ を求める.
$L_x+y$ が $K$ の倍数となる最小の非負整数 $y$ は

$$
y=(-L_x)\bmod K=(-(ax+b))\bmod K
$$

である. 主張 2 より $y<w$ が保証される.
例えば $x=3$、$L_3=34140$、$K=271$ なら $y=6$ で、$n=34146$ を得る.

各 $d$ について復元した最小の倍数 $n$ を答えの候補とし、全候補の最小値を出力する.

## 計算量

$S$ を一度走査して $10^m \bmod K$ と $s \bmod K$ を求める.
各 $d$ について二分探索に $O(\log^2(K+1))$ 時間、候補の文字列の作成と比較に $O(m+D)$ 時間かかる.
$D \le 9$ より、1 テストケースの時間計算量は $O(m+\log^2(K+1))$、空間計算量は $O(m)$ である.

## コード

`p` は $10^m \bmod K$、`r` は $s \bmod K$ を持つ.
`cap` は $10^D$、`limit` は $B=10^{D-d}$ を持つ. 二分探索では $C(\mathrm{lo})=0$、$C(\mathrm{hi})>0$ を保つ. 終了時には $\mathrm{lo}=\mathrm{hi}-1$ なので、`lo` が左に付ける整数になる.

$y$ は必ず $d$ 桁にゼロ埋めする. `to_string(w + y).substr(1)` と書けば、例えば $w=1000, y=3$ なら `1003` から `003` が得られ、$d=0$ なら空文字列になる.
候補の大小は桁数を優先し、同じ桁数なら辞書順で比較する.

```cpp title="ABC423-G.cpp"
string solve(ll k, const string& s) {
    ll p = 1 % k, r = 0;
    for (char c : s) {
        p = p * 10 % k;
        r = (r * 10 + (c - '0')) % k;
    }

    ll cap = 1;
    while (cap < k) cap *= 10;
    string ans;
    for (ll w = 1; ; w *= 10) {
        ll a = p * w % k, b = r * w % k;
        auto count_multiples = [&](ll t) {
            return floor_sum(t, k, a, b + k + w - 1)
                 - floor_sum(t, k, a, b + k - 1);
        };

        ll limit = cap / w;
        if (count_multiples(limit) > 0) {
            ll lo = 0, hi = limit;
            while (hi - lo > 1) {
                ll mid = (lo + hi) / 2;
                if (count_multiples(mid) > 0) hi = mid;
                else lo = mid;
            }
            ll y = (k - (a * lo + b) % k) % k;
            string cand = (lo == 0 ? "" : to_string(lo)) + s
                        + to_string(w + y).substr(1);
            if (ans.empty() || cand.size() < ans.size()
                || (cand.size() == ans.size() && cand < ans)) {
                ans = move(cand);
            }
        }
        if (w == cap) break;
    }
    return ans;
}

int main() {
    cin.tie(nullptr);
    ios::sync_with_stdio(false);

    int t;
    cin >> t;
    while (t--) {
        ll k;
        string s;
        cin >> k >> s;
        cout << solve(k, s) << '\n';
    }
}
```
