// The site's own font files (copied from the build), loaded once before any frame renders.
import { continueRender, delayRender, staticFile } from "remotion";

const handle = delayRender("fonts");
Promise.all([
  new FontFace("Big Shoulders", `url(${staticFile("fonts/big-shoulders.woff2")})`, { weight: "100 900" }).load(),
  new FontFace("Atkinson Hyperlegible Next", `url(${staticFile("fonts/atkinson-400.woff2")})`, { weight: "200 800" }).load(),
])
  .then((faces) => {
    faces.forEach((f) => document.fonts.add(f));
    continueRender(handle);
  })
  .catch((e) => {
    console.error(e);
    continueRender(handle);
  });

// the terminal's face (JetBrains Mono, the site's mono), loaded the same way
const monoHandle = delayRender("mono font");
new FontFace("JetBrains Mono", `url(${staticFile("fonts/jetbrains-mono.woff2")})`, { weight: "100 800" })
  .load()
  .then((f) => {
    document.fonts.add(f);
    continueRender(monoHandle);
  })
  .catch(() => continueRender(monoHandle));
