/** Writes one rule. A lesson's CSS always starts with a rule for the element it is about. */
export const rule = (selector: string, declarations: string) =>
  `${selector} {\n  ${declarations.split('; ').join(';\n  ')};\n}`
