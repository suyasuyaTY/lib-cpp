// `:::info[タイトル]` を Starlight の aside と同じ形の HTML に変換する.
// Starlight の aside は note / tip / caution / danger だけなので、問題文用の info をここで足す.

const toString = (node) => ('value' in node ? node.value : (node.children ?? []).map(toString).join(''));

const visit = (node, f) => {
	f(node);
	for (const child of node.children ?? []) visit(child, f);
};

export default function remarkInfoAside() {
	return (tree) => {
		visit(tree, (node) => {
			if (node.type !== 'containerDirective' || node.name !== 'info') return;
			let titleNodes = [{ type: 'text', value: 'Info' }];
			const first = node.children[0];
			if (first?.type === 'paragraph' && first.data?.directiveLabel) {
				titleNodes = first.children;
				node.children.splice(0, 1);
			}
			const title = toString({ type: 'paragraph', children: titleNodes });
			node.data = {
				hName: 'aside',
				hProperties: { 'aria-label': title, class: 'starlight-aside starlight-aside--info' },
			};
			node.children = [
				{ type: 'paragraph', data: { hProperties: { class: 'starlight-aside__title', 'aria-hidden': 'true' } }, children: titleNodes },
				{ type: 'blockquote', data: { hName: 'div', hProperties: { class: 'starlight-aside__content' } }, children: node.children },
			];
		});
	};
}
