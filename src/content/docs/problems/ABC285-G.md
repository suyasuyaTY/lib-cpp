---
problemCategory: bounded-flow
description: マスごとの制約を守って正方形とドミノで盤面を覆えるか判定する
title: ABC285 G - Tatami
problem: https://atcoder.jp/contests/abc285/tasks/abc285_g
submission: https://atcoder.jp/contests/abc285/submissions/81256306
uses: [flow/max-flow, flow/bipartite-matching]
---
[問題](https://atcoder.jp/contests/abc285/tasks/abc285_g) / [提出コード](https://atcoder.jp/contests/abc285/submissions/81256306)

## 問題

$H \times W$ のグリッドの各マスに `1`、`2`、`?` のいずれかが書かれている.
グリッドを $1 \times 1$ のタイルと $1 \times 2$ のタイル（回転してよい）で、重ならず隙間なく覆う.
`1` のマスは $1 \times 1$ のタイルで、`2` のマスは $1 \times 2$ のタイルで覆わなければならず、`?` のマスはどちらで覆ってもよい.
条件を満たす置き方があるか判定せよ.
制約は $1 \le H, W \le 300$.

## 1. 条件の言いかえ

$1 \times 2$ のタイルは、隣り合う 2 マスの組である. $1 \times 2$ のタイルで覆わなかったマスは $1 \times 1$ のタイルで覆えばよいので、条件は次のように言いかえられる.

> `1` 以外のマスを頂点とし、隣り合う 2 マスを辺で結んだグラフ $G$ で、`2` のマスをすべて端点に持つマッチングがあるか.

`?` のマスは、マッチングの端点になってもならなくてもよい.

## 2. 最小流量制限付きフローへの帰着

マス $(i, j)$ を $i + j$ の偶奇で黒と白に塗り分けると、隣り合う 2 マスは色が異なるので、$G$ は二部グラフである.
黒マスを $s$ 側、白マスを $t$ 側に置き、[二部マッチング](../../flow/bipartite-matching/)（3 章）と同じネットワークを作る. `2` のマスは必ずマッチングの端点にしたいので、`2` のマスに接する辺 $s \to v$ や $w \to t$ に下限 $1$ を付ける.

| 辺 | 下限 | 上限 |
| --- | --- | --- |
| $s \to v$（$v$ は `1` 以外の黒マス） | $v$ が `2` なら $1$、`?` なら $0$ | $1$ |
| $v \to w$（$v$ は黒マス、$w$ は $v$ に隣り合う白マス、どちらも `1` 以外） | $0$ | $1$ |
| $w \to t$（$w$ は `1` 以外の白マス） | $w$ が `2` なら $1$、`?` なら $0$ | $1$ |

図 1 は、左上と右下が `2`、右上と左下が `?` の $2 \times 2$ のグリッドから作るネットワークで、辺には $[\text{下限}, \text{上限}]$ を書いた.

<svg viewBox="0 0 590 250" role="img" aria-label="2 行 2 列のグリッド. (1,1) と (2,2) が 2, (1,2) と (2,1) が ?. 黒マス (1,1), (2,2) へ s から下限 1 上限 1 の辺, 黒マスから隣の白マスへ下限 0 上限 1 の辺, 白マス (1,2), (2,1) から t へ下限 0 上限 1 の辺を張ったネットワーク" class="geo-figure" style="max-width:590px">
  <defs>
    <marker id="abc285g-net-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker>
    <marker id="abc285g-net-arr-acc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--sl-color-accent)" /></marker>
  </defs>
  <path d="M214.0,125.4 L294.3,70.7" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#abc285g-net-arr)" />
  <text x="262.9" y="113.1" text-anchor="middle" font-size="12" fill="currentColor">[1, 1]</text>
  <path d="M214.0,144.6 L294.3,199.3" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#abc285g-net-arr)" />
  <text x="262.9" y="164.9" text-anchor="middle" font-size="12" fill="currentColor">[1, 1]</text>
  <path d="M327.0,60.0 L421.0,60.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#abc285g-net-arr)" />
  <text x="375.0" y="74.0" text-anchor="middle" font-size="12" fill="currentColor">[0, 1]</text>
  <path d="M321.1,72.8 L427.6,195.6" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#abc285g-net-arr)" />
  <text x="351.6" y="93.6" text-anchor="middle" font-size="12" fill="currentColor">[0, 1]</text>
  <path d="M321.1,197.2 L427.6,74.4" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#abc285g-net-arr)" />
  <text x="351.6" y="184.4" text-anchor="middle" font-size="12" fill="currentColor">[0, 1]</text>
  <path d="M327.0,210.0 L421.0,210.0" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#abc285g-net-arr)" />
  <text x="375.0" y="204.0" text-anchor="middle" font-size="12" fill="currentColor">[0, 1]</text>
  <path d="M454.0,69.6 L534.3,124.3" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#abc285g-net-arr)" />
  <text x="487.1" y="113.1" text-anchor="middle" font-size="12" fill="currentColor">[0, 1]</text>
  <path d="M454.0,200.4 L534.3,145.7" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#abc285g-net-arr)" />
  <text x="487.1" y="164.9" text-anchor="middle" font-size="12" fill="currentColor">[0, 1]</text>
  <circle cx="200" cy="135" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="200" y="140" text-anchor="middle" font-size="13" fill="currentColor">s</text>
  <circle cx="310" cy="60" r="17" class="geo-accent-fill" stroke="currentColor" stroke-width="1.4" />
  <text x="310" y="65" text-anchor="middle" font-size="13" fill="currentColor">(1,1)</text>
  <circle cx="310" cy="210" r="17" class="geo-accent-fill" stroke="currentColor" stroke-width="1.4" />
  <text x="310" y="215" text-anchor="middle" font-size="13" fill="currentColor">(2,2)</text>
  <circle cx="440" cy="60" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="440" y="65" text-anchor="middle" font-size="13" fill="currentColor">(1,2)</text>
  <circle cx="440" cy="210" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="440" y="215" text-anchor="middle" font-size="13" fill="currentColor">(2,1)</text>
  <circle cx="550" cy="135" r="17" fill="none" stroke="currentColor" stroke-width="1.4" />
  <text x="550" y="140" text-anchor="middle" font-size="13" fill="currentColor">t</text>
  <g font-size="18" text-anchor="middle" fill="currentColor">
    <rect x="30" y="90" width="44" height="44" class="geo-accent-fill" stroke="currentColor" stroke-width="1.2" />
    <text x="52" y="118">2</text>
    <rect x="74" y="90" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.2" />
    <text x="96" y="118">?</text>
    <rect x="30" y="134" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.2" />
    <text x="52" y="162">?</text>
    <rect x="74" y="134" width="44" height="44" class="geo-accent-fill" stroke="currentColor" stroke-width="1.2" />
    <text x="96" y="162">2</text>
  </g>
  <text x="74" y="210" text-anchor="middle" font-size="12" fill="currentColor">グリッド</text>
</svg>

<a id="claim-2-1"></a>

:::note[主張 2.1]
条件を満たすタイルの置き方があるとき、またそのときに限り、このネットワークに下限と上限を守る $s$-$t$ フロー（[最大流](../../flow/max-flow/) 4 章の実行可能なフロー）がある.
:::

<details>
<summary>証明</summary>

置き方があるとき、$1 \times 2$ のタイルで覆った黒マス $v$ と白マス $w$ の組ごとに $s \to v \to w \to t$ に $1$ 流す. 各マスは高々 1 枚のタイルに含まれるので上限を守り、`2` のマスはタイルに含まれるので下限を守る.

逆に、実行可能なフローがあるとき、[最大流](../../flow/max-flow/) 4.2 節の判定は整数容量の最大流で行うので、各辺の流量が $0$ か $1$ の実行可能なフローがある.
黒マス $v$ に入る辺は容量 $1$ の $s \to v$ だけなので、$v$ から出る辺 $v \to w$ のうち流量 $1$ のものは高々 1 本である. 白マス $w$ についても同様である. よって流量 $1$ の辺 $v \to w$ の集合はマッチングで、下限から `2` のマスはすべてマッチングの端点になる. マッチングの辺を $1 \times 2$ のタイル、残りのマスを $1 \times 1$ のタイルにすればよい.

</details>

判定は[最大流](../../flow/max-flow/)の 4.2 節の方法で行う. ページのコードの `lower_bound_flow` で辺を張り、`max_flow(s, t)` が値を返せば `Yes`、`nullopt` なら `No` である.

## 3. 計算量

ネットワークの頂点数は $HW + 2$（超頂点 $S, T$ を含めて $HW + 4$）、辺数は、マスごとに高々 $s$ または $t$ との辺 1 本と隣のマスへの辺 4 本なので $O(HW)$ である. $HW \le 9 \times 10^4$ で、容量の小さいネットワークの最大流を 1 回求めればよい.
