#!/usr/bin/env node
/* Local static server for the portfolio site. No dependencies.
   Usage: node server.js [port]   (default port 3000, or PORT env) */
var http = require("http");
var fs = require("fs");
var path = require("path");
var cp = require("child_process");

var ROOT = __dirname;
var PORT = parseInt(process.argv[2] || process.env.PORT || "3000", 10);

var MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".pdf": "application/pdf"
};

function send(res, status, body, headers) {
  res.writeHead(status, Object.assign({ "Cache-Control": "no-store" }, headers || {}));
  res.end(body);
}

function resolvePath(urlPath) {
  var decoded;
  try {
    decoded = decodeURIComponent(urlPath.split("?")[0].split("#")[0]);
  } catch (e) {
    return null;
  }
  var rel = decoded.replace(/^\/+/, "");
  if (rel === "") rel = "index.html";
  var target = path.resolve(ROOT, rel);
  var rootWithSep = ROOT.endsWith(path.sep) ? ROOT : ROOT + path.sep;
  if (target !== ROOT && target.indexOf(rootWithSep) !== 0) return null;
  return target;
}

var server = http.createServer(function (req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    send(res, 405, "Method Not Allowed", { "Content-Type": "text/plain; charset=utf-8" });
    return;
  }
  var target = resolvePath(req.url || "/");
  if (!target) {
    send(res, 403, "Forbidden", { "Content-Type": "text/plain; charset=utf-8" });
    return;
  }
  fs.stat(target, function (err, stat) {
    if (!err && stat.isDirectory()) {
      target = path.join(target, "index.html");
    }
    fs.readFile(target, function (readErr, data) {
      if (readErr) {
        send(res, 404, "Not Found", { "Content-Type": "text/plain; charset=utf-8" });
        return;
      }
      var type = MIME[path.extname(target).toLowerCase()] || "application/octet-stream";
      res.writeHead(200, {
        "Content-Type": type,
        "Content-Length": data.length,
        "Cache-Control": "no-store"
      });
      if (req.method === "HEAD") res.end();
      else res.end(data);
    });
  });
});

server.on("error", function (err) {
  if (err && err.code === "EADDRINUSE") {
    console.error("Port " + PORT + " is busy. Try: node server.js " + (PORT + 1) + "  (or set PORT)");
  } else {
    console.error("Server error: " + (err && err.message ? err.message : err));
  }
  process.exit(1);
});

server.listen(PORT, "127.0.0.1", function () {
  var url = "http://localhost:" + PORT + "/";
  console.log("Portfolio running at " + url);
  console.log("Press Ctrl+C to stop.");
  if (process.env.NO_OPEN) return;
  try {
    if (process.platform === "win32") {
      cp.exec('start "" "' + url + '"', function () {});
    } else if (process.platform === "darwin") {
      cp.exec('open "' + url + '"', function () {});
    } else {
      cp.exec('xdg-open "' + url + '"', function () {});
    }
  } catch (e) {
    /* opening the browser is optional */
  }
});
