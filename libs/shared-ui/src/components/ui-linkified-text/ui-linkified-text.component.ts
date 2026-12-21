import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type LinkifiedPart = { text: string; href: string | null };

const URL_PATTERN = /(?:https?:\/\/|www\.)[^\s<>"']+/gi;
const TRAILING_PUNCTUATION = /[.,;:!?)\]}>]+$/;

function linkify(text: string): LinkifiedPart[] {
  const parts: LinkifiedPart[] = [];
  let cursor = 0;

  for (const match of text.matchAll(URL_PATTERN)) {
    const raw = match[0];
    const index = match.index ?? 0;
    const punctuation = raw.match(TRAILING_PUNCTUATION)?.[0] ?? '';
    const url = raw.slice(0, raw.length - punctuation.length);

    if (index > cursor) {
      parts.push({ text: text.slice(cursor, index), href: null });
    }

    if (url) {
      parts.push({ text: url, href: /^https?:\/\//i.test(url) ? url : `https://${url}` });
    }

    if (punctuation) {
      parts.push({ text: punctuation, href: null });
    }

    cursor = index + raw.length;
  }

  if (cursor < text.length) {
    parts.push({ text: text.slice(cursor), href: null });
  }

  return parts.length ? parts : [{ text, href: null }];
}

@Component({
  selector: 'lib-linkified-text',
  templateUrl: './ui-linkified-text.component.html',
  styleUrl: './ui-linkified-text.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiLinkifiedTextComponent {
  readonly text = input.required<string>();
  protected readonly parts = computed(() => linkify(this.text()));
}
