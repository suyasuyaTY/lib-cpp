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
