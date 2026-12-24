import { n } from '@nuasite/cms'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import { defineCollection } from 'astro:content'

/**
 * Every field type the asset-routing paths have to handle, in as few collections
 * as possible. `cover` is a single image, `gallery` an array of them, `datasheet`
 * a file — those three are what the media picker and the placement rules act on.
 *
 * Field helpers must come from `@nuasite/cms` (`n.*`): the sidecar parses this
 * file with Babel and never executes it, so it recognises fields by helper name.
 * A bare zod type is invisible to it — `subtitle` below is deliberately plain, to
 * keep one unresolved value in the schema.
 *
 * Every collection needs an explicit `loader`. The implicit `src/content/<name>/`
 * convention is Astro 4 and the renderer does not accept it — without one the dev
 * server throws `Collection "blog" has no loader` on the first `getCollection`,
 * while the CMS sidecar still lists the entries, because it reads the schema out
 * of this file and never renders the site.
 */
const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.md' }),
	schema: z.object({
		title: n.text({ maxLength: 120 }),
		date: n.date().orderBy('desc'),
		draft: n.boolean().default(false),
		subtitle: z.string().optional(),
		cover: n.image(),
		gallery: n.array(n.image()).default([]),
		datasheet: n.file().optional(),
	}),
})

/**
 * Second collection purely to exercise URL composition — `cms.pathname` is what
 * the preview resolver uses to turn an entry into a live URL.
 */
const docs = defineCollection({
	loader: glob({ base: './src/content/docs', pattern: '**/*.md' }),
	schema: z.object({
		title: n.text({ maxLength: 120 }),
		section: n.text(),
		slug: n.text(),
		diagram: n.image().optional(),
	}),
	cms: {
		pathname: [{ field: 'section' }, { field: 'slug' }],
	},
})

export const collections = { blog, docs }
