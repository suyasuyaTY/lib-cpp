---
title: ABC348 G - Max (Sum - Max)
description: anti-Monge 性、Monotone Minima、SMAWK、永続セグメント木
problem: https://atcoder.jp/contests/abc348/tasks/abc348_g
problemCategory: matrix
status: unverified
uses: [optimization/monge-matrix, optimization/monotone-minima, optimization/smawk, data-structure/persistent-segment-tree]
---

:::note[問題]
$N$ 個の整数の組 $(A_i,B_i)$ が与えられる. 各 $k=1,\dots,N$ について、ちょうど $k$ 個の添字からなる集合 $S$ を選んだときの

$$
\sum_{i\in S}A_i-\max_{i\in S}B_i
$$

の最大値を求めよ.

$1\le N\le 2\times 10^5$、$|A_i|\le 10^9$、$|B_i|\le 2\times 10^{14}$.
:::

## 最大の $B$ を担当する要素を決める

組を $B$ の昇順に並べ、$1$ から番号を振り直す. $B$ が等しい組の順序は任意でよい.

選んだ添字の最大値を $i$ に固定する. 添字 $i$ を必ず選ぶので、引く値は $B_i$ に決まる. あとは $A_1,\dots,A_{i-1}$ から大きい順に $k-1$ 個選べばよい.

$A_1,\dots,A_r$ の上位 $t$ 個の和を $T(r,t)$ とし、$T(r,0)=0$ とする. 選ぶ個数 $k$ を行、最大添字 $i$ を列とする行列

$$
F(k,i)=A_i-B_i+T(i-1,k-1)\qquad(k\le i)
$$

を考える. 求めたい答えは各行の最大値である.

入力例 1 では、ソート後の組は $(4,1),(3,2),(5,6)$ となる.

| $k$ | $i=1$ | $i=2$ | $i=3$ |
| --- | ---: | ---: | ---: |
| $1$ | **3** | 1 | −1 |
| $2$ | — | **5** | 3 |
| $3$ | — | — | **6** |

例えば $k=2$ で $i=3$ にすると、$A_3=5$ を使えるが $B_3=6$ を引くので $5-6+4=3$ になる. $i=2$ なら $3-2+4=5$ である.

## 選ぶ個数を増やすとどの列が有利になるか

列 $i$ を固定して、選ぶ個数を $k$ から $k+1$ に増やす. $A_i-B_i$ は変化しないので、得点の増分は

$$
F(k+1,i)-F(k,i)=T(i-1,k)-T(i-1,k-1)
$$

となる. 増分は $A_1,\dots,A_{i-1}$ の中で **$k$ 番目に大きい値**である.

$i<j$ なら列 $j$ では $A_i,\dots,A_{j-1}$ も候補になる. 候補が増えても $k$ 番目に大きい値は下がらないので、$k+1\le i<j$ について

$$
F(k+1,i)-F(k,i)\le F(k+1,j)-F(k,j)
$$

が成り立つ. つまり、選ぶ個数を増やすほど列 $j$ は列 $i$ に対して有利になるか、差が変わらない.

増分の不等式を足すと、$k<l\le i<j$ について

$$
F(k,i)+F(l,j)\ge F(k,j)+F(l,i)
$$

を得る. 有効な成分だけからなる長方形では **anti-Monge 性**が成り立つ.

## 選べない列をどう埋めるか

各行の最左の最大列が広義単調増加すれば [Monotone Minima](../../optimization/monotone-minima/) が使える. さらに任意の部分行列でも単調性が成り立てば、[SMAWK](../../optimization/smawk/) で成分の評価回数を $O(N\log N)$ から $O(N)$ に減らせる.

ここで $i<k$ の成分をすべて同じ値 $-\infty$ にすると、部分行列で単調性が壊れる場合がある. 入力例 1 で行 $2,3$ と列 $1,2$ を抜き出すと

$$
\begin{pmatrix}
-\infty & 5\\
-\infty & -\infty
\end{pmatrix}
$$

となり、最左の最大列が $2$ から $1$ に戻ってしまう.

そこで **無効な列同士でも列番号が大きい方を優先する**. $L=2^{61}-1$ として

$$
G(k,i)=
\begin{cases}
F(k,i) & (k\le i),\\
-L+i & (i<k)
\end{cases}
$$

とおく. 有効な得点の絶対値は $4\times 10^{14}$ 以下なので、無効な列が行全体の最大値をとることはない.

<span id="property-1"></span>

:::note[性質 1]
$G$ は行最大値について Totally Monotone である.
:::

<details><summary>証明</summary>

[Monge 行列 性質 4](../../optimization/monge-matrix/#property-4) を $-G$ に適用する. $k<l,\ i<j$ のとき、$G(k,i)<G(k,j)$ なら $G(l,i)<G(l,j)$ となることを示せばよい.

- $l\le i$ なら 4 成分とも有効である. anti-Monge 性より $G(l,j)-G(l,i)\ge G(k,j)-G(k,i)>0$ となる.
- $i<l\le j$ なら行 $l$ では列 $i$ だけが無効なので列 $j$ が勝つ.
- $j<l$ なら $-L+i<-L+j$ なので列 $j$ が勝つ.

</details>

## 上位和を永続セグメント木で求める

$A$ の値を昇順に座標圧縮し、各区間に値の出現回数と総和を持つ. $A_1,\dots,A_r$ を挿入した時点の根を `root[r]` として保存する. 同じ値を複数回挿入した場合は同じ葉の個数を増やす.

$T(r,t)$ を求めるには `root[r]` から降りる. 大きい値を持つ右の子の個数を $c$ とする.

- $t\le c$ なら右の子で上位 $t$ 個の和を求める.
- $t>c$ なら右の子の総和を加え、左の子で上位 $t-c$ 個の和を求める.

値 $a$ の葉では $ta$ を返す. 各段で降りる子は 1 つなので、行列の 1 成分を $O(\log N)$ 時間で評価できる.

ソートと永続セグメント木の構築に $O(N\log N)$ 時間かかる. SMAWK での比較と出力を合わせても成分の評価は $O(N)$ 回なので、全体で **時間・空間ともに $O(N\log N)$** となる.

## コード

`smawk` の行番号と列番号は $0$ 始まりなので、行 `k` は $k+1$ 個選ぶ場合、列 `i` はソート後の `a[i]` を必ず選ぶ場合に対応する. `root[i]` は添字 $[0,i)$ の値を持つため、追加で選ぶ個数は `k` でよい. `greater{}` で最大値を探す.

```cpp title="abc348_g.cpp"
template <class F, class Compare = less<>>
vector<int> smawk(int n, int m, F value, Compare better = {}) {
    assert(n >= 1 && m >= 1);
    vector<int> ans(n);
    auto solve = [&](auto &&self, const vector<int> &rows, const vector<int> &cols) -> void {
        int h = rows.size();
        if (!h) return;
        vector<int> s, odd;
        for (int b : cols) {
            while (!s.empty()) {
                int i = rows[s.size() - 1];
                if (!better(value(i, b), value(i, s.back()))) break;
                s.pop_back();
            }
            if ((int)s.size() < h) s.push_back(b);
        }
        for (int k = 1; k < h; k += 2) odd.push_back(rows[k]);
        self(self, odd, s);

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
    solve(solve, rows, cols);
    return ans;
}

struct Node {
    ll sum = 0;
    int cnt = 0, left = 0, right = 0;
};

int main() {
    cin.tie(nullptr);
    ios::sync_with_stdio(false);

    int n;
    cin >> n;
    vector<pair<ll, ll>> a(n);
    vector<ll> xs;
    for (auto &[x, y] : a) {
        cin >> x >> y;
        xs.push_back(x);
    }
    ranges::sort(a, {}, &pair<ll, ll>::second);
    ranges::sort(xs);
    xs.erase(ranges::unique(xs).begin(), xs.end());
    int m = xs.size();

    vector<Node> seg(1);
    seg.reserve(1 + n * (1 + bit_width((unsigned)m - 1)));
    auto insert = [&](auto &&self, int v, int l, int r, int p) -> int {
        int u = seg.size();
        seg.push_back(seg[v]);
        seg[u].sum += xs[p];
        ++seg[u].cnt;
        if (r - l == 1) return u;
        int h = midpoint(l, r);
        if (p < h) seg[u].left = self(self, seg[v].left, l, h, p);
        else seg[u].right = self(self, seg[v].right, h, r, p);
        return u;
    };
    vector<int> root(n + 1);
    for (int i = 0; i < n; ++i) {
        int p = ranges::lower_bound(xs, a[i].first) - xs.begin();
        root[i+1] = insert(insert, root[i], 0, m, p);
    }

    auto top_sum = [&](int v, int t) -> ll {
        int l = 0, r = m;
        ll sum = 0;
        while (t && r - l > 1) {
            int h = midpoint(l, r), w = seg[v].right;
            if (t <= seg[w].cnt) {
                v = w;
                l = h;
            } else {
                sum += seg[w].sum;
                t -= seg[w].cnt;
                v = seg[v].left;
                r = h;
            }
        }
        return sum + xs[l] * t;
    };
    auto value = [&](int k, int i) -> ll {
        if (i < k) return -LINF + i + 1;
        return a[i].first - a[i].second + top_sum(root[i], k);
    };
    auto best = smawk(n, n, value, greater{});
    for (int k = 0; k < n; ++k) cout << value(k, best[k]) << '\n';
}
```
