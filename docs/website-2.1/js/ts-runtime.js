/*
 * Tiny Star page runtime (replaces the design tool's support.js).
 *
 * Each page keeps its original design source:
 *   - <template id="dc-tpl">  the page markup with {{holes}}, <sc-for> and <sc-if>
 *   - <script type="text/x-dc" data-dc-script>  the page logic (class Component extends DCLogic)
 * This file turns them into a live page with Preact (js/preact.min.js, MIT licence).
 * No Claude service, account or network call is needed.
 */
(function () {
  'use strict';
  var P = window.preact;
  if (!P) { console.error('ts-runtime: preact missing'); return; }
  var h = P.h, Fragment = P.Fragment;

  // ---- asset paths -------------------------------------------------------
  var EXT = window.__TS_ASSET_EXT || {};
  window.__A = function (id) { id = String(id); return 'assets/' + id + (EXT[id] || ''); };

  // ---- {{ path }} lookup -------------------------------------------------
  function literal(p) {
    if (p === 'true') return { v: true };
    if (p === 'false') return { v: false };
    if (p === 'null') return { v: null };
    if (p === 'undefined') return { v: undefined };
    if (/^-?\d+(\.\d+)?$/.test(p)) return { v: Number(p) };
    if (/^'.*'$|^".*"$/.test(p)) return { v: p.slice(1, -1) };
    return null;
  }
  function lookup(scope, path) {
    var p = path.trim();
    var lit = literal(p);
    if (lit) return lit.v;
    var parts = p.split('.');
    var cur = scope;
    for (var i = 0; i < parts.length; i++) {
      if (cur == null) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }
  var HOLE = /\{\{([\s\S]+?)\}\}/g;
  var WHOLE = /^\s*\{\{([\s\S]+?)\}\}\s*$/;

  // attribute value: a whole hole gives the raw value, a mixed one a string
  function attrValue(raw, scope) {
    if (raw.indexOf('{{') < 0) return raw;
    var m = raw.match(WHOLE);
    if (m) return lookup(scope, m[1]);
    return raw.replace(HOLE, function (_, p) {
      var v = lookup(scope, p);
      return v == null || typeof v === 'boolean' ? '' : String(v);
    });
  }

  var BOOL = { allowfullscreen: 1, async: 1, autofocus: 1, autoplay: 1, checked: 1, controls: 1, default: 1, defer: 1,
    disabled: 1, formnovalidate: 1, hidden: 1, inert: 1, loop: 1, multiple: 1, muted: 1, novalidate: 1, open: 1,
    playsinline: 1, readonly: 1, required: 1, reversed: 1, selected: 1 };
  var SKIP_ATTR = /^(hint-placeholder-count|hint-placeholder-val|hint-size|sc-name|dc-slot)$/;

  // ---- compile the template once into render functions -----------------
  function compileChildren(node, inSvgText) {
    var out = [];
    for (var c = node.firstChild; c; c = c.nextSibling) {
      var f = compileNode(c, inSvgText);
      if (f) out.push(f);
    }
    return out;
  }
  function renderList(fns, scope) {
    var res = [];
    for (var i = 0; i < fns.length; i++) {
      var r = fns[i](scope, i);
      if (r != null) res.push(r);
    }
    return res;
  }
  function compileNode(n, inSvgText) {
    if (n.nodeType === 3) {
      var t = n.nodeValue || '';
      if (t.indexOf('{{') < 0) {
        // same rule as the design tool: keep text with letters or a plain space, drop bare line breaks
        if (t.trim() || t.indexOf(' ') >= 0) return function () { return t; };
        return null;
      }
      var parts = t.split(HOLE);
      var tag = inSvgText ? 'tspan' : 'span';
      return function (scope, key) {
        var kids = [];
        for (var i = 0; i < parts.length; i++) {
          if (!(i & 1)) { if (parts[i]) kids.push(parts[i]); continue; }
          var v = lookup(scope, parts[i]);
          if (v == null || typeof v === 'boolean') continue;
          kids.push(h(tag, { key: 'h' + i, 'class': 'sc-interp' }, String(v)));
        }
        return h(Fragment, { key: key }, kids);
      };
    }
    if (n.nodeType !== 1) return null;
    var name = n.localName;
    if (name === 'helmet' || name === 'sc-helmet') return null; // moved into <head> at build time
    if (name === 'sc-for') {
      var listExpr = n.getAttribute('list') || '';
      var as = n.getAttribute('as') || 'item';
      var body = compileChildren(n, inSvgText);
      return function (scope, key) {
        var list = attrValue(listExpr, scope);
        if (!Array.isArray(list)) list = [];
        return h(Fragment, { key: key }, list.map(function (item, idx) {
          var s = Object.create(scope);
          s[as] = item; s.$index = idx;
          return h(Fragment, { key: idx }, renderList(body, s));
        }));
      };
    }
    if (name === 'sc-if') {
      var cond = n.getAttribute('value') || '';
      var kids = compileChildren(n, inSvgText);
      return function (scope, key) {
        return attrValue(cond, scope) ? h(Fragment, { key: key }, renderList(kids, scope)) : null;
      };
    }
    // ordinary element
    var attrs = [];
    for (var a = 0; a < n.attributes.length; a++) {
      var at = n.attributes[a];
      if (SKIP_ATTR.test(at.name)) continue;
      attrs.push([at.name, at.value]);
    }
    var svgText = inSvgText || (n.namespaceURI === 'http://www.w3.org/2000/svg' && /^(text|tspan|textPath)$/.test(name));
    var children = compileChildren(n.content || n, svgText);
    return function (scope, key) {
      var props = { key: key };
      for (var i = 0; i < attrs.length; i++) {
        var an = attrs[i][0], raw = attrs[i][1];
        var v = attrValue(raw, scope);
        if (an.slice(0, 2) === 'on') {
          if (typeof v === 'function') props[an] = v;
          continue;
        }
        if (an === 'checked' && name === 'input' && raw.indexOf('{{') < 0) { props.defaultChecked = true; continue; }
        if (raw === '' && BOOL[an]) { props[an] = true; continue; }
        if ((an === 'value') && v === undefined) v = '';
        if (v === undefined || v === null) continue;
        props[an] = v;
      }
      return h(name, props, renderList(children, scope));
    };
  }

  // ---- DCLogic base class (Preact component) ----------------------------
  var compiled = null;
  class DCLogic extends P.Component {
    constructor(props) { super(props); }
    render() {
      var vals = (this.renderVals && this.renderVals()) || {};
      return h(Fragment, null, renderList(compiled, vals));
    }
  }
  window.DCLogic = DCLogic;

  // ---- boot --------------------------------------------------------------
  function boot() {
    var tpl = document.getElementById('dc-tpl');
    var code = document.querySelector('script[data-dc-script]');
    var root = document.getElementById('dc-root');
    if (!tpl || !root) return;
    compiled = compileChildren(tpl.content, false);
    var Comp = DCLogic;
    if (code) {
      try {
        Comp = new Function('DCLogic', code.textContent + '\n;return Component;')(DCLogic);
      } catch (e) { console.error('ts-runtime: page script failed', e); }
    }
    P.render(h(Comp, {}), root);
  }
  // loaded with "defer": the page is parsed, and mounting before DOMContentLoaded
  // lets page code still listen for that event.
  boot();
})();
