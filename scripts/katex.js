const css = hexo.extend.helper.get("css").bind(hexo);
hexo.extend.injector.register(
  "head_end",
  () => {
    return css(
      "https://cdn.jsdelivr.net/npm/katex/dist/katex.min.css",
    );
});
