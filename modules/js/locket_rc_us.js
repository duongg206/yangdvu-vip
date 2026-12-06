// YangDvu VIP - Force US country_code, time_zone & anti-cache/US headers on Firebase Remote Config fetch
(function () {
  if (typeof $request === "undefined" || !$request) {
    $done({});
    return;
  }

  var headers = Object.assign({}, $request.headers || {});
  var strip = {
    "if-none-match": 1,
    "if-modified-since": 1,
    "etag": 1,
    "x-goog-if-none-match": 1,
    "x-goog-if-modified-since": 1,
    "x-goog-etag": 1,
    "cache-control": 1,
    "pragma": 1
  };
  var keys = Object.keys(headers);
  for (var i = 0; i < keys.length; i++) {
    if (strip[keys[i].toLowerCase()]) {
      delete headers[keys[i]];
    }
  }
  headers["Cache-Control"] = "no-cache";
  headers["Pragma"] = "no-cache";
  headers["X-Forwarded-For"] = "8.8.8.8";
  headers["CF-Connecting-IP"] = "8.8.8.8";
  headers["True-Client-IP"] = "8.8.8.8";
  headers["Fastly-Client-IP"] = "8.8.8.8";
  headers["X-Real-IP"] = "8.8.8.8";
  headers["CF-IPCountry"] = "US";

  var result = { headers: headers };
  try {
    if ($request.method === "POST" && $request.body) {
      var body = typeof $request.body === "string" ? JSON.parse($request.body) : $request.body;
      if (body && typeof body === "object") {
        body.country_code = "us";
        body.time_zone = "America/New_York";
        result.body = JSON.stringify(body);
      }
    }
  } catch (e) {}

  $done(result);
})();
