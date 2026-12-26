import { CATEGORY_LABELS as fields, LIBRARY_CATEGORIES as topics } from './categories.mjs';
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
		const [field, slug] = doc.id.split('/');
		if (slug && field !== 'problems' && !Object.hasOwn(LIBRARY_CATEGORIES[field] ?? {}, doc.data.category ?? '')) {
			throw new Error(`${doc.id}: category が未登録です (${doc.data.category ?? '未指定'})`);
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

export const CATEGORY_LABELS: Record<string, string> = fields;
export const LIBRARY_CATEGORIES: Record<string, Record<string, string>> = topics;

/** 問題一覧の大分野とカテゴリの表示順。内側のキーを problemCategory に指定する。 */
export const PROBLEM_CATEGORIES: Record<string, Record<string, string>> = {
	'data-structure': {
		'segment-tree': 'セグメント木',
		'wavelet-matrix': 'Wavelet Matrix',
		'sparse-table': 'Sparse Table',
		'union-find': 'Union-Find',
		'binary-trie': 'Binary Trie',
	},
	graph: {
		'shortest-path': '最短経路',
		'closed-walk': '閉歩道',
		'two-sat': '2-SAT',
		'heavy-light-decomposition': '重軽分解',
		'centroid-decomposition': '重心分解',
		'graph-counting': 'グラフの数え上げ',
		flow: 'フロー',
		matroid: 'マトロイド',
	},
	dp: {
		memoization: 'メモ化再帰',
		'increasing-subsequence': '増加部分列',
		'interval-dp': '区間 DP',
		knapsack: 'ナップサック DP',
		'digit-dp': '桁 DP',
	},
	math: {
		'rational-approximation': '有理数近似',
		'floor-sum': '床関数の和',
		probability: '確率・期待値',
		'generating-function': '母関数',
		matrix: '行列',
		bitwise: 'ビット演算',
	},
	string: {
		'pattern-matching': 'パターンマッチング',
		'lexicographical-order': '辞書順',
		'suffix-tree': '接尾辞木',
		lce: '最長共通接頭辞クエリ',
	},
	game: {
		'winning-strategy': '勝敗判定',
		grundy: 'Grundy 数',
	},
	technique: {
		greedy: '貪欲法',
		'sqrt-decomposition': '平方根分割',
	},
};
