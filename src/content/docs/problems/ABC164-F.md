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

## 未確定のマスを埋める

行全体を固定しなかった行番号を `rows` に、列全体を固定しなかった列番号を `cols` に並べる. 行数を $H$、列数を $W$ とすると、未確定のマスは `rows` と `cols` の交点にある $H\times W$ マスである. $H=0$ または $W=0$ なら埋めるマスはない.

### $H=1$ または $W=1$ のとき

**未確定のマスが 1 個しかない行・列の条件を優先する.**

$H=1$ のとき、`rows` に入っている行番号を $i$ とする. `cols` に入っている各列 $j$ には、未確定のマスが $(i,j)$ しかない. そこで、列 $j$ の条件をすでに満たしているか調べる.

- 列 $j$ に $v_j$ があるなら、$(i,j)$ には行 $i$ の条件を満たすように $u_i$ を書く.
- 列 $j$ に $v_j$ がないなら、列 $j$ の条件を満たすために $(i,j)$ に $v_j$ を書くしかない.

$W=1$ のとき、`cols` に入っている列番号を $j$ とする. 今度は `rows` に入っている各行 $i$ の条件をすでに満たしているか調べる.

- 行 $i$ に $u_i$ があるなら、$(i,j)$ には列 $j$ の条件を満たすように $v_j$ を書く.
- 行 $i$ に $u_i$ がないなら、行 $i$ の条件を満たすために $(i,j)$ に $u_i$ を書くしかない.

$H=W=1$ のときは $H=1$ の手順を使う.

### $H\ge 2$ かつ $W\ge 2$ のとき

未確定の行・列の条件は「$0$ が少なくとも 1 個ある」か「$1$ が少なくとも 1 個ある」のどちらかである. 各行・各列に $0,1$ が少なくとも 1 個ずつあれば、どちらの条件も満たせる.

そこで、未確定のマスだけを取り出して**市松模様**に埋める. `A[rows[i]][cols[j]]` に `(i + j) % 2` を書けば、縦にも横にも $0,1$ が交互に並ぶ. 元の行番号・列番号は連続するとは限らないので、`rows` と `cols` の添字を使う.

## 答えの確認

64 ビット分の行列を合成した後、全行・全列の AND または OR を計算し直す. 目標と異なる行・列があれば $-1$ を出力する.

<details><summary>証明</summary>

固定値が交点で食い違えば解はない. 固定値に矛盾がなく、未確定のマスがなければ、候補は 1 通りしかない.

$H=1$ のとき、各列の条件は必ず満たせる. 行 $i$ の条件を満たせなかったとすると、$u_i$ を自由に書けるマスが 1 個もなかったことになる. 行 $i$ の全マスが $1-u_i$ に強制されるため、解はない. $W=1$ の場合も行と列を入れ替えて同様に示せる.

$H,W\ge 2$ なら市松模様で未確定の全行・全列の条件を満たせる. よって解が存在する限り各ビットの構築は成功し、合成した行列も条件を満たす.

</details>

## コード

`A[i][j]` はマス $(i,j)$ の第 $b$ ビットを表し（`bit` が $b$）、未確定なら `-1` とする. $H=1$ または $W=1$ の場合は、列または行を走査して目標値が見つかれば `ok` を `true` にする.

`A[i][j]` が $1$ なら `ans[i][j]` の第 $b$ ビットを立てる. 固定した行の値を列の値で上書きしても、矛盾があれば最後に `row` と `col` を $U_i,V_i$ と比較するときに検出できる.

時間計算量は $O(64N^2)$、空間計算量は $O(N^2)$.

```cpp title="ABC164-F.cpp"
int main() {
  int N;
  cin >> N;

  vector<int> S(N), T(N);
  vector<ull> U(N), V(N);

  for (auto& x : S) cin >> x;
  for (auto& x : T) cin >> x;
  for (auto& x : U) cin >> x;
  for (auto& x : V) cin >> x;

  vector<vector<ull>> ans(N, vector<ull>(N, 0));
  for (int bit = 0; bit < 64; bit++) {
    vector<int> u(N), v(N);

    for (int i = 0; i < N; i++) {
      u[i] = (U[i] >> bit) & 1ULL;
      v[i] = (V[i] >> bit) & 1ULL;
    }

    vector<vector<int>> A(N, vector<int>(N, -1));
    vector<int> rows, cols;

    // 矛盾が生じても最後に確認するので ok

    // 確定する項: 論理積 -> 1, 論理和 -> 0
    // 確定する行を埋める
    for (int i = 0; i < N; i++) {
      if (S[i] != u[i]) {
        for (int j = 0; j < N; j++) {
          A[i][j] = u[i];
        }
      } else {
        rows.push_back(i);
      }
    }

    // 確定する列を埋める
    for (int j = 0; j < N; j++) {
      if (T[j] != v[j]) {
        for (int i = 0; i < N; i++) {
          A[i][j] = v[j];
        }
      } else {
        cols.push_back(j);
      }
    }

    // 未確定の項
    // 論理積 -> 0, 論理和 -> 1: 少なくとも一つの項がこれになっていたらいい

    int H = rows.size(), W = cols.size();
    if (H == 0 || W == 0) {
      // 全て確認済み
    } else if (H == 1) {
      int i = rows[0];

      for (int j : cols) {
        // 列の条件をすでに満たしているか
        bool ok = false;

        for (int k = 0; k < N; k++) {
          if (A[k][j] == v[j]) ok = true;
        }

        if (ok)
          A[i][j] = u[i];
        else
          A[i][j] = v[j];
      }
    } else if (W == 1) {
      int j = cols[0];

      for (int i : rows) {
        // 行の条件をすでに満たしているか
        bool ok = false;

        for (int k = 0; k < N; k++) {
          if (A[i][k] == u[i]) ok = true;
        }

        if (ok)
          A[i][j] = v[j];
        else
          A[i][j] = u[i];
      }
    } else {
      // 各行, 各列が 0,1 をそれぞれ少なくとも一つ持てばいい
      for (int i = 0; i < H; i++) {
        for (int j = 0; j < W; j++) {
          A[rows[i]][cols[j]] = (i + j) % 2;
        }
      }
    }

    // 答えに bit 番目を反映
    for (int i = 0; i < N; i++) {
      for (int j = 0; j < N; j++) {
        if (A[i][j] == 1) {
          ans[i][j] |= 1ULL << bit;
        }
      }
    }
  }

  // 問題文の条件を満たすか確認
  for (int i = 0; i < N; i++) {
    ull row = ans[i][0];
    ull col = ans[0][i];

    for (int j = 1; j < N; j++) {
      if (S[i] == 0)
        row &= ans[i][j];
      else
        row |= ans[i][j];

      if (T[i] == 0)
        col &= ans[j][i];
      else
        col |= ans[j][i];
    }

    if (row != U[i] || col != V[i]) {
      cout << -1 << '\n';
      return 0;
    }
  }

  for (int i = 0; i < N; i++) {
    for (int j = 0; j < N; j++) {
      cout << ans[i][j] << " \n"[j == N - 1];
    }
  }
}
```
