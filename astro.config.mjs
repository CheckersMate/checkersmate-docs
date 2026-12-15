// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';

// No `site` URL yet: the docs are not deployed, and inventing a
// canonical URL would publish wrong links. Set it at deploy time.
export default defineConfig({
	integrations: [
		starlight({
			title: 'CheckersMate',
			description:
				'Documentation for CheckersMate: wagered, turn-based checkers on Stellar with P2P escrow, ELO ratings, and eight variants.',
			logo: {
				src: './src/assets/logo.png',
				alt: 'CheckersMate logo',
			},
			customCss: ['./src/styles/custom.css'],
			social: [
				{
					icon: 'github',
					label: 'GitHub',
					href: 'https://github.com/CheckersMate',
				},
			],
			editLink: {
				baseUrl: 'https://github.com/CheckersMate/checkersmate-docs/edit/main/',
			},
			plugins: [starlightLinksValidator()],
			sidebar: [
				{ label: 'Introduction', slug: 'introduction' },
				{
					label: 'Protocol',
					items: [
						{ label: 'Match lifecycle', slug: 'protocol/match-lifecycle' },
						{ label: 'Ratings and stakes', slug: 'protocol/ratings-and-stakes' },
						{ label: 'The eight variants', slug: 'protocol/variants' },
					],
				},
				{
					label: 'Guides',
					items: [
						{ label: 'Play a rated match', slug: 'guides/play-a-rated-match' },
						{ label: 'Bot games', slug: 'guides/bot-games' },
					],
				},
				{
					label: 'Contract',
					items: [{ label: 'Contract reference', slug: 'contract/reference' }],
				},
				{
					label: 'Developers',
					items: [
						{ label: 'Local setup', slug: 'developers/local-setup' },
						{ label: 'Architecture', slug: 'developers/architecture' },
						{ label: 'API reference', slug: 'developers/api-reference' },
					],
				},
			],
		}),
	],
});
