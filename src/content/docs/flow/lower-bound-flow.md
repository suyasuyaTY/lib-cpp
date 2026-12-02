---
title: "最小流量制限付き最大流"
sidebar:
  order: 2
---
## 1. 概要

各辺 $e = (u, v)$ に流量の下限 $a_e$ と上限 $b_e$（$0 \le a_e \le b_e$）があるグラフで、次の 2 つを求める.

- 下限と上限を守って $s$ から $t$ へ流せるか（実行可能性の判定）
- 流せるとき、$s$ から $t$ への流量の最大値

超頂点 $S, T$ を追加して、下限のない普通の最大流に帰着する. 最大流を 2 回（判定だけなら 1 回）求めればよい.

## 2. 前提知識

- [最大流](../../flow/max-flow/): フローの定義、AC Library の `mf_graph`（`change_edge` を使う）.

## 3. 下限制約の除去

辺 $e$ の流量を $f(e) = a_e + g(e)$ と書くと、上下限の条件は $0 \le g(e) \le b_e - a_e$ になる.
$g$ を普通のフローとして扱うために、新しい頂点 $S, T$ を追加して辺を張り直したグラフ $H$ を作る. 元のグラフの辺 $e = (u, v)$ ごとに次の 3 本を張る.

| 辺 | 容量 |
| --- | --- |
| $u \to v$ | $b_e - a_e$ |
| $S \to v$ | $a_e$ |
| $u \to T$ | $a_e$ |

$S \to v$ と $u \to T$ は $v$ に入る下限の分 $a_e$ を $S$ から補い、$u$ から出る下限の分 $a_e$ を $T$ へ捨てることを表す.
同じ頂点への $S \to v$ や $u \to T$ はまとめて 1 本にしてよい.

$A = \sum_e a_e$ とする. $S$ から出る辺と $T$ に入る辺がすべて飽和している（流量が $A$ になる）とき、$H$ のフロー $g$ から $f(e) = a_e + g(e)$ で元のグラフのフローが得られる.

<details><summary>証明</summary>

$s, t, S, T$ 以外の頂点 $v$ を考える. $v$ に入る下限の和を $A_{\mathrm{in}}(v)$、$v$ から出る下限の和を $A_{\mathrm{out}}(v)$ とする.
$S \to v$ の流量は $A_{\mathrm{in}}(v)$、$v \to T$ の流量は $A_{\mathrm{out}}(v)$ なので、$H$ での $v$ の流量保存は

$$
\sum_{e \text{ が } v \text{ に入る}} g(e) + A_{\mathrm{in}}(v) = \sum_{e \text{ が } v \text{ から出る}} g(e) + A_{\mathrm{out}}(v)
$$

となる. 左辺は $v$ に入る $f$ の和、右辺は $v$ から出る $f$ の和なので、$f$ は $v$ で流量保存を満たす.
上下限 $a_e \le f(e) \le b_e$ は $0 \le g(e) \le b_e - a_e$ から従う.

</details>

## 4. 実行可能性の判定

元のグラフでは $s$ と $t$ で流量保存が成り立たなくてよい. $H$ に $t \to s$ の容量 $\infty$ の辺を追加すると、$t$ に流れ着いた分を $s$ へ戻せるので、$s, t$ も含めて流量保存を課した問題になる.

:::note[判定方法]
$H$ に $t \to s$（容量 $\infty$）を追加したグラフで $S$ から $T$ への最大流を求める. 最大流が $A$ に等しいとき、またそのときに限り、下限と上限を守るフローが存在する.
:::

<details><summary>証明</summary>

最大流が $A$ に等しければ、$S$ から出る辺と $T$ に入る辺はすべて飽和している. 3 章から元のグラフのフローが得られ、$t \to s$ の流量がその流量になる.

逆に、元のグラフに下限と上限を守るフロー $f$ があり、$f$ の流量を $F$ とする. $g(e) = f(e) - a_e$、$t \to s$ の流量を $F$、$S$ から出る辺と $T$ に入る辺を飽和させると、3 章の証明の式を逆にたどって $H$ のすべての頂点で流量保存が成り立つ. 得られた $H$ の $S$-$T$ フローの流量は $A$ で、$S$ から出る辺の容量の和も $A$ なので、最大流は $A$ である.

</details>

## 5. 最大流を求める

4 章の判定で最大流が $A$ になったとき、$t \to s$ の辺の流量 $F_0$ が実行可能なフローの $s$-$t$ 流量である.
$F_0$ から $s$-$t$ 流量を増やす.

1. $t \to s$ の辺を容量 $0$、流量 $0$ に変更する（`change_edge`）. 辺を残したままだと、逆辺 $s \to t$ を通る道で $F_0$ を打ち消すだけの増加道が見つかってしまう.
2. $s$ から $t$ への最大流 $F_1$ を求める.
3. 答えは $F_0 + F_1$.

$S$ から出る辺は飽和していて、$S$ に入る残余辺から $S$ を通り抜ける道はない. $T$ に入る辺も飽和しているので、$T$ を通り抜ける道もない. よって手順 2 は下限を守ったまま $s$-$t$ 流量だけを増やす.

:::note[$t \to s$ の辺を使わない手順]
$t \to s$ の辺を張らずに、次の順で最大流を流す方法もある.

1. $S \to T$: 下限制約どうしで帳尻を合わせる
2. $S \to t$: 終点 $t$ に吸収させられる下限制約を処理する
3. $s \to T$: 始点 $s$ から供給できる下限制約を処理する
4. $S$ から出る辺と $T$ に入る辺がすべて飽和しているか確認する
5. $s \to t$: 残余グラフで最大流を求める

手順 4 で飽和していれば、手順 1〜3 のフローは 3 章の対応で下限と上限を守るフローになる. 手順 1〜3 のフローの $s$-$t$ 流量は手順 2 の流量 $F_2$（手順 3 の流量と等しい）である. 手順 5 の流量を $F_5$ とすると、答えは $F_2 + F_5$ になる.
:::

## 6. 参考資料

- [AC Library ドキュメント: MaxFlow](https://atcoder.github.io/ac-library/production/document_ja/maxflow.html)（`mf_graph` と `change_edge`）

## 7. コード

```cpp title="lower_bound_flow.cpp"
template <class Cap>
struct LowerBoundFlow {
  int n;
  mf_graph<Cap> g;
  vector<Cap> demand;  // demand[v] = (v に入る下限の和) - (v から出る下限の和)

  explicit LowerBoundFlow(int n) : n(n), g(n + 2), demand(n) {}

  // 下限 lo, 上限 hi の辺 from -> to を追加する
  void add_edge(int from, int to, Cap lo, Cap hi) {
    assert(0 <= lo && lo <= hi);
    g.add_edge(from, to, hi - lo);
    demand[to] += lo;
    demand[from] -= lo;
  }

  // 実行可能でなければ nullopt, 実行可能なら s-t 流量の最大値を返す
  optional<Cap> max_flow(int s, int t) {
    int S = n, T = n + 1;
    Cap need = 0;
    for (int v = 0; v < n; v++) {
      if (demand[v] > 0) g.add_edge(S, v, demand[v]), need += demand[v];
      if (demand[v] < 0) g.add_edge(v, T, -demand[v]);
    }
    Cap inf = numeric_limits<Cap>::max() / 2;
    int ts = g.add_edge(t, s, inf);
    if (g.flow(S, T) != need) return nullopt;
    Cap f0 = g.get_edge(ts).flow;
    g.change_edge(ts, 0, 0);
    return f0 + g.flow(s, t);
  }
};
```

- `LowerBoundFlow<Cap> lf(n)`: 頂点数 $n$ のグラフを作る.
- `lf.add_edge(from, to, lo, hi)`: 下限 `lo`、上限 `hi` の辺を追加する.
- `lf.max_flow(s, t)`: 4 章の判定を行い、実行可能なら 5 章の方法で求めた $s$-$t$ 流量の最大値を返す. 1 回だけ呼べる.
