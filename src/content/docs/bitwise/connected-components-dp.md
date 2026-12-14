---
title: "部分集合の部分集合の列挙と連結成分を分解する DP"
sidebar:
  order: 3
---

## 1. 概要

:::note[問題]
$N$ 要素の集合 $V$ が与えられる. $T\subseteq S\subseteq V$ を満たす組 $(S,T)$ をすべて列挙せよ.
:::

各要素の所属先は $T$, $S\setminus T$, $V\setminus S$ の 3 通りなので, 組は $3^N$ 個ある.
連結成分を分解する DP では, 頂点集合 $S$ の中で代表元を含む連結成分の頂点集合 $T$ を列挙する.

## 2. 前提知識

- [ビット演算の基本](../../bitwise/basics/)

## 3. 部分集合の部分集合の列挙

:::note[問題]
ビットマスク $S$ が与えられる. $S$ の部分集合 $T$ を降順に列挙せよ.
:::

$T=S$ から始め, $T\ne 0$ の間は `T = (T - 1) & S` で次の部分集合に進む.
例えば $S=1010_2$ なら $1010_2,1000_2,0010_2,0000_2$ の順になる.
$T=0$ で更新すると $S$ に戻るので, 空集合を処理した直後に終了する.

<details><summary>証明</summary>

$T$ の最下位の立っているビットを $b$ とする. $T-1$ では $b$ が消え, $b$ より下のビットがすべて立つ.
$S$ との AND を取ると $b$ より上は $T$ と一致し, $b$ より下は $S$ で許されるビットがすべて立つ.
したがって更新先は $T$ 未満の部分集合の最大値である.

</details>

## 4. 連結成分を分解する DP

:::note[問題]
各 $S\subseteq V$ について, $S$ 上のグラフの総数 $f(S)$ が与えられる.
グラフは許される連結成分を独立に組み合わせて作れ, $f(\varnothing)=1$ とする.
各空でない $S$ について連結なグラフの個数 $g(S)$ を求めよ.
:::

$S$ の代表元 $a$ を固定し, $a$ を含む連結成分の頂点集合を $T$ とする.
$T=S$ の項を取り出すと

$$
g(S)=f(S)-\sum_{a\in T\subsetneq S}g(T)f(S\setminus T).
$$

<details><summary>証明</summary>

$T$ 上の連結グラフの選び方は $g(T)$ 通り, $S\setminus T$ 上のグラフの選び方は $f(S\setminus T)$ 通りで, 集合間の辺は存在しない.
各グラフで $a$ を含む成分は一意なので, $T$ ごとの積の総和は $f(S)$ に等しい. $T=S$ の寄与は $g(S)f(\varnothing)=g(S)$ である.

</details>

グラフ以外でも, $f(S)$ が集合分割ごとの成分の重みの積を合計した値なら同じ式が使える.
真部分集合 $T$ は整数として $S$ より小さいので, $S$ の昇順に計算できる. 時間計算量は $O(3^N)$, 空間計算量は $O(2^N)$.

## 5. 参考資料

- [ABC213 G 公式解説](https://atcoder.jp/contests/abc213/editorial/2392)（部分集合の列挙と連結グラフの数え上げ）

## 6. コード

### 6.1. 部分集合の部分集合の列挙（3 章）

- `enumerate(n, visit)` は空集合も含めて各組に対し `visit(s, t)` を 1 回呼ぶ.

```cpp title="enumerate.cpp"
template<class F>
void enumerate(int n, F visit) {
    for (int s = 0; s < (1 << n); ++s) {
        for (int t = s; ; t = (t - 1) & s) {
            visit(s, t);
            if (t == 0) break;
        }
    }
}
```

### 6.2. 連結成分を分解する DP（4 章）

- `connected(f)` は長さ $2^N$ の配列 $f$ から $g$ を返す. $g(\varnothing)=0$ とする.

代表元を最下位ビットにする場合は `t & (s & -s)` で所属を判定できる.
最上位ビットを選ぶと, $T$ と $S\setminus T$ のうち整数値が大きい集合が代表元を含む.
降順の列挙では `t > s - t` が成り立つ間だけ調べればよい.

```cpp title="connected.cpp"
template<class T>
vector<T> connected(const vector<T>& f) {
    vector<T> g(f.size());
    for (int s = 1; s < ssize(f); ++s) {
        g[s] = f[s];
        for (int t = (s - 1) & s; t > s - t; t = (t - 1) & s)
            g[s] -= g[t] * f[s - t];
    }
    return g;
}
```
