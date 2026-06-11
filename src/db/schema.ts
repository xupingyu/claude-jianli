import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const resumes = sqliteTable('resumes', {
  id: text('id').primaryKey(),
  title: text('title').notNull().default('Untitled'),
  content: text('content').notNull().default('{}'), // JSON string
  rawText: text('raw_text').default(''),
  templateId: text('template_id').default('modern'),
  filePath: text('file_path'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const analyses = sqliteTable('analyses', {
  id: text('id').primaryKey(),
  resumeId: text('resume_id')
    .notNull()
    .references(() => resumes.id, { onDelete: 'cascade' }),
  jobDescription: text('job_description').notNull(),
  atsScore: integer('ats_score'),
  scoreBreakdown: text('score_breakdown'), // JSON
  keywordMatches: text('keyword_matches'), // JSON
  keywordCategories: text('keyword_categories'), // JSON
  suggestions: text('suggestions'), // JSON
  createdAt: integer('created_at').notNull(),
});

export const templates = sqliteTable('templates', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').default(''),
  thumbnail: text('thumbnail'),
  category: text('category').default('modern'),
  isPremium: integer('is_premium').default(0),
  config: text('config').notNull().default('{}'), // JSON
});
