const { defineConfig } = require('@vue/cli-service');

/**
 * The nth variable name of the minifier: the alphabet of terser without `$`.
 * Self-contained: terser-webpack-plugin serializes it into a worker, so it cannot use outer constants.
 */
function nthName(index) {
  const FIRST_CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_';
  const NEXT_CHARS = `${FIRST_CHARS}0123456789`;
  let name = '';
  let chars = FIRST_CHARS;
  let rest = index + 1;
  do {
    rest -= 1;
    name += chars[rest % chars.length];
    rest = Math.floor(rest / chars.length);
    chars = NEXT_CHARS;
  } while (rest > 0);
  return name;
}

module.exports = defineConfig({
  transpileDependencies: true,
  lintOnSave: false,
  publicPath: './',
  outputDir: 'dist',
  assetsDir: 'assets',
  css: {
    extract: true,
  },
  productionSourceMap: false,
  chainWebpack: (config) => {
    // Minified names never contain `$`: to a grep for jQuery, `$(` and `$.error` of core-js, jsPDF or Preact look the same as jQuery.
    config.optimization.minimizer('terser').tap((args) => {
      args[0].terserOptions.mangle = { ...args[0].terserOptions.mangle, nth_identifier: { get: nthName } };
      return args;
    });
  },
});
