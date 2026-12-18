import { getCollection, type CollectionEntry } from 'astro:content';

type Doc = CollectionEntry<'docs'>;

export interface DocIndex {
	/** ライブラリページ id -> そのページを uses で参照している問題ページ */
	usedBy: Map<string, Doc[]>;
	byId: Map<string, Doc>;
}

let cache: Promise<DocIndex> | undefined;

export function getDocIndex(): Promise<DocIndex> {
	// 開発中は記事の追加や frontmatter の変更をリクエストごとに反映する。
	if (import.meta.env.DEV) return build();
	cache ??= build();
	return cache;
}

async function build(): Promise<DocIndex> {
	const docs = await getCollection('docs');
	const byId = new Map(docs.map((d) => [d.id, d]));
	const usedBy = new Map<string, Doc[]>();

	for (const doc of docs) {
		if (doc.id.startsWith('problems/') && !doc.data.problem) {
			throw new Error(`${doc.id}: 問題ページには problem が必要です`);
		}
		for (const ref of doc.data.uses) {
			const lib = byId.get(ref.id);
			if (!lib) continue;
			if (!usedBy.has(lib.id)) usedBy.set(lib.id, []);
			usedBy.get(lib.id)!.push(doc);
		}
	}
	for (const list of usedBy.values()) {
		list.sort((a, b) => a.id.localeCompare(b.id));
	}
	return { usedBy, byId };
}

export const docHref = (id: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${id}/`;

/** 一覧に出すグループ名（ページ id の先頭ディレクトリ） */
export const CATEGORY_LABELS: Record<string, string> = {
	'data-structure': 'データ構造',
	graph: 'グラフ',
	flow: 'フロー',
	dp: '動的計画法',
	'offline-algorithm': 'オフラインアルゴリズム',
	math: '数学',
	'linear-algebra': '線形代数',
	polynomial: '多項式',
	fps: '形式的冪級数',
	bitwise: 'ビット演算',
	string: '文字列',
	geometry: '幾何',
	hashing: 'ハッシュ',
	game: 'ゲーム',
	technique: 'テクニック',
	cpp: 'C++',
};

/** 問題一覧の主な解法と表示順 */
export const PROBLEM_LABELS: Record<string, string> = {
	'segment-tree': 'セグメント木',
	'dual-segment-tree': '双対セグメント木',
	'rollback-union-find': 'Rollback 付き Union-Find',
	'disjoint-sparse-table': 'Disjoint Sparse Table',
	'binary-trie': 'Binary Trie',
	'dijkstra': 'ダイクストラ法',
	'zero-one-bfs': '0-1 BFS',
	'centroid-decomposition': '重心分解',
	'cycle-gcd': '閉歩道の長さの最大公約数',
	'graph-counting': 'グラフの種類数',
	'two-sat': '2-SAT',
	'max-flow': '最大流',
	'bounded-flow': '最小流量制限付きフロー',
	'matroid-intersection': 'マトロイド交差',
	'matroid-parity': 'マトロイドパリティ',
	'expected-value-dp': '期待値 DP',
	'expected-value-linearity': '期待値の線形性',
	'knapsack': 'ナップサック DP',
	'digit-dp': '桁 DP',
	'interval-dp': '区間 DP',
	'inline-dp': 'インライン DP',
	'stern-brocot-tree': 'Stern–Brocot 木',
	'floor-sum': 'floor_sum と二分探索',
	'generating-function': '母関数と形式的冪級数',
	'tensor-product': 'クロネッカー積と分割統治',
	'bitwise': 'ビット演算',
	'z-algorithm': 'Z アルゴリズム',
	'lce': '最長共通接頭辞クエリ（LCE）',
	'suffix-tree': '接尾辞木',
	'concatenation': '文字列の連結順の最適化',
	'parity': '手数の偶奇',
	'retrograde-analysis': '後退解析',
	'grundy': 'Grundy 数',
};
