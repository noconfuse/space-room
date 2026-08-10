/**
 * 密码强度校验（与后端 server/routes/auth.js 保持一致）：
 * 至少 8 位，且同时包含字母和数字。
 * @returns {string|null} 通过返回 null，否则返回错误信息
 */
export function passwordError(password) {
  const p = String(password || '');
  if (p.length < 8) return '密码至少 8 位';
  if (!/[A-Za-z]/.test(p)) return '密码需包含字母';
  if (!/\d/.test(p)) return '密码需包含数字';
  return null;
}
