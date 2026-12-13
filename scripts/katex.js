const css = hexo.extend.helper.get("css").bind(hexo);
const js = hexo.extend.helper.get("js").bind(hexo);
hexo.extend.injector.register(
  "head_end",
  () => {
    return css(
      "https://cdn.jsdelivr.net/npm/katex/dist/katex.min.css",
    );
});

hexo.extend.injector.register(
  "head_end",
  () => {
    return js({
      src: "https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/contrib/copy-tex.min.js",
      integrity: "sha384-Pe2JWbaShhSRT0SESJ9XLPeAsi4yrNi7r/CiH0Coq7giBjK5a6Ae7XcybE8rNlQP",
      crossorigin: "anoymous"
    });
});
