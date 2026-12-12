---
title: ABC423 G - Small Multiple 2
problem: https://atcoder.jp/contests/abc423/tasks/abc423_g
problemCategory: floor-sum
description: 指定した数字列を連続して含む最小の正の倍数を求める
---

[問題](https://atcoder.jp/contests/abc423/tasks/abc423_g)

:::info[問題]
正整数 $K$ と先頭が `0` でない数字列 $S$ が与えられる. 十進表記に $S$ を部分文字列として含む正の $K$ の倍数のうち、最小のものを求めよ.

- $1 \le T \le 200$ テストケース
- $1 \le K \le 10^9$
- $1 \le |S| \le 5 \times 10^5$、全テストケースの $|S|$ の総和も $5 \times 10^5$ 以下
:::

## 右に何桁付ければ十分か

$S$ の長さを $m$、整数としての値を $s$ とする.
$S$ の右に $d$ 桁付けると、作れる整数は

$$
s \cdot 10^d,\ s \cdot 10^d + 1,\ \ldots,\ s \cdot 10^d + 10^d - 1
$$

と連続する. 例えば $S = \texttt{23}$、$d = 2$ なら $2300$ から $2399$ までを作れる.

**連続する $K$ 個の整数には必ず $K$ の倍数がある.**
$10^D \ge K$ を満たす最小の非負整数を $D$ とすると、右に $D$ 桁付けるだけで必ず解が得られる.
答えは高々 $m+D$ 桁なので、$S$ の右に付ける桁数は $d=0,\ldots,D$ だけ調べればよい. $K \le 10^9$ より $D \le 9$ である.

## 左に付ける数を固定すると、候補は区間になる

$d$ を固定し、$w=10^d$ とする. $S$ の左に付ける整数を $x$ とし、$x=0$ は何も付けない場合を表す.
右に付ける $d$ 桁は先頭に `0` を許し、整数としての値を $y$ とする. 候補は

$$
n = L_x + y, \qquad L_x = (10^m x + s)w, \qquad 0 \le y < w
$$

と書ける. $L_x$ 以上の最小の $K$ の倍数までの距離は

$$
y_x = (-L_x) \bmod K
$$

である. 余りは $0$ 以上 $K$ 未満とする. $y_x < w$ なら $L_x+y_x$ が最小の候補で、$y_x \ge w$ なら候補はない.

例えば $K=271$、$S=\texttt{414}$、$d=1$ の場合を考える.

| $x$ | 作れる区間 | $L_x$ 以上の最小の倍数 | $y_x$ |
| --- | --- | --- | --- |
| 0 | 4140 ～ 4149 | 4336 | 196 |
| 1 | 14140 ～ 14149 | 14363 | 223 |
| 2 | 24140 ～ 24149 | 24390 | 250 |
| 3 | 34140 ～ 34149 | 34146 | 6 |

$x=3$ で初めて区間に倍数が入る. $x$ が増えると区間全体が大きい数へ移るので、**倍数を含む最初の区間**だけ見つければよい.

## 倍数の個数を数えて二分探索する

$x$ を $1$ 増やすたびに $L_x$ は $10^m w$ 増える. $x$ を $K$ 増やすと $L_x \bmod K$ は変わらないので、調べる範囲は $0 \le x < K$ で十分である.

個々の区間が倍数を含むかどうかには単調性がない. そこで、$0 \le x < t$ の区間に含まれる倍数の総数を $C(t)$ とする.
$C(t)>0$ は一度成立すると以降も成立するので、二分探索できる.

整数区間 $[L_x,L_x+w-1]$ に含まれる倍数の個数は、上端までの倍数の個数から $L_x-1$ までの個数を引けばよい. よって

$$
C(t)=\sum_{x=0}^{t-1}
\left(
\left\lfloor\frac{L_x+w-1}{K}\right\rfloor
-
\left\lfloor\frac{L_x-1}{K}\right\rfloor
\right).
$$

$L_x$ は最大で数十万桁になるが、両方の床関数の分子から同じ $K$ の倍数を引いても差は変わらない.
そこで

$$
a = 10^m w \bmod K, \qquad b = sw \bmod K
$$

とおき、$L_x$ を $ax+b$ に置き換える. さらに $b-1$ が負にならないように両方の分子に $K$ を足す.
[AtCoder Library の floor_sum](https://atcoder.github.io/ac-library/production/document_ja/math.html) を

$$
F(t,c)=\operatorname{floor\_sum}(t,K,a,c)
=\sum_{x=0}^{t-1}\left\lfloor\frac{ax+c}{K}\right\rfloor
$$

と書くと、

$$
C(t)=F(t,b+K+w-1)-F(t,b+K-1)
$$

を $O(\log K)$ 時間で計算できる.

$C(K)=0$ なら桁数 $d$ を飛ばす. $C(K)>0$ なら $C(t)>0$ となる最小の $t$ を求める. $C(t)$ が数える範囲は $x<t$ なので、求める $x$ は $t-1$ である.

## 計算量

$S$ を一度走査して $10^m \bmod K$ と $s \bmod K$ を求める.
各 $d$ について二分探索に $O(\log^2(K+1))$ 時間、候補の文字列の作成と比較に $O(m+D)$ 時間かかる.
$D \le 9$ より、1 テストケースの時間計算量は $O(m+\log^2(K+1))$、空間計算量は $O(m)$ である.

## コード

`p` は $10^m \bmod K$、`r` は $s \bmod K$ を持つ.
二分探索では $C(\mathrm{lo})=0$、$C(\mathrm{hi})>0$ を保つ. 終了時には $\mathrm{lo}=\mathrm{hi}-1$ なので、`lo` が左に付ける整数になる.

$y_x$ は必ず $d$ 桁にゼロ埋めする. `to_string(w + y).substr(1)` と書けば、例えば $w=1000, y=3$ なら `1003` から `003` が得られ、$d=0$ なら空文字列になる.
候補の大小は桁数を優先し、同じ桁数なら辞書順で比較する.

```cpp title="ABC423-G.cpp"
string solve(ll k, const string& s) {
    ll p = 1 % k, r = 0;
    for (char c : s) {
        p = p * 10 % k;
        r = (r * 10 + (c - '0')) % k;
    }

    string ans;
    for (ll w = 1; ; w *= 10) {
        ll a = p * w % k, b = r * w % k;
        auto count_multiples = [&](ll t) {
            return floor_sum(t, k, a, b + k + w - 1)
                 - floor_sum(t, k, a, b + k - 1);
        };

        if (count_multiples(k) > 0) {
            ll lo = 0, hi = k;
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
        if (w >= k) break;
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
