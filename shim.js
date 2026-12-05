// The artifact host serves standard web media types only, so zip-format files (wheels, the Python
// standard library) are stored with an extra ".wasm" suffix. This rewrites those requests.
(function () {
  var g = typeof self !== "undefined" ? self : window;
  var orig = g.fetch.bind(g);
  g.fetch = function (input, init) {
    var u = typeof input === "string" ? input : (input && input.url) || String(input);
    if (/\.(whl|zip)(\?|$)/.test(u)) u = u.replace(/\.(whl|zip)(\?|$)/, ".$1.wasm$2");
    return orig(u, init);
  };
})();
