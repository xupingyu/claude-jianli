CREATE TABLE `analyses` (
	`id` text PRIMARY KEY NOT NULL,
	`resume_id` text NOT NULL,
	`job_description` text NOT NULL,
	`ats_score` integer,
	`score_breakdown` text,
	`keyword_matches` text,
	`keyword_categories` text,
	`suggestions` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`resume_id`) REFERENCES `resumes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `resumes` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text DEFAULT 'Untitled' NOT NULL,
	`content` text DEFAULT '{}' NOT NULL,
	`raw_text` text DEFAULT '',
	`template_id` text DEFAULT 'modern',
	`file_path` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `templates` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '',
	`thumbnail` text,
	`category` text DEFAULT 'modern',
	`is_premium` integer DEFAULT 0,
	`config` text DEFAULT '{}' NOT NULL
);
