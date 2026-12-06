/***********************************************
> deleteHeader & Anti-Cache 304 by minhhiep08
***********************************************/	

const version = 'V2.0.0';

const headersToStrip = new Set([
  'x-revenuecat-etag',
  'if-none-match',
  'if-modified-since',
  'etag',
  'x-goog-if-none-match',
  'x-goog-if-modified-since',
  'x-goog-etag',
  'cache-control',
  'pragma'
]);

let modifiedHeaders = (typeof $request !== "undefined" && $request && $request.headers) ? Object.assign({}, $request.headers) : {};

for (let key of Object.keys(modifiedHeaders)) {
  if (headersToStrip.has(key.toLowerCase())) {
    delete modifiedHeaders[key];
  }
}
modifiedHeaders['Cache-Control'] = 'no-cache';
modifiedHeaders['Pragma'] = 'no-cache';

$done({ headers: modifiedHeaders });
