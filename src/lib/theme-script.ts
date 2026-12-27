/** Runs before first paint, so the page never flashes the wrong theme. */
export const themeScript = `(()=>{let t;try{t=localStorage.getItem("k57forge:theme")}catch{}const d=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light"})()`;
