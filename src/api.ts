import axios, { AxiosInstance, AxiosError } from 'axios';
import { PipelineOptions, PipelineResponse } from './types.js';

export class GitLabAPI {
  private client: AxiosInstance;

  constructor(baseUrl: string, token: string) {
    this.client = axios.create({
      baseURL: baseUrl,
      headers: {
        'PRIVATE-TOKEN': token,
      },
    });
  }

  async triggerPipeline(options: PipelineOptions): Promise<PipelineResponse> {
    const { projectId, ref, variables } = options;

    // Build request body with variables in correct format
    const body: Record<string, unknown> = {
      ref,
    };

    // GitLab expects variables as an array of { key, value } objects
    if (Object.keys(variables).length > 0) {
      body.variables = Object.entries(variables).map(([key, value]) => ({
        key,
        value,
      }));
    }

    try {
      const response = await this.client.post<PipelineResponse>(
        `/api/v4/projects/${projectId}/pipeline`,
        body
      );

      return response.data;
    } catch (error) {
      if (error instanceof AxiosError && error.response) {
        const data = error.response.data;
        console.error('GitLab API response:', JSON.stringify(data, null, 2));
        const message = typeof data.message === 'string' ? data.message :
                        data.error || JSON.stringify(data);
        throw new Error(`GitLab API error (${error.response.status}): ${message}`);
      }
      throw error;
    }
  }

  async getProject(projectId: number): Promise<{ id: number; name: string; path_with_namespace: string }> {
    try {
      const response = await this.client.get(`/api/v4/projects/${projectId}`);
      return response.data;
    } catch (error) {
      if (error instanceof AxiosError && error.response) {
        const data = error.response.data;
        const message = data.message || data.error || JSON.stringify(data);
        throw new Error(`GitLab API error (${error.response.status}): ${message}`);
      }
      throw error;
    }
  }
}
