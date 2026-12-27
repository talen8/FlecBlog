/** 常见示例域名（RFC 2606 保留顶级域名已覆盖 example.com / test.com 等） */
const EXAMPLE_DOMAINS = new Set(['foo.com', 'bar.com', 'yourdomain.com', 'xxx.com']);
const RESERVED_TLDS = new Set(['example', 'test', 'invalid', 'localhost']);

/** 校验邮箱格式，并拒绝常见示例/占位邮箱 */
export function isValidEmail(email: string): boolean {
  email = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;

  const domain = email.slice(email.indexOf('@') + 1).toLowerCase();
  const label = domain.slice(0, domain.indexOf('.'));
  const tld = domain.slice(domain.lastIndexOf('.') + 1);
  return !EXAMPLE_DOMAINS.has(domain) && !RESERVED_TLDS.has(label) && !RESERVED_TLDS.has(tld);
}
