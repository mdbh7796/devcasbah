class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors || [];
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  const options = {
    method,
    credentials: 'include',
    headers: { Accept: 'application/json' },
    signal,
  };

  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('Cannot reach the DevCasbah server. Please try again.', 0);
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null);
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed with status ${response.status}`,
      response.status,
      data?.errors || []
    );
  }

  return data;
}

const qs = (params = {}) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  const str = search.toString();
  return str ? `?${str}` : '';
};

export const authApi = {
  me: () => request('/auth/me'),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  signup: (payload) => request('/auth/signup', { method: 'POST', body: payload }),
  logout: () => request('/auth/logout', { method: 'POST' }),
};

export const postsApi = {
  list: (params, signal) => request(`/posts${qs(params)}`, { signal }),
  get: (id, signal) => request(`/posts/${id}`, { signal }),
  create: (payload) => request('/posts', { method: 'POST', body: payload }),
  update: (id, payload) => request(`/posts/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => request(`/posts/${id}`, { method: 'DELETE' }),
  toggleLike: (id) => request(`/posts/${id}/like`, { method: 'POST' }),
  listComments: (id, signal) => request(`/posts/${id}/comments`, { signal }),
  addComment: (id, payload) => request(`/posts/${id}/comments`, { method: 'POST', body: payload }),
};

export const commentsApi = {
  remove: (id) => request(`/comments/${id}`, { method: 'DELETE' }),
  toggleLike: (id) => request(`/comments/${id}/like`, { method: 'POST' }),
};

export const categoriesApi = {
  list: (signal) => request('/categories', { signal }),
};

export const usersApi = {
  get: (id, params, signal) => request(`/users/${id}${qs(params)}`, { signal }),
  updateMe: (payload) => request('/users/me', { method: 'PUT', body: payload }),
};

export const tagsApi = {
  popular: (limit = 8, signal) => request(`/tags/popular${qs({ limit })}`, { signal }),
};

export { ApiError };
