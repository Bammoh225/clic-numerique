import React from 'react';

// Mise en forme simple des articles, en syntaxe Markdown :
//   ***gras et italique***   **gras**   *italique*
// Le texte est converti en éléments React (jamais en HTML brut) : aucun risque d'injection.
const PATTERN = /\*\*\*(?!\s)([^*\n]+?)(?<!\s)\*\*\*|\*\*(?!\s)([^*\n]+?)(?<!\s)\*\*|\*(?!\s)([^*\n]+?)(?<!\s)\*/g;

export function renderInline(text) {
  const parts = [];
  let last = 0;
  let key = 0;
  for (const match of text.matchAll(PATTERN)) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const [, boldItalic, bold, italic] = match;
    if (boldItalic) parts.push(<strong key={key++}><em>{boldItalic}</em></strong>);
    else if (bold) parts.push(<strong key={key++}>{bold}</strong>);
    else parts.push(<em key={key++}>{italic}</em>);
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

// Paragraphes séparés par une ligne vide, comme sur la page Article.
export const toParagraphs = (content) => (content || '').split(/\n{2,}/).filter(Boolean);

// Ajoute ou retire le gras (`**`) ou l'italique (`*`) autour de la sélection d'un <textarea>.
// On compte les étoiles qui entourent la sélection : 1 = italique, 2 = gras, 3 = gras + italique.
// Renvoie le nouveau texte et la sélection à restaurer.
export function toggleMarker(value, start, end, marker) {
  const n = marker.length; // 2 pour le gras, 1 pour l'italique

  // Si la sélection inclut elle-même les étoiles (« **mot** » sélectionné en entier), on les met de côté.
  while (end - start >= 2 && value[start] === '*' && value[end - 1] === '*') { start += 1; end -= 1; }

  // Les espaces au bord de la sélection restent hors des marqueurs (sinon le Markdown ne s'applique pas).
  while (start < end && /\s/.test(value[start])) start += 1;
  while (end > start && /\s/.test(value[end - 1])) end -= 1;

  let before = 0;
  while (value[start - before - 1] === '*') before += 1;
  let after = 0;
  while (value[end + after] === '*') after += 1;
  const stars = Math.min(before, after);
  const active = n === 2 ? stars >= 2 : stars % 2 === 1;

  if (active) {
    return { value: value.slice(0, start - n) + value.slice(start, end) + value.slice(end + n), start: start - n, end: end - n };
  }
  const core = start === end ? 'texte' : value.slice(start, end);
  return {
    value: value.slice(0, start) + marker + core + marker + value.slice(end),
    start: start + n,
    end: start + n + core.length,
  };
}
