// YangDvu VIP - RevenueCat Locket Gold & Effect Pack (Clean, No Obfuscation)
(function () {
  var obj = {};
  try {
    obj = JSON.parse(($response && $response.body) || "{}");
  } catch (e) {
    obj = {};
  }
  if (!obj || typeof obj !== "object") obj = {};

  var goldSub = {
    auto_resume_date: null,
    display_name: "locket_1600_1y",
    is_sandbox: false,
    ownership_type: "PURCHASED",
    billing_issues_detected_at: null,
    management_url: "https://apps.apple.com/account/subscriptions",
    period_type: "normal",
    price: { amount: 399000.0, currency: "VND" },
    expires_date: "9999-01-09T10:10:14Z",
    grace_period_expires_date: null,
    refunded_at: null,
    unsubscribe_detected_at: null,
    original_purchase_date: "2005-01-09T10:10:15Z",
    purchase_date: "2005-01-09T10:10:14Z",
    store: "app_store",
    store_transaction_id: "2000001108724193"
  };

  var goldEnt = {
    grace_period_expires_date: null,
    purchase_date: "2005-01-09T10:10:14Z",
    original_purchase_date: "2005-01-09T10:10:15Z",
    product_identifier: "locket_1600_1y",
    product_plan_identifier: "locket_1600_1y",
    ownership_type: "PURCHASED",
    store: "app_store",
    is_sandbox: false,
    unsubscribe_detected_at: null,
    billing_issues_detected_at: null,
    expires_date: "9999-01-09T10:10:14Z"
  };

  var effectSub = Object.assign({}, goldSub, {
    display_name: "com.locket.Locket.FilterPack_20Photos_500",
    price: { amount: 0.0, currency: "VND" }
  });
  var effectEnt = Object.assign({}, goldEnt, {
    product_identifier: "com.locket.Locket.FilterPack_20Photos_500",
    product_plan_identifier: "com.locket.Locket.FilterPack_20Photos_500"
  });

  obj.subscriber = obj.subscriber || {};
  obj.subscriber.subscriptions = obj.subscriber.subscriptions || {};
  obj.subscriber.entitlements = obj.subscriber.entitlements || {};
  obj.subscriber.non_subscriptions = obj.subscriber.non_subscriptions || {};
  obj.subscriber.other_purchases = obj.subscriber.other_purchases || {};

  var subKeys = [
    "locket_1600_1y", "Gold", "gold", "pro", "locket_gold", "Locket Gold",
    "holiday_effects", "camera_filters", "camera_filter", "filters", "filter",
    "ai_filters", "ai_filter", "locket_gold_yearly", "gold_yearly"
  ];
  for (var i = 0; i < subKeys.length; i++) {
    obj.subscriber.subscriptions[subKeys[i]] = goldSub;
  }
  obj.subscriber.subscriptions["com.locket.Locket.FilterPack_20Photos_500"] = effectSub;

  var entKeys = [
    "Gold", "gold", "pro", "locket_gold", "Locket Gold",
    "holiday_effects", "camera_filters", "camera_filter", "holiday_filter",
    "holidays", "effects", "filters", "filter", "ai_filters", "ai_filter",
    "locket_gold_yearly", "gold_yearly"
  ];
  for (var j = 0; j < entKeys.length; j++) {
    obj.subscriber.entitlements[entKeys[j]] = goldEnt;
  }
  obj.subscriber.entitlements["effect_pack_20"] = effectEnt;

  obj.request_date = obj.request_date || new Date().toISOString();
  obj.request_date_ms = obj.request_date_ms || Date.now();

  var rawHeaders = ($response && $response.headers) || {};
  var respHeaders = {};
  var stripResp = {
    "content-encoding": 1,
    "content-length": 1,
    "transfer-encoding": 1,
    "etag": 1,
    "x-revenuecat-etag": 1
  };
  var hk = Object.keys(rawHeaders);
  for (var h = 0; h < hk.length; h++) {
    if (!stripResp[hk[h].toLowerCase()]) {
      respHeaders[hk[h]] = rawHeaders[hk[h]];
    }
  }
  respHeaders["content-type"] = "application/json; charset=utf-8";

  $done({
    status: 200,
    headers: respHeaders,
    body: JSON.stringify(obj)
  });
})();
