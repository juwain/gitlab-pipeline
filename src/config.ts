import fs from 'fs';
import path from 'path';
import os from 'os';
import yaml from 'js-yaml';
import { Config } from './types.js';

const CONFIG_FILE = '.gitlab-pipeline.yaml';

export function getConfigPath(): string {
  return path.join(os.homedir(), CONFIG_FILE);
}

export function loadConfig(): Config | null {
  const configPath = getConfigPath();

  if (!fs.existsSync(configPath)) {
    return null;
  }

  try {
    const content = fs.readFileSync(configPath, 'utf-8');
    return yaml.load(content) as Config;
  } catch (error) {
    console.error(`Error loading config from ${configPath}:`, error);
    return null;
  }
}

export function resolveProjectId(
  projectInput: number | string | undefined,
  config: Config | null
): number | null {
  // If project is specified as number
  if (typeof projectInput === 'number') {
    return projectInput;
  }

  // If project is specified as string (project name)
  if (typeof projectInput === 'string') {
    const projectId = config?.projects?.[projectInput];
    if (projectId) {
      return projectId;
    }
    console.error(`Project "${projectInput}" not found in config`);
    return null;
  }

  // Use default project from config
  if (config?.default_project) {
    return config.default_project;
  }

  return null;
}
