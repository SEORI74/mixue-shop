/**
 * 简单的 fetch 封装：统一携带 JSON、解析后端响应，并把失败转成 Error。
 * 后端响应格式：{ success: true, data: ... } 或 { success: false, message, errors? }
 */
export async function request(url, options = {}) {
  const headers = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {})
  };

  let response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch {
    const error = new Error('无法连接后端服务，请确认后端已经启动。');
    error.status = 0;
    throw error;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success) {
    const error = new Error(payload?.message || `请求失败（HTTP ${response.status}）`);
    error.status = response.status;
    error.errors = payload?.errors || null;
    throw error;
  }

  return payload.data;
}
