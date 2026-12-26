---
title: "行列"
category: calculation
tags: [線形代数]
sidebar:
  order: 6
---
## コード

```cpp title="matrix.cpp"
template <class T>
struct matrix {
  int h, w;
  vector<vector<T>> a;

  // 0 × 0 行列. O(1)
  matrix() : h(0), w(0) {}
  // h × w 行列（全要素 x）. O(hw)
  matrix(int h, int w, T x = T()) : h(h), w(w), a(h, vector<T>(w, x)) {}
  // vector<vector<T>> から構築. O(hw)
  matrix(const vector<vector<T>>& v) : h(v.size()), w(v.empty() ? 0 : v[0].size()), a(v) {}

  // n × n 単位行列. O(n^2)
  static matrix identity(int n) {
    matrix res(n, n);
    for (int i = 0; i < n; i++) res[i][i] = T(1);
    return res;
  }

  // 要素アクセス m[i][j]. O(1)
  vector<T>& operator[](int i) { return a[i]; }
  const vector<T>& operator[](int i) const { return a[i]; }

  // 加算. O(hw)
  matrix& operator+=(const matrix& b) {
    assert(h == b.h && w == b.w);
    for (int i = 0; i < h; i++)
      for (int j = 0; j < w; j++) a[i][j] += b[i][j];
    return *this;
  }
  // 減算. O(hw)
  matrix& operator-=(const matrix& b) {
    assert(h == b.h && w == b.w);
    for (int i = 0; i < h; i++)
      for (int j = 0; j < w; j++) a[i][j] -= b[i][j];
    return *this;
  }
  // (h × w) × (w × l) の積. O(hwl)
  matrix& operator*=(const matrix& b) {
    assert(w == b.h);
    matrix res(h, b.w);
    for (int i = 0; i < h; i++)
      for (int k = 0; k < w; k++)
        for (int j = 0; j < b.w; j++) res[i][j] += a[i][k] * b[k][j];
    return *this = std::move(res);
  }
  // スカラー倍. O(hw)
  matrix& operator*=(const T& x) {
    for (auto& r : a)
      for (auto& v : r) v *= x;
    return *this;
  }

  // 計算量は対応する複合代入と同じ
  friend matrix operator+(matrix l, const matrix& r) { l += r; return l; }
  friend matrix operator-(matrix l, const matrix& r) { l -= r; return l; }
  friend matrix operator*(matrix l, const matrix& r) { l *= r; return l; }
  friend matrix operator*(matrix l, const T& x) { l *= x; return l; }
  friend matrix operator*(const T& x, matrix r) { r *= x; return r; }

  // 行列 × ベクトル. O(hw)
  friend vector<T> operator*(const matrix& m, const vector<T>& v) {
    assert(m.w == (int)v.size());
    vector<T> res(m.h);
    for (int i = 0; i < m.h; i++)
      for (int j = 0; j < m.w; j++) res[i] += m[i][j] * v[j];
    return res;
  }

  // 累乗（正方行列のみ）. O(n^3 log k)
  matrix pow(long long k) const {
    assert(h == w && k >= 0);
    matrix res = identity(h), b = *this;
    while (k > 0) {
      if (k & 1) res *= b;
      k >>= 1;
      if (k) b *= b;
    }
    return res;
  }

  // 転置. O(hw)
  matrix transpose() const {
    matrix res(w, h);
    for (int i = 0; i < h; i++)
      for (int j = 0; j < w; j++) res[j][i] = a[i][j];
    return res;
  }

  // 以下は T が体（modint など）のとき

  // 行列式（正方行列のみ）. O(n^3)
  T det() const {
    assert(h == w);
    matrix b = *this;
    T res = 1;
    for (int c = 0; c < w; c++) {
      int p = c;
      while (p < h && b[p][c] == T(0)) p++;
      if (p == h) return T(0);
      if (p != c) swap(b[p], b[c]), res = -res;
      res *= b[c][c];
      T inv = T(1) / b[c][c];
      for (int i = c + 1; i < h; i++) {
        T f = b[i][c] * inv;
        if (f == T(0)) continue;
        for (int j = c; j < w; j++) b[i][j] -= f * b[c][j];
      }
    }
    return res;
  }

  // 階数. O(hw min(h, w))
  int rank() const {
    matrix b = *this;
    int r = 0;
    for (int c = 0; c < w && r < h; c++) {
      int p = r;
      while (p < h && b[p][c] == T(0)) p++;
      if (p == h) continue;
      swap(b[p], b[r]);
      T inv = T(1) / b[r][c];
      for (int i = r + 1; i < h; i++) {
        T f = b[i][c] * inv;
        if (f == T(0)) continue;
        for (int j = c; j < w; j++) b[i][j] -= f * b[r][j];
      }
      r++;
    }
    return r;
  }

  // 逆行列（正方行列のみ. 存在しなければ nullopt）. O(n^3)
  optional<matrix> inverse() const {
    assert(h == w);
    int n = h;
    matrix b(n, 2 * n);
    for (int i = 0; i < n; i++) {
      for (int j = 0; j < n; j++) b[i][j] = a[i][j];
      b[i][n + i] = T(1);
    }
    for (int c = 0; c < n; c++) {
      int p = c;
      while (p < n && b[p][c] == T(0)) p++;
      if (p == n) return nullopt;
      swap(b[p], b[c]);
      T inv = T(1) / b[c][c];
      for (int j = 0; j < 2 * n; j++) b[c][j] *= inv;
      for (int i = 0; i < n; i++) {
        if (i == c || b[i][c] == T(0)) continue;
        T f = b[i][c];
        for (int j = 0; j < 2 * n; j++) b[i][j] -= f * b[c][j];
      }
    }
    matrix res(n, n);
    for (int i = 0; i < n; i++)
      for (int j = 0; j < n; j++) res[i][j] = b[i][n + j];
    return res;
  }
};
```

- `matrix<T> m(h, w, x)`: $h \times w$ 行列（全要素 $x$）
- `matrix<T> m(v)`: `vector<vector<T>>` から構築
- `matrix<T>::identity(n)`: $n \times n$ 単位行列
- `m[i][j]`: 要素アクセス
- `+`, `-`, `*`（行列・スカラー・ベクトル）と `+=`, `-=`, `*=`
- `m.pow(k)`: $m^k$. $O(n^3 \log k)$
- `m.transpose()`: 転置
- `m.det()`: 行列式. $O(n^3)$
- `m.rank()`: 階数. $O(h w \min(h, w))$
- `m.inverse()`: 逆行列. 存在しなければ `nullopt`. $O(n^3)$

`det` / `rank` / `inverse` は `T` が体（`modint998244353` など）のときだけ使う.

### 使用例

```cpp
using mint = modint998244353;

// フィボナッチ数 F_n
matrix<mint> m({{1, 1}, {1, 0}});
mint fib = m.pow(n)[0][1];
```
