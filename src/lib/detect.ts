import { ContentType } from '@/types';

export function detectType(content: string): ContentType {
  const trimmed = content.trim();
  
  // URL check
  try {
    const url = new URL(trimmed);
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return 'url';
    }
  } catch {}

  // Image data URI check
  if (trimmed.startsWith('data:image/')) {
    return 'image';
  }

  // Code check (naive)
  const codeIndicators = [
    'function', 'const', 'let', 'var', 'class', 'import', 'export', 
    'def ', 'struct ', 'package ', 'public ', 'private ', 'return ',
    '=>', '();', '[]', '{}'
  ];
  
  let score = 0;
  // Check for multi-line to distinguish from simple text sentences
  const isMultiLine = content.split('\n').length > 1;
  
  codeIndicators.forEach(ind => {
    if (content.includes(ind)) score++;
  });
  
  // Must have some structure or keywords
  if (score >= 2 || (isMultiLine && score >= 1 && (content.includes('{') || content.includes(';')))) { 
    return 'code';
  }

  return 'text';
}
