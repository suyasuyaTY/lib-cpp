// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from "@astrojs/markdown-remark";
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeBreakableMath from './src/lib/rehype-breakable-math.mjs';
import remarkInfoAside from './src/lib/remark-info-aside.mjs';

// サイドバーに表示するカテゴリ（src/content/docs の直下のフォルダ）と並び順.
// 問題ページ（problems）は一番下に置く.
const categories = [
	['data-structure', 'データ構造'],
	['graph', 'グラフ'],
	['flow', 'フロー'],
	['dp', '動的計画法'],
	['offline-algorithm', 'オフラインアルゴリズム'],
	['math', '数学'],
	['linear-algebra', '線形代数'],
	['polynomial', '多項式'],
	['fps', '形式的冪級数'],
	['bitwise', 'ビット演算'],
	['string', '文字列'],
	['geometry', '幾何'],
	['hashing', 'ハッシュ'],
	['game', 'ゲーム'],
	['technique', 'テクニック'],
	['cpp', 'C++'],
];

// https://astro.build/config
export default defineConfig({
	redirects: {
		"/hashing/rolling-hash/": "/string/rolling-hash/",
	},
	site: 'https://algo.suyasuyaty.com',
	markdown: {
		processor: unified({
		remarkPlugins: [remarkMath, remarkInfoAside],
		rehypePlugins: [rehypeBreakableMath, rehypeKatex],
		}),
  	},
	integrations: [
		starlight({
			title: "suyasuyaty's library",
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/suyasuyaTY/lib-cpp' }],
			locales: { root: { label: '日本語', lang: 'ja' } },
			customCss: ['katex/dist/katex.min.css', './src/styles/math.css', './src/styles/figure.css', './src/styles/table.css', './src/styles/layout.css', './src/styles/aside.css'],
			pagefind: false,
			routeMiddleware: './src/routeMiddleware.ts',
			components: {
				Search: './src/components/SectionNav.astro',
				Header: './src/components/Header.astro',
				PageSidebar: './src/components/PageSidebar.astro',
				TwoColumnContent: './src/components/TwoColumnContent.astro',
				ThemeSelect: './src/components/ThemeSelect.astro',
				PageTitle: './src/components/PageTitle.astro',
				MarkdownContent: './src/components/MarkdownContent.astro',
			},
			sidebar: [
				...categories.map(([directory, label]) => ({
					label,
					collapsed: true,
					items: [{ autogenerate: { directory } }],
				})),
				{ label: '問題', collapsed: true, items: [{ autogenerate: { directory: 'problems' } }] },
			],
		}),
	],
});
