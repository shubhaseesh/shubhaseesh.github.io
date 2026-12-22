/** Runs before the first paint, so the page never flashes the wrong theme. */
export const themeScript = `(function(){var t;try{t=localStorage.getItem("theme")}catch(e){}
if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
document.documentElement.dataset.theme=t})()`;
