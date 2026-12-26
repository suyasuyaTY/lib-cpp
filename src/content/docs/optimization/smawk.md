---
title: "SMAWK"
status: unverified
category: monge
tags: [DP 高速化, 行列探索]
sidebar:
  order: 3
---
## 1. 概要

**SMAWK** は、$N\times M$ 行列 $A$ の各行で最小値をとる**列番号のうち最小のもの** $p_i$ を、全行合わせて $O(N+M)$ 回の成分の評価で求めるアルゴリズムである.

まず、$5$ 行のうち行 $1,3$ だけ答えが分かっているとする. 最小列が $p_1=2,\ p_3=5$ なら、間の行 $2$ はどこを探せばよいか.

$p_1\le p_2\le p_3$ なら $2\le p_2\le 5$ なので、列 $2$ から列 $5$ だけを調べればよい.
**奇数番目の行を先に解けば、偶数番目の行の探索範囲が決まる**. 行番号は $0$ 始まりとする.

SMAWK は再帰のたびに次の $3$ 段階を繰り返す.

1. **列を減らす**. どの行の答えにもならない列を取り除き、列数を行数以下にする（3 章）.
2. **行を半分にする**. 奇数番目の行だけを取り出し、同じ手順で最小列を求める（4 章）.
3. **偶数番目の行を埋める**. 例えば行 $2$ では $p_1\le j\le p_3$ を満たす候補列 $j$ だけを調べる（4 章）.

[Monotone Minima](../../optimization/monotone-minima/) は、行列全体で $p_0\le\dots\le p_{N-1}$ が成り立てば使える.
SMAWK では行や列を間引いて探索するため、**どの部分行列でも最小列が広義単調増加する**こと（Totally Monotone）が必要になる.

[Monge 行列 性質 4](../../optimization/monge-matrix/#property-4) より、任意の $i<i',\ a<b$ について

$$
A_{i,b}<A_{i,a}\implies A_{i',b}<A_{i',a}
$$

が成り立てば使える. 特に Monge 行列なら必ず使える.

例えば $dp'_i=\min_j\{dp_j+C_{i,j}\}$ で、遷移コスト $C$ が Monge 行列なら、[Monge 行列 性質 2](../../optimization/monge-matrix/#property-2) より $A_{i,j}=dp_j+C_{i,j}$ も Monge 行列である.
前の層の $dp_j$ が確定していて $C_{i,j}$ を定数時間で計算できれば、行列を作らずに $1$ 層を $O(N+M)$ 時間で計算できる.

## 2. 前提知識

- [Monge 行列 性質 4](../../optimization/monge-matrix/#property-4)（Totally Monotone の判定条件）
- スタック、分割統治

## 3. 列を削減する

行数を半分にして再帰するとき、列数が $M$ のままでは各深さで $M$ 列を調べることになる.
そこで、再帰の前に**どの行でも最小列になれない列**を削り、候補の列数を行数以下にする.

**なぜ全行を調べずに列を消せるのか**

列番号を $a<b$ とする. $A_{i,a}=A_{i,b}$ なら列番号の小さい $a$ を優先する.
Totally Monotone の条件と対偶から、行 $i$ での比較だけで次の範囲の候補を除外できる.

- $A_{i,a}>A_{i,b}$ なら、**$t\ge i$** を満たす全行で $A_{t,a}>A_{t,b}$ となるので、列 $a$ を除外できる.
- $A_{i,a}\le A_{i,b}$ なら、**$t\le i$** を満たす全行で $A_{t,a}\le A_{t,b}$ となるので、列 $b$ を除外できる.

例えば $A_{i,j}=(2i-j)^2$ の $3\times 5$ 行列を考える.

<svg class="geo-figure" width="388" viewBox="0 0 388 218" role="img" aria-label="列1は行0で列0より大きく、行1、2で列2より大きいので削除できる。" fill="currentColor" font-size="15">
<g text-anchor="middle">
<text x="27" y="25">行</text><text x="374" y="25">列</text>
<text x="82 142 202 262 322" y="25">01234</text>
<rect x="114" y="42" width="56" height="122" rx="5" fill="#df6060" fill-opacity=".14" stroke="#df6060" stroke-width="2" stroke-dasharray="5 3"/>
<rect x="54" y="42" width="56" height="38" rx="5" fill="#3988e9" fill-opacity=".14" stroke="#3988e9" stroke-width="2"/>
<rect x="174" y="84" width="56" height="80" rx="5" fill="#3988e9" fill-opacity=".14" stroke="#3988e9" stroke-width="2"/>
<path d="M52 40H352V166H52ZM112 40V166M172 40V166M232 40V166M292 40V166M52 82H352M52 124H352" fill="none" stroke="currentColor" opacity=".2"/>
<text x="27" y="66">0</text>
<text y="67" font-size="18"><tspan x="82">0</tspan><tspan x="142">1</tspan><tspan x="202" opacity=".38">4</tspan><tspan x="262" opacity=".38">9</tspan><tspan x="322" opacity=".38">16</tspan></text>
<text x="27" y="108">1</text>
<text y="109" font-size="18"><tspan x="82" opacity=".38">4</tspan><tspan x="142">1</tspan><tspan x="202">0</tspan><tspan x="262" opacity=".38">1</tspan><tspan x="322" opacity=".38">4</tspan></text>
<text x="27" y="150">2</text>
<text y="151" font-size="18"><tspan x="82" opacity=".38">16</tspan><tspan x="142">9</tspan><tspan x="202">4</tspan><tspan x="262" opacity=".38">1</tspan><tspan x="322" opacity=".38">0</tspan></text>
</g>
<rect x="66" y="184" width="16" height="16" rx="5" fill="#3988e9" fill-opacity=".14" stroke="#3988e9" stroke-width="2"/>
<text x="90" y="197">列 1 より小さい</text>
<rect x="229" y="184" width="16" height="16" rx="5" fill="#df6060" fill-opacity=".14" stroke="#df6060" stroke-width="2" stroke-dasharray="4 2"/>
<text x="253" y="197">削除する列</text>
</svg>

赤枠の列 $1$ に注目する. 青枠は列 $1$ より値が小さいマスである.

1. $A_{0,0}=0<1=A_{0,1}$ より、行 $0$ では列 $1$ を除外できる.
2. $A_{1,2}=0<1=A_{1,1}$ より、$t\ge 1$ なら $A_{t,2}<A_{t,1}$ である. よって行 $1,2$ でも列 $1$ を除外できる.

これで列 $1$ は全行で候補から外れた. 行 $2$ の値を読む必要はない.

**どの行で比較するかをスタックで管理する**

例では行 $0$ で列 $1$ を除外したので、列 $1$ と列 $2$ の比較は行 $1$ だけで済んだ.

現在の部分行列の行番号を $R_0<\dots<R_{n-1}$ とし、列番号の昇順に候補をスタック $S$ に積む.
位置 $k$ に列 $S_k$ を積むとき、次の条件を保つ.

$$
0\le t<k \implies p_{R_t}\ne S_k
$$

つまり、列 $S_k$ が最小列になり得るのは **$k\le t<n$ を満たす行 $R_t$ だけ**である.
そこで、新しい列 $b$ と末尾の列 $a=S_k$（$k=|S|-1,\ a<b$）を行 $R_k$ で比較する.

- **$A_{R_k,b}<A_{R_k,a}$ の場合**. $t\ge k$ なら $A_{R_t,b}<A_{R_t,a}$ であり、$t<k$ ではすでに列 $a$ を除外している. 全行で列 $a$ を除外できるので、$a$ を取り除き、列 $b$ を新しい末尾と比較し直す.
- **$A_{R_k,a}\le A_{R_k,b}$ の場合**. $t\le k$ なら $A_{R_t,a}\le A_{R_t,b}$ なので、列 $b$ が最小列になり得るのは $t\ge k+1$ のときだけである. $k+1<n$ なら位置 $k+1$ に列 $b$ を積み、$k+1=n$ なら列 $b$ を捨てる.

$S$ が空なら比較せずに列 $b$ を位置 $0$ に積む. 例の $5$ 列を順に処理すると次のようになる.

| 新しい列 | 比較と操作 | 処理後の $S$ |
| --- | --- | --- |
| $0$ | 空なので列 $0$ を積む | $(0)$ |
| $1$ | 行 $0$ で列 $0$ が勝つので列 $1$ を積む | $(0,1)$ |
| $2$ | 行 $1$ で列 $1$ を削除. 行 $0$ で列 $0$ が勝つので列 $2$ を積む | $(0,2)$ |
| $3$ | 行 $1$ で列 $2$ が勝つので列 $3$ を積む | $(0,2,3)$ |
| $4$ | 行 $2$ で列 $3$ を削除. 行 $1$ で列 $2$ が勝つので列 $4$ を積む | $(0,2,4)$ |

<span id="property-1"></span>

:::note[性質 1]
削減後の $S$ は全行の最小列を含み、長さは $n$ 以下である.
:::

<details><summary>証明</summary>

**スタックから末尾の列 $a=S_k$ を取り除いてよい理由**

$k>0$ なら、列 $a$ を位置 $k$ に積んだとき $A_{R_{k-1},S_{k-1}}\le A_{R_{k-1},a}$ が成り立っていた.
列 $a$ を取り除くときは $A_{R_k,b}<A_{R_k,a}$ である. 比較規則より

$$
\begin{aligned}
0\le t<k &\implies A_{R_t,S_{k-1}}\le A_{R_t,a},\\
k\le t<n &\implies A_{R_t,b}<A_{R_t,a}.
\end{aligned}
$$

$t<k$ では $S_{k-1}<a$ なので同値でも列 $S_{k-1}$ を優先する. $k=0$ なら全行が $t\ge k$ を満たす.
よって全行で $p_{R_t}\ne a$ である.

**スタックが満杯なら新しい列 $b$ を捨ててよい理由**

$|S|=n$ のまま比較を終えたなら $k=n-1$ かつ $A_{R_k,S_k}\le A_{R_k,b}$ である.
全行で $t\le k$ なので、$A_{R_t,S_k}\le A_{R_t,b}$ と $S_k<b$ より $p_{R_t}\ne b$ となる.

</details>

## 4. 奇数番目の行を再帰的に解く

$0$ 始まりで奇数番目の行 $R_1,R_3,\dots$ と列 $S$ からなる部分行列を再帰的に解く. 性質 1 より、列を $S$ に絞っても奇数番目の行の答えは変わらない.
部分行列も Totally Monotone なので、再帰先でも列を削減できる.

次に $k=0,2,4,\dots$ の順に行 $R_k$ を処理する.
$0<k<n-1$ なら、最小列の単調性より

$$
p_{R_{k-1}}\le p_{R_k}\le p_{R_{k+1}}
$$

なので、$S$ のうち **$p_{R_{k-1}}\le j\le p_{R_{k+1}}$** を満たす列 $j$ だけを調べる.
$k=0$ なら下限を $S_0$、$k=n-1$ なら上限を $S_{|S|-1}$ とする.

3 章の例では、行 $1$ と列 $S=(0,2,4)$ だけを再帰に渡す.
行 $1$ の値は順に $(4,0,4)$ なので、最小列は元の列番号で $p_1=2$ である.
$p_0\le 2\le p_2$ なので、行 $0$ では列 $0,2$、行 $2$ では列 $2,4$ を調べればよい.

<svg class="geo-figure" width="388" viewBox="0 0 388 218" role="img" aria-label="列1、3を削減し、行1の最小列2を確定。行0では列0、2、行2では列2、4を調べる。" fill="currentColor" font-size="15">
<g text-anchor="middle">
<text x="27" y="25">行</text><text x="374" y="25">列</text>
<text x="82 142 202 262 322" y="25">01234</text>
<rect x="54" y="84" width="56" height="38" rx="5" fill="#dc9218" fill-opacity=".14" stroke="#dc9218" stroke-width="2"/>
<rect x="54" y="42" width="56" height="38" rx="5" fill="#3988e9" fill-opacity=".14" stroke="#3988e9" stroke-width="2"/>
<rect x="174" y="84" width="56" height="38" rx="5" fill="#dc9218" fill-opacity=".14" stroke="#dc9218" stroke-width="2"/>
<rect x="174" y="42" width="56" height="38" rx="5" fill="#3988e9" fill-opacity=".14" stroke="#3988e9" stroke-width="2"/>
<rect x="174" y="126" width="56" height="38" rx="5" fill="#3988e9" fill-opacity=".14" stroke="#3988e9" stroke-width="2"/>
<rect x="294" y="84" width="56" height="38" rx="5" fill="#dc9218" fill-opacity=".14" stroke="#dc9218" stroke-width="2"/>
<rect x="294" y="126" width="56" height="38" rx="5" fill="#3988e9" fill-opacity=".14" stroke="#3988e9" stroke-width="2"/>
<path d="M52 40H352V166H52ZM112 40V166M172 40V166M232 40V166M292 40V166M52 82H352M52 124H352" fill="none" stroke="currentColor" opacity=".2"/>
<text x="27" y="66">0</text>
<circle cx="82" cy="61" r="15" fill="none" stroke="currentColor" stroke-width="1.7"/>
<text y="67" font-size="18"><tspan x="82">0</tspan><tspan x="142" opacity=".38">1</tspan><tspan x="202">4</tspan><tspan x="262" opacity=".38">9</tspan><tspan x="322" opacity=".38">16</tspan></text>
<text x="27" y="108">1</text>
<circle cx="202" cy="103" r="15" fill="none" stroke="currentColor" stroke-width="1.7"/>
<text y="109" font-size="18"><tspan x="82">4</tspan><tspan x="142" opacity=".38">1</tspan><tspan x="202">0</tspan><tspan x="262" opacity=".38">1</tspan><tspan x="322">4</tspan></text>
<text x="27" y="150">2</text>
<circle cx="322" cy="145" r="15" fill="none" stroke="currentColor" stroke-width="1.7"/>
<text y="151" font-size="18"><tspan x="82" opacity=".38">16</tspan><tspan x="142" opacity=".38">9</tspan><tspan x="202">4</tspan><tspan x="262" opacity=".38">1</tspan><tspan x="322">0</tspan></text>
</g>
<rect x="23" y="184" width="16" height="16" rx="5" fill="#dc9218" fill-opacity=".14" stroke="#dc9218" stroke-width="2"/>
<text x="47" y="197">再帰で確定</text>
<rect x="144" y="184" width="16" height="16" rx="5" fill="#3988e9" fill-opacity=".14" stroke="#3988e9" stroke-width="2"/>
<text x="168" y="197">探索範囲</text>
<circle cx="273" cy="192" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><text x="289" y="197">最小列</text>
</svg>

削除した列 $1,3$ は探索しない. 青枠の列 $2$ は行 $0,2$ の両方で調べる.
行 $0$ では列 $0$、行 $2$ では列 $4$ が勝つので、全行の答えは $(p_0,p_1,p_2)=(0,2,4)$ となる.

探索区間は隣同士で端点を共有するので、$S$ 上の位置を先頭に戻さずに走査できる.

<span id="property-2"></span>

:::note[性質 2]
成分の取得と比較が定数時間なら、計算量は $O(N+M)$ 時間、$O(N+M)$ 空間である.
:::

<details><summary>証明</summary>

**再帰を除く処理が $O(n+m)$ 時間で済む理由**

各列をスタックに追加する回数と取り除く回数は高々 $1$ 回ずつなので、列の削減は $O(m)$ 時間で済む.
偶数番目の各行で最初の候補を調べる回数は合計 $O(n)$ 回で、$S$ 上の位置を進める回数は合計 $|S|-1$ 回以下である.

**再帰全体が $O(N+M)$ 時間で済む理由**

再帰先は $1$ つで、行数は $\lfloor n/2\rfloor$、列数は性質 1 より高々 $n$ である.
初回は $O(N+M)$ 時間、再帰先の処理時間の合計は $O(N+N/2+N/4+\dots)=O(N)$ となる.
各段階で保持する行番号と列番号の配列の長さも同じように足せるので、空間計算量も $O(N+M)$ である.

</details>

## 5. 参考資料

- [L. L. Larmore, Monge 行列と SMAWK の講義資料](https://web.cs.unlv.edu/larmore/Courses/CSC477/monge.pdf)
- [SMAWK Row Minima](https://algorithms.alexli.ca/smawk-row-minima/)

## 6. コード

- `smawk(n, m, value)` は `value(i, j)` を成分とする行列の最小列を各行について返す. 添字は $0$ 始まり.
- `smawk(n, m, value, greater{})` は行最大値について Totally Monotone な行列で、各行の最大値をとる列番号のうち最小のものを返す.

```cpp title="smawk.cpp"
template <class F, class Compare = less<>>
vector<int> smawk(int n, int m, F value, Compare better = {}) {
    assert(n >= 1 && m >= 1);
    vector<int> ans(n);
    auto solve = [&](this auto &&solve, const vector<int> &rows, const vector<int> &cols) -> void {
        int h = rows.size();
        if (!h) return;
        vector<int> s, odd;
        // 1. 最小列の候補を h 列以下に絞る
        for (int b : cols) {
            while (!s.empty()) {
                int i = rows[s.size() - 1];
                if (!better(value(i, b), value(i, s.back()))) break;
                s.pop_back();
            }
            if ((int)s.size() < h) s.push_back(b);
        }
        // 2. rows の奇数番目だけを再帰で解く
        for (int k = 1; k < h; k += 2) odd.push_back(rows[k]);
        solve(odd, s);

        // 3. s[pos] <= j <= last の候補列を調べる
        int pos = 0;
        for (int k = 0; k < h; k += 2) {
            int i = rows[k];
            int last = k + 1 < h ? ans[rows[k + 1]] : s.back();
            int p = s[pos];
            while (s[pos] != last) {
                int j = s[++pos];
                if (better(value(i, j), value(i, p))) p = j;
            }
            ans[i] = p;
        }
    };
    vector<int> rows(n), cols(m);
    ranges::iota(rows, 0);
    ranges::iota(cols, 0);
    solve(rows, cols);
    return ans;
}
```

3 章の行列では、成分を計算する関数だけを渡せばよい.

```cpp title="example.cpp"
auto value = [](int i, int j) { return (2LL * i - j) * (2LL * i - j); };
auto p = smawk(3, 5, value);  // {0, 2, 4}
```
