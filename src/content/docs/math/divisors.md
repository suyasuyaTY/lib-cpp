---
title: "約数に関するライブラリ"
category: number-theory
tags: [素因数分解]
sidebar:
  order: 2
---
## 約数列挙

:::note[問題]
正整数 $N$ が与えられる。$N$ の約数をすべて昇順に列挙せよ。
:::

```cpp
vector<ll> enum_divisors(ll N) {
  vector<ll> res;
  for (ll i = 1; i * i <= N; ++i) {
    if (N % i == 0) {
      res.push_back(i);
      if (N / i != i) res.push_back(N / i);
    }
  }
  ranges::sort(res);
  return res;
}
```

## 連続する区間の整数の素因数分解

:::note[問題]
整数 $N, K$ $(1 \le K \le N)$ と $\sqrt{N}$ 以下の素数の一覧が与えられる。区間 $[1, K]$ と区間 $[N - K + 1, N]$ の各整数を素因数分解し、素因数ごとに指数の合計を求めよ。
:::

計算量: $O(K \log \log K )$

```cpp
vector<int> primes;  // sqrt(N)以下の素数
map<ll, ll> div;
// [0 ~ K]まで
vector<ll> A(K + 1);
ranges::iota(A, 0);
for (const int p : primes) {
  for (int k = p; k <= K; k += p) {
    while (A[k] % p == 0) {
      div[p] += 1;
      A[k] /= p;
    }
  }
}

// [L ~ N]まで
ll L = N - K + 1;
vector<ll> B(K);
ranges::iota(B, L);
for (const int p : primes) {
  // [L ~ N]の中で最小のpの倍数: p * ((L + p - 1) / p)
  for (ll k = p * ((L + p - 1) / p); k <= N; k += p) {
    while (B[k - L] % p == 0) {
      div[p] += 1;
      B[k - L] /= p;
    }
  }
}
for (const ll b : B) {
  if (b != 1)
    div[b] += 1;
}
```

## オイラー関数

:::note[問題]
正整数 $N$ が与えられる。$1, 2, \dots, N$ のうち $N$ と互いに素であるものの個数 $\phi(N)$ を求めよ。
:::

$\phi(N)$: $1, 2, \dots N$ のうち、 $N$ と互いに素であるものの個数

$N = p_1^{e_1} p_2^{e_2} \cdots p_K^{e_K}$ と素因数分解できるとき、
$$
\phi(N) = N \left(1 - \frac{1}{p_1} \right) \left(1 - \frac{1}{p_2} \right) \cdots \left(1 - \frac{1}{p_K} \right)
$$

## オイラーの定理

$n$ を自然数、 $a$ と $n$ を互いに素な正の整数とすると、 $a^{\phi(n)} \equiv 1 \pmod{n}$ が成り立つ。

+ その他の性質
  + $a^n \equiv 1 \pmod{M}$ となる最小の $n$: $\phi(M)$ の約数  [ABC222-G](https://atcoder.jp/contests/abc222/editorial/2750)

## 高速ゼータ変換・高速メビウス変換

### メビウス関数

メビウス関数 $\mu(n)$ とは、正の整数に対して $-1,0,1$ のいずれかを返す関数

+ $\mu(1) = 1$
+ $n$ がある素数 $p$ で $2$ 回以上割り切れる時: $\mu(n) = 0$
+  $n = p_1 \times p_2 \times \cdots \times p_K$ と素因数分解できるとき: $\mu(n) = (-1)^{K}$

エラトステネスの篩の中で同時に求められる。

$n = p_1^{e_1} \times p_2^{e_2} \cdots \times p_K^{e_K}$ と素因数分解できるとする。

$$
\sum_{d|n} \mu(d) = \sum_{k = 0}^{K} (-1)^k \binom{K}{k} = (1 - 1)^{K} = 0
$$

### 高速ゼータ変換

:::note[問題]
$f(1), f(2), \dots, f(N)$ が与えられる。すべての $n \le N$ について $F(n) = \sum_{n|i} f(i)$ を求めよ。
:::

$n > N$ のとき、 $f(n) = 0$ とする。

各素因数を軸にとった多次元累積和を高速ゼータ変換という。

$$
F(n) = \sum_{n|i} f(i)
$$

### 高速メビウス変換

:::note[問題]
$F(1), F(2), \dots, F(N)$ が与えられる。すべての $n \le N$ について $F(n) = \sum_{n|i} f(i)$ を満たす $f(n)$ を求めよ。
:::

$n > N$ のとき、 $F(n) = 0$ とする。

高速ゼータ変換の逆変換を高速メビウス変換という。メビウス関数をもちいて次のように求められる。

$$
F(n) = \sum_{n|i} \mu(\frac{i}{n}) f(i)
$$

## 線形篩

:::note[問題]
正整数 $N$ が与えられる. $1$ 以上 $N$ 以下の各整数について、素数かどうか、最小素因数、メビウス関数の値を求めよ. $1$ の最小素因数は便宜上 $1$ とする.
:::

$x = 2, \dots, N$ の順に、$x$ の最小素因数以下の素数 $p$ について $q = xp \le N$ を生成する. 合成数 $q$ は、$p$ を $q$ の最小素因数、$x = q/p$ としたときに一度だけ生成される. $p$ が $x$ の最小素因数なら $p^2 \mid q$ なので $\mu(q) = 0$、それ以外なら $\mu(q) = -\mu(x)$ である.

### コード

- `eratosthenes(N)` は $O(N)$ 時間・空間で素数列 `primes`、素数判定表 `isprime`、最小素因数表 `minfactor`、メビウス関数表 `mu` を構築する.
- `factorize(n)` は素因数と指数の組、`factorize_flat(n)` は重複を含む素因数の列、`divsors(n)` は約数の列を返す. $1 \le n \le N$ とする.

```cpp title="eratosthenes.cpp"
struct eratosthenes {
  std::vector<bool> isprime;
  std::vector<int> primes;     // 素数リスト
  std::vector<int> minfactor;  // 整数 i を割り切る最小の素数
  std::vector<int> mu;         // メビウス関数

  eratosthenes(int N) : isprime(N + 1, true), minfactor(N + 1, -1), mu(N + 1, 1) {
    assert(N >= 1);
    isprime[0] = isprime[1] = false;
    minfactor[1] = 1;

    for (int x = 2; x <= N; x++) {
      if (minfactor[x] == -1) {
        primes.push_back(x);
        minfactor[x] = x;
        mu[x] = -1;
      }
      for (int p : primes) {
        if (1LL * x * p > N) break;
        int q = x * p;
        isprime[q] = false;
        minfactor[q] = p;
        if (p == minfactor[x]) {
          mu[q] = 0;
          break;
        }
        mu[q] = -mu[x];
      }
    }
  }

  // 高速素因数分解 (計算量: O(log x))
  std::vector<pii> factorize(int n) const {
    std::vector<pii> res;
    while (n > 1) {
      int p = minfactor[n], ex = 0;
      while (minfactor[n] == p) {
        ex++;
        n /= p;
      }
      res.emplace_back(p, ex);
    }
    return res;
  }

  // 高速素因数分解 (計算量: O(log x))
  std::vector<int> factorize_flat(int n) const {
    std::vector<int> res;
    while (n > 1) {
      res.push_back(minfactor[n]);
      n /= minfactor[n];
    }
    return res;
  }

  // 高速約数列挙（計算量: O(\sigma(n))）
  std::vector<int> divsors(int n) {
    std::vector<int> res({1});

    auto pf = factorize(n);

    // 約数列挙
    for (auto p : pf) {
      int s = ssize(res);
      for (int i = 0; i < s; ++i) {
        int v = 1;
        for (int j = 0; j < p.second; ++j) {
          v *= p.first;
          res.push_back(res[i] * v);
        }
      }
    }
    return res;
  }
};
```

## 参考資料

- [Linear Sieve - cp-algorithms](https://cp-algorithms.com/algebra/prime-sieve-linear.html)（最小素因数を使った線形篩）
- [けんちょんさん-素因数分解](https://qiita.com/drken/items/a14e9af0ca2d857dad23)
- [オイラー関数の証明](https://manabitimes.jp/math/667)
- [区間における素因数分解](https://atcoder.jp/contests/abc227/editorial/2909)
