---
title: "最小費用流"
status: verified
category: network
tags: [最短路]
sidebar:
  order: 2
---
## 1. 概要

:::note[問題]
各辺に容量とコスト（1 単位流すごとにかかる費用）がある有向グラフ、始点 $s$、終点 $t$、流量 $F$ が与えられる. コストはすべて非負である. $s$ から $t$ へ $F$ だけ流すときのコストの最小値を求めよ.
:::

例えば次のような問題である.

> 水道管に見立てた有向グラフがある.
> 各辺には「頂点 $u$ から頂点 $v$ まで水を上限 $cap$ リットルまで流せる. 1 リットル流したときに $cost$ 円かかる」という情報がある.
> $s$ から $t$ まで $F$ リットル流したいとき、最小コストはいくらか？

図 1 では $F=3$ とし、各辺に「流量/容量, 単価」を書いた. 単価は辺に $1$ 流すごとにかかるコストである.

<svg viewBox="0 0 360 204" role="img" aria-label="流量 3 の最小費用流. s→a→t に 2、s→b→t に 1 流す. 各経路の単価は 3 と 5." class="geo-figure" style="width:100%;max-width:360px">
  <defs>
    <marker id="mcf-1-0" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker>
    <marker id="mcf-1-1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--sl-color-accent)" /></marker>
  </defs>
  <path d="M46.1,94.0 L162.1,36.8" stroke="var(--sl-color-accent)" stroke-width="2" marker-end="url(#mcf-1-1)" />
  <path d="M196.1,36.0 L312.1,93.2" stroke="var(--sl-color-accent)" stroke-width="2" marker-end="url(#mcf-1-1)" />
  <path d="M46.1,110.0 L162.1,167.2" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-1-0)" />
  <path d="M196.1,168.0 L312.1,110.8" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-1-0)" />
  <circle cx="30" cy="102" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="180" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="180" cy="176" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="330" cy="102" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <g text-anchor="middle" fill="currentColor" font-size="14">
    <text x="30" y="107" font-style="italic">s</text>
    <text x="180" y="33" font-style="italic">a</text>
    <text x="180" y="181" font-style="italic">b</text>
    <text x="330" y="107" font-style="italic">t</text>
    <text x="86" y="52">2/2, 1</text>
    <text x="274" y="52">2/2, 2</text>
    <text x="86" y="162">1/3, 4</text>
    <text x="274" y="162">1/3, 1</text>
  </g>
</svg>

強調した道 $s\to a\to t$ は $1$ 流すごとに $1+2=3$ 円、道 $s\to b\to t$ は $4+1=5$ 円かかる.
安い道 $s\to a\to t$ には最大 $2$ しか流せないので、$s\to b\to t$ に少なくとも $1$ 流す必要がある.
図 1 のように流量を $2$ と $1$ に分けると、最小費用は $2\times 3+1\times 5=11$ 円になる.

実装は AC Library の `mcf_graph` を使う. コストはすべて非負である必要がある.

| 関数 | 操作 |
| --- | --- |
| `mcf_graph<Cap, Cost> g(n)` | 頂点数 $n$、辺のないグラフを作る |
| `g.add_edge(from, to, cap, cost)` | 容量 `cap`、コスト `cost` の辺を追加し、辺の番号を返す |
| `g.flow(s, t, limit)` | $s$ から $t$ へ `limit` まで流し、（流量, コスト）を返す |
| `g.slope(s, t, limit)` | 流量とコストの関係を表す折れ線の頂点を返す |
| `g.get_edge(i)` / `g.edges()` | 辺の現在の流量を取得する |

## 2. 前提知識

- [最大流](../../flow/max-flow/): フローと残余グラフ.

## 3. 最大費用流

:::note[問題]
1 章の問題と同じ入力が与えられる. $s$ から $t$ へ $F$ だけ流すときのコストの最大値を求めよ.
:::

コストの符号を反転した最小費用流を解けばよい. ただし `mcf_graph` は負のコストを扱えない.

:::caution[変形前に道の辺数を確認する]
ここでは、**有向閉路がなく、$s$ から $t$ へのすべての道の辺数が同じ値 $L$ である**ことを仮定する.

例えば $2$ 辺の道と $3$ 辺の道があると、$1$ 流すごとに加わる定数は $2\mathrm{INF}$ と $3\mathrm{INF}$ で異なる. 変形後の費用を最小化すると、元の費用が小さくても辺数の少ない道が選ばれる場合がある.
:::

例えば二部マッチングのネットワークでは、どの道も $s\to u\to v\to t$ の $3$ 辺からなる.

各辺のコストの最大値以上の定数 $\mathrm{INF}$ を選び、各辺のコストを $\mathrm{INF} - cost$ にする.
流量 $F$ のフローは道 $F$ 本に分解でき、各道の辺数は $L$ なので、変形後のコストは

$$
F \cdot L \cdot \mathrm{INF} - (\text{元のコスト})
$$

となる. 変形後のコストを最小にするフローは元のコストを最大にするので、元のコストの最大値は $F \cdot L \cdot \mathrm{INF}$ から最小費用を引いた値である.

図 2 は図 1 の各辺の単価 $w$ を $4-w$ に変えたグラフである. 辺の表示は「流量/容量, 変形後の単価」である.

<svg viewBox="0 0 360 204" role="img" aria-label="単価を 4 から引くと s→a→t の単価は 5、s→b→t の単価は 3 になる. b を通る道に 3 流す." class="geo-figure" style="width:100%;max-width:360px">
  <defs>
    <marker id="mcf-2-0" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker>
    <marker id="mcf-2-1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--sl-color-accent)" /></marker>
  </defs>
  <path d="M46.1,94.0 L162.1,36.8" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-2-0)" />
  <path d="M196.1,36.0 L312.1,93.2" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-2-0)" />
  <path d="M46.1,110.0 L162.1,167.2" stroke="var(--sl-color-accent)" stroke-width="2" marker-end="url(#mcf-2-1)" />
  <path d="M196.1,168.0 L312.1,110.8" stroke="var(--sl-color-accent)" stroke-width="2" marker-end="url(#mcf-2-1)" />
  <circle cx="30" cy="102" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="180" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="180" cy="176" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="330" cy="102" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <g text-anchor="middle" fill="currentColor" font-size="14">
    <text x="30" y="107" font-style="italic">s</text>
    <text x="180" y="33" font-style="italic">a</text>
    <text x="180" y="181" font-style="italic">b</text>
    <text x="330" y="107" font-style="italic">t</text>
    <text x="86" y="52">0/2, 3</text>
    <text x="274" y="52">0/2, 2</text>
    <text x="86" y="162">3/3, 0</text>
    <text x="274" y="162">3/3, 3</text>
  </g>
</svg>

道 $s\to b\to t$ の単価は $5$ 円から $3$ 円に、道 $s\to a\to t$ の単価は $3$ 円から $5$ 円に変わる.
変形後は $s\to b\to t$ に $3$ 流すと最小費用が $9$ 円になる. 元の最大費用は $3\times 2\times 4-9=15$ 円である.

道の辺数がそろっていないグラフでは、5 章の方法で負のコストの辺を扱う.

## 4. 頂点の容量とコスト

:::note[問題]
1 章の問題の入力に加えて、各頂点 $v$ を通る流量の上限（容量）と、$v$ を 1 単位通るごとにかかるコストが与えられる. $s$ から $t$ へ $F$ だけ流すときのコストの最小値を求めよ.
:::

頂点 $v$ の容量を $c$、コストを $w$ とする. $v$ を 2 頂点 $v_{\mathrm{in}}, v_{\mathrm{out}}$ に分ける.

- $v$ に入る辺はすべて $v_{\mathrm{in}}$ に入れる.
- $v$ から出る辺はすべて $v_{\mathrm{out}}$ から出す.
- $v_{\mathrm{in}} \to v_{\mathrm{out}}$ に容量 $c$、コスト $w$ の辺を張る.

$v$ を通る流量はすべて $v_{\mathrm{in}} \to v_{\mathrm{out}}$ を通るので、頂点の容量とコストが辺の容量とコストで表せる.

図 3 では $v$ に入る $2$ 本の辺で容量 $3$ を共有する. 分割後はどちらの辺から入っても強調した辺を通るので、合計で $3$ まで流せる. 例えば $2$ 流すと、頂点 $v$ でかかる費用は $2\times 5=10$ 円である.

<svg viewBox="0 0 360 258" role="img" aria-label="容量 3、単価 5 の頂点 v を分割し、入辺を v in、出辺を v out に集める." class="geo-figure" style="width:100%;max-width:360px">
  <defs>
    <marker id="mcf-3-0" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker>
    <marker id="mcf-3-1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--sl-color-accent)" /></marker>
  </defs>
  <path d="M52.5,32.2 L160.6,58.3" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-3-0)" />
  <path d="M52.5,93.8 L160.6,67.7" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-3-0)" />
  <path d="M198.0,63.0 L305.0,63.0" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-3-0)" />
  <path d="M51.5,167.1 L97.6,187.1" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-3-0)" />
  <path d="M51.5,222.9 L97.6,202.9" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-3-0)" />
  <path d="M134.0,195.0 L224.0,195.0" stroke="var(--sl-color-accent)" stroke-width="2" marker-end="url(#mcf-3-1)" />
  <path d="M262.0,195.0 L305.0,195.0" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-3-0)" />
  <circle cx="35" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="35" cy="98" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="180" cy="63" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="325" cy="63" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="35" cy="160" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="35" cy="230" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="116" cy="195" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="244" cy="195" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="325" cy="195" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <g text-anchor="middle" fill="currentColor" font-size="14">
    <text x="35" y="33" font-style="italic">a</text>
    <text x="35" y="103" font-style="italic">b</text>
    <text x="180" y="68" font-style="italic">v</text>
    <text x="325" y="68" font-style="italic">t</text>
    <text x="35" y="165" font-style="italic">a</text>
    <text x="35" y="235" font-style="italic">b</text>
    <text x="116" y="200" font-style="italic">v<tspan baseline-shift="sub" font-size="11">in</tspan></text>
    <text x="244" y="200" font-style="italic">v<tspan baseline-shift="sub" font-size="11">out</tspan></text>
    <text x="325" y="200" font-style="italic">t</text>
    <text x="180" y="28">容量 3, 単価 5</text>
    <text x="180" y="129">↓ 分割</text>
    <text x="180" y="181">容量 3, 単価 5</text>
  </g>
</svg>

## 5. 負のコストの辺

:::note[問題]
1 章の問題と同じ入力が与えられる. ただし、コストが負の辺があってもよい. $s$ から $t$ へ $F$ だけ流せるか判定し、流せるならコストの最小値を求めよ.
:::

### 5.1. 道ごとの加算額をそろえる

有向閉路がないグラフで、各辺の単価に定数を加えてすべての単価を非負にする.
**どの $s$-$t$ 道でも加算額の合計が同じ値 $K$ になる**ように定数を選べば、流量 $F$ のフローの費用は必ず $FK$ 増える.
したがって、変形後の最小費用から $FK$ を引けばよい.

例えば二部マッチングのグラフに直通辺 $s\to t$ を追加し、負の単価を持ちうる辺は $u\to v$ だけとする.
すべての辺に $C$ を加えると、道によって加算額が変わってしまう.

| 道 | 全辺に $C$ を加える | $u\to v$ と $s\to t$ だけに $C$ を加える |
| --- | --- | --- |
| $s\to u\to v\to t$ | $3C$ | $C$ |
| $s\to t$ | $C$ | $C$ |

すべてのマッチング候補の辺 $u\to v$ と直通辺 $s\to t$ にだけ $C$ を加えれば、どの道も加算対象の辺をちょうど $1$ 本通る.
全辺の単価が非負になるように $C$ を選び、変形後の最小費用から $FC$ を引けばよい.

### 5.2. 負のコストの辺を逆向きにする

道ごとの加算額をそろえるのが難しい場合は、負のコストの辺を個別に変形する. 辺を逆向きにする方法は、道の辺数によらず、有向閉路がある場合にも使える.

コスト $w < 0$、容量 $c$ の辺 $u \to v$ は先に $c$ だけ流しておいたことにして、正のコストの逆向きの辺に置き換える.

- 答えに $c \cdot w$ を加える.
- 辺 $u \to v$ の代わりに、容量 $c$、コスト $-w$ の辺 $v \to u$ を張る（流した分を戻すとコスト $w$ を取り消す）.
- 先に流した分で $v$ に $c$ だけ余り、$u$ で $c$ だけ足りなくなる. 新しい頂点 $S, T$ を追加して $S \to v$ と $u \to T$ に容量 $c$、コスト $0$ の辺を張る.
- 元の $s, t$ について $S \to s$ と $t \to T$ に容量 $F$、コスト $0$ の辺を張る.

$S$ から出る辺の容量の和を $D$ とし、$S$ から $T$ へ $D$ だけ流す. 流量が $D$ に届けば、$S$ から出る辺と $T$ に入る辺がすべて飽和し、各頂点の過不足が解消されている. $D$ 流したときの最小費用に、置き換えで加えた $c \cdot w$ の和を足したものが答えである.
流量が $D$ に届かなければ、$s$ から $t$ へ $F$ 流すことはできない.

図 4 では $s\to u\to v\to t$ に $F=2$ 流したい. 負のコストを持つ辺 $u\to v$ の容量は $3$、単価は $-4$ である. 各辺の表示は「流量/容量, 単価」である.

<svg viewBox="0 0 360 384" role="img" aria-label="変形前は s→u→v→t. 変形後は中央に s→u←v→t、上に S、下に T を配置し、v→u に 1 戻す." class="geo-figure" style="width:100%;max-width:360px">
  <defs>
    <marker id="mcf-4-0" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker>
    <marker id="mcf-4-1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--sl-color-accent)" /></marker>
  </defs>
  <path d="M44.0,42.0 L106.0,42.0" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-4-0)" />
  <path d="M144.0,42.0 L214.0,42.0" stroke="var(--sl-color-accent)" stroke-width="2" marker-end="url(#mcf-4-1)" />
  <path d="M252.0,42.0 L314.0,42.0" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-4-0)" />
  <path d="M165.4,150.5 L42.3,238.4" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-4-0)" />
  <path d="M187.9,156.2 L225.2,232.0" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-4-0)" />
  <path d="M44.0,250.0 L106.0,250.0" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-4-0)" />
  <path d="M216.0,250.0 L146.0,250.0" stroke="var(--sl-color-accent)" stroke-width="2" marker-end="url(#mcf-4-1)" />
  <path d="M252.0,250.0 L314.0,250.0" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-4-0)" />
  <path d="M133.9,266.2 L171.2,342.0" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-4-0)" />
  <path d="M319.4,260.5 L196.3,348.4" stroke="currentColor" stroke-width="1.4" marker-end="url(#mcf-4-0)" />
  <circle cx="26" cy="42" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="126" cy="42" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="234" cy="42" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="334" cy="42" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="26" cy="250" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="126" cy="250" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="234" cy="250" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="334" cy="250" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="180" cy="140" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <circle cx="180" cy="360" r="18" fill="none" stroke="currentColor" stroke-width="1.4" />
  <g text-anchor="middle" fill="currentColor" font-size="14">
    <text x="26" y="47" font-style="italic">s</text>
    <text x="126" y="47" font-style="italic">u</text>
    <text x="234" y="47" font-style="italic">v</text>
    <text x="334" y="47" font-style="italic">t</text>
    <text x="26" y="255" font-style="italic">s</text>
    <text x="126" y="255" font-style="italic">u</text>
    <text x="234" y="255" font-style="italic">v</text>
    <text x="334" y="255" font-style="italic">t</text>
    <text x="180" y="145" font-style="italic">S</text>
    <text x="180" y="365" font-style="italic">T</text>
    <text x="76" y="27">2/2, 0</text>
    <text x="180" y="27">2/3, −4</text>
    <text x="284" y="27">2/2, 0</text>
    <text x="180" y="94">↓ u → v に先に 3 流す</text>
    <text x="76" y="273">2/2, 0</text>
    <text x="180" y="235">1/3, 4</text>
    <text x="284" y="235">2/2, 0</text>
    <text x="76" y="184">2/2, 0</text>
    <text x="244" y="191">3/3, 0</text>
    <text x="116" y="315">3/3, 0</text>
    <text x="284" y="330">2/2, 0</text>
  </g>
</svg>

辺 $u\to v$ に先に $3$ 流した費用は $3\times(-4)=-12$ 円である.
変形後は $S$ から $T$ へ $D=2+3=5$ 流す.

- 頂点 $v$ には $S$ から $3$ 入る. 辺 $v\to t$ に $2$ 流し、差の $1$ を強調した逆向きの辺 $v\to u$ に流す.
- 頂点 $u$ には $s$ から $2$、$v$ から $1$ 入るので、辺 $u\to T$ に $3$ 流せる.

元の辺 $u\to v$ の流量は $3-1=2$、費用は $-12+1\times 4=-8$ 円になる.

#### コード

負のコストの辺を追加するたびに、先に流した費用を `base_cost` に、先に流した量を `need` に加える. `flow` で指定流量 $F$ を加えると、`need` は $S$ から $T$ へ流す量 $D$ に等しくなる.

```cpp title="negative_cost_flow.cpp"
template <class Cap, class Cost>
struct negative_cost_flow {
  int S, T;
  mcf_graph<Cap, Cost> g;
  Cap need = 0;
  Cost base_cost = 0;

  explicit negative_cost_flow(int n) : S(n), T(n + 1), g(n + 2) {}

  void add_edge(int from, int to, Cap cap, Cost cost) {
    if (cost >= 0) {
      g.add_edge(from, to, cap, cost);
      return;
    }
    // from -> to に cap 流し、逆向きの辺で流量を戻せるようにする
    base_cost += cap * cost;
    need += cap;
    g.add_edge(to, from, cap, -cost);
    g.add_edge(S, to, cap, 0);
    g.add_edge(from, T, cap, 0);
  }

  optional<Cost> flow(int s, int t, Cap f) {
    g.add_edge(S, s, f, 0);
    g.add_edge(t, T, f, 0);
    need += f;
    auto [sent, cost] = g.flow(S, T, need);
    if (sent != need) return nullopt;
    return base_cost + cost;
  }
};
```

- `negative_cost_flow<Cap, Cost> g(n)` は頂点数 $n$ のグラフを作る.
- `g.add_edge(from, to, cap, cost)` は容量 `cap`、単価 `cost` の有向辺を追加する. 単価は負でもよい.
- `g.flow(s, t, f)` は $s$ から $t$ へちょうど `f` 流すときの最小費用を返す. 流せなければ `nullopt` を返す. すべての辺を追加した後に $1$ 回だけ呼ぶ.

:::caution[型の選び方]
`Cap` には $F$ と負のコストの辺の容量の総和を足した値 $D$ が入る型を使う. `Cost` には先に流した費用と変形後の費用がそれぞれ収まる符号付き整数型を使う.
:::

## 6. 参考資料

- [AC Library ドキュメント: MinCostFlow](https://atcoder.github.io/ac-library/production/document_ja/mincostflow.html)（`mcf_graph` の API とコストの制約）
