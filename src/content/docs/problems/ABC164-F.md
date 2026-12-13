---
title: ABC164 F - I hate Matrix Construction
problem: https://atcoder.jp/contests/abc164/tasks/abc164_f
problemCategory: bitwise
uses: [bitwise/basics]
---

:::info[問題]
長さ $N$ の列 $S,T,U,V$ が与えられる. $N\times N$ 行列 $A$ を 1 つ構築せよ.

- 第 $i$ 行について、$S_i=0$ なら AND、$S_i=1$ なら OR が $U_i$ に等しい.
- 第 $j$ 列について、$T_j=0$ なら AND、$T_j=1$ なら OR が $V_j$ に等しい.

構築できなければ $-1$ を出力せよ. $1\le N\le 500$、$S_i,T_j\in\{0,1\}$、$0\le U_i,V_j,A_{ij}<2^{64}$.
:::

## 1 ビットに絞る

AND と OR は桁をまたがず、各マスには任意の 64 ビット列を書ける. 第 $b$ ビットの目標を行ごとに $u_i$、列ごとに $v_j$ として、$0,1$ の行列を 64 回独立に作ればよい.

| 演算 | 目標 | 必要な条件 |
| --- | --- | --- |
| AND | $1$ | 全マスを $1$ に固定 |
| OR | $0$ | 全マスを $0$ に固定 |
| AND | $0$ | $0$ が少なくとも 1 個 |
| OR | $1$ | $1$ が少なくとも 1 個 |

行全体が固定される条件は $S_i\ne u_i$、列全体が固定される条件は $T_j\ne v_j$ である. 固定値が交点で食い違えば解はない.

## 未確定の長方形を埋める

全体を固定されなかった行の一覧を $R$、列の一覧を $C$ とする. 未確定のマスはちょうど $R\times C$ である. $H=|R|, W=|C|$ とおく.

**$H,W\ge 2$ なら市松模様にする.** 一覧の添字を $0$ 始まりとして、$(R_p,C_q)$ に $(p+q)\bmod 2$ を書く. 各行・各列に $0,1$ が両方現れるので、目標がどちらでもよい. 元の行番号や列番号で交互にすると、例えば $R=(0,2)$ では同じ偶奇の行が並んでしまう.

**$H=1$ なら列の条件を先に見る.** 唯一の行を $i$ とする. 各 $j\in C$ について、列 $j$ の固定済みのマスに $v_j$ がなければ、$(i,j)$ には必ず $v_j$ を書く. すでに $v_j$ があれば自由に選べるので、行 $i$ が欲しい $u_i$ を書く.

例えば行が $1$ を必要とし、3 列の要求がすべて $0$ だとする. うち 1 列だけ固定済みの $0$ を持つなら、自由な 1 マスに $1$ を書けばよい. 全列に機械的に $0$ を書くと行の条件を満たせない.

**$W=1$ なら行と列を入れ替える.** $H=W=1$ は $H=1$ の手順で処理できる. $H=0$ または $W=0$ なら書き込むマスはない.

最後に全行・全列の AND または OR を計算し直す. 目標と違えば $-1$ を出力する.

<details><summary>証明</summary>

固定されたマスはどの解でも同じ値をとる. $H,W\ge 2$ では市松模様で全条件が成立する. $H=1$ では列の要求を優先しても行 $i$ が満たせない場合、自由なマスは 1 つもなく、行 $i$ の全マスが $1-u_i$ に強制されている. よって解はない. $W=1$ でも同様であり、未確定のマスがなければ判定対象は唯一の候補である.

各ビットの構築が成功した場合、64 個の行列を合成すると全行・全列の演算結果が全桁で目標と一致する.

</details>

## コード

`a` は第 $b$ ビットの行列で、未確定を `-1` とする. `row` と `col` には固定済みのマスに目標値があるかを記録する. `ans` には検査を通ったビットを立てていく. 第 63 ビットも扱うので、入力と答えには `ull` を使う.

時間計算量は $O(64N^2)$、空間計算量は $O(N^2)$.

```cpp title="ABC164-F.cpp"
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<int> s(n), t(n);
    vector<ull> U(n), V(n);
    for (auto& x : s) cin >> x;
    for (auto& x : t) cin >> x;
    for (auto& x : U) cin >> x;
    for (auto& x : V) cin >> x;

    vector ans(n, vector<ull>(n));
    auto solve = [&](int b) -> bool {
        vector<int> u(n), v(n), R, C;
        for (int i = 0; i < n; ++i) {
            u[i] = (U[i] >> b) & 1;
            v[i] = (V[i] >> b) & 1;
            if (s[i] == u[i]) R.push_back(i);
            if (t[i] == v[i]) C.push_back(i);
        }

        vector a(n, vector<int>(n, -1));
        vector<int> row(n), col(n);
        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < n; ++j) {
                int& x = a[i][j];
                if (s[i] != u[i]) x = u[i];
                if (t[j] != v[j]) {
                    if (x != -1 && x != v[j]) return false;
                    x = v[j];
                }
                row[i] |= (x == u[i]);
                col[j] |= (x == v[j]);
            }
        }

        int h = R.size(), w = C.size();
        for (int p = 0; p < h; ++p) {
            for (int q = 0; q < w; ++q) {
                int i = R[p], j = C[q];
                if (h == 1) a[i][j] = col[j] ? u[i] : v[j];
                else if (w == 1) a[i][j] = row[i] ? v[j] : u[i];
                else a[i][j] = (p + q) % 2;
            }
        }

        for (int i = 0; i < n; ++i) {
            int x = 1 - s[i], y = 1 - t[i];
            for (int j = 0; j < n; ++j) {
                x = s[i] ? (x | a[i][j]) : (x & a[i][j]);
                y = t[i] ? (y | a[j][i]) : (y & a[j][i]);
            }
            if (x != u[i] || y != v[i]) return false;
        }
        for (int i = 0; i < n; ++i)
            for (int j = 0; j < n; ++j)
                ans[i][j] |= ull(a[i][j]) << b;
        return true;
    };

    for (int b = 0; b < 64; ++b) {
        if (!solve(b)) {
            cout << -1 << '\n';
            return 0;
        }
    }
    for (auto& r : ans)
        for (int j = 0; j < n; ++j)
            cout << r[j] << (j + 1 == n ? '\n' : ' ');
}
```
