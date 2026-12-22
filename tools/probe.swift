// Loads a URL in a hidden WKWebView, waits, runs a JS async function body, prints its result and any page errors.
import WebKit
import AppKit
let args = CommandLine.arguments
let url = URL(string: args[1])!, wait = Double(args[2])!, body = args.count > 3 ? args[3] : "return 'loaded'"
class D: NSObject, WKNavigationDelegate {
  var web: WKWebView!
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    DispatchQueue.main.asyncAfter(deadline: .now() + wait) {
      w.callAsyncJavaScript("const r = await (async()=>{" + body + "})(); return JSON.stringify({result: r, errors: window.__errs});", arguments: [:], in: nil, in: .page) { res in
        switch res { case .success(let v): print(v ?? "nil"); case .failure(let e): print("JS FAILED:", e) }
        exit(0)
      }
    }
  }
  func webView(_ w: WKWebView, didFail n: WKNavigation!, withError e: Error) { print("NAV FAIL", e); exit(1) }
  func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) { print("NAV FAIL", e); exit(1) }
}
let app = NSApplication.shared
let cfg = WKWebViewConfiguration()
let grab = "window.__errs=[];addEventListener('error',e=>__errs.push(String(e.message)+' @'+e.lineno));addEventListener('unhandledrejection',e=>__errs.push('rejection: '+String(e.reason&&e.reason.message||e.reason)));const ce=console.error;console.error=(...a)=>{__errs.push('console: '+a.join(' '));ce(...a)}"
cfg.userContentController.addUserScript(WKUserScript(source: grab, injectionTime: .atDocumentStart, forMainFrameOnly: true))
let d = D()
let w = WKWebView(frame: NSRect(x: 0, y: 0, width: 400, height: 860), configuration: cfg)
d.web = w; w.navigationDelegate = d
w.load(URLRequest(url: url))
DispatchQueue.main.asyncAfter(deadline: .now() + wait + 20) { print("TIMEOUT"); exit(2) }
app.run()
