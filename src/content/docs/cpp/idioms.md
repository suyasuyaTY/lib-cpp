---
title: "よく使う書き方"
category: basic
tags: [構文]
sidebar:
  order: 2
---
## 再帰ラムダ（DFS）

```cpp
auto dfs = [&](auto &dfs, int v, int p) -> void {
  for (int to : G[v]) {
    if (to == p) continue;
    dfs(dfs, to, v);
  }
};
dfs(dfs, 0, -1);
```

- ラムダ式は本体の中で自分の名前を参照できないので、自分自身を引数 `dfs` として受け取り、呼ぶときも `dfs(dfs, ...)` と渡す.
- 戻り値の型（`-> void`、`-> int` など）は明示する. 書かないと、再帰呼び出しの時点で戻り値の型が決まっていないためコンパイルエラーになることがある.
- `[&]` で外の変数（`G` や結果を書き込む配列）をそのまま使える.

### 複数の DFS を書く

DFS ごとに `{ }` で囲むと、同じ名前 `dfs` を何度でも使える. 名前を考えなくてよく、1 回目の DFS を 2 回目で呼び間違えることもない.

```cpp
vector<int> sz(N, 1), depth(N);
{
  // 部分木のサイズ
  auto dfs = [&](auto &dfs, int v, int p) -> void {
    for (int to : G[v]) {
      if (to == p) continue;
      dfs(dfs, to, v);
      sz[v] += sz[to];
    }
  };
  dfs(dfs, 0, -1);
}
{
  // 根からの深さ
  auto dfs = [&](auto &dfs, int v, int p) -> void {
    for (int to : G[v]) {
      if (to == p) continue;
      depth[to] = depth[v] + 1;
      dfs(dfs, to, v);
    }
  };
  dfs(dfs, 0, -1);
}
```

### C++23 の deducing this

C++23 では、第 1 引数を `this auto &&dfs` にすると自分自身が自動で渡され、`dfs(to, v)` と書ける.

```cpp
auto dfs = [&](this auto &&dfs, int v, int p) -> void {
  for (int to : G[v]) {
    if (to == p) continue;
    dfs(to, v);
  }
};
dfs(0, -1);
```

## 尺取り法

区間 $[l, r)$ の「良さ」に単調性（良い区間に含まれる区間も良い）があるとき、各左端 $l$ について $[l, r)$ が良い最大の $r$ を求める. $l$ を増やしても最大の $r$ は減らないので、$r$ を戻さずに進められ、`add`・`erase` は合計 $O(N)$ 回で済む.

```cpp
for (int l = 0, r = 0; l < N; l++) {
  while (r < N && ok(r)) {
    add(r);
    r++;
  }

  ans += r - l;

  if (l < r) {
    erase(l);
  } else {
    r++;
  }
}
```

- `ok(r)`: 今の区間 $[l, r)$ に $r$ 番目を追加しても良い区間のままか.
- `add(r)`: $r$ 番目を区間に追加する.
- `erase(l)`: $l$ 番目を区間から取り除く.
- `ans += r - l`: 左端が $l$ の良い区間 $[l, l + 1), \dots, [l, r)$ の個数（$[l, l)$ は数えない）. 最長の長さが欲しいなら `ans = max(ans, r - l)` にする.
- `else r++`: $l = r$（区間が空で、$l$ 番目 1 つだけでも良くない）のときは、$l$ と一緒に $r$ も進めて $r \ge l$ を保つ. 区間は空のままなので `erase` はしない.

例えば、非負整数列 $A$ の連続部分列で和が $K$ 以下のものの個数は次のように数えられる.

```cpp
long long sum = 0, ans = 0;
for (int l = 0, r = 0; l < N; l++) {
  while (r < N && sum + A[r] <= K) {
    sum += A[r];
    r++;
  }

  ans += r - l;

  if (l < r) {
    sum -= A[l];
  } else {
    r++;
  }
}
```
