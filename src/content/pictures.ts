/** Pictures cannot come from anywhere else, so they are part of the page. All are 300 by 200. */
export const picture = (shapes: string) =>
  `data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200' preserveAspectRatio='none'>${shapes}</svg>`.replace(/[<>#]/g, encodeURIComponent)}`

export const hill = picture(
  "<path fill='#b9cbe0' d='M0 0h300v200H0z'/><circle cx='200' cy='80' r='40' fill='#fff'/><path fill='#1c2430' d='M0 200 110 90l110 110z'/>",
)
export const face = picture(
  "<path fill='#b9cbe0' d='M0 0h300v200H0z'/><circle cx='150' cy='85' r='45' fill='#1c2430'/><path fill='#1c2430' d='M70 200a80 60 0 0 1 160 0z'/>",
)

const jacket = (back: string, cloth: string, seam: string) =>
  picture(
    `<path fill='${back}' d='M0 0h300v200H0z'/><path fill='${cloth}' d='m122 36-46 24-16 92 26 6 10-44v64h108v-64l10 44 26-6-16-92-46-24-28 14z'/><path stroke='${seam}' stroke-width='3' fill='none' d='M150 50v128M112 128h24M164 128h24'/>`,
  )
export const greenJacket = jacket('#e3e9e4', '#1f5f4a', '#a9cdbd')
export const rustJacket = jacket('#f1e6df', '#a3431a', '#f0c4ab')
export const greyJacket = jacket('#e4e8ee', '#4a5669', '#b9c4d4')
