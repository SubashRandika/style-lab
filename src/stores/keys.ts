export const THEME_KEY = 'stylelab:theme'
export const PREFERENCES_KEY = 'stylelab:preferences'

/**
 * Runs in <head> before the first paint, so a saved theme never flashes the wrong colours and a
 * hidden sidebar never appears for a moment. Saved panel sizes need React, so "restoring" hides the
 * lesson panels until they apply. "system" stores nothing: tokens.css follows the
 * operating system by default.
 */
export const headScript = `try{var d=document.documentElement.dataset,t=localStorage.getItem('${THEME_KEY}');if(t==='light'||t==='dark')d.theme=t;var p=JSON.parse(localStorage.getItem('${PREFERENCES_KEY}'));if(p&&p.state){d.restoring='';if(p.state.sidebarOpen===false)d.sidebar='closed'}}catch{}`
