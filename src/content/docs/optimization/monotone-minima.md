---
title: "Monotone Minima"
status: unverified
category: monge
tags: [DP 高速化, 分割統治]
sidebar:
  order: 2
---
## 1. 概要

**Monotone Minima** は、各行で最小値をとる列が下の行ほど右に移るか同じ位置にとどまるとき、全行の最小値の位置を求める分割統治法である.

$N\times M$ 行列 $A$ の行 $i$ で最小値をとる**最も左の列番号**を $p_i$ とする.
必要な条件は、行列全体が **Monotone** であること、すなわち

$$
p_0\le p_1\le\dots\le p_{N-1}
$$

である. 各行の値の並び方は自由で、行の途中で値が何度増減してもよい.

例えば、前の層の $M$ 個の状態から次の層の $N$ 個の状態へ遷移する DP を考える.

$$
dp'_i=\min_j\{dp_j+C_{i,j}\}
$$

$A_{i,j}=dp_j+C_{i,j}$ とおくと、$p_i$ は最適な遷移元のうち添字が最小のものである.
$p_i$ の単調性を示せれば、$NM$ 通りの遷移のうち **$O(N+M\log(N+1))$ 通り**を調べるだけで $1$ 層を計算できる.

$A$ が Monge 行列なら単調性は保証される. Monge 性を示せなくても、$p_i$ の単調性を直接示せばよい.

## 2. 前提知識

- 二分探索と分割統治
- [Monge 行列 性質 4](../../optimization/monge-matrix/#property-4)（単調性の十分条件）

## 3. 中央の行から探索する

行番号と列番号は $0$ 始まりとする. 中央の行 $2$ を調べると、最小値は列 $2$ の $1$ である.
$p_2=2$ が分かると、上下の行の探索範囲を青枠内に絞れる.

<svg class="geo-figure" width="388" viewBox="0 0 388 302" role="img" aria-label="行2の最小列は2。行0、1では列0から2、行3、4では列2から4が探索範囲。" fill="currentColor" font-size="15">
<g text-anchor="middle">
<text x="27" y="25">行</text><text x="374" y="25">列</text>
<text x="82 142 202 262 322" y="25">01234</text>
<rect x="54" y="42" width="176" height="80" rx="5" fill="#3988e9" fill-opacity=".14" stroke="#3988e9" stroke-width="2"/>
<rect x="174" y="168" width="176" height="80" rx="5" fill="#3988e9" fill-opacity=".14" stroke="#3988e9" stroke-width="2"/>
<rect x="54" y="126" width="296" height="38" rx="5" fill="#dc9218" fill-opacity=".14" stroke="#dc9218" stroke-width="2"/>
<path d="M52 40H352V250H52ZM112 40V250M172 40V250M232 40V250M292 40V250M52 82H352M52 124H352M52 166H352M52 208H352" fill="none" stroke="currentColor" opacity=".2"/>
<text x="27" y="66">0</text>
<circle cx="82" cy="61" r="15" fill="none" stroke="currentColor" stroke-width="1.7"/>
<text y="67" font-size="18"><tspan x="82">1</tspan><tspan x="142">3</tspan><tspan x="202">5</tspan><tspan x="262" opacity=".38">7</tspan><tspan x="322" opacity=".38">9</tspan></text>
<text x="27" y="108">1</text>
<circle cx="142" cy="103" r="15" fill="none" stroke="currentColor" stroke-width="1.7"/>
<text y="109" font-size="18"><tspan x="82">4</tspan><tspan x="142">2</tspan><tspan x="202">3</tspan><tspan x="262" opacity=".38">5</tspan><tspan x="322" opacity=".38">8</tspan></text>
<text x="27" y="150">2</text>
<circle cx="202" cy="145" r="15" fill="none" stroke="currentColor" stroke-width="1.7"/>
<text y="151" font-size="18"><tspan x="82">6</tspan><tspan x="142">4</tspan><tspan x="202">1</tspan><tspan x="262">3</tspan><tspan x="322">7</tspan></text>
<text x="27" y="192">3</text>
<circle cx="202" cy="187" r="15" fill="none" stroke="currentColor" stroke-width="1.7"/>
<text y="193" font-size="18"><tspan x="82" opacity=".38">8</tspan><tspan x="142" opacity=".38">6</tspan><tspan x="202">2</tspan><tspan x="262">2</tspan><tspan x="322">5</tspan></text>
<text x="27" y="234">4</text>
<circle cx="322" cy="229" r="15" fill="none" stroke="currentColor" stroke-width="1.7"/>
<text y="235" font-size="18"><tspan x="82" opacity=".38">9</tspan><tspan x="142" opacity=".38">8</tspan><tspan x="202">6</tspan><tspan x="262">3</tspan><tspan x="322">1</tspan></text>
</g>
<rect x="23" y="268" width="16" height="16" rx="5" fill="#dc9218" fill-opacity=".14" stroke="#dc9218" stroke-width="2"/>
<text x="47" y="281">中央の行</text>
<rect x="144" y="268" width="16" height="16" rx="5" fill="#3988e9" fill-opacity=".14" stroke="#3988e9" stroke-width="2"/>
<text x="168" y="281">探索範囲</text>
<circle cx="273" cy="276" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><text x="289" y="281">最小列</text>
</svg>

- 行 $0,1$ では $p_0\le p_1\le 2$ なので、列 $0,1,2$ を調べる.
- 行 $3,4$ では $2\le p_3\le p_4$ なので、列 $2,3,4$ を調べる.

**列 $2$ は上下どちらの探索範囲にも含める**. 実際に行 $3$ では列 $2,3$ がともに最小値 $2$ をとるので、左の列を選ぶと $p_3=p_2=2$ になる.

行 $2$ の探索だけで、行 $0,1$ の列 $3,4$ と行 $3,4$ の列 $0,1$ の計 $8$ マスを調べずに済む.
上下の行にも同じ手順を繰り返す.

一般に、行の半開区間 $[l,r)$ で $a\le p_i\le b$ が分かっているとする.

1. $l=r$ なら終了する.
2. $h=\lfloor(l+r)/2\rfloor$ とし、行 $h$ の列 $a$ から $b$ を左から調べる. 最小値を**真に下回ったときだけ**列番号を更新して $p_h$ を求める.
3. 行 $[l,h)$ を列 $[a,p_h]$、行 $[h+1,r)$ を列 $[p_h,b]$ で再帰的に解く.

<span id="property-1"></span>

:::note[性質 1]
各再帰呼び出しの探索範囲は対象行の最小列を含む. 全体で $O(N+M\log(N+1))$ 回の成分の評価で全行の最小列を求められる.
:::

<details><summary>証明</summary>

**探索範囲を絞っても最左の最小列を見落とさない理由**

初回の列区間は $[0,M-1]$ である. $p_i$ の単調性から、$i<h$ なら $p_i\le p_h$、$i>h$ なら $p_i\ge p_h$ なので、再帰先でも最小列を含む.

**各深さの比較回数が $M-1$ 以下になる理由**

列区間 $[a,b]$ の比較回数は $b-a$ で、子の区間幅の和は $(p_h-a)+(b-p_h)=b-a$ である. 各深さで幅の和は $M-1$ 以下、深さは $O(\log(N+1))$ である. 各行で最初の候補を評価する $1$ 回を加えると、成分の評価回数は全体で $O(N+M\log(N+1))$ となる.

</details>

:::caution
DP で $A_{i,j}=dp_j+C_{i,j}$ と置く場合、探索開始前に参照する $dp_j$ がすべて確定している必要がある. 行 $h$ を行 $0$ より先に評価する場合がある.
:::

## 4. 参考資料

- [Nim-ACL：Monotone Minima](https://nim-acl.github.io/Nim-ACL/document_ja/extra/dp/monotone_minima.html)
- [AtCoder：COLOCON 2018 Final 解説](https://atcoder.jp/contests/colopl2018-final-open/editorial/18355?lang=ja)

## 5. コード

- `monotone_minima(n, m, value)` は長さ $n$ の最小列番号の列を返す. `value(i, j)` は $A_{i,j}$ を返す.
- `monotone_minima(n, m, value, greater{})` は最左の最大列を返す. 最大列について単調性を仮定する.
- 返り値を除いた追加領域は $O(\log(N+1))$.

```cpp title="monotone_minima.cpp"
template <class F, class Compare = less<>>
vector<int> monotone_minima(int n, int m, F value, Compare better = {}) {
    assert(n >= 1 && m >= 1);
    vector<int> ans(n);
    auto solve = [&](this auto &&solve, int l, int r, int a, int b) -> void {
        if (l == r) return;
        int h = midpoint(l, r), p = a;
        auto best = value(h, a);
        for (int j = a + 1; j <= b; ++j) {
            auto x = value(h, j);
            if (better(x, best)) best = x, p = j;
        }
        ans[h] = p;
        solve(l, h, a, p);
        solve(h + 1, r, p, b);
    };
    solve(0, n, 0, m - 1);
    return ans;
}
```