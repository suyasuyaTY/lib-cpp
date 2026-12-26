// サイドバーの各ページ名の前に確認状態の絵文字を付け、目次の先頭の「概要」（ページ先頭へのリンク）を消す
import { defineRouteMiddleware, type StarlightRouteData } from '@astrojs/starlight/route-data';
import { docHref, getDocIndex, LIBRARY_CATEGORIES } from './lib/docs';
import { statusIcon } from './lib/status';

type Entry = StarlightRouteData['sidebar'][number];

export const onRequest = defineRouteMiddleware(async (context) => {
	const { byId } = await getDocIndex();
	const pages = new Map([...byId.values()].map(d => [docHref(d.id), d]));
	for (const group of context.locals.starlightRoute.sidebar) {
		if (group.type !== 'group') continue;
		const buckets = new Map<string, Entry[]>();
		let topics: Record<string, string> | undefined;
		for (const entry of group.entries) {
			if (entry.type !== 'link') continue;
			const doc = pages.get(entry.href);
			if (!doc) continue;
			const icon = statusIcon(doc);
			if (icon) entry.label = `${icon} ${entry.label}`;
			const key = doc.data.category;
			if (!key) continue;
			topics = LIBRARY_CATEGORIES[doc.id.split('/')[0]];
			if (!buckets.has(key)) buckets.set(key, []);
			buckets.get(key)!.push(entry);
		}
		// 小分類が一つだけの分野は余分な開閉操作を省く。
		if (!topics || buckets.size < 2) continue;
		group.entries = Object.entries(topics).flatMap(([key, label]): Entry[] => {
			const entries = buckets.get(key);
			if (!entries) return [];
			const collapsed = !entries.some(e => e.type === 'link' && e.isCurrent);
			return [{ type: 'group', label, entries, collapsed, badge: undefined }];
		});
	}

	const { toc } = context.locals.starlightRoute;
	if (toc) toc.items = toc.items.filter((item) => item.slug !== '_top');
});
