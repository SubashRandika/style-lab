// @ts-check
// The second script for the preview frame: the X-Ray views that a page only needs when one is open.
// The app hands it over as text (client.ts), and the policy of the frame allows exactly this file.
// bridge.js calls it once with its own helpers, and then one of these functions for each measurement.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
var stylelabLens = (/** @type {any} */ tools) => ({
  responsive: () => ({ data: { width: tools.window.innerWidth }, html: '' }),
})
