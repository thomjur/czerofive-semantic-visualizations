import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			// Project Pages: served under https://<user>.github.io/<repo>/
			paths: { base: '/czerofive-semantic-visualizations' },
			// Pure frontend app: static build (e.g. for GitHub Pages / any static host)
			adapter: adapter({ pages: 'build', assets: 'build', strict: true }),
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			}
		})
	]
});
