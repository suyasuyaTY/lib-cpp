---
title: 転置原理
category: linear-map
tags: [転置行列, 畳み込み, 形式的冪級数]
status: unverified
sidebar:
  order: 3
---

## 1. 概要

:::note[問題]
体上の $M\times N$ 行列 $A$ について、$x\mapsto Ax$ を加算と定数倍だけで計算する固定の手順が与えられる. 長さ $M$ のベクトル $w$ に対して、行列の成分を列挙せずに $A^{\mathsf T}w$ を求めよ.
:::

**転置原理**は、線形写像の計算手順から転置写像の計算手順を作る方法である. 出力に重みを付けて足し合わせ、各入力の係数を求めると考えると、計算を逆順にたどる理由が分かる.

## 2. 前提知識

- [線形代数の基礎](../../linear-algebra/linear-algebra-basics/)（行列積と転置）
- [畳み込み](../../fps/convolution/)（5 章）

## 3. 出力に重みを付ける

入力 $x_0,x_1$ から次の順で $y_0,y_1$ を計算する.

$$
u=x_0+2x_1,\qquad y_0=3u,\qquad y_1=u+x_1.
$$

出力の重みを $w_0,w_1$ とし、重み付き和を計算の逆順に展開する.

$$
\begin{aligned}
w_0y_0+w_1y_1
&=(3w_0+w_1)u+w_1x_1\\
&=(3w_0+w_1)x_0+(6w_0+3w_1)x_1.
\end{aligned}
$$

$u$ は 2 回使われているので、$u$ の係数には $y_0$ からの寄与 $3w_0$ と $y_1$ からの寄与 $w_1$ を**加算**する. $x_1$ も $u$ を経由する寄与と $y_1$ から直接届く寄与を両方受け取る.

一般に $y=Ax$ なら

$$
\sum_{i=0}^{M-1} w_i y_i
=\sum_{j=0}^{N-1}\left(\sum_{i=0}^{M-1}A_{i,j}w_i\right)x_j
=\sum_{j=0}^{N-1}(A^{\mathsf T}w)_j x_j.
$$

したがって各入力の係数を並べたベクトルが求める答えである.

## 4. 計算手順の転置

各入力と各中間結果に別々の番号を付ける. 頂点 $v$ の値を $z_v$ とし、順方向の計算を

$$
z_v=\sum_{u\to v}c_{u,v}z_u
$$

と表す. 辺 $u\to v$ の係数 $c_{u,v}$ は入力 $x$ に依存しない. 上書きされる変数には、代入のたびに新しい番号を付ける.

各頂点で管理する係数を $b_v$ として、次の手順を行う.

1. 全頂点の $b_v$ を $0$ にし、出力 $y_i$ に対応する頂点に $w_i$ を加える.
2. 順方向の計算と逆の順で入力以外の頂点 $v$ を処理する. 各辺 $u\to v$ について $b_u$ に $c_{u,v}b_v$ を加える.
3. 入力の頂点に集まった係数を返す.

<span id="property-1"></span>

:::note[性質 1]
頂点数 $V$、辺数 $E$ の計算手順を使い、$O(V+E+M)$ 回の演算で $A^{\mathsf T}w$ が求まる.
:::

<details><summary>証明</summary>

未処理の頂点の集合を $U$ とする. 初期状態で $\sum_{v\in U} b_v z_v=w^{\mathsf T}y$ である. 頂点 $v$ を処理するとき、各入力元 $u$ はまだ $U$ に含まれる. 項 $b_v z_v$ を $\sum_{u\to v}c_{u,v}b_v z_u$ に置き換え、$v$ を $U$ から除いても和は変わらない.

最後に $U$ は入力頂点の集合となる. 任意の $x$ に対して和が $w^{\mathsf T}Ax$ に等しいので、各入力の係数は $A^{\mathsf T}w$ の対応成分に等しい. 各辺を 1 回ずつ処理するため、計算量も従う.

</details>

:::caution
入力同士の積は線形な操作ではない. 例えば多項式積 $a b$ を扱うときは、一方の多項式を固定して、どの入力について転置するのかを決める.
:::

### 4.1. コード

- `transpose_circuit(n, in, out, w)` は入力頂点 $0,\dots,n-1$ に集まる係数を返す. `in[v]` は組 $(u,c_{u,v})$ の列で、$u<v$ を仮定する. 入力頂点の列は空とする.
- `out[i]` は出力 $y_i$ の頂点番号、`w[i]` は重みである. 複数の出力が同じ頂点を指してもよい. 追加領域は $O(V)$.

```cpp title="transpose_circuit.cpp"
template <class T>
vector<T> transpose_circuit(int n, const vector<vector<pair<int, T>>> &in,
                            const vector<int> &out, const vector<T> &w) {
    vector<T> b(in.size());
    for (int i = 0; i < (int)out.size(); ++i) b[out[i]] += w[i];
    for (int v = (int)in.size() - 1; v >= n; --v) {
        for (auto [u, c] : in[v]) b[u] += c * b[v];
    }
    b.resize(n);
    return b;
}
```

3 章の例で $w=(2,5)$ とすると、$u$ の係数は $11$、入力の係数は $(11,27)$ になる.

```cpp title="example.cpp"
vector<vector<pair<int, ll>>> in(5);
in[2] = {{0, 1}, {1, 2}};
in[3] = {{2, 3}};
in[4] = {{2, 1}, {1, 1}};
auto b = transpose_circuit<ll>(2, in, {3, 4}, {2, 5});  // {11, 27}
```

## 5. 畳み込みの転置

:::note[問題]
長さ $M$ の固定列 $a$ と長さ $N+M-1$ の重み $w$ が与えられる. $N,M\ge 1$ とする. 長さ $N$ の入力 $x$ に対して $Ax=a*x$ を通常の畳み込みとするとき、$A^{\mathsf T}w$ を求めよ.
:::

$x_j$ は出力 $y_{j+t}$ に係数 $a_t$ で寄与する. よって

$$
(A^{\mathsf T}w)_j=\sum_{t=0}^{M-1}a_t w_{j+t}.
$$

$a$ を反転した列を $r_i=a_{M-1-i}$ とすると、添字を $i=M-1-t$ と置き換えて

$$
(r*w)_{j+M-1}=\sum_{t=0}^{M-1}a_t w_{j+t}
$$

を得る. つまり、固定列を反転して重みと畳み込み、添字 $M-1$ から $N$ 個を取り出せばよい. 高速な畳み込みの内部まで逆順にたどる必要はない.

### 5.1. コード

- `transpose_convolution(a, w)` は $998244353$ を法として長さ $N$ の答えを返す. AC Library の `convolution` に渡す列の積の長さ $N+2M-2$ は $2^{23}$ 以下とする.
- 時間 $O((N+M)\log(N+M))$、追加領域 $O(N+M)$.

```cpp title="transpose_convolution.cpp"
vector<modint998244353> transpose_convolution(vector<modint998244353> a,
                                              const vector<modint998244353> &w) {
    int m = a.size(), n = (int)w.size() - m + 1;
    assert(m >= 1 && n >= 1);
    ranges::reverse(a);
    auto c = atcoder::convolution(a, w);
    return {c.begin() + m - 1, c.begin() + m - 1 + n};
}
```

## 6. 参考資料

- [AtCoder Algorithm Lectures：転置原理入門](https://info.atcoder.jp/entry/algorithm_lectures/transposition_principle)
- [AtCoder Library：Convolution](https://atcoder.github.io/ac-library/production/document_ja/convolution.html)
