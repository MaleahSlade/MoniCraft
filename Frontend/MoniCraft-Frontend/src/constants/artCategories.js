export const ART_CATEGORIES = {
  charcoal: 'Charcoal',
  collage: 'Collage',
  mixedmedia: 'Mixed Media',
};

// Describes a picture for screen readers, with or without a title
export const artName = (piece) =>
  piece.title || piece.caption || `Untitled ${ART_CATEGORIES[piece.category].toLowerCase()} artwork`;
