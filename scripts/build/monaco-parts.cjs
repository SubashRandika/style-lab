// Monaco's helper for starting workers also imports every editor feature. We choose the features
// ourselves in src/features/workspace/editor/monaco.ts, so those imports are taken out. Besides
// their size, they arrive after the editor has started, and then fail.
module.exports = function monacoParts(source) {
  const result = source.replace(/^import '\.\.\/\.\.\/(editor|base)\/[^']+';$/gm, '')
  if (result === source) throw new Error('monaco-parts: nothing to take out. Has Monaco changed?')
  return result
}
