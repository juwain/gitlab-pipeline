export interface Project {
  id: number;
  name: string;
  path: string;
}

export interface Config {
  gitlab_url: string;
  token: string;
  default_project?: number;
  projects?: Record<string, number>;
}

export interface PipelineOptions {
  projectId: number;
  ref: string;
  variables: Record<string, string>;
}

export interface PipelineResponse {
  id: number;
  sha: string;
  ref: string;
  status: string;
  web_url: string;
}

export interface CliOptions {
  tag: string;
  project?: number;
  var: string[];
  dryRun: boolean;
}
