export type Module = { slug: string; title: string; summary: string }

/** All 24 modules, in curriculum order. */
export const modules: Module[] = [
  {
    slug: 'fundamentals',
    title: 'CSS fundamentals',
    summary: 'How rules are written, read and turned into values.',
  },
  {
    slug: 'selectors',
    title: 'Selectors',
    summary: 'Choosing exactly which elements a rule applies to.',
  },
  {
    slug: 'cascade',
    title: 'Cascade and inheritance',
    summary: 'Why one declaration wins over another.',
  },
  {
    slug: 'colors',
    title: 'Colours',
    summary: 'Colour spaces, transparency, mixing and contrast.',
  },
  {
    slug: 'units',
    title: 'Units, values and functions',
    summary: 'From pixels to clamp(), and when to use each.',
  },
  {
    slug: 'box-model',
    title: 'Box model and sizing',
    summary: 'What makes an element as big as it is.',
  },
  {
    slug: 'typography',
    title: 'Typography and text',
    summary: 'Fonts, spacing, wrapping and overflow.',
  },
  {
    slug: 'backgrounds',
    title: 'Backgrounds',
    summary: 'Images, gradients and how they fill a box.',
  },
  {
    slug: 'borders',
    title: 'Borders and outlines',
    summary: 'Edges, corners, shadows and focus rings.',
  },
  {
    slug: 'display',
    title: 'Display and document flow',
    summary: 'How boxes line up before you position anything.',
  },
  {
    slug: 'positioning',
    title: 'Positioning and stacking',
    summary: 'Moving elements, and what appears on top.',
  },
  { slug: 'flexbox', title: 'Flexbox', summary: 'Sharing space along one direction.' },
  { slug: 'grid', title: 'CSS Grid', summary: 'Rows and columns that work together.' },
  {
    slug: 'multi-column',
    title: 'Multi-column and fragmentation',
    summary: 'Text across columns and pages.',
  },
  {
    slug: 'responsive',
    title: 'Responsive design',
    summary: 'Layouts that adapt to the space they have.',
  },
  {
    slug: 'images',
    title: 'Images and replaced elements',
    summary: 'Fitting pictures and video without distortion.',
  },
  { slug: 'effects', title: 'Visual effects', summary: 'Filters, blending, masks and clipping.' },
  {
    slug: 'transforms',
    title: 'Transforms and perspective',
    summary: 'Moving, turning and scaling in 2D and 3D.',
  },
  {
    slug: 'animations',
    title: 'Transitions and animations',
    summary: 'Change over time, with care for reduced motion.',
  },
  {
    slug: 'scrolling',
    title: 'Scrolling and overflow',
    summary: 'What happens when content does not fit.',
  },
  {
    slug: 'interaction',
    title: 'Interaction and UI states',
    summary: 'Hover, focus, validity and form controls.',
  },
  {
    slug: 'modern-css',
    title: 'Modern CSS language features',
    summary: 'Custom properties, nesting, layers and scope.',
  },
  {
    slug: 'internationalization',
    title: 'Internationalisation and accessibility',
    summary: 'Every language, direction and reader.',
  },
  {
    slug: 'engineering',
    title: 'Advanced CSS engineering',
    summary: 'Performance, architecture and print.',
  },
]
