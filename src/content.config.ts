import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const status = z.enum(["planned", "in-progress", "complete"]);

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    kind: z.enum(["Case study", "Build", "Notes"]),
    status,
    tags: z.array(z.string()).default([]),
    order: z.number().int(),
  }),
});

const writeups = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/writeups" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    platform: z.string(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const guides = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/guides" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    audience: z.string(),
    // The sheet's own colour, from the Tokyo Night palette.
    color: z.enum(["blue", "purple", "cyan", "green", "orange", "teal"]),
    step: z.number().int().min(1).max(4),
    order: z.number().int(),
    updated: z.coerce.date(),
    sources: z.array(z.object({ title: z.string(), url: z.url() })).min(1),
  }),
});

export const collections = { projects, writeups, guides };
