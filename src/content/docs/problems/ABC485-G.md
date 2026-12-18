---
title: ABC485 G - Similar Adjacent Subarrays
description: 開始位置を d 個ずつまとめ、ブロック境界から両方向に LCE で不一致を探す
problem: https://atcoder.jp/contests/abc485/tasks/abc485_g
problemCategory: lce
uses: [string/longest-common-extension, data-structure/sparse-table]
status: verified
---
:::note[問題]
長さ $N$ の整数列 $A$ が与えられる. $0\le a<b<c\le N$、$b-a=c-b$ を満たす整数の組 $(a,b,c)$ のうち、$A[a,b)$ と $A[b,c)$ を先頭から比べてちょうど $1$ か所だけ値が異なる組の個数を求めよ.

$2\le N\le 2\times 10^5$、$1\le A_i\le 10^9$. 添字は $0$ 始まりとする.
:::

## 開始位置を $d$ 個ずつまとめる

$d=b-a=c-b$ を固定する. 開始位置 $a$ を決めると、比較するのは $i\in[a,a+d)$ に対する $A_i$ と $A_{i+d}$ である.
各 $a$ を定数時間で判定できても、全ての $d$ について合計すると $\Theta(N^2)$ 時間かかる.

そこで $p$ を $d$ の倍数とし、$p\le a<p+d$ を満たす開始位置をまとめて扱う.
**どの $a$ を選んでも比較範囲 $[a,a+d)$ は境界 $p+d$ で分割できる.**
境界から左に何個、右に何個の比較を含めるかだけが変わる.

$A$ を長さ $d$ ずつ区切り、連続するブロックを $B,C,D$ とする. $D$ は長さ $d$ 未満でもよい.

$$
B=A[p,p+d),\quad C=A[p+d,p+2d),\quad D=A[p+2d,\min(p+3d,N)).
$$

$a=p+r$ とおき、$x=d-r$、$y=r$ とする. $x$ は $a$ から境界 $p+d$ までの長さである.

| 比較する列 | 長さ $x$ の部分 | 長さ $y$ の部分 |
| --- | --- | --- |
| $A[a,a+d)$ | $B$ の接尾辞 | $C$ の接頭辞 |
| $A[a+d,a+2d)$ | $C$ の接尾辞 | $D$ の接頭辞 |

例えば $d=4$、$B=(1,2,3,4)$、$C=(1,9,3,4)$、$D=(1,8,3,4)$ とする. 縦線は長さ $x$ と $y$ の区切りを表す.

```text
r   x   A[a,a+d)   A[a+d,a+2d)   不一致数 (接尾辞, 接頭辞)
0   4   1234|      1934|          (1, 0)
1   3    234|1      934|1         (1, 0)
2   2     34|19      34|18        (0, 1)
3   1      4|193      4|183       (0, 1)
```

$r$ を増やすと、接尾辞の比較からは要素が抜け、接頭辞の比較には要素が加わる. 各部分の不一致数は単調に変化するので、**不一致数が $0$ 個、$1$ 個になる $x$ の範囲はそれぞれ高々 $1$ 区間**である.

## 最初の 2 か所の不一致を探す

境界から外向きに比較する. 最初に $t_0$ 個一致し、次の $1$ 個が異なり、さらに $t_1$ 個一致したとする.
比較する長さと不一致数の関係は次のようになる. 長さの区間は両端を含む.

- $[0,t_0]$ では全て一致する.
- $[t_0+1,t_0+1+t_1]$ では不一致がちょうど $1$ 個ある.
- $t_0+1+t_1$ を超えて比較できるなら、不一致が少なくとも $2$ 個ある.

[Longest Common Extension](../../string/longest-common-extension/)（LCE）で $t_0$ を求め、最初の不一致を $1$ 個飛ばして再び LCE を取ると $t_1$ が求まる. LCE の値は比較できる長さで打ち切る. 上限まで全て一致した場合、不一致が $1$ 個になる区間は空とする.

### 接尾辞の比較

$B,C$ の末尾から左向きに最大 $d$ 個比較する. 反転列上では $B,C$ の末尾の添字はそれぞれ $N-(p+d),N-(p+2d)$ になる.
反転列で求めた $t_0,t_1$ を $s_0,s_1$ と書く. 比較する長さは $x$ なので、不一致数が $0,1$ になる区間は

$$
L_0=[0,s_0],\qquad L_1=[s_0+1,s_0+1+s_1].
$$

### 接頭辞の比較

$a+2d\le N$ と $0\le r<d$ より、$y=r$ の上限は $r_{\max}=\min(d-1,N-p-2d)$ である.
$C,D$ の先頭 $p+d,p+2d$ から右向きに最大 $r_{\max}$ 個比較して求めた $t_0,t_1$ を $p_0,p_1$ と書く.

接頭辞の長さは $y=d-x$ なので、$y\in[u,v]$ を **$x\in[d-v,d-u]$ に変換する**. 不一致数が $0,1$ になる $x$ の区間は

$$
R_0=[d-p_0,d],\qquad R_1=[d-(p_0+1+p_1),d-(p_0+1)].
$$

## 共通部分の整数を数える

有効な $x$ の範囲を $V=[d-r_{\max},d]$ とする. 不一致が接頭辞にある場合と接尾辞にある場合は互いに排反なので、答えに

$$
|V\cap L_0\cap R_1|+|V\cap L_1\cap R_0|
$$

を加える. $|I|$ は区間 $I$ に含まれる整数の個数である.
先ほどの例では $V\cap L_0\cap R_1=[1,2]$、$V\cap L_1\cap R_0=[3,4]$ なので、合計 $4$ 個を加える.

<details><summary>重複も数え漏れもないことの証明</summary>

各組 $(a,b,c)$ に対し、$d=b-a$、$p=\lfloor a/d\rfloor d$、$x=p+d-a$ は一意に定まる.
逆に、各 $(d,p)$ に対し $x\in V$ を選ぶと $a=p+d-x$、$b=a+d$、$c=b+d$ は添字の条件を満たす.
比較する $d$ 組は接尾辞の $x$ 組と接頭辞の $d-x$ 組に分割され、不一致数の和が $1$ になる場合だけ共通部分に含まれる.

</details>

## 計算量

元の列と反転列について接尾辞配列と LCP 配列を構築する. LCP 配列の区間最小値を[スパーステーブル](../../data-structure/sparse-table/)で求めると、LCE は $1$ 回 $O(1)$ 時間である.

各 $(d,p)$ で LCE は高々 $4$ 回で、区間の共通部分も定数時間で求まる. $p$ は $d$ 刻みで動くので、全体の時間計算量は前計算を含めて

$$
O\left(N\log N+\sum_{d=1}^{\lfloor N/2\rfloor}\frac{N}{d}\right)=O(N\log N).
$$

空間計算量はスパーステーブルが占める $O(N\log N)$ である.

## コード

`longest_common_extension` は整数列を直接受け取れるので、呼び出し側で座標圧縮する必要はない.
`forward` は元の列、`backward` は反転列の LCE を扱う. `pii` は閉区間を表し、空区間には `{1, 0}` を使う.
`rmax == 0` のときは $D$ が空の場合もあるので、接頭辞の LCE を呼ばない.

```cpp title="ABC485-G.cpp"
long long intersection_count(pii A, pii B, int validL, int validR) {
  int l = max({A.first, B.first, validL});

  int r = min({A.second, B.second, validR});

  if (l > r) return 0;

  return r - l + 1;
}

int main() {
  int N;
  cin >> N;

  vector<int> A(N);

  for (auto& x : A) {
    cin >> x;
  }

  longest_common_extension forward(A);

  vector<int> revA = A;
  ranges::reverse(revA);
  longest_common_extension backward(revA);

  ll ans = 0;

  for (int d = 1; 2 * d <= N; ++d) {

    for (int p = 0; p + 2 * d <= N; p += d) {

      int rmax = min(d - 1, N - (p + 2 * d));

      int validL = d - rmax;
      int validR = d;

      int rb = N - (p + d);
      int rc = N - (p + 2 * d);

      int s0 = min(d, backward.lce(rb, rc));

      pii L0 = {0, s0};

      pii L1 = {1, 0};

      if (s0 < d) {

        int rem = d - s0 - 1;

        int s1 = 0;

        if (rem > 0) {
          s1 = min(rem, backward.lce(rb + s0 + 1, rc + s0 + 1));
        }

        L1 = {s0 + 1, s0 + 1 + s1};
      }

      int ymax = rmax;

      int p0 = 0;

      if (ymax > 0) {
        p0 = min(ymax, forward.lce(p + d, p + 2 * d));
      }

      pii R0 = {d - p0, d};

      pii R1 = {1, 0};

      if (p0 < ymax) {

        int rem = ymax - p0 - 1;

        int p1 = 0;

        if (rem > 0) {
          p1 = min(rem, forward.lce(p + d + p0 + 1, p + 2 * d + p0 + 1));
        }

        R1 = {d - (p0 + 1 + p1), d - (p0 + 1)};
      }

      ans += intersection_count(L0, R1, validL, validR);

      ans += intersection_count(L1, R0, validL, validR);
    }
  }

  cout << ans << '\n';
}
```
