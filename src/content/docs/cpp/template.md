---
title: "テンプレート"
category: basic
tags: [テンプレート]
sidebar:
  order: 1
---
このサイトのコードは、このテンプレートの上に書く前提である. コードブロックには `#include`・`using namespace std;` や、ここで定義している型・定数・関数の定義を書かない.

## 定義しているもの

| 名前 | 内容 |
| --- | --- |
| `ll`, `i128`, `ld`, `ull`, `uint` | `long long`, `__int128`, `long double`, `unsigned long long`, `unsigned` |
| `pii`, `pll`, `pcc`, `pdd` | `pair<int, int>`, `pair<ll, ll>`, `pair<char, char>`, `pair<ld, ld>` |
| `tuplis` | `array<ll, 3>` |
| `pq<T>` | 小さい順に取り出す優先度付きキュー `priority_queue<T, vector<T>, greater<T>>` |
| `INF`, `LINF` | `int` の無限大 `0x3fffffff`（約 $1.07 \times 10^9$）、`ll` の無限大 `0x1fffffffffffffff`（約 $2.3 \times 10^{18}$） |
| `dx`, `dy` | 添字 `0`〜`3` が上下左右の 4 方向、`4`〜`7` が斜めの 4 方向 |
| `chmin(a, b)`, `chmax(a, b)` | `a` を `b` で更新し、更新したら `true` を返す |
| `Yes(b)`, `No()` | `b` に応じて `Yes` / `No` を出力する |

`INF` は `int` なので、`ll` の値の無限大には `LINF` を使う.

## コード

```cpp title="template.cpp"
#include <bits/stdc++.h>

#include <atcoder/all>

using namespace std;
using namespace atcoder;

// 短縮表記
using ll = long long;
using i128 = __int128;
using ld = long double;
using ull = unsigned long long;
using uint = unsigned;
using pcc = pair<char, char>;
using pii = pair<int, int>;
using pll = pair<ll, ll>;
using pdd = pair<ld, ld>;
using tuplis = array<ll, 3>;
template <class T>
using pq = priority_queue<T, vector<T>, greater<T>>;

// 定数
const ll LINF = 0x1fffffffffffffff;
const int INF = 0x3fffffff;
const ll dx[] = {0, 1, 0, -1, 1, -1, 1, -1};
const ll dy[] = {1, 0, -1, 0, 1, 1, -1, -1};

template <typename T> bool chmin(T &a, T b) { return (a > b ? (a = b, true) : false); }
template <typename T> bool chmax(T &a, T b) { return (a < b ? (a = b, true) : false); }

// 入出力
void Yes(bool i = true) { cout << (i ? "Yes\n" : "No\n"); }
void No() { cout << "No\n"; }
void flushf() { cout << flush; }
void line_break() { cout << '\n'; }

// https://algo.suyasuyaty.com/

int main() {
  cin.tie(nullptr);
  ios_base::sync_with_stdio(false);
}
```
