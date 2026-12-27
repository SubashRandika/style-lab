/**
 * StyleLab is in English, but React Aria puts its hidden labels in 34 languages into every page.
 * This build step keeps the English ones. Numbers still follow the browser's language.
 */
module.exports = (source) => {
  const english = source
    .replace(/^import \S+ from "[^"]*\/(?!en-US\.)[a-z]{2}-[A-Z]{2}\.mjs";$/gm, '')
    .replace(/^ {4}"(?!en-US")[a-z]{2}-[A-Z]{2}": \S+$/gm, '')
  // A new library version may be laid out differently. Say so, instead of silently doing nothing.
  if (!english.includes('"en-US"') || /"fr-FR"|fr-FR\.mjs/.test(english))
    throw new Error('english-only.cjs no longer matches the language files of React Aria.')
  return english
}
