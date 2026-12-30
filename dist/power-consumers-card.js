/*! power-consumers-card 2.1.0 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i8 = decorators.length - 1, decorator; i8 >= 0; i8--)
    if (decorator = decorators[i8])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t6, e6, o7) {
    if (this._$cssResult$ = true, o7 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t6, this.t = e6;
  }
  get styleSheet() {
    let t6 = this.o;
    const s5 = this.t;
    if (e && void 0 === t6) {
      const e6 = void 0 !== s5 && 1 === s5.length;
      e6 && (t6 = o.get(s5)), void 0 === t6 && ((this.o = t6 = new CSSStyleSheet()).replaceSync(this.cssText), e6 && o.set(s5, t6));
    }
    return t6;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t6) => new n("string" == typeof t6 ? t6 : t6 + "", void 0, s);
var i = (t6, ...e6) => {
  const o7 = 1 === t6.length ? t6[0] : e6.reduce((e7, s5, o8) => e7 + ((t7) => {
    if (true === t7._$cssResult$) return t7.cssText;
    if ("number" == typeof t7) return t7;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t7 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s5) + t6[o8 + 1], t6[0]);
  return new n(o7, t6, s);
};
var S = (s5, o7) => {
  if (e) s5.adoptedStyleSheets = o7.map((t6) => t6 instanceof CSSStyleSheet ? t6 : t6.styleSheet);
  else for (const e6 of o7) {
    const o8 = document.createElement("style"), n6 = t.litNonce;
    void 0 !== n6 && o8.setAttribute("nonce", n6), o8.textContent = e6.cssText, s5.appendChild(o8);
  }
};
var c = e ? (t6) => t6 : (t6) => t6 instanceof CSSStyleSheet ? ((t7) => {
  let e6 = "";
  for (const s5 of t7.cssRules) e6 += s5.cssText;
  return r(e6);
})(t6) : t6;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t6, s5) => t6;
var u = { toAttribute(t6, s5) {
  switch (s5) {
    case Boolean:
      t6 = t6 ? l : null;
      break;
    case Object:
    case Array:
      t6 = null == t6 ? t6 : JSON.stringify(t6);
  }
  return t6;
}, fromAttribute(t6, s5) {
  let i8 = t6;
  switch (s5) {
    case Boolean:
      i8 = null !== t6;
      break;
    case Number:
      i8 = null === t6 ? null : Number(t6);
      break;
    case Object:
    case Array:
      try {
        i8 = JSON.parse(t6);
      } catch (t7) {
        i8 = null;
      }
  }
  return i8;
} };
var f = (t6, s5) => !i2(t6, s5);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t6) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t6);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t6, s5 = b) {
    if (s5.state && (s5.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t6) && ((s5 = Object.create(s5)).wrapped = true), this.elementProperties.set(t6, s5), !s5.noAccessor) {
      const i8 = /* @__PURE__ */ Symbol(), h4 = this.getPropertyDescriptor(t6, i8, s5);
      void 0 !== h4 && e2(this.prototype, t6, h4);
    }
  }
  static getPropertyDescriptor(t6, s5, i8) {
    const { get: e6, set: r6 } = h(this.prototype, t6) ?? { get() {
      return this[s5];
    }, set(t7) {
      this[s5] = t7;
    } };
    return { get: e6, set(s6) {
      const h4 = e6?.call(this);
      r6?.call(this, s6), this.requestUpdate(t6, h4, i8);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t6) {
    return this.elementProperties.get(t6) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t6 = n2(this);
    t6.finalize(), void 0 !== t6.l && (this.l = [...t6.l]), this.elementProperties = new Map(t6.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t7 = this.properties, s5 = [...r2(t7), ...o2(t7)];
      for (const i8 of s5) this.createProperty(i8, t7[i8]);
    }
    const t6 = this[Symbol.metadata];
    if (null !== t6) {
      const s5 = litPropertyMetadata.get(t6);
      if (void 0 !== s5) for (const [t7, i8] of s5) this.elementProperties.set(t7, i8);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t7, s5] of this.elementProperties) {
      const i8 = this._$Eu(t7, s5);
      void 0 !== i8 && this._$Eh.set(i8, t7);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s5) {
    const i8 = [];
    if (Array.isArray(s5)) {
      const e6 = new Set(s5.flat(1 / 0).reverse());
      for (const s6 of e6) i8.unshift(c(s6));
    } else void 0 !== s5 && i8.push(c(s5));
    return i8;
  }
  static _$Eu(t6, s5) {
    const i8 = s5.attribute;
    return false === i8 ? void 0 : "string" == typeof i8 ? i8 : "string" == typeof t6 ? t6.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t6) => this.enableUpdating = t6), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t6) => t6(this));
  }
  addController(t6) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t6), void 0 !== this.renderRoot && this.isConnected && t6.hostConnected?.();
  }
  removeController(t6) {
    this._$EO?.delete(t6);
  }
  _$E_() {
    const t6 = /* @__PURE__ */ new Map(), s5 = this.constructor.elementProperties;
    for (const i8 of s5.keys()) this.hasOwnProperty(i8) && (t6.set(i8, this[i8]), delete this[i8]);
    t6.size > 0 && (this._$Ep = t6);
  }
  createRenderRoot() {
    const t6 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t6, this.constructor.elementStyles), t6;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t6) => t6.hostConnected?.());
  }
  enableUpdating(t6) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t6) => t6.hostDisconnected?.());
  }
  attributeChangedCallback(t6, s5, i8) {
    this._$AK(t6, i8);
  }
  _$ET(t6, s5) {
    const i8 = this.constructor.elementProperties.get(t6), e6 = this.constructor._$Eu(t6, i8);
    if (void 0 !== e6 && true === i8.reflect) {
      const h4 = (void 0 !== i8.converter?.toAttribute ? i8.converter : u).toAttribute(s5, i8.type);
      this._$Em = t6, null == h4 ? this.removeAttribute(e6) : this.setAttribute(e6, h4), this._$Em = null;
    }
  }
  _$AK(t6, s5) {
    const i8 = this.constructor, e6 = i8._$Eh.get(t6);
    if (void 0 !== e6 && this._$Em !== e6) {
      const t7 = i8.getPropertyOptions(e6), h4 = "function" == typeof t7.converter ? { fromAttribute: t7.converter } : void 0 !== t7.converter?.fromAttribute ? t7.converter : u;
      this._$Em = e6;
      const r6 = h4.fromAttribute(s5, t7.type);
      this[e6] = r6 ?? this._$Ej?.get(e6) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t6, s5, i8, e6 = false, h4) {
    if (void 0 !== t6) {
      const r6 = this.constructor;
      if (false === e6 && (h4 = this[t6]), i8 ?? (i8 = r6.getPropertyOptions(t6)), !((i8.hasChanged ?? f)(h4, s5) || i8.useDefault && i8.reflect && h4 === this._$Ej?.get(t6) && !this.hasAttribute(r6._$Eu(t6, i8)))) return;
      this.C(t6, s5, i8);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t6, s5, { useDefault: i8, reflect: e6, wrapped: h4 }, r6) {
    i8 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t6) && (this._$Ej.set(t6, r6 ?? s5 ?? this[t6]), true !== h4 || void 0 !== r6) || (this._$AL.has(t6) || (this.hasUpdated || i8 || (s5 = void 0), this._$AL.set(t6, s5)), true === e6 && this._$Em !== t6 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t6));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t7) {
      Promise.reject(t7);
    }
    const t6 = this.scheduleUpdate();
    return null != t6 && await t6, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t8, s6] of this._$Ep) this[t8] = s6;
        this._$Ep = void 0;
      }
      const t7 = this.constructor.elementProperties;
      if (t7.size > 0) for (const [s6, i8] of t7) {
        const { wrapped: t8 } = i8, e6 = this[s6];
        true !== t8 || this._$AL.has(s6) || void 0 === e6 || this.C(s6, void 0, i8, e6);
      }
    }
    let t6 = false;
    const s5 = this._$AL;
    try {
      t6 = this.shouldUpdate(s5), t6 ? (this.willUpdate(s5), this._$EO?.forEach((t7) => t7.hostUpdate?.()), this.update(s5)) : this._$EM();
    } catch (s6) {
      throw t6 = false, this._$EM(), s6;
    }
    t6 && this._$AE(s5);
  }
  willUpdate(t6) {
  }
  _$AE(t6) {
    this._$EO?.forEach((t7) => t7.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t6)), this.updated(t6);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t6) {
    return true;
  }
  update(t6) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t7) => this._$ET(t7, this[t7]))), this._$EM();
  }
  updated(t6) {
  }
  firstUpdated(t6) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t6) => t6;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t6) => t6 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t6) => null === t6 || "object" != typeof t6 && "function" != typeof t6;
var u2 = Array.isArray;
var d2 = (t6) => u2(t6) || "function" == typeof t6?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t6) => (i8, ...s5) => ({ _$litType$: t6, strings: i8, values: s5 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t6, i8) {
  if (!u2(t6) || !t6.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i8) : i8;
}
var N = (t6, i8) => {
  const s5 = t6.length - 1, e6 = [];
  let n6, l3 = 2 === i8 ? "<svg>" : 3 === i8 ? "<math>" : "", c5 = v;
  for (let i9 = 0; i9 < s5; i9++) {
    const s6 = t6[i9];
    let a3, u5, d3 = -1, f3 = 0;
    for (; f3 < s6.length && (c5.lastIndex = f3, u5 = c5.exec(s6), null !== u5); ) f3 = c5.lastIndex, c5 === v ? "!--" === u5[1] ? c5 = _ : void 0 !== u5[1] ? c5 = m : void 0 !== u5[2] ? (y2.test(u5[2]) && (n6 = RegExp("</" + u5[2], "g")), c5 = p2) : void 0 !== u5[3] && (c5 = p2) : c5 === p2 ? ">" === u5[0] ? (c5 = n6 ?? v, d3 = -1) : void 0 === u5[1] ? d3 = -2 : (d3 = c5.lastIndex - u5[2].length, a3 = u5[1], c5 = void 0 === u5[3] ? p2 : '"' === u5[3] ? $ : g) : c5 === $ || c5 === g ? c5 = p2 : c5 === _ || c5 === m ? c5 = v : (c5 = p2, n6 = void 0);
    const x2 = c5 === p2 && t6[i9 + 1].startsWith("/>") ? " " : "";
    l3 += c5 === v ? s6 + r3 : d3 >= 0 ? (e6.push(a3), s6.slice(0, d3) + h2 + s6.slice(d3) + o3 + x2) : s6 + o3 + (-2 === d3 ? i9 : x2);
  }
  return [V(t6, l3 + (t6[s5] || "<?>") + (2 === i8 ? "</svg>" : 3 === i8 ? "</math>" : "")), e6];
};
var S2 = class _S {
  constructor({ strings: t6, _$litType$: i8 }, e6) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u5 = t6.length - 1, d3 = this.parts, [f3, v3] = N(t6, i8);
    if (this.el = _S.createElement(f3, e6), P.currentNode = this.el.content, 2 === i8 || 3 === i8) {
      const t7 = this.el.content.firstChild;
      t7.replaceWith(...t7.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u5; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t7 of r6.getAttributeNames()) if (t7.endsWith(h2)) {
          const i9 = v3[a3++], s5 = r6.getAttribute(t7).split(o3), e7 = /([.?@])?(.*)/.exec(i9);
          d3.push({ type: 1, index: l3, name: e7[2], strings: s5, ctor: "." === e7[1] ? I : "?" === e7[1] ? L : "@" === e7[1] ? z : H }), r6.removeAttribute(t7);
        } else t7.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t7));
        if (y2.test(r6.tagName)) {
          const t7 = r6.textContent.split(o3), i9 = t7.length - 1;
          if (i9 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s5 = 0; s5 < i9; s5++) r6.append(t7[s5], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t7[i9], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t7 = -1;
        for (; -1 !== (t7 = r6.data.indexOf(o3, t7 + 1)); ) d3.push({ type: 7, index: l3 }), t7 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t6, i8) {
    const s5 = l2.createElement("template");
    return s5.innerHTML = t6, s5;
  }
};
function M(t6, i8, s5 = t6, e6) {
  if (i8 === E) return i8;
  let h4 = void 0 !== e6 ? s5._$Co?.[e6] : s5._$Cl;
  const o7 = a2(i8) ? void 0 : i8._$litDirective$;
  return h4?.constructor !== o7 && (h4?._$AO?.(false), void 0 === o7 ? h4 = void 0 : (h4 = new o7(t6), h4._$AT(t6, s5, e6)), void 0 !== e6 ? (s5._$Co ?? (s5._$Co = []))[e6] = h4 : s5._$Cl = h4), void 0 !== h4 && (i8 = M(t6, h4._$AS(t6, i8.values), h4, e6)), i8;
}
var R = class {
  constructor(t6, i8) {
    this._$AV = [], this._$AN = void 0, this._$AD = t6, this._$AM = i8;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t6) {
    const { el: { content: i8 }, parts: s5 } = this._$AD, e6 = (t6?.creationScope ?? l2).importNode(i8, true);
    P.currentNode = e6;
    let h4 = P.nextNode(), o7 = 0, n6 = 0, r6 = s5[0];
    for (; void 0 !== r6; ) {
      if (o7 === r6.index) {
        let i9;
        2 === r6.type ? i9 = new k(h4, h4.nextSibling, this, t6) : 1 === r6.type ? i9 = new r6.ctor(h4, r6.name, r6.strings, this, t6) : 6 === r6.type && (i9 = new Z(h4, this, t6)), this._$AV.push(i9), r6 = s5[++n6];
      }
      o7 !== r6?.index && (h4 = P.nextNode(), o7++);
    }
    return P.currentNode = l2, e6;
  }
  p(t6) {
    let i8 = 0;
    for (const s5 of this._$AV) void 0 !== s5 && (void 0 !== s5.strings ? (s5._$AI(t6, s5, i8), i8 += s5.strings.length - 2) : s5._$AI(t6[i8])), i8++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t6, i8, s5, e6) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t6, this._$AB = i8, this._$AM = s5, this.options = e6, this._$Cv = e6?.isConnected ?? true;
  }
  get parentNode() {
    let t6 = this._$AA.parentNode;
    const i8 = this._$AM;
    return void 0 !== i8 && 11 === t6?.nodeType && (t6 = i8.parentNode), t6;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t6, i8 = this) {
    t6 = M(this, t6, i8), a2(t6) ? t6 === A || null == t6 || "" === t6 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t6 !== this._$AH && t6 !== E && this._(t6) : void 0 !== t6._$litType$ ? this.$(t6) : void 0 !== t6.nodeType ? this.T(t6) : d2(t6) ? this.k(t6) : this._(t6);
  }
  O(t6) {
    return this._$AA.parentNode.insertBefore(t6, this._$AB);
  }
  T(t6) {
    this._$AH !== t6 && (this._$AR(), this._$AH = this.O(t6));
  }
  _(t6) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t6 : this.T(l2.createTextNode(t6)), this._$AH = t6;
  }
  $(t6) {
    const { values: i8, _$litType$: s5 } = t6, e6 = "number" == typeof s5 ? this._$AC(t6) : (void 0 === s5.el && (s5.el = S2.createElement(V(s5.h, s5.h[0]), this.options)), s5);
    if (this._$AH?._$AD === e6) this._$AH.p(i8);
    else {
      const t7 = new R(e6, this), s6 = t7.u(this.options);
      t7.p(i8), this.T(s6), this._$AH = t7;
    }
  }
  _$AC(t6) {
    let i8 = C.get(t6.strings);
    return void 0 === i8 && C.set(t6.strings, i8 = new S2(t6)), i8;
  }
  k(t6) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i8 = this._$AH;
    let s5, e6 = 0;
    for (const h4 of t6) e6 === i8.length ? i8.push(s5 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s5 = i8[e6], s5._$AI(h4), e6++;
    e6 < i8.length && (this._$AR(s5 && s5._$AB.nextSibling, e6), i8.length = e6);
  }
  _$AR(t6 = this._$AA.nextSibling, s5) {
    for (this._$AP?.(false, true, s5); t6 !== this._$AB; ) {
      const s6 = i3(t6).nextSibling;
      i3(t6).remove(), t6 = s6;
    }
  }
  setConnected(t6) {
    void 0 === this._$AM && (this._$Cv = t6, this._$AP?.(t6));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t6, i8, s5, e6, h4) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t6, this.name = i8, this._$AM = e6, this.options = h4, s5.length > 2 || "" !== s5[0] || "" !== s5[1] ? (this._$AH = Array(s5.length - 1).fill(new String()), this.strings = s5) : this._$AH = A;
  }
  _$AI(t6, i8 = this, s5, e6) {
    const h4 = this.strings;
    let o7 = false;
    if (void 0 === h4) t6 = M(this, t6, i8, 0), o7 = !a2(t6) || t6 !== this._$AH && t6 !== E, o7 && (this._$AH = t6);
    else {
      const e7 = t6;
      let n6, r6;
      for (t6 = h4[0], n6 = 0; n6 < h4.length - 1; n6++) r6 = M(this, e7[s5 + n6], i8, n6), r6 === E && (r6 = this._$AH[n6]), o7 || (o7 = !a2(r6) || r6 !== this._$AH[n6]), r6 === A ? t6 = A : t6 !== A && (t6 += (r6 ?? "") + h4[n6 + 1]), this._$AH[n6] = r6;
    }
    o7 && !e6 && this.j(t6);
  }
  j(t6) {
    t6 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t6 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t6) {
    this.element[this.name] = t6 === A ? void 0 : t6;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t6) {
    this.element.toggleAttribute(this.name, !!t6 && t6 !== A);
  }
};
var z = class extends H {
  constructor(t6, i8, s5, e6, h4) {
    super(t6, i8, s5, e6, h4), this.type = 5;
  }
  _$AI(t6, i8 = this) {
    if ((t6 = M(this, t6, i8, 0) ?? A) === E) return;
    const s5 = this._$AH, e6 = t6 === A && s5 !== A || t6.capture !== s5.capture || t6.once !== s5.once || t6.passive !== s5.passive, h4 = t6 !== A && (s5 === A || e6);
    e6 && this.element.removeEventListener(this.name, this, s5), h4 && this.element.addEventListener(this.name, this, t6), this._$AH = t6;
  }
  handleEvent(t6) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t6) : this._$AH.handleEvent(t6);
  }
};
var Z = class {
  constructor(t6, i8, s5) {
    this.element = t6, this.type = 6, this._$AN = void 0, this._$AM = i8, this.options = s5;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t6) {
    M(this, t6);
  }
};
var j = { M: h2, P: o3, A: n3, C: 1, L: N, R, D: d2, V: M, I: k, H, N: L, U: z, B: I, F: Z };
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t6, i8, s5) => {
  const e6 = s5?.renderBefore ?? i8;
  let h4 = e6._$litPart$;
  if (void 0 === h4) {
    const t7 = s5?.renderBefore ?? null;
    e6._$litPart$ = h4 = new k(i8.insertBefore(c3(), t7), t7, void 0, s5 ?? {});
  }
  return h4._$AI(t6), h4;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t6 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t6.firstChild), t6;
  }
  update(t6) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t6), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t6) => (e6, o7) => {
  void 0 !== o7 ? o7.addInitializer(() => {
    customElements.define(t6, e6);
  }) : customElements.define(t6, e6);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t6 = o5, e6, r6) => {
  const { kind: n6, metadata: i8 } = r6;
  let s5 = globalThis.litPropertyMetadata.get(i8);
  if (void 0 === s5 && globalThis.litPropertyMetadata.set(i8, s5 = /* @__PURE__ */ new Map()), "setter" === n6 && ((t6 = Object.create(t6)).wrapped = true), s5.set(r6.name, t6), "accessor" === n6) {
    const { name: o7 } = r6;
    return { set(r7) {
      const n7 = e6.get.call(this);
      e6.set.call(this, r7), this.requestUpdate(o7, n7, t6, true, r7);
    }, init(e7) {
      return void 0 !== e7 && this.C(o7, void 0, t6, e7), e7;
    } };
  }
  if ("setter" === n6) {
    const { name: o7 } = r6;
    return function(r7) {
      const n7 = this[o7];
      e6.call(this, r7), this.requestUpdate(o7, n7, t6, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n6);
};
function n4(t6) {
  return (e6, o7) => "object" == typeof o7 ? r4(t6, e6, o7) : ((t7, e7, o8) => {
    const r6 = e7.hasOwnProperty(o8);
    return e7.constructor.createProperty(o8, t7), r6 ? Object.getOwnPropertyDescriptor(e7, o8) : void 0;
  })(t6, e6, o7);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// node_modules/lit-html/directive.js
var t4 = { ATTRIBUTE: 1, CHILD: 2, PROPERTY: 3, BOOLEAN_ATTRIBUTE: 4, EVENT: 5, ELEMENT: 6 };
var e5 = (t6) => (...e6) => ({ _$litDirective$: t6, values: e6 });
var i5 = class {
  constructor(t6) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t6, e6, i8) {
    this._$Ct = t6, this._$AM = e6, this._$Ci = i8;
  }
  _$AS(t6, e6) {
    return this.update(t6, e6);
  }
  update(t6, e6) {
    return this.render(...e6);
  }
};

// node_modules/lit-html/directive-helpers.js
var { I: t5 } = j;
var i6 = (o7) => o7;
var s4 = () => document.createComment("");
var v2 = (o7, n6, e6) => {
  const l3 = o7._$AA.parentNode, d3 = void 0 === n6 ? o7._$AB : n6._$AA;
  if (void 0 === e6) {
    const i8 = l3.insertBefore(s4(), d3), n7 = l3.insertBefore(s4(), d3);
    e6 = new t5(i8, n7, o7, o7.options);
  } else {
    const t6 = e6._$AB.nextSibling, n7 = e6._$AM, c5 = n7 !== o7;
    if (c5) {
      let t7;
      e6._$AQ?.(o7), e6._$AM = o7, void 0 !== e6._$AP && (t7 = o7._$AU) !== n7._$AU && e6._$AP(t7);
    }
    if (t6 !== d3 || c5) {
      let o8 = e6._$AA;
      for (; o8 !== t6; ) {
        const t7 = i6(o8).nextSibling;
        i6(l3).insertBefore(o8, d3), o8 = t7;
      }
    }
  }
  return e6;
};
var u3 = (o7, t6, i8 = o7) => (o7._$AI(t6, i8), o7);
var m2 = {};
var p3 = (o7, t6 = m2) => o7._$AH = t6;
var M2 = (o7) => o7._$AH;
var h3 = (o7) => {
  o7._$AR(), o7._$AA.remove();
};

// node_modules/lit-html/directives/repeat.js
var u4 = (e6, s5, t6) => {
  const r6 = /* @__PURE__ */ new Map();
  for (let l3 = s5; l3 <= t6; l3++) r6.set(e6[l3], l3);
  return r6;
};
var c4 = e5(class extends i5 {
  constructor(e6) {
    if (super(e6), e6.type !== t4.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(e6, s5, t6) {
    let r6;
    void 0 === t6 ? t6 = s5 : void 0 !== s5 && (r6 = s5);
    const l3 = [], o7 = [];
    let i8 = 0;
    for (const s6 of e6) l3[i8] = r6 ? r6(s6, i8) : i8, o7[i8] = t6(s6, i8), i8++;
    return { values: o7, keys: l3 };
  }
  render(e6, s5, t6) {
    return this.dt(e6, s5, t6).values;
  }
  update(s5, [t6, r6, c5]) {
    const d3 = M2(s5), { values: p4, keys: a3 } = this.dt(t6, r6, c5);
    if (!Array.isArray(d3)) return this.ut = a3, p4;
    const h4 = this.ut ?? (this.ut = []), v3 = [];
    let m3, y3, x2 = 0, j2 = d3.length - 1, k2 = 0, w2 = p4.length - 1;
    for (; x2 <= j2 && k2 <= w2; ) if (null === d3[x2]) x2++;
    else if (null === d3[j2]) j2--;
    else if (h4[x2] === a3[k2]) v3[k2] = u3(d3[x2], p4[k2]), x2++, k2++;
    else if (h4[j2] === a3[w2]) v3[w2] = u3(d3[j2], p4[w2]), j2--, w2--;
    else if (h4[x2] === a3[w2]) v3[w2] = u3(d3[x2], p4[w2]), v2(s5, v3[w2 + 1], d3[x2]), x2++, w2--;
    else if (h4[j2] === a3[k2]) v3[k2] = u3(d3[j2], p4[k2]), v2(s5, d3[x2], d3[j2]), j2--, k2++;
    else if (void 0 === m3 && (m3 = u4(a3, k2, w2), y3 = u4(h4, x2, j2)), m3.has(h4[x2])) if (m3.has(h4[j2])) {
      const e6 = y3.get(a3[k2]), t7 = void 0 !== e6 ? d3[e6] : null;
      if (null === t7) {
        const e7 = v2(s5, d3[x2]);
        u3(e7, p4[k2]), v3[k2] = e7;
      } else v3[k2] = u3(t7, p4[k2]), v2(s5, d3[x2], t7), d3[e6] = null;
      k2++;
    } else h3(d3[j2]), j2--;
    else h3(d3[x2]), x2++;
    for (; k2 <= w2; ) {
      const e6 = v2(s5, v3[w2 + 1]);
      u3(e6, p4[k2]), v3[k2++] = e6;
    }
    for (; x2 <= j2; ) {
      const e6 = d3[x2++];
      null !== e6 && h3(e6);
    }
    return this.ut = a3, p3(s5, v3), E;
  }
});

// node_modules/lit-html/directives/style-map.js
var n5 = "important";
var i7 = " !" + n5;
var o6 = e5(class extends i5 {
  constructor(t6) {
    if (super(t6), t6.type !== t4.ATTRIBUTE || "style" !== t6.name || t6.strings?.length > 2) throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.");
  }
  render(t6) {
    return Object.keys(t6).reduce((e6, r6) => {
      const s5 = t6[r6];
      return null == s5 ? e6 : e6 + `${r6 = r6.includes("-") ? r6 : r6.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g, "-$&").toLowerCase()}:${s5};`;
    }, "");
  }
  update(e6, [r6]) {
    const { style: s5 } = e6.element;
    if (void 0 === this.ft) return this.ft = new Set(Object.keys(r6)), this.render(r6);
    for (const t6 of this.ft) null == r6[t6] && (this.ft.delete(t6), t6.includes("-") ? s5.removeProperty(t6) : s5[t6] = null);
    for (const t6 in r6) {
      const e7 = r6[t6];
      if (null != e7) {
        this.ft.add(t6);
        const r7 = "string" == typeof e7 && e7.endsWith(i7);
        t6.includes("-") || r7 ? s5.setProperty(t6, r7 ? e7.slice(0, -11) : e7, r7 ? n5 : "") : s5[t6] = e7;
      }
    }
    return E;
  }
});

// src/const.ts
var CARD_VERSION = "2.1.0";
var DEFAULT_ICON = "mdi:flash";
function iconOf(config) {
  return config.icon ?? DEFAULT_ICON;
}
var HOT_W = 300;
var DEFAULT_IDLE_BELOW = 10;
var DEFAULT_TOP_COUNT = 6;
var NIGHT_HOURS = [2, 3, 4];
var HISTORY_DAYS = 7;
var UNUSUAL_RATIO = 1.5;
var UNUSUAL_MIN_KWH = 0.1;

// src/consumers.ts
var HOUR_MS = 36e5;
var WASHDATA_KEYS = {
  running: "running",
  washer_state: "state",
  washer_program: "program",
  time_remaining: "remaining",
  cycle_progress: "progress",
  current_phase: "phase",
  elapsed_time: "elapsed"
};
var deviceEntities = /* @__PURE__ */ new WeakMap();
function entitiesOf(hass, device) {
  if (!hass.entities) return [];
  let devices = deviceEntities.get(hass.entities);
  if (!devices) {
    devices = /* @__PURE__ */ new Map();
    for (const entry of Object.values(hass.entities)) {
      if (!entry?.device_id) continue;
      const entries = devices.get(entry.device_id);
      if (entries) entries.push(entry);
      else devices.set(entry.device_id, [entry]);
    }
    deviceEntities.set(hass.entities, devices);
  }
  return devices.get(device) ?? [];
}
function washdataOf(hass, entity, device) {
  const own = hass.entities?.[entity];
  const id = device ?? (own?.platform === "ha_washdata" ? own.device_id : void 0);
  if (!id) return void 0;
  const found = {};
  for (const entry of entitiesOf(hass, id)) {
    if (entry.platform !== "ha_washdata" || !entry.translation_key) continue;
    const key = WASHDATA_KEYS[entry.translation_key];
    if (key && (key !== "running" || entry.entity_id.startsWith("binary_sensor."))) found[key] = entry.entity_id;
  }
  return Object.keys(found).length ? found : void 0;
}
var WATTS = { mW: 1e-3, W: 1, kW: 1e3, MW: 1e6 };
function isPowerSensor(state) {
  return !!state && state.entity_id.startsWith("sensor.") && state.attributes.device_class === "power" && String(state.attributes.unit_of_measurement) in WATTS;
}
function watts(state) {
  if (!state) return null;
  const value = parseFloat(state.state);
  const factor = WATTS[String(state.attributes.unit_of_measurement)];
  return Number.isFinite(value) && factor ? value * factor : null;
}
function areaOf(hass, entity) {
  const entry = hass.entities?.[entity];
  if (entry?.area_id) return entry.area_id;
  const device = entry?.device_id ? hass.devices?.[entry.device_id] : void 0;
  return device?.area_id ?? void 0;
}
function switchOf(hass, entity) {
  const device = hass.entities?.[entity]?.device_id;
  if (!device) return void 0;
  const main = entitiesOf(hass, device).filter(
    (entry) => /^(switch|light)\./.test(entry.entity_id) && !entry.entity_category && !entry.name && !entry.hidden
  );
  const switches = main.filter((entry) => entry.entity_id.startsWith("switch."));
  const pick = switches.length ? switches : main;
  return pick.length === 1 ? pick[0].entity_id : void 0;
}
function deviceName(hass, state, shared = false) {
  if (hass.formatEntityName && hass.entities?.[state.entity_id]?.device_id) {
    return hass.formatEntityName(state, shared ? [{ type: "device" }, { type: "entity" }] : [{ type: "device" }]);
  }
  return String(state.attributes.friendly_name ?? state.entity_id);
}
var areaSensors = /* @__PURE__ */ new WeakMap();
function sensorsIn(hass, areas) {
  const entities = hass.entities;
  if (!entities) return [];
  const byAreas = areaSensors.get(entities) ?? /* @__PURE__ */ new Map();
  areaSensors.set(entities, byAreas);
  const key = areas.join(",");
  const kept2 = byAreas.get(key);
  if (kept2 && kept2.devices === hass.devices) return kept2.found;
  const found = Object.keys(entities).filter((entity) => entity.startsWith("sensor.") && !entities[entity]?.hidden).map((entity) => ({ entity, area: areaOf(hass, entity) })).filter((sensor) => sensor.area && areas.includes(sensor.area)).sort((a3, b3) => areas.indexOf(a3.area) - areas.indexOf(b3.area) || a3.entity.localeCompare(b3.entity)).map((sensor) => sensor.entity);
  byAreas.set(key, { devices: hass.devices, found });
  return found;
}
function missingOf(hass, config) {
  const excluded = new Set(config.exclude ?? []);
  const named = (config.entities ?? []).map((entry) => typeof entry === "string" ? entry : entry?.entity);
  const switches = (config.groups ?? []).map((group) => group.switch);
  const wanted = [...named.filter((entity) => !excluded.has(entity)), config.house_total, ...switches];
  return [...new Set(wanted)].filter((entity) => Boolean(entity) && !hass.states[entity]);
}
function consumersOf(hass, config, name) {
  const excluded = new Set(config.exclude ?? []);
  const items = /* @__PURE__ */ new Map();
  for (const entry of config.entities ?? []) {
    const item = typeof entry === "string" ? { entity: entry } : entry;
    if (item?.entity && !items.has(item.entity)) items.set(item.entity, item);
  }
  const areas = config.areas ?? [];
  if (areas.length) {
    for (const entity of sensorsIn(hass, areas)) {
      if (isPowerSensor(hass.states[entity]) && !items.has(entity)) items.set(entity, { entity });
    }
  }
  const shown = [...items.values()].filter((item) => !excluded.has(item.entity) && hass.states[item.entity]);
  const perDevice = /* @__PURE__ */ new Map();
  for (const item of shown) {
    const device = hass.entities?.[item.entity]?.device_id;
    if (device) perDevice.set(device, (perDevice.get(device) ?? 0) + 1);
  }
  const consumers = [];
  for (const item of shown) {
    const state = hass.states[item.entity];
    const device = hass.entities?.[item.entity]?.device_id;
    const area = areaOf(hass, item.entity);
    const areaName = area ? hass.areas?.[area]?.name ?? area : void 0;
    const washdata = washdataOf(hass, item.entity, item.washdata);
    consumers.push({
      entity: item.entity,
      name: item.name || name(state, !!device && perDevice.get(device) > 1),
      icon: item.icon,
      iconOff: item.icon_off,
      area,
      areaName,
      power: state.state === "unavailable" || state.state === "unknown" ? null : watts(state),
      switch: item.switch ?? switchOf(hass, item.entity),
      toggle: item.toggle !== false,
      alwaysOn: item.always_on === true,
      running: item.running ?? washdata?.running,
      alerts: item.alerts !== false,
      washdata,
      chartMax: typeof item.chart_max === "number" && item.chart_max > 0 ? item.chart_max : void 0,
      inside: item.inside,
      order: consumers.length
    });
  }
  return nest(consumers);
}
function nest(consumers) {
  const byEntity = new Map(consumers.map((c5) => [c5.entity, c5]));
  const outermost = (consumer) => {
    let at = consumer;
    const seen = /* @__PURE__ */ new Set([consumer.entity]);
    while (at.inside && byEntity.has(at.inside)) {
      if (seen.has(at.inside)) return void 0;
      seen.add(at.inside);
      at = byEntity.get(at.inside);
    }
    return at === consumer ? void 0 : at;
  };
  const top = [];
  for (const consumer of consumers) {
    const outer = outermost(consumer);
    if (outer) (outer.children ?? (outer.children = [])).push(consumer);
    else top.push(consumer);
  }
  return top;
}
function everyone(consumers) {
  return consumers.flatMap((c5) => [c5, ...c5.children ?? []]);
}
function rest(outer, inner) {
  return outer.map((value, i8) => Math.max(0, value - inner.reduce((sum, values) => sum + (values[i8] ?? 0), 0)));
}
function hourStart(ms) {
  return Math.floor(ms / HOUR_MS) * HOUR_MS;
}
function hourlyOf(rows) {
  const hours = /* @__PURE__ */ new Map();
  for (const row of rows ?? []) {
    if (typeof row.mean === "number" && Number.isFinite(row.mean)) hours.set(row.start, row.mean);
  }
  return hours;
}
function lastDay(hours, now, live) {
  const current = hourStart(now);
  const values = [];
  for (let i8 = 23; i8 >= 1; i8--) values.push(hours.get(current - i8 * HOUR_MS) ?? 0);
  values.push(live ?? 0);
  return values;
}
function hasDay(hours, now) {
  const start = hourStart(now) - 23 * HOUR_MS;
  return [...hours?.keys() ?? []].some((hour) => hour >= start);
}
function lastDayEnergy(day, now) {
  const passed = (now - hourStart(now)) / HOUR_MS;
  const full = day.slice(0, -1).reduce((sum, value) => sum + value, 0);
  return (full + (day[day.length - 1] ?? 0) * passed) / 1e3;
}
function baseline(hours, now, timeZone) {
  const nights = [];
  for (const night of quietHours(now, timeZone)) {
    const values = night.map((hour) => hours.get(hour)).filter((value) => value !== void 0);
    if (values.length) nights.push(Math.min(...values));
  }
  if (!nights.length) return void 0;
  nights.sort((a3, b3) => a3 - b3);
  return nights[Math.floor((nights.length - 1) / 2)];
}
var quiet;
function quietHours(now, timeZone) {
  const current = hourStart(now);
  const key = `${current} ${timeZone ?? ""}`;
  if (quiet?.key !== key) {
    const format = new Intl.DateTimeFormat("en", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "numeric",
      hourCycle: "h23"
    });
    const nights = /* @__PURE__ */ new Map();
    for (let at = current - (HISTORY_DAYS * 24 - 1) * HOUR_MS; at <= current; at += HOUR_MS) {
      const parts = Object.fromEntries(format.formatToParts(at).map((part) => [part.type, part.value]));
      if (!NIGHT_HOURS.includes(Number(parts.hour))) continue;
      const day = `${parts.year}-${parts.month}-${parts.day}`;
      nights.set(day, [...nights.get(day) ?? [], at]);
    }
    quiet = { key, nights: [...nights.values()] };
  }
  return quiet.nights;
}
function unusual(hours, now, lastDayKwh) {
  const end = hourStart(now) - 23 * HOUR_MS;
  const days = [];
  for (let day = 1; day <= HISTORY_DAYS - 1; day++) {
    let sum = 0;
    let counted = 0;
    for (let hour = 0; hour < 24; hour++) {
      const value = hours.get(end - day * 24 * HOUR_MS + hour * HOUR_MS);
      if (value !== void 0) {
        sum += value;
        counted++;
      }
    }
    if (counted >= 20) days.push(sum / 1e3);
  }
  if (days.length < 3) return void 0;
  const average = days.reduce((a3, b3) => a3 + b3, 0) / days.length;
  if (Math.abs(lastDayKwh - average) < UNUSUAL_MIN_KWH || average <= 0) return void 0;
  const ratio = lastDayKwh / average;
  return ratio >= UNUSUAL_RATIO || ratio <= 1 / UNUSUAL_RATIO ? ratio : void 0;
}
function sorted(consumers, config) {
  if (config.sort === "fixed") return [...consumers].sort((a3, b3) => a3.order - b3.order);
  return [...consumers].sort((a3, b3) => (b3.power ?? -1) - (a3.power ?? -1) || a3.order - b3.order);
}
function idleBelow(config) {
  return typeof config.idle_below === "number" && config.idle_below >= 0 ? config.idle_below : DEFAULT_IDLE_BELOW;
}
function split(consumers, config) {
  if (config.show === "top") {
    const count = typeof config.count === "number" && config.count > 0 ? Math.floor(config.count) : DEFAULT_TOP_COUNT;
    return { shown: consumers.slice(0, count), rest: consumers.slice(count) };
  }
  if (config.show === "fold") {
    const below = idleBelow(config);
    const idle = (c5) => c5.power !== null && c5.power < below;
    return { shown: consumers.filter((c5) => !idle(c5)), rest: consumers.filter(idle) };
  }
  return { shown: consumers, rest: [] };
}
function byArea(consumers) {
  const groups = /* @__PURE__ */ new Map();
  for (const consumer of consumers) {
    const key = consumer.area ?? "";
    if (!groups.has(key)) groups.set(key, { area: consumer.area, name: consumer.areaName, consumers: [] });
    groups.get(key).consumers.push(consumer);
  }
  const list = [...groups.values()];
  return [...list.filter((g2) => g2.area), ...list.filter((g2) => !g2.area)];
}
function groupsOf(config, consumers) {
  if (config.groups) return config.groups;
  if (!config.group_by_area) return [];
  return byArea(consumers).flatMap((g2) => g2.area ? [{ areas: [g2.area] }] : []);
}
function groupName(hass, group) {
  const own = group.name == null ? "" : String(group.name).trim();
  if (own) return own;
  if (group.areas?.length) return group.areas.map((area) => hass.areas?.[area]?.name ?? area).join(", ");
  const state = group.switch ? hass.states[group.switch] : void 0;
  return state && deviceName(hass, state, true);
}
function grouped(consumers, groups, fixed2) {
  const homeOf = (c5) => groups.find((g2) => g2.entities?.includes(c5.entity)) ?? groups.find((g2) => c5.area !== void 0 && g2.areas?.includes(c5.area));
  const homes = consumers.map(homeOf);
  const place = (group) => homes.includes(group) ? homes.indexOf(group) : consumers.length;
  const ordered = fixed2 ? groups : [...groups].sort((a3, b3) => place(a3) - place(b3));
  const members = (group) => consumers.filter((_2, i8) => homes[i8] === group);
  return [...ordered.map((group) => ({ group, consumers: members(group) })), { consumers: members() }];
}
function totalPower(consumers) {
  return consumers.reduce((sum, consumer) => sum + (consumer.power ?? 0), 0);
}

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
function listRowsField(held) {
  return held ? [] : [{ name: "list_rows", selector: { number: { min: 1, max: 20, step: 1, mode: "box" } } }];
}
function shownField(offered, label) {
  return {
    name: "shown",
    selector: { select: { multiple: true, mode: "list", options: offered.map((value) => ({ value, label: label(value) })) } }
  };
}
var editorHelperStyle = /* @__PURE__ */ (() => i`
    .editor-helper {
        margin: 8px 0 24px;
        padding: 0 16px;
        font-size: 12px;
        line-height: 1.4;
        color: var(--secondary-text-color);
    }
`)();
var TYPING_MS = 350;
function typedOnly(after, before, texts) {
  const a3 = after ?? {};
  const b3 = before ?? {};
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(a3), ...Object.keys(b3)])].filter((key) => JSON.stringify(a3[key]) !== JSON.stringify(b3[key]));
  return changed.length > 0 && changed.every((key) => texts.includes(key));
}
var Typing = class {
  constructor(host, send) {
    this.send = send;
    host.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.now();
    });
  }
  /** A change made: a typed one waits, any other goes now. */
  changed(typed) {
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.now(), TYPING_MS);
    else this.now();
  }
  now() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.send();
  }
};
function editorTools(index, count, texts, move, remove) {
  return b2`<button class="editor-act" title=${texts.up} ?disabled=${index === 0} @click=${() => move(-1)}>
            <ha-icon icon="mdi:arrow-up"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.down} ?disabled=${index === count - 1} @click=${() => move(1)}>
            <ha-icon icon="mdi:arrow-down"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.remove} @click=${remove}>
            <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>`;
}
function itemRow(item, nested) {
  return b2`<div class="editor-item ${item.open ? "open" : ""}">
            <button class="editor-pick" aria-expanded=${item.open ? "true" : "false"} @click=${item.toggle}>
                <span class="editor-icon"><ha-icon icon=${item.icon}></ha-icon></span>
                <span class="editor-text"><b>${item.title}</b>${item.sub ? b2`<small>${item.sub}</small>` : A}</span>
                ${nested ? A : b2`<ha-icon class="editor-chevron" icon="mdi:chevron-right"></ha-icon>`}
            </button>
            ${item.tools}
        </div>
        ${item.open ? b2`<div class="editor-item-form">${item.form()}</div>` : A}`;
}
function editorList(items, texts, add, options = {}) {
  const nested = options.nested ?? false;
  return b2`<div class="editor-list ${nested ? "nested" : ""}">
        <div class="editor-heading">${texts.heading}<span>${items.length}</span></div>
        ${items.length ? items.map((item) => itemRow(item, nested)) : b2`<div class="editor-none">${texts.none}</div>`}
        <button class="editor-add" aria-expanded=${options.adding === void 0 ? A : String(options.adding)} @click=${add}>
            <ha-icon icon=${options.adding ? "mdi:close" : "mdi:plus"}></ha-icon>${texts.add}
        </button>
        ${options.after ?? A}
    </div>`;
}
var editorListStyle = /* @__PURE__ */ (() => i`
    .editor-list {
        margin: 16px 0;
        --editor-panel: var(--secondary-background-color);
    }
    .editor-list.nested {
        margin: 12px 0 4px;
        --editor-panel: var(--card-background-color);
    }
    .editor-heading {
        display: flex;
        justify-content: space-between;
        font-weight: 500;
        margin-bottom: 6px;
    }
    .editor-heading span,
    .editor-none {
        color: var(--secondary-text-color);
        font-weight: 400;
    }
    .editor-item {
        display: flex;
        align-items: center;
        gap: 4px;
        border-radius: 8px;
    }
    .editor-item.open {
        background: var(--editor-panel);
        border-radius: 8px 8px 0 0;
    }
    .editor-pick,
    .editor-act,
    .editor-add {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
    }
    .editor-act:disabled {
        cursor: default;
        opacity: 0.35;
    }
    .editor-pick {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px;
        text-align: left;
        border-radius: 8px;
    }
    .editor-list.nested .editor-pick {
        padding: 4px;
    }
    .editor-icon {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--editor-panel);
        color: var(--state-icon-color);
        --mdc-icon-size: 18px;
        line-height: 0;
    }
    .editor-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
    }
    .editor-text b {
        font-weight: 500;
    }
    .editor-text b,
    .editor-text small {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .editor-text small {
        color: var(--secondary-text-color);
        font-size: 12px;
    }
    .editor-chevron {
        flex: none;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
        transition: transform var(--ha-animation-duration-normal, 250ms) ease;
    }
    .editor-item.open .editor-chevron {
        transform: rotate(90deg);
    }
    .editor-act {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }
    .editor-item-form {
        background: var(--editor-panel);
        border-radius: 0 0 8px 8px;
        padding: 4px 12px 12px;
        margin-bottom: 6px;
    }
    .editor-list.nested .editor-item-form {
        padding: 4px 8px;
    }
    .editor-add {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        color: var(--primary-color);
        border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
        --mdc-icon-size: 18px;
    }
    @media (hover: hover) {
        .editor-item:not(.open) .editor-pick:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
        .editor-pick:hover .editor-chevron {
            color: var(--primary-text-color);
        }
        .editor-act:not(:disabled):hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            color: var(--primary-text-color);
        }
        .editor-add:hover {
            border-color: var(--secondary-text-color);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .editor-chevron {
            transition: none;
        }
    }
`)();

// src/format.ts
var formatters = /* @__PURE__ */ new Map();
function kept(key, make) {
  if (!formatters.has(key)) formatters.set(key, make());
  return formatters.get(key);
}
function fixed(value, digits, language) {
  const options = { minimumFractionDigits: digits, maximumFractionDigits: digits };
  return kept(`fixed ${digits} ${language}`, () => new Intl.NumberFormat(language, options)).format(value);
}
function rounded(value, digits) {
  const options = { maximumFractionDigits: digits, useGrouping: false };
  return Number(kept(`rounded ${digits}`, () => new Intl.NumberFormat("en", options)).format(value));
}
function powerParts(watts2, language) {
  if (rounded(watts2, 1) < 10) return [fixed(watts2, 1, language), "W"];
  if (rounded(watts2, 0) < 1e3) return [fixed(watts2, 0, language), "W"];
  return [fixed(watts2 / 1e3, 2, language), "kW"];
}
function formatPower(watts2, language) {
  return powerParts(watts2, language).join(" ");
}
function formatEnergy(kwh, language) {
  if (rounded(kwh * 1e3, 0) < 100) return `${fixed(kwh * 1e3, 0, language)} Wh`;
  const digits = rounded(kwh, 2) < 10 ? 2 : rounded(kwh, 1) < 100 ? 1 : 0;
  return `${fixed(kwh, digits, language)} kWh`;
}
function formatScale(watts2, language) {
  const format = kept(`scale ${language}`, () => new Intl.NumberFormat(language, { maximumFractionDigits: 2 }));
  return watts2 >= 1e3 ? `${format.format(watts2 / 1e3)} kW` : `${format.format(watts2)} W`;
}
function formatHour(time, language, timeZone) {
  const format = kept(
    `hour ${language} ${timeZone ?? ""}`,
    () => new Intl.DateTimeFormat(language, { hour: "2-digit", minute: "2-digit", timeZone })
  );
  return format.format(time);
}
function hourOfDay(time, timeZone) {
  const format = kept(
    `hour of day ${timeZone ?? ""}`,
    () => new Intl.DateTimeFormat("en", { hour: "numeric", hourCycle: "h23", timeZone })
  );
  return Number(format.formatToParts(time).find((part) => part.type === "hour")?.value);
}
function formatSince(time, language) {
  const minutes = Math.max(0, Math.round((Date.now() - Date.parse(time)) / 6e4));
  const format = kept(`since ${language}`, () => new Intl.RelativeTimeFormat(language, { numeric: "auto" }));
  if (minutes < 60) return format.format(-minutes, "minute");
  if (minutes < 48 * 60) return format.format(-Math.round(minutes / 60), "hour");
  return format.format(-Math.round(minutes / 1440), "day");
}

// src/list-size.ts
var ROW_PX = 56;
var ROW_GAP_PX = 8;
var DEFAULT_LIST_ROWS = 4;
var REMOVED_OPTIONS = ["height_mode", "max_height", "row_step", "scroll_indicator"];
function removedOptions(config) {
  return REMOVED_OPTIONS.filter((name) => name in config);
}
function rowsHeight(rows) {
  return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}
function rowsOf(height) {
  return Math.max(1, Math.ceil((height + ROW_GAP_PX) / (ROW_PX + ROW_GAP_PX)));
}
function validRows(config, minRows2) {
  const rows = config.rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= minRows2;
}
function validHeight(config, minRows2) {
  const height = config.height;
  return height === void 0 || height === null || typeof height === "number" && height >= rowsHeight(minRows2);
}
function validListRows(config) {
  const rows = config.list_rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= 1;
}
function layoutRows(config) {
  return config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
}
function wholeRows(height) {
  return rowsHeight(rowsOf(height));
}
function listHeight(config) {
  return (config.list_rows ?? DEFAULT_LIST_ROWS) * (ROW_PX + ROW_GAP_PX);
}
function ownHeight(config) {
  if (typeof config.rows === "number") {
    return rowsHeight(config.rows);
  }
  return typeof config.height === "number" ? config.height : void 0;
}
function gridRows(config) {
  const height = ownHeight(config);
  return height === void 0 ? void 0 : rowsOf(height);
}
function heightStyle(config, layout) {
  if (layout === "grid" && typeof layoutRows(config) === "number") {
    return "height: 100%";
  }
  const height = ownHeight(config);
  return height === void 0 ? "" : `height: ${height}px`;
}
function cardSize(config, rest2 = 2) {
  const set = layoutRows(config);
  const held = typeof set === "number" ? rowsHeight(set) : ownHeight(config);
  return Math.ceil((held ?? wholeRows(listHeight(config) + rest2 * (ROW_PX + ROW_GAP_PX))) / 50);
}
function filledHeights(rest2, list, most) {
  const content = rest2 + Math.min(list, most);
  const card = wholeRows(content - 0.01);
  return list > most ? { card, list: most + card - content } : { card };
}

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Power consumers card",
    description: "What is drawing power, by room, with each consumer's draw now, its last 24 hours and the energy used",
    title: "Power consumers",
    invalid_configuration: "Invalid configuration",
    invalid_icon_color: "Invalid icon_color. It must be true or false.",
    removed_options: "These options are no longer in use, {options}. Remove them. The README's section on upgrading tells more.",
    invalid_rows: "Invalid rows. It must be a whole number of at least {min}.",
    invalid_height: "Invalid height. It must be a number of pixels, at least {min}.",
    invalid_list_rows: "Invalid list_rows. It must be a whole number of at least 1.",
    invalid_layout: "Invalid layout. It must be full or line.",
    invalid_chart_rows: "Invalid chart_rows. It must be 1, 2 or 3.",
    consumers: "Consumers",
    active: "{count} drawing",
    home_share: "total {home}, of which these {share} %",
    of_home: "{share} % of the total",
    chart_consumers: "These consumers",
    chart_home: "Total",
    all: "All",
    no_consumers: "No consumers found to show",
    choose_consumers: "Add the consumers in the card's settings",
    missing_one: "Sensor not found",
    missing_other: "{count} sensors not found",
    no_data: "No data",
    unavailable: "unavailable",
    show_less: "Show fewer",
    show_all: "Show all {count}",
    idle_count: "{count} idle",
    idle_total: "{power} in all",
    toggle: "Turn {name} on or off",
    running: "Running",
    minutes_left: "{minutes} min left",
    minutes_running: "running {minutes} min"
  },
  extras: {
    devices: "Appliances",
    baseline: "At night",
    share: "Distribution",
    alerts: "Worth a look",
    devices_none: "Add the running sensors in the card's settings",
    running_since: "Running, started {time}",
    idle_since: "Stopped {time}",
    no_history: "Not enough history yet",
    baseline_none: "No draw at night to count",
    baseline_year: "the average draw at night, about {energy} a year",
    share_needs_total: "Select the total consumption's sensor in the card's settings",
    share_of: "{mine} of the total {home} in the last 24 hours",
    others: "Others",
    more_than_usual: "{percent} % more than usual",
    less_than_usual: "{percent} % less than usual",
    nothing_stands_out: "Nothing stands out"
  },
  editor: {
    layout: "Layout",
    layout_full: "Full",
    layout_line: "Line",
    title: "Title",
    title_helper: "Left empty, the title shown is {title}. If a space is set as its content, the title is hidden. With no title and no icon the header shows only the draw now.",
    icon: "Icon",
    icon_color: "Colour the icon by state",
    areas: "Areas",
    areas_helper: "Every power sensor in these areas. New devices come along by themselves.",
    consumers: "Consumers",
    consumers_none: "Add an area or a consumer",
    consumers_helper: "The consumers come from the areas. Hide a meter that comes along from an area, such as an electricity meter's reader, so it isn't counted as a consumer.",
    consumer_add: "Add a consumer from outside the areas",
    consumer_edited: "edited",
    consumer_single: "added on its own",
    consumer_hidden: "hidden",
    consumer_inside: "in the socket {name}",
    consumer_hide: "Hide",
    consumer_show: "Show",
    consumer_remove: "Remove",
    consumer_reset: "Back to defaults",
    groups: "Groups",
    groups_none: "No groups, so the consumers are in one list",
    groups_helper: "A consumer is shown in the group it is chosen for, or else in the first one that has its area. The rest come last.",
    groups_by_area: "A group for each area",
    group_add: "Add group",
    group_unnamed: "Group {number}",
    group_consumers_one: "1 consumer",
    group_consumers_other: "{count} consumers",
    group_name: "Title",
    group_areas: "Areas",
    group_areas_helper: "The card's consumers in these areas",
    group_entities: "Consumers",
    group_entities_helper: "The card's consumers chosen one by one",
    group_switch: "Switch",
    group_switch_helper: "Shown beside the title. For example a switch or a helper that turns the whole group.",
    move_up: "Move up",
    move_down: "Move down",
    item_name: "Name",
    item_name_default: "Default {name}",
    item_name_helper: "Instead of the device's name",
    item_icon: "Icon",
    item_icon_helper: "Instead of the switch's or the sensor's icon",
    item_icon_off: "Icon when off",
    item_icon_off_helper: "Left empty, the icon is the same on and off",
    item_switch: "Switch",
    item_switch_helper: "What the row's toggle turns, when it isn't the device's own switch",
    item_toggle: "Toggle",
    item_toggle_helper: "Off keeps the row's toggle away, such as for a fridge",
    item_always_on: "Always on",
    item_always_on_helper: "Runs all the time by design, so the night-time draw leaves it out",
    item_running: "Running sensor",
    item_running_helper: "A binary sensor that is on while the appliance runs. Shown under Appliances. With Run Cycle Planner's binary sensor, the run's details are also shown on the appliance's row.",
    item_alerts: "Alerts",
    item_alerts_helper: "Off leaves the consumer out of Worth a look, such as an appliance not used every day",
    item_washdata: "WashData appliance",
    item_washdata_helper: "Shows the appliance's program, time left and progress on the row while it runs. Not needed when the power sensor is WashData's own.",
    item_chart_max: "Line's top at least",
    item_chart_max_helper: "The line's top stays at least at the value set. Setting it keeps a change of a few watts in a device that draws little from showing as a big spike in the chart.",
    item_inside: "Measured through a socket",
    item_inside_helper: "The power sensor of the socket whose reading already holds this one's draw. The consumer shows under it, and its draw isn't counted twice.",
    house_total: "Total consumption",
    house_total_helper: "Such as an electricity meter reader's power sensor, to compare the consumers with",
    idle_below: "A consumer is idle below",
    idle_below_helper: "Idle consumers are grouped together and can be folded out of sight",
    shown: "Details shown",
    part_chart: "Chart of the last 24 hours",
    part_rooms: "Rooms",
    part_list: "The consumers' rows",
    part_devices: "Appliances",
    part_baseline: "Draw at night",
    part_share: "Distribution",
    part_alerts: "Worth a look",
    chart_rows: "Chart's height",
    chart_rows_1: "1 row",
    chart_rows_2: "2 rows",
    chart_rows_3: "3 rows",
    rooms: "Rooms' style",
    rooms_helper: "Choosing a room shows only its consumers",
    rooms_pills: "Pills",
    rooms_tiles: "Tiles",
    show: "Rows shown",
    show_all: "All",
    show_top: "The largest",
    show_fold: "Idle ones folded",
    count: "How many",
    sort: "Order",
    sort_power: "By power now",
    sort_fixed: "As set",
    row_style: "Row graph",
    row_style_bar: "The last 24 hours and the draw now",
    row_style_blocks: "Hour blocks",
    toggles: "Toggles",
    toggles_helper: "Each row's round icon turns the consumer's switch, when the card knows it",
    chart_max: "Line's top at least",
    chart_max_helper: "The line's top stays at least at the value set. Setting it keeps a change of a few watts in a device that draws little from showing as a big spike in the chart.",
    extras_position: "Where the extras go",
    extras_position_below: "Below the rows",
    extras_position_tabs: "In tabs",
    default_tab: "Default view",
    default_tab_helper: "The tab that is open when the card is opened",
    default_tab_consumers: "Consumers",
    default_tab_devices: "Appliances",
    default_tab_baseline: "At night",
    default_tab_share: "Distribution",
    default_tab_alerts: "Worth a look",
    baseline_always_on: "Count always-on consumers at night",
    alert_types: "Worth a look shows",
    alert_types_unavailable: "Consumers without a reading",
    alert_types_more: "More than usual",
    alert_types_less: "Less than usual",
    list_rows: "Greatest height of the list, in rows",
    list_rows_helper: "Rows mean the rows of a sections view. A list longer than this scrolls."
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "S\xE4hk\xF6nkuluttajat-kortti",
    description: "Mik\xE4 kuluttaa s\xE4hk\xF6\xE4 nyt, huoneittain, kunkin teho, viimeinen vuorokausi ja k\xE4ytetty energia",
    title: "S\xE4hk\xF6nkuluttajat",
    invalid_configuration: "Virheelliset asetukset",
    invalid_icon_color: "Virheellinen icon_color. Sen on oltava true tai false.",
    removed_options: "N\xE4m\xE4 asetukset eiv\xE4t ole en\xE4\xE4 k\xE4yt\xF6ss\xE4, {options}. Poista ne. Lis\xE4tietoja README:n p\xE4ivitysosiosta.",
    invalid_rows: "Virheellinen rows. Sen on oltava kokonaisluku, v\xE4hint\xE4\xE4n {min}.",
    invalid_height: "Virheellinen height. Sen on oltava luku pikselein\xE4, v\xE4hint\xE4\xE4n {min}.",
    invalid_list_rows: "Virheellinen list_rows. Sen on oltava kokonaisluku, v\xE4hint\xE4\xE4n 1.",
    invalid_layout: "Virheellinen layout. Sen on oltava full tai line.",
    invalid_chart_rows: "Virheellinen chart_rows. Sen on oltava 1, 2 tai 3.",
    consumers: "Kuluttajat",
    active: "{count} k\xE4yt\xF6ss\xE4",
    home_share: "yhteens\xE4 {home}, josta n\xE4m\xE4 {share} %",
    of_home: "{share} % koko kulutuksesta",
    chart_consumers: "N\xE4m\xE4 kuluttajat",
    chart_home: "Yhteens\xE4",
    all: "Kaikki",
    no_consumers: "N\xE4ytett\xE4vi\xE4 kuluttajia ei l\xF6ydy",
    choose_consumers: "Lis\xE4\xE4 kuluttajat kortin asetuksista",
    missing_one: "Anturia ei l\xF6ydy",
    missing_other: "{count} anturia ei l\xF6ydy",
    no_data: "Ei tietoja",
    unavailable: "ei yhteytt\xE4",
    show_less: "N\xE4yt\xE4 v\xE4hemm\xE4n",
    show_all: "N\xE4yt\xE4 kaikki {count}",
    idle_count: "{count} lep\xE4\xE4",
    idle_total: "{power} yhteens\xE4",
    toggle: "Kytke {name} p\xE4\xE4lle tai pois",
    running: "K\xE4ynniss\xE4",
    minutes_left: "{minutes} min j\xE4ljell\xE4",
    minutes_running: "k\xE4ynyt {minutes} min"
  },
  extras: {
    devices: "Laitteet",
    baseline: "Y\xF6ll\xE4",
    share: "Jakauma",
    alerts: "Huomioitavaa",
    devices_none: "Lis\xE4\xE4 k\xE4yntianturit kortin asetuksista",
    running_since: "K\xE4ynniss\xE4, alkoi {time}",
    idle_since: "Pys\xE4htyi {time}",
    no_history: "Historiaa ei ole viel\xE4 tarpeeksi",
    baseline_none: "Ei laskettavaa y\xF6kulutusta",
    baseline_year: "keskikulutus y\xF6aikaan, noin {energy} vuodessa",
    share_needs_total: "Valitse kokonaiskulutuksen anturi kortin asetuksista",
    share_of: "{mine} kaikesta kulutuksesta {home} viimeisen vuorokauden aikana",
    others: "Muut",
    more_than_usual: "{percent} % tavallista enemm\xE4n",
    less_than_usual: "{percent} % tavallista v\xE4hemm\xE4n",
    nothing_stands_out: "Ei mit\xE4\xE4n tavallisesta poikkeavaa"
  },
  editor: {
    layout: "Asettelu",
    layout_full: "T\xE4ysi",
    layout_line: "Rivi",
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n {title}. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan. Ilman otsikkoa ja kuvaketta otsikkorivill\xE4 n\xE4kyy vain kulutus nyt.",
    icon: "Kuvake",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    areas: "Alueet",
    areas_helper: "Kaikki n\xE4iden alueiden tehoanturit. Uudet laitteet tulevat mukaan itsest\xE4\xE4n.",
    consumers: "Kuluttajat",
    consumers_none: "Lis\xE4\xE4 alue tai kuluttaja",
    consumers_helper: "Kuluttajat l\xF6ytyv\xE4t alueilta. Piilota alueelta tullut mittari, esimerkiksi s\xE4hk\xF6mittarin lukija, ettei sit\xE4 lasketa kuluttajaksi.",
    consumer_add: "Lis\xE4\xE4 kuluttaja alueiden ulkopuolelta",
    consumer_edited: "muokattu",
    consumer_single: "lis\xE4tty erikseen",
    consumer_hidden: "piilotettu",
    consumer_inside: "pistorasiassa {name}",
    consumer_hide: "Piilota",
    consumer_show: "N\xE4yt\xE4",
    consumer_remove: "Poista",
    consumer_reset: "Palauta oletuksiin",
    groups: "Ryhm\xE4t",
    groups_none: "Ei ryhmi\xE4, joten kuluttajat ovat yhdess\xE4 listassa",
    groups_helper: "Kuluttaja n\xE4kyy ryhm\xE4ss\xE4, johon se on valittu, tai muuten ensimm\xE4isess\xE4, jossa on sen alue. Loput ovat viimeisen\xE4.",
    groups_by_area: "Ryhm\xE4 jokaiselle alueelle",
    group_add: "Lis\xE4\xE4 ryhm\xE4",
    group_unnamed: "Ryhm\xE4 {number}",
    group_consumers_one: "1 kuluttaja",
    group_consumers_other: "{count} kuluttajaa",
    group_name: "Otsikko",
    group_areas: "Alueet",
    group_areas_helper: "Kortin kuluttajat n\xE4ilt\xE4 alueilta",
    group_entities: "Kuluttajat",
    group_entities_helper: "Kortin kuluttajat yksitellen valittuina",
    group_switch: "Kytkin",
    group_switch_helper: "N\xE4kyy otsikon vieress\xE4. Esimerkiksi kytkin tai apuri, joka ohjaa koko ryhm\xE4\xE4.",
    move_up: "Siirr\xE4 yl\xF6s",
    move_down: "Siirr\xE4 alas",
    item_name: "Nimi",
    item_name_default: "Oletus {name}",
    item_name_helper: "Laitteen nimen sijaan",
    item_icon: "Kuvake",
    item_icon_helper: "Kytkimen tai anturin kuvakkeen sijaan",
    item_icon_off: "Kuvake pois p\xE4\xE4lt\xE4",
    item_icon_off_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kuvake on sama p\xE4\xE4ll\xE4 ja pois p\xE4\xE4lt\xE4",
    item_switch: "Kytkin",
    item_switch_helper: "Mit\xE4 rivin kytkin ohjaa, jos se ei ole laitteen oma kytkin",
    item_toggle: "Kytkin n\xE4kyviss\xE4",
    item_toggle_helper: "Pois p\xE4\xE4lt\xE4 piilottaa rivin kytkimen, esimerkiksi j\xE4\xE4kaapilta",
    item_always_on: "Aina p\xE4\xE4ll\xE4",
    item_always_on_helper: "K\xE4y tarkoituksella koko ajan, joten y\xF6kulutus ei laske sit\xE4 mukaan",
    item_running: "K\xE4yntianturi",
    item_running_helper: "Bin\xE4\xE4rianturi, joka on p\xE4\xE4ll\xE4 laitteen k\xE4ydess\xE4. N\xE4kyy Laitteet-osiossa. Jos k\xE4yt\xE4t Run Cycle Plannerin bin\xE4\xE4rianturia, my\xF6s ajon tiedot n\xE4ytet\xE4\xE4n laitteen rivill\xE4.",
    item_alerts: "Huomiot",
    item_alerts_helper: "Pois p\xE4\xE4lt\xE4 j\xE4tt\xE4\xE4 kuluttajan pois Huomioitavaa-osiosta, esimerkiksi laitteen, jota ei k\xE4ytet\xE4 joka p\xE4iv\xE4",
    item_washdata: "WashData-laite",
    item_washdata_helper: "N\xE4ytt\xE4\xE4 laitteen k\xE4ydess\xE4 sen ohjelman, j\xE4ljell\xE4 olevan ajan ja edistymisen rivill\xE4. Ei tarvita, kun tehoanturi on WashDatan oma.",
    item_chart_max: "K\xE4yr\xE4n yl\xE4raja v\xE4hint\xE4\xE4n",
    item_chart_max_helper: "K\xE4yr\xE4n yl\xE4raja pysyy v\xE4hint\xE4\xE4n asetetussa arvossa. Asettamalla arvon v\xE4ltet\xE4\xE4n se, ett\xE4 v\xE4h\xE4n kuluttavan laitteen muutaman watin kulutusmuutos n\xE4kyy isona piikkin\xE4 kaaviossa.",
    item_inside: "Mitattu pistorasian kautta",
    item_inside_helper: "Pistorasian tehoanturi, jonka mittaukseen t\xE4m\xE4n kulutus jo sis\xE4ltyy. Kuluttaja n\xE4kyy sen alla, eik\xE4 sen kulutusta lasketa kahteen kertaan.",
    house_total: "Kokonaiskulutus",
    house_total_helper: "Esimerkiksi s\xE4hk\xF6mittarin lukijan tehoanturi, johon kuluttajia verrataan",
    idle_below: "Kohde lep\xE4\xE4, kun teho alle",
    idle_below_helper: "Lep\xE4\xE4v\xE4t laitteet ryhmitell\xE4\xE4n yhteen ja ne voidaan taittaa pois n\xE4kyvist\xE4",
    shown: "N\xE4ytett\xE4v\xE4t tiedot",
    part_chart: "Viimeisen vuorokauden kaavio",
    part_rooms: "Huoneet",
    part_list: "Kuluttajien rivit",
    part_devices: "Laitteet",
    part_baseline: "Y\xF6kulutus",
    part_share: "Jakauma",
    part_alerts: "Huomioitavaa",
    chart_rows: "Kaavion korkeus",
    chart_rows_1: "1 rivi",
    chart_rows_2: "2 rivi\xE4",
    chart_rows_3: "3 rivi\xE4",
    rooms: "Huoneiden tyyli",
    rooms_helper: "Huoneen valinta n\xE4ytt\xE4\xE4 vain sen kuluttajat",
    rooms_pills: "Painikkeet",
    rooms_tiles: "Laatat",
    show: "N\xE4ytett\xE4v\xE4t rivit",
    show_all: "Kaikki",
    show_top: "Suurimmat",
    show_fold: "Lep\xE4\xE4v\xE4t taitettuina",
    count: "Montako",
    sort: "J\xE4rjestys",
    sort_power: "Tehon mukaan",
    sort_fixed: "Asetusten mukaan",
    row_style: "Rivin kuvaaja",
    row_style_bar: "Viimeinen vuorokausi ja teho nyt",
    row_style_blocks: "Tuntiruudut",
    toggles: "Kytkimet",
    toggles_helper: "Rivin py\xF6re\xE4 kuvake kytkee kuluttajan p\xE4\xE4lle ja pois, kun kortti tuntee sen kytkimen",
    chart_max: "K\xE4yr\xE4n yl\xE4raja v\xE4hint\xE4\xE4n",
    chart_max_helper: "K\xE4yr\xE4n yl\xE4raja pysyy v\xE4hint\xE4\xE4n asetetussa arvossa. Asettamalla arvon v\xE4ltet\xE4\xE4n se, ett\xE4 v\xE4h\xE4n kuluttavan laitteen muutaman watin kulutusmuutos n\xE4kyy isona piikkin\xE4 kaaviossa.",
    extras_position: "Lis\xE4tietojen paikka",
    extras_position_below: "Rivien alla",
    extras_position_tabs: "V\xE4lilehdill\xE4",
    default_tab: "Oletusn\xE4kym\xE4",
    default_tab_helper: "V\xE4lilehti, joka on auki, kun kortti avataan",
    default_tab_consumers: "Kuluttajat",
    default_tab_devices: "Laitteet",
    default_tab_baseline: "Y\xF6ll\xE4",
    default_tab_share: "Jakauma",
    default_tab_alerts: "Huomioitavaa",
    baseline_always_on: "Laske aina p\xE4\xE4ll\xE4 olevat y\xF6kulutukseen",
    alert_types: "Huomioitavaa n\xE4ytt\xE4\xE4",
    alert_types_unavailable: "Kuluttajat ilman lukemaa",
    alert_types_more: "Tavallista enemm\xE4n",
    alert_types_less: "Tavallista v\xE4hemm\xE4n",
    list_rows: "Listan suurin korkeus rivein\xE4",
    list_rows_helper: "Riveill\xE4 tarkoitetaan osiot-n\xE4kym\xE4n rivej\xE4. T\xE4t\xE4 pidempi lista vierii."
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/types.ts
var EXTRAS = ["share", "baseline", "alerts", "devices"];

// src/editor.ts
var POWER = { domain: "sensor", device_class: "power" };
var LAYOUTS = ["full", "line"];
var PARTS = ["chart", "rooms", "list", ...EXTRAS];
var ITEM_SCHEMA = [
  { name: "name", selector: { text: {} } },
  { name: "icon", selector: { icon: {} } },
  { name: "icon_off", selector: { icon: {} } },
  { name: "inside", selector: { entity: { filter: POWER } } },
  { name: "chart_max", selector: { number: { min: 1, mode: "box", unit_of_measurement: "W" } } },
  { name: "toggle", selector: { boolean: {} } },
  { name: "switch", selector: { entity: { filter: { domain: ["switch", "light"] } } } },
  { name: "always_on", selector: { boolean: {} } },
  { name: "alerts", selector: { boolean: {} } },
  { name: "running", selector: { entity: { filter: { domain: "binary_sensor" } } } },
  { name: "washdata", selector: { device: { filter: { integration: "ha_washdata" } } } }
];
function groupSchema(consumers) {
  return [
    { name: "name", selector: { text: {} } },
    { name: "areas", selector: { area: { multiple: true, entity: POWER } } },
    { name: "entities", selector: { entity: { multiple: true, include_entities: consumers.map((c5) => c5.entity) } } },
    { name: "switch", selector: { entity: { filter: { domain: ["switch", "light", "input_boolean"] } } } }
  ];
}
function topSchema(config, text) {
  return [
    layoutField(LAYOUTS, text),
    { name: "title", selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
    ...iconOf(config) ? [{ name: "icon_color", selector: { boolean: {} } }] : [],
    { name: "areas", selector: { area: { multiple: true, entity: POWER } } }
  ];
}
function restSchema(config, shown, text) {
  const full = config.layout !== "line";
  const has = (part) => full && shown.includes(part);
  const extras = EXTRAS.filter(has);
  const tabs = extras.length > 0 && config.extras_position === "tabs";
  const number = (name, options) => ({ name, selector: { number: { mode: "box", ...options } } });
  return [
    { name: "house_total", selector: { entity: { filter: POWER } } },
    number("idle_below", { min: 0, unit_of_measurement: "W" }),
    ...full ? [shownField(PARTS, (part) => text(`editor.part_${part}`))] : [],
    ...has("chart") ? [dropdown("chart_rows", ["1", "2", "3"], text)] : [],
    ...has("rooms") ? [dropdown("rooms", ["pills", "tiles"], text)] : [],
    ...has("list") ? [
      dropdown("show", ["all", "top", "fold"], text),
      ...config.show === "top" ? [number("count", { min: 1, max: 50 })] : [],
      dropdown("sort", ["power", "fixed"], text),
      dropdown("row_style", ["bar", "blocks"], text),
      { name: "toggles", selector: { boolean: {} } },
      number("chart_max", { min: 1, unit_of_measurement: "W" })
    ] : [],
    ...extras.length ? [dropdown("extras_position", ["below", "tabs"], text)] : [],
    ...tabs ? [dropdown("default_tab", [...has("list") ? ["consumers"] : [], ...extras], text)] : [],
    ...has("baseline") ? [{ name: "baseline_always_on", selector: { boolean: {} } }] : [],
    ...has("alerts") ? [
      {
        name: "alert_types",
        selector: {
          select: {
            multiple: true,
            mode: "list",
            options: ["unavailable", "more", "less"].map((value) => ({
              value,
              label: text(`editor.alert_types_${value}`)
            }))
          }
        }
      }
    ] : [],
    ...full ? listRowsField(heightStyle(config, "grid") !== "") : []
  ];
}
var DEFAULTS = {
  layout: "full",
  icon: DEFAULT_ICON,
  icon_color: true,
  show: "all",
  sort: "power",
  row_style: "bar",
  extras_position: "below",
  chart_rows: "1",
  count: DEFAULT_TOP_COUNT,
  idle_below: DEFAULT_IDLE_BELOW
};
function shownParts(config) {
  const on = {
    chart: Boolean(config.chart),
    rooms: (config.rooms ?? "none") !== "none",
    list: config.show !== "none",
    ...Object.fromEntries(EXTRAS.map((extra) => [extra, (config.extras ?? []).includes(extra)]))
  };
  return PARTS.filter((part) => on[part]);
}
function keptFrom(data, kept2) {
  const shown = data.shown;
  if (!Array.isArray(shown) || data.layout === "line") return kept2;
  return {
    ...kept2,
    ...shown.includes("rooms") ? {} : { rooms: data.rooms },
    ...shown.includes("list") ? {} : { show: data.show, count: data.count }
  };
}
function formData(config, kept2 = {}) {
  const rest2 = { ...config };
  for (const key of ["entities", "exclude", "groups", "group_by_area"]) delete rest2[key];
  return {
    ...DEFAULTS,
    ...rest2,
    icon: iconOf(config),
    icon_color: config.icon_color ?? true,
    show: config.show === "none" ? kept2.show ?? "all" : config.show ?? "all",
    ...config.show === "none" && kept2.count !== void 0 ? { count: kept2.count } : {},
    rooms: (config.rooms ?? "none") === "none" ? kept2.rooms ?? "pills" : config.rooms,
    chart_rows: String(config.chart_rows ?? 1),
    default_tab: config.default_tab ?? "consumers",
    shown: shownParts(config)
  };
}
function configFromForm(data, before) {
  const { shown, ...rest2 } = data;
  const { entities, exclude, groups, group_by_area } = before;
  const config = { ...rest2, icon: rest2.icon ?? "", entities, exclude, groups, group_by_area };
  if (Array.isArray(shown) && config.layout !== "line") {
    const ticked = shown;
    config.chart = ticked.includes("chart");
    config.rooms = ticked.includes("rooms") ? config.rooms : "none";
    config.show = ticked.includes("list") ? config.show : "none";
    config.extras = EXTRAS.filter((extra) => ticked.includes(extra));
  } else {
    config.rooms = before.rooms;
    config.show = before.show;
  }
  config.chart_rows = Number(config.chart_rows);
  for (const [key, value] of Object.entries(DEFAULTS)) if (config[key] === value || config[key] === Number(value)) delete config[key];
  if (config.rooms === "none" || config.rooms === void 0) delete config.rooms;
  if (config.show === "all") delete config.show;
  if (config.show !== "top") delete config.count;
  if (config.default_tab === "consumers" || config.extras_position !== "tabs") delete config.default_tab;
  if (config.alert_types?.length === 3) delete config.alert_types;
  for (const key of ["toggles", "chart", "baseline_always_on"]) if (config[key] === false) delete config[key];
  const empty = (value) => value === void 0 || value === null || value === "" || Array.isArray(value) && value.length === 0;
  for (const key of ["areas", "entities", "exclude", "groups", "group_by_area", "house_total", "extras", "chart_max", "list_rows"]) {
    if (empty(config[key])) delete config[key];
  }
  if (!config.title) delete config.title;
  return config;
}
function tidyItem(item) {
  const defaults = { toggle: true, always_on: false, alerts: true };
  const kept2 = Object.fromEntries(
    Object.entries(item).filter(([key, value]) => value !== void 0 && value !== null && value !== "" && defaults[key] !== value)
  );
  return Object.keys(kept2).length === 1 ? kept2.entity : kept2;
}
function tidyGroup(group) {
  const empty = (value) => value == null || value === "" || Array.isArray(value) && value.length === 0;
  return Object.fromEntries(Object.entries(group).filter(([, value]) => !empty(value)));
}
var PowerConsumersCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:power-consumers-card" };
    this.adding = false;
    this.typing = new Typing(this, () => this.send());
    this.kept = {};
  }
  setConfig(config) {
    this.config = { ...config };
  }
  render() {
    if (!this.hass) return A;
    const text = (key) => this.text(key);
    const data = formData(this.config, this.kept);
    const form = (schema) => b2`<ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${schema}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => helperOf(text, entry.name, text("common.title"))}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
    return b2`${form(topSchema(this.config, text))} ${this.consumers()}
            <p class="editor-helper">${this.text("editor.consumers_helper")}</p>
            ${this.config.layout !== "line" && this.config.show !== "none" ? this.groups() : A}
            ${form(restSchema(this.config, shownParts(this.config), text))}`;
  }
  get items() {
    return (this.config.entities ?? []).map((entry) => typeof entry === "string" ? { entity: entry } : entry);
  }
  /**
   * Every consumer the card finds, hidden ones in their place, each opening its own settings under it. Settings are
   * written for a consumer only once one differs from its default, so an area still brings its new devices by itself.
   */
  consumers() {
    const hass = this.hass;
    const config = this.config;
    const items = this.items;
    const hidden = new Set(config.exclude ?? []);
    const name = (state, shared) => deviceName(hass, state, shared);
    const shown = new Map(everyone(consumersOf(hass, config, name)).map((c5) => [c5.entity, c5.name]));
    const found = everyone(consumersOf(hass, { ...config, exclude: [] }, name)).map((c5) => ({
      ...c5,
      name: shown.get(c5.entity) ?? c5.name
    }));
    const areaOrder = consumersOf(hass, { ...config, entities: [], exclude: [] }, name).map((c5) => c5.entity);
    const fromAreas = new Set(areaOrder);
    const all = [
      ...areaOrder.map((entity) => found.find((c5) => c5.entity === entity)).filter(Boolean),
      ...found.filter((c5) => !fromAreas.has(c5.entity))
    ];
    const nested = new Set(found.flatMap((c5) => c5.children?.map((child) => child.entity) ?? []));
    const row = (c5) => {
      const item = items.find((i8) => i8.entity === c5.entity);
      const single = !fromAreas.has(c5.entity);
      const off = hidden.has(c5.entity);
      const edited = item && Object.keys(item).length > 1;
      const where = c5.inside && nested.has(c5.entity) ? this.format("editor.consumer_inside", { name: all.find((o7) => o7.entity === c5.inside)?.name ?? c5.inside }) : c5.areaName;
      const watts2 = c5.power === null ? this.text("common.unavailable") : formatPower(c5.power, this.language());
      const sub = off ? this.text("editor.consumer_hidden") : [watts2, where, edited ? this.text("editor.consumer_edited") : "", single ? this.text("editor.consumer_single") : ""].filter(Boolean).join(" \xB7 ");
      const open = this.open === c5.entity && !off;
      const label = this.text(single ? "editor.consumer_remove" : off ? "editor.consumer_show" : "editor.consumer_hide");
      return {
        icon: c5.icon ?? hass.states[c5.switch ?? c5.entity]?.attributes.icon ?? "mdi:flash",
        title: c5.name,
        sub,
        open,
        toggle: () => this.open = open || off ? void 0 : c5.entity,
        tools: b2`<button
                    class="editor-act"
                    title=${label}
                    aria-label=${label}
                    @click=${() => single ? this.removeConsumer(c5.entity) : this.hide(c5.entity, !off)}
                >
                    <ha-icon icon=${single ? "mdi:delete-outline" : off ? "mdi:eye-off-outline" : "mdi:eye-outline"}></ha-icon>
                </button>`,
        form: () => this.itemForm(c5.entity, item, c5.name, single)
      };
    };
    const adding = this.adding ? b2`<ha-form
                  class="add"
                  .hass=${hass}
                  .data=${{}}
                  .schema=${[{ name: "add", selector: { entity: { filter: POWER } } }]}
                  .computeLabel=${() => this.text("editor.consumer_add")}
                  @value-changed=${(event) => this.add(event.detail.value.add)}
              ></ha-form>` : A;
    return editorList(
      all.map(row),
      { heading: this.text("editor.consumers"), none: this.text("editor.consumers_none"), add: this.text("editor.consumer_add") },
      () => this.adding = !this.adding,
      { adding: this.adding, after: adding }
    );
  }
  /** A consumer's settings, its switches shown at their defaults when not set. */
  itemForm(entity, item, shown, single) {
    return b2`<ha-form
                .hass=${this.hass}
                .data=${{ toggle: true, alerts: true, always_on: false, ...item }}
                .schema=${ITEM_SCHEMA}
                .computeLabel=${(entry) => this.text(`editor.item_${entry.name}`)}
                .computeHelper=${(entry) => entry.name === "name" && !item?.name ? this.format("editor.item_name_default", { name: shown }) : helperOf((key) => this.text(key), `item_${entry.name}`)}
                @value-changed=${(event) => this.setItem({ ...event.detail.value, entity }, item)}
            ></ha-form>
            ${item && Object.keys(item).length > 1 ? b2`<button class="reset" @click=${() => this.setItem({ entity }, item, !single)}>
                          <ha-icon icon="mdi:restore"></ha-icon>${this.text("editor.consumer_reset")}
                      </button>` : A}`;
  }
  /** Writes a consumer's settings in its place, or with `drop` takes its entry out, as an area brings it anyway. */
  setItem(item, before, drop = false) {
    const entries = [...this.config.entities ?? []];
    const at = entries.findIndex((entry) => (typeof entry === "string" ? entry : entry.entity) === item.entity);
    const { entity, ...settings } = item;
    const tidy = tidyItem({ entity, ...settings });
    if (drop) entries.splice(at, 1);
    else if (at >= 0) entries[at] = tidy;
    else entries.push(tidy);
    this.commit({ ...this.config, entities: entries }, typedOnly(item, before, ["name", "chart_max"]));
  }
  /** The groups, each a row that opens its settings under it, and while there are none a button for one of each area. */
  groups() {
    const hass = this.hass;
    const consumers = this.found();
    const groups = groupsOf(this.config, consumers);
    const parts = grouped(consumers, groups, true);
    const row = (group, index) => {
      const count = parts[index].consumers.length;
      const name = groupName(hass, group);
      const move = (by) => {
        const moved = groups.filter((_2, i8) => i8 !== index);
        moved.splice(index + by, 0, group);
        if (this.openGroup === index) this.openGroup = index + by;
        else if (this.openGroup === index + by) this.openGroup = index;
        this.setGroups(moved);
      };
      const remove = () => {
        if (this.openGroup !== void 0 && this.openGroup >= index) {
          this.openGroup = this.openGroup === index ? void 0 : this.openGroup - 1;
        }
        this.setGroups(groups.filter((_2, i8) => i8 !== index));
      };
      return {
        icon: group.switch ? "mdi:toggle-switch-outline" : "mdi:format-list-group",
        title: name ?? this.format("editor.group_unnamed", { number: String(index + 1) }),
        sub: this.format(`editor.group_consumers_${count === 1 ? "one" : "other"}`, { count: String(count) }),
        open: this.openGroup === index,
        toggle: () => this.openGroup = this.openGroup === index ? void 0 : index,
        tools: editorTools(
          index,
          groups.length,
          { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.consumer_remove") },
          move,
          remove
        ),
        form: () => b2`<ha-form
                        .hass=${hass}
                        .data=${group}
                        .schema=${groupSchema(consumers)}
                        .computeLabel=${(entry) => this.text(`editor.group_${entry.name}`)}
                        .computeHelper=${(entry) => entry.name === "name" && !group.name && name ? this.format("editor.item_name_default", { name }) : helperOf((key) => this.text(key), `group_${entry.name}`)}
                        @value-changed=${(event) => this.setGroups(
          groups.map((g2, i8) => i8 === index ? tidyGroup(event.detail.value) : g2),
          typedOnly(event.detail.value, group, ["name"])
        )}
                    ></ha-form>`
      };
    };
    const areas = groups.length ? [] : byArea(consumers).filter((g2) => g2.area);
    const each = areas.length > 1 ? b2`<button class="reset" @click=${() => this.setGroups(areas.map((g2) => ({ areas: [g2.area] })))}>
                      <ha-icon icon="mdi:floor-plan"></ha-icon>${this.text("editor.groups_by_area")}
                  </button>` : A;
    return b2`${editorList(
      groups.map(row),
      { heading: this.text("editor.groups"), none: this.text("editor.groups_none"), add: this.text("editor.group_add") },
      () => {
        this.openGroup = groups.length;
        this.setGroups([...groups, {}]);
      },
      { after: each }
    )}
            <p class="editor-helper">${this.text("editor.groups_helper")}</p>`;
  }
  /** The consumers the card shows, as the groups pick from them. */
  found(config = this.config) {
    return consumersOf(this.hass, config, (state, shared) => deviceName(this.hass, state, shared));
  }
  setGroups(groups, typed = false) {
    this.commit({ ...this.config, groups }, typed);
  }
  hide(entity, hide) {
    const exclude = (this.config.exclude ?? []).filter((e6) => e6 !== entity);
    if (this.open === entity) this.open = void 0;
    this.commit({ ...this.config, exclude: hide ? [...exclude, entity] : exclude });
  }
  removeConsumer(entity) {
    const entities = (this.config.entities ?? []).filter((entry) => (typeof entry === "string" ? entry : entry.entity) !== entity);
    if (this.open === entity) this.open = void 0;
    this.commit({ ...this.config, entities, exclude: (this.config.exclude ?? []).filter((e6) => e6 !== entity) });
  }
  add(entity) {
    if (!entity) return;
    this.adding = false;
    const known = this.items.some((item) => item.entity === entity);
    this.commit({ ...this.config, entities: known ? this.config.entities : [...this.config.entities ?? [], entity] });
  }
  valueChanged(event) {
    this.kept = keptFrom(event.detail.value, this.kept);
    const config = configFromForm(event.detail.value, this.config);
    this.commit(
      { ...config, type: this.config.type },
      typedOnly(config, this.config, ["title", "idle_below", "count", "chart_max", "list_rows"])
    );
  }
  commit(config, typed = false) {
    const tidy = { ...config };
    if (tidy.group_by_area) tidy.groups ?? (tidy.groups = groupsOf(tidy, this.found(tidy)));
    delete tidy.group_by_area;
    for (const key of ["entities", "exclude", "groups"]) if (!tidy[key]?.length) delete tidy[key];
    this.config = tidy;
    this.typing.changed(typed);
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  format(key, values) {
    return Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, value), this.text(key));
  }
  text(key) {
    return translate(this.language(), key);
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
PowerConsumersCardEditor.styles = [
  editorListStyle,
  editorHelperStyle,
  i`
            .add {
                display: block;
                margin-top: 8px;
            }
            .reset {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                margin-top: 8px;
                padding: 6px 12px;
                font: inherit;
                border-radius: 999px;
                background: none;
                color: var(--primary-text-color);
                border: 1px solid var(--divider-color);
                cursor: pointer;
                --mdc-icon-size: 18px;
            }
            @media (hover: hover) {
                .reset:hover {
                    border-color: var(--secondary-text-color);
                }
            }
        `
];
__decorateClass([
  n4({ attribute: false })
], PowerConsumersCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], PowerConsumersCardEditor.prototype, "config", 2);
__decorateClass([
  r5()
], PowerConsumersCardEditor.prototype, "open", 2);
__decorateClass([
  r5()
], PowerConsumersCardEditor.prototype, "openGroup", 2);
__decorateClass([
  r5()
], PowerConsumersCardEditor.prototype, "adding", 2);
PowerConsumersCardEditor = __decorateClass([
  t3("power-consumers-card-editor")
], PowerConsumersCardEditor);

// src/fade.ts
var fadeStyles = i`
    .fades {
        --fade-length: min(24px, 25%);
        scroll-padding-block: calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)) var(--fade-length, 24px);
    }

    .fade-top {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px))
            ),
            linear-gradient(#000, #000);
    }

    .fade-bottom {
        mask-image: linear-gradient(to top, transparent, #000 var(--fade-length, 24px)), linear-gradient(#000, #000);
    }

    .fade-top.fade-bottom {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)),
                #000 calc(100% - var(--fade-length, 24px)),
                transparent
            ),
            linear-gradient(#000, #000);
    }

    /*
     * The fade stops short of the part's own scrollbar, which a second layer keeps whole. --look-bar is what the bar
     * takes, from look.ts, and nothing in a card without it.
     */
    .fade-top,
    .fade-bottom {
        mask-size:
            calc(100% - var(--look-bar, 0px)) 100%,
            var(--look-bar, 0px) 100%;
        mask-position:
            0 0,
            100% 0;
        mask-repeat: no-repeat;
    }

    /* Over the card's own scrollbar style, whatever its selector. */
    .scroll-hidden {
        scrollbar-width: none !important;
    }

    .scroll-hidden::-webkit-scrollbar {
        display: none;
    }
`;
function markFade(part) {
  const hidden = part.scrollHeight - part.clientHeight;
  part.classList.toggle("fade-top", hidden > 1 && part.scrollTop > 1);
  part.classList.toggle("fade-bottom", hidden > 1 && hidden - part.scrollTop > 1);
}
var onScroll = (event) => markFade(event.currentTarget);
var ScrollFade = class {
  constructor(host, parts, hidesBar = () => false) {
    this.host = host;
    this.parts = parts;
    this.hidesBar = hidesBar;
    /** Each followed part with the children whose size it watches. */
    this.followed = /* @__PURE__ */ new Map();
    this.resized = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const part = this.followed.has(target) ? target : target.parentElement;
        if (part && this.followed.has(part)) {
          markFade(part);
        }
      }
    });
    host.addController(this);
  }
  hostConnected() {
    if (this.host.hasUpdated) {
      this.follow();
    }
  }
  hostUpdated() {
    if (this.host.isConnected) {
      this.follow();
    }
  }
  hostDisconnected() {
    for (const part of [...this.followed.keys()]) {
      this.forget(part);
    }
  }
  follow() {
    const hidesBar = this.hidesBar();
    const now = new Set(this.parts());
    for (const part of [...this.followed.keys()]) {
      if (!now.has(part)) {
        this.forget(part);
      }
    }
    for (const part of now) {
      if (!this.followed.has(part)) {
        part.addEventListener("scroll", onScroll, { passive: true });
        this.resized?.observe(part);
      }
      part.classList.add("fades");
      part.classList.toggle("scroll-hidden", hidesBar);
      const before = this.followed.get(part) ?? [];
      const children = [...part.children];
      before.filter((child) => !children.includes(child)).forEach((child) => this.resized?.unobserve(child));
      children.filter((child) => !before.includes(child)).forEach((child) => this.resized?.observe(child));
      this.followed.set(part, children);
      markFade(part);
    }
  }
  forget(part) {
    this.followed.get(part)?.forEach((child) => this.resized?.unobserve(child));
    this.followed.delete(part);
    part.removeEventListener("scroll", onScroll);
    this.resized?.unobserve(part);
    part.classList.remove("fades", "fade-top", "fade-bottom", "scroll-hidden");
  }
};

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookScroll = /* @__PURE__ */ (() => i`
    .look-scroll {
        overflow-y: auto;
        scrollbar-gutter: stable;
        scrollbar-color: auto;
        --look-before-bar: max(4px, (var(--look-pad, 16px) - var(--look-bar, 0px)) / 2);
        margin-inline-end: calc(-1 * (var(--look-before-bar) + var(--look-bar, 0px)));
        padding-inline-end: var(--look-before-bar);
    }

    .look-scroll::-webkit-scrollbar {
        width: 4px;
    }

    .look-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
    }

    .look-scroll::-webkit-scrollbar-thumb:hover {
        background: var(--secondary-text-color);
    }

    /* While a fold slides, set by the card on an ancestor, the thumb would change size on every frame. */
    .look-sliding .look-scroll::-webkit-scrollbar-thumb {
        background: transparent;
    }

    @supports not selector(::-webkit-scrollbar) {
        .look-scroll {
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
        }
    }
`)();
function markBar(host, scroller) {
  host.style.setProperty("--look-bar", `${scroller ? scroller.offsetWidth - scroller.clientWidth : 0}px`);
}
var lookPills = /* @__PURE__ */ (() => i`
    .look-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
    }

    .look-pill {
        font: inherit;
        font-size: 12px;
        line-height: 18px;
        border: 1px solid var(--divider-color);
        background: none;
        color: var(--primary-text-color);
        border-radius: 999px;
        padding: 3px 10px;
        white-space: nowrap;
        cursor: pointer;
    }

    .look-pill.on {
        border-color: var(--primary-color);
        color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    }

    .look-pill:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    @media (hover: hover) {
        .look-pill:not(.on):hover {
            border-color: var(--secondary-text-color);
        }
    }
`)();
var lookSwitch = /* @__PURE__ */ (() => i`
    .look-switch {
        position: relative;
        flex: none;
        width: 36px;
        height: 20px;
        margin: 0;
        padding: 0;
        border: 0;
        border-radius: 10px;
        background: color-mix(in srgb, var(--secondary-text-color) 30%, transparent);
        cursor: pointer;
        transition: background-color 0.2s ease;
    }

    .look-switch::before {
        content: "";
        position: absolute;
        top: 3px;
        inset-inline-start: 3px;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--secondary-text-color);
        transition:
            inset-inline-start 0.2s ease,
            background-color 0.2s ease;
    }

    /* A finger's worth of room around it, which takes none in the layout. */
    .look-switch::after {
        content: "";
        position: absolute;
        inset: -10px -6px;
    }

    .look-switch.on {
        background: color-mix(in srgb, var(--success-color, #43a047) 35%, transparent);
    }

    .look-switch.on::before {
        inset-inline-start: 19px;
        background: var(--success-color, #43a047);
    }

    .look-switch:disabled {
        opacity: 0.4;
        cursor: default;
    }

    .look-switch:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
    }

    @media (hover: hover) {
        .look-switch:not(:disabled):hover::before {
            background: var(--primary-text-color);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .look-switch,
        .look-switch::before {
            transition: none;
        }
    }
`)();
function slideSwitch(on, name, turn) {
  return b2`<button
        type="button"
        role="switch"
        class="look-switch ${on ? "on" : ""}"
        aria-checked=${on ? "true" : "false"}
        aria-label=${name}
        title=${name}
        ?disabled=${on === void 0}
        @click=${turn}
    ></button>`;
}
var lookLine = /* @__PURE__ */ (() => i`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();
var lookPlot = /* @__PURE__ */ (() => i`
    .look-plot {
        position: relative;
        box-sizing: border-box;
        overflow: hidden;
        border: 1px solid var(--plot-border, color-mix(in srgb, var(--secondary-text-color) 22%, transparent));
        border-radius: var(--plot-radius, 7px);
        background: var(--plot-ground, color-mix(in srgb, var(--secondary-text-color) 6%, transparent));
    }

    .look-plate {
        position: absolute;
        padding: 0 3px;
        border-radius: 3px;
        font-size: 10.5px;
        line-height: 15px;
        white-space: nowrap;
        color: var(--secondary-text-color);
        background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
        pointer-events: none;
    }

    .look-plate.look-legend {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 5px;
        font-size: 11px;
        line-height: 18px;
    }

    .look-axis-in {
        position: absolute;
        inset: auto 3px 3px;
        height: 15px;
        pointer-events: none;
    }

    .look-axis-in > .look-plate {
        bottom: 0;
        transform: translateX(-50%);
    }

    .look-axis-in > .look-plate:first-child {
        transform: none;
    }

    .look-axis-in > .look-plate:last-child {
        transform: translateX(-100%);
    }
`)();
var lookTip = /* @__PURE__ */ (() => i`
    .look-tip {
        position: absolute;
        z-index: 2;
        box-sizing: border-box;
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        white-space: nowrap;
        pointer-events: none;
    }

    .look-tip[hidden] {
        display: none;
    }
`)();
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}
function nothingToShow(icon, text, { middle = false, beside = false } = {}) {
  return message(`${middle ? "look-middle" : ""} ${middle && beside ? "look-beside" : ""}`.trim(), icon, text, []);
}
var DIALOG_MIN_PX = 320;
var DIALOG_EDGE_PX = 8;
var lookDialog = /* @__PURE__ */ (() => i`
    .look-dialog {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        flex-direction: column;
        /* The browser's own limit leaves a dialog narrower than its card in a narrow window. */
        max-width: none;
        max-height: min(70vh, 480px);
        border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
        border-radius: var(--ha-card-border-radius, 12px);
        background:
            linear-gradient(
                var(--ha-card-background, var(--card-background-color, #fff)),
                var(--ha-card-background, var(--card-background-color, #fff))
            ),
            var(--primary-background-color, #fff);
        color: var(--primary-text-color);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        /* The dialog itself takes the focus after a press on nothing in it, and a key then outlines all of it. */
        outline: none;
        animation: look-dialog-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    .look-dialog[open] {
        display: flex;
    }

    .look-dialog::backdrop {
        background: rgba(0, 0, 0, 0.2);
    }

    /* A dialog over a whole card dims that card alone. The backdrop stays, clear, as it takes the clicks beside it. */
    .look-dims {
        position: relative;
    }

    .look-dims dialog::backdrop {
        background: none;
    }

    .look-dims:has(dialog:modal)::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 10;
        border-radius: inherit;
        background: rgba(0, 0, 0, 0.6);
        animation: look-dim-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    @keyframes look-dim-in {
        from {
            opacity: 0;
        }
    }

    @keyframes look-dialog-in {
        from {
            opacity: 0;
            transform: scale(0.97);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .look-dialog,
        .look-dims:has(dialog:modal)::after {
            animation: none;
        }
    }
`)();
function placeDialog(dialog, line) {
  const box = line.getBoundingClientRect();
  const width = Math.min(Math.max(box.width, DIALOG_MIN_PX), window.innerWidth - 2 * DIALOG_EDGE_PX);
  dialog.style.width = `${width}px`;
  dialog.style.left = `${Math.min(Math.max(box.left, DIALOG_EDGE_PX), window.innerWidth - width - DIALOG_EDGE_PX)}px`;
  const lowest = window.innerHeight - dialog.offsetHeight - DIALOG_EDGE_PX;
  dialog.style.top = `${Math.max(Math.min(box.top, lowest), DIALOG_EDGE_PX)}px`;
}
var pressedBeside = /* @__PURE__ */ new WeakSet();
function closeBeside(event) {
  const dialog = event.currentTarget;
  const { clientX: x2, clientY: y3 } = event;
  const box = dialog.getBoundingClientRect();
  const beside = event.target === dialog && (x2 < box.left || x2 > box.right || y3 < box.top || y3 > box.bottom);
  if (event.type === "pointerdown") {
    pressedBeside[beside ? "add" : "delete"](dialog);
  } else if (beside && pressedBeside.has(dialog)) {
    dialog.close();
  }
}

// src/side-scroll.ts
var DRAG_PX = 4;
var FADE_PX = 24;
var sideScrollStyles = /* @__PURE__ */ (() => i`
    .look-side-scroll {
        display: flex;
        flex-wrap: nowrap;
        overflow-x: auto;
        overflow-y: hidden;
        scrollbar-width: none;
        overscroll-behavior-x: contain;
    }
    .look-side-scroll::-webkit-scrollbar {
        display: none;
    }
    .look-side-scroll > * {
        flex: none;
    }
    .look-side-scroll.look-dragging {
        cursor: grabbing;
        user-select: none;
    }
    .look-side-scroll.look-fade-left {
        mask-image: linear-gradient(to right, transparent, #000 ${FADE_PX}px);
    }
    .look-side-scroll.look-fade-right {
        mask-image: linear-gradient(to left, transparent, #000 ${FADE_PX}px);
    }
    .look-side-scroll.look-fade-left.look-fade-right {
        mask-image: linear-gradient(to right, transparent, #000 ${FADE_PX}px, #000 calc(100% - ${FADE_PX}px), transparent);
    }
`)();
function markSides(row) {
  const hidden = row.scrollWidth - row.clientWidth;
  row.classList.toggle("look-fade-left", hidden > 1 && row.scrollLeft > 1);
  row.classList.toggle("look-fade-right", hidden > 1 && hidden - row.scrollLeft > 1);
}
function clearOfFades(rowLeft, rowWidth, scrollLeft, buttonLeft, buttonWidth) {
  const start = buttonLeft - rowLeft + scrollLeft;
  if (start - FADE_PX < scrollLeft) return Math.max(0, start - FADE_PX);
  if (start + buttonWidth + FADE_PX > scrollLeft + rowWidth) return start + buttonWidth + FADE_PX - rowWidth;
  return scrollLeft;
}
var SideScroll = class {
  constructor(host, rows) {
    this.rows = rows;
    this.followed = /* @__PURE__ */ new WeakSet();
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver((entries) => entries.forEach((e6) => markSides(e6.target)));
    host.addController(this);
  }
  hostUpdated() {
    for (const row of this.rows()) {
      if (!this.followed.has(row)) {
        this.followed.add(row);
        this.follow(row);
      }
      markSides(row);
    }
  }
  /** A host moved back into the page observes its rows again, as disconnecting it stopped every observation. */
  hostConnected() {
    for (const row of this.rows()) this.resizes?.observe(row);
  }
  hostDisconnected() {
    this.resizes?.disconnect();
  }
  follow(row) {
    this.resizes?.observe(row);
    row.addEventListener("scroll", () => markSides(row), { passive: true });
    let start;
    let dragged = false;
    row.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0 || row.scrollWidth <= row.clientWidth) return;
      start = { x: event.clientX, left: row.scrollLeft, id: event.pointerId };
      dragged = false;
    });
    row.addEventListener("pointermove", (event) => {
      if (!start || event.pointerId !== start.id) return;
      const moved = event.clientX - start.x;
      if (!dragged && Math.abs(moved) < DRAG_PX) return;
      if (!dragged) {
        dragged = true;
        try {
          row.setPointerCapture(event.pointerId);
        } catch {
        }
        row.classList.add("look-dragging");
      }
      row.scrollLeft = start.left - moved;
    });
    const end = () => {
      start = void 0;
      row.classList.remove("look-dragging");
    };
    row.addEventListener("pointerup", end);
    row.addEventListener("pointercancel", end);
    row.addEventListener(
      "click",
      (event) => {
        if (dragged) {
          dragged = false;
          event.stopPropagation();
          event.preventDefault();
          return;
        }
        const button = event.target.closest("button");
        if (!button || button.parentElement !== row) return;
        const rowBox = row.getBoundingClientRect();
        const box = button.getBoundingClientRect();
        const left = clearOfFades(rowBox.left, row.clientWidth, row.scrollLeft, box.left, box.width);
        const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        if (left !== row.scrollLeft) row.scrollTo({ left, behavior: still ? "auto" : "smooth" });
      },
      true
    );
  }
};

// src/power-consumers-card.ts
var HOUR_MS2 = 36e5;
var DAY_MS = 24 * HOUR_MS2;
var REFETCH_MS = 15 * 6e4;
var STATISTICS_DELAY_MS = 9e4;
var FETCH_DAYS = 8;
var LAYOUTS2 = ["full", "line"];
var CHART_ROWS = [1, 2, 3];
var NO_PROGRAM = ["off", "none", "unknown", "unavailable", "starting", "detecting...", ""];
var ROW_STEP_PX = 64;
var GAP_PX = 8;
var LEAST = { padding: 32, header: 54, pills: 26, tabs: 34, row: 50 };
var AXIS_PX = 18;
var LINE_CHART_PX = { narrow: 80, wide: 130, height: 30 };
var NARROW_PX = 400;
var SCALE_ROOM_PX = 18;
var PLATE_GAP_PX = 3;
var SLACK_PX = 0.01;
var TAB_PAD_PX = 20;
var TAB_ICON_PX = 18;
var TAB_ICON_GAP_PX = 6;
var TAB_GAP_PX = 4;
var BOLD_ROOM = 1.06;
var TAB_ICONS = {
  list: "mdi:power-plug-outline",
  devices: "mdi:washing-machine",
  baseline: "mdi:weather-night",
  share: "mdi:chart-donut",
  alerts: "mdi:alert-circle-outline"
};
var STRETCH_PX = 8;
var SQUEEZE_PX = 3;
function squeezed(over, rows) {
  if (over <= 0 || !rows || over > rows * 2 * SQUEEZE_PX) return 0;
  return -Math.min(SQUEEZE_PX, Math.ceil(over / (2 * rows) * 64) / 64);
}
var MISSING_ICON = "mdi:help-circle-outline";
var SETUP_ICON = "mdi:cog-outline";
var px = (value) => parseFloat(value) || 0;
var floor64 = (value) => Math.max(0, Math.floor(value * 64) / 64);
function fillPlan(input) {
  const { rest: rest2, content, most, rows, gaps, tabbed, charted, least } = input;
  const none = { spare: 0, stretch: 0, loose: 0, lead: 0 };
  if (tabbed) {
    const card = filledHeights(rest2, Math.max(content, most), most).card;
    const list = card - rest2;
    return { ...none, card, list, stretch: squeezed(content - list, rows) };
  }
  const fill = filledHeights(rest2, content, most);
  const fewer = fill.card - ROW_STEP_PX;
  if (fill.list === void 0 && fewer >= least && squeezed(rest2 + content - fewer, rows) < 0) {
    return { ...none, card: fewer, stretch: squeezed(rest2 + content - fewer, rows) };
  }
  if (fill.list !== void 0) {
    const left2 = fill.list - content;
    return { ...none, card: fill.card, list: fill.list, stretch: left2 < 0 ? squeezed(-left2, rows) : 0 };
  }
  const left = fill.card - rest2 - content;
  if (charted) return { ...none, card: fill.card, spare: floor64(left - 0.5) };
  const stretch = rows ? Math.min(STRETCH_PX, floor64((left - 0.5) / (2 * rows))) : 0;
  const unused = floor64(left - rows * 2 * stretch - 0.5);
  return { ...none, card: fill.card, stretch, loose: gaps ? floor64(unused / gaps) : 0, lead: gaps ? 0 : unused };
}
function niceStep(max) {
  const rough = Math.max(1, max) / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 2.5, 5, 10].map((m3) => m3 * power).find((step) => step >= rough) ?? 10 * power;
}
var chartGrid = (width, height, across) => w`${across.map((share) => w`<line class="grid" x1="0" x2=${width} y1=${share * height} y2=${share * height} />`)}${[
  0.25,
  0.5,
  0.75
].map((share) => w`<line class="grid" x1=${share * width} x2=${share * width} y1="0" y2=${height} />`)}`;
var PowerConsumersCard = class extends i4 {
  constructor() {
    super();
    this.open = false;
    this.hours = /* @__PURE__ */ new Map();
    /**
     * The room whole rows leave over, which goes to the chart, and what each row's padding grows or shrinks by, top and
     * bottom, so the card ends on its row. Set on the card's style without a render, as a render would rewrite the style
     * and drop the height the card is held to for a frame.
     */
    this.spare = 0;
    this.stretch = 0;
    this.loose = 0;
    this.lead = 0;
    this.narrow = false;
    this.legendFits = true;
    this.tabsShow = "both";
    this.sliding = false;
    this.fetched = false;
    this.fetchedAt = 0;
    this.fetching = false;
    /**
     * The last character each value at the right edge was aligned for, and the element it is in, whose font it has. Only a
     * value whose last character or its element changed is measured again, as nothing else moves its last stroke.
     */
    this.aligned = /* @__PURE__ */ new WeakMap();
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => {
      this.aligned = /* @__PURE__ */ new WeakMap();
      if (!this.sliding) this.measureSoon();
    });
    this.consumers = [];
    /** The sensors named in the configuration that aren't there. */
    this.missing = [];
    /** Whether a row names its area: not when the rows are filtered to one or all in the same. */
    this.showAreas = false;
    this.watched = [];
    /** Set while a touch on a row's graph shows its popup, so the touch doesn't also act as a tap on the row. */
    this.graphTouched = false;
    /** The whole card in the line's dialog, over the line. Escape, a tap outside it, or its line closes it. */
    this.openDialog = () => {
      const dialog = this.renderRoot.querySelector("dialog.look-dialog");
      const line = this.renderRoot.querySelector("ha-card");
      if (!dialog || !line || dialog.open || !this.config) return;
      this.hideTip();
      const inner = document.createElement("power-consumers-card");
      const full = { ...this.config };
      for (const key of ["layout", "rows", "height", "grid_options", "layout_options"]) delete full[key];
      inner.setConfig(full);
      inner.hass = this.hass;
      inner.toggleAttribute("in-dialog", true);
      this.inner = inner;
      dialog.replaceChildren(inner);
      dialog.showModal();
      placeDialog(dialog, line);
      void inner.updateComplete.then(() => dialog.open && placeDialog(dialog, line));
      window.addEventListener("resize", this.place);
      window.addEventListener("scroll", this.place, true);
    };
    this.place = () => {
      const dialog = this.renderRoot.querySelector("dialog.look-dialog");
      const line = this.renderRoot.querySelector("ha-card");
      if (dialog?.open && line) placeDialog(dialog, line);
    };
    this.dialogClosed = () => {
      this.stopFollowing();
      this.renderRoot.querySelector("dialog.look-dialog")?.replaceChildren();
      this.inner = void 0;
      this.renderRoot.querySelector(".look-line")?.focus();
    };
    this.hideTip = (event) => {
      if (event?.pointerType === "touch") return;
      this.pinned = void 0;
      for (const part of this.renderRoot.querySelectorAll("ha-card > .look-tip, ha-card > .marker")) part.hidden = true;
    };
    /** A touch outside the chart its popup is pinned to lets the popup go. */
    this.unpin = (event) => {
      if (!this.pinned || event.composedPath().includes(this.pinned)) return;
      this.hideTip();
    };
    this.toggleRest = () => {
      this.open = !this.open;
      this.sliding = true;
      window.clearTimeout(this.slideTimer);
      this.slideTimer = window.setTimeout(() => this.sliding = false, 1e3);
    };
    /** A slide's end lets the card's rows stop following it. */
    this.slid = (event) => {
      const target = event.target;
      if (event.propertyName !== "grid-template-rows" || !target.classList?.contains("fold-body")) return;
      window.clearTimeout(this.slideTimer);
      this.sliding = false;
    };
    new ScrollFade(this, () => this.renderRoot.querySelectorAll(".list"));
    new SideScroll(this, () => this.renderRoot.querySelectorAll(".look-side-scroll"));
  }
  static getConfigElement() {
    return document.createElement("power-consumers-card-editor");
  }
  /** The power sensors of the area that has the most, all shown, so the card shows something from the card picker. */
  static getStubConfig(hass) {
    const counts = /* @__PURE__ */ new Map();
    for (const state of Object.values(hass?.states ?? {})) {
      const area2 = hass && isPowerSensor(state) ? areaOf(hass, state.entity_id) : void 0;
      if (area2) counts.set(area2, (counts.get(area2) ?? 0) + 1);
    }
    const area = [...counts].sort((a3, b3) => b3[1] - a3[1])[0]?.[0];
    return { areas: area ? [area] : [], rooms: "pills", chart: true };
  }
  setConfig(config) {
    const fail = (key, values = {}) => {
      throw new Error(this.format(translate(browserLanguage(), `common.${key}`), values));
    };
    if (!config || config.areas !== void 0 && !Array.isArray(config.areas) || config.entities !== void 0 && !Array.isArray(config.entities) || config.exclude !== void 0 && !Array.isArray(config.exclude) || config.extras !== void 0 && !Array.isArray(config.extras) || config.groups !== void 0 && !validGroups(config.groups)) {
      fail("invalid_configuration");
    }
    const removed = removedOptions(config);
    if (removed.length) fail("removed_options", { options: removed.join(", ") });
    if (config.icon_color != null && typeof config.icon_color !== "boolean") fail("invalid_icon_color");
    const choices = [
      [config.show, ["all", "top", "fold", "none"]],
      [config.sort, ["power", "fixed"]],
      [config.row_style, ["bar", "blocks"]],
      [config.rooms, ["pills", "tiles", "none"]],
      [config.extras_position, ["below", "tabs"]],
      [config.default_tab, ["consumers", ...EXTRAS]]
    ];
    if (choices.some(([value, allowed]) => value != null && !allowed.includes(String(value)))) fail("invalid_configuration");
    if (config.layout != null && !LAYOUTS2.includes(config.layout)) fail("invalid_layout");
    if (config.chart_rows != null && !CHART_ROWS.includes(config.chart_rows)) fail("invalid_chart_rows");
    const least = minRows(config);
    if (!validRows(config, least)) fail("invalid_rows", { min: least });
    if (!validHeight(config, least)) fail("invalid_height", { min: rowsHeight(least) });
    if (!validListRows(config)) fail("invalid_list_rows");
    this.config = { ...config };
    if (config.title != null) this.config.title = String(config.title);
  }
  get isLine() {
    return this.config?.layout === "line";
  }
  getCardSize() {
    return this.isLine ? 2 : cardSize(this.config ?? {}, minRows(this.config ?? {}) - 1);
  }
  /** With no rows or height of its own the card follows its content, which the layout tab calls automatic. The line is one row. */
  getGridOptions() {
    if (this.isLine) return { columns: 12, min_columns: 6, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 };
    const rows = gridRows(this.config ?? {});
    const least = minRows(this.config ?? {});
    return { columns: 12, min_columns: 9, max_columns: 12, min_rows: least, ...rows === void 0 ? {} : { rows } };
  }
  connectedCallback() {
    super.connectedCallback();
    this.timer = window.setInterval(() => {
      const now = Date.now();
      const hourWritten = hourStart(now - STATISTICS_DELAY_MS) + STATISTICS_DELAY_MS;
      if (this.fetchedAt < hourWritten || now - this.fetchedAt > REFETCH_MS) this.fetchedFor = void 0;
      this.requestUpdate();
    }, 6e4);
    document.addEventListener("pointerdown", this.unpin, true);
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    this.resizes?.disconnect();
    cancelAnimationFrame(this.frame ?? 0);
    window.clearTimeout(this.slideTimer);
    document.removeEventListener("pointerdown", this.unpin, true);
    this.stopFollowing();
    this.renderRoot.querySelector("dialog.look-dialog")?.close();
    this.sliding = false;
  }
  shouldUpdate(changed) {
    if (changed.size > 1 || !changed.has("hass")) return true;
    const old = changed.get("hass");
    if (!old || !this.hass) return true;
    if (old.entities !== this.hass.entities || old.devices !== this.hass.devices || old.areas !== this.hass.areas) return true;
    return this.watched.some((entity) => old.states[entity] !== this.hass.states[entity]) || this.fetchedFor === void 0;
  }
  willUpdate() {
    if (!this.hass || !this.config) return;
    this.consumers = consumersOf(this.hass, this.config, (state, shared) => deviceName(this.hass, state, shared));
    this.missing = missingOf(this.hass, this.config);
    const total = this.config.house_total;
    this.house = total && this.hass.states[total] ? total : void 0;
    const each = everyone(this.consumers);
    const extra = [
      ...this.missing,
      this.house,
      ...each.flatMap((c5) => [c5.switch, c5.running, ...Object.values(c5.washdata ?? {})]),
      ...groupsOf(this.config, this.consumers).map((g2) => g2.switch)
    ].filter(Boolean);
    this.watched = [...each.map((c5) => c5.entity), ...extra];
    const ids = [...each.map((c5) => c5.entity), this.house].filter(Boolean).join(",");
    if (ids !== this.fetchedFor && !this.fetching) void this.fetchHours(ids);
    if (this.room && !this.consumers.some((c5) => c5.area === this.room)) this.room = void 0;
    this.showAreas = !this.room && new Set(this.consumers.map((c5) => c5.area)).size > 1;
    if (this.inner) this.inner.hass = this.hass;
  }
  /** The recorder's hourly means of every consumer and the home's total for the last days, in watts. */
  async fetchHours(ids) {
    if (!this.hass) return;
    if (!ids) {
      this.fetchedFor = ids;
      this.fetchedAt = Date.now();
      return;
    }
    this.fetching = true;
    const now = Date.now();
    try {
      const rows = await this.hass.callWS({
        type: "recorder/statistics_during_period",
        start_time: new Date(hourStart(now) - FETCH_DAYS * DAY_MS).toISOString(),
        statistic_ids: ids.split(","),
        period: "hour",
        types: ["mean"],
        units: { power: "W" }
      });
      this.hours = new Map(Object.entries(rows).map(([id, list]) => [id, hourlyOf(list)]));
    } catch (error) {
      console.warn("power-consumers-card: no statistics", error);
    } finally {
      this.fetchedFor = ids;
      this.fetchedAt = now;
      this.fetching = false;
      this.fetched = true;
    }
  }
  updated() {
    const card = this.renderRoot.querySelector("ha-card");
    if (card) this.resizes?.observe(card);
    this.trackEnds();
    this.measureSoon();
  }
  /**
   * The list's scrollbar starts and ends where its content does: inside the padding of a row or an extra's line at its top
   * or bottom, above the margin of a cycle at its bottom, and level with the edge of a panel or the fold.
   */
  trackEnds() {
    const list = this.renderRoot.querySelector("ha-card > .list");
    const body = list?.firstElementChild;
    if (!list || !body) return;
    const inset = (edge) => {
      let at = body[edge];
      while (at && !at.matches(".row, .cycle, .kv, .panel, .fold")) at = at[edge];
      if (at?.matches(".row")) return "calc(5px + var(--pc-stretch, 0px))";
      if (at?.matches(".cycle")) return "6px";
      if (at?.matches(".kv")) return "calc(6px + var(--pc-stretch, 0px))";
      return "0px";
    };
    list.style.setProperty("--pc-track-start", inset("firstElementChild"));
    list.style.setProperty("--pc-track-end", inset("lastElementChild"));
  }
  measureSoon() {
    cancelAnimationFrame(this.frame ?? 0);
    this.frame = requestAnimationFrame(() => {
      const card = this.renderRoot.querySelector("ha-card");
      if (!card?.offsetWidth) return;
      markBar(this, card.querySelector(".look-scroll"));
      const narrow = card.offsetWidth < NARROW_PX;
      if (narrow !== this.narrow) {
        this.narrow = narrow;
        return;
      }
      if (this.isLine) return;
      this.alignEnds();
      if (this.measureLegend() && this.measureTabs()) this.fillRows();
    });
  }
  /** The chart's legend shows only while it fits on one line beside the top number. Returns false when that changed. */
  measureLegend() {
    const plot = this.renderRoot.querySelector(".chart .look-plot");
    const legend = plot?.querySelector(".look-legend");
    if (!plot || !legend) return true;
    const top = plot.querySelector(".scale.top");
    const room = plot.clientWidth - 2 * PLATE_GAP_PX - (top ? top.offsetWidth + 2 * PLATE_GAP_PX : 0);
    const fits = legend.scrollWidth <= room + SLACK_PX;
    if (fits === this.legendFits) return true;
    this.legendFits = fits;
    return false;
  }
  /**
   * Picks what the tabs show, from widths measured whatever they show now: a name stays measurable while hidden, and
   * the chosen tab's bolder name is counted for every tab, so choosing one never changes what they show. Returns false
   * when that changed.
   */
  measureTabs() {
    const tabs = this.renderRoot.querySelector(".tabs");
    const buttons = [...tabs?.querySelectorAll("button") ?? []];
    if (!tabs || !buttons.length) return true;
    const names = buttons.map((button) => button.querySelector(".tab-name")?.getBoundingClientRect().width ?? 0);
    const room = tabs.clientWidth + SLACK_PX;
    const width = (name) => buttons.reduce((sum, _2, i8) => sum + TAB_PAD_PX + name(i8), 0) + (buttons.length - 1) * TAB_GAP_PX;
    const bold = (i8) => names[i8] * BOLD_ROOM;
    const show = width((i8) => TAB_ICON_PX + TAB_ICON_GAP_PX + bold(i8)) <= room ? "both" : width(bold) <= room ? "names" : "icons";
    if (show === this.tabsShow) return true;
    this.tabsShow = show;
    return false;
  }
  /**
   * A value against the card's right edge ends with its last stroke there, pulled out by the room its font leaves after
   * its last character, as card-look.md has it.
   */
  alignEnds() {
    const context = this.glyphs ?? (this.glyphs = document.createElement("canvas").getContext("2d"));
    if (!context) return;
    const rooms = [];
    for (const end of this.renderRoot.querySelectorAll(".look-header .reading, .row .power, .row .energy, .kv .value")) {
      const walker = document.createTreeWalker(end, NodeFilter.SHOW_TEXT);
      let last;
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (node.textContent?.trim()) last = node;
      }
      const text = last?.textContent?.trimEnd() ?? "";
      if (!last?.parentElement || !text) continue;
      const was = this.aligned.get(end);
      if (was?.char === text.slice(-1) && was.in === last.parentElement) continue;
      this.aligned.set(end, { char: text.slice(-1), in: last.parentElement });
      const range = document.createRange();
      range.setStart(last, text.length - 1);
      range.setEnd(last, text.length);
      const style = getComputedStyle(last.parentElement);
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      rooms.push([end, range.getBoundingClientRect().width - context.measureText(text.slice(-1)).actualBoundingBoxRight]);
    }
    for (const [end, room] of rooms) end.style.marginInlineEnd = room > 0 ? `${-room}px` : "";
  }
  /**
   * Following its content in a sections view, the card ends on a whole row, by `fillPlan`. It measures itself without
   * what the last plan added, at the height it comes to once its fold has slid, so it slides there with it. Held to a
   * height, the list has the room left and its rows squeeze into it when they are a few pixels over.
   */
  fillRows() {
    const card = this.renderRoot.querySelector("ha-card");
    const list = card?.querySelector(":scope > .list");
    if (!card || !list) return;
    const body = list.firstElementChild;
    const rows = [...list.querySelectorAll(".main, .kv")].filter((row) => !row.closest(".fold-body:not(.open)")).length;
    const gaps = Math.max(0, [...body?.children ?? []].filter((part) => part.getBoundingClientRect().height > 0).length - 1);
    const content = (body?.getBoundingClientRect().height ?? 0) + this.foldChange(list) - rows * 2 * this.stretch - gaps * this.loose;
    if (this.layout !== "grid" || this.heightStyle() !== "") {
      card.style.minHeight = "";
      list.style.removeProperty("max-height");
      list.style.removeProperty("min-height");
      this.setSpare(0);
      const listStyle = getComputedStyle(list);
      const room = list.clientHeight - px(listStyle.paddingTop) - px(listStyle.paddingBottom);
      const stretch = this.heightStyle() !== "" ? squeezed(content - room, rows) : 0;
      this.setStretch(stretch);
      this.setLoose(0);
      this.setLead(0);
      return;
    }
    const box = card.getBoundingClientRect();
    const style = getComputedStyle(card);
    const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
    const rest2 = list.getBoundingClientRect().top - box.top - this.spare - this.lead + foot - SLACK_PX;
    const plan = fillPlan({
      rest: rest2,
      content,
      most: listHeight(this.config ?? {}),
      rows,
      gaps,
      tabbed: card.classList.contains("tabbed"),
      charted: card.classList.contains("charted"),
      least: rowsHeight(minRows(this.config ?? {}))
    });
    card.style.minHeight = `${plan.card}px`;
    if (plan.list === void 0) {
      list.style.removeProperty("max-height");
      list.style.removeProperty("min-height");
    } else {
      list.style.maxHeight = `${plan.list}px`;
      list.style.minHeight = card.classList.contains("tabbed") ? `${plan.list}px` : "";
    }
    this.setSpare(plan.spare);
    this.setStretch(plan.stretch);
    this.setLoose(plan.loose);
    this.setLead(plan.lead);
  }
  setLead(lead) {
    this.lead = lead;
    this.setVar("--pc-lead", lead);
  }
  setLoose(loose) {
    this.loose = loose;
    this.setVar("--pc-loose", loose);
  }
  // Set every time, as a card drawn anew, such as after the line's dialog, starts without them.
  setSpare(spare) {
    this.spare = spare;
    this.setVar("--pc-spare", spare);
  }
  setStretch(stretch) {
    this.stretch = stretch;
    this.setVar("--pc-stretch", stretch);
  }
  setVar(name, value) {
    const card = this.renderRoot.querySelector("ha-card");
    if (value) card?.style.setProperty(name, `${value}px`);
    else card?.style.removeProperty(name);
  }
  /**
   * How much the fold will still grow or shrink before its slide ends, so the card is on its rows as a slide begins. Shut,
   * it ends at nothing, open at its content's height.
   */
  foldChange(list) {
    const fold = list.querySelector(".fold-body");
    if (!fold) return 0;
    const end = fold.classList.contains("open") ? fold.firstElementChild?.scrollHeight ?? 0 : 0;
    return end - fold.getBoundingClientRect().height;
  }
  heightStyle() {
    return heightStyle(this.config ?? {}, this.layout);
  }
  render() {
    if (!this.config || !this.hass) return A;
    return this.isLine ? this.renderLine() : this.renderFull();
  }
  renderFull() {
    const config = this.config;
    const now = Date.now();
    const all = this.consumers;
    const inRoom = this.room ? all.filter((c5) => c5.area === this.room) : all;
    const extras = EXTRAS.filter((extra) => config.extras?.includes(extra));
    const tabs = config.extras_position === "tabs" && extras.length > 0;
    const listed = config.show !== "none";
    const keys = [...listed ? ["list"] : [], ...tabs ? extras : []];
    const preset = config.default_tab === "consumers" ? "list" : config.default_tab;
    const tab = tabs ? [this.tab, preset].find((key) => key !== void 0 && keys.includes(key)) ?? keys[0] : "list";
    const house = this.house ? watts(this.hass.states[this.house]) : null;
    const held = this.heightStyle() !== "";
    const roomsScroll = held && config.rooms === "tiles";
    const classes = [
      "full",
      held && "held",
      config.chart && "charted",
      tabs && "tabbed",
      this.narrow && "narrow",
      this.sliding && "look-sliding"
    ].filter(Boolean);
    const style = Object.fromEntries(
      this.heightStyle().split(";").map((part) => part.split(":").map((side) => side.trim())).filter(([name, value]) => name && value)
    );
    if (!all.length) {
      const least = { "min-height": `${rowsHeight(minRows(config))}px` };
      return b2`<ha-card class="trouble ${this.narrow ? "narrow" : ""}" style=${o6(held ? style : least)}>
                ${this.troubleHeader()} ${this.trouble()}
            </ha-card>`;
    }
    return b2`<ha-card class=${classes.join(" ")} style=${o6(style)} @transitionend=${this.slid}>
            ${this.header(all, house)} ${config.chart ? this.chart(inRoom, now) : A} ${roomsScroll ? A : this.rooms(all)}
            ${tabs ? b2`<div class="tabs look-side-scroll show-${this.tabsShow}" role="tablist">
                          ${keys.map(
      (key) => b2`<button
                                      role="tab"
                                      aria-selected=${tab === key}
                                      class=${tab === key ? "on" : ""}
                                      title=${this.tabsShow === "icons" ? this.text(key === "list" ? "common.consumers" : `extras.${key}`) : A}
                                      aria-label=${this.text(key === "list" ? "common.consumers" : `extras.${key}`)}
                                      @click=${() => this.tab = key}
                                  >
                                      ${this.tabsShow === "names" ? A : b2`<ha-icon icon=${TAB_ICONS[key]}></ha-icon>`}
                                      <span class="tab-name">${this.text(key === "list" ? "common.consumers" : `extras.${key}`)}</span>
                                  </button>`
    )}
                      </div>` : A}
            <div class="list look-scroll">
                <div class="list-body">
                    ${this.missingLine()} ${roomsScroll ? this.rooms(all) : A}
                    ${tab === "list" ? listed ? this.list(inRoom, now) : A : b2`<div class="extra-tab">${this.extra(tab, all, now, house)}</div>`}
                    ${!tabs && extras.length ? b2`<div class="extras">
                                  ${extras.map(
      (extra) => b2`<div class="panel">
                                              <div class="panel-name"><span>${this.text(`extras.${extra}`)}</span></div>
                                              ${this.extra(extra, all, now, house)}
                                          </div>`
    )}
                              </div>` : A}
                </div>
            </div>
            ${this.tipParts()}
        </ha-card>`;
  }
  /** Why there is no consumer to show: none chosen yet, or none of those chosen is there. */
  trouble(beside = false) {
    const { areas, entities } = this.config;
    if (!areas?.length && !entities?.length) return problem("setup", this.text("common.choose_consumers"), { beside });
    if (this.missing.length) return problem("missing", this.missingText(), { ids: this.missing, beside });
    return problem("missing", this.text("common.no_consumers"), { beside });
  }
  /** With no consumers the header is the icon and the title alone, or left out when the card has neither. */
  troubleHeader() {
    const title = this.titleText();
    if (!title && !iconOf(this.config)) return A;
    return b2`<div class="look-header">${this.disc(false)}<span class="look-title" title=${title}>${title}</span></div>`;
  }
  missingText() {
    const count = this.missing.length;
    return this.format(this.text(count === 1 ? "common.missing_one" : "common.missing_other"), { count });
  }
  /** The sensors that aren't there, on a line over the list. */
  missingLine() {
    if (!this.missing.length) return A;
    return b2`<div class="look-message">
            <ha-icon icon=${MISSING_ICON}></ha-icon>
            <div class="look-message-text"><span class="look-message-words">${this.missingText()}</span> ${idsInfo(this.missing)}</div>
        </div>`;
  }
  /** The card's icon, coloured while something is drawing unless that is turned off, or nothing for an emptied icon. */
  disc(drawing) {
    const icon = iconOf(this.config);
    if (!icon) return A;
    const tone = drawing && this.config.icon_color !== false ? "--look-state: var(--pc-data)" : A;
    return b2`<span class="look-disc" style=${tone}><ha-icon icon=${icon}></ha-icon></span>`;
  }
  /** The hovered hour's line down a chart, and the popup with what was drawn in it. Drawn by hand, as they follow the pointer. */
  tipParts() {
    return b2`<div class="marker" hidden></div>
            <div class="look-tip" role="tooltip" hidden></div>`;
  }
  /** The line: the draw now, the title and how many are in use under it, and the last 24 hours at its right. */
  renderLine() {
    const config = this.config;
    const now = Date.now();
    const all = this.consumers;
    if (!all.length) {
      return b2`<ha-card class="line"><div class="look-line look-line-inset">${this.trouble(true)}</div></ha-card>`;
    }
    const total = totalPower(all);
    const active = all.filter((c5) => c5.power !== null && c5.power >= idleBelow(config)).length;
    const house = this.house ? watts(this.hass.states[this.house]) : null;
    const title = this.titleText();
    const sub = [
      title,
      this.missing.length ? this.missingText() : "",
      this.format(this.text("common.active"), { count: active }),
      house !== null && house > 0 ? this.format(this.text("common.of_home"), { share: Math.round(total / house * 100) }) : ""
    ].filter(Boolean).join(" \xB7 ");
    const width = this.narrow ? LINE_CHART_PX.narrow : LINE_CHART_PX.wide;
    return b2`<ha-card class="line ${this.narrow ? "narrow" : ""}">
            <div
                class="look-line look-line-inset tap"
                role="button"
                tabindex="0"
                aria-haspopup="dialog"
                aria-label=${[all.some((c5) => c5.power !== null) ? this.power(total) : this.text("common.unavailable"), sub].join(", ")}
                @click=${this.openDialog}
                @keydown=${(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        this.openDialog();
      }
    }}
            >
                ${this.disc(active > 0)}
                <span class="line-text">
                    <span class="look-line-main">${this.reading(all)}</span>
                    <span class="line-sub" title=${sub}>${sub}</span>
                </span>
                ${this.charted(all, now) ? b2`<span class="line-chart" style="width: ${width}px">${this.miniChart(all, now)}</span>` : A}
            </div>
            <dialog
                class="look-dialog"
                aria-label=${title || this.text("common.title")}
                @close=${this.dialogClosed}
                @pointerdown=${closeBeside}
                @click=${closeBeside}
            ></dialog>
            ${this.tipParts()}
        </ha-card>`;
  }
  /** The line's chart: the consumers' last 24 hours against the home's, without numbers. */
  miniChart(consumers, now) {
    const { sums, house, max } = this.chartData(consumers, now);
    const points = (values) => values.map((v3, i8) => `${(i8 / 23 * 100).toFixed(2)},${(30 - v3 / max * 28).toFixed(2)}`).join(" ");
    return b2`<div class="look-plot" style="height: ${LINE_CHART_PX.height}px">
            <svg
                viewBox="0 0 100 30"
                preserveAspectRatio="none"
                aria-hidden="true"
                @pointermove=${(event) => this.chartTip(event, now, sums, house, max, 28 / 30)}
                @pointerleave=${this.hideTip}
            >
                ${house ? w`<polyline class="home" points="0,30 ${points(house)} 100,30" />` : A}
                <polyline class="mine" points="0,30 ${points(sums)} 100,30" />
            </svg>
        </div>`;
  }
  stopFollowing() {
    window.removeEventListener("resize", this.place);
    window.removeEventListener("scroll", this.place, true);
  }
  /**
   * The popup over a chart of the last 24 hours: the hour nearest the pointer, what was drawn in it by `lines`, and a
   * line down the chart at that hour with a dot on each of its lines, at `dots` down from the top as a share of its
   * height. A line's hours are its points, a row of blocks' hours its cells. A mouse shows it as it moves, a touch pins
   * it until a touch elsewhere.
   */
  tip(event, lines, dots = () => [], cells = false) {
    const card = this.renderRoot.querySelector("ha-card");
    const tip = card?.querySelector(":scope > .look-tip");
    const marker = card?.querySelector(":scope > .marker");
    const chart = event.currentTarget;
    if (!card || !tip || !marker) return;
    if (event.pointerType === "touch") {
      if (event.type !== "pointerdown") return;
      this.pinned = chart;
    } else if (event.type === "pointerdown") {
      return;
    }
    const box = chart.getBoundingClientRect();
    const left = box.left + chart.clientLeft;
    const width = chart.clientWidth || box.width;
    const top = box.top + chart.clientTop;
    const height = chart.clientHeight || box.height;
    const at = (event.clientX - left) / width;
    const index = Math.min(23, Math.max(0, cells ? Math.floor(at * 24) : Math.round(at * 23)));
    const cardBox = card.getBoundingClientRect();
    const x2 = left - cardBox.left + (cells ? (index + 0.5) / 24 * width : index / 23 * width);
    marker.style.left = `${x2}px`;
    marker.style.top = `${top - cardBox.top}px`;
    marker.style.height = `${height}px`;
    marker.replaceChildren(
      document.createElement("span"),
      ...dots(index).map((y3, i8) => Object.assign(document.createElement("b"), { className: i8 ? "second" : "", style: `top: ${y3}` }))
    );
    marker.hidden = false;
    const { heading, rows } = lines(index);
    const element = (tag, className, text = "") => Object.assign(document.createElement(tag), { className, textContent: text });
    tip.replaceChildren(
      ...heading ? [element("div", "tip-heading", heading)] : [],
      ...rows.map(([name, value, swatch]) => {
        const line = element("div", "tip-line");
        if (swatch) line.append(Object.assign(element("i", "swatch"), { style: `background: ${swatch}` }));
        line.append(element("span", "tip-name", name), element("b", "", value));
        return line;
      })
    );
    tip.hidden = false;
    const half = tip.offsetWidth / 2;
    tip.style.left = `${Math.min(cardBox.width - half - 4, Math.max(half + 4, x2))}px`;
    tip.style.top = `${box.top - cardBox.top - 6}px`;
  }
  /** An hour of the last 24 by its place, the last being the hour under way. */
  hourLabel(now, index) {
    return formatHour(hourStart(now) - (23 - index) * HOUR_MS2, this.language(), this.timeZone());
  }
  /** The title, or none when it is set to spaces. Never set, it is the card's own. */
  titleText() {
    return (this.config?.title ?? this.text("common.title")).trim();
  }
  /**
   * The header: the icon and the title with the draw now at the right, and how many are in use under it. With neither a
   * title nor an icon the row stays for the draw now.
   */
  header(all, house) {
    const config = this.config;
    const total = totalPower(all);
    const active = all.filter((c5) => c5.power !== null && c5.power >= idleBelow(config)).length;
    const parts = active ? [this.format(this.text("common.active"), { count: active })] : [];
    if (house !== null && house > 0) {
      parts.push(this.format(this.text("common.home_share"), { home: this.power(house), share: Math.round(total / house * 100) }));
    }
    const status = parts.join(" \xB7 ");
    const title = this.titleText();
    return b2`<div class="look-header">
                ${this.disc(active > 0)}
                <span class="look-title" title=${title}>${title}</span>
                <span class="reading">${this.reading(all)}</span>
            </div>
            ${status ? b2`<div class="look-sub" title=${status}>${status}</div>` : A}`;
  }
  /** The consumers' draw now, or a dash when none of them has a reading. */
  reading(all) {
    return all.some((c5) => c5.power !== null) ? this.powerHtml(totalPower(all)) : "\u2013";
  }
  /** Whether a chart has anything to draw. Until the recorder has answered, it is taken to have. */
  charted(consumers, now) {
    const sensors = [...consumers.map((c5) => c5.entity), ...this.house ? [this.house] : []];
    return !this.fetched || sensors.some((entity) => hasDay(this.hours.get(entity), now));
  }
  /** The consumers' draw and the home's over the last 24 hours, and the top of a chart that holds both. */
  chartData(consumers, now) {
    const sums = Array.from({ length: 24 }, () => 0);
    for (const consumer of consumers) {
      lastDay(this.hours.get(consumer.entity) ?? /* @__PURE__ */ new Map(), now, consumer.power).forEach((value, i8) => sums[i8] += value);
    }
    const house = this.house ? lastDay(this.hours.get(this.house) ?? /* @__PURE__ */ new Map(), now, watts(this.hass.states[this.house])) : void 0;
    return { sums, house, max: Math.max(1, ...sums, ...house ?? []) };
  }
  /** The chart's popup, its dots where the lines are, which reach `height` of the plot at `top`. */
  chartTip(event, now, sums, house, top, height = 1) {
    this.tip(
      event,
      (i8) => ({
        heading: this.hourLabel(now, i8),
        rows: [
          [this.text("common.chart_consumers"), this.power(sums[i8]), "var(--pc-data)"],
          ...house ? [[this.text("common.chart_home"), this.power(house[i8]), "var(--pc-home)"]] : []
        ]
      }),
      (i8) => [sums[i8], ...house ? [house[i8]] : []].map((v3) => `${(1 - v3 / top * height) * 100}%`)
    );
  }
  /**
   * The consumers' draw hour by hour over the last 24 hours, against the home's total when there is one: the scale's
   * numbers on plates at its left, the legend at its top right while it fits, and the hours under it.
   */
  chart(consumers, now) {
    const config = this.config;
    const { sums, house, max } = this.chartData(consumers, now);
    const rows = config.chart_rows ?? 1;
    const plotPx = rows * ROW_STEP_PX - GAP_PX - AXIS_PX;
    if (!this.charted(consumers, now)) {
      return b2`<div class="chart">
                <div class="look-plot" style="height: calc(${plotPx + AXIS_PX}px + var(--pc-spare, 0px))">
                    ${nothingToShow("mdi:chart-line", this.text("common.no_data"), { middle: true, beside: rows === 1 })}
                </div>
            </div>`;
    }
    const step = niceStep(max);
    const top = Math.ceil(max * 1.2 / step) * step;
    const lines = Array.from({ length: Math.floor(top / step) - 1 }, (_2, i8) => (i8 + 1) * step);
    const every = Math.max(1, Math.ceil(SCALE_ROOM_PX / (plotPx * (step / top))));
    const numbered = lines.filter((value, i8) => (lines.length - 1 - i8) % every === 0 && (1 - value / top) * plotPx >= 8);
    const points = (values) => values.map((v3, i8) => `${(i8 / 23 * 100).toFixed(2)},${(100 - v3 / top * 100).toFixed(2)}`).join(" ");
    const label = (back) => String(hourOfDay(hourStart(now) - back * HOUR_MS2, this.timeZone())).padStart(2, "0");
    return b2`<div class="chart">
            <div class="look-plot" style="height: calc(${plotPx}px + var(--pc-spare, 0px))">
                <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    @pointermove=${(event) => this.chartTip(event, now, sums, house, top)}
                    @pointerdown=${(event) => this.chartTip(event, now, sums, house, top)}
                    @pointerleave=${this.hideTip}
                >
                    ${chartGrid(
      100,
      100,
      lines.map((value) => 1 - value / top)
    )}
                    ${house ? w`<polyline class="home" points="0,100 ${points(house)} 100,100" />` : A}
                    <polyline class="mine" points="0,100 ${points(sums)} 100,100" />
                </svg>
                ${numbered.map(
      (value, i8) => b2`<span
                            class="look-plate scale ${i8 === numbered.length - 1 ? "top" : ""}"
                            style="bottom: ${100 * value / top}%"
                            >${this.scaleValue(value)}</span
                        >`
    )}
                <span class="look-plate look-legend ${this.legendFits ? "" : "hidden"}">
                    <span class="key"><i class="swatch" style="background: var(--pc-data)"></i>${this.text("common.chart_consumers")}</span>
                    ${house ? b2`<span class="key"><i class="swatch" style="background: var(--pc-home)"></i>${this.text("common.chart_home")}</span>` : A}
                </span>
            </div>
            <div class="axis">
                <span>${label(23)}</span><span>${label(17)}</span><span>${label(11)}</span><span>${label(5)}</span><span>${label(0)}</span>
            </div>
        </div>`;
  }
  rooms(all) {
    const mode = this.config.rooms ?? "none";
    const groups = byArea(all).filter((g2) => g2.area);
    if (mode === "none" || groups.length < 2) return A;
    groups.sort((a3, b3) => totalPower(b3.consumers) - totalPower(a3.consumers));
    const pick = (area) => this.room = this.room === area ? void 0 : area;
    if (mode === "pills") {
      return b2`<div class="rooms look-pills look-side-scroll" role="group">
                <button class="look-pill ${this.room ? "" : "on"}" aria-pressed=${!this.room} @click=${() => this.room = void 0}>
                    ${this.text("common.all")}<span class="pill-value">${this.power(totalPower(all))}</span>
                </button>
                ${groups.map(
        (g2) => b2`<button
                            class="look-pill ${this.room === g2.area ? "on" : ""}"
                            aria-pressed=${this.room === g2.area}
                            @click=${() => pick(g2.area)}
                        >
                            ${g2.name}<span class="pill-value">${this.power(totalPower(g2.consumers))}</span>
                        </button>`
      )}
            </div>`;
    }
    return b2`<div class="rooms tiles">
            ${groups.map((g2) => {
      const drawing = [...g2.consumers].filter((c5) => (c5.power ?? 0) >= 1).sort((a3, b3) => (b3.power ?? 0) - (a3.power ?? 0));
      return b2`<button
                    class="tile ${this.room === g2.area ? "on" : ""}"
                    aria-pressed=${this.room === g2.area}
                    @click=${() => pick(g2.area)}
                >
                    <span class="tile-name"><span title=${g2.name ?? ""}>${g2.name}</span><span>${g2.consumers.length}</span></span>
                    <span class="tile-power">${this.powerHtml(totalPower(g2.consumers))}</span>
                    <span class="stack"
                        >${drawing.map((c5, i8) => b2`<i style="flex: ${c5.power}; background: var(--pc-color-${i8 % 4})"></i>`)}</span
                    >
                </button>`;
    })}
        </div>`;
  }
  /** The rows: those shown, and the rest in a panel under them that folds open. */
  list(consumers, now) {
    const config = this.config;
    const ordered = sorted(consumers, config);
    const { shown, rest: rest2 } = split(ordered, config);
    const scale = Math.max(100, ...everyone(ordered).map((c5) => c5.power ?? 0));
    const rowsOf2 = (list, areas = this.showAreas) => c4(
      list,
      (c5) => c5.entity,
      (c5) => b2`${this.row(c5, scale, now, areas)}${c5.children?.length ? this.nested(c5, scale, now, areas) : A}`
    );
    const groups = this.room ? [] : groupsOf(config, this.consumers);
    const parts = (list) => grouped(list, groups, config.sort === "fixed");
    const totals = new Map(
      parts(ordered).map((g2) => [g2.group, g2.consumers.length === ordered.length ? void 0 : totalPower(g2.consumers)])
    );
    const rows = (list, inFold = false) => groups.length ? (
      // By key, as a group that changes places must take its own switch along, focus and all.
      c4(
        parts(list),
        ({ group }) => group ? groups.indexOf(group) : -1,
        ({ group, consumers: consumers2 }) => {
          const turns = !inFold && group?.switch && this.hass.states[group.switch] ? group.switch : void 0;
          if (!consumers2.length && !turns) return A;
          const name = group ? groupName(this.hass, group) : this.text("extras.others");
          if (!name) return b2`<div class="loose">${rowsOf2(consumers2)}</div>`;
          const total = inFold ? void 0 : totals.get(group);
          const ownArea = group?.areas?.length === 1 && !group.entities?.length && !group.name;
          return b2`<div class="panel ${inFold ? "plain" : ""}">
                              <div class="panel-name">
                                  <span class="panel-title" title=${name}>${name}</span>
                                  ${total === void 0 ? A : b2`<span class="panel-value">${this.power(total)}</span>`}
                                  ${turns ? this.groupSwitch(turns, name) : A}
                              </div>
                              ${rowsOf2(consumers2, this.showAreas && !ownArea)}
                          </div>`;
        }
      )
    ) : rowsOf2(list);
    if (!rest2.length) return b2`<div class="rows">${rows(shown)}</div>`;
    const fold = config.show === "fold";
    const label = fold ? this.format(this.text("common.idle_count"), { count: rest2.length }) : this.text(this.open ? "common.show_less" : "common.show_all").replace("{count}", String(ordered.length));
    return b2`<div class="rows">${rows(shown)}</div>
            <div class="panel fold ${this.open ? "open" : ""}">
                <div class="fold-head">
                    <button class="cover" aria-expanded=${this.open} aria-label=${label} @click=${this.toggleRest}></button>
                    <span class="fold-label">${label}</span>
                    ${fold ? b2`<span class="fold-total">${this.format(this.text("common.idle_total"), { power: this.power(totalPower(rest2)) })}</span>` : A}
                    <span class="chev-end"><ha-icon icon="mdi:chevron-right"></ha-icon></span>
                </div>
                <div class="fold-body ${this.open ? "open" : ""}" ?inert=${!this.open}>
                    <div class="fold-in">${rows(rest2, true)}</div>
                </div>
            </div>`;
  }
  /** The switch beside a group's title. */
  groupSwitch(entity, name) {
    const state = this.hass.states[entity]?.state;
    const on = state === void 0 || state === "unavailable" || state === "unknown" ? void 0 : state === "on";
    return slideSwitch(on, this.format(this.text("common.toggle"), { name }), () => this.toggle(entity));
  }
  /** The consumers measured inside another, under it one row each, and a row for what it draws besides them. */
  nested(outer, scale, now, areas) {
    const inner = sorted(outer.children, this.config);
    const dayOf = (c5) => lastDay(this.hours.get(c5.entity) ?? /* @__PURE__ */ new Map(), now, c5.power);
    const others = {
      entity: outer.entity,
      name: this.text("extras.others"),
      icon: "mdi:dots-horizontal",
      power: outer.power === null ? null : Math.max(0, outer.power - inner.reduce((sum, c5) => sum + (c5.power ?? 0), 0)),
      alwaysOn: false,
      alerts: false,
      toggle: false,
      chartMax: outer.chartMax,
      order: 0
    };
    return b2`<div class="nested">
            ${c4(
      inner,
      (c5) => c5.entity,
      (c5) => this.row(c5, scale, now, areas)
    )}
            ${this.row(others, scale, now, areas, rest(dayOf(outer), inner.map(dayOf)))}
        </div>`;
  }
  row(consumer, scale, now, areas, ownDay) {
    const config = this.config;
    const power = consumer.power;
    const kind = power === null ? "na" : power >= HOT_W ? "hot" : power >= idleBelow(config) ? "active" : "idle";
    const day = ownDay ?? lastDay(this.hours.get(consumer.entity) ?? /* @__PURE__ */ new Map(), now, power);
    const energy = lastDayEnergy(day, now);
    const width = power && power > 0 ? Math.min(100, Math.max(2, Math.log10(1 + power) / Math.log10(1 + scale) * 100)) : 0;
    const switchState = consumer.switch ? this.hass.states[consumer.switch] : void 0;
    const switchKnown = Boolean(switchState && switchState.state !== "unavailable");
    const toggleable = consumer.toggle && switchKnown;
    const on = switchKnown ? switchState.state === "on" : power !== null && power >= idleBelow(config);
    const off = switchKnown ? switchState.state === "off" : power !== null && !on;
    const iconState = switchState ?? this.hass.states[consumer.entity];
    const graphTip = (cells, max) => (event) => {
      if (event.pointerType === "touch" && event.type === "pointerdown") this.graphTouched = true;
      this.dayTip(event, day, now, max, cells);
    };
    const softMax = Math.max(1, consumer.chartMax ?? config.chart_max ?? 0, ...day);
    const graph = config.row_style === "blocks" ? b2`<span
                      class="blocks"
                      @pointermove=${graphTip(true, 0)}
                      @pointerdown=${graphTip(true, 0)}
                      @pointerleave=${this.hideTip}
                      >${day.map((v3) => b2`<i style="background: ${this.heat(v3)}"></i>`)}</span
                  >` : b2`${this.spark(day, softMax, graphTip(false, softMax))}<span class="bar"><i style="width: ${width}%"></i></span>`;
    const icon = b2`<ha-state-icon
            .hass=${this.hass}
            .stateObj=${iconState}
            .icon=${off && consumer.iconOff || consumer.icon}
        ></ha-state-icon>`;
    const button = config.toggles ? b2`<button
                  class="icon power-button ${on ? "on" : "off"} ${toggleable ? "" : "fixed"}"
                  ?disabled=${!toggleable}
                  aria-pressed=${toggleable ? String(on) : A}
                  aria-label=${this.format(this.text("common.toggle"), { name: consumer.name })}
                  title=${toggleable ? this.format(this.text("common.toggle"), { name: consumer.name }) : A}
                  @click=${() => this.toggle(consumer.switch)}
              >
                  ${icon}
              </button>` : b2`<span class="icon">${icon}</span>`;
    const main = b2`<span class="name" title=${consumer.name}>
                <span class="name-text">${consumer.name}</span>${consumer.areaName && areas ? b2`<small>${consumer.areaName}</small>` : A}${power === null ? b2`<span class="badge err">${this.text("common.unavailable")}</span>` : A}
            </span>
            <span class="power">${power === null ? "\u2013" : this.powerHtml(power)}</span>
            <span class="graph ${config.row_style === "blocks" ? "" : "stacked"}">${graph}</span>
            <span class="energy">${this.energy(energy)}</span>`;
    return b2`<div class="row ${kind}">${button}${this.tappable(consumer.entity, main)}</div>
            ${this.cycle(consumer)}`;
  }
  /** A row's texts and graph, which open the details of its consumer's power sensor. */
  tappable(entity, content) {
    return b2`<div
            class="main tap"
            role="button"
            tabindex="0"
            @pointercancel=${() => {
      this.graphTouched = false;
    }}
            @click=${() => {
      if (this.graphTouched) this.graphTouched = false;
      else this.moreInfo(entity);
    }}
            @keydown=${(event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      this.moreInfo(entity);
    }}
        >
            ${content}
        </div>`;
  }
  /** An appliance's cycle while it runs, when Run Cycle Planner or WashData follows it. */
  cycle(consumer) {
    const cycle = this.plannerCycle(consumer.running) ?? this.washdataCycle(consumer.washdata);
    if (!cycle) return A;
    const { entity, title, left, progress = NaN, elapsed = NaN, phase } = cycle;
    const side = left !== void 0 ? this.format(this.text("common.minutes_left"), { minutes: Math.round(left) }) : Number.isFinite(elapsed) ? this.format(this.text("common.minutes_running"), { minutes: Math.round(elapsed) }) : void 0;
    return b2`<button class="cycle" @click=${() => this.moreInfo(entity)}>
            <span class="cycle-top">
                <span>${title ?? this.text("common.running")}</span>
                ${side ? b2`<span class="cycle-left">${side}</span>` : A}
            </span>
            ${phase || Number.isFinite(progress) ? b2`<span class="cycle-sub">
                          <span>${phase ?? ""}</span>${Number.isFinite(progress) ? b2`<span>${Math.round(progress)} %</span>` : A}
                      </span>` : A}
            ${Number.isFinite(progress) ? b2`<span class="cycle-bar"><i style="width: ${Math.min(100, Math.max(0, progress))}%"></i></span>` : A}
        </button>`;
  }
  /** The run under way of a Run Cycle Planner device, from its running sensor's attributes. */
  plannerCycle(entity) {
    const state = entity ? this.hass.states[entity] : void 0;
    if (state?.state !== "on" || this.hass.entities?.[entity]?.platform !== "run_cycle_planner") return void 0;
    const { program, start, end } = state.attributes;
    const now = Date.now();
    const from = Date.parse(start ?? "");
    const to = Date.parse(end ?? "");
    const cycle = { entity, title: program ?? void 0, elapsed: (now - from) / 6e4 };
    return to > now ? { ...cycle, left: Math.ceil((to - now) / 6e4), progress: (now - from) / (to - from) * 100 } : cycle;
  }
  /** A WashData appliance's cycle: its program, or its state without one, the time left, the phase and the progress. */
  washdataCycle(wd) {
    const states = this.hass.states;
    if (!wd?.running || states[wd.running]?.state !== "on") return void 0;
    const shown = (entity) => {
      const state = entity ? states[entity] : void 0;
      if (!state || ["unknown", "unavailable", ""].includes(state.state)) return void 0;
      return this.hass.formatEntityState?.(state) ?? state.state;
    };
    const program = wd.program ? states[wd.program]?.state : void 0;
    const number = (entity) => entity ? parseFloat(states[entity]?.state ?? "") : NaN;
    const minutes = number(wd.remaining);
    const known = Number.isFinite(minutes);
    return {
      entity: wd.state ?? wd.running,
      title: (program && !NO_PROGRAM.includes(program) ? shown(wd.program) : void 0) ?? shown(wd.state),
      left: known ? minutes : void 0,
      progress: known ? number(wd.progress) : void 0,
      elapsed: number(wd.elapsed),
      phase: shown(wd.phase)
    };
  }
  extra(extra, all, now, house) {
    if (extra === "devices") return this.devices(all);
    if (extra === "baseline") return this.baselineExtra(all, now);
    if (extra === "share") return this.shareExtra(all, now, house);
    return this.alerts(all, now);
  }
  /** What an extra says with nothing to list, once the recorder has answered, its icon green when that is good news. */
  note(icon, key, good = false) {
    if (!this.fetched) return A;
    const line = nothingToShow(icon, this.text(`extras.${key}`));
    return good ? b2`<div class="good">${line}</div>` : line;
  }
  /** The consumers given a running sensor, running first, each with how long it has run or stood. */
  devices(all) {
    const items = everyone(all).filter((c5) => c5.running && this.hass.states[c5.running]).map((c5) => ({ consumer: c5, state: this.hass.states[c5.running] })).sort((a3, b3) => Number(b3.state.state === "on") - Number(a3.state.state === "on"));
    if (!items.length) return this.note(SETUP_ICON, "devices_none");
    return b2`${items.map(({ consumer, state }) => {
      const running = state.state === "on";
      return b2`<button class="kv device ${running ? "running" : ""}" @click=${() => this.moreInfo(consumer.running)}>
                <span class="kv-name">
                    <span class="icon small"><ha-icon icon=${running ? "mdi:play-circle" : "mdi:stop-circle-outline"}></ha-icon></span>
                    <span class="device-text">
                        <b>${consumer.name}</b>
                        <span
                            >${this.format(this.text(running ? "extras.running_since" : "extras.idle_since"), { time: formatSince(state.last_changed, this.language()) })}</span
                        >
                    </span>
                </span>
                ${consumer.power !== null ? b2`<span class="value">${this.powerHtml(consumer.power)}</span>` : A}
            </button>`;
    })}`;
  }
  /** What the consumers draw at night, those always on only when asked, and what that adds up to in a year. */
  baselineExtra(all, now) {
    const nights = all.map((c5) => ({ consumer: c5, watts: baseline(this.hours.get(c5.entity) ?? /* @__PURE__ */ new Map(), now, this.timeZone()) }));
    if (nights.every((item) => item.watts === void 0)) return this.note("mdi:history", "no_history");
    const items = nights.filter((item) => this.config.baseline_always_on || !item.consumer.alwaysOn).filter((item) => item.watts !== void 0 && item.watts >= 0.5).sort((a3, b3) => b3.watts - a3.watts);
    if (!items.length) return this.note("mdi:weather-night", "baseline_none");
    const total = items.reduce((sum, item) => sum + item.watts, 0);
    return b2`<div class="figure">
                <b>${this.powerHtml(total)}</b>
                <span>${this.format(this.text("extras.baseline_year"), { energy: this.energy(total * 8760 / 1e3) })}</span>
            </div>
            ${items.slice(0, 5).map(
      (item) => b2`<div class="kv">
                            <span class="kv-name">${item.consumer.name}</span><span class="value">${this.power(item.watts)}</span>
                        </div>`
    )}`;
  }
  /** The consumers' energy over the last 24 hours as a share of the home's, the largest by name. */
  shareExtra(all, now, house) {
    if (!this.house) return this.note(SETUP_ICON, "share_needs_total");
    const home = lastDayEnergy(lastDay(this.hours.get(this.house) ?? /* @__PURE__ */ new Map(), now, house), now);
    if (home <= 0) return this.note("mdi:history", "no_history");
    const items = all.map((c5) => ({ consumer: c5, energy: lastDayEnergy(lastDay(this.hours.get(c5.entity) ?? /* @__PURE__ */ new Map(), now, c5.power), now) })).sort((a3, b3) => b3.energy - a3.energy);
    const mine = items.reduce((sum, item) => sum + item.energy, 0);
    const top = items.slice(0, 4);
    const others = mine - top.reduce((sum, item) => sum + item.energy, 0);
    return b2`<div class="figure">
                <b>${Math.round(mine / home * 100)} %</b>
                <span>${this.format(this.text("extras.share_of"), { mine: this.energy(mine), home: this.energy(home) })}</span>
            </div>
            <div class="share">
                ${top.map((item, i8) => b2`<i style="width: ${item.energy / home * 100}%; background: var(--pc-color-${i8})"></i>`)}
                <i style="width: ${others / home * 100}%; background: var(--pc-color-rest)"></i>
            </div>
            <div class="share-legend">
                ${top.map((item, i8) => b2`<span><i style="background: var(--pc-color-${i8})"></i>${item.consumer.name}</span>`)}
                <span><i style="background: var(--pc-color-rest)"></i>${this.text("extras.others")}</span>
            </div>`;
  }
  /**
   * What needs a look, of the kinds configured: consumers without a reading, and those whose last 24 hours used more or
   * less than the days before. A consumer whose alerts are turned off is left out.
   */
  alerts(all, now) {
    const types = this.config.alert_types ?? ["unavailable", "more", "less"];
    const items = [];
    const watched = everyone(all).filter((c5) => c5.alerts);
    for (const consumer of watched) {
      if (consumer.power === null) {
        if (types.includes("unavailable")) {
          items.push(
            b2`<button class="kv" @click=${() => this.moreInfo(consumer.entity)}>
                            <span class="kv-name"><ha-icon class="err" icon="mdi:alert-circle"></ha-icon>${consumer.name}</span
                            ><span class="value err">${this.text("common.unavailable")}</span>
                        </button>`
          );
        }
        continue;
      }
      const hours = this.hours.get(consumer.entity) ?? /* @__PURE__ */ new Map();
      const energy = lastDayEnergy(lastDay(hours, now, consumer.power), now);
      const ratio = unusual(hours, now, energy);
      if (ratio === void 0 || !types.includes(ratio > 1 ? "more" : "less")) continue;
      const up = ratio > 1;
      items.push(
        b2`<button class="kv" @click=${() => this.moreInfo(consumer.entity)}>
                    <span class="kv-name"
                        ><ha-icon class="warn" icon=${up ? "mdi:trending-up" : "mdi:trending-down"}></ha-icon>${consumer.name}</span
                    >
                    <span class="value"
                        >${this.format(this.text(up ? "extras.more_than_usual" : "extras.less_than_usual"), { percent: Math.round(Math.abs(ratio - 1) * 100) })}</span
                    >
                </button>`
      );
    }
    if (items.length) return b2`${items}`;
    const compares = types.includes("more") || types.includes("less");
    if (compares && watched.length && watched.every((c5) => !this.hours.get(c5.entity)?.size)) {
      return this.note("mdi:history", "no_history");
    }
    return this.note("mdi:check-circle-outline", "nothing_stands_out", true);
  }
  /** The line of the last 24 hours, its top at `max`: the most drawn or the consumer's soft maximum, whichever is higher. */
  spark(values, max, tip) {
    const points = values.map((v3, i8) => `${(i8 / 23 * 60).toFixed(1)},${(17 - v3 / max * 15).toFixed(1)}`).join(" ");
    return b2`<svg
            class="spark"
            viewBox="0 0 60 18"
            preserveAspectRatio="none"
            aria-hidden="true"
            @pointermove=${tip}
            @pointerdown=${tip}
            @pointerleave=${this.hideTip}
        >
            ${chartGrid(60, 18, [0.5])}
            ${w`<polyline class="fill" points="0,18 ${points} 60,18" /><polyline class="line" points=${points} />`}
        </svg>`;
  }
  /** An hour's colour in the blocks: none for nothing drawn, then the data's colour, and warm from about 60 W up. */
  heat(value) {
    if (value < 1) return "var(--pc-block-empty)";
    const t6 = Math.min(1, Math.log10(value) / Math.log10(1500));
    return t6 < 0.55 ? `color-mix(in srgb, var(--pc-data) ${Math.round((0.2 + t6 * 1.2) * 100)}%, transparent)` : `color-mix(in srgb, var(--pc-warm) ${Math.round(Math.min(1, 0.4 + (t6 - 0.55) * 1.4) * 100)}%, transparent)`;
  }
  /** A row's popup, with a dot on its line scaled to `max`, or with none on its blocks. */
  dayTip(event, day, now, max, cells = false) {
    this.tip(
      event,
      (i8) => ({ rows: [[this.hourLabel(now, i8), this.power(day[i8])]] }),
      (i8) => cells ? [] : [`${(17 - day[i8] / max * 15) / 18 * 100}%`],
      cells
    );
  }
  toggle(entity) {
    void this.hass.callService(entity.split(".")[0], "toggle", {}, { entity_id: entity });
  }
  moreInfo(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }
  /** The zone the user's profile tells the times in: the browser's, or the server's. */
  timeZone() {
    return this.hass?.locale?.time_zone === "server" ? this.hass.config?.time_zone : void 0;
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  text(key) {
    return translate(this.language(), key);
  }
  format(text, values) {
    return text.replace(/\{(\w+)\}/g, (match, key) => key in values ? String(values[key]) : match);
  }
  scaleValue(value) {
    return formatScale(value, this.language());
  }
  power(value) {
    return formatPower(value, this.language());
  }
  powerHtml(value) {
    const [number, unit] = powerParts(value, this.language());
    return b2`${number}<small class="unit">${unit}</small>`;
  }
  energy(kwh) {
    return formatEnergy(kwh, this.language());
  }
  static get styles() {
    return [
      lookHeader,
      lookScroll,
      lookPills,
      lookPlot,
      lookTip,
      lookLine,
      lookSwitch,
      lookDialog,
      lookMessage,
      fadeStyles,
      sideScrollStyles,
      i`
                :host {
                    /* What is drawn, and what is busy, is in the info colour. The primary colour is for what is chosen. */
                    --pc-data: var(--info-color, #039be5);
                    --pc-warm: var(--warning-color, #ffa600);
                    --pc-home: color-mix(in srgb, var(--secondary-text-color) 60%, transparent);
                    --pc-tint: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                    --pc-track: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    --pc-block-empty: color-mix(in srgb, var(--secondary-text-color) 10%, transparent);
                    --pc-color-0: var(--pc-data);
                    --pc-color-1: var(--success-color, #43a047);
                    --pc-color-2: var(--warning-color, #ffa600);
                    --pc-color-3: var(--error-color, #db4437);
                    --pc-color-rest: color-mix(in srgb, var(--secondary-text-color) 55%, transparent);
                }
                ha-card {
                    position: relative;
                    display: flex;
                    flex-direction: column;
                    gap: ${GAP_PX}px;
                    padding: 16px;
                    box-sizing: border-box;
                    /* Its own transition: all would animate every change in the card's size. */
                    transition: none;
                    container-type: inline-size;
                }
                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                }
                /* The scrollbar is 1 px out of the padding's middle, so it stays off a row's lit area. */
                .narrow .list {
                    --look-before-bar: 5px;
                }
                ha-card.line {
                    padding: 0;
                    overflow: visible;
                }
                ha-card.held .list {
                    flex: 1 1 0;
                    min-height: 0;
                }
                .list::-webkit-scrollbar-track {
                    margin-block: var(--pc-track-start, 0px) var(--pc-track-end, 0px);
                }
                /* A line's lit area and its focus ring reach 6 px past its text, so the list reaches as far into the card's
                   padding, its content where it was. */
                .list {
                    min-height: 0;
                    margin-top: var(--pc-lead, 0px);
                    margin-inline-start: -6px;
                    padding-inline-start: 6px;
                }
                .list-body {
                    display: flex;
                    flex-direction: column;
                    gap: calc(${GAP_PX}px + var(--pc-loose, 0px));
                }
                button {
                    font: inherit;
                    color: inherit;
                    background: none;
                    border: 0;
                    padding: 0;
                    cursor: pointer;
                    text-align: inherit;
                }
                small {
                    color: var(--secondary-text-color);
                    font-weight: 400;
                }
                small.unit {
                    margin-inline-start: 2px;
                }

                /* The header's reading: the draw now. */
                .reading {
                    flex: none;
                    font-size: 24px;
                    line-height: 30px;
                    font-weight: 500;
                    white-space: nowrap;
                }
                .reading small {
                    font-size: 13px;
                }
                .look-sub {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                /* The popup and the hovered hour's line down the chart, with a dot on each of the chart's lines. */
                .look-tip {
                    transform: translate(-50%, -100%);
                }
                .tip-heading {
                    font-weight: 600;
                }
                .tip-line {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }
                .tip-name {
                    flex: 1;
                    margin-inline-end: 10px;
                }
                .swatch {
                    display: inline-block;
                    flex: none;
                    width: 8px;
                    height: 8px;
                    border-radius: 2px;
                }
                .marker[hidden] {
                    display: none;
                }
                .marker {
                    position: absolute;
                    z-index: 1;
                    width: 0;
                    pointer-events: none;
                }
                .marker span {
                    position: absolute;
                    inset: 0 auto 0 -0.5px;
                    width: 1px;
                    background: color-mix(in srgb, var(--primary-text-color) 45%, transparent);
                }
                .marker b {
                    position: absolute;
                    left: -3.5px;
                    width: 7px;
                    height: 7px;
                    margin-top: -3.5px;
                    border-radius: 50%;
                    background: var(--pc-data);
                    box-shadow: 0 0 0 2px var(--card-background-color, #fff);
                }
                .marker b.second {
                    background: var(--secondary-text-color);
                }

                /* The chart. */
                .chart .look-plot svg {
                    position: absolute;
                    inset: 0;
                    width: 100%;
                    height: 100%;
                }
                svg .grid {
                    stroke: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    stroke-width: 1;
                    vector-effect: non-scaling-stroke;
                }
                polyline.mine {
                    fill: color-mix(in srgb, var(--pc-data) 25%, transparent);
                    stroke: var(--pc-data);
                    stroke-width: 1.5;
                    vector-effect: non-scaling-stroke;
                }
                polyline.home {
                    fill: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    stroke: var(--pc-home);
                    stroke-width: 1;
                    vector-effect: non-scaling-stroke;
                }
                .scale {
                    left: ${PLATE_GAP_PX}px;
                    transform: translateY(50%);
                    font-variant-numeric: tabular-nums;
                }
                .look-legend {
                    top: ${PLATE_GAP_PX}px;
                    right: ${PLATE_GAP_PX}px;
                }
                /* Measured while hidden, so it comes back once it fits. */
                .look-legend.hidden {
                    visibility: hidden;
                }
                .key {
                    display: inline-flex;
                    align-items: center;
                    gap: 5px;
                }
                .axis {
                    display: flex;
                    justify-content: space-between;
                    height: ${AXIS_PX}px;
                    font-size: 10.5px;
                    line-height: ${AXIS_PX}px;
                    color: var(--secondary-text-color);
                }

                /* The rooms. A pill carries its room's draw after its name. */
                .pill-value {
                    margin-inline-start: 5px;
                    color: var(--secondary-text-color);
                }
                .look-pill.on .pill-value {
                    color: inherit;
                }
                .tiles {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
                    gap: 8px;
                }
                .tile {
                    display: flex;
                    flex-direction: column;
                    padding: 8px 10px;
                    border-radius: 12px;
                    background: var(--pc-tint);
                    border: 1px solid transparent;
                }
                .tile.on {
                    border-color: var(--primary-color);
                }
                .tile-name {
                    display: flex;
                    justify-content: space-between;
                    gap: 6px;
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }
                .tile-name span:first-child {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .tile-power {
                    font-size: 24px;
                    line-height: 30px;
                }
                .tile-power small {
                    font-size: 13px;
                }
                .stack,
                .share {
                    display: flex;
                    height: 4px;
                    gap: 1px;
                    margin-top: 4px;
                    border-radius: 2px;
                    overflow: hidden;
                    background: var(--pc-track);
                }
                .stack i,
                .share i {
                    display: block;
                    height: 100%;
                    transition:
                        flex-grow 0.6s ease-out,
                        width 0.6s ease-out,
                        background-color 0.6s ease-out;
                }
                .share {
                    height: 10px;
                    margin: 6px 0 4px;
                    border-radius: 3px;
                }

                /* The tabs. The divider is drawn inside the row, as a row that scrolls sideways clips what hangs below it. */
                .tabs {
                    gap: 4px;
                    box-shadow: inset 0 -1px var(--divider-color);
                }
                /* The tabs share the width when they fit, and keep to their text and scroll when they don't. */
                .tabs.look-side-scroll > button {
                    flex: 1 0 auto;
                }
                .tabs button {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: ${TAB_ICON_GAP_PX}px;
                    font-size: 13px;
                    line-height: 20px;
                    padding: 6px ${TAB_PAD_PX / 2}px;
                    color: var(--secondary-text-color);
                    border-bottom: 2px solid transparent;
                }
                .tabs ha-icon {
                    --mdc-icon-size: ${TAB_ICON_PX}px;
                    display: flex;
                    flex: none;
                }
                /* Hidden, the name keeps its width to be measured by. The button's label names the tab. */
                .tabs.show-icons .tab-name {
                    position: absolute;
                    visibility: hidden;
                    pointer-events: none;
                }
                .tabs.show-icons button {
                    position: relative;
                }
                .tabs button.on {
                    color: var(--primary-color);
                    border-color: var(--primary-color);
                    font-weight: 500;
                }

                /* A named group is a panel, its rows under its name with a rule between them. */
                .panel {
                    border-radius: 10px;
                    background: var(--pc-tint);
                    padding: 8px 8px 2px;
                }
                .panel + .panel {
                    margin-top: 10px;
                }
                .panel.plain {
                    background: none;
                    padding: 0;
                }
                .panel-name {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding-bottom: 6px;
                    font-size: 14px;
                    line-height: 20px;
                    font-weight: 600;
                }
                .panel-title {
                    flex: 1;
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                /* The consumers of a group with nothing to be named by, which has no panel. */
                .loose:not(:first-child),
                .loose + .panel {
                    margin-top: 10px;
                }
                .panel-value {
                    font-weight: 400;
                    font-size: 13px;
                    color: var(--secondary-text-color);
                }
                .panel .row + .row,
                .panel .kv + .kv,
                .panel .nested + .row {
                    box-shadow: inset 0 1px var(--divider-color);
                }
                .extras {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }

                /* The rest in a panel that folds open under the rows, behind a head as wide as it. */
                .fold {
                    padding: 0 8px;
                }
                .fold-head {
                    position: relative;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 8px 0;
                    font-size: 13px;
                    line-height: 20px;
                    color: var(--secondary-text-color);
                }
                .fold-head > :not(.cover) {
                    pointer-events: none;
                }
                .cover {
                    position: absolute;
                    inset: 0 -8px;
                    border-radius: 10px;
                }
                .fold-label {
                    flex: 1;
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                /* The arrow is narrower than its icon, so it stands in a box that clips: shut it ends 2 px short of the row's end. */
                .chev-end {
                    flex: none;
                    width: 15px;
                    display: flex;
                    justify-content: flex-end;
                    overflow: hidden;
                    --mdc-icon-size: 20px;
                }
                .chev-end ha-icon {
                    display: flex;
                    transition: transform var(--ha-animation-duration-normal, 250ms) ease;
                }
                .fold.open .chev-end ha-icon {
                    transform: rotate(90deg);
                }
                .fold-body {
                    display: grid;
                    grid-template-rows: 0fr;
                    min-width: 0;
                    transition: grid-template-rows var(--ha-animation-duration-normal, 250ms) ease;
                }
                .fold-body.open {
                    grid-template-rows: 1fr;
                }
                /* Clipped for the slide, it reaches as far as its rows' lit areas and focus rings, its rows where they were. */
                .fold-in {
                    min-height: 0;
                    overflow: hidden;
                    margin-inline: -6px;
                    padding-inline: 6px;
                }
                .fold-body.open .fold-in {
                    padding-bottom: 2px;
                }
                /* The rows the card fills change along with a slide, not on ha-card's own timing. */
                ha-card.look-sliding,
                .look-sliding :is(.main, .kv, .list-body, .list) {
                    transition:
                        min-height var(--ha-animation-duration-normal, 250ms) ease,
                        padding var(--ha-animation-duration-normal, 250ms) ease,
                        gap var(--ha-animation-duration-normal, 250ms) ease,
                        margin-top var(--ha-animation-duration-normal, 250ms) ease;
                }

                /* The consumers measured inside another, set in under it. */
                .nested {
                    margin-inline-start: 16px;
                    padding-inline-start: 15px;
                    border-inline-start: 1px solid var(--divider-color);
                }
                .row {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                /* A row's texts and graph, which take the tap, lit inside 2 px of the row and 4 px past its texts. The focus
                   ring is inside the lit area. */
                .main {
                    position: relative;
                    flex: 1;
                    min-width: 0;
                    display: grid;
                    grid-template-columns: minmax(0, 1fr) auto;
                    grid-template-areas: "name power" "graph energy";
                    gap: 2px 10px;
                    align-items: center;
                    padding: calc(5px + var(--pc-stretch, 0px)) 0;
                }
                .main::after {
                    content: "";
                    position: absolute;
                    inset: 2px -4px;
                    border-radius: 8px;
                    pointer-events: none;
                }
                .main.tap {
                    cursor: pointer;
                }
                .icon {
                    flex: none;
                    box-sizing: border-box;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    color: var(--state-icon-color);
                    --mdc-icon-size: 18px;
                    /* The icon's own line box, deep in its shadow root, would set it a pixel low in the circle. */
                    line-height: 0;
                }
                .icon.small {
                    width: 28px;
                    height: 28px;
                    --mdc-icon-size: 16px;
                }
                .row.active .icon {
                    background: color-mix(in srgb, var(--pc-data) 16%, transparent);
                    color: var(--pc-data);
                }
                .row.hot .icon {
                    background: color-mix(in srgb, var(--pc-warm) 16%, transparent);
                    color: var(--pc-warm);
                }
                .row.na .icon {
                    background: color-mix(in srgb, var(--error-color, #db4437) 15%, transparent);
                    color: var(--error-color, #db4437);
                }
                /* The icon as the power button: green while the switch is on, plain where it can't be turned. */
                .row .power-button.on {
                    background: color-mix(in srgb, var(--success-color, #43a047) 16%, transparent);
                    color: var(--success-color, #43a047);
                }
                .row .power-button.fixed {
                    cursor: default;
                }
                /* The area and a badge go under the name when they don't fit beside it, so the name breaks only between words. */
                .name {
                    grid-area: name;
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    column-gap: 6px;
                    min-width: 0;
                    font-size: 14px;
                    line-height: 20px;
                    font-weight: 500;
                }
                .name-text {
                    min-width: 0;
                    overflow-wrap: anywhere;
                }
                /* Held to a height, the card keeps its texts to one line, so its height depends on its width alone. */
                ha-card.held .name {
                    flex-wrap: nowrap;
                }
                ha-card.held .name-text {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .name small {
                    flex: none;
                    font-size: 12px;
                }
                .badge {
                    flex: none;
                    font-size: 12px;
                    line-height: 18px;
                    font-weight: 400;
                    padding: 0 8px;
                    border-radius: 999px;
                }
                .badge.err {
                    color: var(--error-color, #db4437);
                    background: color-mix(in srgb, var(--error-color, #db4437) 15%, transparent);
                }
                .power {
                    grid-area: power;
                    justify-self: end;
                    font-size: 14px;
                    line-height: 20px;
                    font-weight: 600;
                    white-space: nowrap;
                }
                .power small {
                    font-size: 12px;
                }
                .graph {
                    grid-area: graph;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                }
                .energy {
                    grid-area: energy;
                    justify-self: end;
                    /* As wide as the widest usual figure, so every row's bar and line end at the same place. */
                    min-width: 4.6em;
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                    text-align: end;
                    white-space: nowrap;
                }
                /* The draw now, a progress line of 4 px under the 24 hours' line rather than a meter, as it is second to it. */
                .bar {
                    flex: 1;
                    height: 4px;
                    border-radius: 2px;
                    background: var(--pc-track);
                    overflow: hidden;
                }
                .bar i {
                    display: block;
                    height: 100%;
                    border-radius: 2px;
                    background: var(--pc-data);
                    transition:
                        width 0.6s ease-out,
                        background-color 0.6s ease-out;
                }
                .row.hot .bar i {
                    background: var(--pc-warm);
                }
                .graph.stacked {
                    flex-direction: column;
                    align-items: stretch;
                    gap: 3px;
                }
                .graph.stacked .bar {
                    flex: none;
                }
                .spark {
                    display: block;
                    box-sizing: border-box;
                    width: 100%;
                    height: 18px;
                    background: var(--pc-tint);
                    border: 1px solid color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
                    border-radius: 4px;
                }
                .spark .fill {
                    fill: color-mix(in srgb, var(--pc-data) 14%, transparent);
                }
                .spark .line {
                    fill: none;
                    stroke: var(--pc-data);
                    stroke-width: 1.4;
                    vector-effect: non-scaling-stroke;
                }
                .blocks {
                    flex: 1;
                    display: grid;
                    grid-template-columns: repeat(24, 1fr);
                    gap: 1px;
                    height: 12px;
                }
                .blocks i {
                    border-radius: 2px;
                    transition: background-color 0.6s ease-out;
                }

                /* A WashData appliance's cycle, under the row's texts, past its icon, ending where the bar and the line do. Its
                   width is set, as a button is otherwise only as wide as its texts. */
                .cycle {
                    --pc-cycle-end: calc(4.6 * 12px + 10px);
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                    width: calc(100% - 42px - var(--pc-cycle-end));
                    margin: 0 var(--pc-cycle-end) 6px 42px;
                    padding: 6px 8px;
                    border-radius: 8px;
                    background: color-mix(in srgb, var(--pc-data) 10%, transparent);
                    font-size: 12px;
                    line-height: 16px;
                }
                .cycle-top,
                .cycle-sub {
                    display: flex;
                    flex-wrap: wrap;
                    justify-content: space-between;
                    column-gap: 8px;
                }
                .cycle-top {
                    font-weight: 600;
                }
                .cycle-left {
                    color: var(--pc-data);
                    font-weight: 500;
                    white-space: nowrap;
                }
                .cycle-sub {
                    color: var(--secondary-text-color);
                }
                .cycle-bar {
                    display: block;
                    height: 4px;
                    margin-top: 3px;
                    border-radius: 2px;
                    background: var(--pc-track);
                    overflow: hidden;
                }
                .cycle-bar i {
                    display: block;
                    height: 100%;
                    background: var(--pc-data);
                    transition: width 0.6s ease-out;
                }

                /* A panel's foot is for a row, which has padding of its own. These get theirs here. */
                .panel > :is(.look-message, .good, .share-legend) {
                    padding-bottom: 6px;
                }
                .good .look-message > ha-icon {
                    color: var(--success-color, #43a047);
                }

                /* The extras' lines: a name and its value, lit on hover where they open something. */
                .kv {
                    position: relative;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 8px;
                    box-sizing: border-box;
                    width: 100%;
                    padding: calc(6px + var(--pc-stretch, 0px)) 0;
                    font-size: 13px;
                    line-height: 20px;
                }
                button.kv::after {
                    content: "";
                    position: absolute;
                    inset: 2px -4px;
                    border-radius: 8px;
                    pointer-events: none;
                }
                .kv .value {
                    font-weight: 600;
                    white-space: nowrap;
                }
                .kv-name {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    min-width: 0;
                    text-align: start;
                }
                .kv ha-icon {
                    --mdc-icon-size: 16px;
                    display: flex;
                    flex: none;
                }
                .kv-name .icon ha-icon {
                    --mdc-icon-size: 16px;
                }
                .err {
                    color: var(--error-color, #db4437);
                }
                .warn {
                    color: var(--pc-warm);
                }
                .figure {
                    display: flex;
                    align-items: baseline;
                    flex-wrap: wrap;
                    gap: 4px 8px;
                }
                .figure b {
                    font-size: 24px;
                    line-height: 30px;
                    font-weight: 500;
                }
                .figure b small {
                    font-size: 13px;
                }
                .figure span {
                    color: var(--secondary-text-color);
                    font-size: 12px;
                    line-height: 16px;
                }
                .share-legend {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 4px 12px;
                    font-size: 11px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                }
                .share-legend i {
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    border-radius: 2px;
                    margin-inline-end: 5px;
                }
                .device.running .icon {
                    background: color-mix(in srgb, var(--pc-data) 16%, transparent);
                    color: var(--pc-data);
                }
                .device-text {
                    display: flex;
                    flex-direction: column;
                    min-width: 0;
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }
                .device-text b {
                    font-size: 14px;
                    line-height: 20px;
                    font-weight: 500;
                    color: var(--primary-text-color);
                }

                /* The line, with the whole card in its dialog. */
                .look-line.tap {
                    cursor: pointer;
                    border-radius: calc(var(--ha-card-border-radius, 12px) - 1px);
                }
                .line-text {
                    flex: 0 1 auto;
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                }
                .line .look-line-main {
                    line-height: 16px;
                    font-weight: 500;
                }
                .line .look-line-main small {
                    font-size: 13px;
                }
                .line-sub {
                    margin-top: 2px;
                    font-size: 12px;
                    line-height: 14px;
                    color: var(--secondary-text-color);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .line-chart {
                    flex: none;
                    margin-inline-start: auto;
                }
                .line-chart svg {
                    display: block;
                    width: 100%;
                    height: 100%;
                }
                /* In the dialog the card shrinks to the dialog's height, and its list scrolls, never the dialog. */
                :host([in-dialog]) {
                    display: flex;
                    flex-direction: column;
                    min-height: 0;
                }
                /* The whole card in the dialog draws no frame of its own, as the dialog is its card. Set on the card, not on the
                   dialog, whose own background reads the same variable. */
                :host([in-dialog]) ha-card {
                    flex: 0 1 auto;
                    min-height: 0;
                    --ha-card-border-width: 0;
                    --ha-card-box-shadow: none;
                    --ha-card-background: transparent;
                }
                :host([in-dialog]) ha-card > * {
                    flex-shrink: 0;
                }
                :host([in-dialog]) ha-card > .list {
                    flex-shrink: 1;
                }
                .look-dialog {
                    padding: 0;
                    overflow: hidden;
                }

                /* A card under 280 px wide (254 of content at its 12 px of padding) drops the 24 hours' line and the area
                   beside the name, for the name's room. */
                @container (max-width: 254px) {
                    .spark,
                    .name small {
                        display: none;
                    }
                    /* The name gets the row's width beside the icon, the watts and the energy go under it and the bar under them. */
                    .main {
                        grid-template-columns: auto minmax(0, 1fr);
                        grid-template-areas: "name name" "power energy" "graph graph";
                    }
                    .power,
                    .energy {
                        justify-self: start;
                        text-align: start;
                    }
                    .cycle {
                        --pc-cycle-end: 0px;
                    }
                }

                button:focus-visible,
                .main.tap:focus-visible::after,
                .kv:focus-visible::after {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }
                .main.tap:focus-visible::after,
                .kv:focus-visible::after {
                    outline-offset: -2px;
                }
                .main.tap:focus-visible,
                .kv:focus-visible {
                    outline: none;
                }
                .cover:focus-visible,
                .tabs button:focus-visible,
                .look-line.tap:focus-visible {
                    outline-offset: -2px;
                }

                @media (hover: hover) {
                    .main.tap:hover::after,
                    button.kv:hover::after,
                    .tile:hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }
                    /* The icon is filled already, so a power button answers with a ring. */
                    .power-button:not(:disabled):hover {
                        box-shadow: inset 0 0 0 1px var(--secondary-text-color);
                    }
                    .tabs button:not(.on):hover {
                        color: var(--primary-text-color);
                    }
                    .fold-head:hover .chev-end,
                    .fold-head:hover .fold-label {
                        color: var(--primary-text-color);
                    }
                    .cycle:hover {
                        background: color-mix(in srgb, var(--pc-data) 18%, transparent);
                    }
                    .look-line.tap:hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .fold-body,
                    .chev-end ha-icon,
                    ha-card.look-sliding,
                    .look-sliding :is(.main, .kv, .list-body, .list),
                    .bar i,
                    .stack i,
                    .share i,
                    .blocks i,
                    .cycle-bar i {
                        transition: none;
                    }
                }
            `
    ];
  }
};
__decorateClass([
  n4({ attribute: false })
], PowerConsumersCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], PowerConsumersCard.prototype, "layout", 2);
__decorateClass([
  r5()
], PowerConsumersCard.prototype, "config", 2);
__decorateClass([
  r5()
], PowerConsumersCard.prototype, "room", 2);
__decorateClass([
  r5()
], PowerConsumersCard.prototype, "open", 2);
__decorateClass([
  r5()
], PowerConsumersCard.prototype, "tab", 2);
__decorateClass([
  r5()
], PowerConsumersCard.prototype, "hours", 2);
__decorateClass([
  r5()
], PowerConsumersCard.prototype, "narrow", 2);
__decorateClass([
  r5()
], PowerConsumersCard.prototype, "legendFits", 2);
__decorateClass([
  r5()
], PowerConsumersCard.prototype, "tabsShow", 2);
__decorateClass([
  r5()
], PowerConsumersCard.prototype, "sliding", 2);
__decorateClass([
  r5()
], PowerConsumersCard.prototype, "fetched", 2);
function validGroups(groups) {
  const list = (value) => value == null || Array.isArray(value);
  return Array.isArray(groups) && groups.every((g2) => g2 !== null && typeof g2 === "object" && list(g2.areas) && list(g2.entities));
}
function minRows(config) {
  if (config.layout === "line") return 1;
  const tabs = config.extras_position === "tabs" && (config.extras?.length ?? 0) > 0;
  const parts = [
    LEAST.header,
    ...config.chart ? [(config.chart_rows ?? 1) * ROW_STEP_PX - GAP_PX] : [],
    ...config.rooms === "pills" ? [LEAST.pills] : [],
    ...tabs ? [LEAST.tabs] : [],
    LEAST.row
  ];
  const height = LEAST.padding + parts.reduce((sum, part) => sum + part, 0) + (parts.length - 1) * GAP_PX;
  return (wholeRows(height) + GAP_PX) / ROW_STEP_PX;
}
if (!customElements.get("power-consumers-card")) {
  customElements.define("power-consumers-card", PowerConsumersCard);
  const registry = window;
  registry.customCards = registry.customCards ?? [];
  registry.customCards.push({
    type: "power-consumers-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/power-consumers-card",
    preview: true
  });
  console.info(
    `%c  POWER-CONSUMERS-CARD 
%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray"
  );
}
export {
  PowerConsumersCard,
  fillPlan,
  minRows,
  niceStep,
  squeezed
};
