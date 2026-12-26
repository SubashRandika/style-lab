export const THEME_KEY = 'stylelab:theme'

/**
 * Runs in <head> before the first paint, so a saved theme never flashes the wrong colours.
 * "system" stores nothing: tokens.css follows the operating system by default.
 */
export const themeScript = `try{var t=localStorage.getItem('${THEME_KEY}');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch{}`
