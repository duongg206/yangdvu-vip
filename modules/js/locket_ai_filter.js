// ============================================================
// YangDvu VIP · Locket AI Filter Redirector
// Redirect /generateFilteredImage -> Worker/Server rieng cua ban
// Khong gui Authorization / Cookie ve server AI, loai bo loi response.
// ============================================================
(function () {
  var DEFAULT_BASE = "__BASE_URL__";

  function resolveBaseOrigin() {
    if (typeof $argument === "string" && $argument.trim()) {
      var m = $argument.match(/base=([^,&\s]+)/i);
      if (m && m[1]) {
        try {
          return decodeURIComponent(m[1]).replace(/\/+$/, "");
        } catch (e) {}
      }
    }
    return String(DEFAULT_BASE || "").replace(/\/+$/, "");
  }

  if (typeof $response === "undefined") {
    try {
      if (typeof $request === "undefined" || !$request) {
        $done({});
        return;
      }
      var base = resolveBaseOrigin();
      if (!/^https?:\/\//i.test(base)) {
        $done({});
        return;
      }
      var host = base.replace(/^https?:\/\//i, "").split("/")[0];
      var targetUrl = base + "/generateFilteredImage";
      var qIdx = String($request.url || "").indexOf("?");
      if (qIdx !== -1) {
        targetUrl += String($request.url).slice(qIdx);
      }

      var headers = Object.assign({}, $request.headers || {});
      var stripKeys = [
        "authorization",
        "cookie",
        "if-none-match",
        "if-modified-since",
        "x-firebase-appcheck"
      ];
      var keys = Object.keys(headers);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var low = k.toLowerCase();
        if (stripKeys.indexOf(low) !== -1 || low === "host") {
          delete headers[k];
        }
      }
      headers["Host"] = host;
      headers["X-YangDvu-Module"] = "YangDvu_Locket_AI";

      $done({ url: targetUrl, headers: headers });
      return;
    } catch (e) {
      $done({});
      return;
    }
  }

  try {
    if ($response && $response.body) {
      var obj = {};
      try {
        obj = JSON.parse($response.body);
      } catch (e) {
        $done({});
        return;
      }
      if (obj && typeof obj === "object") {
        delete obj.error;
        delete obj.errors;
        if (obj.result && typeof obj.result === "object") {
          delete obj.result.error;
          delete obj.result.errors;
          obj.result.status = 200;
        }
      }
      $done({
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Access-Control-Allow-Origin": "*"
        },
        body: JSON.stringify(obj)
      });
      return;
    }
  } catch (e) {}

  $done({});
})();
