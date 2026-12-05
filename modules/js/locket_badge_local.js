// YangDvu VIP - Local Badge & Unblur (100% Local, Zero External Worker, Zero Telemetry)
(function () {
  var SELF_UID_KEY = "YDV_LOCKET_SELF_UID";
  var req = typeof $request !== "undefined" && $request ? $request : {};
  var reqUrl = req.url || "";
  var reqHeaders = req.headers || {};

  function applyGoldBadge(target) {
    if (!target || typeof target !== "object") return;
    target.badge = "locket_gold";
    target.badge_tier = "gold";
    target.show_badge = true;
    target.is_gold = true;
    target.has_gold = true;
    target.gold = true;
    target.gold_subscription = true;
    target.has_gold_subscription = true;
    target.tier = "gold";
    target.subscription_status = "active";
  }

  function extractSelfUidFromHeaders(headers) {
    if (!headers || typeof headers !== "object") return null;
    var auth = headers.authorization || headers.Authorization || headers.AUTHORIZATION || "";
    if (!auth || typeof auth !== "string") return null;
    var token = auth.replace(/^Bearer\s+/i, "").trim();
    var parts = token.split(".");
    if (parts.length < 2) return null;
    try {
      var b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
      var output = "";
      var str = b64.replace(/=+$/, "");
      for (
        var bc = 0, bs = 0, buffer, idx = 0;
        (buffer = str.charAt(idx++));
        ~buffer && ((bs = bc % 4 ? bs * 64 + buffer : buffer), bc++ % 4)
          ? (output += String.fromCharCode(255 & (bs >> ((-2 * bc) & 6))))
          : 0
      ) {
        buffer = chars.indexOf(buffer);
      }
      if (output) {
        var payload = JSON.parse(output);
        return payload.user_id || payload.sub || payload.uid || null;
      }
    } catch (e) {}
    return null;
  }

  if (typeof $response === "undefined") {
    var outHeaders = Object.assign({}, reqHeaders);
    var keys = Object.keys(outHeaders);
    for (var i = 0; i < keys.length; i++) {
      var low = keys[i].toLowerCase();
      if (low === "if-none-match" || low === "if-modified-since" || low === "x-revenuecat-etag") {
        delete outHeaders[keys[i]];
      }
    }
    $done({ headers: outHeaders });
    return;
  }

  if (reqUrl.indexOf("generateFilteredImage") !== -1) {
    $done({});
    return;
  }

  var body = $response.body;
  var status = $response.status || $response.statusCode || 200;
  if (!body || typeof body !== "string") {
    $done({});
    return;
  }

  var customArg = typeof $argument === "string" ? $argument.toLowerCase() : "";
  var unlockAllFriends = customArg.indexOf("all_friends=true") !== -1 || customArg.indexOf("gold_all=true") !== -1;

  var myUid = extractSelfUidFromHeaders(reqHeaders);
  if (myUid && typeof $persistentStore !== "undefined") {
    try { $persistentStore.write(String(myUid), SELF_UID_KEY); } catch (e) {}
  } else if (!myUid && typeof $persistentStore !== "undefined") {
    try { myUid = $persistentStore.read(SELF_UID_KEY); } catch (e) {}
  }

  try {
    var obj = JSON.parse(body);
    var isFriendsOrFeed = /getFriends|getUsers|fetchFriends|getRecipients|recipients|moments|fetchMoments|getMoments|contacts/i.test(reqUrl);
    if (!isFriendsOrFeed && (status === 400 || status === 402 || status === 403)) {
      status = 200;
    }

    var falseFlags = [
      "is_locked", "locked", "requires_gold", "require_gold",
      "gold_only", "is_gold_only", "paywall", "show_paywall",
      "show_upsell", "upsell", "blurred", "is_blurred", "needs_gold"
    ];
    var trueFlags = [
      "can_view", "unlocked", "is_unlocked", "is_free", "free",
      "can_use_filter", "allowed", "can_use_filters"
    ];

    function transformNode(node) {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) {
        for (var i = 0; i < node.length; i++) transformNode(node[i]);
        return;
      }

      var actual = node.user && typeof node.user === "object" ? node.user : node;
      var nodeUid = String(actual.uid || actual.user_id || actual.id || node.uid || node.user_id || node.id || "").toLowerCase().trim();
      var isSelf = Boolean(
        (myUid && nodeUid && nodeUid === String(myUid).toLowerCase()) ||
        (typeof node.email === "string" && node.email.indexOf("@") !== -1) ||
        node.push_token ||
        node.fcm_token
      );

      if (isSelf) {
        applyGoldBadge(node);
        node.can_use_filters = true;
        node.can_use_gold_features = true;
        node.can_generate_filtered_image = true;
        node.can_create_filtered_image = true;
        node.has_ai_access = true;
        node.filter_access = true;
      } else if (unlockAllFriends) {
        applyGoldBadge(node);
      }

      for (var f = 0; f < falseFlags.length; f++) {
        if (falseFlags[f] in node) node[falseFlags[f]] = false;
      }
      for (var t = 0; t < trueFlags.length; t++) {
        if (trueFlags[t] in node) node[trueFlags[t]] = true;
      }

      var clearUrl = node.unblurred_url || node.unlocked_url || node.result_url || node.image_url || node.transformed_image_url || node.url;
      if (clearUrl && typeof clearUrl === "string" && clearUrl.indexOf("http") === 0) {
        if ("blurred_url" in node) node.blurred_url = clearUrl;
        if ("blurred_image_url" in node) node.blurred_image_url = clearUrl;
        if ("preview_url" in node && node.is_blurred) node.preview_url = clearUrl;
      }

      var keys = Object.keys(node);
      for (var k = 0; k < keys.length; k++) {
        var key = keys[k];
        if (key !== "badge" && key !== "is_gold" && key !== "has_gold" && key !== "tier" && key !== "gold") {
          transformNode(node[key]);
        }
      }
    }

    transformNode(obj);

    var respHeaders = Object.assign({}, $response.headers || {});
    delete respHeaders["Content-Encoding"];
    delete respHeaders["content-encoding"];
    delete respHeaders["Content-Length"];
    delete respHeaders["content-length"];
    delete respHeaders["Transfer-Encoding"];
    delete respHeaders["transfer-encoding"];
    respHeaders["content-type"] = "application/json; charset=utf-8";

    $done({ status: status, headers: respHeaders, body: JSON.stringify(obj) });
  } catch (e) {
    $done({});
  }
})();
