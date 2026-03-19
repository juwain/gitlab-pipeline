#!/usr/bin/env node

import { Command } from "commander";
import { loadConfig, resolveProjectId } from "./config.js";
import { GitLabAPI } from "./api.js";
import { CliOptions } from "./types.js";

const program = new Command();

program
  .name("gitlab-pipeline")
  .description("Trigger GitLab pipelines from the command line")
  .version("1.0.0")
  .requiredOption(
    "-t, --tag <tag>",
    "Git tag or branch to trigger pipeline for",
  )
  .option("-p, --project <project>", "Project ID or name from config")
  .option("-v, --var <variables...>", "Variables in KEY=VALUE format")
  .option("-d, --dry-run", "Show what would be done without executing", false)
  .action(async (options: CliOptions) => {
    try {
      await run(options);
    } catch (error) {
      if (error instanceof Error) {
        console.error(error.message);
      }
      process.exit(1);
    }
  });

async function run(options: CliOptions): Promise<void> {
  const config = loadConfig();

  if (!config) {
    throw new Error(`Config file not found. Create ~/.gitlab-pipeline.yaml

Example config:
---
gitlab_url: https://your.gitlab.instance.address
token: glpat-xxxxx
projects:
  project-1: 123
  project-2: 456`);
  }

  // Parse variables
  const variables: Record<string, string> = {};
  if (options.var) {
    for (const v of options.var) {
      const [key, ...valueParts] = v.split("=");
      if (!key || valueParts.length === 0) {
        throw new Error(`Invalid variable format: ${v}. Use KEY=VALUE`);
      }
      variables[key] = valueParts.join("=");
    }
  }

  // Resolve project ID
  const projectInput = options.project;
  const projectId = resolveProjectId(projectInput, config);

  if (!projectId) {
    let message = "No project specified and no default_project in config";
    if (config.projects) {
      message += "\n\nAvailable projects:";
      Object.entries(config.projects).forEach(([name, id]) => {
        message += `\n  ${name}: ${id}`;
      });
    }
    throw new Error(message);
  }

  const { gitlab_url, token } = config;

  if (!token) {
    throw new Error(
      'Token not found in config. Add "token: glpat-xxxxx" to ~/.gitlab-pipeline.yaml',
    );
  }

  console.log(`\n🚀 GitLab Pipeline Trigger\n`);
  console.log(`  GitLab: ${gitlab_url}`);
  console.log(`  Project: ${projectId}`);
  console.log(`  Tag: ${options.tag}`);

  if (Object.keys(variables).length > 0) {
    console.log(`  Variables:`);
    Object.entries(variables).forEach(([key, value]) => {
      console.log(`    ${key}=${value}`);
    });
  }

  if (options.dryRun) {
    console.log(`\n  [DRY RUN] Would trigger pipeline\n`);
    return;
  }

  const api = new GitLabAPI(gitlab_url, token);

  try {
    // Get project info
    const project = await api.getProject(projectId);
    console.log(`  Project name: ${project.path_with_namespace}`);
  } catch {
    console.warn(`  Warning: Could not fetch project info`);
  }

  const pipeline = await api.triggerPipeline({
    projectId,
    ref: options.tag,
    variables,
  });

  console.log(`\n✅ Pipeline triggered successfully!`);
  console.log(`  Pipeline ID: ${pipeline.id}`);
  console.log(`  Status: ${pipeline.status}`);
  console.log(`  URL: ${pipeline.web_url}\n`);
}

program.parse();
