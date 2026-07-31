const LEET_MAP: Record<string, string> = {
  '0': 'o',
  '1': 'i',
  '2': 'z',
  '3': 'e',
  '4': 'a',
  '5': 's',
  '6': 'g',
  '7': 't',
  '8': 'b',
  '9': 'g',
  '@': 'a',
  '$': 's',
  '!': 'i',
  '+': 't',
  '€': 'e',
  '£': 'l',
};

const CYRILLIC_MAP: Record<string, string> = {
  'а': 'a',
  'е': 'e',
  'о': 'o',
  'р': 'p',
  'с': 'c',
  'у': 'y',
  'х': 'x',
  'ё': 'e',
};

const SEPARATOR_REGEX = /[\s.\-_*,|/\\@#$%^&!+=?~`"'()[\]{}<>]/g;

export function normalizeText(input: string): string {
  let text = input.toLowerCase().normalize('NFKC');

  text = text.replace(/[а-яё]/g, (char) => CYRILLIC_MAP[char] ?? char);
  text = text.replace(SEPARATOR_REGEX, '');
  text = text
    .split('')
    .map((char) => LEET_MAP[char] ?? char)
    .join('');
  text = text.replace(/(.)\1{2,}/g, '$1$1');

  return text;
}

export function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .split(/[\s.\-_*,|/\\@#$%^&!+=?~`"'()[\]{}<>]+/)
    .map((t) => normalizeText(t))
    .filter((t) => t.length >= 2);
}

export function buildObfuscationPattern(word: string): RegExp {
  const chars = normalizeText(word).split('');
  const parts = chars.map((char) => {
    const alts = [char];
    if (char === 'a') alts.push('@', '4');
    if (char === 'e') alts.push('3', '€');
    if (char === 'i') alts.push('1', '!');
    if (char === 'o') alts.push('0');
    if (char === 's') alts.push('$', '5');
    if (char === 't') alts.push('7', '+');
    if (char === 'x') alts.push('х');
    return `[${alts.join('')}]`;
  });

  return new RegExp(parts.join('[\\s._\\-*@#$%!+=?~`"\'()\\[\\]{}<>]*'), 'i');
}
