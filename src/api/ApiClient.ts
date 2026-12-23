import { APIRequestContext, APIResponse } from '@playwright/test';

/**
 * Client HTTP générique pour l'API automationexercise (URL et token : .env, appliqués par la fixture api)
 *
 * Particularités de cette API :
 * - Les paramètres POST/PUT/DELETE sont envoyés en form-data (pas en JSON).
 * - Le statut HTTP vaut souvent 200 : le vrai code métier est dans body.responseCode.
 * - Le Content-Type renvoyé est text/html : on parse le JSON à partir du texte.
 */
export type ApiResult<T = Record<string, unknown>> = {
  status: number;
  body: T & { responseCode?: number; message?: string };
};

type Params = Record<string, string | number | boolean>;

export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async get<T>(endpoint: string, params?: Params): Promise<ApiResult<T>> {
    return this.parse<T>(await this.request.get(this.url(endpoint), { params }));
  }

  async post<T>(endpoint: string, form?: Params): Promise<ApiResult<T>> {
    return this.parse<T>(await this.request.post(this.url(endpoint), { form }));
  }

  async put<T>(endpoint: string, form?: Params): Promise<ApiResult<T>> {
    return this.parse<T>(await this.request.put(this.url(endpoint), { form }));
  }

  async delete<T>(endpoint: string, form?: Params): Promise<ApiResult<T>> {
    return this.parse<T>(await this.request.delete(this.url(endpoint), { form }));
  }

  private url(endpoint: string): string {
    return endpoint.replace(/^\/+/, ''); // relatif à API_URL
  }

  private async parse<T>(response: APIResponse): Promise<ApiResult<T>> {
    const text = await response.text();
    let body: ApiResult<T>['body'];
    try {
      body = JSON.parse(text);
    } catch {
      body = { message: text } as ApiResult<T>['body'];
    }
    return { status: response.status(), body };
  }
}
