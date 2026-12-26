---
title: "Suffix Automaton"
category: suffix
tags: [部分文字列]
sidebar:
  order: 4
---
## 1. 概要

:::note[問題]
文字列 $S$ が与えられる. 次の値を求めよ.

- 文字列 $T$ が与えられたときの、$T$ が $S$ の部分文字列かどうか.
- $S$ の異なる部分文字列の個数.
- $S$ の部分文字列 $T$ が与えられたときの、$S$ における $T$ の出現回数.
:::

**Suffix Automaton** は、文字列 $S$ の部分文字列をちょうど受け付ける最小の DFA（の遷移部分）である. 根から文字列 $T$ の文字を順に読んで遷移できることと、$T$ が $S$ の部分文字列であることが同値になる.

- 終わる位置の集合（endpos）が等しい部分文字列を 1 つの状態にまとめる. 状態数は $2|S|-1$ 以下、遷移の数は $3|S|-4$ 以下である.
- 末尾に 1 文字ずつ追加しながら、文字の種類数を定数として全体 $O(|S|)$ で構築できる.
- 部分文字列の判定、異なる部分文字列の個数、各部分文字列の出現回数などが求まる.

[実験ページ：各状態の文字列・len・link と、clone による遷移の変化](../../labs/suffix-automaton.html)

## 2. 前提知識

- [有限オートマトン](../../string/finite-automaton/): DFA の状態と遷移.
- 根付き木.

## 3. 状態と suffix link

### 3.1. endpos による状態のまとめ方

$S$ の空でない部分文字列 $T$ について、$S$ の中で $T$ が終わる位置（1 始まり）の集合を $\operatorname{endpos}(T)$ とする. 例えば $S=\texttt{aabab}$ では

$$
\operatorname{endpos}(\texttt{b})=\operatorname{endpos}(\texttt{ab})=\lbrace3,5\rbrace,\qquad
\operatorname{endpos}(\texttt{a})=\lbrace1,2,4\rbrace
$$

である. endpos が等しい部分文字列を 1 つの状態にまとめ、空文字列だけの状態を根とする.
$\operatorname{endpos}(T_1)=\operatorname{endpos}(T_2)$ なら、同じ文字 $c$ を付けた $T_1c$ と $T_2c$ の endpos も等しい（$T_1$ と $T_2$ が終わる位置の次の文字が $c$ である位置の集合なので）. よって、状態 $v$ から文字 $c$ で移る先の状態 $\operatorname{next}(v,c)$ が決まる.

図 1 は $S=\texttt{aabab}$ の Suffix Automaton で、各状態の上か下にその状態の文字列を書いた. 例えば根から $\texttt{a},\texttt{b},\texttt{a}$ と読むと状態 4 に着き、$\texttt{aba}$ が部分文字列であることが分かる.

<svg viewBox="0 0 540 260" role="img" aria-label="文字列 aabab の Suffix Automaton の遷移. 各状態の上か下に, その状態が表す文字列を書いた" class="geo-figure">
  <defs>
    <marker id="sam-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" style="fill:currentColor" />
    </marker>
  </defs>
  <rect x="0.5" y="0.5" width="539" height="259" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <g fill="currentColor">
    <path d="M 57.0,100.0 L 101.5,100.0" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-a)" />
    <path d="M 137.0,100.0 L 181.5,100.0" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-a)" />
    <path d="M 217.0,100.0 L 261.5,100.0" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-a)" />
    <path d="M 297.0,100.0 L 351.5,100.0" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-a)" />
    <path d="M 387.0,100.0 L 451.5,100.0" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-a)" />
    <path d="M 55.0,108.0 L 238.7,206.3" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-a)" />
    <path d="M 132.9,111.0 L 240.9,203.0" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-a)" />
    <path d="M 267.0,203.0 L 356.9,113.1" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-a)" />
    <circle cx="40" cy="100" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="40" y="105" text-anchor="middle" font-size="14">0</text>
    <circle cx="120" cy="100" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="120" y="105" text-anchor="middle" font-size="14">1</text>
    <circle cx="200" cy="100" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="200" y="105" text-anchor="middle" font-size="14">2</text>
    <circle cx="280" cy="100" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="280" y="105" text-anchor="middle" font-size="14">3</text>
    <circle cx="370" cy="100" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="370" y="105" text-anchor="middle" font-size="14">4</text>
    <circle cx="470" cy="100" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="470" y="105" text-anchor="middle" font-size="14">5</text>
    <circle cx="255" cy="215" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="255" y="220" text-anchor="middle" font-size="14">6</text>
    <text x="120" y="73" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a</text>
    <text x="200" y="73" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">aa</text>
    <text x="280" y="73" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">aab</text>
    <text x="370" y="73" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">ba,aba,aaba</text>
    <text x="470" y="138" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">bab,abab,aabab</text>
    <text x="255" y="253" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">b,ab</text>
    <text x="79.6" y="116.0" text-anchor="middle" font-family="monospace" font-size="15">a</text>
    <text x="159.6" y="116.0" text-anchor="middle" font-family="monospace" font-size="15">a</text>
    <text x="239.6" y="116.0" text-anchor="middle" font-family="monospace" font-size="15">b</text>
    <text x="324.6" y="116.0" text-anchor="middle" font-family="monospace" font-size="15">a</text>
    <text x="419.6" y="116.0" text-anchor="middle" font-family="monospace" font-size="15">b</text>
    <text x="152.4" y="152.6" text-anchor="middle" font-family="monospace" font-size="15">b</text>
    <text x="180.1" y="170.6" text-anchor="middle" font-family="monospace" font-size="15">b</text>
    <text x="320.0" y="170.5" text-anchor="middle" font-family="monospace" font-size="15">a</text>
  </g>
</svg>

### 3.2. 同じ状態に入る文字列の長さ

:::note[性質 3.1]
1. 空でない部分文字列 $U,W$（$|U|\le|W|$）について、$U$ が $W$ の接尾辞なら $\operatorname{endpos}(W)\subseteq\operatorname{endpos}(U)$、そうでなければ $\operatorname{endpos}(W)\cap\operatorname{endpos}(U)=\emptyset$ である.
2. 根以外の状態 $v$ に入る文字列は、最長の文字列 $W_v$ の接尾辞のうち、長さがある区間 $[\ell_v,\operatorname{len}(v)]$ に入るものすべてである. ここで $\operatorname{len}(v)=|W_v|$.
:::

<details><summary>証明</summary>

1. $U$ が $W$ の接尾辞なら、$W$ が終わる位置では $U$ も終わる. $\operatorname{endpos}(W)\cap\operatorname{endpos}(U)$ に位置 $i$ があれば、$U$ と $W$ はどちらも $S$ の位置 $i$ で終わり $|U|\le|W|$ なので、$U$ は $W$ の接尾辞である.

2. 1. より、同じ状態の文字列はすべて $W_v$ の接尾辞である. $W_v$ の長さ $k$ の接尾辞を $W_v[k]$ と書くと、1. より $\operatorname{endpos}(W_v[k])$ は $k$ について単調に減少する（$k$ が大きいほど小さい集合）. 長さ $k_1<k_2$ の 2 つが状態 $v$ に入るなら、間の $k$ でも $\operatorname{endpos}(W_v[k_2])\subseteq\operatorname{endpos}(W_v[k])\subseteq\operatorname{endpos}(W_v[k_1])$ で両端が等しいので、$W_v[k]$ も状態 $v$ に入る.

</details>

性質 3.1 より、状態 $v$ は「最長の文字列の長さ $\operatorname{len}(v)$」と 3.3 節の suffix link だけで、どの文字列を含むかが決まる. endpos 自体は連続した区間とは限らない.

### 3.3. suffix link

根以外の状態 $v$ について、$W_v$ の接尾辞のうち状態 $v$ に入らない最長のもの（長さ $\ell_v-1$. 空文字列のこともある）が入る状態を $\operatorname{link}(v)$ とし、**suffix link** という. 性質 3.1 より

$$
\operatorname{len}(\operatorname{link}(v))=\ell_v-1
$$

なので、状態 $v$ に入る文字列の長さは $\operatorname{len}(\operatorname{link}(v))+1$ 以上 $\operatorname{len}(v)$ 以下である.
$\operatorname{len}(\operatorname{link}(v))<\operatorname{len}(v)$ なので、suffix link を親へのリンクとみると、根を根とする木になる. 性質 3.1 の 1. より、子の endpos は親の endpos の部分集合で、兄弟どうしの endpos は互いに素である.

図 2 は図 1 と同じ $S=\texttt{aabab}$ の suffix link（破線）がなす木である. 状態 5 の文字列 $\texttt{bab},\texttt{abab},\texttt{aabab}$ から先頭を削っていくと、$\texttt{ab}$ で状態 6 に移る.

<svg viewBox="0 0 540 270" role="img" aria-label="文字列 aabab の Suffix Automaton の suffix link がなす木. 各状態に, 表す文字列と len を書いた" class="geo-figure">
  <defs>
    <marker id="sam-l" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" style="fill:var(--sl-color-accent)" />
    </marker>
  </defs>
  <rect x="0.5" y="0.5" width="539" height="269" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <g fill="currentColor">
    <path d="M 164.1,110.6 L 254.6,50.3" fill="none" class="geo-accent" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#sam-l)" />
    <path d="M 375.9,110.6 L 285.4,50.3" fill="none" class="geo-accent" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#sam-l)" />
    <path d="M 95.0,196.2 L 139.2,135.0" fill="none" class="geo-accent" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#sam-l)" />
    <path d="M 205.0,196.2 L 160.8,135.0" fill="none" class="geo-accent" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#sam-l)" />
    <path d="M 335.0,196.2 L 379.2,135.0" fill="none" class="geo-accent" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#sam-l)" />
    <path d="M 445.0,196.2 L 400.8,135.0" fill="none" class="geo-accent" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#sam-l)" />
    <circle cx="270" cy="40" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="270" y="45" text-anchor="middle" font-size="14">0</text>
    <text x="296" y="45" text-anchor="start" font-size="13" fill="currentColor">root</text>
    <circle cx="150" cy="120" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="150" y="125" text-anchor="middle" font-size="14">1</text>
    <text x="124" y="120" text-anchor="end" font-size="13" font-family="monospace" fill="currentColor">a</text>
    <text x="124" y="136" text-anchor="end" font-size="12" fill="currentColor">len 1</text>
    <circle cx="390" cy="120" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="390" y="125" text-anchor="middle" font-size="14">6</text>
    <text x="416" y="120" text-anchor="start" font-size="13" font-family="monospace" fill="currentColor">b,ab</text>
    <text x="416" y="136" text-anchor="start" font-size="12" fill="currentColor">len 2</text>
    <circle cx="85" cy="210" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="85" y="215" text-anchor="middle" font-size="14">2</text>
    <text x="85" y="244" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">aa</text>
    <text x="85" y="260" text-anchor="middle" font-size="12" fill="currentColor">len 2</text>
    <circle cx="215" cy="210" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="215" y="215" text-anchor="middle" font-size="14">4</text>
    <text x="215" y="244" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">ba,aba,aaba</text>
    <text x="215" y="260" text-anchor="middle" font-size="12" fill="currentColor">len 4</text>
    <circle cx="325" cy="210" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="325" y="215" text-anchor="middle" font-size="14">3</text>
    <text x="325" y="244" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">aab</text>
    <text x="325" y="260" text-anchor="middle" font-size="12" fill="currentColor">len 3</text>
    <circle cx="455" cy="210" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="455" y="215" text-anchor="middle" font-size="14">5</text>
    <text x="455" y="244" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">bab,abab,aabab</text>
    <text x="455" y="260" text-anchor="middle" font-size="12" fill="currentColor">len 5</text>
  </g>
</svg>

## 4. 構築

### 4.1. 末尾に 1 文字追加する

:::note[問題]
文字列 $S$ の Suffix Automaton と文字 $c$ が与えられる. $S$ の Suffix Automaton を書きかえて、$Sc$ の Suffix Automaton を作れ.
:::

$Sc$ で新しく生じる endpos の要素は、新しい末尾の位置 $|S|+1$ だけで、位置 $|S|+1$ で終わるのは $Sc$ の接尾辞だけである. $S$ に現れなかった $Sc$ の接尾辞は endpos が $\lbrace|S|+1\rbrace$ になるので、新しい状態 $\mathit{cur}$ にまとめる.
現在の $S$ 全体を含む状態を $\mathit{last}$ とする.

1. $\mathit{cur}$ を作り、$\operatorname{len}(\mathit{cur})=\operatorname{len}(\mathit{last})+1$ とする.
2. $p=\mathit{last}$ から suffix link を辿る. $p$ から文字 $c$ の遷移がない間、$\operatorname{next}(p,c)=\mathit{cur}$ を追加する. $p$ の文字列（$S$ の接尾辞）に $c$ を付けたものは $S$ に現れないからである.
3. 根を越えて $p$ がなくなったら、$c$ は $S$ に現れない文字で、$Sc$ の空でない接尾辞はすべて $\mathit{cur}$ に入る. $\operatorname{link}(\mathit{cur})=$ 根とする.
4. 文字 $c$ の遷移をもつ $p$ が見つかったら、$q=\operatorname{next}(p,c)$、$L=\operatorname{len}(p)+1$ とする. $L$ は、$Sc$ の接尾辞のうち $S$ にも現れたものの最大の長さである.
    - $L=\operatorname{len}(q)$ なら、$q$ の文字列はすべて $Sc$ の接尾辞で、位置 $|S|+1$ をまとめて endpos に加えればよい. $\operatorname{link}(\mathit{cur})=q$ とする.
    - $L<\operatorname{len}(q)$ なら、$q$ の文字列のうち長さ $L$ 以下のものだけが $Sc$ の接尾辞で、endpos が増える. 4.2 節のように $q$ を 2 つの状態に分ける.
5. $\mathit{last}=\mathit{cur}$ とする.

手順 2 の辿り方を $c$ の遷移が見つかったところで止めてよいのは、$p$ より先（より短い接尾辞の状態）にはすでに $c$ の遷移があるからである.

### 4.2. clone による状態の分割

$L<\operatorname{len}(q)$ のとき、$q$ の文字列のうち長さ $L$ 以下のものを新しい状態 $\mathit{clone}$ に移し、長さ $L+1$ 以上のものを $q$ に残す.

1. $q$ をコピーして $\mathit{clone}$ を作り、$\operatorname{len}(\mathit{clone})=L$ とする. $\operatorname{next}$ と $\operatorname{link}$ は $q$ のものを引き継ぐ.
2. $p$ から suffix link を辿り、$\operatorname{next}(p,c)=q$ である間、$\operatorname{next}(p,c)=\mathit{clone}$ に付け替える.
3. $\operatorname{link}(q)=\mathit{clone}$、$\operatorname{link}(\mathit{cur})=\mathit{clone}$ とする.

$\operatorname{next}$ をコピーしてよいのは、$\mathit{clone}$ の endpos は $q$ の endpos に $|S|+1$ を加えたもので、$|S|+1$ の後ろにはまだ文字がないからである. 手順 2 で付け替えるのは、長さ $L$ 以下の文字列に $c$ を付ける前の文字列、すなわち $p$ から辿れる状態の遷移だけである.

図 3 は $S=\texttt{ab}$ に $\texttt{b}$ を追加する例である. $\texttt{ab}$ では $\texttt{b}$ と $\texttt{ab}$ が同じ状態 2 に入っていたが、$\texttt{abb}$ では $\operatorname{endpos}(\texttt{b})=\lbrace2,3\rbrace$、$\operatorname{endpos}(\texttt{ab})=\lbrace2\rbrace$ と異なる. $\texttt{b}$ を $\mathit{clone}$（状態 4）に移し、根から $\texttt{b}$ で移る遷移を状態 4 に付け替える. 状態 2 と $\mathit{cur}$（状態 3）の suffix link（破線）はどちらも状態 4 を指す.

<svg viewBox="0 0 540 265" role="img" aria-label="左は ab の Suffix Automaton. 右は b を追加した abb の Suffix Automaton で, 状態 2 から文字列 b を clone の状態 4 に分けた. 破線は状態 2 と 3 の suffix link" class="geo-figure">
  <defs>
    <marker id="sam-c" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" style="fill:currentColor" />
    </marker>
    <marker id="sam-l2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" style="fill:var(--sl-color-accent)" />
    </marker>
  </defs>
  <rect x="0.5" y="0.5" width="539" height="264" fill="none" stroke="currentColor" stroke-opacity="0.3" />
  <g fill="currentColor">
    <path d="M 52.0,70.0 L 106.5,70.0" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-c)" />
    <path d="M 41.7,85.6 L 72.7,158.0" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-c)" />
    <path d="M 118.3,85.6 L 87.3,158.0" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-c)" />
    <circle cx="35" cy="70" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="35" y="75" text-anchor="middle" font-size="14">0</text>
    <circle cx="125" cy="70" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="125" y="75" text-anchor="middle" font-size="14">1</text>
    <circle cx="80" cy="175" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="80" y="180" text-anchor="middle" font-size="14">2</text>
    <text x="125" y="43" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a</text>
    <text x="80" y="212" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">b,ab</text>
    <text x="80" y="250" text-anchor="middle" font-size="14" font-family="monospace" fill="currentColor">S = ab</text>
    <path d="M 252.0,70.0 L 296.5,70.0" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-c)" />
    <path d="M 332.0,70.0 L 376.5,70.0" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-c)" />
    <path d="M 412.0,70.0 L 481.5,70.0" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-c)" />
    <path d="M 248.4,80.5 L 360.5,168.6" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-c)" />
    <path d="M 384.5,165.9 Q 423.0,108.5 483.5,78.3" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#sam-c)" />
    <path d="M 392.0,86.7 L 378.3,161.8" fill="none" class="geo-accent" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#sam-l2)" />
    <path d="M 491.5,84.7 Q 456.0,146.0 392.1,172.8" fill="none" class="geo-accent" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#sam-l2)" />
    <circle cx="235" cy="70" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="235" y="75" text-anchor="middle" font-size="14">0</text>
    <circle cx="315" cy="70" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="315" y="75" text-anchor="middle" font-size="14">1</text>
    <circle cx="395" cy="70" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="395" y="75" text-anchor="middle" font-size="14">2</text>
    <circle cx="500" cy="70" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="500" y="75" text-anchor="middle" font-size="14">3</text>
    <circle cx="375" cy="180" r="17" style="fill:var(--sl-color-bg)" stroke="currentColor" stroke-width="1.6" />
    <text x="375" y="185" text-anchor="middle" font-size="14">4</text>
    <text x="315" y="43" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">a</text>
    <text x="395" y="43" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">ab (q)</text>
    <text x="500" y="43" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">bb,abb</text>
    <text x="500" y="108" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">(cur)</text>
    <text x="375" y="217" text-anchor="middle" font-size="13" font-family="monospace" fill="currentColor">b (clone)</text>
    <text x="375" y="250" text-anchor="middle" font-size="14" font-family="monospace" fill="currentColor">S = abb</text>
    <line x1="180" y1="15" x2="180" y2="250" stroke="currentColor" stroke-opacity="0.3" />
    <text x="79.6" y="86.0" text-anchor="middle" font-family="monospace" font-size="15">a</text>
    <text x="67.5" y="122.8" text-anchor="middle" font-family="monospace" font-size="15">b</text>
    <text x="92.5" y="122.8" text-anchor="middle" font-family="monospace" font-size="15">b</text>
    <text x="274.6" y="86.0" text-anchor="middle" font-family="monospace" font-size="15">a</text>
    <text x="354.6" y="86.0" text-anchor="middle" font-family="monospace" font-size="15">b</text>
    <text x="447.1" y="86.0" text-anchor="middle" font-family="monospace" font-size="15">b</text>
    <text x="311.5" y="121.1" text-anchor="middle" font-family="monospace" font-size="15">b</text>
    <text x="435.7" y="128.5" text-anchor="middle" font-family="monospace" font-size="15">b</text>
  </g>
</svg>

### 4.3. 状態数と計算量

1 文字の追加で作る状態は $\mathit{cur}$ と高々 1 つの $\mathit{clone}$ で、最初の 2 文字の追加では $\mathit{clone}$ は作られないので、$|S|\ge2$ なら状態数は $2|S|-1$ 以下である. 遷移の数は $|S|\ge3$ なら $3|S|-4$ 以下になる.
手順 2 と 4.2 節の手順 2 のループは 1 回の追加で $O(|S|)$ 回まわることがあるが、全体では償却して $O(|S|)$ 回である. 文字の種類数を定数とし、遷移を配列で持つと、構築は全体で $O(|S|)$ 時間・空間である.

## 5. 応用

### 5.1. 部分文字列の判定

:::note[問題]
文字列 $S$ の Suffix Automaton と文字列 $T$ が与えられる. $T$ が $S$ の部分文字列か判定せよ.
:::

根から $T$ の文字を順に読み、途中で遷移がなくなれば $T$ は $S$ の部分文字列ではない. $O(|T|)$ である.

### 5.2. 異なる部分文字列の個数

:::note[問題]
文字列 $S$ の Suffix Automaton が与えられる. $S$ の空でない異なる部分文字列の個数を求めよ.
:::

性質 3.1 より、根以外の状態 $v$ には長さ $\operatorname{len}(\operatorname{link}(v))+1,\dots,\operatorname{len}(v)$ の文字列が 1 つずつ入るので、空でない異なる部分文字列の個数は

$$
\sum_{v\ne\text{根}}\bigl(\operatorname{len}(v)-\operatorname{len}(\operatorname{link}(v))\bigr)
$$

である.

### 5.3. 出現回数

:::note[問題]
文字列 $S$ の Suffix Automaton が与えられる. 次のクエリに答えよ.

- $S$ の部分文字列 $T$ が与えられる. $S$ における $T$ の出現回数を求めよ.
:::

部分文字列 $T$ の出現回数は、$T$ が入る状態 $v$ の $|\operatorname{endpos}(v)|$ である. 状態 $v$ の endpos は、suffix link の木の子の endpos の互いに素な和に、$v$ が $\mathit{cur}$ として作られた状態なら、作られたときの末尾の位置 1 つを加えたものになる. そこで

1. $\mathit{cur}$ として作った状態に $1$、$\mathit{clone}$ として作った状態に $0$ を置く.
2. 状態を $\operatorname{len}$ の降順に見て、$\operatorname{link}(v)$ に $v$ の値を足す.

とすると、各状態の値が $|\operatorname{endpos}(v)|$ になる. $\operatorname{len}$ による並べ替えは計数ソートで $O(|S|)$ である.

## 6. 参考資料

- [Suffix Automaton - cp-algorithms](https://cp-algorithms.com/string/suffix-automaton.html)（endpos と suffix link、オンライン構築と clone、状態数・遷移数の上界、出現回数・異なる部分文字列の個数への応用）
- [Suffix automaton - Wikipedia](https://en.wikipedia.org/wiki/Suffix_automaton)（定義と歴史、状態数 $2n-1$・遷移数 $3n-4$ の上界）

## 7. コード

英小文字 `a`〜`z` を対象とする. 状態の文字列や endpos は持たず、`len`・`link`・`next` だけを持つ. 根は状態 $0$.

- `extend(c)`: 現在の文字列の末尾に文字 `c` を追加する. 償却 $O(1)$.
- `build(s)`: `s` の各文字を順に `extend` する. 再初期化はしないので、別の文字列には新しいインスタンスを使う.
- `contains(t)`: `t` が部分文字列か. $O(|t|)$.
- `count_distinct()`: 空でない異なる部分文字列の個数. $O(|S|)$.
- `endpos_sizes()`: 各状態 $v$ の $|\operatorname{endpos}(v)|$（$v\ge1$ で有効）. $T$ の出現回数は、根から $T$ を読んで着いた状態の値. $O(|S|)$.

```cpp title="suffix_automaton.cpp"
struct suffix_automaton {
  struct state {
    int len = 0, link = -1;
    bool is_clone = false;
    array<int, 26> next;
    state() { next.fill(-1); }
  };

  vector<state> st;
  int last = 0;

  suffix_automaton() : st(1) {}

  void extend(char ch) {
    int c = ch - 'a';
    int cur = st.size();  // 今回初めて現れる接尾辞をまとめる状態
    st.emplace_back();
    st[cur].len = st[last].len + 1;
    int p = last;
    while (p != -1 && st[p].next[c] == -1) {
      st[p].next[c] = cur;
      p = st[p].link;
    }
    if (p == -1) {
      st[cur].link = 0;
    } else {
      int q = st[p].next[c];
      if (st[p].len + 1 == st[q].len) {
        st[cur].link = q;
      } else {
        // q の文字列のうち長さ len(p) + 1 以下のものを clone に移す
        int clone = st.size();
        st.push_back(st[q]);
        st[clone].len = st[p].len + 1;
        st[clone].is_clone = true;
        while (p != -1 && st[p].next[c] == q) {
          st[p].next[c] = clone;
          p = st[p].link;
        }
        st[q].link = clone;
        st[cur].link = clone;
      }
    }
    last = cur;
  }

  void build(const string &s) {
    for (char c : s) extend(c);
  }

  bool contains(const string &t) const {
    int v = 0;
    for (char ch : t) {
      v = st[v].next[ch - 'a'];
      if (v == -1) return false;
    }
    return true;
  }

  long long count_distinct() const {
    long long res = 0;
    for (int v = 1; v < (int)st.size(); v++) res += st[v].len - st[st[v].link].len;
    return res;
  }

  // cnt[v] = |endpos(v)| (v >= 1)
  vector<int> endpos_sizes() const {
    int m = st.size(), n = st[last].len;
    vector<int> bucket(n + 1, 0), order(m), cnt(m, 0);
    for (int v = 0; v < m; v++) bucket[st[v].len]++;
    for (int i = 1; i <= n; i++) bucket[i] += bucket[i - 1];
    for (int v = m - 1; v >= 0; v--) order[--bucket[st[v].len]] = v;  // len の昇順
    for (int v = 1; v < m; v++) cnt[v] = st[v].is_clone ? 0 : 1;
    for (int i = m - 1; i > 0; i--) {
      int v = order[i];
      cnt[st[v].link] += cnt[v];
    }
    return cnt;
  }
};
```
