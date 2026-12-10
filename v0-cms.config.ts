import { defineCollection, defineConfig, fields } from 'v0-cms/config';
import { journalFrontmatter, journalImage } from './lib/journal-schema.ts';

export default defineConfig({
  collections: {
    blog: defineCollection({
      label: 'Room Notes',
      schema: journalFrontmatter.extend({
        description: fields.textarea().trim().min(1).max(260),
        date: fields.date().optional(),
        image: fields.image().refine(journalImage, 'Use a local public image under /media/ or /v0-cms/.'),
      }),
    }),
  },
});
