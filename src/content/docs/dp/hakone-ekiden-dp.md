---
title: "箱根駅伝 DP"
sidebar:
  order: 3
---
## 1. 概要

:::note[問題]
正整数 $n$ が与えられる. $0,1,\ldots,n-1$ の順列 $p$ を考える.
各 $k$ について、$p_k$ と $k$ の大小関係、$p^{-1}_k$ と $k$ の大小関係のうち、許されるものがそれぞれ与えられる. 全ての条件を満たす順列の個数を求めよ.
:::

$p_k$ は「位置 $k$ に書かれた値」、$p^{-1}_k$ は「値 $k$ が書かれた位置」である.
例えば $p=(2,3,1,0)$ では、位置 $2$ にある値は $1$、値 $2$ がある位置は $0$ なので、$p_2=1$、$p^{-1}_2=0$ である.

順列を位置の順に決めると、次に使える値を覚えるために、使用済みの値の集合を持ちたくなる.
箱根駅伝 DP では **位置 $k$ と値 $k$ を同時に追加する**. 大小関係だけが条件なら、未使用の値の個数だけで遷移でき、$O(n^2)$ 時間、$O(n)$ 空間で数えられる.

## 2. 前提知識

- 順列と逆順列
- 場合の数を数える DP

## 3. 順列を盤面に描く

### 3.1. 行が位置、列が値

$n\times n$ の盤面で、$p_i=v$ をマス $(i,v)$ に ● を置くことで表す. 行番号は上から、列番号は左から $0,1,\ldots,n-1$ とする.

- 各位置に値が 1 つあるので、各行に ● が 1 個ある.
- 各値がちょうど 1 回現れるので、各列に ● が 1 個ある.

行と列を二部グラフの頂点、● を辺とみなすと、順列は完全マッチングに対応する.

### 3.2. 正方形を 1 行・1 列ずつ広げる

$p=(2,3,1,0)$ を例に、左上の $k\times k$ の正方形だけを見る. 正方形を広げるたびに、**新しく見えるマスに置く ● だけを決める**. 一度見たマスには後から ● を置かない.

<svg viewBox="0 0 504 206" width="504" class="geo-figure" role="img" aria-label="順列 (2,3,1,0) を左上から見る。2 行 2 列では丸がなく、3 行 3 列では (0,2) と (2,1) に丸がある。4 行 4 列では (1,3) と (3,0) にも丸が入る。">
  <defs>
    <g id="ek-board" fill="currentColor" text-anchor="middle" font-size="13">
      <path d="M0 0H120V120H0Z M30 0V120 M60 0V120 M90 0V120 M0 30H120 M0 60H120 M0 90H120" stroke="currentColor" opacity=".42" fill="none"/>
      <text x="15" y="-7">0</text><text x="45" y="-7">1</text><text x="75" y="-7">2</text><text x="105" y="-7">3</text>
      <text x="-12" y="20">0</text><text x="-12" y="50">1</text><text x="-12" y="80">2</text><text x="-12" y="110">3</text>
    </g>
  </defs>
  <g font-size="15" text-anchor="middle" fill="currentColor">
    <g transform="translate(30 52)">
      <text x="60" y="-33">k = 2</text>
      <use href="#ek-board"/>
      <rect width="60" height="60" class="geo-accent geo-accent-fill" stroke-width="2"/>
      <text x="60" y="143">空き 2 行・2 列</text>
    </g>
    <g transform="translate(198 52)">
      <text x="60" y="-33">k = 3</text>
      <use href="#ek-board"/>
      <rect width="90" height="90" class="geo-accent geo-accent-fill" stroke-width="2"/>
      <circle cx="75" cy="15" r="7"/><circle cx="45" cy="75" r="7"/>
      <text x="60" y="143">空き 1 行・1 列</text>
    </g>
    <g transform="translate(366 52)">
      <text x="60" y="-33">k = 4</text>
      <use href="#ek-board"/>
      <rect width="120" height="120" class="geo-accent geo-accent-fill" stroke-width="2"/>
      <circle cx="75" cy="15" r="7"/><circle cx="45" cy="75" r="7"/>
      <circle cx="105" cy="45" r="7"/><circle cx="15" cy="105" r="7"/>
      <text x="60" y="143">空き 0 行・0 列</text>
    </g>
  </g>
</svg>

$k=2$ では位置 $0,1$ に入る値はまだ見えない. ただし、列 $0,1$ には ● を置かなかったので、$p_0,p_1$ はどちらも $2$ 以上だと分かる.

$k=3$ まで広げると、新しい行 $2$ の列 $1$ に ● が現れ、$p_2=1$ が決まる. 同時に、新しい列 $2$ の行 $0$ に ● が現れ、$p^{-1}_2=0$ が決まる. 空いているのは行 $1$ と列 $0$ だけになる.

### 3.3. 空きの個数だけでよい理由

$k\times k$ の正方形に ● が $t$ 個あれば、使った行と列はそれぞれ $t$ 本である. したがって空き行と空き列は常に同じ本数 $j=k-t$ になる.

:::note[主張 3.1]
添字 $0,\ldots,k-1$ の条件を満たした配置から順列を完成させる方法の数は、$k$ と $j$ だけで決まる.
:::

<details><summary>証明</summary>

空き行 $i$ に今後置く ● の列 $v$ は必ず $v\ge k>i$ なので、行 $i$ の条件 $p_i>i$ は既に判定できる. 同様に、空き列 $v$ では $p^{-1}_v>v$ が確定している.

新しい列 $v\ge k$ から見れば、どの空き行 $i$ を選んでも $p^{-1}_v=i<v$ になる. 新しい行から見ても、どの空き列を選ぶかで大小関係は変わらない.

空きの本数が等しい 2 配置の間で、空き行同士、空き列同士にそれぞれ一対一の対応を付ける. 以後の ● の置き場所を対応に従って移せば、完成方法も一対一に対応する.

</details>

例えば空き列が $0,1$ のとき、行 $2$ がどちらを選んでも $p_2<2$ を満たす. **遷移先は同じでも、選び方は 2 通りと数える**.

## 4. 空き行・空き列の個数で数える

### 4.1. 状態

$dp[k][j]$ を、左上の $k\times k$ のマスを決め、添字 $k$ 未満の条件を全て満たし、空き行と空き列が $j$ 本ずつある配置の数とする. 空の盤面から始めるので $dp[0][0]=1$ である.

### 4.2. 新しい行と列への 5 通りの置き方

$k\times k$ から $(k+1)\times(k+1)$ に広げる. 新しく使えるのは行 $k$ と列 $k$ である.

マス $(k,k)$ に ● を置けば、新しい行と列が同時に埋まる. $(k,k)$ に置かない場合は、次の 2 つを独立に決める.

- 行 $k$ に ● を置くなら、空き列を 1 本選ぶので $j$ 通り. 置かなければ $p_k>k$ が確定する.
- 列 $k$ に ● を置くなら、空き行を 1 本選ぶので $j$ 通り. 置かなければ $p^{-1}_k>k$ が確定する.

図は $k=2$、$j=2$ から 1 行・1 列を追加する例である. 色付きのマスだけに ● を置ける.

<svg viewBox="0 0 500 142" width="500" class="geo-figure" role="img" aria-label="新しい行と列に丸を置く 5 通り。交点のみ、行のみ、列のみ、別々に 2 個、置かない。選び方は順に 1、2、2、4、1 通り。">
  <defs>
    <g id="ek-step">
      <path fill="var(--sl-color-accent)" fill-opacity=".15" d="M48 0H72V72H0V48H48Z"/>
      <path fill="none" stroke="currentColor" opacity=".6" d="M0 0H72V72H0Z M24 0V72 M48 0V72 M0 24H72 M0 48H72"/>
    </g>
  </defs>
  <g fill="currentColor" text-anchor="middle" font-size="14">
    <g transform="translate(14 34)">
      <text x="36" y="-13">交点</text><use href="#ek-step"/>
      <circle cx="60" cy="60" r="6"/><text x="36" y="96">1 通り</text>
    </g>
    <g transform="translate(114 34)">
      <text x="36" y="-13">行だけ</text><use href="#ek-step"/>
      <circle cx="36" cy="60" r="6"/><text x="36" y="96">2 通り</text>
    </g>
    <g transform="translate(214 34)">
      <text x="36" y="-13">列だけ</text><use href="#ek-step"/>
      <circle cx="60" cy="12" r="6"/><text x="36" y="96">2 通り</text>
    </g>
    <g transform="translate(314 34)">
      <text x="36" y="-13">別々に 2 個</text><use href="#ek-step"/>
      <circle cx="36" cy="60" r="6"/><circle cx="60" cy="12" r="6"/><text x="36" y="96">4 通り</text>
    </g>
    <g transform="translate(414 34)">
      <text x="36" y="-13">置かない</text><use href="#ek-step"/>
      <text x="36" y="96">1 通り</text>
    </g>
  </g>
</svg>

新しく置く ● の個数を $a$ とすると、行が 1 本増えて $a$ 本埋まるので、次の空き行数は **$j'=j+1-a$** である. 空き列数も同じ式で求まる.

| 置き方 | $p_k$ | $p^{-1}_k$ | $j'$ | 通り数 |
| --- | --- | --- | --- | --- |
| 交点 $(k,k)$ | $=k$ | $=k$ | $j$ | $1$ |
| 行だけ | $<k$ | $>k$ | $j$ | $j$ |
| 列だけ | $>k$ | $<k$ | $j$ | $j$ |
| 別々に 2 個 | $<k$ | $<k$ | $j-1$ | $j^2$ |
| 置かない | $>k$ | $>k$ | $j+1$ | $1$ |

「別々に 2 個」では、行 $k$ に対して空き列を選び、列 $k$ に対して空き行を選ぶ. 選ぶ対象が列と行で異なるので、空き列を 1 本使った後も空き行は $j$ 本ある. よって $j\times j=j^2$ 通りである.

### 4.3. 条件に合う遷移を足す

表の各行について、$p_k$ と $p^{-1}_k$ の両方が許された大小関係を満たす場合に限り、通り数を $c$ として

$$
dp[k+1][j']\mathrel{+}=c\cdot dp[k][j]
$$

と更新する. $j=0$ では「交点」と「置かない」だけが使える.

例えば $p_k\ne k$ を全ての $k$ に課すと「交点」が使えない. $n=3$ なら、空き行を埋めるために必要な列が足りない配置（$j>n-k$）を省くと次のようになる.

| $k$ | $dp[k][0]$ | $dp[k][1]$ | 理由 |
| --- | --- | --- | --- |
| 0 | 1 | 0 | 空の盤面 |
| 1 | 0 | 1 | 交点に置けないので 1 行・1 列が空く |
| 2 | 1 | 2 | 2 個置くと空き 0、行だけ・列だけなら空き 1 |
| 3 | 2 | 0 | 空き 1 の各配置から 2 個置く |

完成する順列は $(1,2,0)$ と $(2,0,1)$ である. 一般にも、全行・全列が埋まった **$dp[n][0]$** が答えになる. 各マス $(i,v)$ を決める時点は $k=\max(i,v)$ の 1 回だけなので、同じ順列を重複して数えない.

各 $k$ で $j=0,\ldots,k$ を調べ、各状態から高々 5 通りの更新を行うので $O(n^2)$ 時間かかる. 配列は $k$ と $k+1$ の 2 段分だけでよく、$O(n)$ 空間で済む.

:::caution
$p_i\ne i+1$ のように、相手の添字まで指定する条件には注意が必要である. 列 $i+1$ に ● を置くとき、行 $i$ が空いているかは $j$ だけでは分からない.
:::

## 5. 位置と値の差を境界ごとに数える

:::note[問題]
1 章の条件を満たす順列 $p$ の個数を、$\sum_i |p_i-i|$ の値ごとに求めよ.
:::

空き行の番号を忘れると、列 $v$ に ● を置くときに行番号 $i$ を使って $|v-i|$ を計算できない. そこで、**行と列の片方だけが盤面に入っている間、1 ずつ加算する**.

例えば $p=(2,3,1,0)$ のマス $(0,2)$ を考える. 行 $0$ は $k=1$ で盤面に入り、列 $2$ は $k=3$ で盤面に入る. 行 $0$ が空いているのは $k=1,2$ の 2 回で、ちょうど $|2-0|$ に等しい.

| 正方形の大きさ $k$ | 空き行 | 空き列 | 加算量 |
| --- | --- | --- | --- |
| 1 | $0$ | $0$ | 2 |
| 2 | $0,1$ | $0,1$ | 4 |
| 3 | $1$ | $0$ | 2 |
| 4 | なし | なし | 0 |

合計は $2+4+2+0=8$ で、$|2-0|+|3-1|+|1-2|+|0-3|=8$ と一致する.

:::note[主張 5.1]
完成した順列 $p$ の左上 $k\times k$ にある空き行の本数を $j_k$ とすると、

$$
\sum_{i=0}^{n-1}|p_i-i|=\sum_{k=1}^n 2j_k.
$$
:::

<details><summary>証明</summary>

マス $(i,v)$ に置かれる ● は、$\min(i,v)<k\le\max(i,v)$ の間だけ空き行または空き列を 1 本生む. 該当する $k$ は $|i-v|$ 個ある. 全ての ● について足すと左辺になり、各 $k$ で空き行と空き列を合わせて数えると右辺になる.

</details>

累積和 $s$ を状態に加え、4.2 節の表の遷移先 $j'$ と通り数 $c$ を使って

$$
dp[k+1][j'][s+2j']\mathrel{+}=c\cdot dp[k][j][s]
$$

と更新する. 正方形を広げた後の空きを数えるので、加算量は $2j'$ である. 和が $S$ 以下の範囲を求める場合、$O(n^2(S+1))$ 時間、$O(n(S+1))$ 空間で済む.

## 6. 参考資料

- [けんちょんの競プロ精進記録 — AOJ 2439 箱根駅伝](https://drken1215.hatenablog.com/entry/2019/10/05/173700)（名前の由来、完全マッチングと遷移）
- [けんちょんの競プロ精進記録 — 箱根駅伝 DP の記事一覧](https://drken1215.hatenablog.com/archive/category/%E7%AE%B1%E6%A0%B9%E9%A7%85%E4%BC%9DDP)
- [ARMERIA — ABC134 F - Permutation Oddness](https://betrue12.hateblo.jp/entry/2019/07/24/015109)（状態の圧縮と位置の差の加算）

## 7. コード

### 7.1. 大小関係を指定した順列の個数（4 章）

- `hakone_ekiden_dp(maskL, maskR)[0]` は条件を満たす順列の個数を $998244353$ で割った余りを返す.
- `maskL[k]` は行 $k$ の条件（$p_k$ と $k$ の比較）、`maskR[k]` は列 $k$ の条件（$p^{-1}_k$ と $k$ の比較）を表す.
- 小さい場合は `LT`、等しい場合は `EQ`、大きい場合は `GT` を使い、許す条件をビット OR で結ぶ. 制約がない場合は `LT | EQ | GT` を指定する.

```cpp title="hakone-ekiden-dp.cpp"
using mint = modint998244353;
constexpr int LT = 1, EQ = 2, GT = 4;

vector<mint> hakone_ekiden_dp(const vector<int>& maskL, const vector<int>& maskR) {
    int n = maskL.size();
    vector<mint> dp(n + 1);
    dp[0] = 1;
    for (int k = 0; k < n; ++k) {
        int L = maskL[k], R = maskR[k];
        vector<mint> nx(n + 1);
        for (int j = 0; j <= k; ++j) {
            mint v = dp[j];
            if ((L & EQ) && (R & EQ)) nx[j] += v;                     // 交点
            if ((L & LT) && (R & GT)) nx[j] += v * j;                 // 行だけ
            if ((L & GT) && (R & LT)) nx[j] += v * j;                 // 列だけ
            if ((L & LT) && (R & LT) && j > 0) nx[j - 1] += v * j * j; // 別々に 2 個
            if ((L & GT) && (R & GT)) nx[j + 1] += v;                 // 置かない
        }
        dp.swap(nx);
    }
    return dp;
}
```

例えば、全ての $k$ で $p_k\ne k$ を課す場合は次のように書ける.

```cpp title="derangement.cpp"
vector<int> L(n, LT | GT), R(n, LT | GT);
mint ans = hakone_ekiden_dp(L, R)[0];
```

### 7.2. 位置と値の差の合計ごとの個数（5 章）

- `hakone_by_sum(maskL, maskR, S)` は和 $s=0,\ldots,S$ ごとの個数を $998244353$ で割った余りの配列を返す.
- `mint`、`LT`、`EQ`、`GT` は 7.1 節の定義を使う. `add(to, ways)` の `to` は遷移先の空き行数 $j'$、`ways` は通り数 $c$ である.

```cpp title="hakone-by-sum.cpp"
vector<mint> hakone_by_sum(const vector<int>& maskL, const vector<int>& maskR, int S) {
    int n = maskL.size();
    vector dp(n + 1, vector<mint>(S + 1));
    dp[0][0] = 1;
    for (int k = 0; k < n; ++k) {
        int L = maskL[k], R = maskR[k];
        vector nx(n + 1, vector<mint>(S + 1));
        for (int j = 0; j <= k; ++j) {
            auto add = [&](int to, mint ways) {
                for (int s = 0; s + 2 * to <= S; ++s) {
                    nx[to][s + 2 * to] += dp[j][s] * ways;
                }
            };
            if ((L & EQ) && (R & EQ)) add(j, 1);
            if ((L & LT) && (R & GT)) add(j, j);
            if ((L & GT) && (R & LT)) add(j, j);
            if ((L & LT) && (R & LT) && j > 0) add(j - 1, mint(j) * j);
            if ((L & GT) && (R & GT)) add(j + 1, 1);
        }
        dp.swap(nx);
    }
    return dp[0];
}
```
