// CloudFront Function (viewer request, cloudfront-js-2.0).
// Le bucket S3 est privé et lu via son point de terminaison REST, qui ne
// connaît pas les "documents d'index" du mode site web. Cette fonction
// reproduit ce comportement :
//   /equipe/  -> sert /equipe/index.html
//   /equipe   -> redirection 301 vers /equipe/ (la chaîne de requête est conservée)
//   /_nuxt/x.js, /favicon.ico... (avec une extension) -> inchangé
function handler(event) {
  var request = event.request;
  var uri = request.uri;

  if (uri.charAt(uri.length - 1) === '/') {
    request.uri = uri + 'index.html';
    return request;
  }

  var lastSegment = uri.substring(uri.lastIndexOf('/') + 1);
  if (lastSegment.indexOf('.') === -1) {
    return {
      statusCode: 301,
      statusDescription: 'Moved Permanently',
      headers: {
        location: { value: uri + '/' + querystring(request.querystring) },
        'cache-control': { value: 'public, max-age=3600' },
      },
    };
  }

  return request;
}

function querystring(qs) {
  var parts = [];
  for (var key in qs) {
    var param = qs[key];
    var values = param.multiValue ? param.multiValue : [param];
    for (var i = 0; i < values.length; i++) {
      parts.push(values[i].value === '' ? key : key + '=' + values[i].value);
    }
  }
  return parts.length ? '?' + parts.join('&') : '';
}
