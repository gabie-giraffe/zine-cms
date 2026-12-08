// The default theme. A zine uses it when it has no theme/ folder of its own.
// To make your own: copy this folder to <zine>/theme/ and edit.
/** @type {import('../lib/types').ThemeConfig} */
export default {
  name: 'default',
  layouts: ['default', 'editorial'],
  defaultLayout: 'default',
  overrides: ['background', 'text', 'accent', 'font'],
};
