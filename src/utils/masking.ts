const sensitivePatterns: Array<[RegExp, string]> = [
  [/\b(sb_secret_[A-Za-z0-9_-]+|sb_publishable_[A-Za-z0-9_-]+)\b/g, '••••••'],
  [/\b(api[_-]?key|access[_-]?token|refresh[_-]?token|webhook[_-]?secret|database[_-]?url)\s*[:=]\s*['"]?[^'",\s]+/gi, '$1=••••••'],
  [/\b(phone|telefon|customer[_-]?phone|musteri[_-]?telefonu|müşteri[_-]?telefonu)\s*[:=]\s*['"]?[^\s'",\n]+/gi, '$1=••••••'],
  [/\b(address|adres|customer[_-]?address|musteri[_-]?adresi|müşteri[_-]?adresi)\s*[:=]\s*['"]?.*?(?=\s+\w+(?:[_-]\w+)*\s*[:=]|$)/gi, '$1=••••••'],
  [/\b(postgres(?:ql)?:\/\/)[^\s]+/gi, '$1••••••'],
  [/\b(?:\+?90\s*)?(?:0\s*)?5\d{2}[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}\b/g, '05•• ••• •• ••'],
  [/\b\d{10,16}\b/g, '••••••'],
];

export function maskSensitiveText(value: unknown) {
  if (value === null || value === undefined) {
    return '';
  }

  return sensitivePatterns.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), String(value));
}

export function maskNullableText(value: unknown) {
  const masked = maskSensitiveText(value).trim();
  return masked || undefined;
}
