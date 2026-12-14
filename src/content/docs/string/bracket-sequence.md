---
title: 括弧列
description: 累積和による正しい括弧列の判定、区間の結合、開き括弧の重みを最大化する貪欲法
status: unverified
sidebar:
  order: 8
---

## 1. 概要

:::note[問題]
`(` と `)` からなる長さ $N$ の文字列 $S$ が与えられる. $S$ が正しい括弧列か判定せよ.
:::

開き括弧を読むたびに対応待ちの括弧が $1$ 個増え、閉じ括弧を読むたびに $1$ 個減る. 対応待ちの個数を累積和で表すと、部分文字列の判定や重み付きの構築にも使える.

## 2. 前提知識

- 累積和
- [セグメント木](../../data-structure/segment-tree/)（4 章）
- 優先度付きキュー（5 章）

## 3. 正しい括弧列と累積和

:::note[問題]
長さ $N$ の括弧列 $S$ が与えられる. 各閉じ括弧を直前の未対応の開き括弧と組にして、全ての文字を過不足なく組にできるか判定せよ.
:::

先頭 $i$ 文字の開き括弧の個数を $x_i$、閉じ括弧の個数を $y_i$ とし、高さを $H_i=x_i-y_i$ と定める. $H_0=0$ から始めて `(` で $1$ を足し、`)` で $1$ を引く.

:::note[性質]
$S$ が正しい括弧列である必要十分条件は、$\min_{0\le i\le N}H_i\ge 0$ かつ $H_N=0$ である.
:::

<details><summary>証明</summary>

初めて $H_i<0$ になった時点で、$i$ 文字目の閉じ括弧には対応相手がいない. 全ての高さが非負なら、全ての閉じ括弧に相手があり、読み終えた時点で未対応の開き括弧が $H_N$ 個ある. 従って $H_N=0$ のときに限り全ての文字が組になる.

</details>

例えば `())(` の高さは $0,1,0,-1,0$ となる. 最後の高さは $0$ でも、$3$ 文字目で閉じ括弧が先行する.

### 3.1. カタラン数との対応

:::note[問題]
非負整数 $n$ が与えられる. 長さ $2n$ の正しい括弧列の個数を求めよ.
:::

原点から出発し、`(` を読むたびに右へ、`)` を読むたびに上へ $1$ マス進む. 先頭 $i$ 文字を読んだ時点の座標は $(x_i,y_i)$ なので、正しい括弧列の条件を格子経路の条件に読み替えられる.

| 括弧列の条件 | 格子経路の条件 |
| --- | --- |
| 全ての $i$ で $H_i\ge 0$ | 常に $y_i\le x_i$ を満たし、対角線を上に越えない |
| $H_{2n}=0$ | 右と上に $n$ 歩ずつ進み、$(n,n)$ に着く |

逆に、経路の右移動を `(`、上移動を `)` に置き換えると、正しい括弧列が一意に復元できる. 従って長さ $2n$ の正しい括弧列の個数は [カタラン数](../../math/catalan-number/) $C_n$ に等しい.

$$
C_n=\frac{1}{n+1}\binom{2n}{n}.
$$

初めて対角線に戻る一歩は、最初の `(` に対応する `)` を読む操作にあたる. 例えば `(())()` では $4$ 文字目で初めて対角線に戻り、最初の括弧の内側と、対応する閉じ括弧の後に、それぞれ正しい括弧列 `()` が現れる.

## 4. 区間の判定

:::note[問題]
長さ $N$ の静的な括弧列 $S$ が与えられる. オンラインで区間 $[l,r)$ が与えられるたびに、部分文字列 $S[l,r)$ が正しい括弧列か判定せよ. 添字は $0$ 始まりとする.
:::

区間の開始時の高さを $0$ とみなすので、区間内の高さは $H_i-H_l$ である. 判定条件は

$$
\min_{l\le i\le r}H_i=H_l,\qquad H_r=H_l
$$

となる. 静的なら累積和の区間最小値を取得できればよい.

文字の変更にも対応するために、文字列 $T$ の空の接頭辞を含む高さの最小値 $m_T$ と、最後の高さ $d_T$ を組にしてセグメント木に載せる. 文字列 $A,B$ を連結すると、$B$ を読むときの開始位置の高さが $d_A$ になるので、

$$
(m_{AB},d_{AB})=(\min(m_A,d_A+m_B),d_A+d_B).
$$

空列は $(0,0)$、`(` は $(0,1)$、`)` は $(-1,-1)$ に対応する. 空の接頭辞の高さが $0$ なので、正しい括弧列の組は必ず $(0,0)$ になる. 構築は $O(N)$、判定と一点更新は各 $O(\log N)$ である.

## 5. 開き括弧の重みを最大化する構築

:::note[問題]
長さ $2N$ の整数列 $A$ が与えられる. 長さ $2N$ の正しい括弧列のうち、開き括弧の位置の重みの総和が最大になる列と最大値を求めよ.
:::

位置を $1$ 始まりで数える. 先頭 $i$ 文字の高さは $2x_i-i$ なので、$x_i\ge\lceil i/2\rceil$ が必要である. $i=2k-1$ と $i=2k$ で必要な個数は同じ $k$ 個である. 従って開き括弧をちょうど $N$ 個選び、各 $k$ について **位置 $2k-1$ までに少なくとも $k$ 個** 選べばよい.

$k=1,\ldots,N$ の順に、位置 $2k-1$ 以下の未選択の候補から重みが最大の位置を選ぶ. 最初の候補は位置 $1$ のみで、以後は位置 $2k-2,2k-1$ を追加する. 選んだ順序と文字列上の順序は一致しなくてよい.

<details><summary>証明</summary>

$k-1$ 回目までの選択を全て含む最適解を考える. $k$ 回目に選ぶ位置 $p$ が最適解に含まれていれば変更は不要である.

含まれていなければ、最適解は位置 $2k-1$ 以下に未選択の開き括弧 $q$ を少なくとも $1$ 個持つ. $q$ を $p$ に交換する. $j<k$ の条件は確定済みの選択だけで満たされ、$j\ge k$ では $p,q$ がともに位置 $2j-1$ 以下なので個数は変わらない. $A_p\ge A_q$ より交換後も最適である.

従って帰納的に $N$ 回の選択を全て含む最適解が存在する.

</details>

優先度付きキューを使うと、各位置を高々 $1$ 回ずつ追加・削除するので時間 $O(N\log N)$、空間 $O(N)$ である.

## 6. 参考資料

- [cp-algorithms — Balanced bracket sequences](https://cp-algorithms.com/combinatorics/bracket_sequences.html)（判定と数え上げ）
- [AtCoder Library — Segtree](https://atcoder.github.io/ac-library/production/document_ja/segtree.html)（区間積）

## 7. コード

### 7.1. 全体の判定（3 章）

- `balanced(s)` は時間 $O(N)$、追加空間 $O(1)$ で正しい括弧列か判定する.

```cpp title="balanced.cpp"
bool balanced(string_view s) {
    int h = 0;
    for (char c : s) {
        h += c == '(' ? 1 : -1;
        if (h < 0) return false;
    }
    return h == 0;
}
```

### 7.2. 区間の判定（4 章）

- `BracketTree seg(s)` で構築する. 添字は $0$ 始まりとする.
- `seg.valid(l, r)` で半開区間 $[l,r)$ を判定する.
- `seg.set(i, c)` で位置 $i$ の文字を変更する.

```cpp title="bracket-tree.cpp"
struct BracketTree {
    using S = pair<int, int>;
    static S op(S a, S b) {
        return {min(a.first, a.second + b.first), a.second + b.second};
    }
    static S e() { return {0, 0}; }
    static S leaf(char c) {
        return c == '(' ? S{0, 1} : S{-1, -1};
    }
    static vector<S> leaves(string_view s) {
        vector<S> v;
        for (char c : s) v.push_back(leaf(c));
        return v;
    }

    segtree<S, op, e> seg;
    explicit BracketTree(string_view s) : seg(leaves(s)) {}
    bool valid(int l, int r) { return seg.prod(l, r) == e(); }
    void set(int i, char c) { seg.set(i, leaf(c)); }
};
```

### 7.3. 重み付きの構築（5 章）

- `best_brackets(a)` は偶数長の重み列を受け取り、最大値と括弧列の組を返す. コードでは位置と選択回数を $0$ 始まりにする.

```cpp title="best-brackets.cpp"
pair<ll, string> best_brackets(const vector<ll>& a) {
    int n = a.size() / 2;
    string s(2 * n, ')');
    priority_queue<pair<ll, int>> candidates;
    ll score = 0;
    for (int k = 0; k < n; ++k) {
        if (k > 0) candidates.emplace(a[2 * k - 1], 2 * k - 1);
        candidates.emplace(a[2 * k], 2 * k);
        auto [w, i] = candidates.top();
        candidates.pop();
        s[i] = '(';
        score += w;
    }
    return {score, s};
}
```
