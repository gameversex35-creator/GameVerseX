/**
 * Sanitizes plain-text user inputs by stripping control characters and HTML tags
 * while preserving readable line breaks inside guide descriptions.
 */
export function sanitizePlainText(value: unknown): string {
  if (typeof value !== 'string') {
    return '';
  }

  return value
    .replace(/\u0000/g, '')
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, '')
    .trim();
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function parsePagination(
  pageParam: unknown,
  limitParam: unknown,
  defaultLimit = 12,
  maxLimit = 50
) {
  const rawPage = Number(pageParam);
  const rawLimit = Number(limitParam);

  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1
      ? Math.min(Math.floor(rawLimit), maxLimit)
      : defaultLimit;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}
