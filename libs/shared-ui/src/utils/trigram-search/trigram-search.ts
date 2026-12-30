const MIN_TRIGRAM_TOKEN_LENGTH = 3;
const MIN_TRIGRAM_SIMILARITY = 0.4;

export function matchesTrigramSearch(query: string, text: string): boolean {
  const queryTokens = tokenize(query);

  if (!queryTokens.length) {
    return true;
  }

  const textTokens = tokenize(text);

  if (!textTokens.length) {
    return false;
  }

  return queryTokens.every((queryToken) =>
    textTokens.some((textToken) => tokenMatches(queryToken, textToken)),
  );
}

function tokenize(value: string): string[] {
  const normalized = value
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

  return normalized ? normalized.split(/\s+/) : [];
}

function tokenMatches(queryToken: string, textToken: string): boolean {
  if (textToken.includes(queryToken)) {
    return true;
  }

  if (queryToken.length < MIN_TRIGRAM_TOKEN_LENGTH) {
    return false;
  }

  return trigramSimilarity(queryToken, textToken) >= MIN_TRIGRAM_SIMILARITY;
}

function trigramSimilarity(first: string, second: string): number {
  const firstTrigrams = toTrigrams(first);
  const secondTrigrams = toTrigrams(second);
  let intersection = 0;

  for (const trigram of firstTrigrams) {
    if (secondTrigrams.has(trigram)) {
      intersection += 1;
    }
  }

  return (2 * intersection) / (firstTrigrams.size + secondTrigrams.size);
}

function toTrigrams(word: string): Set<string> {
  const padded = ` ${word} `;
  const trigrams = new Set<string>();

  for (let index = 0; index + 3 <= padded.length; index += 1) {
    trigrams.add(padded.slice(index, index + 3));
  }

  return trigrams;
}
