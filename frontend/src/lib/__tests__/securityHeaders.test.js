const fs = require("fs");
const path = require("path");

const indexHtml = fs.readFileSync(path.join(__dirname, "../../../public/index.html"), "utf8");
const indexCss = fs.readFileSync(path.join(__dirname, "../../index.css"), "utf8");
const swJs = fs.readFileSync(path.join(__dirname, "../../../public/sw.js"), "utf8");

describe("viewport", () => {
  test("allows pinch zoom and keeps viewport-fit=cover", () => {
    const match = indexHtml.match(/<meta name="viewport" content="([^"]+)"/);
    expect(match).toBeTruthy();
    const content = match[1];
    expect(content).toMatch(/width=device-width/);
    expect(content).toMatch(/initial-scale=1/);
    expect(content).toMatch(/viewport-fit=cover/);
    expect(content).not.toMatch(/maximum-scale/);
    expect(content).not.toMatch(/user-scalable\s*=\s*no/);
  });
});

describe("content security policy", () => {
  const match = indexHtml.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);

  test("is present as a meta tag for GitHub Pages", () => {
    expect(match).toBeTruthy();
  });

  test("allows only the origins the app actually uses", () => {
    const csp = match[1];
    expect(csp).toMatch(/default-src 'self'/);
    expect(csp).toMatch(/script-src 'self'/);
    expect(csp).not.toMatch(/script-src[^;]*unsafe-inline/);
    expect(csp).not.toMatch(/script-src[^;]*unsafe-eval/);
    expect(csp).toMatch(/style-src 'self' 'unsafe-inline'/);
    expect(csp).toMatch(/font-src 'self'/);
    expect(csp).toMatch(/connect-src[^;]*https:\/\/openrouter\.ai/);
    expect(csp).toMatch(/worker-src 'self'/);
    expect(csp).toMatch(/img-src 'self' data: blob:/);
    expect(csp).not.toMatch(/https:\/\/fonts\.googleapis\.com/);
    expect(csp).not.toMatch(/\*/);
  });

  test("the GitHub Pages SPA restore script is an external self-hosted file", () => {
    expect(indexHtml).toMatch(/<script src="%PUBLIC_URL%\/spa-redirect\.js"><\/script>/);
    expect(indexHtml).not.toMatch(/sessionStorage\.redirect/);
    expect(swJs).toMatch(/\/spa-redirect\.js/);
  });
});

describe("android one-finger scrolling", () => {
  test("html and body clip horizontal overflow instead of using overflow-x: hidden", () => {
    // overflow-x: hidden on both html and body creates nested scroll
    // containers; Android Chrome/Firefox then require two fingers to scroll.
    expect(indexCss).toMatch(/html\s*\{[^}]*overflow-x:\s*clip/);
    expect(indexCss).toMatch(/body\s*\{[^}]*overflow-x:\s*clip/);
    const cssWithoutComments = indexCss.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(cssWithoutComments).not.toMatch(/overflow-x:\s*hidden/);
  });
});
