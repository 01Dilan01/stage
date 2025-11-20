export type ApiOptions = {
  method?: string;
  body?: any;
  headers?: Record<string, string>;
  query?: Record<string, string | number | boolean | undefined>;
};

const BASE_URL = '/api';
const TOKEN_KEY = 'tva_token';

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

function buildQuery(query?: ApiOptions['query']) {
  if (!query) return '';
  const q = Object.entries(query)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');
  return q ? `?${q}` : '';
}

export async function api(path: string, opts: ApiOptions = {}) {
  const token = getToken();
  let { method = 'GET', body, headers = {}, query } = opts;
  
  // Gestion de _method pour les navigateurs qui ne supportent pas DELETE/PUT
  let actualMethod = method;
  const methodOverride = (body as any)?._method || (query as any)?._method;
  if (methodOverride) {
    actualMethod = methodOverride.toUpperCase();
    if (body && (body as any)._method) {
      delete (body as any)._method;
    }
    if (query && (query as any)._method) {
      delete (query as any)._method;
    }
  }

  const res = await fetch(`${BASE_URL}/${path}${buildQuery(query)}`, {
    method: actualMethod,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const ct = res.headers.get('content-type') || '';
    try {
      if (ct.includes('application/json')) {
        const data = await res.json();
        const msg = (data && (data.message || data.error)) || res.statusText || `HTTP ${res.status}`;
        throw new Error(msg);
      }
      const text = await res.text();
      // Avoid dumping huge HTML into UI
      const trimmed = text.replace(/<[^>]+>/g, '').slice(0, 300);
      throw new Error(trimmed || res.statusText || `HTTP ${res.status}`);
    } catch (e:any) {
      if (e instanceof Error) throw e;
      throw new Error(res.statusText || `HTTP ${res.status}`);
    }
  }
  // Réponses sans contenu (204 No Content)
  if (res.status === 204) {
    return null;
  }

  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    try {
      return await res.json();
    } catch {
      // Si le body est vide ou invalide malgré le content-type JSON, on renvoie null
      return null;
    }
  }
  return res;
}

// Interface pour la réponse de l'API
interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success: boolean;
  meta?: {
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
    [key: string]: any;
  } | null;
}

// Déclaration des types pour les méthodes de l'API
interface ApiMethods {
  <T = any>(path: string, options?: ApiOptions): Promise<ApiResponse<T>>;
  get: <T = any>(path: string, query?: ApiOptions['query']) => Promise<ApiResponse<T>>;
  post: <T = any>(path: string, body?: any) => Promise<ApiResponse<T>>;
  put: <T = any>(path: string, body?: any) => Promise<ApiResponse<T>>;
  delete: <T = any>(path: string) => Promise<ApiResponse<T>>;
  del: <T = any>(path: string) => Promise<ApiResponse<T>>; // Alias pour delete
}

// Fonction API de base avec typage amélioré
const typedApi: ApiMethods = async function<T = any>(path: string, options: ApiOptions = {}): Promise<ApiResponse<T>> {
  const response = await api(path, options);
  return response as ApiResponse<T>;
} as ApiMethods;

// Ajout des méthodes HTTP à l'objet API
typedApi.get = async <T = any>(path: string, query?: ApiOptions['query']) => 
  api(path, { method: 'GET', query });

typedApi.post = async <T = any>(path: string, body?: any) => 
  api(path, { method: 'POST', body });

typedApi.put = async <T = any>(path: string, body?: any) => 
  api(path, { method: 'PUT', body });

typedApi.delete = async <T = any>(path: string) => 
  api(path, { method: 'DELETE' });
typedApi.delete = async function<T = any>(path: string): Promise<ApiResponse<T>> {
  return api(path, { method: 'DELETE' }) as Promise<ApiResponse<T>>;
};

export const Api = typedApi;
