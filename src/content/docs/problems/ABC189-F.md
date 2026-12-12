---
problemCategory: expected-value-dp
description: 振り出しに戻るマスがあるすごろくのゴールまでの期待手数を求める
title: ABC189 F - Sugoroku2
problem: https://atcoder.jp/contests/abc189/tasks/abc189_f
status: verified
uses: [math/probability]
---
[問題](https://atcoder.jp/contests/abc189/tasks/abc189_f)

:::info[問題]
マス $0$ から出発し、毎手番、ルーレットで $1$ 以上 $M$ 以下の整数を等確率で選び、出た目の数だけ進む.
マス $N$ に到達するか通り過ぎればゴールとなり、マス $A_1,\ldots,A_K$ のいずれかに止まると直ちにマス $0$ に戻る.

ゴールまでにルーレットを回す回数の期待値を求めよ. ゴールできない場合は $-1$ を出力せよ.

- $1 \le N,M \le 10^5$
- $0 \le K \le 10$
- $0 < A_1 < \cdots < A_K < N$
:::

## 1. ゴールできない条件

振り出しに戻るマスを「戻りマス」と呼ぶ.

:::info[主張]
ゴールできないための必要十分条件は、戻りマスが $M$ 個以上連続することである.
:::

<details><summary>証明</summary>

マス $a,\ldots,a+M-1$ がすべて戻りマスなら、マス $a-1$ からでも $a+M$ に届かず、戻りマスの列を飛び越えられない.

逆に、戻りマスが $M$ 個連続しないなら、マス $0$ と $N$ を含む戻りマス以外のマスを昇順に並べたとき、隣り合う番号の差はすべて $M$ 以下である.
番号の差を順に出せば正の確率でゴールできる.

</details>

以下では、戻りマスが $M$ 個連続しない場合を考える.

## 2. 期待値 DP を立てる

$\mathrm{dp}[i]$ を、マス $i$ に着いてからゴールするまでにルーレットを回す回数の期待値とする.
求めたい値は $\mathrm{dp}[0]$ である.

戻りマスではルーレットを回さずにマス $0$ に戻る.
通常のマスではルーレットを 1 回回し、次の目 $d$ で場合分けする.
[全期待値の法則](../../math/probability/) より、

$$
\mathrm{dp}[i] =
\begin{cases}
0 & (i \ge N), \\
\mathrm{dp}[0] & (i \text{ が戻りマス}), \\
1 + \dfrac{1}{M}\displaystyle\sum_{d=1}^{M}\mathrm{dp}[i+d]
& (i \text{ が通常のマス}).
\end{cases}
$$

通常のマスの遷移先はすべて $i$ より大きいので、$i=N-1,N-2,\ldots,0$ の順に計算したい.
ところが、戻りマスに着いた時点で、最後に求めるはずの $\mathrm{dp}[0]$ が必要になる.

## 3. 各マスの期待値を一次式で表す

$\mathrm{dp}[0]$ の値を未知数 $x$ とおく.
戻りマスで $\mathrm{dp}[0]$ を参照する箇所だけを $x$ に置き換え、漸化式を展開して得られる式を $f_i(x)$ とする.

$$
f_i(x) =
\begin{cases}
0 & (i \ge N), \\
x & (i \text{ が戻りマス}), \\
1 + \dfrac{1}{M}\displaystyle\sum_{d=1}^{M} f_{i+d}(x)
& (i \text{ が通常のマス}).
\end{cases}
$$

マス $0$ は通常のマスなので、$f_0(x)$ もマス $1,\ldots,M$ の式から計算する.

:::info[主張]
すべての $i \ge 0$ について、$f_i(x)$ は $x$ に関する高々一次の式 $a_i x+b_i$ で表せる.
:::

<details><summary>証明</summary>

$i$ の降順に帰納法で示す.

$i \ge N$ なら $f_i(x)=0$ なので $(a_i,b_i)=(0,0)$ とできる.
戻りマスなら $f_i(x)=x$ なので $(a_i,b_i)=(1,0)$ とできる.

$i$ が通常のマスのとき、各 $d=1,\ldots,M$ について $i+d>i$ なので、帰納法の仮定より $f_{i+d}(x)=a_{i+d}x+b_{i+d}$ と書ける.
漸化式に代入すると、

$$
f_i(x) =
\left(\frac{1}{M}\sum_{d=1}^{M} a_{i+d}\right)x
+ \left(1+\frac{1}{M}\sum_{d=1}^{M} b_{i+d}\right).
$$

よって $f_i(x)$ も定数項だけの場合を含めて高々一次の式である.

</details>

$x$ の値が分からなくても、係数 $a_i,b_i$ だけを求めればよい.
通常のマスでは、$a_i$ は遷移先の $a$ の平均、$b_i$ は遷移先の $b$ の平均に $1$ を足した値になる.

最後に、戻りマスで仮に置いた $x$ と、マス $0$ から計算した期待値 $f_0(x)$ が一致する条件を使う.

$$
x = a_0 x + b_0
\quad\Longrightarrow\quad
\boxed{\mathrm{dp}[0] = \frac{b_0}{1-a_0}}.
$$

$a_i$ の初期値と遷移は、マス $i$ からゴールする前に戻りマスを踏む確率と一致する.
1 章より、マス $0$ から戻りマスを踏まずにゴールする経路があるので $a_0<1$ である.

## コード

戻りマスは昇順に与えられるので、隣り合う入力の差が $1$ なら連続数 `cnt` を増やし、差が $1$ でなければ `cnt` を $1$ に戻す.

`a[i]`, `b[i]` に係数 $a_i,b_i$ を持ち、マス $i$ の計算直前に区間 $[i+1,i+M]$ の係数の和をそれぞれ `sa`, `sb` に持つ.
最初の区間 $[N,N+M-1]$ では全マスの係数がともに $0$ なので、`sa`, `sb` も $0$ で初期化する.

マス $i-1$ で使う区間は $[i,i+M-1]$ なので、添字 $i$ の値を加え、添字 $i+M$ の値を引く.
戻りマスでも区間和を更新する.

時間計算量・空間計算量はともに $O(N+M)$.

```cpp title="ABC189-F.cpp"
int main() {
  int N, M, K;
  cin >> N >> M >> K;

  vector<int> A(K);
  vector<bool> bad(N);
  int cnt = 0;  // M 個連続していたら, ゴールにたどり着けない
  for (int i = 0; i < K; i++) {
    cin >> A[i];
    bad[A[i]] = true;

    if (i > 0 && A[i] == A[i - 1] + 1) {
      cnt++;
    } else {
      cnt = 1;
    }

    if (cnt >= M) {
      cout << -1 << endl;
      return 0;
    }
  }

  vector<ld> a(N + M + 1), b(N + M + 1);  // dp[i]:=a[i] x + b[i]
  ld sa = 0, sb = 0;                      // [i+1, i+M] の区間和

  for (int i = N - 1; i >= 0; i--) {
    if (bad[i]) {
      a[i] = 1;
      b[i] = 0;
    } else {
      a[i] = sa / M;
      b[i] = sb / M + 1;
    }

    sa += a[i] - a[i + M];
    sb += b[i] - b[i + M];
  }

  cout << fixed << setprecision(15) << b[0] / (1 - a[0]) << endl;
}
```
