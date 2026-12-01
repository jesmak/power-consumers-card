/*! power-consumers-card 1.0.0 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i7 = decorators.length - 1, decorator; i7 >= 0; i7--)
    if (decorator = decorators[i7])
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
  constructor(t6, e6, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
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
  const o6 = 1 === t6.length ? t6[0] : e6.reduce((e7, s5, o7) => e7 + ((t7) => {
    if (true === t7._$cssResult$) return t7.cssText;
    if ("number" == typeof t7) return t7;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t7 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s5) + t6[o7 + 1], t6[0]);
  return new n(o6, t6, s);
};
var S = (s5, o6) => {
  if (e) s5.adoptedStyleSheets = o6.map((t6) => t6 instanceof CSSStyleSheet ? t6 : t6.styleSheet);
  else for (const e6 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e6.cssText, s5.appendChild(o7);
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
  let i7 = t6;
  switch (s5) {
    case Boolean:
      i7 = null !== t6;
      break;
    case Number:
      i7 = null === t6 ? null : Number(t6);
      break;
    case Object:
    case Array:
      try {
        i7 = JSON.parse(t6);
      } catch (t7) {
        i7 = null;
      }
  }
  return i7;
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
      const i7 = /* @__PURE__ */ Symbol(), h4 = this.getPropertyDescriptor(t6, i7, s5);
      void 0 !== h4 && e2(this.prototype, t6, h4);
    }
  }
  static getPropertyDescriptor(t6, s5, i7) {
    const { get: e6, set: r6 } = h(this.prototype, t6) ?? { get() {
      return this[s5];
    }, set(t7) {
      this[s5] = t7;
    } };
    return { get: e6, set(s6) {
      const h4 = e6?.call(this);
      r6?.call(this, s6), this.requestUpdate(t6, h4, i7);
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
      for (const i7 of s5) this.createProperty(i7, t7[i7]);
    }
    const t6 = this[Symbol.metadata];
    if (null !== t6) {
      const s5 = litPropertyMetadata.get(t6);
      if (void 0 !== s5) for (const [t7, i7] of s5) this.elementProperties.set(t7, i7);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t7, s5] of this.elementProperties) {
      const i7 = this._$Eu(t7, s5);
      void 0 !== i7 && this._$Eh.set(i7, t7);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s5) {
    const i7 = [];
    if (Array.isArray(s5)) {
      const e6 = new Set(s5.flat(1 / 0).reverse());
      for (const s6 of e6) i7.unshift(c(s6));
    } else void 0 !== s5 && i7.push(c(s5));
    return i7;
  }
  static _$Eu(t6, s5) {
    const i7 = s5.attribute;
    return false === i7 ? void 0 : "string" == typeof i7 ? i7 : "string" == typeof t6 ? t6.toLowerCase() : void 0;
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
    for (const i7 of s5.keys()) this.hasOwnProperty(i7) && (t6.set(i7, this[i7]), delete this[i7]);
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
  attributeChangedCallback(t6, s5, i7) {
    this._$AK(t6, i7);
  }
  _$ET(t6, s5) {
    const i7 = this.constructor.elementProperties.get(t6), e6 = this.constructor._$Eu(t6, i7);
    if (void 0 !== e6 && true === i7.reflect) {
      const h4 = (void 0 !== i7.converter?.toAttribute ? i7.converter : u).toAttribute(s5, i7.type);
      this._$Em = t6, null == h4 ? this.removeAttribute(e6) : this.setAttribute(e6, h4), this._$Em = null;
    }
  }
  _$AK(t6, s5) {
    const i7 = this.constructor, e6 = i7._$Eh.get(t6);
    if (void 0 !== e6 && this._$Em !== e6) {
      const t7 = i7.getPropertyOptions(e6), h4 = "function" == typeof t7.converter ? { fromAttribute: t7.converter } : void 0 !== t7.converter?.fromAttribute ? t7.converter : u;
      this._$Em = e6;
      const r6 = h4.fromAttribute(s5, t7.type);
      this[e6] = r6 ?? this._$Ej?.get(e6) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t6, s5, i7, e6 = false, h4) {
    if (void 0 !== t6) {
      const r6 = this.constructor;
      if (false === e6 && (h4 = this[t6]), i7 ?? (i7 = r6.getPropertyOptions(t6)), !((i7.hasChanged ?? f)(h4, s5) || i7.useDefault && i7.reflect && h4 === this._$Ej?.get(t6) && !this.hasAttribute(r6._$Eu(t6, i7)))) return;
      this.C(t6, s5, i7);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t6, s5, { useDefault: i7, reflect: e6, wrapped: h4 }, r6) {
    i7 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t6) && (this._$Ej.set(t6, r6 ?? s5 ?? this[t6]), true !== h4 || void 0 !== r6) || (this._$AL.has(t6) || (this.hasUpdated || i7 || (s5 = void 0), this._$AL.set(t6, s5)), true === e6 && this._$Em !== t6 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t6));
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
      if (t7.size > 0) for (const [s6, i7] of t7) {
        const { wrapped: t8 } = i7, e6 = this[s6];
        true !== t8 || this._$AL.has(s6) || void 0 === e6 || this.C(s6, void 0, i7, e6);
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
var x = (t6) => (i7, ...s5) => ({ _$litType$: t6, strings: i7, values: s5 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t6, i7) {
  if (!u2(t6) || !t6.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i7) : i7;
}
var N = (t6, i7) => {
  const s5 = t6.length - 1, e6 = [];
  let n5, l3 = 2 === i7 ? "<svg>" : 3 === i7 ? "<math>" : "", c5 = v;
  for (let i8 = 0; i8 < s5; i8++) {
    const s6 = t6[i8];
    let a3, u5, d3 = -1, f3 = 0;
    for (; f3 < s6.length && (c5.lastIndex = f3, u5 = c5.exec(s6), null !== u5); ) f3 = c5.lastIndex, c5 === v ? "!--" === u5[1] ? c5 = _ : void 0 !== u5[1] ? c5 = m : void 0 !== u5[2] ? (y2.test(u5[2]) && (n5 = RegExp("</" + u5[2], "g")), c5 = p2) : void 0 !== u5[3] && (c5 = p2) : c5 === p2 ? ">" === u5[0] ? (c5 = n5 ?? v, d3 = -1) : void 0 === u5[1] ? d3 = -2 : (d3 = c5.lastIndex - u5[2].length, a3 = u5[1], c5 = void 0 === u5[3] ? p2 : '"' === u5[3] ? $ : g) : c5 === $ || c5 === g ? c5 = p2 : c5 === _ || c5 === m ? c5 = v : (c5 = p2, n5 = void 0);
    const x2 = c5 === p2 && t6[i8 + 1].startsWith("/>") ? " " : "";
    l3 += c5 === v ? s6 + r3 : d3 >= 0 ? (e6.push(a3), s6.slice(0, d3) + h2 + s6.slice(d3) + o3 + x2) : s6 + o3 + (-2 === d3 ? i8 : x2);
  }
  return [V(t6, l3 + (t6[s5] || "<?>") + (2 === i7 ? "</svg>" : 3 === i7 ? "</math>" : "")), e6];
};
var S2 = class _S {
  constructor({ strings: t6, _$litType$: i7 }, e6) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u5 = t6.length - 1, d3 = this.parts, [f3, v3] = N(t6, i7);
    if (this.el = _S.createElement(f3, e6), P.currentNode = this.el.content, 2 === i7 || 3 === i7) {
      const t7 = this.el.content.firstChild;
      t7.replaceWith(...t7.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u5; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t7 of r6.getAttributeNames()) if (t7.endsWith(h2)) {
          const i8 = v3[a3++], s5 = r6.getAttribute(t7).split(o3), e7 = /([.?@])?(.*)/.exec(i8);
          d3.push({ type: 1, index: l3, name: e7[2], strings: s5, ctor: "." === e7[1] ? I : "?" === e7[1] ? L : "@" === e7[1] ? z : H }), r6.removeAttribute(t7);
        } else t7.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t7));
        if (y2.test(r6.tagName)) {
          const t7 = r6.textContent.split(o3), i8 = t7.length - 1;
          if (i8 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s5 = 0; s5 < i8; s5++) r6.append(t7[s5], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t7[i8], c3());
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
  static createElement(t6, i7) {
    const s5 = l2.createElement("template");
    return s5.innerHTML = t6, s5;
  }
};
function M(t6, i7, s5 = t6, e6) {
  if (i7 === E) return i7;
  let h4 = void 0 !== e6 ? s5._$Co?.[e6] : s5._$Cl;
  const o6 = a2(i7) ? void 0 : i7._$litDirective$;
  return h4?.constructor !== o6 && (h4?._$AO?.(false), void 0 === o6 ? h4 = void 0 : (h4 = new o6(t6), h4._$AT(t6, s5, e6)), void 0 !== e6 ? (s5._$Co ?? (s5._$Co = []))[e6] = h4 : s5._$Cl = h4), void 0 !== h4 && (i7 = M(t6, h4._$AS(t6, i7.values), h4, e6)), i7;
}
var R = class {
  constructor(t6, i7) {
    this._$AV = [], this._$AN = void 0, this._$AD = t6, this._$AM = i7;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t6) {
    const { el: { content: i7 }, parts: s5 } = this._$AD, e6 = (t6?.creationScope ?? l2).importNode(i7, true);
    P.currentNode = e6;
    let h4 = P.nextNode(), o6 = 0, n5 = 0, r6 = s5[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i8;
        2 === r6.type ? i8 = new k(h4, h4.nextSibling, this, t6) : 1 === r6.type ? i8 = new r6.ctor(h4, r6.name, r6.strings, this, t6) : 6 === r6.type && (i8 = new Z(h4, this, t6)), this._$AV.push(i8), r6 = s5[++n5];
      }
      o6 !== r6?.index && (h4 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e6;
  }
  p(t6) {
    let i7 = 0;
    for (const s5 of this._$AV) void 0 !== s5 && (void 0 !== s5.strings ? (s5._$AI(t6, s5, i7), i7 += s5.strings.length - 2) : s5._$AI(t6[i7])), i7++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t6, i7, s5, e6) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t6, this._$AB = i7, this._$AM = s5, this.options = e6, this._$Cv = e6?.isConnected ?? true;
  }
  get parentNode() {
    let t6 = this._$AA.parentNode;
    const i7 = this._$AM;
    return void 0 !== i7 && 11 === t6?.nodeType && (t6 = i7.parentNode), t6;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t6, i7 = this) {
    t6 = M(this, t6, i7), a2(t6) ? t6 === A || null == t6 || "" === t6 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t6 !== this._$AH && t6 !== E && this._(t6) : void 0 !== t6._$litType$ ? this.$(t6) : void 0 !== t6.nodeType ? this.T(t6) : d2(t6) ? this.k(t6) : this._(t6);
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
    const { values: i7, _$litType$: s5 } = t6, e6 = "number" == typeof s5 ? this._$AC(t6) : (void 0 === s5.el && (s5.el = S2.createElement(V(s5.h, s5.h[0]), this.options)), s5);
    if (this._$AH?._$AD === e6) this._$AH.p(i7);
    else {
      const t7 = new R(e6, this), s6 = t7.u(this.options);
      t7.p(i7), this.T(s6), this._$AH = t7;
    }
  }
  _$AC(t6) {
    let i7 = C.get(t6.strings);
    return void 0 === i7 && C.set(t6.strings, i7 = new S2(t6)), i7;
  }
  k(t6) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i7 = this._$AH;
    let s5, e6 = 0;
    for (const h4 of t6) e6 === i7.length ? i7.push(s5 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s5 = i7[e6], s5._$AI(h4), e6++;
    e6 < i7.length && (this._$AR(s5 && s5._$AB.nextSibling, e6), i7.length = e6);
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
  constructor(t6, i7, s5, e6, h4) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t6, this.name = i7, this._$AM = e6, this.options = h4, s5.length > 2 || "" !== s5[0] || "" !== s5[1] ? (this._$AH = Array(s5.length - 1).fill(new String()), this.strings = s5) : this._$AH = A;
  }
  _$AI(t6, i7 = this, s5, e6) {
    const h4 = this.strings;
    let o6 = false;
    if (void 0 === h4) t6 = M(this, t6, i7, 0), o6 = !a2(t6) || t6 !== this._$AH && t6 !== E, o6 && (this._$AH = t6);
    else {
      const e7 = t6;
      let n5, r6;
      for (t6 = h4[0], n5 = 0; n5 < h4.length - 1; n5++) r6 = M(this, e7[s5 + n5], i7, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t6 = A : t6 !== A && (t6 += (r6 ?? "") + h4[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e6 && this.j(t6);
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
  constructor(t6, i7, s5, e6, h4) {
    super(t6, i7, s5, e6, h4), this.type = 5;
  }
  _$AI(t6, i7 = this) {
    if ((t6 = M(this, t6, i7, 0) ?? A) === E) return;
    const s5 = this._$AH, e6 = t6 === A && s5 !== A || t6.capture !== s5.capture || t6.once !== s5.once || t6.passive !== s5.passive, h4 = t6 !== A && (s5 === A || e6);
    e6 && this.element.removeEventListener(this.name, this, s5), h4 && this.element.addEventListener(this.name, this, t6), this._$AH = t6;
  }
  handleEvent(t6) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t6) : this._$AH.handleEvent(t6);
  }
};
var Z = class {
  constructor(t6, i7, s5) {
    this.element = t6, this.type = 6, this._$AN = void 0, this._$AM = i7, this.options = s5;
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
var D = (t6, i7, s5) => {
  const e6 = s5?.renderBefore ?? i7;
  let h4 = e6._$litPart$;
  if (void 0 === h4) {
    const t7 = s5?.renderBefore ?? null;
    e6._$litPart$ = h4 = new k(i7.insertBefore(c3(), t7), t7, void 0, s5 ?? {});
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
var t3 = (t6) => (e6, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t6, e6);
  }) : customElements.define(t6, e6);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t6 = o5, e6, r6) => {
  const { kind: n5, metadata: i7 } = r6;
  let s5 = globalThis.litPropertyMetadata.get(i7);
  if (void 0 === s5 && globalThis.litPropertyMetadata.set(i7, s5 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t6 = Object.create(t6)).wrapped = true), s5.set(r6.name, t6), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e6.get.call(this);
      e6.set.call(this, r7), this.requestUpdate(o6, n6, t6, true, r7);
    }, init(e7) {
      return void 0 !== e7 && this.C(o6, void 0, t6, e7), e7;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e6.call(this, r7), this.requestUpdate(o6, n6, t6, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t6) {
  return (e6, o6) => "object" == typeof o6 ? r4(t6, e6, o6) : ((t7, e7, o7) => {
    const r6 = e7.hasOwnProperty(o7);
    return e7.constructor.createProperty(o7, t7), r6 ? Object.getOwnPropertyDescriptor(e7, o7) : void 0;
  })(t6, e6, o6);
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
  _$AT(t6, e6, i7) {
    this._$Ct = t6, this._$AM = e6, this._$Ci = i7;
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
var i6 = (o6) => o6;
var s4 = () => document.createComment("");
var v2 = (o6, n5, e6) => {
  const l3 = o6._$AA.parentNode, d3 = void 0 === n5 ? o6._$AB : n5._$AA;
  if (void 0 === e6) {
    const i7 = l3.insertBefore(s4(), d3), n6 = l3.insertBefore(s4(), d3);
    e6 = new t5(i7, n6, o6, o6.options);
  } else {
    const t6 = e6._$AB.nextSibling, n6 = e6._$AM, c5 = n6 !== o6;
    if (c5) {
      let t7;
      e6._$AQ?.(o6), e6._$AM = o6, void 0 !== e6._$AP && (t7 = o6._$AU) !== n6._$AU && e6._$AP(t7);
    }
    if (t6 !== d3 || c5) {
      let o7 = e6._$AA;
      for (; o7 !== t6; ) {
        const t7 = i6(o7).nextSibling;
        i6(l3).insertBefore(o7, d3), o7 = t7;
      }
    }
  }
  return e6;
};
var u3 = (o6, t6, i7 = o6) => (o6._$AI(t6, i7), o6);
var m2 = {};
var p3 = (o6, t6 = m2) => o6._$AH = t6;
var M2 = (o6) => o6._$AH;
var h3 = (o6) => {
  o6._$AR(), o6._$AA.remove();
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
    const l3 = [], o6 = [];
    let i7 = 0;
    for (const s6 of e6) l3[i7] = r6 ? r6(s6, i7) : i7, o6[i7] = t6(s6, i7), i7++;
    return { values: o6, keys: l3 };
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

// src/const.ts
var CARD_VERSION = "1.0.0";
var DEFAULT_SCROLL_INDICATOR = "both";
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
function washdataOf(hass, entity, device) {
  const own = hass.entities?.[entity];
  const id = device ?? (own?.platform === "ha_washdata" ? own.device_id : void 0);
  if (!id || !hass.entities) return void 0;
  const found = {};
  for (const entry of Object.values(hass.entities)) {
    if (entry?.device_id !== id || entry.platform !== "ha_washdata" || !entry.translation_key) continue;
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
  if (!device || !hass.entities) return void 0;
  const main = Object.values(hass.entities).filter(
    (entry) => entry?.device_id === device && /^(switch|light)\./.test(entry.entity_id) && !entry.entity_category && !entry.name && !entry.hidden
  );
  const switches = main.filter((entry) => entry.entity_id.startsWith("switch."));
  const pick = switches.length ? switches : main;
  return pick.length === 1 ? pick[0].entity_id : void 0;
}
function deviceName(hass, state) {
  if (hass.formatEntityName && hass.entities?.[state.entity_id]?.device_id) return hass.formatEntityName(state, [{ type: "device" }]);
  return String(state.attributes.friendly_name ?? state.entity_id);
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
    const inAreas = Object.values(hass.states).filter((state) => isPowerSensor(state) && !hass.entities?.[state.entity_id]?.hidden).map((state) => ({ entity: state.entity_id, area: areaOf(hass, state.entity_id) })).filter((found) => found.area && areas.includes(found.area)).sort((a3, b3) => areas.indexOf(a3.area) - areas.indexOf(b3.area) || a3.entity.localeCompare(b3.entity));
    for (const found of inAreas) {
      if (!items.has(found.entity)) items.set(found.entity, { entity: found.entity });
    }
  }
  const consumers = [];
  for (const item of items.values()) {
    const state = hass.states[item.entity];
    if (excluded.has(item.entity) || !state) continue;
    const area = areaOf(hass, item.entity);
    const areaName = area ? hass.areas?.[area]?.name ?? area : void 0;
    const washdata = washdataOf(hass, item.entity, item.washdata);
    consumers.push({
      entity: item.entity,
      name: item.name || name(state),
      icon: item.icon,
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
  return outer.map((value, i7) => Math.max(0, value - inner.reduce((sum, values) => sum + (values[i7] ?? 0), 0)));
}
function hourStart(ms) {
  const date = new Date(ms);
  date.setMinutes(0, 0, 0);
  return date.getTime();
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
  for (let i7 = 23; i7 >= 1; i7--) values.push(hours.get(current - i7 * HOUR_MS) ?? 0);
  values.push(live ?? 0);
  return values;
}
function lastDayEnergy(day, now) {
  const passed = (now - hourStart(now)) / HOUR_MS;
  const full = day.slice(0, -1).reduce((sum, value) => sum + value, 0);
  return (full + (day[day.length - 1] ?? 0) * passed) / 1e3;
}
function baseline(hours, now) {
  const nights = [];
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  for (let day = 0; day < HISTORY_DAYS; day++) {
    const midnight = new Date(today);
    midnight.setDate(today.getDate() - day);
    const values = NIGHT_HOURS.map((hour) => {
      const at = new Date(midnight);
      at.setHours(hour);
      return hours.get(at.getTime());
    }).filter((value) => value !== void 0);
    if (values.length) nights.push(Math.min(...values));
  }
  if (!nights.length) return void 0;
  nights.sort((a3, b3) => a3 - b3);
  return nights[Math.floor((nights.length - 1) / 2)];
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
function totalPower(consumers) {
  return consumers.reduce((sum, consumer) => sum + (consumer.power ?? 0), 0);
}

// src/fade.ts
var SCROLL_INDICATORS = ["both", "fade", "scrollbar"];
function validScrollIndicator(config) {
  return config.scroll_indicator === void 0 || config.scroll_indicator === null || SCROLL_INDICATORS.includes(config.scroll_indicator);
}
function scrollIndicator(config, fallback) {
  return config.scroll_indicator ?? fallback;
}
function scrollIndicatorSchema(text) {
  return [
    {
      name: "scroll_indicator",
      selector: {
        select: {
          mode: "dropdown",
          options: SCROLL_INDICATORS.map((value) => ({ value, label: text(`editor.scroll_indicator_${value}`) }))
        }
      }
    }
  ];
}
function scrollIndicatorData(config, fallback) {
  return { ...config, scroll_indicator: scrollIndicator(config, fallback) };
}
function tidyScrollIndicator(config, fallback) {
  const tidied = { ...config };
  if (scrollIndicator(tidied, fallback) === fallback) {
    delete tidied.scroll_indicator;
  }
  return tidied;
}
var fadeStyles = i`
    .fades {
        --fade-length: min(24px, 25%);
        scroll-padding-block: calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)) var(--fade-length, 24px);
    }

    .fade-top {
        mask-image: linear-gradient(
            to bottom,
            #000 var(--fade-top-offset, 0px),
            transparent var(--fade-top-offset, 0px),
            #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px))
        );
    }

    .fade-bottom {
        mask-image: linear-gradient(to top, transparent, #000 var(--fade-length, 24px));
    }

    .fade-top.fade-bottom {
        mask-image: linear-gradient(
            to bottom,
            #000 var(--fade-top-offset, 0px),
            transparent var(--fade-top-offset, 0px),
            #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)),
            #000 calc(100% - var(--fade-length, 24px)),
            transparent
        );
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
  constructor(host, parts, indicator) {
    this.host = host;
    this.parts = parts;
    this.indicator = indicator;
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
    const indicator = this.indicator();
    const now = new Set(indicator === "scrollbar" ? [] : this.parts());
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
      part.classList.toggle("scroll-hidden", indicator === "fade");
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

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Power consumers card",
    description: "What is drawing power, by room, with each consumer's draw now, its last 24 hours and the energy used",
    title: "Power consumers",
    invalid_configuration: "Invalid configuration",
    invalid_height: "Invalid height. height and max_height must be positive numbers of pixels, and height_mode auto, fixed or max.",
    invalid_row_step: "Invalid rounding. row_step must be full or half.",
    invalid_scroll_indicator: "Invalid scroll_indicator. It must be both, fade or scrollbar.",
    consumers: "Consumers",
    active: "{count} drawing",
    home_share: "total {home}, of which these {share} %",
    chart_consumers: "These consumers",
    chart_home: "Total consumption",
    all: "All",
    no_area: "No area",
    no_consumers: "No power sensors match the card's settings.",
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
    devices_none: "No consumer has a running sensor.",
    running_since: "Running, started {time}",
    idle_since: "Stopped {time}",
    no_history: "Not enough history yet.",
    baseline_year: "the average draw at night, about {energy} a year",
    share_needs_total: "Set the total consumption's power sensor in the card's settings.",
    share_of: "{mine} of the total {home} in the last 24 hours",
    others: "Others",
    more_than_usual: "{percent} % more than usual",
    less_than_usual: "{percent} % less than usual",
    nothing_stands_out: "Nothing stands out."
  },
  editor: {
    title: "Title",
    areas: "Areas",
    areas_helper: "Every power sensor in these areas. New devices come along by themselves.",
    consumers: "Consumers",
    consumers_none: "Add an area or a consumer.",
    consumer_add: "Add a consumer from outside the areas",
    consumer_edited: "edited",
    consumer_single: "added on its own",
    consumer_hidden: "hidden",
    consumer_inside: "in the socket {name}",
    consumer_hide: "Hide",
    consumer_show: "Show",
    consumer_remove: "Remove",
    consumer_reset: "Back to defaults",
    item_name: "Name",
    item_name_default: "Default: {name}",
    item_name_helper: "Instead of the device's name",
    item_icon: "Icon",
    item_icon_helper: "Instead of the switch's or the sensor's icon",
    item_switch: "Switch",
    item_switch_helper: "What the row's toggle turns, when it isn't the device's own switch",
    item_toggle: "Toggle",
    item_toggle_helper: "Off keeps the row's toggle away, such as for a fridge",
    item_always_on: "Always on",
    item_always_on_helper: "Runs all the time by design, so the night-time draw leaves it out",
    item_running: "Running sensor",
    item_running_helper: "A binary sensor that is on while the appliance runs. Shown under Appliances.",
    item_alerts: "Alerts",
    item_alerts_helper: "Off leaves the consumer out of Worth a look, such as an appliance not used every day",
    item_washdata: "WashData appliance",
    item_washdata_helper: "Shows the appliance's program, time left and progress on the row while it runs. Not needed when the power sensor is WashData's own.",
    item_chart_max: "Line's top at least",
    item_chart_max_helper: "The line's top stays at least at the value set. Setting it keeps a change of a few watts in a device that draws little from showing as a big spike in the chart.",
    item_inside: "Measured through a socket",
    item_inside_helper: "The power sensor of the socket whose reading already holds this one's draw. The consumer shows under it, and its draw isn't counted twice.",
    rows_section: "Rows",
    show: "Rows shown",
    show_all: "All",
    show_top: "The largest",
    show_fold: "Idle consumers folded",
    show_none: "No rows, only the extras",
    count: "How many",
    idle_below: "A consumer is idle below",
    sort: "Order",
    sort_power: "By power now",
    sort_fixed: "As set",
    row_style: "Row graph",
    row_style_bar: "Bar and the last 24 hours",
    row_style_blocks: "Hour blocks",
    group_by_area: "Group by area",
    toggles: "Toggles",
    toggles_helper: "Each row's round icon turns the consumer's switch, when the card knows it",
    chart_max: "Line's top at least",
    chart_max_helper: "The line's top stays at least at the value set. Setting it keeps a change of a few watts in a device that draws little from showing as a big spike in the chart.",
    top_section: "Above the rows",
    rooms: "Rooms",
    rooms_helper: "Choosing a room shows only its consumers",
    rooms_pills: "Pills",
    rooms_tiles: "Tiles",
    rooms_none: "None",
    chart: "Chart of the last 24 hours",
    house_total: "Total consumption",
    house_total_helper: "Such as an electricity meter's, to compare the consumers with",
    extras_section: "Extras",
    extras: "Extras",
    extras_position: "Extras shown",
    extras_position_below: "Below the rows",
    extras_position_tabs: "In tabs",
    default_tab: "Default view",
    default_tab_helper: "The tab that is open when the card is opened",
    baseline_always_on: "Count always-on consumers at night",
    baseline_always_on_helper: "Whether the night-time draw includes the consumers marked always on",
    alert_types: "Worth a look shows",
    alert_types_unavailable: "Consumers without a reading",
    alert_types_more: "More than usual",
    alert_types_less: "Less than usual",
    row_step: "Rounding in a sections view",
    row_step_helper: "With automatic row height, the card's height is rounded up to whole rows, or to half rows to save space",
    row_step_full: "Whole rows",
    row_step_half: "Half rows",
    scroll_indicator: "Scrolling",
    scroll_indicator_helper: "Shown when the card's height is limited and its content doesn't all fit",
    scroll_indicator_both: "Faded edge and scrollbar",
    scroll_indicator_fade: "Faded edge",
    scroll_indicator_scrollbar: "Scrollbar"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "S\xE4hk\xF6nkuluttajat-kortti",
    description: "Mik\xE4 kuluttaa s\xE4hk\xF6\xE4 nyt, huoneittain, kunkin teho, viimeinen vuorokausi ja k\xE4ytetty energia",
    title: "S\xE4hk\xF6nkuluttajat",
    invalid_configuration: "Virheelliset asetukset",
    invalid_height: "Virheellinen korkeus. Korkeuksien (height ja max_height) on oltava positiivisia lukuja pikselein\xE4, ja korkeustilan (height_mode) auto, fixed tai max.",
    invalid_row_step: "Virheellinen py\xF6ristys. Py\xF6ristyksen (row_step) on oltava full tai half.",
    invalid_scroll_indicator: "Virheellinen scroll_indicator. Sen on oltava both, fade tai scrollbar.",
    consumers: "Kuluttajat",
    active: "{count} k\xE4yt\xF6ss\xE4",
    home_share: "kokonaiskulutus {home}, josta n\xE4m\xE4 {share} %",
    chart_consumers: "N\xE4m\xE4 kuluttajat",
    chart_home: "Kokonaiskulutus",
    all: "Kaikki",
    no_area: "Ei aluetta",
    no_consumers: "Kortin asetuksiin ei sovi yksik\xE4\xE4n tehoanturi.",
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
    devices_none: "Yhdell\xE4k\xE4\xE4n kuluttajalla ei ole k\xE4ynniss\xE4oloanturia.",
    running_since: "K\xE4ynniss\xE4, alkoi {time}",
    idle_since: "Pys\xE4htyi {time}",
    no_history: "Historiaa ei ole viel\xE4 tarpeeksi.",
    baseline_year: "keskikulutus y\xF6aikaan, noin {energy} vuodessa",
    share_needs_total: "Aseta kokonaiskulutuksen tehoanturi kortin asetuksista.",
    share_of: "{mine} kokonaiskulutuksesta {home} viimeisen vuorokauden aikana",
    others: "Muut",
    more_than_usual: "{percent} % tavallista enemm\xE4n",
    less_than_usual: "{percent} % tavallista v\xE4hemm\xE4n",
    nothing_stands_out: "Ei mit\xE4\xE4n tavallisesta poikkeavaa."
  },
  editor: {
    title: "Otsikko",
    areas: "Alueet",
    areas_helper: "Kaikki n\xE4iden alueiden tehoanturit. Uudet laitteet tulevat mukaan itsest\xE4\xE4n.",
    consumers: "Kuluttajat",
    consumers_none: "Lis\xE4\xE4 alue tai kuluttaja.",
    consumer_add: "Lis\xE4\xE4 kuluttaja alueiden ulkopuolelta",
    consumer_edited: "muokattu",
    consumer_single: "lis\xE4tty erikseen",
    consumer_hidden: "piilotettu",
    consumer_inside: "pistorasiassa {name}",
    consumer_hide: "Piilota",
    consumer_show: "N\xE4yt\xE4",
    consumer_remove: "Poista",
    consumer_reset: "Palauta oletuksiin",
    item_name: "Nimi",
    item_name_default: "Oletus: {name}",
    item_name_helper: "Laitteen nimen sijaan",
    item_icon: "Kuvake",
    item_icon_helper: "Kytkimen tai anturin kuvakkeen sijaan",
    item_switch: "Kytkin",
    item_switch_helper: "Mit\xE4 rivin kytkin ohjaa, jos se ei ole laitteen oma kytkin",
    item_toggle: "Kytkin n\xE4kyviss\xE4",
    item_toggle_helper: "Pois p\xE4\xE4lt\xE4 piilottaa rivin kytkimen, esimerkiksi j\xE4\xE4kaapilta",
    item_always_on: "Aina p\xE4\xE4ll\xE4",
    item_always_on_helper: "K\xE4y tarkoituksella koko ajan, joten y\xF6kulutus ei laske sit\xE4 mukaan",
    item_running: "K\xE4yntianturi",
    item_running_helper: "Bin\xE4\xE4rianturi, joka on p\xE4\xE4ll\xE4 laitteen k\xE4ydess\xE4. N\xE4kyy Laitteet-osiossa.",
    item_alerts: "Huomiot",
    item_alerts_helper: "Pois p\xE4\xE4lt\xE4 j\xE4tt\xE4\xE4 kuluttajan pois Huomioitavaa-osiosta, esimerkiksi laitteen, jota ei k\xE4ytet\xE4 joka p\xE4iv\xE4",
    item_washdata: "WashData-laite",
    item_washdata_helper: "N\xE4ytt\xE4\xE4 laitteen k\xE4ydess\xE4 sen ohjelman, j\xE4ljell\xE4 olevan ajan ja edistymisen rivill\xE4. Ei tarvita, kun tehoanturi on WashDatan oma.",
    item_chart_max: "K\xE4yr\xE4n yl\xE4raja v\xE4hint\xE4\xE4n",
    item_chart_max_helper: "K\xE4yr\xE4n yl\xE4raja pysyy v\xE4hint\xE4\xE4n asetetussa arvossa. Asettamalla arvon v\xE4ltet\xE4\xE4n se, ett\xE4 v\xE4h\xE4n kuluttavan laitteen muutaman watin kulutusmuutos n\xE4kyy isona piikkin\xE4 kaaviossa.",
    item_inside: "Mitattu pistorasian kautta",
    item_inside_helper: "Pistorasian tehoanturi, jonka mittaukseen t\xE4m\xE4n kulutus jo sis\xE4ltyy. Kuluttaja n\xE4kyy sen alla, eik\xE4 sen kulutusta lasketa kahteen kertaan.",
    rows_section: "Rivit",
    show: "N\xE4ytett\xE4v\xE4t rivit",
    show_all: "Kaikki",
    show_top: "Suurimmat",
    show_fold: "Lep\xE4\xE4v\xE4t kohteet taitettuina",
    show_none: "Ei rivej\xE4, vain lis\xE4tiedot",
    count: "Montako",
    idle_below: "Kohde lep\xE4\xE4, kun teho alle",
    sort: "J\xE4rjestys",
    sort_power: "Tehon mukaan",
    sort_fixed: "Asetusten mukaan",
    row_style: "Rivin kuvaaja",
    row_style_bar: "Palkki ja viimeinen vuorokausi",
    row_style_blocks: "Tuntilohkot",
    group_by_area: "Ryhmittele alueittain",
    toggles: "Kytkimet",
    toggles_helper: "Rivin py\xF6re\xE4 kuvake kytkee kuluttajan p\xE4\xE4lle ja pois, kun kortti tuntee sen kytkimen",
    chart_max: "K\xE4yr\xE4n yl\xE4raja v\xE4hint\xE4\xE4n",
    chart_max_helper: "K\xE4yr\xE4n yl\xE4raja pysyy v\xE4hint\xE4\xE4n asetetussa arvossa. Asettamalla arvon v\xE4ltet\xE4\xE4n se, ett\xE4 v\xE4h\xE4n kuluttavan laitteen muutaman watin kulutusmuutos n\xE4kyy isona piikkin\xE4 kaaviossa.",
    top_section: "Rivien yl\xE4puolella",
    rooms: "Huoneet",
    rooms_helper: "Huoneen valinta n\xE4ytt\xE4\xE4 vain sen kuluttajat",
    rooms_pills: "Painikkeet",
    rooms_tiles: "Laatat",
    rooms_none: "Ei mit\xE4\xE4n",
    chart: "Viimeisen vuorokauden kaavio",
    house_total: "Kokonaiskulutus",
    house_total_helper: "Esimerkiksi s\xE4hk\xF6mittarin, johon kuluttajia verrataan",
    extras_section: "Lis\xE4osat",
    extras: "Lis\xE4osat",
    extras_position: "Lis\xE4osien paikka",
    extras_position_below: "Rivien alla",
    extras_position_tabs: "V\xE4lilehdill\xE4",
    default_tab: "Oletusn\xE4kym\xE4",
    default_tab_helper: "V\xE4lilehti, joka on auki, kun kortti avataan",
    baseline_always_on: "Laske aina p\xE4\xE4ll\xE4 olevat y\xF6kulutukseen",
    baseline_always_on_helper: "Lasketaanko aina p\xE4\xE4ll\xE4 oleviksi merkityt kuluttajat mukaan y\xF6kulutukseen",
    alert_types: "Huomioitavaa n\xE4ytt\xE4\xE4",
    alert_types_unavailable: "Kuluttajat ilman lukemaa",
    alert_types_more: "Tavallista enemm\xE4n",
    alert_types_less: "Tavallista v\xE4hemm\xE4n",
    row_step: "Py\xF6ristys osioihin jaetussa n\xE4kym\xE4ss\xE4",
    row_step_helper: "Automaattisella rivikorkeudella kortin korkeus py\xF6ristet\xE4\xE4n yl\xF6sp\xE4in kokonaisiin riveihin, tai tilan s\xE4\xE4st\xE4miseksi puolikkaisiin riveihin",
    row_step_full: "Kokonaisiin riveihin",
    row_step_half: "Puolikkaisiin riveihin",
    scroll_indicator: "Vieritys",
    scroll_indicator_helper: "N\xE4kyy, kun kortin korkeus on rajattu eik\xE4 koko sis\xE4lt\xF6 mahdu siihen",
    scroll_indicator_both: "H\xE4ivytetty reuna ja vierityspalkki",
    scroll_indicator_fade: "H\xE4ivytetty reuna",
    scroll_indicator_scrollbar: "Vierityspalkki"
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

// src/height.ts
var HEIGHT_MODES = ["auto", "fixed", "max"];
var pixels = (value) => value == null || typeof value === "number" && Number.isFinite(value) && value > 0;
function validHeight(config) {
  return (config.height_mode == null || HEIGHT_MODES.includes(config.height_mode)) && pixels(config.height) && pixels(config.max_height);
}
function heightMode(config) {
  return config.height_mode ?? (config.height ? "fixed" : config.max_height ? "max" : "auto");
}
var ROW_HEIGHT = 56;
var ROW_GAP = 8;
function heightStyle(config, layout, minimum = 0) {
  const rows = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
  if (layout === "grid" && typeof rows === "number") {
    return "height: 100%";
  }
  const mode = heightMode(config);
  if (mode === "fixed" && config.height) {
    return `height: ${Math.max(config.height, minimum)}px`;
  }
  return mode === "max" && config.max_height ? `max-height: ${Math.max(config.max_height, minimum)}px` : "";
}
function gridMinRows(minimum) {
  return Math.max(1, Math.ceil((minimum + ROW_GAP) / (ROW_HEIGHT + ROW_GAP)));
}
function heightCardSize(config, content, minimum = 0) {
  const mode = heightMode(config);
  if (mode === "fixed" && config.height) {
    return Math.max(1, Math.round(Math.max(config.height, minimum) / 50));
  }
  return mode === "max" && config.max_height ? Math.max(1, Math.min(content, Math.round(Math.max(config.max_height, minimum) / 50))) : content;
}

// src/rows.ts
var ROW_STEPS = ["full", "half"];
var ROW_PX = 64;
var ROW_GAP_PX = 8;
function validRowStep(config) {
  return config.row_step === void 0 || config.row_step === null || ROW_STEPS.includes(config.row_step);
}
var step = (config) => config.row_step === "half" ? ROW_PX / 2 : ROW_PX;
var SLACK_PX = 0.01;
function drawnScale(card) {
  const layout = Number.parseFloat(getComputedStyle(card).width) || 0;
  const drawn = card.getBoundingClientRect().width;
  return layout > 0 && drawn > 0 ? drawn / layout : 1;
}
function filledHeight(content, config, limit = Infinity) {
  return Math.min(Math.max(1, Math.ceil((content - SLACK_PX + ROW_GAP_PX) / step(config))) * step(config) - ROW_GAP_PX, limit);
}
function spareRoom(filled, content) {
  return Math.max(0, Math.floor(filled - content + SLACK_PX));
}
function heldSpare(held, content) {
  const spare = spareRoom(held, content);
  return spare < ROW_PX ? spare : 0;
}
function fillLimit(config, layout, minimum = 0) {
  const rows = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
  if (layout !== "grid" || typeof rows === "number") {
    return 0;
  }
  const mode = heightMode(config);
  if (mode === "fixed" && config.height) {
    return 0;
  }
  if (mode !== "max" || !config.max_height) {
    return Infinity;
  }
  const down = Math.floor((config.max_height + ROW_GAP_PX) / step(config)) * step(config) - ROW_GAP_PX;
  return Math.max(down, filledHeight(minimum, config));
}
function filledStyle(config, layout, minimum, filled) {
  const limit = fillLimit(config, layout, minimum);
  if (!limit) {
    return heightStyle(config, layout, minimum);
  }
  return [limit < Infinity && `max-height: ${limit}px`, filled && `min-height: ${filled}px`].filter(Boolean).join("; ");
}
function rowStepSchema(config, text) {
  if (heightMode(config) === "fixed" && config.height) {
    return [];
  }
  return [
    {
      name: "row_step",
      selector: {
        select: { mode: "dropdown", options: ROW_STEPS.map((value) => ({ value, label: text(`editor.row_step_${value}`) })) }
      }
    }
  ];
}
function rowStepData(config) {
  return { ...config, row_step: config.row_step ?? "full" };
}
function tidyRowStep(config) {
  const tidied = { ...config };
  if (tidied.row_step !== "half" || heightMode(tidied) === "fixed" && tidied.height) {
    delete tidied.row_step;
  }
  return tidied;
}

// src/editor.ts
var POWER = { domain: "sensor", device_class: "power" };
var TYPING_MS = 350;
var ITEM_SCHEMA = [
  { name: "name", selector: { text: {} } },
  { name: "icon", selector: { icon: {} } },
  { name: "inside", selector: { entity: { filter: POWER } } },
  { name: "chart_max", selector: { number: { min: 1, mode: "box", unit_of_measurement: "W" } } },
  { name: "toggle", selector: { boolean: {} } },
  { name: "switch", selector: { entity: { filter: { domain: ["switch", "light"] } } } },
  { name: "always_on", selector: { boolean: {} } },
  { name: "alerts", selector: { boolean: {} } },
  { name: "running", selector: { entity: { filter: { domain: "binary_sensor" } } } },
  { name: "washdata", selector: { device: { filter: { integration: "ha_washdata" } } } }
];
var TOP_SCHEMA = [
  { name: "title", selector: { text: {} } },
  { name: "areas", selector: { area: { multiple: true, entity: POWER } } }
];
function schema(config, text) {
  const choice = (name, values) => ({
    name,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  });
  return [
    {
      type: "expandable",
      name: "rows_section",
      flatten: true,
      schema: [
        choice("show", ["all", "top", "fold", "none"]),
        ...config.show === "top" ? [{ name: "count", selector: { number: { min: 1, max: 50, mode: "box" } } }] : [],
        { name: "idle_below", selector: { number: { min: 0, mode: "box", unit_of_measurement: "W" } } },
        choice("sort", ["power", "fixed"]),
        choice("row_style", ["bar", "blocks"]),
        { name: "group_by_area", selector: { boolean: {} } },
        { name: "toggles", selector: { boolean: {} } },
        { name: "chart_max", selector: { number: { min: 1, mode: "box", unit_of_measurement: "W" } } }
      ]
    },
    {
      type: "expandable",
      name: "top_section",
      flatten: true,
      schema: [
        choice("rooms", ["pills", "tiles", "none"]),
        { name: "chart", selector: { boolean: {} } },
        { name: "house_total", selector: { entity: { filter: POWER } } }
      ]
    },
    {
      type: "expandable",
      name: "extras_section",
      flatten: true,
      schema: [
        {
          name: "extras",
          selector: {
            select: {
              multiple: true,
              mode: "list",
              options: ["devices", "baseline", "share", "alerts"].map((value) => ({ value, label: text(`extras.${value}`) }))
            }
          }
        },
        choice("extras_position", ["below", "tabs"]),
        ...config.extras_position === "tabs" ? [
          {
            name: "default_tab",
            selector: {
              select: {
                mode: "dropdown",
                options: [...config.show === "none" ? [] : ["consumers"], ...config.extras ?? []].map(
                  (value) => ({
                    value,
                    label: text(value === "consumers" ? "common.consumers" : `extras.${value}`)
                  })
                )
              }
            }
          }
        ] : [],
        { name: "baseline_always_on", selector: { boolean: {} } },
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
      ]
    },
    ...rowStepSchema(config, text),
    ...scrollIndicatorSchema(text)
  ];
}
var PowerConsumersCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:power-consumers-card" };
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.pending !== void 0) this.send();
  }
  setConfig(config) {
    this.config = { ...config };
  }
  render() {
    if (!this.hass) return A;
    const data = {
      show: "all",
      sort: "power",
      row_style: "bar",
      rooms: "none",
      extras_position: "below",
      count: DEFAULT_TOP_COUNT,
      idle_below: DEFAULT_IDLE_BELOW,
      ...this.config,
      entities: (this.config.entities ?? []).map((entry) => typeof entry === "string" ? { entity: entry } : entry)
    };
    const form = (schema2) => b2`<ha-form
                .hass=${this.hass}
                .data=${scrollIndicatorData(rowStepData(data), DEFAULT_SCROLL_INDICATOR)}
                .schema=${schema2}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
    return b2`${form(TOP_SCHEMA)} ${this.consumers()} ${form(schema(this.config, (key) => this.text(key)))}`;
  }
  /**
   * Every consumer the card finds, hidden ones greyed in their place, each opening its own settings under it. Settings are
   * written for a consumer only once one differs from its default, so an area still brings its new devices by itself.
   */
  consumers() {
    const hass = this.hass;
    const config = this.config;
    const items = (config.entities ?? []).map((entry) => typeof entry === "string" ? { entity: entry } : entry);
    const hidden = new Set(config.exclude ?? []);
    const name = (state) => deviceName(hass, state);
    const found = everyone(consumersOf(hass, { ...config, exclude: [] }, name));
    const areaOrder = consumersOf(hass, { ...config, entities: [], exclude: [] }, name).map((c5) => c5.entity);
    const fromAreas = new Set(areaOrder);
    const all = [
      ...areaOrder.map((entity) => found.find((c5) => c5.entity === entity)).filter(Boolean),
      ...found.filter((c5) => !fromAreas.has(c5.entity))
    ];
    const nested = new Set(found.flatMap((c5) => c5.children?.map((child) => child.entity) ?? []));
    const row = (c5) => {
      const item = items.find((i7) => i7.entity === c5.entity);
      const single = !fromAreas.has(c5.entity);
      const off = hidden.has(c5.entity);
      const edited = item && Object.keys(item).length > 1;
      const open = this.open === c5.entity && !off;
      const where = off ? this.text("editor.consumer_hidden") : c5.inside && nested.has(c5.entity) ? this.format("editor.consumer_inside", { name: all.find((o6) => o6.entity === c5.inside)?.name ?? c5.inside }) : c5.areaName ?? "";
      const watts2 = c5.power === null ? this.text("common.unavailable") : `${Math.round(c5.power * 10) / 10} W`;
      return b2`<div class="consumer ${off ? "off" : ""} ${open ? "open" : ""}">
                    <button class="pick" ?disabled=${off} @click=${() => this.open = open ? void 0 : c5.entity}>
                        <span class="icon"
                            ><ha-state-icon
                                .hass=${hass}
                                .stateObj=${hass.states[c5.switch ?? c5.entity]}
                                .icon=${c5.icon ?? (c5.switch ? void 0 : "mdi:flash")}
                            ></ha-state-icon
                        ></span>
                        <span class="text">
                            <b
                                >${c5.name}${edited ? b2`<span class="chip">${this.text("editor.consumer_edited")}</span>` : A}${single ? b2`<span class="chip single">${this.text("editor.consumer_single")}</span>` : A}</b
                            >
                            <small>${off ? where : [watts2, where].filter(Boolean).join(" \xB7 ")}</small>
                        </span>
                        ${off ? A : b2`<ha-icon class="chev" icon=${open ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon>`}
                    </button>
                    <button
                        class="eye"
                        title=${this.text(single ? "editor.consumer_remove" : off ? "editor.consumer_show" : "editor.consumer_hide")}
                        @click=${() => single ? this.removeConsumer(c5.entity) : this.hide(c5.entity, !off)}
                    >
                        <ha-icon icon=${single ? "mdi:delete-outline" : off ? "mdi:eye-off-outline" : "mdi:eye-outline"}></ha-icon>
                    </button>
                </div>
                ${open ? this.itemForm(c5.entity, item, c5.name, single) : A}`;
    };
    return b2`<div class="consumers">
            <div class="heading">${this.text("editor.consumers")}<span>${all.length - hidden.size} / ${all.length}</span></div>
            ${all.length ? all.map(row) : b2`<div class="none">${this.text("editor.consumers_none")}</div>`}
            <ha-form
                class="add"
                .hass=${hass}
                .data=${{}}
                .schema=${[{ name: "add", selector: { entity: { filter: POWER } } }]}
                .computeLabel=${() => this.text("editor.consumer_add")}
                @value-changed=${(event) => this.add(event.detail.value.add)}
            ></ha-form>
        </div>`;
  }
  /** A consumer's settings, its switches shown at their defaults when not set. */
  itemForm(entity, item, shown, single) {
    return b2`<div class="item-form">
            <ha-form
                .hass=${this.hass}
                .data=${{ toggle: true, alerts: true, always_on: false, ...item }}
                .schema=${ITEM_SCHEMA}
                .computeLabel=${(entry) => this.text(`editor.item_${entry.name}`)}
                .computeHelper=${(entry) => entry.name === "name" && !item?.name ? this.format("editor.item_name_default", { name: shown }) : this.helper(`item_${entry.name}`)}
                @value-changed=${(event) => this.setItem({ ...event.detail.value, entity })}
            ></ha-form>
            ${item && Object.keys(item).length > 1 ? b2`<button class="reset" @click=${() => this.setItem({ entity }, !single)}>
                          <ha-icon icon="mdi:restore"></ha-icon>${this.text("editor.consumer_reset")}
                      </button>` : A}
        </div>`;
  }
  /** Writes a consumer's settings, or with `drop` takes its entry out, as an area brings it anyway. */
  setItem(item, drop = false) {
    const entries = (this.config.entities ?? []).filter((entry) => (typeof entry === "string" ? entry : entry.entity) !== item.entity);
    const { entity, ...settings } = item;
    this.commit({ ...this.config, entities: drop ? entries : [...entries, { entity, ...settings }] }, entity, !drop);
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
    const known = (this.config.entities ?? []).some((entry) => (typeof entry === "string" ? entry : entry.entity) === entity);
    this.commit({ ...this.config, entities: known ? this.config.entities : [...this.config.entities ?? [], entity] });
  }
  valueChanged(event) {
    this.commit({ ...event.detail.value, entities: this.config.entities, exclude: this.config.exclude }, void 0, true);
  }
  /** Tidies a configuration and hands it to Home Assistant, keeping the order of a consumer whose entry was rewritten. */
  commit(value, rewritten, typed = false) {
    if (rewritten) {
      const before = (this.config.entities ?? []).findIndex(
        (entry) => (typeof entry === "string" ? entry : entry.entity) === rewritten
      );
      const entries = [...value.entities ?? []];
      const now = entries.findIndex((entry) => (typeof entry === "string" ? entry : entry.entity) === rewritten);
      if (before >= 0 && now >= 0 && before !== now) entries.splice(before, 0, entries.splice(now, 1)[0]);
      value = { ...value, entities: entries };
    }
    const config = tidyScrollIndicator(tidyRowStep({ ...value }), DEFAULT_SCROLL_INDICATOR);
    const empty = (value2) => value2 === void 0 || value2 === null || String(value2) === "" || Array.isArray(value2) && value2.length === 0;
    config.entities = (config.entities ?? []).map((entry) => typeof entry === "string" ? { entity: entry } : entry).filter((item) => Boolean(item?.entity)).map((item) => {
      const defaultItem = { toggle: true, always_on: false, alerts: true };
      const kept = Object.fromEntries(
        Object.entries(item).filter(([key, value2]) => !empty(value2) && defaultItem[key] !== value2)
      );
      return Object.keys(kept).length === 1 ? kept.entity : kept;
    });
    const defaults = { show: "all", sort: "power", row_style: "bar", rooms: "none", extras_position: "below" };
    for (const [key, value2] of Object.entries(defaults)) {
      if (config[key] === value2) delete config[key];
    }
    if (config.show !== "top" || config.count === DEFAULT_TOP_COUNT) delete config.count;
    if (config.idle_below === DEFAULT_IDLE_BELOW) delete config.idle_below;
    if (config.alert_types?.length === 3) delete config.alert_types;
    if (config.extras_position !== "tabs") delete config.default_tab;
    for (const key of ["group_by_area", "toggles", "chart", "baseline_always_on"]) {
      if (config[key] === false) delete config[key];
    }
    if (config.title == null) delete config.title;
    for (const key of ["areas", "entities", "exclude", "house_total", "extras", "chart_max"]) {
      if (empty(config[key])) delete config[key];
    }
    this.config = config;
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.send(), TYPING_MS);
    else this.send();
  }
  send() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  format(key, values) {
    return Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, value), this.text(key));
  }
  text(key) {
    return translate(this.language(), key);
  }
  helper(name) {
    const key = `editor.${name}_helper`;
    const helper = translate(this.language(), key);
    return helper === key ? void 0 : helper;
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
PowerConsumersCardEditor.styles = i`
        .consumers {
            margin: 16px 0;
        }
        .heading {
            display: flex;
            justify-content: space-between;
            font-weight: 500;
            margin-bottom: 6px;
        }
        .heading span,
        .none {
            color: var(--secondary-text-color);
            font-weight: 400;
        }
        .consumer {
            display: flex;
            align-items: center;
            border-radius: 8px;
        }
        .consumer.open {
            background: var(--secondary-background-color);
            border-radius: 8px 8px 0 0;
        }
        .consumer.off .pick {
            opacity: 0.45;
        }
        .consumer.off b {
            text-decoration: line-through;
        }
        button {
            font: inherit;
            color: inherit;
            background: none;
            border: 0;
            cursor: pointer;
        }
        .pick {
            flex: 1;
            min-width: 0;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 6px;
            text-align: left;
            border-radius: 8px;
        }
        .pick:disabled {
            cursor: default;
        }
        .consumer:not(.open) .pick:not(:disabled):hover {
            background: var(--secondary-background-color);
        }
        .icon {
            flex: none;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            background: var(--secondary-background-color);
            color: var(--state-icon-color);
            --mdc-icon-size: 18px;
            /* The icon's own line box, deep in its shadow root, would set it a pixel low in the circle. */
            line-height: 0;
        }
        .text {
            flex: 1;
            min-width: 0;
            display: flex;
            flex-direction: column;
        }
        .text b {
            font-weight: 500;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .text small {
            color: var(--secondary-text-color);
            font-size: 12px;
        }
        .chip {
            margin-left: 6px;
            padding: 1px 7px;
            border-radius: 999px;
            font-size: 11px;
            font-weight: 400;
            background: color-mix(in srgb, var(--primary-color) 20%, transparent);
            color: var(--primary-color);
        }
        .chip.single {
            background: color-mix(in srgb, var(--warning-color, #ffa600) 20%, transparent);
            color: var(--warning-color, #ffa600);
        }
        .chev,
        .eye {
            color: var(--secondary-text-color);
        }
        .eye {
            flex: none;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: grid;
            place-items: center;
        }
        .eye:hover {
            background: var(--secondary-background-color);
            color: var(--primary-text-color);
        }
        .item-form {
            background: var(--secondary-background-color);
            border-radius: 0 0 8px 8px;
            padding: 4px 12px 12px;
            margin-bottom: 6px;
        }
        .reset {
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
        .add {
            display: block;
            margin-top: 8px;
        }
    `;
__decorateClass([
  n4({ attribute: false })
], PowerConsumersCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], PowerConsumersCardEditor.prototype, "config", 2);
__decorateClass([
  r5()
], PowerConsumersCardEditor.prototype, "open", 2);
PowerConsumersCardEditor = __decorateClass([
  t3("power-consumers-card-editor")
], PowerConsumersCardEditor);

// src/side-scroll.ts
var DRAG_PX = 4;
var FADE_PX = 24;
var sideScrollStyles = i`
    .side-scroll {
        display: flex;
        flex-wrap: nowrap;
        overflow-x: auto;
        overflow-y: hidden;
        scrollbar-width: none;
        overscroll-behavior-x: contain;
    }
    .side-scroll::-webkit-scrollbar {
        display: none;
    }
    .side-scroll > * {
        flex: none;
    }
    .side-scroll.dragging {
        cursor: grabbing;
        user-select: none;
    }
    .side-scroll.fade-left {
        mask-image: linear-gradient(to right, transparent, #000 ${FADE_PX}px);
    }
    .side-scroll.fade-right {
        mask-image: linear-gradient(to left, transparent, #000 ${FADE_PX}px);
    }
    .side-scroll.fade-left.fade-right {
        mask-image: linear-gradient(to right, transparent, #000 ${FADE_PX}px, #000 calc(100% - ${FADE_PX}px), transparent);
    }
`;
function markSides(row) {
  const hidden = row.scrollWidth - row.clientWidth;
  row.classList.toggle("fade-left", hidden > 1 && row.scrollLeft > 1);
  row.classList.toggle("fade-right", hidden > 1 && hidden - row.scrollLeft > 1);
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
        row.classList.add("dragging");
      }
      row.scrollLeft = start.left - moved;
    });
    const end = () => {
      start = void 0;
      row.classList.remove("dragging");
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
console.info(
  `%c  POWER-CONSUMERS-CARD 
%c  ${CARD_VERSION}    `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
var registry = window;
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
  type: "power-consumers-card",
  name: translate(browserLanguage(), "common.name"),
  description: translate(browserLanguage(), "common.description"),
  documentationURL: "https://github.com/jesmak/power-consumers-card",
  preview: true
});
var HOUR_MS2 = 36e5;
var DAY_MS = 24 * HOUR_MS2;
var REFETCH_MS = 15 * 6e4;
var FETCH_DAYS = 8;
var EXTRAS = ["devices", "baseline", "share", "alerts"];
var NO_PROGRAM = ["off", "none", "unknown", "unavailable", "starting", "detecting...", ""];
var MINIMUM_PX = 44 + 19 + 40 + 26;
var ROW_PX2 = { bar: 63, blocks: 52 };
var CHART_PX = 56;
var TABS_PX = 37;
var px = (value) => parseFloat(value) || 0;
var chartGrid = (width, height, across) => w`${across.map((share) => w`<line class="grid" x1="0" x2=${width} y1=${share * height} y2=${share * height} />`)}${[
  0.25,
  0.5,
  0.75
].map((share) => w`<line class="grid" x1=${share * width} x2=${share * width} y1="0" y2=${height} />`)}`;
var CARD_PARTS = [".hd", ".hd-sub", ".chart", ".rooms", ".tabs", ".list"].map((part) => `:scope > ${part}`).join(", ");
var PowerConsumersCard = class extends i4 {
  constructor() {
    super();
    this.open = false;
    this.hours = /* @__PURE__ */ new Map();
    this.filled = 0;
    this.spare = 0;
    this.width = 0;
    this.sliding = false;
    this.tabsHeight = TABS_PX;
    this.fetchedFor = "";
    this.fetchedAt = 0;
    this.fetching = false;
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measureSoon());
    this.consumers = [];
    /** Whether a row names its area: not when the rows are grouped by area, filtered to one or all in the same. */
    this.showAreas = false;
    this.watched = [];
    this.hideTip = () => {
      for (const part of this.renderRoot.querySelectorAll("ha-card > .tip, ha-card > .marker")) part.hidden = true;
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
      if (event.propertyName !== "grid-template-rows" || !target.classList?.contains("fold")) return;
      window.clearTimeout(this.slideTimer);
      this.sliding = false;
    };
    new ScrollFade(
      this,
      () => this.heightStyle() ? this.renderRoot.querySelectorAll(".list") : [],
      () => scrollIndicator(this.config ?? {}, DEFAULT_SCROLL_INDICATOR)
    );
    new SideScroll(this, () => this.renderRoot.querySelectorAll(".side-scroll"));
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
    if (!config || config.areas !== void 0 && !Array.isArray(config.areas) || config.entities !== void 0 && !Array.isArray(config.entities) || config.exclude !== void 0 && !Array.isArray(config.exclude) || config.extras !== void 0 && !Array.isArray(config.extras)) {
      throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
    }
    const choices = [
      [config.show, ["all", "top", "fold", "none"]],
      [config.sort, ["power", "fixed"]],
      [config.row_style, ["bar", "blocks"]],
      [config.rooms, ["pills", "tiles", "none"]],
      [config.extras_position, ["below", "tabs"]],
      [config.default_tab, ["consumers", ...EXTRAS]]
    ];
    if (choices.some(([value, allowed]) => value != null && !allowed.includes(String(value)))) {
      throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
    }
    if (!validHeight(config)) throw new Error(translate(browserLanguage(), "common.invalid_height"));
    if (!validRowStep(config)) throw new Error(translate(browserLanguage(), "common.invalid_row_step"));
    if (!validScrollIndicator(config)) throw new Error(translate(browserLanguage(), "common.invalid_scroll_indicator"));
    this.config = { ...config };
  }
  getCardSize() {
    return heightCardSize(this.config ?? {}, 2 + Math.min(this.consumers.length, 8), this.minimumHeight());
  }
  getGridOptions() {
    return { columns: 12, min_columns: 9, rows: "auto", min_rows: gridMinRows(this.minimumHeight()) };
  }
  minimumHeight() {
    const tabs = this.config?.extras_position === "tabs" && (this.config.extras?.length ?? 0) > 0;
    return MINIMUM_PX + ROW_PX2[this.config?.row_style ?? "bar"] + (this.config?.chart ? CHART_PX : 0) + (tabs ? this.tabsHeight : 0);
  }
  connectedCallback() {
    super.connectedCallback();
    this.timer = window.setInterval(() => {
      if (hourStart(Date.now()) > this.fetchedAt || Date.now() - this.fetchedAt > REFETCH_MS) this.fetchedFor = "";
      this.requestUpdate();
    }, 6e4);
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    this.resizes?.disconnect();
    cancelAnimationFrame(this.frame ?? 0);
    window.clearTimeout(this.slideTimer);
    this.sliding = false;
  }
  shouldUpdate(changed) {
    if (changed.size > 1 || !changed.has("hass")) return true;
    const old = changed.get("hass");
    if (!old || !this.hass || old.entities !== this.hass.entities || old.areas !== this.hass.areas) return true;
    return this.watched.some((entity) => old.states[entity] !== this.hass.states[entity]) || !this.fetchedFor;
  }
  willUpdate() {
    if (!this.hass || !this.config) return;
    this.consumers = consumersOf(this.hass, this.config, (state) => deviceName(this.hass, state));
    const each = everyone(this.consumers);
    const extra = [this.config.house_total, ...each.flatMap((c5) => [c5.switch, c5.running, ...Object.values(c5.washdata ?? {})])].filter(
      Boolean
    );
    this.watched = [...each.map((c5) => c5.entity), ...extra];
    const ids = [...each.map((c5) => c5.entity), this.config.house_total].filter(Boolean).join(",");
    if (ids !== this.fetchedFor && !this.fetching) void this.fetchHours(ids);
    if (this.room && !this.consumers.some((c5) => c5.area === this.room)) this.room = void 0;
    this.showAreas = !this.config.group_by_area && !this.room && new Set(this.consumers.map((c5) => c5.area)).size > 1;
  }
  /** The recorder's hourly means of every consumer and the home's total for the last days, in watts. */
  async fetchHours(ids) {
    if (!this.hass || !ids) return;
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
    }
  }
  updated() {
    const card = this.renderRoot.querySelector("ha-card");
    if (card) this.resizes?.observe(card);
    this.measureSoon();
  }
  measureSoon() {
    cancelAnimationFrame(this.frame ?? 0);
    this.frame = requestAnimationFrame(() => this.fillRows());
  }
  /**
   * In a sections view whose rows are left automatic, the card takes the whole rows its content needs, or the half rows
   * with `row_step: half`, up to the limit of a card that grows up to one. The room left over goes to the chart, or with
   * no chart between the parts.
   */
  fillRows() {
    const card = this.renderRoot.querySelector("ha-card");
    if (!card || !card.clientWidth) return;
    const scale = drawnScale(card);
    const width = Math.round(card.getBoundingClientRect().width / scale);
    if (width !== this.width) this.width = width;
    const limit = fillLimit(this.config ?? {}, this.layout, this.minimumHeight());
    const held = !limit && Boolean(this.heightStyle());
    if (!limit && !held) {
      if (this.filled) this.filled = 0;
      if (this.spare) this.spare = 0;
      return;
    }
    const style = getComputedStyle(card);
    let content = px(style.borderTopWidth) + px(style.borderBottomWidth) + px(style.paddingTop) + px(style.paddingBottom);
    const parts = [...card.querySelectorAll(CARD_PARTS)];
    const tabs = card.querySelector(":scope > .tabs");
    const tabsHeight = tabs ? Math.ceil(tabs.getBoundingClientRect().height / scale + px(style.rowGap)) : TABS_PX;
    if (tabsHeight !== this.tabsHeight) this.tabsHeight = tabsHeight;
    for (const part of parts) {
      const partStyle = getComputedStyle(part);
      const inner = part.classList.contains("list") ? part.firstElementChild : null;
      const height = part.classList.contains("list") ? (inner?.getBoundingClientRect().height ?? 0) / scale + this.foldChange(part, scale) : part.classList.contains("chart") ? (
        // The chart has grown by the spare room given to it, which is no content of its own.
        part.getBoundingClientRect().height / scale - this.spare
      ) : part.getBoundingClientRect().height / scale;
      content += px(partStyle.marginTop) + height + px(partStyle.marginBottom);
    }
    content += Math.max(0, parts.length - 1) * px(style.rowGap);
    if (held) {
      const spare2 = heldSpare(card.getBoundingClientRect().height / scale, content);
      if (this.filled) this.filled = 0;
      if (spare2 !== this.spare) this.spare = spare2;
      return;
    }
    const filled = filledHeight(content, this.config ?? {}, limit);
    const spare = spareRoom(filled, content);
    if (filled !== this.filled) this.filled = filled;
    if (spare !== this.spare) this.spare = spare;
  }
  /**
   * How much the fold will still grow or shrink before its slide ends, so the card is on its rows as a slide begins. Shut,
   * it ends at nothing, open at its content's height.
   */
  foldChange(list, scale) {
    const fold = list.querySelector(".fold");
    if (!fold) return 0;
    const end = fold.classList.contains("open") ? fold.firstElementChild?.scrollHeight ?? 0 : 0;
    return end - fold.getBoundingClientRect().height / scale;
  }
  heightStyle() {
    return heightStyle(this.config ?? {}, this.layout, this.minimumHeight());
  }
  cardStyle() {
    const style = filledStyle(this.config ?? {}, this.layout, this.minimumHeight(), this.filled);
    return [style, this.spare ? `--pc-spare: ${this.spare}px` : ""].filter(Boolean).join("; ");
  }
  render() {
    if (!this.config || !this.hass) return A;
    const config = this.config;
    const now = Date.now();
    const all = this.consumers;
    const inRoom = this.room ? all.filter((c5) => c5.area === this.room) : all;
    const extras = (config.extras ?? []).filter((extra) => EXTRAS.includes(extra));
    const tabs = config.extras_position === "tabs" && extras.length > 0;
    const listed = config.show !== "none";
    const keys = [...listed ? ["list"] : [], ...tabs ? extras : []];
    const preset = config.default_tab === "consumers" ? "list" : config.default_tab;
    const tab = tabs ? [this.tab, preset].find((key) => key !== void 0 && keys.includes(key)) ?? keys[0] : "list";
    const house = config.house_total ? watts(this.hass.states[config.house_total]) : null;
    const held = Boolean(this.heightStyle());
    const roomsScroll = held && config.rooms === "tiles";
    const classes = [held && "held", config.chart && "charted", tabs && "tabbed", this.sliding && "sliding"].filter(Boolean).join(" ");
    return b2`<ha-card class=${classes} style=${this.cardStyle()} @transitionend=${this.slid}>
            ${this.header(all, house)} ${config.chart ? this.chart(inRoom, now) : A} ${roomsScroll ? A : this.rooms(all)}
            ${tabs ? b2`<div class="tabs side-scroll" role="tablist">
                          ${keys.map(
      (key) => b2`<button
                                      role="tab"
                                      aria-selected=${tab === key}
                                      class=${tab === key ? "on" : ""}
                                      @click=${() => this.tab = key}
                                  >
                                      ${this.text(key === "list" ? "common.consumers" : `extras.${key}`)}
                                  </button>`
    )}
                      </div>` : A}
            <div class="list">
                <div class="list-body">
                    ${roomsScroll ? this.rooms(all) : A}
                    ${tab === "list" ? listed ? this.list(inRoom, now) : A : b2`<div class="extra-tab">${this.extra(tab, all, now, house)}</div>`}
                    ${!tabs && extras.length ? b2`<div class="extras">
                                  ${extras.map(
      (extra) => b2`<div class="extra">
                                              <h3>${this.text(`extras.${extra}`)}</h3>
                                              ${this.extra(extra, all, now, house)}
                                          </div>`
    )}
                              </div>` : A}
                </div>
            </div>
            <div class="marker" hidden></div>
            <div class="tip" role="tooltip" hidden></div>
        </ha-card>`;
  }
  /**
   * The popup over a chart of the last 24 hours: the hour nearest the pointer, what was drawn in it by `lines`, and a
   * line down the chart at that hour with a dot on each of its lines, at `dots` down from the top as a share of its
   * height. A line's hours are its points, a row of blocks' hours its cells. Drawn by hand, not with the redraw of the
   * card, as it follows every movement of the mouse.
   */
  tip(event, lines, dots = () => [], cells = false) {
    const card = this.renderRoot.querySelector("ha-card");
    const tip = card?.querySelector(":scope > .tip");
    const marker = card?.querySelector(":scope > .marker");
    const chart = event.currentTarget;
    if (!card || !tip || !marker || event.pointerType === "touch") return;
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
      ...dots(index).map((y3, i7) => Object.assign(document.createElement("b"), { className: i7 ? "second" : "", style: `top: ${y3}` }))
    );
    marker.hidden = false;
    tip.replaceChildren(...lines(index).map((line) => Object.assign(document.createElement("div"), { textContent: line })));
    tip.hidden = false;
    const half = tip.offsetWidth / 2;
    tip.style.left = `${Math.min(cardBox.width - half - 4, Math.max(half + 4, x2))}px`;
    tip.style.top = `${box.top - cardBox.top - 6}px`;
  }
  /** An hour of the last 24 by its place, the last being the hour under way. */
  hourLabel(now, index) {
    return `${String(new Date(hourStart(now) - (23 - index) * HOUR_MS2).getHours()).padStart(2, "0")}:00`;
  }
  header(all, house) {
    const config = this.config;
    const total = totalPower(all);
    const active = all.filter((c5) => c5.power !== null && c5.power >= idleBelow(config)).length;
    const parts = [this.format(this.text("common.active"), { count: active })];
    if (house !== null && house > 0) {
      parts.push(this.format(this.text("common.home_share"), { home: this.power(house), share: Math.round(total / house * 100) }));
    }
    const status = parts.join(" \xB7 ");
    return b2`${config.title !== "" ? b2`<div class="hd">
                          <div class="hd-title" title=${config.title ?? this.text("common.title")}>
                              ${config.title ?? this.text("common.title")}
                          </div>
                          <div class="hd-total">${this.powerHtml(total)}</div>
                      </div>` : A}
            <div class="hd-sub" title=${status}>${status}</div>`;
  }
  /** The consumers' draw hour by hour over the last 24 hours, against the home's total when there is one. */
  chart(consumers, now) {
    const config = this.config;
    const sums = Array.from({ length: 24 }, () => 0);
    for (const consumer of consumers) {
      lastDay(this.hours.get(consumer.entity) ?? /* @__PURE__ */ new Map(), now, consumer.power).forEach((value, i7) => sums[i7] += value);
    }
    const house = config.house_total ? lastDay(this.hours.get(config.house_total) ?? /* @__PURE__ */ new Map(), now, watts(this.hass.states[config.house_total])) : void 0;
    const max = Math.max(1, ...sums, ...house ?? []);
    const points = (values) => values.map((v3, i7) => `${(i7 / 23 * 100).toFixed(2)},${(40 - v3 / max * 38).toFixed(2)}`).join(" ");
    const hourNow = new Date(now).getHours();
    const label = (back) => String((hourNow - back + 24) % 24).padStart(2, "0");
    return b2`<div class="chart">
            <div class="legend">
                <span><i class="mine"></i>${this.text("common.chart_consumers")}</span>
                ${house ? b2`<span><i class="home"></i>${this.text("common.chart_home")}</span>` : A}
            </div>
            <svg
                viewBox="0 0 100 40"
                preserveAspectRatio="none"
                aria-hidden="true"
                @pointermove=${(event) => this.tip(
      event,
      (i7) => [
        this.hourLabel(now, i7),
        `${this.text("common.chart_consumers")} ${this.power(sums[i7])}`,
        ...house ? [`${this.text("common.chart_home")} ${this.power(house[i7])}`] : []
      ],
      (i7) => [sums[i7], ...house ? [house[i7]] : []].map((v3) => `${(40 - v3 / max * 38) / 40 * 100}%`)
    )}
                @pointerleave=${this.hideTip}
            >
                ${chartGrid(100, 40, [0.25, 0.5, 0.75])}
                ${house ? w`<polyline class="home" points="0,40 ${points(house)} 100,40" />` : A}
                <polyline class="mine" points="0,40 ${points(sums)} 100,40" />
            </svg>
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
      return b2`<div class="rooms pills side-scroll">
                <button class=${this.room ? "" : "on"} @click=${() => this.room = void 0}>
                    ${this.text("common.all")}<b>${this.power(totalPower(all))}</b>
                </button>
                ${groups.map(
        (g2) => b2`<button class=${this.room === g2.area ? "on" : ""} @click=${() => pick(g2.area)}>
                            ${g2.name}<b>${this.power(totalPower(g2.consumers))}</b>
                        </button>`
      )}
            </div>`;
    }
    return b2`<div class="rooms tiles">
            ${groups.map((g2) => {
      const drawing = [...g2.consumers].filter((c5) => (c5.power ?? 0) >= 1).sort((a3, b3) => (b3.power ?? 0) - (a3.power ?? 0));
      return b2`<button class="tile ${this.room === g2.area ? "on" : ""}" @click=${() => pick(g2.area)}>
                    <span class="tile-name"><span title=${g2.name ?? ""}>${g2.name}</span><span>${g2.consumers.length}</span></span>
                    <span class="tile-power">${this.powerHtml(totalPower(g2.consumers))}</span>
                    <span class="stack"
                        >${drawing.map((c5, i7) => b2`<i style="flex: ${c5.power}; background: var(--pc-color-${i7 % 6})"></i>`)}</span
                    >
                </button>`;
    })}
        </div>`;
  }
  /** The rows: those shown, and the rest in a fold that slides open under them, behind the line that opens it. */
  list(consumers, now) {
    const config = this.config;
    if (!consumers.length) {
      return b2`<div class="list-in"><div class="empty">${this.text("common.no_consumers")}</div></div>`;
    }
    const ordered = sorted(consumers, config);
    const { shown, rest: rest2 } = split(ordered, config);
    const scale = Math.max(100, ...everyone(ordered).map((c5) => c5.power ?? 0));
    const withNested = (c5) => b2`${this.row(c5, scale, now)}${c5.children?.length ? this.nested(c5, scale, now) : A}`;
    const grouped = config.group_by_area && !this.room;
    const rows = (list) => grouped ? byArea(list).map(
      (g2) => b2`<div class="group">
                                  <span>${g2.name ?? this.text("common.no_area")}</span><span>${this.power(totalPower(g2.consumers))}</span>
                              </div>
                              ${c4(g2.consumers, (c5) => c5.entity, withNested)}`
    ) : c4(list, (c5) => c5.entity, withNested);
    if (!rest2.length) return b2`<div class="list-in">${rows(shown)}</div>`;
    const fold = config.show === "fold";
    const label = this.open ? this.text("common.show_less") : fold ? this.format(this.text("common.idle_count"), { count: rest2.length }) : this.format(this.text("common.show_all"), { count: ordered.length });
    return b2`<div class="list-in">
                ${rows(shown)}
                <div class="fold ${this.open ? "open" : ""}" ?inert=${!this.open}>
                    <div class="fold-in">${rows(rest2)}</div>
                </div>
            </div>
            <button class="rest ${fold ? "idle-line" : ""}" aria-expanded=${this.open} @click=${this.toggleRest}>
                <span class="rest-label"><ha-icon class="chev ${this.open ? "open" : ""}" icon="mdi:chevron-down"></ha-icon>${label}</span>
                ${fold && !this.open ? b2`<span>${this.format(this.text("common.idle_total"), { power: this.power(totalPower(rest2)) })}</span>` : A}
            </button>`;
  }
  /** The consumers measured inside another, under it one row each, and a row for what it draws besides them. */
  nested(outer, scale, now) {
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
      (c5) => this.row(c5, scale, now)
    )}
            ${this.row(others, scale, now, rest(dayOf(outer), inner.map(dayOf)))}
        </div>`;
  }
  row(consumer, scale, now, ownDay) {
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
    const iconState = switchState ?? this.hass.states[consumer.entity];
    const graph = config.row_style === "blocks" ? b2`<span
                      class="blocks"
                      @pointermove=${(event) => this.dayTip(event, day, now, 0, true)}
                      @pointerleave=${this.hideTip}
                      >${day.map((v3) => b2`<i style="background: ${this.heat(v3)}"></i>`)}</span
                  >` : b2`${this.spark(day, now, consumer.chartMax ?? config.chart_max)}<span class="bar"
                          ><i style="width: ${width}%"></i
                      ></span>`;
    const icon = b2`<ha-state-icon .hass=${this.hass} .stateObj=${iconState} .icon=${consumer.icon}></ha-state-icon>`;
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
    return b2`<div class="row ${kind}">
            ${button}
            <button class="main" @click=${() => this.moreInfo(consumer.entity)}>
                <span class="name" title=${consumer.name}>
                    ${consumer.name}${consumer.areaName && this.showAreas ? b2`<small>${consumer.areaName}</small>` : A}${power === null ? b2`<span class="badge err">${this.text("common.unavailable")}</span>` : A}
                </span>
                <span class="power">${power === null ? "\u2013" : this.powerHtml(power)}</span>
                <span class="graph ${config.row_style === "blocks" ? "" : "stacked"}">${graph}</span>
                <span class="energy">${this.energy(energy)}</span>
            </button>
            ${this.cycle(consumer)}
        </div>`;
  }
  /**
   * A WashData appliance's cycle while it runs: its program, or its state without one, the time left, the phase and
   * how far it has got.
   */
  cycle(consumer) {
    const wd = consumer.washdata;
    const states = this.hass.states;
    if (!wd?.running || states[wd.running]?.state !== "on") return A;
    const shown = (entity) => {
      const state = entity ? states[entity] : void 0;
      if (!state || ["unknown", "unavailable", ""].includes(state.state)) return void 0;
      return this.hass.formatEntityState?.(state) ?? state.state;
    };
    const program = wd.program ? states[wd.program]?.state : void 0;
    const title = (program && !NO_PROGRAM.includes(program) ? shown(wd.program) : void 0) ?? shown(wd.state);
    const number = (entity) => entity ? parseFloat(states[entity]?.state ?? "") : NaN;
    const minutes = number(wd.remaining);
    const known = Number.isFinite(minutes);
    const progress = known ? number(wd.progress) : NaN;
    const elapsed = number(wd.elapsed);
    const phase = shown(wd.phase);
    const side = known ? this.format(this.text("common.minutes_left"), { minutes: Math.round(minutes) }) : Number.isFinite(elapsed) ? this.format(this.text("common.minutes_running"), { minutes: Math.round(elapsed) }) : void 0;
    return b2`<button class="cycle" @click=${() => this.moreInfo(wd.state ?? wd.running)}>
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
  extra(extra, all, now, house) {
    if (extra === "devices") return this.devices(all);
    if (extra === "baseline") return this.baselineExtra(all, now);
    if (extra === "share") return this.shareExtra(all, now, house);
    return this.alerts(all, now);
  }
  /** The consumers given a running sensor, running first, each with how long it has run or stood. */
  devices(all) {
    const items = everyone(all).filter((c5) => c5.running && this.hass.states[c5.running]).map((c5) => ({ consumer: c5, state: this.hass.states[c5.running] })).sort((a3, b3) => Number(b3.state.state === "on") - Number(a3.state.state === "on"));
    if (!items.length) return b2`<div class="note">${this.text("extras.devices_none")}</div>`;
    return b2`${items.map(({ consumer, state }) => {
      const running = state.state === "on";
      return b2`<button class="device ${running ? "running" : ""}" @click=${() => this.moreInfo(consumer.running)}>
                <span class="icon"><ha-icon icon=${running ? "mdi:play-circle" : "mdi:stop-circle-outline"}></ha-icon></span>
                <span class="device-text">
                    <b>${consumer.name}</b>
                    <span
                        >${this.format(this.text(running ? "extras.running_since" : "extras.idle_since"), { time: this.since(state.last_changed) })}</span
                    >
                </span>
                ${consumer.power !== null ? b2`<span class="power">${this.powerHtml(consumer.power)}</span>` : A}
            </button>`;
    })}`;
  }
  /** What the consumers draw at night, those always on only when asked, and what that adds up to in a year. */
  baselineExtra(all, now) {
    const items = all.filter((c5) => this.config.baseline_always_on || !c5.alwaysOn).map((c5) => ({ consumer: c5, watts: baseline(this.hours.get(c5.entity) ?? /* @__PURE__ */ new Map(), now) })).filter((item) => item.watts !== void 0 && item.watts >= 0.5).sort((a3, b3) => b3.watts - a3.watts);
    if (!items.length) return b2`<div class="note">${this.text("extras.no_history")}</div>`;
    const total = items.reduce((sum, item) => sum + item.watts, 0);
    return b2`<div class="figure">
                <b>${this.powerHtml(total)}</b>
                <span>${this.format(this.text("extras.baseline_year"), { energy: this.energy(total * 8760 / 1e3) })}</span>
            </div>
            ${items.slice(0, 5).map((item) => b2`<div class="kv"><span>${item.consumer.name}</span><span>${this.power(item.watts)}</span></div>`)}`;
  }
  /** The consumers' energy over the last 24 hours as a share of the home's, the largest by name. */
  shareExtra(all, now, house) {
    const config = this.config;
    if (!config.house_total) return b2`<div class="note">${this.text("extras.share_needs_total")}</div>`;
    const home = lastDayEnergy(lastDay(this.hours.get(config.house_total) ?? /* @__PURE__ */ new Map(), now, house), now);
    if (home <= 0) return b2`<div class="note">${this.text("extras.no_history")}</div>`;
    const items = all.map((c5) => ({ consumer: c5, energy: lastDayEnergy(lastDay(this.hours.get(c5.entity) ?? /* @__PURE__ */ new Map(), now, c5.power), now) })).sort((a3, b3) => b3.energy - a3.energy);
    const mine = items.reduce((sum, item) => sum + item.energy, 0);
    const top = items.slice(0, 4);
    const others = mine - top.reduce((sum, item) => sum + item.energy, 0);
    return b2`<div class="figure">
                <b>${Math.round(mine / home * 100)} %</b>
                <span>${this.format(this.text("extras.share_of"), { mine: this.energy(mine), home: this.energy(home) })}</span>
            </div>
            <div class="share">
                ${top.map((item, i7) => b2`<i style="width: ${item.energy / home * 100}%; background: var(--pc-color-${i7})"></i>`)}
                <i style="width: ${others / home * 100}%; background: var(--pc-color-5)"></i>
            </div>
            <div class="legend">
                ${top.map((item, i7) => b2`<span><i style="background: var(--pc-color-${i7})"></i>${item.consumer.name}</span>`)}
                <span><i style="background: var(--pc-color-5)"></i>${this.text("extras.others")}</span>
            </div>`;
  }
  /**
   * What needs a look, of the kinds configured: consumers without a reading, and those whose last 24 hours used more or
   * less than the days before. A consumer whose alerts are turned off is left out.
   */
  alerts(all, now) {
    const types = this.config.alert_types ?? ["unavailable", "more", "less"];
    const items = [];
    for (const consumer of everyone(all).filter((c5) => c5.alerts)) {
      if (consumer.power === null) {
        if (types.includes("unavailable")) {
          items.push(
            b2`<button class="kv" @click=${() => this.moreInfo(consumer.entity)}>
                            <span class="kv-name"><ha-icon class="err" icon="mdi:alert-circle"></ha-icon>${consumer.name}</span
                            ><span class="err">${this.text("common.unavailable")}</span>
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
                    <span
                        >${this.format(this.text(up ? "extras.more_than_usual" : "extras.less_than_usual"), { percent: Math.round(Math.abs(ratio - 1) * 100) })}</span
                    >
                </button>`
      );
    }
    return items.length ? b2`${items}` : b2`<div class="note">${this.text("extras.nothing_stands_out")}</div>`;
  }
  /** The line of the last 24 hours, its top at the most drawn or at the consumer's soft maximum, whichever is higher. */
  spark(values, now, softMax = 0) {
    const max = Math.max(1, softMax, ...values);
    const points = values.map((v3, i7) => `${(i7 / 23 * 60).toFixed(1)},${(17 - v3 / max * 15).toFixed(1)}`).join(" ");
    return b2`<svg
            class="spark"
            viewBox="0 0 60 18"
            preserveAspectRatio="none"
            aria-hidden="true"
            @pointermove=${(event) => this.dayTip(event, values, now, max)}
            @pointerleave=${this.hideTip}
        >
            ${chartGrid(60, 18, [0.5])}
            ${w`<polyline class="fill" points="0,18 ${points} 60,18" /><polyline class="line" points=${points} />`}
        </svg>`;
  }
  /** An hour's colour in the blocks: none for nothing drawn, then the theme's accent, and warm from about 60 W up. */
  heat(value) {
    if (value < 1) return "var(--pc-block-empty)";
    const t6 = Math.min(1, Math.log10(value) / Math.log10(1500));
    return t6 < 0.55 ? `color-mix(in srgb, var(--pc-accent) ${Math.round((0.2 + t6 * 1.2) * 100)}%, transparent)` : `color-mix(in srgb, var(--pc-warm) ${Math.round(Math.min(1, 0.4 + (t6 - 0.55) * 1.4) * 100)}%, transparent)`;
  }
  /** A row's popup, with a dot on its line scaled to `max`, or with none on its blocks. */
  dayTip(event, day, now, max, cells = false) {
    this.tip(
      event,
      (i7) => [`${this.hourLabel(now, i7)} \xB7 ${this.power(day[i7])}`],
      (i7) => cells ? [] : [`${(17 - day[i7] / max * 15) / 18 * 100}%`],
      cells
    );
  }
  toggle(entity) {
    void this.hass.callService(entity.split(".")[0], "toggle", {}, { entity_id: entity });
  }
  moreInfo(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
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
  number(value, digits) {
    return new Intl.NumberFormat(this.language(), { maximumFractionDigits: digits }).format(value);
  }
  power(value) {
    return value >= 1e3 ? `${this.number(value / 1e3, 2)} kW` : `${this.number(value, value < 10 ? 1 : 0)} W`;
  }
  powerHtml(value) {
    return value >= 1e3 ? b2`${this.number(value / 1e3, 2)}<small class="unit">kW</small>` : b2`${this.number(value, value < 10 ? 1 : 0)}<small class="unit">W</small>`;
  }
  energy(kwh) {
    return kwh < 0.1 ? `${this.number(kwh * 1e3, 0)} Wh` : `${this.number(kwh, kwh < 10 ? 2 : kwh < 100 ? 1 : 0)} kWh`;
  }
  since(time) {
    const minutes = Math.max(0, Math.round((Date.now() - Date.parse(time)) / 6e4));
    const format = new Intl.RelativeTimeFormat(this.language(), { numeric: "auto" });
    if (minutes < 60) return format.format(-minutes, "minute");
    if (minutes < 48 * 60) return format.format(-Math.round(minutes / 60), "hour");
    return format.format(-Math.round(minutes / 1440), "day");
  }
  static get styles() {
    return [
      fadeStyles,
      sideScrollStyles,
      i`
                :host {
                    --pc-accent: var(--primary-color);
                    --pc-warm: var(--warning-color, #ffa600);
                    --pc-tile: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
                    --pc-block-empty: color-mix(in srgb, var(--secondary-text-color) 10%, transparent);
                    /* The charts' faint ground and edge, so a flat line still reads as a chart. */
                    --pc-chart-bg: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                    --pc-chart-border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
                    --pc-color-0: var(--primary-color);
                    --pc-color-1: var(--info-color, #a58bff);
                    --pc-color-2: var(--success-color, #43a047);
                    --pc-color-3: var(--warning-color, #ffa600);
                    --pc-color-4: var(--error-color, #db4437);
                    --pc-color-5: color-mix(in srgb, var(--secondary-text-color) 55%, transparent);
                }
                ha-card {
                    position: relative;
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    padding: 12px 12px 10px;
                    box-sizing: border-box;
                    transition: none;
                    container-type: inline-size;
                    justify-content: space-between;
                }
                ha-card.charted,
                ha-card.tabbed {
                    justify-content: flex-start;
                }
                /* Held, the list scrolls with a thin scrollbar, its room kept so the rows don't move when it shows. */
                ha-card.held .list {
                    flex: 1 1 0;
                    min-height: 0;
                    overflow-y: auto;
                    scrollbar-width: thin;
                    scrollbar-gutter: stable;
                }
                ha-card.held .list-body {
                    padding-right: 6px;
                }
                .list-body {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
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
                    font-weight: 500;
                }
                small.unit {
                    margin-left: 2px;
                }
                .hd {
                    display: flex;
                    align-items: baseline;
                    gap: 8px;
                    min-width: 0;
                }
                .hd-title {
                    flex: 1;
                    font-size: 16px;
                    font-weight: 600;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .hd-total {
                    font-size: 20px;
                    font-weight: 700;
                    white-space: nowrap;
                }
                .hd-total small {
                    font-size: 12px;
                    margin-left: 2px;
                }
                .hd-sub {
                    margin-top: -6px;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .tip {
                    position: absolute;
                    z-index: 2;
                    transform: translate(-50%, -100%);
                    pointer-events: none;
                    white-space: nowrap;
                    padding: 4px 8px;
                    border-radius: 6px;
                    font-size: 12px;
                    line-height: 1.4;
                    background: var(--card-background-color, #fff);
                    color: var(--primary-text-color);
                    border: var(--pc-chart-border);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
                }
                .tip[hidden],
                .marker[hidden] {
                    display: none;
                }
                /* The hovered hour's line down the chart and the dot on each of the chart's lines. */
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
                    background: var(--pc-accent);
                    box-shadow: 0 0 0 2px var(--card-background-color, #fff);
                }
                .marker b.second {
                    background: var(--secondary-text-color);
                }
                .chart svg {
                    display: block;
                    box-sizing: border-box;
                    background: var(--pc-chart-bg);
                    border: var(--pc-chart-border);
                    border-radius: 6px;
                    width: 100%;
                    height: calc(${CHART_PX - 28}px + var(--pc-spare, 0px));
                }
                /* A faint grid behind the lines, in the 24 hours' chart and each row's. */
                svg .grid {
                    stroke: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    stroke-width: 1;
                    vector-effect: non-scaling-stroke;
                }
                .chart polyline.mine {
                    fill: color-mix(in srgb, var(--pc-accent) 25%, transparent);
                    stroke: var(--pc-accent);
                    stroke-width: 1.5;
                    vector-effect: non-scaling-stroke;
                }
                .chart polyline.home {
                    fill: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    stroke: color-mix(in srgb, var(--secondary-text-color) 60%, transparent);
                    stroke-width: 1;
                    vector-effect: non-scaling-stroke;
                }
                .legend {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 4px 12px;
                    font-size: 11px;
                    color: var(--secondary-text-color);
                }
                .legend i {
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    border-radius: 2px;
                    margin-right: 5px;
                }
                .legend i.mine {
                    background: var(--pc-accent);
                }
                .legend i.home {
                    background: color-mix(in srgb, var(--secondary-text-color) 60%, transparent);
                }
                .axis {
                    display: flex;
                    justify-content: space-between;
                    font-size: 10px;
                    color: var(--secondary-text-color);
                    margin-top: 2px;
                }
                .chart .legend {
                    margin-bottom: 4px;
                }
                .pills {
                    gap: 6px;
                }
                .pills button {
                    flex: none;
                    font-size: 12px;
                    padding: 4px 10px;
                    border-radius: 999px;
                    background: var(--pc-tile);
                    color: var(--secondary-text-color);
                    white-space: nowrap;
                }
                .pills button b {
                    color: var(--primary-text-color);
                    margin-left: 4px;
                }
                .pills button.on,
                .pills button.on b {
                    color: var(--pc-accent);
                    background: color-mix(in srgb, var(--pc-accent) 18%, transparent);
                }
                .pills button.on b {
                    background: none;
                }
                .tiles {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
                    gap: 6px;
                }
                .tile {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                    padding: 8px 10px;
                    border-radius: 12px;
                    background: var(--pc-tile);
                    border: 1px solid transparent;
                }
                .tile.on {
                    border-color: var(--pc-accent);
                }
                .tile-name {
                    display: flex;
                    justify-content: space-between;
                    gap: 6px;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                    font-weight: 600;
                }
                .tile-name span:first-child {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .tile-power {
                    font-size: 17px;
                    font-weight: 700;
                }
                .tile-power small {
                    font-size: 11px;
                }
                .stack,
                .share {
                    display: flex;
                    height: 5px;
                    gap: 1px;
                    border-radius: 3px;
                    overflow: hidden;
                    background: rgba(0, 0, 0, 0.2);
                }
                .stack i,
                .share i {
                    display: block;
                    height: 100%;
                }
                .share {
                    height: 10px;
                    margin: 6px 0 4px;
                }
                /* The divider is drawn inside the row, as a row that scrolls sideways clips what hangs below it. */
                .tabs {
                    gap: 4px;
                    box-shadow: inset 0 -1px var(--divider-color);
                }
                /* The tabs share the width when they fit, and keep to their text and scroll when they don't. */
                .tabs.side-scroll > button {
                    flex: 1 0 auto;
                }
                .tabs button {
                    font-size: 13px;
                    padding: 6px 10px;
                    color: var(--secondary-text-color);
                    border-bottom: 2px solid transparent;
                }
                .tabs button.on {
                    color: var(--pc-accent);
                    border-color: var(--pc-accent);
                    font-weight: 600;
                }
                .group {
                    display: flex;
                    justify-content: space-between;
                    font-size: 11px;
                    font-weight: 700;
                    letter-spacing: 0.06em;
                    text-transform: uppercase;
                    color: var(--secondary-text-color);
                    margin: 8px 2px 2px;
                }
                .group:first-child {
                    margin-top: 0;
                }
                /* The consumers measured inside another, set in under it. */
                .nested {
                    margin-left: 22px;
                    padding-left: 8px;
                    border-left: 1px solid var(--divider-color);
                }
                .row {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 0 10px;
                    padding-left: 2px;
                }
                /* A WashData appliance's cycle, under the row's texts, past its icon. */
                /* It ends where the bar and the line do, short of the column of watts and energy, at least 5.2em of the 12 px energy wide, its 10 px gap and the row's 2 px padding. */
                .cycle {
                    flex: 1 0 100%;
                    box-sizing: border-box;
                    margin: 0 calc(5.2 * 12px + 12px) 6px 42px;
                    max-width: calc(100% - 42px - 5.2 * 12px - 12px);
                    padding: 6px 8px;
                    border-radius: 8px;
                    background: color-mix(in srgb, var(--pc-accent) 8%, transparent);
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                    font-size: 12px;
                }
                .cycle-top,
                .cycle-sub {
                    display: flex;
                    justify-content: space-between;
                    gap: 8px;
                }
                .cycle-top {
                    font-weight: 600;
                }
                .cycle-left {
                    color: var(--pc-accent);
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
                    background: var(--pc-tile);
                    overflow: hidden;
                }
                .cycle-bar i {
                    display: block;
                    height: 100%;
                    background: var(--pc-accent);
                }
                .row .main {
                    flex: 1;
                    min-width: 0;
                    display: grid;
                    grid-template-columns: minmax(0, 1fr) auto;
                    grid-template-areas: "name power" "graph energy";
                    gap: 2px 10px;
                    align-items: center;
                    padding: 6px 2px 6px 0;
                    border-radius: 10px;
                }
                .icon {
                    flex: none;
                    box-sizing: border-box;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    display: grid;
                    place-items: center;
                    background: var(--pc-tile);
                    color: var(--state-icon-color);
                    --mdc-icon-size: 18px;
                    /* The icon's own line box, deep in its shadow root, would set it a pixel low in the circle. */
                    line-height: 0;
                }
                .row.active .icon {
                    background: color-mix(in srgb, var(--pc-accent) 16%, transparent);
                    color: var(--pc-accent);
                }
                .row.hot .icon {
                    background: color-mix(in srgb, var(--pc-warm) 16%, transparent);
                    color: var(--pc-warm);
                }
                .row.na .icon {
                    background: color-mix(in srgb, var(--error-color) 14%, transparent);
                    color: var(--error-color);
                }
                /* The icon as the power button: green while the switch is on, the accent while it is off, faded without one. */
                .row .power-button.on {
                    background: color-mix(in srgb, var(--success-color, #43a047) 20%, transparent);
                    color: var(--success-color, #43a047);
                }
                .row .power-button.off {
                    background: color-mix(in srgb, var(--pc-accent) 16%, transparent);
                    color: var(--pc-accent);
                }
                /* One that can't be turned keeps its state in its icon alone, on a plain circle, so a tinted circle means a button. */
                .row .power-button.fixed {
                    background: color-mix(in srgb, var(--secondary-text-color) 20%, transparent);
                    cursor: default;
                }
                .name {
                    grid-area: name;
                    font-size: 14px;
                    font-weight: 600;
                    overflow-wrap: break-word;
                }
                /* Held to a height, the card keeps its texts to one line, so its height depends on its width alone. */
                ha-card.held .name {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .name small {
                    font-size: 12px;
                    margin-left: 6px;
                }
                .badge {
                    font-size: 11px;
                    font-weight: 700;
                    padding: 1px 6px;
                    border-radius: 999px;
                    margin-left: 6px;
                }
                .badge.err {
                    color: var(--error-color);
                    background: color-mix(in srgb, var(--error-color) 14%, transparent);
                }
                .power {
                    grid-area: power;
                    font-size: 15px;
                    font-weight: 700;
                    text-align: right;
                    font-variant-numeric: tabular-nums;
                    white-space: nowrap;
                }
                .power small {
                    font-size: 11px;
                    margin-left: 2px;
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
                    /* As wide as the widest usual figure, so every row's bar and line end at the same place. */
                    min-width: 5.2em;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                    text-align: right;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }
                .bar {
                    flex: 1;
                    height: 4px;
                    border-radius: 2px;
                    background: var(--pc-tile);
                    overflow: hidden;
                }
                .bar i {
                    display: block;
                    height: 100%;
                    border-radius: 2px;
                    background: var(--pc-accent);
                }
                .row.hot .bar i {
                    background: var(--pc-warm);
                }
                /* With a bar, the 24 hours' line takes the graph's whole width and the bar goes under it. */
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
                    background: var(--pc-chart-bg);
                    border: var(--pc-chart-border);
                    border-radius: 4px;
                }
                .spark .fill {
                    fill: color-mix(in srgb, var(--pc-accent) 12%, transparent);
                }
                .spark .line {
                    fill: none;
                    stroke: var(--pc-accent);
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
                }
                .rest {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    padding: 8px 10px;
                    border-radius: 10px;
                    font-size: 13px;
                    line-height: 18px;
                    color: var(--pc-accent);
                }
                .rest.idle-line {
                    justify-content: space-between;
                    background: var(--pc-tile);
                    color: var(--secondary-text-color);
                }
                .rest-label {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                }
                .chev {
                    --mdc-icon-size: 18px;
                    display: flex;
                    transition: transform var(--ha-animation-duration-normal, 250ms) ease;
                }
                .chev.open {
                    transform: rotate(180deg);
                }
                .fold {
                    display: grid;
                    grid-template-rows: 0fr;
                    min-width: 0;
                    transition: grid-template-rows var(--ha-animation-duration-normal, 250ms) ease;
                }
                .fold.open {
                    grid-template-rows: 1fr;
                }
                .fold-in {
                    min-height: 0;
                    overflow: hidden;
                }
                /* The rows the card fills change along with a slide, not on ha-card's own timing. */
                ha-card.sliding {
                    transition: min-height var(--ha-animation-duration-normal, 250ms) ease;
                }
                @media (prefers-reduced-motion: reduce) {
                    .fold,
                    .chev,
                    ha-card.sliding {
                        transition: none;
                    }
                }
                .empty,
                .note {
                    color: var(--secondary-text-color);
                    font-size: 13px;
                    padding: 6px 2px;
                }
                .extras {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }
                .extra {
                    border-top: 1px solid var(--divider-color);
                    padding-top: 8px;
                }
                .extra h3 {
                    margin: 0 0 4px;
                    font-size: 11px;
                    font-weight: 700;
                    letter-spacing: 0.06em;
                    text-transform: uppercase;
                    color: var(--secondary-text-color);
                }
                .kv {
                    display: flex;
                    justify-content: space-between;
                    gap: 8px;
                    box-sizing: border-box;
                    width: 100%;
                    padding: 4px 2px;
                    font-size: 13px;
                }
                .kv span:last-child {
                    font-weight: 600;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }
                .kv-name {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    min-width: 0;
                    text-align: left;
                }
                .kv ha-icon {
                    --mdc-icon-size: 16px;
                    display: flex;
                    flex: none;
                }
                .err {
                    color: var(--error-color);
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
                }
                .figure b small {
                    font-size: 12px;
                }
                .figure span {
                    color: var(--secondary-text-color);
                    font-size: 12px;
                }
                .device {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    box-sizing: border-box;
                    width: 100%;
                    padding: 2px;
                }
                /* Running reads green like a switch that is on, stopped dimmed, as nothing here can be turned. */
                .device .icon {
                    color: var(--secondary-text-color);
                }
                .device.running .icon {
                    background: color-mix(in srgb, var(--success-color, #43a047) 20%, transparent);
                    color: var(--success-color, #43a047);
                }
                .device-text {
                    flex: 1;
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }
                .device-text b {
                    font-size: 14px;
                    color: var(--primary-text-color);
                }
                /* A card under 280 px wide (254 of content, less its padding and border) drops the 24 hours' line and the area beside the name, for the name's room. */
                @container (max-width: 254px) {
                    .spark,
                    .name small {
                        display: none;
                    }
                    /* The name gets the row's width beside the icon, the watts and the energy go under it and the bar under them. */
                    .row .main {
                        grid-template-columns: auto minmax(0, 1fr);
                        grid-template-areas: "name name" "power energy" "graph graph";
                    }
                    .row .power,
                    .row .energy {
                        text-align: left;
                    }
                    .cycle {
                        margin-right: 0;
                        max-width: calc(100% - 42px);
                    }
                }
                button:focus-visible {
                    outline: 2px solid var(--pc-accent);
                    outline-offset: -2px;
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
], PowerConsumersCard.prototype, "filled", 2);
__decorateClass([
  r5()
], PowerConsumersCard.prototype, "spare", 2);
__decorateClass([
  r5()
], PowerConsumersCard.prototype, "width", 2);
__decorateClass([
  r5()
], PowerConsumersCard.prototype, "sliding", 2);
__decorateClass([
  r5()
], PowerConsumersCard.prototype, "tabsHeight", 2);
PowerConsumersCard = __decorateClass([
  t3("power-consumers-card")
], PowerConsumersCard);
export {
  PowerConsumersCard
};
