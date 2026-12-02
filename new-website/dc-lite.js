/* dc-lite: a small runtime that renders Tiny Star's design pages as a normal website.
   It fills {{holes}}, repeats <template data-for>, shows <template data-if>,
   and re-renders the page when the page logic calls setState(). */
(function () {
  var BLOBS = window.DC_BLOBS || {};
  var BLOB_RE = /\/_blob\/([a-f0-9]{32})/g;
  function fixBlobs(s) {
    return typeof s === 'string' ? s.replace(BLOB_RE, function (m, id) { return BLOBS[id] ? 'assets/' + BLOBS[id] : m; }) : s;
  }

  function lookup(scope, path) {
    var parts = path.trim().split('.');
    var v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }
  var WHOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
  var ANY = /\{\{\s*([^}]+?)\s*\}\}/g;
  function interp(str, scope) {
    return str.replace(ANY, function (m, p) {
      var v = lookup(scope, p);
      return v == null || v === false ? '' : String(v);
    });
  }

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (u, cb) {
    var next = typeof u === 'function' ? u(this.state, this.props) : u;
    this.state = Object.assign({}, this.state, next);
    if (this.__render) this.__render();
    if (cb) cb();
  };
  DCLogic.prototype.renderVals = function () { return {}; };

  function build(tplNode, scope, out) {
    tplNode.childNodes.forEach(function (n) {
      if (n.nodeType === 3) {
        out.appendChild(document.createTextNode(interp(n.data, scope)));
        return;
      }
      if (n.nodeType !== 1) return;
      if (n.tagName === 'TEMPLATE' && n.hasAttribute('data-for')) {
        var list = lookup(scope, n.getAttribute('data-for')) || [];
        var as = n.getAttribute('data-as') || 'item';
        list.forEach(function (item, i) {
          var s = Object.create(scope);
          s[as] = item;
          s.index = i;
          build(n.content, s, out);
        });
        return;
      }
      if (n.tagName === 'TEMPLATE' && n.hasAttribute('data-if')) {
        if (lookup(scope, n.getAttribute('data-if'))) build(n.content, scope, out);
        return;
      }
      var el = n.namespaceURI === 'http://www.w3.org/2000/svg'
        ? document.createElementNS(n.namespaceURI, n.tagName)
        : document.createElement(n.tagName);
      el.__h = {};
      for (var a = 0; a < n.attributes.length; a++) {
        var at = n.attributes[a], name = at.name, val = at.value;
        if (name.indexOf('hint-') === 0) continue;
        var w = WHOLE.exec(val);
        if (name.slice(0, 2) === 'on' && w) {
          var fn = lookup(scope, w[1]);
          if (typeof fn === 'function') el.__h[name.slice(2).toLowerCase()] = fn;
          continue;
        }
        if (w) {
          var v = lookup(scope, w[1]);
          if (v == null || v === false) continue;
          val = String(v);
        } else if (val.indexOf('{{') >= 0) {
          val = interp(val, scope);
        }
        el.setAttribute(name, fixBlobs(val));
      }
      if (n.tagName === 'TEMPLATE') {
        build(n.content, scope, el.content);
      } else {
        build(n, scope, el);
      }
      out.appendChild(el);
    });
  }

  function listen(el, type) {
    el.__on = el.__on || {};
    if (el.__on[type]) return;
    el.__on[type] = true;
    el.addEventListener(type, function (e) {
      var f = el.__h && el.__h[type];
      if (f) f(e);
    });
  }
  function wire(el) {
    if (el.nodeType !== 1) return;
    Object.keys(el.__h || {}).forEach(function (t) { listen(el, t); });
    for (var c = el.firstChild; c; c = c.nextSibling) wire(c);
  }

  function morph(oldN, newN) {
    if (oldN.nodeType !== newN.nodeType || oldN.nodeName !== newN.nodeName) {
      wire(newN);
      oldN.parentNode.replaceChild(newN, oldN);
      return;
    }
    if (oldN.nodeType === 3) {
      if (oldN.data !== newN.data) oldN.data = newN.data;
      return;
    }
    if (oldN.nodeType !== 1) return;
    var i, at;
    for (i = oldN.attributes.length - 1; i >= 0; i--) {
      at = oldN.attributes[i];
      if (!newN.hasAttribute(at.name)) oldN.removeAttribute(at.name);
    }
    for (i = 0; i < newN.attributes.length; i++) {
      at = newN.attributes[i];
      if (oldN.getAttribute(at.name) !== at.value) oldN.setAttribute(at.name, at.value);
    }
    oldN.__h = newN.__h || {};
    Object.keys(oldN.__h).forEach(function (t) { listen(oldN, t); });
    morphChildren(oldN, newN);
  }
  function morphChildren(oldP, newP) {
    var o = Array.prototype.slice.call(oldP.childNodes);
    var n = Array.prototype.slice.call(newP.childNodes);
    for (var i = 0; i < n.length; i++) {
      if (i < o.length) morph(o[i], n[i]);
      else { wire(n[i]); oldP.appendChild(n[i]); }
    }
    for (var j = n.length; j < o.length; j++) oldP.removeChild(o[j]);
  }

  function start() {
    var root = document.getElementById('dc-app');
    var tpl = document.getElementById('dc-template');
    var logic = document.getElementById('dc-logic');
    var props = {};
    try {
      var decl = JSON.parse(logic.getAttribute('data-props') || '{}');
      Object.keys(decl).forEach(function (k) { if (k[0] !== '$' && 'default' in decl[k]) props[k] = decl[k]['default']; });
    } catch (e) {}
    var Component = new Function('DCLogic', logic.textContent + '\nreturn Component;')(DCLogic);
    var comp = new Component(props);
    var first = true;
    comp.__render = function () {
      var frag = document.createElement('div');
      build(tpl.content, comp.renderVals(), frag);
      if (first) { wire(frag); while (frag.firstChild) root.appendChild(frag.firstChild); first = false; }
      else morphChildren(root, frag);
    };
    comp.__render();
    if (comp.componentDidMount) comp.componentDidMount();
    window.addEventListener('pagehide', function () { if (comp.componentWillUnmount) comp.componentWillUnmount(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
