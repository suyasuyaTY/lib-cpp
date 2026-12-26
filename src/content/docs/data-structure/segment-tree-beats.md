---
title: "Segment Tree Beats"
description: "最大値と第 2 最大値を使って区間 chmin・区間和を処理し、値の種類数から償却計算量を示す."
status: unverified
category: segment-tree
tags: [区間更新]
sidebar:
  order: 7
---
## 1. 概要

:::note[問題]
長さ $N$ の整数列 $A$ が与えられる. 次の $Q$ 個のクエリをオンラインで処理せよ.

- 区間 $[l,r)$ と整数 $x$ が与えられる. $l \le i < r$ を満たす各 $i$ について $A_i \gets \min(A_i,x)$ とせよ（区間 `chmin`）.
- 区間 $[l,r)$ が与えられる. $\sum_{i=l}^{r-1} A_i$ を求めよ.
:::

Segment Tree Beats は、**ノードに持つ情報だけで更新できるかを判定し、更新できないときだけ子に降りる**遅延セグメント木の手法である.

区間 `chmin`・区間和は、構築と全クエリを合わせて $O((N+Q)\log N)$ 時間、$O(N)$ 空間で処理できる.

## 2. 前提知識

- [セグメント木](../../data-structure/segment-tree/)（遅延評価と作用の設計）

## 3. 最大値だけが変わる場合を見つける

区間和と最大値を持つだけでは、区間全体に対する `chmin` でも更新後の和が決まらない.

| 列 | 和 | 最大値 | `chmin(5)` 後の列 | 更新後の和 |
| --- | --- | --- | --- | --- |
| $(8,6,2)$ | $16$ | $8$ | $(5,5,2)$ | $12$ |
| $(8,4,4)$ | $16$ | $8$ | $(5,4,4)$ | $13$ |

列 $(8,4,4)$ では最大値 $8$ だけが変わる. 最大値以外の要素がすべて $5$ 未満だと分かれば、最大値の個数から和の減少量を計算できる.

### 3.1. ノードに持つ情報

| 記号 | コード | 意味 |
| --- | --- | --- |
| $S$ | `sum` | 区間和 |
| $M$ | `mx` | 最大値 |
| $B$ | `second` | $M$ 未満の値の最大値（存在しなければ $-\infty$） |
| $C$ | `cnt` | $M$ に等しい要素の個数 |

例えば $(8,4,8,2)$ では $(S,M,B,C)=(22,8,4,2)$ となる. 最大値 $8$ が複数回現れても第 2 最大値 $B$ は $4$ である.

### 3.2. 区間全体への更新

| 条件 | 処理 |
| --- | --- |
| $M \le x$ | 変更なし |
| $B < x < M$ | $S \gets S-(M-x)C$, $M \gets x$ |
| $x \le B$ | 子に降りて更新し、親を再計算する |

$B < x < M$ なら、更新前に最大値だった $C$ 個の要素だけが更新後も最大値を取る. $B,C$ は変わらない.

:::caution
$x=B$ でも和は計算できるが、最大値の個数と第 2 最大値が変わる. 例えば $(8,4,8,2)$ に `chmin(4)` を適用すると $(4,4,4,2)$ となり、$C$ は $2$ から $3$ に、$B$ は $4$ から $2$ に変わる. 一括更新の条件は **$B < x$** とする.
:::

更新区間と一部だけ重なるノードでは、$M \le x$ なら処理を打ち切り、$M > x$ なら子に降りる.

### 3.3. 子への伝播と親の再計算

親の最大値 $M$ を子の値の上限として使う. 子に降りる直前に、最大値が $M$ を超える子にだけ `chmin(M)` を適用する. 専用の遅延タグは不要である.

:::note[主張]
子の最大値が親の最大値 $M$ を超えているなら、子の第 2 最大値は $M$ 未満である.
:::

<details><summary>証明</summary>

親を子から再計算した直後の親の最大値と第 2 最大値を $M_0,B_0$ とする. 子に伝播せず親を一括更新する間、親の第 2 最大値は $B_0$ のままであり、$B_0 < M \le M_0$ が保たれる.

子の要素で $M$ を超え得る値は $M_0$ だけである. $M_0$ を含む子の第 2 最大値は $B_0$ 以下なので、$M$ 未満である.

</details>

したがって伝播は $O(1)$ 時間で済む. 区間和を求めるときも、子に降りる前に伝播する.

親の和は左右の子の和を足す. 最大値については左右の子を $L,R$ として場合分けする.

- $M_L=M_R$ なら $M=M_L$, $C=C_L+C_R$, $B=\max(B_L,B_R)$.
- $M_L>M_R$ なら $M=M_L$, $C=C_L$, $B=\max(B_L,M_R)$.
- $M_L<M_R$ なら $L,R$ を入れ替えて考える.

## 4. 償却計算量

:::note[主張]
区間 `chmin` と区間和の合計 $Q$ 回の処理にかかる時間は $O((N+Q)\log N)$ である.
:::

<details><summary>証明</summary>

ノード $v$ の区間に含まれる値の種類数を $d_v$ とし、$\Phi=\sum_v d_v$ とおく. 種類数は遅延評価の状態によらず、更新をすべて反映した列で数える. 各深さで区間長の総和は $N$ 以下なので、初期値は $\Phi=O(N\log N)$ である.

区間 `chmin` が各ノードの種類数に与える影響を考える.

- 更新区間と交わらないなら $d_v$ は変わらない.
- 一部だけ重なるなら、新たに現れる値は $x$ だけなので $d_v$ の増加は高々 $1$. 各深さで更新区間の境界をまたぐノードは高々 $2$ 個である.
- 完全に含まれるなら、同じ値は同じ値に写るので $d_v$ は増えない. 特に $x \le B$ で子に降りるとき、異なる値 $M,B$ がともに $x$ に写るので $d_v$ は少なくとも $1$ 減る.

$\Phi$ は非負で、全更新による増加量の合計は $O(Q\log N)$ 以下である. よって完全に含まれるノードから子に降りる回数は合計 $O((N+Q)\log N)$ である.

一部だけ重なるノードから子に降りる回数は区間和も含めて合計 $O(Q\log N)$ である. 子に降りるたびに再帰呼び出しが $2$ 回発生し、各呼び出しの再帰以外の処理は $O(1)$ 時間なので主張を得る.

</details>

例えば全要素が相異なる列に、全要素より小さい $x$ で列全体に `chmin(x)` を行うと、すべての葉を訪れる. 1 回の更新には最悪 $O(N)$ 時間かかる.

区間 `chmax` は大小を反転して扱える. 区間加算も組み合わせる場合は、更新区間の境界をまたぐノードで多数の値が新たに現れ得るため、種類数による上の評価は使えない.

## 5. 参考資料

- [USACO Guide – Segment Tree Beats](https://usaco.guide/adv/segtree-beats)（区間 `chmin` の処理と種類数による償却解析）

## 6. コード

- `SegmentTreeBeats(a)` は空でない列 `a` から $O(N)$ 時間で構築する.
- `range_chmin(l, r, x)` は $[l,r)$ の各要素を $x$ 以下に切り詰める.
- `range_sum(l, r)` は $[l,r)$ の和を $O(\log N)$ 時間で返す.

添字は $0$ 始まりとする. 初期値と更新の上限は $-\mathrm{LINF}$ より大きく、和や差、積などの中間結果も `ll` に収まるとする.

```cpp title="segment-tree-beats.cpp"
struct SegmentTreeBeats {
private:
    struct Node {
        ll sum, mx, second;
        int cnt;
    };
    int n;
    vector<Node> t;

    void pull(int k) {
        auto a = t[2*k], b = t[2*k+1];
        if (a.mx < b.mx) swap(a, b);
        if (a.mx == b.mx) {
            t[k] = {a.sum + b.sum, a.mx, max(a.second, b.second), a.cnt + b.cnt};
        } else {
            t[k] = {a.sum + b.sum, a.mx, max(a.second, b.mx), a.cnt};
        }
    }

    void build(int k, int l, int r, const vector<ll>& a) {
        if (r - l == 1) {
            t[k] = {a[l], a[l], -LINF, 1};
            return;
        }
        int m = midpoint(l, r);
        build(2*k, l, m, a);
        build(2*k+1, m, r, a);
        pull(k);
    }

    void apply(int k, ll x) {
        auto& v = t[k];
        if (v.mx <= x) return;
        assert(v.second < x);
        v.sum -= (v.mx - x) * v.cnt;
        v.mx = x;
    }

    void push(int k) {
        apply(2*k, t[k].mx);
        apply(2*k+1, t[k].mx);
    }

    void update(int k, int l, int r, int ql, int qr, ll x) {
        if (r <= ql || qr <= l || t[k].mx <= x) return;
        if (ql <= l && r <= qr && t[k].second < x) {
            apply(k, x);
            return;
        }
        push(k);
        int m = midpoint(l, r);
        update(2*k, l, m, ql, qr, x);
        update(2*k+1, m, r, ql, qr, x);
        pull(k);
    }

    ll query(int k, int l, int r, int ql, int qr) {
        if (r <= ql || qr <= l) return 0;
        if (ql <= l && r <= qr) return t[k].sum;
        push(k);
        int m = midpoint(l, r);
        return query(2*k, l, m, ql, qr) + query(2*k+1, m, r, ql, qr);
    }

public:
    explicit SegmentTreeBeats(const vector<ll>& a) : n(a.size()), t(4*n) {
        build(1, 0, n, a);
    }

    void range_chmin(int l, int r, ll x) {
        update(1, 0, n, l, r, x);
    }

    ll range_sum(int l, int r) {
        return query(1, 0, n, l, r);
    }
};
```
