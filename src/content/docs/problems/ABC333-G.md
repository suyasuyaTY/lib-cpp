---
title: ABC333 G - Nearest Fraction
description: Stern–Brocot 木で分母の上限まで探索し、両端の分数を比較
problem: https://atcoder.jp/contests/abc333/tasks/abc333_g
problemCategory: rational-approximation
uses: [math/stern-brocot-tree]
status: verified
---

:::info[問題]
小数点以下 $18$ 桁以内の実数 $0<r<1$ と整数 $1\le N\le 10^{10}$ が与えられる.

$0\le p\le q\le N$, $\gcd(p,q)=1$ を満たす分数 $p/q$ のうち, $r$ との距離が最小のものの分子と分母を出力せよ. 同距離なら小さい分数を選べ.
:::

## 答えの候補を 2 つに絞る

$r$ 以下で最大の分数と $r$ 以上で最小の分数が分かれば, $r$ に近い方を選べばよい. [公式解説](https://atcoder.jp/contests/abc333/editorial/7937) のように, [Stern–Brocot 木](../../math/stern-brocot-tree/) を分母 $N$ 以下の頂点に限って探索する.

区間の両端を $a/b=0/1$, $c/d=1/1$ から始める. 両端は分母の制約を満たし, $a/b\le r\le c/d$ を保つ. 区間の外側にある分数は, 必ず近い方の端点よりも $r$ から遠い.

区間の代表値は媒介分数 $m=(a+c)/(b+d)$ である. $b+d\le N$ なら, $m$ を新しい端点にできる.

- $m<r$ なら左端を $m$ に更新する.
- $m>r$ なら右端を $m$ に更新する.
- $m=r$ なら距離が $0$ なので $m$ が答えである.

では, $b+d>N$ ならどうなるか. $m$ を候補にできないだけでなく, 区間の内部を探す必要もなくなる.

:::note[主張]
開区間 $(a/b,c/d)$ にある既約分数の分母はすべて $b+d$ 以上である. よって $b+d>N$ なら答えは $a/b$ と $c/d$ のどちらかである.
:::

<details><summary>証明</summary>

開区間内の有理数はすべて $m$ を根とする部分木に現れる. $s=b+d$ とおくと, 左の子の区間は $(a/b,m)$ なので代表値の分母は $b+s$, 右の子の区間は $(m,c/d)$ なので代表値の分母は $s+d$ である. $b,d$ はともに正なので, 子に進むたびに分母は増える. よって最小の分母は根 $m$ の分母 $s$ である.

</details>

## 同じ端点を何回続けて更新できるか

今回は **分母が $N$ を超えない範囲で $r$ を含む区間** を更新する必要がある.

小数 $r$ を整数の比 $P/Q$ で表し, 端点と $r$ の差を通分したときの分子を

$$
L=Pb-Qa,\qquad R=Qc-Pd
$$

とおく. $L=0$ または $R=0$ なら端点が $r$ に一致する. また $P(b+d)-Q(a+c)=L-R$ なので, $L\ge R$ なら $m\le r$ である.

左端を更新する場合を考える. 右端 $c/d$ は固定されるので, 左端の分子に $c$, 分母に $d$ を毎回足す. $k$ 回後の左端は

$$
\frac{a+kc}{b+kd}
$$

となる. $r$ 以下という条件は $P(b+kd)-Q(a+kc)=L-kR\ge 0$, 分母の条件は $b+kd\le N$ である. よって最大の $k$ は

$$
k=\min\left(\left\lfloor\frac LR\right\rfloor,
             \left\lfloor\frac{N-b}{d}\right\rfloor\right).
$$

等号を許すので, $r$ に一致する更新も含められる. 右端を更新する場合は同様に $k=\min(\lfloor R/L\rfloor,\lfloor(N-d)/b\rfloor)$ とする.

## 計算量

分母の制約で更新を打ち切った場合, 次の媒介分数の分母は $N$ を超える. 探索が続く場合は $L,R$ の大きい方が小さい方で割った余りに変わるため, 次は反対の端点を更新する.

:::note[主張]
端点の更新を同じ方向ごとにまとめると, 計算時間は $O(\log(N+1))$, 追加領域は $O(1)$ である.
:::

<details><summary>証明</summary>

更新前の分母の和を $s=b+d$ とする. 左端を 1 回以上更新すると新しい左端の分母は $s$ 以上になる. 続いて右端を 1 回以上更新すると新しい右端の分母も $s$ 以上になる. 更新順が逆でも同様である.

したがって 2 組の更新ごとに分母の和は少なくとも 2 倍になる. 初期値は $2$ で, 両端の分母の和は $2N$ 以下なので, 更新は $O(\log(N+1))$ 組で終わる. 各組の計算には定数時間しかかからない.

</details>

## コード

最後に距離 $L/(Qb)$ と $R/(Qd)$ を比較する. $Ld\le Rb$ なら同距離の場合も含めて左端を選ぶ. $L,R$ は最大 $10^{28}$, $Ld,Rb$ は最大 $10^{38}$ なので, 積を取る前から符号付き 128 bit 整数を使う. 更新回数 $k$ は分母の制約で $N$ 以下に抑えてから `ll` に変換する.

```cpp title="ABC333-G.cpp"
int main() {
    using i128 = __int128_t;
    string r;
    ll n;
    cin >> r >> n;

    i128 P = 0, Q = 1;
    for (char ch : r.substr(2)) {
        P = 10 * P + (ch - '0');
        Q *= 10;
    }

    ll a = 0, b = 1, c = 1, d = 1;
    while (true) {
        i128 L = P * b - Q * a;
        i128 R = Q * c - P * d;
        if (b + d > n || L == 0 || R == 0) {
            if (L * d <= R * b) cout << a << ' ' << b << '\n';
            else cout << c << ' ' << d << '\n';
            return 0;
        }
        if (L >= R) {
            ll k = min<i128>(L / R, (n - b) / d);
            a += k * c;
            b += k * d;
        } else {
            ll k = min<i128>(R / L, (n - d) / b);
            c += k * a;
            d += k * b;
        }
    }
}
```
