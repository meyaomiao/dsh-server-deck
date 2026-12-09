window.__ModuleLoader__.load({ id: "dsh-server-deck", factory: (require) => {
var module = { exports: {} };
var exports = module.exports;
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/.pnpm/@xterm+xterm@5.5.0/node_modules/@xterm/xterm/lib/xterm.js
var require_xterm = __commonJS({
  "node_modules/.pnpm/@xterm+xterm@5.5.0/node_modules/@xterm/xterm/lib/xterm.js"(exports, module2) {
    !(function(e, t) {
      if ("object" == typeof exports && "object" == typeof module2) module2.exports = t();
      else if ("function" == typeof define && define.amd) define([], t);
      else {
        var i = t();
        for (var s in i) ("object" == typeof exports ? exports : e)[s] = i[s];
      }
    })(globalThis, (() => (() => {
      "use strict";
      var e = { 4567: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.AccessibilityManager = void 0;
        const n = i2(9042), o = i2(9924), a = i2(844), h = i2(4725), c = i2(2585), l = i2(3656);
        let d = t2.AccessibilityManager = class extends a.Disposable {
          constructor(e3, t3, i3, s3) {
            super(), this._terminal = e3, this._coreBrowserService = i3, this._renderService = s3, this._rowColumns = /* @__PURE__ */ new WeakMap(), this._liveRegionLineCount = 0, this._charsToConsume = [], this._charsToAnnounce = "", this._accessibilityContainer = this._coreBrowserService.mainDocument.createElement("div"), this._accessibilityContainer.classList.add("xterm-accessibility"), this._rowContainer = this._coreBrowserService.mainDocument.createElement("div"), this._rowContainer.setAttribute("role", "list"), this._rowContainer.classList.add("xterm-accessibility-tree"), this._rowElements = [];
            for (let e4 = 0; e4 < this._terminal.rows; e4++) this._rowElements[e4] = this._createAccessibilityTreeNode(), this._rowContainer.appendChild(this._rowElements[e4]);
            if (this._topBoundaryFocusListener = (e4) => this._handleBoundaryFocus(e4, 0), this._bottomBoundaryFocusListener = (e4) => this._handleBoundaryFocus(e4, 1), this._rowElements[0].addEventListener("focus", this._topBoundaryFocusListener), this._rowElements[this._rowElements.length - 1].addEventListener("focus", this._bottomBoundaryFocusListener), this._refreshRowsDimensions(), this._accessibilityContainer.appendChild(this._rowContainer), this._liveRegion = this._coreBrowserService.mainDocument.createElement("div"), this._liveRegion.classList.add("live-region"), this._liveRegion.setAttribute("aria-live", "assertive"), this._accessibilityContainer.appendChild(this._liveRegion), this._liveRegionDebouncer = this.register(new o.TimeBasedDebouncer(this._renderRows.bind(this))), !this._terminal.element) throw new Error("Cannot enable accessibility before Terminal.open");
            this._terminal.element.insertAdjacentElement("afterbegin", this._accessibilityContainer), this.register(this._terminal.onResize(((e4) => this._handleResize(e4.rows)))), this.register(this._terminal.onRender(((e4) => this._refreshRows(e4.start, e4.end)))), this.register(this._terminal.onScroll((() => this._refreshRows()))), this.register(this._terminal.onA11yChar(((e4) => this._handleChar(e4)))), this.register(this._terminal.onLineFeed((() => this._handleChar("\n")))), this.register(this._terminal.onA11yTab(((e4) => this._handleTab(e4)))), this.register(this._terminal.onKey(((e4) => this._handleKey(e4.key)))), this.register(this._terminal.onBlur((() => this._clearLiveRegion()))), this.register(this._renderService.onDimensionsChange((() => this._refreshRowsDimensions()))), this.register((0, l.addDisposableDomListener)(document, "selectionchange", (() => this._handleSelectionChange()))), this.register(this._coreBrowserService.onDprChange((() => this._refreshRowsDimensions()))), this._refreshRows(), this.register((0, a.toDisposable)((() => {
              this._accessibilityContainer.remove(), this._rowElements.length = 0;
            })));
          }
          _handleTab(e3) {
            for (let t3 = 0; t3 < e3; t3++) this._handleChar(" ");
          }
          _handleChar(e3) {
            this._liveRegionLineCount < 21 && (this._charsToConsume.length > 0 ? this._charsToConsume.shift() !== e3 && (this._charsToAnnounce += e3) : this._charsToAnnounce += e3, "\n" === e3 && (this._liveRegionLineCount++, 21 === this._liveRegionLineCount && (this._liveRegion.textContent += n.tooMuchOutput)));
          }
          _clearLiveRegion() {
            this._liveRegion.textContent = "", this._liveRegionLineCount = 0;
          }
          _handleKey(e3) {
            this._clearLiveRegion(), /\p{Control}/u.test(e3) || this._charsToConsume.push(e3);
          }
          _refreshRows(e3, t3) {
            this._liveRegionDebouncer.refresh(e3, t3, this._terminal.rows);
          }
          _renderRows(e3, t3) {
            const i3 = this._terminal.buffer, s3 = i3.lines.length.toString();
            for (let r2 = e3; r2 <= t3; r2++) {
              const e4 = i3.lines.get(i3.ydisp + r2), t4 = [], n2 = e4?.translateToString(true, void 0, void 0, t4) || "", o2 = (i3.ydisp + r2 + 1).toString(), a2 = this._rowElements[r2];
              a2 && (0 === n2.length ? (a2.innerText = "\xA0", this._rowColumns.set(a2, [0, 1])) : (a2.textContent = n2, this._rowColumns.set(a2, t4)), a2.setAttribute("aria-posinset", o2), a2.setAttribute("aria-setsize", s3));
            }
            this._announceCharacters();
          }
          _announceCharacters() {
            0 !== this._charsToAnnounce.length && (this._liveRegion.textContent += this._charsToAnnounce, this._charsToAnnounce = "");
          }
          _handleBoundaryFocus(e3, t3) {
            const i3 = e3.target, s3 = this._rowElements[0 === t3 ? 1 : this._rowElements.length - 2];
            if (i3.getAttribute("aria-posinset") === (0 === t3 ? "1" : `${this._terminal.buffer.lines.length}`)) return;
            if (e3.relatedTarget !== s3) return;
            let r2, n2;
            if (0 === t3 ? (r2 = i3, n2 = this._rowElements.pop(), this._rowContainer.removeChild(n2)) : (r2 = this._rowElements.shift(), n2 = i3, this._rowContainer.removeChild(r2)), r2.removeEventListener("focus", this._topBoundaryFocusListener), n2.removeEventListener("focus", this._bottomBoundaryFocusListener), 0 === t3) {
              const e4 = this._createAccessibilityTreeNode();
              this._rowElements.unshift(e4), this._rowContainer.insertAdjacentElement("afterbegin", e4);
            } else {
              const e4 = this._createAccessibilityTreeNode();
              this._rowElements.push(e4), this._rowContainer.appendChild(e4);
            }
            this._rowElements[0].addEventListener("focus", this._topBoundaryFocusListener), this._rowElements[this._rowElements.length - 1].addEventListener("focus", this._bottomBoundaryFocusListener), this._terminal.scrollLines(0 === t3 ? -1 : 1), this._rowElements[0 === t3 ? 1 : this._rowElements.length - 2].focus(), e3.preventDefault(), e3.stopImmediatePropagation();
          }
          _handleSelectionChange() {
            if (0 === this._rowElements.length) return;
            const e3 = document.getSelection();
            if (!e3) return;
            if (e3.isCollapsed) return void (this._rowContainer.contains(e3.anchorNode) && this._terminal.clearSelection());
            if (!e3.anchorNode || !e3.focusNode) return void console.error("anchorNode and/or focusNode are null");
            let t3 = { node: e3.anchorNode, offset: e3.anchorOffset }, i3 = { node: e3.focusNode, offset: e3.focusOffset };
            if ((t3.node.compareDocumentPosition(i3.node) & Node.DOCUMENT_POSITION_PRECEDING || t3.node === i3.node && t3.offset > i3.offset) && ([t3, i3] = [i3, t3]), t3.node.compareDocumentPosition(this._rowElements[0]) & (Node.DOCUMENT_POSITION_CONTAINED_BY | Node.DOCUMENT_POSITION_FOLLOWING) && (t3 = { node: this._rowElements[0].childNodes[0], offset: 0 }), !this._rowContainer.contains(t3.node)) return;
            const s3 = this._rowElements.slice(-1)[0];
            if (i3.node.compareDocumentPosition(s3) & (Node.DOCUMENT_POSITION_CONTAINED_BY | Node.DOCUMENT_POSITION_PRECEDING) && (i3 = { node: s3, offset: s3.textContent?.length ?? 0 }), !this._rowContainer.contains(i3.node)) return;
            const r2 = ({ node: e4, offset: t4 }) => {
              const i4 = e4 instanceof Text ? e4.parentNode : e4;
              let s4 = parseInt(i4?.getAttribute("aria-posinset"), 10) - 1;
              if (isNaN(s4)) return console.warn("row is invalid. Race condition?"), null;
              const r3 = this._rowColumns.get(i4);
              if (!r3) return console.warn("columns is null. Race condition?"), null;
              let n3 = t4 < r3.length ? r3[t4] : r3.slice(-1)[0] + 1;
              return n3 >= this._terminal.cols && (++s4, n3 = 0), { row: s4, column: n3 };
            }, n2 = r2(t3), o2 = r2(i3);
            if (n2 && o2) {
              if (n2.row > o2.row || n2.row === o2.row && n2.column >= o2.column) throw new Error("invalid range");
              this._terminal.select(n2.column, n2.row, (o2.row - n2.row) * this._terminal.cols - n2.column + o2.column);
            }
          }
          _handleResize(e3) {
            this._rowElements[this._rowElements.length - 1].removeEventListener("focus", this._bottomBoundaryFocusListener);
            for (let e4 = this._rowContainer.children.length; e4 < this._terminal.rows; e4++) this._rowElements[e4] = this._createAccessibilityTreeNode(), this._rowContainer.appendChild(this._rowElements[e4]);
            for (; this._rowElements.length > e3; ) this._rowContainer.removeChild(this._rowElements.pop());
            this._rowElements[this._rowElements.length - 1].addEventListener("focus", this._bottomBoundaryFocusListener), this._refreshRowsDimensions();
          }
          _createAccessibilityTreeNode() {
            const e3 = this._coreBrowserService.mainDocument.createElement("div");
            return e3.setAttribute("role", "listitem"), e3.tabIndex = -1, this._refreshRowDimensions(e3), e3;
          }
          _refreshRowsDimensions() {
            if (this._renderService.dimensions.css.cell.height) {
              this._accessibilityContainer.style.width = `${this._renderService.dimensions.css.canvas.width}px`, this._rowElements.length !== this._terminal.rows && this._handleResize(this._terminal.rows);
              for (let e3 = 0; e3 < this._terminal.rows; e3++) this._refreshRowDimensions(this._rowElements[e3]);
            }
          }
          _refreshRowDimensions(e3) {
            e3.style.height = `${this._renderService.dimensions.css.cell.height}px`;
          }
        };
        t2.AccessibilityManager = d = s2([r(1, c.IInstantiationService), r(2, h.ICoreBrowserService), r(3, h.IRenderService)], d);
      }, 3614: (e2, t2) => {
        function i2(e3) {
          return e3.replace(/\r?\n/g, "\r");
        }
        function s2(e3, t3) {
          return t3 ? "\x1B[200~" + e3 + "\x1B[201~" : e3;
        }
        function r(e3, t3, r2, n2) {
          e3 = s2(e3 = i2(e3), r2.decPrivateModes.bracketedPasteMode && true !== n2.rawOptions.ignoreBracketedPasteMode), r2.triggerDataEvent(e3, true), t3.value = "";
        }
        function n(e3, t3, i3) {
          const s3 = i3.getBoundingClientRect(), r2 = e3.clientX - s3.left - 10, n2 = e3.clientY - s3.top - 10;
          t3.style.width = "20px", t3.style.height = "20px", t3.style.left = `${r2}px`, t3.style.top = `${n2}px`, t3.style.zIndex = "1000", t3.focus();
        }
        Object.defineProperty(t2, "__esModule", { value: true }), t2.rightClickHandler = t2.moveTextAreaUnderMouseCursor = t2.paste = t2.handlePasteEvent = t2.copyHandler = t2.bracketTextForPaste = t2.prepareTextForTerminal = void 0, t2.prepareTextForTerminal = i2, t2.bracketTextForPaste = s2, t2.copyHandler = function(e3, t3) {
          e3.clipboardData && e3.clipboardData.setData("text/plain", t3.selectionText), e3.preventDefault();
        }, t2.handlePasteEvent = function(e3, t3, i3, s3) {
          e3.stopPropagation(), e3.clipboardData && r(e3.clipboardData.getData("text/plain"), t3, i3, s3);
        }, t2.paste = r, t2.moveTextAreaUnderMouseCursor = n, t2.rightClickHandler = function(e3, t3, i3, s3, r2) {
          n(e3, t3, i3), r2 && s3.rightClickSelect(e3), t3.value = s3.selectionText, t3.select();
        };
      }, 7239: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.ColorContrastCache = void 0;
        const s2 = i2(1505);
        t2.ColorContrastCache = class {
          constructor() {
            this._color = new s2.TwoKeyMap(), this._css = new s2.TwoKeyMap();
          }
          setCss(e3, t3, i3) {
            this._css.set(e3, t3, i3);
          }
          getCss(e3, t3) {
            return this._css.get(e3, t3);
          }
          setColor(e3, t3, i3) {
            this._color.set(e3, t3, i3);
          }
          getColor(e3, t3) {
            return this._color.get(e3, t3);
          }
          clear() {
            this._color.clear(), this._css.clear();
          }
        };
      }, 3656: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.addDisposableDomListener = void 0, t2.addDisposableDomListener = function(e3, t3, i2, s2) {
          e3.addEventListener(t3, i2, s2);
          let r = false;
          return { dispose: () => {
            r || (r = true, e3.removeEventListener(t3, i2, s2));
          } };
        };
      }, 3551: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.Linkifier = void 0;
        const n = i2(3656), o = i2(8460), a = i2(844), h = i2(2585), c = i2(4725);
        let l = t2.Linkifier = class extends a.Disposable {
          get currentLink() {
            return this._currentLink;
          }
          constructor(e3, t3, i3, s3, r2) {
            super(), this._element = e3, this._mouseService = t3, this._renderService = i3, this._bufferService = s3, this._linkProviderService = r2, this._linkCacheDisposables = [], this._isMouseOut = true, this._wasResized = false, this._activeLine = -1, this._onShowLinkUnderline = this.register(new o.EventEmitter()), this.onShowLinkUnderline = this._onShowLinkUnderline.event, this._onHideLinkUnderline = this.register(new o.EventEmitter()), this.onHideLinkUnderline = this._onHideLinkUnderline.event, this.register((0, a.getDisposeArrayDisposable)(this._linkCacheDisposables)), this.register((0, a.toDisposable)((() => {
              this._lastMouseEvent = void 0, this._activeProviderReplies?.clear();
            }))), this.register(this._bufferService.onResize((() => {
              this._clearCurrentLink(), this._wasResized = true;
            }))), this.register((0, n.addDisposableDomListener)(this._element, "mouseleave", (() => {
              this._isMouseOut = true, this._clearCurrentLink();
            }))), this.register((0, n.addDisposableDomListener)(this._element, "mousemove", this._handleMouseMove.bind(this))), this.register((0, n.addDisposableDomListener)(this._element, "mousedown", this._handleMouseDown.bind(this))), this.register((0, n.addDisposableDomListener)(this._element, "mouseup", this._handleMouseUp.bind(this)));
          }
          _handleMouseMove(e3) {
            this._lastMouseEvent = e3;
            const t3 = this._positionFromMouseEvent(e3, this._element, this._mouseService);
            if (!t3) return;
            this._isMouseOut = false;
            const i3 = e3.composedPath();
            for (let e4 = 0; e4 < i3.length; e4++) {
              const t4 = i3[e4];
              if (t4.classList.contains("xterm")) break;
              if (t4.classList.contains("xterm-hover")) return;
            }
            this._lastBufferCell && t3.x === this._lastBufferCell.x && t3.y === this._lastBufferCell.y || (this._handleHover(t3), this._lastBufferCell = t3);
          }
          _handleHover(e3) {
            if (this._activeLine !== e3.y || this._wasResized) return this._clearCurrentLink(), this._askForLink(e3, false), void (this._wasResized = false);
            this._currentLink && this._linkAtPosition(this._currentLink.link, e3) || (this._clearCurrentLink(), this._askForLink(e3, true));
          }
          _askForLink(e3, t3) {
            this._activeProviderReplies && t3 || (this._activeProviderReplies?.forEach(((e4) => {
              e4?.forEach(((e5) => {
                e5.link.dispose && e5.link.dispose();
              }));
            })), this._activeProviderReplies = /* @__PURE__ */ new Map(), this._activeLine = e3.y);
            let i3 = false;
            for (const [s3, r2] of this._linkProviderService.linkProviders.entries()) if (t3) {
              const t4 = this._activeProviderReplies?.get(s3);
              t4 && (i3 = this._checkLinkProviderResult(s3, e3, i3));
            } else r2.provideLinks(e3.y, ((t4) => {
              if (this._isMouseOut) return;
              const r3 = t4?.map(((e4) => ({ link: e4 })));
              this._activeProviderReplies?.set(s3, r3), i3 = this._checkLinkProviderResult(s3, e3, i3), this._activeProviderReplies?.size === this._linkProviderService.linkProviders.length && this._removeIntersectingLinks(e3.y, this._activeProviderReplies);
            }));
          }
          _removeIntersectingLinks(e3, t3) {
            const i3 = /* @__PURE__ */ new Set();
            for (let s3 = 0; s3 < t3.size; s3++) {
              const r2 = t3.get(s3);
              if (r2) for (let t4 = 0; t4 < r2.length; t4++) {
                const s4 = r2[t4], n2 = s4.link.range.start.y < e3 ? 0 : s4.link.range.start.x, o2 = s4.link.range.end.y > e3 ? this._bufferService.cols : s4.link.range.end.x;
                for (let e4 = n2; e4 <= o2; e4++) {
                  if (i3.has(e4)) {
                    r2.splice(t4--, 1);
                    break;
                  }
                  i3.add(e4);
                }
              }
            }
          }
          _checkLinkProviderResult(e3, t3, i3) {
            if (!this._activeProviderReplies) return i3;
            const s3 = this._activeProviderReplies.get(e3);
            let r2 = false;
            for (let t4 = 0; t4 < e3; t4++) this._activeProviderReplies.has(t4) && !this._activeProviderReplies.get(t4) || (r2 = true);
            if (!r2 && s3) {
              const e4 = s3.find(((e5) => this._linkAtPosition(e5.link, t3)));
              e4 && (i3 = true, this._handleNewLink(e4));
            }
            if (this._activeProviderReplies.size === this._linkProviderService.linkProviders.length && !i3) for (let e4 = 0; e4 < this._activeProviderReplies.size; e4++) {
              const s4 = this._activeProviderReplies.get(e4)?.find(((e5) => this._linkAtPosition(e5.link, t3)));
              if (s4) {
                i3 = true, this._handleNewLink(s4);
                break;
              }
            }
            return i3;
          }
          _handleMouseDown() {
            this._mouseDownLink = this._currentLink;
          }
          _handleMouseUp(e3) {
            if (!this._currentLink) return;
            const t3 = this._positionFromMouseEvent(e3, this._element, this._mouseService);
            t3 && this._mouseDownLink === this._currentLink && this._linkAtPosition(this._currentLink.link, t3) && this._currentLink.link.activate(e3, this._currentLink.link.text);
          }
          _clearCurrentLink(e3, t3) {
            this._currentLink && this._lastMouseEvent && (!e3 || !t3 || this._currentLink.link.range.start.y >= e3 && this._currentLink.link.range.end.y <= t3) && (this._linkLeave(this._element, this._currentLink.link, this._lastMouseEvent), this._currentLink = void 0, (0, a.disposeArray)(this._linkCacheDisposables));
          }
          _handleNewLink(e3) {
            if (!this._lastMouseEvent) return;
            const t3 = this._positionFromMouseEvent(this._lastMouseEvent, this._element, this._mouseService);
            t3 && this._linkAtPosition(e3.link, t3) && (this._currentLink = e3, this._currentLink.state = { decorations: { underline: void 0 === e3.link.decorations || e3.link.decorations.underline, pointerCursor: void 0 === e3.link.decorations || e3.link.decorations.pointerCursor }, isHovered: true }, this._linkHover(this._element, e3.link, this._lastMouseEvent), e3.link.decorations = {}, Object.defineProperties(e3.link.decorations, { pointerCursor: { get: () => this._currentLink?.state?.decorations.pointerCursor, set: (e4) => {
              this._currentLink?.state && this._currentLink.state.decorations.pointerCursor !== e4 && (this._currentLink.state.decorations.pointerCursor = e4, this._currentLink.state.isHovered && this._element.classList.toggle("xterm-cursor-pointer", e4));
            } }, underline: { get: () => this._currentLink?.state?.decorations.underline, set: (t4) => {
              this._currentLink?.state && this._currentLink?.state?.decorations.underline !== t4 && (this._currentLink.state.decorations.underline = t4, this._currentLink.state.isHovered && this._fireUnderlineEvent(e3.link, t4));
            } } }), this._linkCacheDisposables.push(this._renderService.onRenderedViewportChange(((e4) => {
              if (!this._currentLink) return;
              const t4 = 0 === e4.start ? 0 : e4.start + 1 + this._bufferService.buffer.ydisp, i3 = this._bufferService.buffer.ydisp + 1 + e4.end;
              if (this._currentLink.link.range.start.y >= t4 && this._currentLink.link.range.end.y <= i3 && (this._clearCurrentLink(t4, i3), this._lastMouseEvent)) {
                const e5 = this._positionFromMouseEvent(this._lastMouseEvent, this._element, this._mouseService);
                e5 && this._askForLink(e5, false);
              }
            }))));
          }
          _linkHover(e3, t3, i3) {
            this._currentLink?.state && (this._currentLink.state.isHovered = true, this._currentLink.state.decorations.underline && this._fireUnderlineEvent(t3, true), this._currentLink.state.decorations.pointerCursor && e3.classList.add("xterm-cursor-pointer")), t3.hover && t3.hover(i3, t3.text);
          }
          _fireUnderlineEvent(e3, t3) {
            const i3 = e3.range, s3 = this._bufferService.buffer.ydisp, r2 = this._createLinkUnderlineEvent(i3.start.x - 1, i3.start.y - s3 - 1, i3.end.x, i3.end.y - s3 - 1, void 0);
            (t3 ? this._onShowLinkUnderline : this._onHideLinkUnderline).fire(r2);
          }
          _linkLeave(e3, t3, i3) {
            this._currentLink?.state && (this._currentLink.state.isHovered = false, this._currentLink.state.decorations.underline && this._fireUnderlineEvent(t3, false), this._currentLink.state.decorations.pointerCursor && e3.classList.remove("xterm-cursor-pointer")), t3.leave && t3.leave(i3, t3.text);
          }
          _linkAtPosition(e3, t3) {
            const i3 = e3.range.start.y * this._bufferService.cols + e3.range.start.x, s3 = e3.range.end.y * this._bufferService.cols + e3.range.end.x, r2 = t3.y * this._bufferService.cols + t3.x;
            return i3 <= r2 && r2 <= s3;
          }
          _positionFromMouseEvent(e3, t3, i3) {
            const s3 = i3.getCoords(e3, t3, this._bufferService.cols, this._bufferService.rows);
            if (s3) return { x: s3[0], y: s3[1] + this._bufferService.buffer.ydisp };
          }
          _createLinkUnderlineEvent(e3, t3, i3, s3, r2) {
            return { x1: e3, y1: t3, x2: i3, y2: s3, cols: this._bufferService.cols, fg: r2 };
          }
        };
        t2.Linkifier = l = s2([r(1, c.IMouseService), r(2, c.IRenderService), r(3, h.IBufferService), r(4, c.ILinkProviderService)], l);
      }, 9042: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.tooMuchOutput = t2.promptLabel = void 0, t2.promptLabel = "Terminal input", t2.tooMuchOutput = "Too much output to announce, navigate to rows manually to read";
      }, 3730: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.OscLinkProvider = void 0;
        const n = i2(511), o = i2(2585);
        let a = t2.OscLinkProvider = class {
          constructor(e3, t3, i3) {
            this._bufferService = e3, this._optionsService = t3, this._oscLinkService = i3;
          }
          provideLinks(e3, t3) {
            const i3 = this._bufferService.buffer.lines.get(e3 - 1);
            if (!i3) return void t3(void 0);
            const s3 = [], r2 = this._optionsService.rawOptions.linkHandler, o2 = new n.CellData(), a2 = i3.getTrimmedLength();
            let c = -1, l = -1, d = false;
            for (let t4 = 0; t4 < a2; t4++) if (-1 !== l || i3.hasContent(t4)) {
              if (i3.loadCell(t4, o2), o2.hasExtendedAttrs() && o2.extended.urlId) {
                if (-1 === l) {
                  l = t4, c = o2.extended.urlId;
                  continue;
                }
                d = o2.extended.urlId !== c;
              } else -1 !== l && (d = true);
              if (d || -1 !== l && t4 === a2 - 1) {
                const i4 = this._oscLinkService.getLinkData(c)?.uri;
                if (i4) {
                  const n2 = { start: { x: l + 1, y: e3 }, end: { x: t4 + (d || t4 !== a2 - 1 ? 0 : 1), y: e3 } };
                  let o3 = false;
                  if (!r2?.allowNonHttpProtocols) try {
                    const e4 = new URL(i4);
                    ["http:", "https:"].includes(e4.protocol) || (o3 = true);
                  } catch (e4) {
                    o3 = true;
                  }
                  o3 || s3.push({ text: i4, range: n2, activate: (e4, t5) => r2 ? r2.activate(e4, t5, n2) : h(0, t5), hover: (e4, t5) => r2?.hover?.(e4, t5, n2), leave: (e4, t5) => r2?.leave?.(e4, t5, n2) });
                }
                d = false, o2.hasExtendedAttrs() && o2.extended.urlId ? (l = t4, c = o2.extended.urlId) : (l = -1, c = -1);
              }
            }
            t3(s3);
          }
        };
        function h(e3, t3) {
          if (confirm(`Do you want to navigate to ${t3}?

WARNING: This link could potentially be dangerous`)) {
            const e4 = window.open();
            if (e4) {
              try {
                e4.opener = null;
              } catch {
              }
              e4.location.href = t3;
            } else console.warn("Opening link blocked as opener could not be cleared");
          }
        }
        t2.OscLinkProvider = a = s2([r(0, o.IBufferService), r(1, o.IOptionsService), r(2, o.IOscLinkService)], a);
      }, 6193: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.RenderDebouncer = void 0, t2.RenderDebouncer = class {
          constructor(e3, t3) {
            this._renderCallback = e3, this._coreBrowserService = t3, this._refreshCallbacks = [];
          }
          dispose() {
            this._animationFrame && (this._coreBrowserService.window.cancelAnimationFrame(this._animationFrame), this._animationFrame = void 0);
          }
          addRefreshCallback(e3) {
            return this._refreshCallbacks.push(e3), this._animationFrame || (this._animationFrame = this._coreBrowserService.window.requestAnimationFrame((() => this._innerRefresh()))), this._animationFrame;
          }
          refresh(e3, t3, i2) {
            this._rowCount = i2, e3 = void 0 !== e3 ? e3 : 0, t3 = void 0 !== t3 ? t3 : this._rowCount - 1, this._rowStart = void 0 !== this._rowStart ? Math.min(this._rowStart, e3) : e3, this._rowEnd = void 0 !== this._rowEnd ? Math.max(this._rowEnd, t3) : t3, this._animationFrame || (this._animationFrame = this._coreBrowserService.window.requestAnimationFrame((() => this._innerRefresh())));
          }
          _innerRefresh() {
            if (this._animationFrame = void 0, void 0 === this._rowStart || void 0 === this._rowEnd || void 0 === this._rowCount) return void this._runRefreshCallbacks();
            const e3 = Math.max(this._rowStart, 0), t3 = Math.min(this._rowEnd, this._rowCount - 1);
            this._rowStart = void 0, this._rowEnd = void 0, this._renderCallback(e3, t3), this._runRefreshCallbacks();
          }
          _runRefreshCallbacks() {
            for (const e3 of this._refreshCallbacks) e3(0);
            this._refreshCallbacks = [];
          }
        };
      }, 3236: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.Terminal = void 0;
        const s2 = i2(3614), r = i2(3656), n = i2(3551), o = i2(9042), a = i2(3730), h = i2(1680), c = i2(3107), l = i2(5744), d = i2(2950), _ = i2(1296), u = i2(428), f = i2(4269), v = i2(5114), p = i2(8934), g = i2(3230), m = i2(9312), S = i2(4725), C = i2(6731), b = i2(8055), w = i2(8969), y = i2(8460), E = i2(844), k = i2(6114), L = i2(8437), D = i2(2584), R = i2(7399), x = i2(5941), A = i2(9074), B = i2(2585), T = i2(5435), M = i2(4567), O = i2(779);
        class P extends w.CoreTerminal {
          get onFocus() {
            return this._onFocus.event;
          }
          get onBlur() {
            return this._onBlur.event;
          }
          get onA11yChar() {
            return this._onA11yCharEmitter.event;
          }
          get onA11yTab() {
            return this._onA11yTabEmitter.event;
          }
          get onWillOpen() {
            return this._onWillOpen.event;
          }
          constructor(e3 = {}) {
            super(e3), this.browser = k, this._keyDownHandled = false, this._keyDownSeen = false, this._keyPressHandled = false, this._unprocessedDeadKey = false, this._accessibilityManager = this.register(new E.MutableDisposable()), this._onCursorMove = this.register(new y.EventEmitter()), this.onCursorMove = this._onCursorMove.event, this._onKey = this.register(new y.EventEmitter()), this.onKey = this._onKey.event, this._onRender = this.register(new y.EventEmitter()), this.onRender = this._onRender.event, this._onSelectionChange = this.register(new y.EventEmitter()), this.onSelectionChange = this._onSelectionChange.event, this._onTitleChange = this.register(new y.EventEmitter()), this.onTitleChange = this._onTitleChange.event, this._onBell = this.register(new y.EventEmitter()), this.onBell = this._onBell.event, this._onFocus = this.register(new y.EventEmitter()), this._onBlur = this.register(new y.EventEmitter()), this._onA11yCharEmitter = this.register(new y.EventEmitter()), this._onA11yTabEmitter = this.register(new y.EventEmitter()), this._onWillOpen = this.register(new y.EventEmitter()), this._setup(), this._decorationService = this._instantiationService.createInstance(A.DecorationService), this._instantiationService.setService(B.IDecorationService, this._decorationService), this._linkProviderService = this._instantiationService.createInstance(O.LinkProviderService), this._instantiationService.setService(S.ILinkProviderService, this._linkProviderService), this._linkProviderService.registerLinkProvider(this._instantiationService.createInstance(a.OscLinkProvider)), this.register(this._inputHandler.onRequestBell((() => this._onBell.fire()))), this.register(this._inputHandler.onRequestRefreshRows(((e4, t3) => this.refresh(e4, t3)))), this.register(this._inputHandler.onRequestSendFocus((() => this._reportFocus()))), this.register(this._inputHandler.onRequestReset((() => this.reset()))), this.register(this._inputHandler.onRequestWindowsOptionsReport(((e4) => this._reportWindowsOptions(e4)))), this.register(this._inputHandler.onColor(((e4) => this._handleColorEvent(e4)))), this.register((0, y.forwardEvent)(this._inputHandler.onCursorMove, this._onCursorMove)), this.register((0, y.forwardEvent)(this._inputHandler.onTitleChange, this._onTitleChange)), this.register((0, y.forwardEvent)(this._inputHandler.onA11yChar, this._onA11yCharEmitter)), this.register((0, y.forwardEvent)(this._inputHandler.onA11yTab, this._onA11yTabEmitter)), this.register(this._bufferService.onResize(((e4) => this._afterResize(e4.cols, e4.rows)))), this.register((0, E.toDisposable)((() => {
              this._customKeyEventHandler = void 0, this.element?.parentNode?.removeChild(this.element);
            })));
          }
          _handleColorEvent(e3) {
            if (this._themeService) for (const t3 of e3) {
              let e4, i3 = "";
              switch (t3.index) {
                case 256:
                  e4 = "foreground", i3 = "10";
                  break;
                case 257:
                  e4 = "background", i3 = "11";
                  break;
                case 258:
                  e4 = "cursor", i3 = "12";
                  break;
                default:
                  e4 = "ansi", i3 = "4;" + t3.index;
              }
              switch (t3.type) {
                case 0:
                  const s3 = b.color.toColorRGB("ansi" === e4 ? this._themeService.colors.ansi[t3.index] : this._themeService.colors[e4]);
                  this.coreService.triggerDataEvent(`${D.C0.ESC}]${i3};${(0, x.toRgbString)(s3)}${D.C1_ESCAPED.ST}`);
                  break;
                case 1:
                  if ("ansi" === e4) this._themeService.modifyColors(((e5) => e5.ansi[t3.index] = b.channels.toColor(...t3.color)));
                  else {
                    const i4 = e4;
                    this._themeService.modifyColors(((e5) => e5[i4] = b.channels.toColor(...t3.color)));
                  }
                  break;
                case 2:
                  this._themeService.restoreColor(t3.index);
              }
            }
          }
          _setup() {
            super._setup(), this._customKeyEventHandler = void 0;
          }
          get buffer() {
            return this.buffers.active;
          }
          focus() {
            this.textarea && this.textarea.focus({ preventScroll: true });
          }
          _handleScreenReaderModeOptionChange(e3) {
            e3 ? !this._accessibilityManager.value && this._renderService && (this._accessibilityManager.value = this._instantiationService.createInstance(M.AccessibilityManager, this)) : this._accessibilityManager.clear();
          }
          _handleTextAreaFocus(e3) {
            this.coreService.decPrivateModes.sendFocus && this.coreService.triggerDataEvent(D.C0.ESC + "[I"), this.element.classList.add("focus"), this._showCursor(), this._onFocus.fire();
          }
          blur() {
            return this.textarea?.blur();
          }
          _handleTextAreaBlur() {
            this.textarea.value = "", this.refresh(this.buffer.y, this.buffer.y), this.coreService.decPrivateModes.sendFocus && this.coreService.triggerDataEvent(D.C0.ESC + "[O"), this.element.classList.remove("focus"), this._onBlur.fire();
          }
          _syncTextArea() {
            if (!this.textarea || !this.buffer.isCursorInViewport || this._compositionHelper.isComposing || !this._renderService) return;
            const e3 = this.buffer.ybase + this.buffer.y, t3 = this.buffer.lines.get(e3);
            if (!t3) return;
            const i3 = Math.min(this.buffer.x, this.cols - 1), s3 = this._renderService.dimensions.css.cell.height, r2 = t3.getWidth(i3), n2 = this._renderService.dimensions.css.cell.width * r2, o2 = this.buffer.y * this._renderService.dimensions.css.cell.height, a2 = i3 * this._renderService.dimensions.css.cell.width;
            this.textarea.style.left = a2 + "px", this.textarea.style.top = o2 + "px", this.textarea.style.width = n2 + "px", this.textarea.style.height = s3 + "px", this.textarea.style.lineHeight = s3 + "px", this.textarea.style.zIndex = "-5";
          }
          _initGlobal() {
            this._bindKeys(), this.register((0, r.addDisposableDomListener)(this.element, "copy", ((e4) => {
              this.hasSelection() && (0, s2.copyHandler)(e4, this._selectionService);
            })));
            const e3 = (e4) => (0, s2.handlePasteEvent)(e4, this.textarea, this.coreService, this.optionsService);
            this.register((0, r.addDisposableDomListener)(this.textarea, "paste", e3)), this.register((0, r.addDisposableDomListener)(this.element, "paste", e3)), k.isFirefox ? this.register((0, r.addDisposableDomListener)(this.element, "mousedown", ((e4) => {
              2 === e4.button && (0, s2.rightClickHandler)(e4, this.textarea, this.screenElement, this._selectionService, this.options.rightClickSelectsWord);
            }))) : this.register((0, r.addDisposableDomListener)(this.element, "contextmenu", ((e4) => {
              (0, s2.rightClickHandler)(e4, this.textarea, this.screenElement, this._selectionService, this.options.rightClickSelectsWord);
            }))), k.isLinux && this.register((0, r.addDisposableDomListener)(this.element, "auxclick", ((e4) => {
              1 === e4.button && (0, s2.moveTextAreaUnderMouseCursor)(e4, this.textarea, this.screenElement);
            })));
          }
          _bindKeys() {
            this.register((0, r.addDisposableDomListener)(this.textarea, "keyup", ((e3) => this._keyUp(e3)), true)), this.register((0, r.addDisposableDomListener)(this.textarea, "keydown", ((e3) => this._keyDown(e3)), true)), this.register((0, r.addDisposableDomListener)(this.textarea, "keypress", ((e3) => this._keyPress(e3)), true)), this.register((0, r.addDisposableDomListener)(this.textarea, "compositionstart", (() => this._compositionHelper.compositionstart()))), this.register((0, r.addDisposableDomListener)(this.textarea, "compositionupdate", ((e3) => this._compositionHelper.compositionupdate(e3)))), this.register((0, r.addDisposableDomListener)(this.textarea, "compositionend", (() => this._compositionHelper.compositionend()))), this.register((0, r.addDisposableDomListener)(this.textarea, "input", ((e3) => this._inputEvent(e3)), true)), this.register(this.onRender((() => this._compositionHelper.updateCompositionElements())));
          }
          open(e3) {
            if (!e3) throw new Error("Terminal requires a parent element.");
            if (e3.isConnected || this._logService.debug("Terminal.open was called on an element that was not attached to the DOM"), this.element?.ownerDocument.defaultView && this._coreBrowserService) return void (this.element.ownerDocument.defaultView !== this._coreBrowserService.window && (this._coreBrowserService.window = this.element.ownerDocument.defaultView));
            this._document = e3.ownerDocument, this.options.documentOverride && this.options.documentOverride instanceof Document && (this._document = this.optionsService.rawOptions.documentOverride), this.element = this._document.createElement("div"), this.element.dir = "ltr", this.element.classList.add("terminal"), this.element.classList.add("xterm"), e3.appendChild(this.element);
            const t3 = this._document.createDocumentFragment();
            this._viewportElement = this._document.createElement("div"), this._viewportElement.classList.add("xterm-viewport"), t3.appendChild(this._viewportElement), this._viewportScrollArea = this._document.createElement("div"), this._viewportScrollArea.classList.add("xterm-scroll-area"), this._viewportElement.appendChild(this._viewportScrollArea), this.screenElement = this._document.createElement("div"), this.screenElement.classList.add("xterm-screen"), this.register((0, r.addDisposableDomListener)(this.screenElement, "mousemove", ((e4) => this.updateCursorStyle(e4)))), this._helperContainer = this._document.createElement("div"), this._helperContainer.classList.add("xterm-helpers"), this.screenElement.appendChild(this._helperContainer), t3.appendChild(this.screenElement), this.textarea = this._document.createElement("textarea"), this.textarea.classList.add("xterm-helper-textarea"), this.textarea.setAttribute("aria-label", o.promptLabel), k.isChromeOS || this.textarea.setAttribute("aria-multiline", "false"), this.textarea.setAttribute("autocorrect", "off"), this.textarea.setAttribute("autocapitalize", "off"), this.textarea.setAttribute("spellcheck", "false"), this.textarea.tabIndex = 0, this._coreBrowserService = this.register(this._instantiationService.createInstance(v.CoreBrowserService, this.textarea, e3.ownerDocument.defaultView ?? window, this._document ?? "undefined" != typeof window ? window.document : null)), this._instantiationService.setService(S.ICoreBrowserService, this._coreBrowserService), this.register((0, r.addDisposableDomListener)(this.textarea, "focus", ((e4) => this._handleTextAreaFocus(e4)))), this.register((0, r.addDisposableDomListener)(this.textarea, "blur", (() => this._handleTextAreaBlur()))), this._helperContainer.appendChild(this.textarea), this._charSizeService = this._instantiationService.createInstance(u.CharSizeService, this._document, this._helperContainer), this._instantiationService.setService(S.ICharSizeService, this._charSizeService), this._themeService = this._instantiationService.createInstance(C.ThemeService), this._instantiationService.setService(S.IThemeService, this._themeService), this._characterJoinerService = this._instantiationService.createInstance(f.CharacterJoinerService), this._instantiationService.setService(S.ICharacterJoinerService, this._characterJoinerService), this._renderService = this.register(this._instantiationService.createInstance(g.RenderService, this.rows, this.screenElement)), this._instantiationService.setService(S.IRenderService, this._renderService), this.register(this._renderService.onRenderedViewportChange(((e4) => this._onRender.fire(e4)))), this.onResize(((e4) => this._renderService.resize(e4.cols, e4.rows))), this._compositionView = this._document.createElement("div"), this._compositionView.classList.add("composition-view"), this._compositionHelper = this._instantiationService.createInstance(d.CompositionHelper, this.textarea, this._compositionView), this._helperContainer.appendChild(this._compositionView), this._mouseService = this._instantiationService.createInstance(p.MouseService), this._instantiationService.setService(S.IMouseService, this._mouseService), this.linkifier = this.register(this._instantiationService.createInstance(n.Linkifier, this.screenElement)), this.element.appendChild(t3);
            try {
              this._onWillOpen.fire(this.element);
            } catch {
            }
            this._renderService.hasRenderer() || this._renderService.setRenderer(this._createRenderer()), this.viewport = this._instantiationService.createInstance(h.Viewport, this._viewportElement, this._viewportScrollArea), this.viewport.onRequestScrollLines(((e4) => this.scrollLines(e4.amount, e4.suppressScrollEvent, 1))), this.register(this._inputHandler.onRequestSyncScrollBar((() => this.viewport.syncScrollArea()))), this.register(this.viewport), this.register(this.onCursorMove((() => {
              this._renderService.handleCursorMove(), this._syncTextArea();
            }))), this.register(this.onResize((() => this._renderService.handleResize(this.cols, this.rows)))), this.register(this.onBlur((() => this._renderService.handleBlur()))), this.register(this.onFocus((() => this._renderService.handleFocus()))), this.register(this._renderService.onDimensionsChange((() => this.viewport.syncScrollArea()))), this._selectionService = this.register(this._instantiationService.createInstance(m.SelectionService, this.element, this.screenElement, this.linkifier)), this._instantiationService.setService(S.ISelectionService, this._selectionService), this.register(this._selectionService.onRequestScrollLines(((e4) => this.scrollLines(e4.amount, e4.suppressScrollEvent)))), this.register(this._selectionService.onSelectionChange((() => this._onSelectionChange.fire()))), this.register(this._selectionService.onRequestRedraw(((e4) => this._renderService.handleSelectionChanged(e4.start, e4.end, e4.columnSelectMode)))), this.register(this._selectionService.onLinuxMouseSelection(((e4) => {
              this.textarea.value = e4, this.textarea.focus(), this.textarea.select();
            }))), this.register(this._onScroll.event(((e4) => {
              this.viewport.syncScrollArea(), this._selectionService.refresh();
            }))), this.register((0, r.addDisposableDomListener)(this._viewportElement, "scroll", (() => this._selectionService.refresh()))), this.register(this._instantiationService.createInstance(c.BufferDecorationRenderer, this.screenElement)), this.register((0, r.addDisposableDomListener)(this.element, "mousedown", ((e4) => this._selectionService.handleMouseDown(e4)))), this.coreMouseService.areMouseEventsActive ? (this._selectionService.disable(), this.element.classList.add("enable-mouse-events")) : this._selectionService.enable(), this.options.screenReaderMode && (this._accessibilityManager.value = this._instantiationService.createInstance(M.AccessibilityManager, this)), this.register(this.optionsService.onSpecificOptionChange("screenReaderMode", ((e4) => this._handleScreenReaderModeOptionChange(e4)))), this.options.overviewRulerWidth && (this._overviewRulerRenderer = this.register(this._instantiationService.createInstance(l.OverviewRulerRenderer, this._viewportElement, this.screenElement))), this.optionsService.onSpecificOptionChange("overviewRulerWidth", ((e4) => {
              !this._overviewRulerRenderer && e4 && this._viewportElement && this.screenElement && (this._overviewRulerRenderer = this.register(this._instantiationService.createInstance(l.OverviewRulerRenderer, this._viewportElement, this.screenElement)));
            })), this._charSizeService.measure(), this.refresh(0, this.rows - 1), this._initGlobal(), this.bindMouse();
          }
          _createRenderer() {
            return this._instantiationService.createInstance(_.DomRenderer, this, this._document, this.element, this.screenElement, this._viewportElement, this._helperContainer, this.linkifier);
          }
          bindMouse() {
            const e3 = this, t3 = this.element;
            function i3(t4) {
              const i4 = e3._mouseService.getMouseReportCoords(t4, e3.screenElement);
              if (!i4) return false;
              let s4, r2;
              switch (t4.overrideType || t4.type) {
                case "mousemove":
                  r2 = 32, void 0 === t4.buttons ? (s4 = 3, void 0 !== t4.button && (s4 = t4.button < 3 ? t4.button : 3)) : s4 = 1 & t4.buttons ? 0 : 4 & t4.buttons ? 1 : 2 & t4.buttons ? 2 : 3;
                  break;
                case "mouseup":
                  r2 = 0, s4 = t4.button < 3 ? t4.button : 3;
                  break;
                case "mousedown":
                  r2 = 1, s4 = t4.button < 3 ? t4.button : 3;
                  break;
                case "wheel":
                  if (e3._customWheelEventHandler && false === e3._customWheelEventHandler(t4)) return false;
                  if (0 === e3.viewport.getLinesScrolled(t4)) return false;
                  r2 = t4.deltaY < 0 ? 0 : 1, s4 = 4;
                  break;
                default:
                  return false;
              }
              return !(void 0 === r2 || void 0 === s4 || s4 > 4) && e3.coreMouseService.triggerMouseEvent({ col: i4.col, row: i4.row, x: i4.x, y: i4.y, button: s4, action: r2, ctrl: t4.ctrlKey, alt: t4.altKey, shift: t4.shiftKey });
            }
            const s3 = { mouseup: null, wheel: null, mousedrag: null, mousemove: null }, n2 = { mouseup: (e4) => (i3(e4), e4.buttons || (this._document.removeEventListener("mouseup", s3.mouseup), s3.mousedrag && this._document.removeEventListener("mousemove", s3.mousedrag)), this.cancel(e4)), wheel: (e4) => (i3(e4), this.cancel(e4, true)), mousedrag: (e4) => {
              e4.buttons && i3(e4);
            }, mousemove: (e4) => {
              e4.buttons || i3(e4);
            } };
            this.register(this.coreMouseService.onProtocolChange(((e4) => {
              e4 ? ("debug" === this.optionsService.rawOptions.logLevel && this._logService.debug("Binding to mouse events:", this.coreMouseService.explainEvents(e4)), this.element.classList.add("enable-mouse-events"), this._selectionService.disable()) : (this._logService.debug("Unbinding from mouse events."), this.element.classList.remove("enable-mouse-events"), this._selectionService.enable()), 8 & e4 ? s3.mousemove || (t3.addEventListener("mousemove", n2.mousemove), s3.mousemove = n2.mousemove) : (t3.removeEventListener("mousemove", s3.mousemove), s3.mousemove = null), 16 & e4 ? s3.wheel || (t3.addEventListener("wheel", n2.wheel, { passive: false }), s3.wheel = n2.wheel) : (t3.removeEventListener("wheel", s3.wheel), s3.wheel = null), 2 & e4 ? s3.mouseup || (s3.mouseup = n2.mouseup) : (this._document.removeEventListener("mouseup", s3.mouseup), s3.mouseup = null), 4 & e4 ? s3.mousedrag || (s3.mousedrag = n2.mousedrag) : (this._document.removeEventListener("mousemove", s3.mousedrag), s3.mousedrag = null);
            }))), this.coreMouseService.activeProtocol = this.coreMouseService.activeProtocol, this.register((0, r.addDisposableDomListener)(t3, "mousedown", ((e4) => {
              if (e4.preventDefault(), this.focus(), this.coreMouseService.areMouseEventsActive && !this._selectionService.shouldForceSelection(e4)) return i3(e4), s3.mouseup && this._document.addEventListener("mouseup", s3.mouseup), s3.mousedrag && this._document.addEventListener("mousemove", s3.mousedrag), this.cancel(e4);
            }))), this.register((0, r.addDisposableDomListener)(t3, "wheel", ((e4) => {
              if (!s3.wheel) {
                if (this._customWheelEventHandler && false === this._customWheelEventHandler(e4)) return false;
                if (!this.buffer.hasScrollback) {
                  const t4 = this.viewport.getLinesScrolled(e4);
                  if (0 === t4) return;
                  const i4 = D.C0.ESC + (this.coreService.decPrivateModes.applicationCursorKeys ? "O" : "[") + (e4.deltaY < 0 ? "A" : "B");
                  let s4 = "";
                  for (let e5 = 0; e5 < Math.abs(t4); e5++) s4 += i4;
                  return this.coreService.triggerDataEvent(s4, true), this.cancel(e4, true);
                }
                return this.viewport.handleWheel(e4) ? this.cancel(e4) : void 0;
              }
            }), { passive: false })), this.register((0, r.addDisposableDomListener)(t3, "touchstart", ((e4) => {
              if (!this.coreMouseService.areMouseEventsActive) return this.viewport.handleTouchStart(e4), this.cancel(e4);
            }), { passive: true })), this.register((0, r.addDisposableDomListener)(t3, "touchmove", ((e4) => {
              if (!this.coreMouseService.areMouseEventsActive) return this.viewport.handleTouchMove(e4) ? void 0 : this.cancel(e4);
            }), { passive: false }));
          }
          refresh(e3, t3) {
            this._renderService?.refreshRows(e3, t3);
          }
          updateCursorStyle(e3) {
            this._selectionService?.shouldColumnSelect(e3) ? this.element.classList.add("column-select") : this.element.classList.remove("column-select");
          }
          _showCursor() {
            this.coreService.isCursorInitialized || (this.coreService.isCursorInitialized = true, this.refresh(this.buffer.y, this.buffer.y));
          }
          scrollLines(e3, t3, i3 = 0) {
            1 === i3 ? (super.scrollLines(e3, t3, i3), this.refresh(0, this.rows - 1)) : this.viewport?.scrollLines(e3);
          }
          paste(e3) {
            (0, s2.paste)(e3, this.textarea, this.coreService, this.optionsService);
          }
          attachCustomKeyEventHandler(e3) {
            this._customKeyEventHandler = e3;
          }
          attachCustomWheelEventHandler(e3) {
            this._customWheelEventHandler = e3;
          }
          registerLinkProvider(e3) {
            return this._linkProviderService.registerLinkProvider(e3);
          }
          registerCharacterJoiner(e3) {
            if (!this._characterJoinerService) throw new Error("Terminal must be opened first");
            const t3 = this._characterJoinerService.register(e3);
            return this.refresh(0, this.rows - 1), t3;
          }
          deregisterCharacterJoiner(e3) {
            if (!this._characterJoinerService) throw new Error("Terminal must be opened first");
            this._characterJoinerService.deregister(e3) && this.refresh(0, this.rows - 1);
          }
          get markers() {
            return this.buffer.markers;
          }
          registerMarker(e3) {
            return this.buffer.addMarker(this.buffer.ybase + this.buffer.y + e3);
          }
          registerDecoration(e3) {
            return this._decorationService.registerDecoration(e3);
          }
          hasSelection() {
            return !!this._selectionService && this._selectionService.hasSelection;
          }
          select(e3, t3, i3) {
            this._selectionService.setSelection(e3, t3, i3);
          }
          getSelection() {
            return this._selectionService ? this._selectionService.selectionText : "";
          }
          getSelectionPosition() {
            if (this._selectionService && this._selectionService.hasSelection) return { start: { x: this._selectionService.selectionStart[0], y: this._selectionService.selectionStart[1] }, end: { x: this._selectionService.selectionEnd[0], y: this._selectionService.selectionEnd[1] } };
          }
          clearSelection() {
            this._selectionService?.clearSelection();
          }
          selectAll() {
            this._selectionService?.selectAll();
          }
          selectLines(e3, t3) {
            this._selectionService?.selectLines(e3, t3);
          }
          _keyDown(e3) {
            if (this._keyDownHandled = false, this._keyDownSeen = true, this._customKeyEventHandler && false === this._customKeyEventHandler(e3)) return false;
            const t3 = this.browser.isMac && this.options.macOptionIsMeta && e3.altKey;
            if (!t3 && !this._compositionHelper.keydown(e3)) return this.options.scrollOnUserInput && this.buffer.ybase !== this.buffer.ydisp && this.scrollToBottom(), false;
            t3 || "Dead" !== e3.key && "AltGraph" !== e3.key || (this._unprocessedDeadKey = true);
            const i3 = (0, R.evaluateKeyboardEvent)(e3, this.coreService.decPrivateModes.applicationCursorKeys, this.browser.isMac, this.options.macOptionIsMeta);
            if (this.updateCursorStyle(e3), 3 === i3.type || 2 === i3.type) {
              const t4 = this.rows - 1;
              return this.scrollLines(2 === i3.type ? -t4 : t4), this.cancel(e3, true);
            }
            return 1 === i3.type && this.selectAll(), !!this._isThirdLevelShift(this.browser, e3) || (i3.cancel && this.cancel(e3, true), !i3.key || !!(e3.key && !e3.ctrlKey && !e3.altKey && !e3.metaKey && 1 === e3.key.length && e3.key.charCodeAt(0) >= 65 && e3.key.charCodeAt(0) <= 90) || (this._unprocessedDeadKey ? (this._unprocessedDeadKey = false, true) : (i3.key !== D.C0.ETX && i3.key !== D.C0.CR || (this.textarea.value = ""), this._onKey.fire({ key: i3.key, domEvent: e3 }), this._showCursor(), this.coreService.triggerDataEvent(i3.key, true), !this.optionsService.rawOptions.screenReaderMode || e3.altKey || e3.ctrlKey ? this.cancel(e3, true) : void (this._keyDownHandled = true))));
          }
          _isThirdLevelShift(e3, t3) {
            const i3 = e3.isMac && !this.options.macOptionIsMeta && t3.altKey && !t3.ctrlKey && !t3.metaKey || e3.isWindows && t3.altKey && t3.ctrlKey && !t3.metaKey || e3.isWindows && t3.getModifierState("AltGraph");
            return "keypress" === t3.type ? i3 : i3 && (!t3.keyCode || t3.keyCode > 47);
          }
          _keyUp(e3) {
            this._keyDownSeen = false, this._customKeyEventHandler && false === this._customKeyEventHandler(e3) || ((function(e4) {
              return 16 === e4.keyCode || 17 === e4.keyCode || 18 === e4.keyCode;
            })(e3) || this.focus(), this.updateCursorStyle(e3), this._keyPressHandled = false);
          }
          _keyPress(e3) {
            let t3;
            if (this._keyPressHandled = false, this._keyDownHandled) return false;
            if (this._customKeyEventHandler && false === this._customKeyEventHandler(e3)) return false;
            if (this.cancel(e3), e3.charCode) t3 = e3.charCode;
            else if (null === e3.which || void 0 === e3.which) t3 = e3.keyCode;
            else {
              if (0 === e3.which || 0 === e3.charCode) return false;
              t3 = e3.which;
            }
            return !(!t3 || (e3.altKey || e3.ctrlKey || e3.metaKey) && !this._isThirdLevelShift(this.browser, e3) || (t3 = String.fromCharCode(t3), this._onKey.fire({ key: t3, domEvent: e3 }), this._showCursor(), this.coreService.triggerDataEvent(t3, true), this._keyPressHandled = true, this._unprocessedDeadKey = false, 0));
          }
          _inputEvent(e3) {
            if (e3.data && "insertText" === e3.inputType && (!e3.composed || !this._keyDownSeen) && !this.optionsService.rawOptions.screenReaderMode) {
              if (this._keyPressHandled) return false;
              this._unprocessedDeadKey = false;
              const t3 = e3.data;
              return this.coreService.triggerDataEvent(t3, true), this.cancel(e3), true;
            }
            return false;
          }
          resize(e3, t3) {
            e3 !== this.cols || t3 !== this.rows ? super.resize(e3, t3) : this._charSizeService && !this._charSizeService.hasValidSize && this._charSizeService.measure();
          }
          _afterResize(e3, t3) {
            this._charSizeService?.measure(), this.viewport?.syncScrollArea(true);
          }
          clear() {
            if (0 !== this.buffer.ybase || 0 !== this.buffer.y) {
              this.buffer.clearAllMarkers(), this.buffer.lines.set(0, this.buffer.lines.get(this.buffer.ybase + this.buffer.y)), this.buffer.lines.length = 1, this.buffer.ydisp = 0, this.buffer.ybase = 0, this.buffer.y = 0;
              for (let e3 = 1; e3 < this.rows; e3++) this.buffer.lines.push(this.buffer.getBlankLine(L.DEFAULT_ATTR_DATA));
              this._onScroll.fire({ position: this.buffer.ydisp, source: 0 }), this.viewport?.reset(), this.refresh(0, this.rows - 1);
            }
          }
          reset() {
            this.options.rows = this.rows, this.options.cols = this.cols;
            const e3 = this._customKeyEventHandler;
            this._setup(), super.reset(), this._selectionService?.reset(), this._decorationService.reset(), this.viewport?.reset(), this._customKeyEventHandler = e3, this.refresh(0, this.rows - 1);
          }
          clearTextureAtlas() {
            this._renderService?.clearTextureAtlas();
          }
          _reportFocus() {
            this.element?.classList.contains("focus") ? this.coreService.triggerDataEvent(D.C0.ESC + "[I") : this.coreService.triggerDataEvent(D.C0.ESC + "[O");
          }
          _reportWindowsOptions(e3) {
            if (this._renderService) switch (e3) {
              case T.WindowsOptionsReportType.GET_WIN_SIZE_PIXELS:
                const e4 = this._renderService.dimensions.css.canvas.width.toFixed(0), t3 = this._renderService.dimensions.css.canvas.height.toFixed(0);
                this.coreService.triggerDataEvent(`${D.C0.ESC}[4;${t3};${e4}t`);
                break;
              case T.WindowsOptionsReportType.GET_CELL_SIZE_PIXELS:
                const i3 = this._renderService.dimensions.css.cell.width.toFixed(0), s3 = this._renderService.dimensions.css.cell.height.toFixed(0);
                this.coreService.triggerDataEvent(`${D.C0.ESC}[6;${s3};${i3}t`);
            }
          }
          cancel(e3, t3) {
            if (this.options.cancelEvents || t3) return e3.preventDefault(), e3.stopPropagation(), false;
          }
        }
        t2.Terminal = P;
      }, 9924: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.TimeBasedDebouncer = void 0, t2.TimeBasedDebouncer = class {
          constructor(e3, t3 = 1e3) {
            this._renderCallback = e3, this._debounceThresholdMS = t3, this._lastRefreshMs = 0, this._additionalRefreshRequested = false;
          }
          dispose() {
            this._refreshTimeoutID && clearTimeout(this._refreshTimeoutID);
          }
          refresh(e3, t3, i2) {
            this._rowCount = i2, e3 = void 0 !== e3 ? e3 : 0, t3 = void 0 !== t3 ? t3 : this._rowCount - 1, this._rowStart = void 0 !== this._rowStart ? Math.min(this._rowStart, e3) : e3, this._rowEnd = void 0 !== this._rowEnd ? Math.max(this._rowEnd, t3) : t3;
            const s2 = Date.now();
            if (s2 - this._lastRefreshMs >= this._debounceThresholdMS) this._lastRefreshMs = s2, this._innerRefresh();
            else if (!this._additionalRefreshRequested) {
              const e4 = s2 - this._lastRefreshMs, t4 = this._debounceThresholdMS - e4;
              this._additionalRefreshRequested = true, this._refreshTimeoutID = window.setTimeout((() => {
                this._lastRefreshMs = Date.now(), this._innerRefresh(), this._additionalRefreshRequested = false, this._refreshTimeoutID = void 0;
              }), t4);
            }
          }
          _innerRefresh() {
            if (void 0 === this._rowStart || void 0 === this._rowEnd || void 0 === this._rowCount) return;
            const e3 = Math.max(this._rowStart, 0), t3 = Math.min(this._rowEnd, this._rowCount - 1);
            this._rowStart = void 0, this._rowEnd = void 0, this._renderCallback(e3, t3);
          }
        };
      }, 1680: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.Viewport = void 0;
        const n = i2(3656), o = i2(4725), a = i2(8460), h = i2(844), c = i2(2585);
        let l = t2.Viewport = class extends h.Disposable {
          constructor(e3, t3, i3, s3, r2, o2, h2, c2) {
            super(), this._viewportElement = e3, this._scrollArea = t3, this._bufferService = i3, this._optionsService = s3, this._charSizeService = r2, this._renderService = o2, this._coreBrowserService = h2, this.scrollBarWidth = 0, this._currentRowHeight = 0, this._currentDeviceCellHeight = 0, this._lastRecordedBufferLength = 0, this._lastRecordedViewportHeight = 0, this._lastRecordedBufferHeight = 0, this._lastTouchY = 0, this._lastScrollTop = 0, this._wheelPartialScroll = 0, this._refreshAnimationFrame = null, this._ignoreNextScrollEvent = false, this._smoothScrollState = { startTime: 0, origin: -1, target: -1 }, this._onRequestScrollLines = this.register(new a.EventEmitter()), this.onRequestScrollLines = this._onRequestScrollLines.event, this.scrollBarWidth = this._viewportElement.offsetWidth - this._scrollArea.offsetWidth || 15, this.register((0, n.addDisposableDomListener)(this._viewportElement, "scroll", this._handleScroll.bind(this))), this._activeBuffer = this._bufferService.buffer, this.register(this._bufferService.buffers.onBufferActivate(((e4) => this._activeBuffer = e4.activeBuffer))), this._renderDimensions = this._renderService.dimensions, this.register(this._renderService.onDimensionsChange(((e4) => this._renderDimensions = e4))), this._handleThemeChange(c2.colors), this.register(c2.onChangeColors(((e4) => this._handleThemeChange(e4)))), this.register(this._optionsService.onSpecificOptionChange("scrollback", (() => this.syncScrollArea()))), setTimeout((() => this.syncScrollArea()));
          }
          _handleThemeChange(e3) {
            this._viewportElement.style.backgroundColor = e3.background.css;
          }
          reset() {
            this._currentRowHeight = 0, this._currentDeviceCellHeight = 0, this._lastRecordedBufferLength = 0, this._lastRecordedViewportHeight = 0, this._lastRecordedBufferHeight = 0, this._lastTouchY = 0, this._lastScrollTop = 0, this._coreBrowserService.window.requestAnimationFrame((() => this.syncScrollArea()));
          }
          _refresh(e3) {
            if (e3) return this._innerRefresh(), void (null !== this._refreshAnimationFrame && this._coreBrowserService.window.cancelAnimationFrame(this._refreshAnimationFrame));
            null === this._refreshAnimationFrame && (this._refreshAnimationFrame = this._coreBrowserService.window.requestAnimationFrame((() => this._innerRefresh())));
          }
          _innerRefresh() {
            if (this._charSizeService.height > 0) {
              this._currentRowHeight = this._renderDimensions.device.cell.height / this._coreBrowserService.dpr, this._currentDeviceCellHeight = this._renderDimensions.device.cell.height, this._lastRecordedViewportHeight = this._viewportElement.offsetHeight;
              const e4 = Math.round(this._currentRowHeight * this._lastRecordedBufferLength) + (this._lastRecordedViewportHeight - this._renderDimensions.css.canvas.height);
              this._lastRecordedBufferHeight !== e4 && (this._lastRecordedBufferHeight = e4, this._scrollArea.style.height = this._lastRecordedBufferHeight + "px");
            }
            const e3 = this._bufferService.buffer.ydisp * this._currentRowHeight;
            this._viewportElement.scrollTop !== e3 && (this._ignoreNextScrollEvent = true, this._viewportElement.scrollTop = e3), this._refreshAnimationFrame = null;
          }
          syncScrollArea(e3 = false) {
            if (this._lastRecordedBufferLength !== this._bufferService.buffer.lines.length) return this._lastRecordedBufferLength = this._bufferService.buffer.lines.length, void this._refresh(e3);
            this._lastRecordedViewportHeight === this._renderService.dimensions.css.canvas.height && this._lastScrollTop === this._activeBuffer.ydisp * this._currentRowHeight && this._renderDimensions.device.cell.height === this._currentDeviceCellHeight || this._refresh(e3);
          }
          _handleScroll(e3) {
            if (this._lastScrollTop = this._viewportElement.scrollTop, !this._viewportElement.offsetParent) return;
            if (this._ignoreNextScrollEvent) return this._ignoreNextScrollEvent = false, void this._onRequestScrollLines.fire({ amount: 0, suppressScrollEvent: true });
            const t3 = Math.round(this._lastScrollTop / this._currentRowHeight) - this._bufferService.buffer.ydisp;
            this._onRequestScrollLines.fire({ amount: t3, suppressScrollEvent: true });
          }
          _smoothScroll() {
            if (this._isDisposed || -1 === this._smoothScrollState.origin || -1 === this._smoothScrollState.target) return;
            const e3 = this._smoothScrollPercent();
            this._viewportElement.scrollTop = this._smoothScrollState.origin + Math.round(e3 * (this._smoothScrollState.target - this._smoothScrollState.origin)), e3 < 1 ? this._coreBrowserService.window.requestAnimationFrame((() => this._smoothScroll())) : this._clearSmoothScrollState();
          }
          _smoothScrollPercent() {
            return this._optionsService.rawOptions.smoothScrollDuration && this._smoothScrollState.startTime ? Math.max(Math.min((Date.now() - this._smoothScrollState.startTime) / this._optionsService.rawOptions.smoothScrollDuration, 1), 0) : 1;
          }
          _clearSmoothScrollState() {
            this._smoothScrollState.startTime = 0, this._smoothScrollState.origin = -1, this._smoothScrollState.target = -1;
          }
          _bubbleScroll(e3, t3) {
            const i3 = this._viewportElement.scrollTop + this._lastRecordedViewportHeight;
            return !(t3 < 0 && 0 !== this._viewportElement.scrollTop || t3 > 0 && i3 < this._lastRecordedBufferHeight) || (e3.cancelable && e3.preventDefault(), false);
          }
          handleWheel(e3) {
            const t3 = this._getPixelsScrolled(e3);
            return 0 !== t3 && (this._optionsService.rawOptions.smoothScrollDuration ? (this._smoothScrollState.startTime = Date.now(), this._smoothScrollPercent() < 1 ? (this._smoothScrollState.origin = this._viewportElement.scrollTop, -1 === this._smoothScrollState.target ? this._smoothScrollState.target = this._viewportElement.scrollTop + t3 : this._smoothScrollState.target += t3, this._smoothScrollState.target = Math.max(Math.min(this._smoothScrollState.target, this._viewportElement.scrollHeight), 0), this._smoothScroll()) : this._clearSmoothScrollState()) : this._viewportElement.scrollTop += t3, this._bubbleScroll(e3, t3));
          }
          scrollLines(e3) {
            if (0 !== e3) if (this._optionsService.rawOptions.smoothScrollDuration) {
              const t3 = e3 * this._currentRowHeight;
              this._smoothScrollState.startTime = Date.now(), this._smoothScrollPercent() < 1 ? (this._smoothScrollState.origin = this._viewportElement.scrollTop, this._smoothScrollState.target = this._smoothScrollState.origin + t3, this._smoothScrollState.target = Math.max(Math.min(this._smoothScrollState.target, this._viewportElement.scrollHeight), 0), this._smoothScroll()) : this._clearSmoothScrollState();
            } else this._onRequestScrollLines.fire({ amount: e3, suppressScrollEvent: false });
          }
          _getPixelsScrolled(e3) {
            if (0 === e3.deltaY || e3.shiftKey) return 0;
            let t3 = this._applyScrollModifier(e3.deltaY, e3);
            return e3.deltaMode === WheelEvent.DOM_DELTA_LINE ? t3 *= this._currentRowHeight : e3.deltaMode === WheelEvent.DOM_DELTA_PAGE && (t3 *= this._currentRowHeight * this._bufferService.rows), t3;
          }
          getBufferElements(e3, t3) {
            let i3, s3 = "";
            const r2 = [], n2 = t3 ?? this._bufferService.buffer.lines.length, o2 = this._bufferService.buffer.lines;
            for (let t4 = e3; t4 < n2; t4++) {
              const e4 = o2.get(t4);
              if (!e4) continue;
              const n3 = o2.get(t4 + 1)?.isWrapped;
              if (s3 += e4.translateToString(!n3), !n3 || t4 === o2.length - 1) {
                const e5 = document.createElement("div");
                e5.textContent = s3, r2.push(e5), s3.length > 0 && (i3 = e5), s3 = "";
              }
            }
            return { bufferElements: r2, cursorElement: i3 };
          }
          getLinesScrolled(e3) {
            if (0 === e3.deltaY || e3.shiftKey) return 0;
            let t3 = this._applyScrollModifier(e3.deltaY, e3);
            return e3.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? (t3 /= this._currentRowHeight + 0, this._wheelPartialScroll += t3, t3 = Math.floor(Math.abs(this._wheelPartialScroll)) * (this._wheelPartialScroll > 0 ? 1 : -1), this._wheelPartialScroll %= 1) : e3.deltaMode === WheelEvent.DOM_DELTA_PAGE && (t3 *= this._bufferService.rows), t3;
          }
          _applyScrollModifier(e3, t3) {
            const i3 = this._optionsService.rawOptions.fastScrollModifier;
            return "alt" === i3 && t3.altKey || "ctrl" === i3 && t3.ctrlKey || "shift" === i3 && t3.shiftKey ? e3 * this._optionsService.rawOptions.fastScrollSensitivity * this._optionsService.rawOptions.scrollSensitivity : e3 * this._optionsService.rawOptions.scrollSensitivity;
          }
          handleTouchStart(e3) {
            this._lastTouchY = e3.touches[0].pageY;
          }
          handleTouchMove(e3) {
            const t3 = this._lastTouchY - e3.touches[0].pageY;
            return this._lastTouchY = e3.touches[0].pageY, 0 !== t3 && (this._viewportElement.scrollTop += t3, this._bubbleScroll(e3, t3));
          }
        };
        t2.Viewport = l = s2([r(2, c.IBufferService), r(3, c.IOptionsService), r(4, o.ICharSizeService), r(5, o.IRenderService), r(6, o.ICoreBrowserService), r(7, o.IThemeService)], l);
      }, 3107: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.BufferDecorationRenderer = void 0;
        const n = i2(4725), o = i2(844), a = i2(2585);
        let h = t2.BufferDecorationRenderer = class extends o.Disposable {
          constructor(e3, t3, i3, s3, r2) {
            super(), this._screenElement = e3, this._bufferService = t3, this._coreBrowserService = i3, this._decorationService = s3, this._renderService = r2, this._decorationElements = /* @__PURE__ */ new Map(), this._altBufferIsActive = false, this._dimensionsChanged = false, this._container = document.createElement("div"), this._container.classList.add("xterm-decoration-container"), this._screenElement.appendChild(this._container), this.register(this._renderService.onRenderedViewportChange((() => this._doRefreshDecorations()))), this.register(this._renderService.onDimensionsChange((() => {
              this._dimensionsChanged = true, this._queueRefresh();
            }))), this.register(this._coreBrowserService.onDprChange((() => this._queueRefresh()))), this.register(this._bufferService.buffers.onBufferActivate((() => {
              this._altBufferIsActive = this._bufferService.buffer === this._bufferService.buffers.alt;
            }))), this.register(this._decorationService.onDecorationRegistered((() => this._queueRefresh()))), this.register(this._decorationService.onDecorationRemoved(((e4) => this._removeDecoration(e4)))), this.register((0, o.toDisposable)((() => {
              this._container.remove(), this._decorationElements.clear();
            })));
          }
          _queueRefresh() {
            void 0 === this._animationFrame && (this._animationFrame = this._renderService.addRefreshCallback((() => {
              this._doRefreshDecorations(), this._animationFrame = void 0;
            })));
          }
          _doRefreshDecorations() {
            for (const e3 of this._decorationService.decorations) this._renderDecoration(e3);
            this._dimensionsChanged = false;
          }
          _renderDecoration(e3) {
            this._refreshStyle(e3), this._dimensionsChanged && this._refreshXPosition(e3);
          }
          _createElement(e3) {
            const t3 = this._coreBrowserService.mainDocument.createElement("div");
            t3.classList.add("xterm-decoration"), t3.classList.toggle("xterm-decoration-top-layer", "top" === e3?.options?.layer), t3.style.width = `${Math.round((e3.options.width || 1) * this._renderService.dimensions.css.cell.width)}px`, t3.style.height = (e3.options.height || 1) * this._renderService.dimensions.css.cell.height + "px", t3.style.top = (e3.marker.line - this._bufferService.buffers.active.ydisp) * this._renderService.dimensions.css.cell.height + "px", t3.style.lineHeight = `${this._renderService.dimensions.css.cell.height}px`;
            const i3 = e3.options.x ?? 0;
            return i3 && i3 > this._bufferService.cols && (t3.style.display = "none"), this._refreshXPosition(e3, t3), t3;
          }
          _refreshStyle(e3) {
            const t3 = e3.marker.line - this._bufferService.buffers.active.ydisp;
            if (t3 < 0 || t3 >= this._bufferService.rows) e3.element && (e3.element.style.display = "none", e3.onRenderEmitter.fire(e3.element));
            else {
              let i3 = this._decorationElements.get(e3);
              i3 || (i3 = this._createElement(e3), e3.element = i3, this._decorationElements.set(e3, i3), this._container.appendChild(i3), e3.onDispose((() => {
                this._decorationElements.delete(e3), i3.remove();
              }))), i3.style.top = t3 * this._renderService.dimensions.css.cell.height + "px", i3.style.display = this._altBufferIsActive ? "none" : "block", e3.onRenderEmitter.fire(i3);
            }
          }
          _refreshXPosition(e3, t3 = e3.element) {
            if (!t3) return;
            const i3 = e3.options.x ?? 0;
            "right" === (e3.options.anchor || "left") ? t3.style.right = i3 ? i3 * this._renderService.dimensions.css.cell.width + "px" : "" : t3.style.left = i3 ? i3 * this._renderService.dimensions.css.cell.width + "px" : "";
          }
          _removeDecoration(e3) {
            this._decorationElements.get(e3)?.remove(), this._decorationElements.delete(e3), e3.dispose();
          }
        };
        t2.BufferDecorationRenderer = h = s2([r(1, a.IBufferService), r(2, n.ICoreBrowserService), r(3, a.IDecorationService), r(4, n.IRenderService)], h);
      }, 5871: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.ColorZoneStore = void 0, t2.ColorZoneStore = class {
          constructor() {
            this._zones = [], this._zonePool = [], this._zonePoolIndex = 0, this._linePadding = { full: 0, left: 0, center: 0, right: 0 };
          }
          get zones() {
            return this._zonePool.length = Math.min(this._zonePool.length, this._zones.length), this._zones;
          }
          clear() {
            this._zones.length = 0, this._zonePoolIndex = 0;
          }
          addDecoration(e3) {
            if (e3.options.overviewRulerOptions) {
              for (const t3 of this._zones) if (t3.color === e3.options.overviewRulerOptions.color && t3.position === e3.options.overviewRulerOptions.position) {
                if (this._lineIntersectsZone(t3, e3.marker.line)) return;
                if (this._lineAdjacentToZone(t3, e3.marker.line, e3.options.overviewRulerOptions.position)) return void this._addLineToZone(t3, e3.marker.line);
              }
              if (this._zonePoolIndex < this._zonePool.length) return this._zonePool[this._zonePoolIndex].color = e3.options.overviewRulerOptions.color, this._zonePool[this._zonePoolIndex].position = e3.options.overviewRulerOptions.position, this._zonePool[this._zonePoolIndex].startBufferLine = e3.marker.line, this._zonePool[this._zonePoolIndex].endBufferLine = e3.marker.line, void this._zones.push(this._zonePool[this._zonePoolIndex++]);
              this._zones.push({ color: e3.options.overviewRulerOptions.color, position: e3.options.overviewRulerOptions.position, startBufferLine: e3.marker.line, endBufferLine: e3.marker.line }), this._zonePool.push(this._zones[this._zones.length - 1]), this._zonePoolIndex++;
            }
          }
          setPadding(e3) {
            this._linePadding = e3;
          }
          _lineIntersectsZone(e3, t3) {
            return t3 >= e3.startBufferLine && t3 <= e3.endBufferLine;
          }
          _lineAdjacentToZone(e3, t3, i2) {
            return t3 >= e3.startBufferLine - this._linePadding[i2 || "full"] && t3 <= e3.endBufferLine + this._linePadding[i2 || "full"];
          }
          _addLineToZone(e3, t3) {
            e3.startBufferLine = Math.min(e3.startBufferLine, t3), e3.endBufferLine = Math.max(e3.endBufferLine, t3);
          }
        };
      }, 5744: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.OverviewRulerRenderer = void 0;
        const n = i2(5871), o = i2(4725), a = i2(844), h = i2(2585), c = { full: 0, left: 0, center: 0, right: 0 }, l = { full: 0, left: 0, center: 0, right: 0 }, d = { full: 0, left: 0, center: 0, right: 0 };
        let _ = t2.OverviewRulerRenderer = class extends a.Disposable {
          get _width() {
            return this._optionsService.options.overviewRulerWidth || 0;
          }
          constructor(e3, t3, i3, s3, r2, o2, h2) {
            super(), this._viewportElement = e3, this._screenElement = t3, this._bufferService = i3, this._decorationService = s3, this._renderService = r2, this._optionsService = o2, this._coreBrowserService = h2, this._colorZoneStore = new n.ColorZoneStore(), this._shouldUpdateDimensions = true, this._shouldUpdateAnchor = true, this._lastKnownBufferLength = 0, this._canvas = this._coreBrowserService.mainDocument.createElement("canvas"), this._canvas.classList.add("xterm-decoration-overview-ruler"), this._refreshCanvasDimensions(), this._viewportElement.parentElement?.insertBefore(this._canvas, this._viewportElement);
            const c2 = this._canvas.getContext("2d");
            if (!c2) throw new Error("Ctx cannot be null");
            this._ctx = c2, this._registerDecorationListeners(), this._registerBufferChangeListeners(), this._registerDimensionChangeListeners(), this.register((0, a.toDisposable)((() => {
              this._canvas?.remove();
            })));
          }
          _registerDecorationListeners() {
            this.register(this._decorationService.onDecorationRegistered((() => this._queueRefresh(void 0, true)))), this.register(this._decorationService.onDecorationRemoved((() => this._queueRefresh(void 0, true))));
          }
          _registerBufferChangeListeners() {
            this.register(this._renderService.onRenderedViewportChange((() => this._queueRefresh()))), this.register(this._bufferService.buffers.onBufferActivate((() => {
              this._canvas.style.display = this._bufferService.buffer === this._bufferService.buffers.alt ? "none" : "block";
            }))), this.register(this._bufferService.onScroll((() => {
              this._lastKnownBufferLength !== this._bufferService.buffers.normal.lines.length && (this._refreshDrawHeightConstants(), this._refreshColorZonePadding());
            })));
          }
          _registerDimensionChangeListeners() {
            this.register(this._renderService.onRender((() => {
              this._containerHeight && this._containerHeight === this._screenElement.clientHeight || (this._queueRefresh(true), this._containerHeight = this._screenElement.clientHeight);
            }))), this.register(this._optionsService.onSpecificOptionChange("overviewRulerWidth", (() => this._queueRefresh(true)))), this.register(this._coreBrowserService.onDprChange((() => this._queueRefresh(true)))), this._queueRefresh(true);
          }
          _refreshDrawConstants() {
            const e3 = Math.floor(this._canvas.width / 3), t3 = Math.ceil(this._canvas.width / 3);
            l.full = this._canvas.width, l.left = e3, l.center = t3, l.right = e3, this._refreshDrawHeightConstants(), d.full = 0, d.left = 0, d.center = l.left, d.right = l.left + l.center;
          }
          _refreshDrawHeightConstants() {
            c.full = Math.round(2 * this._coreBrowserService.dpr);
            const e3 = this._canvas.height / this._bufferService.buffer.lines.length, t3 = Math.round(Math.max(Math.min(e3, 12), 6) * this._coreBrowserService.dpr);
            c.left = t3, c.center = t3, c.right = t3;
          }
          _refreshColorZonePadding() {
            this._colorZoneStore.setPadding({ full: Math.floor(this._bufferService.buffers.active.lines.length / (this._canvas.height - 1) * c.full), left: Math.floor(this._bufferService.buffers.active.lines.length / (this._canvas.height - 1) * c.left), center: Math.floor(this._bufferService.buffers.active.lines.length / (this._canvas.height - 1) * c.center), right: Math.floor(this._bufferService.buffers.active.lines.length / (this._canvas.height - 1) * c.right) }), this._lastKnownBufferLength = this._bufferService.buffers.normal.lines.length;
          }
          _refreshCanvasDimensions() {
            this._canvas.style.width = `${this._width}px`, this._canvas.width = Math.round(this._width * this._coreBrowserService.dpr), this._canvas.style.height = `${this._screenElement.clientHeight}px`, this._canvas.height = Math.round(this._screenElement.clientHeight * this._coreBrowserService.dpr), this._refreshDrawConstants(), this._refreshColorZonePadding();
          }
          _refreshDecorations() {
            this._shouldUpdateDimensions && this._refreshCanvasDimensions(), this._ctx.clearRect(0, 0, this._canvas.width, this._canvas.height), this._colorZoneStore.clear();
            for (const e4 of this._decorationService.decorations) this._colorZoneStore.addDecoration(e4);
            this._ctx.lineWidth = 1;
            const e3 = this._colorZoneStore.zones;
            for (const t3 of e3) "full" !== t3.position && this._renderColorZone(t3);
            for (const t3 of e3) "full" === t3.position && this._renderColorZone(t3);
            this._shouldUpdateDimensions = false, this._shouldUpdateAnchor = false;
          }
          _renderColorZone(e3) {
            this._ctx.fillStyle = e3.color, this._ctx.fillRect(d[e3.position || "full"], Math.round((this._canvas.height - 1) * (e3.startBufferLine / this._bufferService.buffers.active.lines.length) - c[e3.position || "full"] / 2), l[e3.position || "full"], Math.round((this._canvas.height - 1) * ((e3.endBufferLine - e3.startBufferLine) / this._bufferService.buffers.active.lines.length) + c[e3.position || "full"]));
          }
          _queueRefresh(e3, t3) {
            this._shouldUpdateDimensions = e3 || this._shouldUpdateDimensions, this._shouldUpdateAnchor = t3 || this._shouldUpdateAnchor, void 0 === this._animationFrame && (this._animationFrame = this._coreBrowserService.window.requestAnimationFrame((() => {
              this._refreshDecorations(), this._animationFrame = void 0;
            })));
          }
        };
        t2.OverviewRulerRenderer = _ = s2([r(2, h.IBufferService), r(3, h.IDecorationService), r(4, o.IRenderService), r(5, h.IOptionsService), r(6, o.ICoreBrowserService)], _);
      }, 2950: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.CompositionHelper = void 0;
        const n = i2(4725), o = i2(2585), a = i2(2584);
        let h = t2.CompositionHelper = class {
          get isComposing() {
            return this._isComposing;
          }
          constructor(e3, t3, i3, s3, r2, n2) {
            this._textarea = e3, this._compositionView = t3, this._bufferService = i3, this._optionsService = s3, this._coreService = r2, this._renderService = n2, this._isComposing = false, this._isSendingComposition = false, this._compositionPosition = { start: 0, end: 0 }, this._dataAlreadySent = "";
          }
          compositionstart() {
            this._isComposing = true, this._compositionPosition.start = this._textarea.value.length, this._compositionView.textContent = "", this._dataAlreadySent = "", this._compositionView.classList.add("active");
          }
          compositionupdate(e3) {
            this._compositionView.textContent = e3.data, this.updateCompositionElements(), setTimeout((() => {
              this._compositionPosition.end = this._textarea.value.length;
            }), 0);
          }
          compositionend() {
            this._finalizeComposition(true);
          }
          keydown(e3) {
            if (this._isComposing || this._isSendingComposition) {
              if (229 === e3.keyCode) return false;
              if (16 === e3.keyCode || 17 === e3.keyCode || 18 === e3.keyCode) return false;
              this._finalizeComposition(false);
            }
            return 229 !== e3.keyCode || (this._handleAnyTextareaChanges(), false);
          }
          _finalizeComposition(e3) {
            if (this._compositionView.classList.remove("active"), this._isComposing = false, e3) {
              const e4 = { start: this._compositionPosition.start, end: this._compositionPosition.end };
              this._isSendingComposition = true, setTimeout((() => {
                if (this._isSendingComposition) {
                  let t3;
                  this._isSendingComposition = false, e4.start += this._dataAlreadySent.length, t3 = this._isComposing ? this._textarea.value.substring(e4.start, e4.end) : this._textarea.value.substring(e4.start), t3.length > 0 && this._coreService.triggerDataEvent(t3, true);
                }
              }), 0);
            } else {
              this._isSendingComposition = false;
              const e4 = this._textarea.value.substring(this._compositionPosition.start, this._compositionPosition.end);
              this._coreService.triggerDataEvent(e4, true);
            }
          }
          _handleAnyTextareaChanges() {
            const e3 = this._textarea.value;
            setTimeout((() => {
              if (!this._isComposing) {
                const t3 = this._textarea.value, i3 = t3.replace(e3, "");
                this._dataAlreadySent = i3, t3.length > e3.length ? this._coreService.triggerDataEvent(i3, true) : t3.length < e3.length ? this._coreService.triggerDataEvent(`${a.C0.DEL}`, true) : t3.length === e3.length && t3 !== e3 && this._coreService.triggerDataEvent(t3, true);
              }
            }), 0);
          }
          updateCompositionElements(e3) {
            if (this._isComposing) {
              if (this._bufferService.buffer.isCursorInViewport) {
                const e4 = Math.min(this._bufferService.buffer.x, this._bufferService.cols - 1), t3 = this._renderService.dimensions.css.cell.height, i3 = this._bufferService.buffer.y * this._renderService.dimensions.css.cell.height, s3 = e4 * this._renderService.dimensions.css.cell.width;
                this._compositionView.style.left = s3 + "px", this._compositionView.style.top = i3 + "px", this._compositionView.style.height = t3 + "px", this._compositionView.style.lineHeight = t3 + "px", this._compositionView.style.fontFamily = this._optionsService.rawOptions.fontFamily, this._compositionView.style.fontSize = this._optionsService.rawOptions.fontSize + "px";
                const r2 = this._compositionView.getBoundingClientRect();
                this._textarea.style.left = s3 + "px", this._textarea.style.top = i3 + "px", this._textarea.style.width = Math.max(r2.width, 1) + "px", this._textarea.style.height = Math.max(r2.height, 1) + "px", this._textarea.style.lineHeight = r2.height + "px";
              }
              e3 || setTimeout((() => this.updateCompositionElements(true)), 0);
            }
          }
        };
        t2.CompositionHelper = h = s2([r(2, o.IBufferService), r(3, o.IOptionsService), r(4, o.ICoreService), r(5, n.IRenderService)], h);
      }, 9806: (e2, t2) => {
        function i2(e3, t3, i3) {
          const s2 = i3.getBoundingClientRect(), r = e3.getComputedStyle(i3), n = parseInt(r.getPropertyValue("padding-left")), o = parseInt(r.getPropertyValue("padding-top"));
          return [t3.clientX - s2.left - n, t3.clientY - s2.top - o];
        }
        Object.defineProperty(t2, "__esModule", { value: true }), t2.getCoords = t2.getCoordsRelativeToElement = void 0, t2.getCoordsRelativeToElement = i2, t2.getCoords = function(e3, t3, s2, r, n, o, a, h, c) {
          if (!o) return;
          const l = i2(e3, t3, s2);
          return l ? (l[0] = Math.ceil((l[0] + (c ? a / 2 : 0)) / a), l[1] = Math.ceil(l[1] / h), l[0] = Math.min(Math.max(l[0], 1), r + (c ? 1 : 0)), l[1] = Math.min(Math.max(l[1], 1), n), l) : void 0;
        };
      }, 9504: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.moveToCellSequence = void 0;
        const s2 = i2(2584);
        function r(e3, t3, i3, s3) {
          const r2 = e3 - n(e3, i3), a2 = t3 - n(t3, i3), l = Math.abs(r2 - a2) - (function(e4, t4, i4) {
            let s4 = 0;
            const r3 = e4 - n(e4, i4), a3 = t4 - n(t4, i4);
            for (let n2 = 0; n2 < Math.abs(r3 - a3); n2++) {
              const a4 = "A" === o(e4, t4) ? -1 : 1, h2 = i4.buffer.lines.get(r3 + a4 * n2);
              h2?.isWrapped && s4++;
            }
            return s4;
          })(e3, t3, i3);
          return c(l, h(o(e3, t3), s3));
        }
        function n(e3, t3) {
          let i3 = 0, s3 = t3.buffer.lines.get(e3), r2 = s3?.isWrapped;
          for (; r2 && e3 >= 0 && e3 < t3.rows; ) i3++, s3 = t3.buffer.lines.get(--e3), r2 = s3?.isWrapped;
          return i3;
        }
        function o(e3, t3) {
          return e3 > t3 ? "A" : "B";
        }
        function a(e3, t3, i3, s3, r2, n2) {
          let o2 = e3, a2 = t3, h2 = "";
          for (; o2 !== i3 || a2 !== s3; ) o2 += r2 ? 1 : -1, r2 && o2 > n2.cols - 1 ? (h2 += n2.buffer.translateBufferLineToString(a2, false, e3, o2), o2 = 0, e3 = 0, a2++) : !r2 && o2 < 0 && (h2 += n2.buffer.translateBufferLineToString(a2, false, 0, e3 + 1), o2 = n2.cols - 1, e3 = o2, a2--);
          return h2 + n2.buffer.translateBufferLineToString(a2, false, e3, o2);
        }
        function h(e3, t3) {
          const i3 = t3 ? "O" : "[";
          return s2.C0.ESC + i3 + e3;
        }
        function c(e3, t3) {
          e3 = Math.floor(e3);
          let i3 = "";
          for (let s3 = 0; s3 < e3; s3++) i3 += t3;
          return i3;
        }
        t2.moveToCellSequence = function(e3, t3, i3, s3) {
          const o2 = i3.buffer.x, l = i3.buffer.y;
          if (!i3.buffer.hasScrollback) return (function(e4, t4, i4, s4, o3, l2) {
            return 0 === r(t4, s4, o3, l2).length ? "" : c(a(e4, t4, e4, t4 - n(t4, o3), false, o3).length, h("D", l2));
          })(o2, l, 0, t3, i3, s3) + r(l, t3, i3, s3) + (function(e4, t4, i4, s4, o3, l2) {
            let d2;
            d2 = r(t4, s4, o3, l2).length > 0 ? s4 - n(s4, o3) : t4;
            const _2 = s4, u = (function(e5, t5, i5, s5, o4, a2) {
              let h2;
              return h2 = r(i5, s5, o4, a2).length > 0 ? s5 - n(s5, o4) : t5, e5 < i5 && h2 <= s5 || e5 >= i5 && h2 < s5 ? "C" : "D";
            })(e4, t4, i4, s4, o3, l2);
            return c(a(e4, d2, i4, _2, "C" === u, o3).length, h(u, l2));
          })(o2, l, e3, t3, i3, s3);
          let d;
          if (l === t3) return d = o2 > e3 ? "D" : "C", c(Math.abs(o2 - e3), h(d, s3));
          d = l > t3 ? "D" : "C";
          const _ = Math.abs(l - t3);
          return c((function(e4, t4) {
            return t4.cols - e4;
          })(l > t3 ? e3 : o2, i3) + (_ - 1) * i3.cols + 1 + ((l > t3 ? o2 : e3) - 1), h(d, s3));
        };
      }, 1296: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.DomRenderer = void 0;
        const n = i2(3787), o = i2(2550), a = i2(2223), h = i2(6171), c = i2(6052), l = i2(4725), d = i2(8055), _ = i2(8460), u = i2(844), f = i2(2585), v = "xterm-dom-renderer-owner-", p = "xterm-rows", g = "xterm-fg-", m = "xterm-bg-", S = "xterm-focus", C = "xterm-selection";
        let b = 1, w = t2.DomRenderer = class extends u.Disposable {
          constructor(e3, t3, i3, s3, r2, a2, l2, d2, f2, g2, m2, S2, w2) {
            super(), this._terminal = e3, this._document = t3, this._element = i3, this._screenElement = s3, this._viewportElement = r2, this._helperContainer = a2, this._linkifier2 = l2, this._charSizeService = f2, this._optionsService = g2, this._bufferService = m2, this._coreBrowserService = S2, this._themeService = w2, this._terminalClass = b++, this._rowElements = [], this._selectionRenderModel = (0, c.createSelectionRenderModel)(), this.onRequestRedraw = this.register(new _.EventEmitter()).event, this._rowContainer = this._document.createElement("div"), this._rowContainer.classList.add(p), this._rowContainer.style.lineHeight = "normal", this._rowContainer.setAttribute("aria-hidden", "true"), this._refreshRowElements(this._bufferService.cols, this._bufferService.rows), this._selectionContainer = this._document.createElement("div"), this._selectionContainer.classList.add(C), this._selectionContainer.setAttribute("aria-hidden", "true"), this.dimensions = (0, h.createRenderDimensions)(), this._updateDimensions(), this.register(this._optionsService.onOptionChange((() => this._handleOptionsChanged()))), this.register(this._themeService.onChangeColors(((e4) => this._injectCss(e4)))), this._injectCss(this._themeService.colors), this._rowFactory = d2.createInstance(n.DomRendererRowFactory, document), this._element.classList.add(v + this._terminalClass), this._screenElement.appendChild(this._rowContainer), this._screenElement.appendChild(this._selectionContainer), this.register(this._linkifier2.onShowLinkUnderline(((e4) => this._handleLinkHover(e4)))), this.register(this._linkifier2.onHideLinkUnderline(((e4) => this._handleLinkLeave(e4)))), this.register((0, u.toDisposable)((() => {
              this._element.classList.remove(v + this._terminalClass), this._rowContainer.remove(), this._selectionContainer.remove(), this._widthCache.dispose(), this._themeStyleElement.remove(), this._dimensionsStyleElement.remove();
            }))), this._widthCache = new o.WidthCache(this._document, this._helperContainer), this._widthCache.setFont(this._optionsService.rawOptions.fontFamily, this._optionsService.rawOptions.fontSize, this._optionsService.rawOptions.fontWeight, this._optionsService.rawOptions.fontWeightBold), this._setDefaultSpacing();
          }
          _updateDimensions() {
            const e3 = this._coreBrowserService.dpr;
            this.dimensions.device.char.width = this._charSizeService.width * e3, this.dimensions.device.char.height = Math.ceil(this._charSizeService.height * e3), this.dimensions.device.cell.width = this.dimensions.device.char.width + Math.round(this._optionsService.rawOptions.letterSpacing), this.dimensions.device.cell.height = Math.floor(this.dimensions.device.char.height * this._optionsService.rawOptions.lineHeight), this.dimensions.device.char.left = 0, this.dimensions.device.char.top = 0, this.dimensions.device.canvas.width = this.dimensions.device.cell.width * this._bufferService.cols, this.dimensions.device.canvas.height = this.dimensions.device.cell.height * this._bufferService.rows, this.dimensions.css.canvas.width = Math.round(this.dimensions.device.canvas.width / e3), this.dimensions.css.canvas.height = Math.round(this.dimensions.device.canvas.height / e3), this.dimensions.css.cell.width = this.dimensions.css.canvas.width / this._bufferService.cols, this.dimensions.css.cell.height = this.dimensions.css.canvas.height / this._bufferService.rows;
            for (const e4 of this._rowElements) e4.style.width = `${this.dimensions.css.canvas.width}px`, e4.style.height = `${this.dimensions.css.cell.height}px`, e4.style.lineHeight = `${this.dimensions.css.cell.height}px`, e4.style.overflow = "hidden";
            this._dimensionsStyleElement || (this._dimensionsStyleElement = this._document.createElement("style"), this._screenElement.appendChild(this._dimensionsStyleElement));
            const t3 = `${this._terminalSelector} .${p} span { display: inline-block; height: 100%; vertical-align: top;}`;
            this._dimensionsStyleElement.textContent = t3, this._selectionContainer.style.height = this._viewportElement.style.height, this._screenElement.style.width = `${this.dimensions.css.canvas.width}px`, this._screenElement.style.height = `${this.dimensions.css.canvas.height}px`;
          }
          _injectCss(e3) {
            this._themeStyleElement || (this._themeStyleElement = this._document.createElement("style"), this._screenElement.appendChild(this._themeStyleElement));
            let t3 = `${this._terminalSelector} .${p} { color: ${e3.foreground.css}; font-family: ${this._optionsService.rawOptions.fontFamily}; font-size: ${this._optionsService.rawOptions.fontSize}px; font-kerning: none; white-space: pre}`;
            t3 += `${this._terminalSelector} .${p} .xterm-dim { color: ${d.color.multiplyOpacity(e3.foreground, 0.5).css};}`, t3 += `${this._terminalSelector} span:not(.xterm-bold) { font-weight: ${this._optionsService.rawOptions.fontWeight};}${this._terminalSelector} span.xterm-bold { font-weight: ${this._optionsService.rawOptions.fontWeightBold};}${this._terminalSelector} span.xterm-italic { font-style: italic;}`;
            const i3 = `blink_underline_${this._terminalClass}`, s3 = `blink_bar_${this._terminalClass}`, r2 = `blink_block_${this._terminalClass}`;
            t3 += `@keyframes ${i3} { 50% {  border-bottom-style: hidden; }}`, t3 += `@keyframes ${s3} { 50% {  box-shadow: none; }}`, t3 += `@keyframes ${r2} { 0% {  background-color: ${e3.cursor.css};  color: ${e3.cursorAccent.css}; } 50% {  background-color: inherit;  color: ${e3.cursor.css}; }}`, t3 += `${this._terminalSelector} .${p}.${S} .xterm-cursor.xterm-cursor-blink.xterm-cursor-underline { animation: ${i3} 1s step-end infinite;}${this._terminalSelector} .${p}.${S} .xterm-cursor.xterm-cursor-blink.xterm-cursor-bar { animation: ${s3} 1s step-end infinite;}${this._terminalSelector} .${p}.${S} .xterm-cursor.xterm-cursor-blink.xterm-cursor-block { animation: ${r2} 1s step-end infinite;}${this._terminalSelector} .${p} .xterm-cursor.xterm-cursor-block { background-color: ${e3.cursor.css}; color: ${e3.cursorAccent.css};}${this._terminalSelector} .${p} .xterm-cursor.xterm-cursor-block:not(.xterm-cursor-blink) { background-color: ${e3.cursor.css} !important; color: ${e3.cursorAccent.css} !important;}${this._terminalSelector} .${p} .xterm-cursor.xterm-cursor-outline { outline: 1px solid ${e3.cursor.css}; outline-offset: -1px;}${this._terminalSelector} .${p} .xterm-cursor.xterm-cursor-bar { box-shadow: ${this._optionsService.rawOptions.cursorWidth}px 0 0 ${e3.cursor.css} inset;}${this._terminalSelector} .${p} .xterm-cursor.xterm-cursor-underline { border-bottom: 1px ${e3.cursor.css}; border-bottom-style: solid; height: calc(100% - 1px);}`, t3 += `${this._terminalSelector} .${C} { position: absolute; top: 0; left: 0; z-index: 1; pointer-events: none;}${this._terminalSelector}.focus .${C} div { position: absolute; background-color: ${e3.selectionBackgroundOpaque.css};}${this._terminalSelector} .${C} div { position: absolute; background-color: ${e3.selectionInactiveBackgroundOpaque.css};}`;
            for (const [i4, s4] of e3.ansi.entries()) t3 += `${this._terminalSelector} .${g}${i4} { color: ${s4.css}; }${this._terminalSelector} .${g}${i4}.xterm-dim { color: ${d.color.multiplyOpacity(s4, 0.5).css}; }${this._terminalSelector} .${m}${i4} { background-color: ${s4.css}; }`;
            t3 += `${this._terminalSelector} .${g}${a.INVERTED_DEFAULT_COLOR} { color: ${d.color.opaque(e3.background).css}; }${this._terminalSelector} .${g}${a.INVERTED_DEFAULT_COLOR}.xterm-dim { color: ${d.color.multiplyOpacity(d.color.opaque(e3.background), 0.5).css}; }${this._terminalSelector} .${m}${a.INVERTED_DEFAULT_COLOR} { background-color: ${e3.foreground.css}; }`, this._themeStyleElement.textContent = t3;
          }
          _setDefaultSpacing() {
            const e3 = this.dimensions.css.cell.width - this._widthCache.get("W", false, false);
            this._rowContainer.style.letterSpacing = `${e3}px`, this._rowFactory.defaultSpacing = e3;
          }
          handleDevicePixelRatioChange() {
            this._updateDimensions(), this._widthCache.clear(), this._setDefaultSpacing();
          }
          _refreshRowElements(e3, t3) {
            for (let e4 = this._rowElements.length; e4 <= t3; e4++) {
              const e5 = this._document.createElement("div");
              this._rowContainer.appendChild(e5), this._rowElements.push(e5);
            }
            for (; this._rowElements.length > t3; ) this._rowContainer.removeChild(this._rowElements.pop());
          }
          handleResize(e3, t3) {
            this._refreshRowElements(e3, t3), this._updateDimensions(), this.handleSelectionChanged(this._selectionRenderModel.selectionStart, this._selectionRenderModel.selectionEnd, this._selectionRenderModel.columnSelectMode);
          }
          handleCharSizeChanged() {
            this._updateDimensions(), this._widthCache.clear(), this._setDefaultSpacing();
          }
          handleBlur() {
            this._rowContainer.classList.remove(S), this.renderRows(0, this._bufferService.rows - 1);
          }
          handleFocus() {
            this._rowContainer.classList.add(S), this.renderRows(this._bufferService.buffer.y, this._bufferService.buffer.y);
          }
          handleSelectionChanged(e3, t3, i3) {
            if (this._selectionContainer.replaceChildren(), this._rowFactory.handleSelectionChanged(e3, t3, i3), this.renderRows(0, this._bufferService.rows - 1), !e3 || !t3) return;
            this._selectionRenderModel.update(this._terminal, e3, t3, i3);
            const s3 = this._selectionRenderModel.viewportStartRow, r2 = this._selectionRenderModel.viewportEndRow, n2 = this._selectionRenderModel.viewportCappedStartRow, o2 = this._selectionRenderModel.viewportCappedEndRow;
            if (n2 >= this._bufferService.rows || o2 < 0) return;
            const a2 = this._document.createDocumentFragment();
            if (i3) {
              const i4 = e3[0] > t3[0];
              a2.appendChild(this._createSelectionElement(n2, i4 ? t3[0] : e3[0], i4 ? e3[0] : t3[0], o2 - n2 + 1));
            } else {
              const i4 = s3 === n2 ? e3[0] : 0, h2 = n2 === r2 ? t3[0] : this._bufferService.cols;
              a2.appendChild(this._createSelectionElement(n2, i4, h2));
              const c2 = o2 - n2 - 1;
              if (a2.appendChild(this._createSelectionElement(n2 + 1, 0, this._bufferService.cols, c2)), n2 !== o2) {
                const e4 = r2 === o2 ? t3[0] : this._bufferService.cols;
                a2.appendChild(this._createSelectionElement(o2, 0, e4));
              }
            }
            this._selectionContainer.appendChild(a2);
          }
          _createSelectionElement(e3, t3, i3, s3 = 1) {
            const r2 = this._document.createElement("div"), n2 = t3 * this.dimensions.css.cell.width;
            let o2 = this.dimensions.css.cell.width * (i3 - t3);
            return n2 + o2 > this.dimensions.css.canvas.width && (o2 = this.dimensions.css.canvas.width - n2), r2.style.height = s3 * this.dimensions.css.cell.height + "px", r2.style.top = e3 * this.dimensions.css.cell.height + "px", r2.style.left = `${n2}px`, r2.style.width = `${o2}px`, r2;
          }
          handleCursorMove() {
          }
          _handleOptionsChanged() {
            this._updateDimensions(), this._injectCss(this._themeService.colors), this._widthCache.setFont(this._optionsService.rawOptions.fontFamily, this._optionsService.rawOptions.fontSize, this._optionsService.rawOptions.fontWeight, this._optionsService.rawOptions.fontWeightBold), this._setDefaultSpacing();
          }
          clear() {
            for (const e3 of this._rowElements) e3.replaceChildren();
          }
          renderRows(e3, t3) {
            const i3 = this._bufferService.buffer, s3 = i3.ybase + i3.y, r2 = Math.min(i3.x, this._bufferService.cols - 1), n2 = this._optionsService.rawOptions.cursorBlink, o2 = this._optionsService.rawOptions.cursorStyle, a2 = this._optionsService.rawOptions.cursorInactiveStyle;
            for (let h2 = e3; h2 <= t3; h2++) {
              const e4 = h2 + i3.ydisp, t4 = this._rowElements[h2], c2 = i3.lines.get(e4);
              if (!t4 || !c2) break;
              t4.replaceChildren(...this._rowFactory.createRow(c2, e4, e4 === s3, o2, a2, r2, n2, this.dimensions.css.cell.width, this._widthCache, -1, -1));
            }
          }
          get _terminalSelector() {
            return `.${v}${this._terminalClass}`;
          }
          _handleLinkHover(e3) {
            this._setCellUnderline(e3.x1, e3.x2, e3.y1, e3.y2, e3.cols, true);
          }
          _handleLinkLeave(e3) {
            this._setCellUnderline(e3.x1, e3.x2, e3.y1, e3.y2, e3.cols, false);
          }
          _setCellUnderline(e3, t3, i3, s3, r2, n2) {
            i3 < 0 && (e3 = 0), s3 < 0 && (t3 = 0);
            const o2 = this._bufferService.rows - 1;
            i3 = Math.max(Math.min(i3, o2), 0), s3 = Math.max(Math.min(s3, o2), 0), r2 = Math.min(r2, this._bufferService.cols);
            const a2 = this._bufferService.buffer, h2 = a2.ybase + a2.y, c2 = Math.min(a2.x, r2 - 1), l2 = this._optionsService.rawOptions.cursorBlink, d2 = this._optionsService.rawOptions.cursorStyle, _2 = this._optionsService.rawOptions.cursorInactiveStyle;
            for (let o3 = i3; o3 <= s3; ++o3) {
              const u2 = o3 + a2.ydisp, f2 = this._rowElements[o3], v2 = a2.lines.get(u2);
              if (!f2 || !v2) break;
              f2.replaceChildren(...this._rowFactory.createRow(v2, u2, u2 === h2, d2, _2, c2, l2, this.dimensions.css.cell.width, this._widthCache, n2 ? o3 === i3 ? e3 : 0 : -1, n2 ? (o3 === s3 ? t3 : r2) - 1 : -1));
            }
          }
        };
        t2.DomRenderer = w = s2([r(7, f.IInstantiationService), r(8, l.ICharSizeService), r(9, f.IOptionsService), r(10, f.IBufferService), r(11, l.ICoreBrowserService), r(12, l.IThemeService)], w);
      }, 3787: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.DomRendererRowFactory = void 0;
        const n = i2(2223), o = i2(643), a = i2(511), h = i2(2585), c = i2(8055), l = i2(4725), d = i2(4269), _ = i2(6171), u = i2(3734);
        let f = t2.DomRendererRowFactory = class {
          constructor(e3, t3, i3, s3, r2, n2, o2) {
            this._document = e3, this._characterJoinerService = t3, this._optionsService = i3, this._coreBrowserService = s3, this._coreService = r2, this._decorationService = n2, this._themeService = o2, this._workCell = new a.CellData(), this._columnSelectMode = false, this.defaultSpacing = 0;
          }
          handleSelectionChanged(e3, t3, i3) {
            this._selectionStart = e3, this._selectionEnd = t3, this._columnSelectMode = i3;
          }
          createRow(e3, t3, i3, s3, r2, a2, h2, l2, _2, f2, p) {
            const g = [], m = this._characterJoinerService.getJoinedCharacters(t3), S = this._themeService.colors;
            let C, b = e3.getNoBgTrimmedLength();
            i3 && b < a2 + 1 && (b = a2 + 1);
            let w = 0, y = "", E = 0, k = 0, L = 0, D = false, R = 0, x = false, A = 0;
            const B = [], T = -1 !== f2 && -1 !== p;
            for (let M = 0; M < b; M++) {
              e3.loadCell(M, this._workCell);
              let b2 = this._workCell.getWidth();
              if (0 === b2) continue;
              let O = false, P = M, I = this._workCell;
              if (m.length > 0 && M === m[0][0]) {
                O = true;
                const t4 = m.shift();
                I = new d.JoinedCellData(this._workCell, e3.translateToString(true, t4[0], t4[1]), t4[1] - t4[0]), P = t4[1] - 1, b2 = I.getWidth();
              }
              const H = this._isCellInSelection(M, t3), F = i3 && M === a2, W = T && M >= f2 && M <= p;
              let U = false;
              this._decorationService.forEachDecorationAtCell(M, t3, void 0, ((e4) => {
                U = true;
              }));
              let N = I.getChars() || o.WHITESPACE_CELL_CHAR;
              if (" " === N && (I.isUnderline() || I.isOverline()) && (N = "\xA0"), A = b2 * l2 - _2.get(N, I.isBold(), I.isItalic()), C) {
                if (w && (H && x || !H && !x && I.bg === E) && (H && x && S.selectionForeground || I.fg === k) && I.extended.ext === L && W === D && A === R && !F && !O && !U) {
                  I.isInvisible() ? y += o.WHITESPACE_CELL_CHAR : y += N, w++;
                  continue;
                }
                w && (C.textContent = y), C = this._document.createElement("span"), w = 0, y = "";
              } else C = this._document.createElement("span");
              if (E = I.bg, k = I.fg, L = I.extended.ext, D = W, R = A, x = H, O && a2 >= M && a2 <= P && (a2 = M), !this._coreService.isCursorHidden && F && this._coreService.isCursorInitialized) {
                if (B.push("xterm-cursor"), this._coreBrowserService.isFocused) h2 && B.push("xterm-cursor-blink"), B.push("bar" === s3 ? "xterm-cursor-bar" : "underline" === s3 ? "xterm-cursor-underline" : "xterm-cursor-block");
                else if (r2) switch (r2) {
                  case "outline":
                    B.push("xterm-cursor-outline");
                    break;
                  case "block":
                    B.push("xterm-cursor-block");
                    break;
                  case "bar":
                    B.push("xterm-cursor-bar");
                    break;
                  case "underline":
                    B.push("xterm-cursor-underline");
                }
              }
              if (I.isBold() && B.push("xterm-bold"), I.isItalic() && B.push("xterm-italic"), I.isDim() && B.push("xterm-dim"), y = I.isInvisible() ? o.WHITESPACE_CELL_CHAR : I.getChars() || o.WHITESPACE_CELL_CHAR, I.isUnderline() && (B.push(`xterm-underline-${I.extended.underlineStyle}`), " " === y && (y = "\xA0"), !I.isUnderlineColorDefault())) if (I.isUnderlineColorRGB()) C.style.textDecorationColor = `rgb(${u.AttributeData.toColorRGB(I.getUnderlineColor()).join(",")})`;
              else {
                let e4 = I.getUnderlineColor();
                this._optionsService.rawOptions.drawBoldTextInBrightColors && I.isBold() && e4 < 8 && (e4 += 8), C.style.textDecorationColor = S.ansi[e4].css;
              }
              I.isOverline() && (B.push("xterm-overline"), " " === y && (y = "\xA0")), I.isStrikethrough() && B.push("xterm-strikethrough"), W && (C.style.textDecoration = "underline");
              let $ = I.getFgColor(), j = I.getFgColorMode(), z = I.getBgColor(), K = I.getBgColorMode();
              const q = !!I.isInverse();
              if (q) {
                const e4 = $;
                $ = z, z = e4;
                const t4 = j;
                j = K, K = t4;
              }
              let V, G, X, J = false;
              switch (this._decorationService.forEachDecorationAtCell(M, t3, void 0, ((e4) => {
                "top" !== e4.options.layer && J || (e4.backgroundColorRGB && (K = 50331648, z = e4.backgroundColorRGB.rgba >> 8 & 16777215, V = e4.backgroundColorRGB), e4.foregroundColorRGB && (j = 50331648, $ = e4.foregroundColorRGB.rgba >> 8 & 16777215, G = e4.foregroundColorRGB), J = "top" === e4.options.layer);
              })), !J && H && (V = this._coreBrowserService.isFocused ? S.selectionBackgroundOpaque : S.selectionInactiveBackgroundOpaque, z = V.rgba >> 8 & 16777215, K = 50331648, J = true, S.selectionForeground && (j = 50331648, $ = S.selectionForeground.rgba >> 8 & 16777215, G = S.selectionForeground)), J && B.push("xterm-decoration-top"), K) {
                case 16777216:
                case 33554432:
                  X = S.ansi[z], B.push(`xterm-bg-${z}`);
                  break;
                case 50331648:
                  X = c.channels.toColor(z >> 16, z >> 8 & 255, 255 & z), this._addStyle(C, `background-color:#${v((z >>> 0).toString(16), "0", 6)}`);
                  break;
                default:
                  q ? (X = S.foreground, B.push(`xterm-bg-${n.INVERTED_DEFAULT_COLOR}`)) : X = S.background;
              }
              switch (V || I.isDim() && (V = c.color.multiplyOpacity(X, 0.5)), j) {
                case 16777216:
                case 33554432:
                  I.isBold() && $ < 8 && this._optionsService.rawOptions.drawBoldTextInBrightColors && ($ += 8), this._applyMinimumContrast(C, X, S.ansi[$], I, V, void 0) || B.push(`xterm-fg-${$}`);
                  break;
                case 50331648:
                  const e4 = c.channels.toColor($ >> 16 & 255, $ >> 8 & 255, 255 & $);
                  this._applyMinimumContrast(C, X, e4, I, V, G) || this._addStyle(C, `color:#${v($.toString(16), "0", 6)}`);
                  break;
                default:
                  this._applyMinimumContrast(C, X, S.foreground, I, V, G) || q && B.push(`xterm-fg-${n.INVERTED_DEFAULT_COLOR}`);
              }
              B.length && (C.className = B.join(" "), B.length = 0), F || O || U ? C.textContent = y : w++, A !== this.defaultSpacing && (C.style.letterSpacing = `${A}px`), g.push(C), M = P;
            }
            return C && w && (C.textContent = y), g;
          }
          _applyMinimumContrast(e3, t3, i3, s3, r2, n2) {
            if (1 === this._optionsService.rawOptions.minimumContrastRatio || (0, _.treatGlyphAsBackgroundColor)(s3.getCode())) return false;
            const o2 = this._getContrastCache(s3);
            let a2;
            if (r2 || n2 || (a2 = o2.getColor(t3.rgba, i3.rgba)), void 0 === a2) {
              const e4 = this._optionsService.rawOptions.minimumContrastRatio / (s3.isDim() ? 2 : 1);
              a2 = c.color.ensureContrastRatio(r2 || t3, n2 || i3, e4), o2.setColor((r2 || t3).rgba, (n2 || i3).rgba, a2 ?? null);
            }
            return !!a2 && (this._addStyle(e3, `color:${a2.css}`), true);
          }
          _getContrastCache(e3) {
            return e3.isDim() ? this._themeService.colors.halfContrastCache : this._themeService.colors.contrastCache;
          }
          _addStyle(e3, t3) {
            e3.setAttribute("style", `${e3.getAttribute("style") || ""}${t3};`);
          }
          _isCellInSelection(e3, t3) {
            const i3 = this._selectionStart, s3 = this._selectionEnd;
            return !(!i3 || !s3) && (this._columnSelectMode ? i3[0] <= s3[0] ? e3 >= i3[0] && t3 >= i3[1] && e3 < s3[0] && t3 <= s3[1] : e3 < i3[0] && t3 >= i3[1] && e3 >= s3[0] && t3 <= s3[1] : t3 > i3[1] && t3 < s3[1] || i3[1] === s3[1] && t3 === i3[1] && e3 >= i3[0] && e3 < s3[0] || i3[1] < s3[1] && t3 === s3[1] && e3 < s3[0] || i3[1] < s3[1] && t3 === i3[1] && e3 >= i3[0]);
          }
        };
        function v(e3, t3, i3) {
          for (; e3.length < i3; ) e3 = t3 + e3;
          return e3;
        }
        t2.DomRendererRowFactory = f = s2([r(1, l.ICharacterJoinerService), r(2, h.IOptionsService), r(3, l.ICoreBrowserService), r(4, h.ICoreService), r(5, h.IDecorationService), r(6, l.IThemeService)], f);
      }, 2550: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.WidthCache = void 0, t2.WidthCache = class {
          constructor(e3, t3) {
            this._flat = new Float32Array(256), this._font = "", this._fontSize = 0, this._weight = "normal", this._weightBold = "bold", this._measureElements = [], this._container = e3.createElement("div"), this._container.classList.add("xterm-width-cache-measure-container"), this._container.setAttribute("aria-hidden", "true"), this._container.style.whiteSpace = "pre", this._container.style.fontKerning = "none";
            const i2 = e3.createElement("span");
            i2.classList.add("xterm-char-measure-element");
            const s2 = e3.createElement("span");
            s2.classList.add("xterm-char-measure-element"), s2.style.fontWeight = "bold";
            const r = e3.createElement("span");
            r.classList.add("xterm-char-measure-element"), r.style.fontStyle = "italic";
            const n = e3.createElement("span");
            n.classList.add("xterm-char-measure-element"), n.style.fontWeight = "bold", n.style.fontStyle = "italic", this._measureElements = [i2, s2, r, n], this._container.appendChild(i2), this._container.appendChild(s2), this._container.appendChild(r), this._container.appendChild(n), t3.appendChild(this._container), this.clear();
          }
          dispose() {
            this._container.remove(), this._measureElements.length = 0, this._holey = void 0;
          }
          clear() {
            this._flat.fill(-9999), this._holey = /* @__PURE__ */ new Map();
          }
          setFont(e3, t3, i2, s2) {
            e3 === this._font && t3 === this._fontSize && i2 === this._weight && s2 === this._weightBold || (this._font = e3, this._fontSize = t3, this._weight = i2, this._weightBold = s2, this._container.style.fontFamily = this._font, this._container.style.fontSize = `${this._fontSize}px`, this._measureElements[0].style.fontWeight = `${i2}`, this._measureElements[1].style.fontWeight = `${s2}`, this._measureElements[2].style.fontWeight = `${i2}`, this._measureElements[3].style.fontWeight = `${s2}`, this.clear());
          }
          get(e3, t3, i2) {
            let s2 = 0;
            if (!t3 && !i2 && 1 === e3.length && (s2 = e3.charCodeAt(0)) < 256) {
              if (-9999 !== this._flat[s2]) return this._flat[s2];
              const t4 = this._measure(e3, 0);
              return t4 > 0 && (this._flat[s2] = t4), t4;
            }
            let r = e3;
            t3 && (r += "B"), i2 && (r += "I");
            let n = this._holey.get(r);
            if (void 0 === n) {
              let s3 = 0;
              t3 && (s3 |= 1), i2 && (s3 |= 2), n = this._measure(e3, s3), n > 0 && this._holey.set(r, n);
            }
            return n;
          }
          _measure(e3, t3) {
            const i2 = this._measureElements[t3];
            return i2.textContent = e3.repeat(32), i2.offsetWidth / 32;
          }
        };
      }, 2223: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.TEXT_BASELINE = t2.DIM_OPACITY = t2.INVERTED_DEFAULT_COLOR = void 0;
        const s2 = i2(6114);
        t2.INVERTED_DEFAULT_COLOR = 257, t2.DIM_OPACITY = 0.5, t2.TEXT_BASELINE = s2.isFirefox || s2.isLegacyEdge ? "bottom" : "ideographic";
      }, 6171: (e2, t2) => {
        function i2(e3) {
          return 57508 <= e3 && e3 <= 57558;
        }
        function s2(e3) {
          return e3 >= 128512 && e3 <= 128591 || e3 >= 127744 && e3 <= 128511 || e3 >= 128640 && e3 <= 128767 || e3 >= 9728 && e3 <= 9983 || e3 >= 9984 && e3 <= 10175 || e3 >= 65024 && e3 <= 65039 || e3 >= 129280 && e3 <= 129535 || e3 >= 127462 && e3 <= 127487;
        }
        Object.defineProperty(t2, "__esModule", { value: true }), t2.computeNextVariantOffset = t2.createRenderDimensions = t2.treatGlyphAsBackgroundColor = t2.allowRescaling = t2.isEmoji = t2.isRestrictedPowerlineGlyph = t2.isPowerlineGlyph = t2.throwIfFalsy = void 0, t2.throwIfFalsy = function(e3) {
          if (!e3) throw new Error("value must not be falsy");
          return e3;
        }, t2.isPowerlineGlyph = i2, t2.isRestrictedPowerlineGlyph = function(e3) {
          return 57520 <= e3 && e3 <= 57527;
        }, t2.isEmoji = s2, t2.allowRescaling = function(e3, t3, r, n) {
          return 1 === t3 && r > Math.ceil(1.5 * n) && void 0 !== e3 && e3 > 255 && !s2(e3) && !i2(e3) && !(function(e4) {
            return 57344 <= e4 && e4 <= 63743;
          })(e3);
        }, t2.treatGlyphAsBackgroundColor = function(e3) {
          return i2(e3) || (function(e4) {
            return 9472 <= e4 && e4 <= 9631;
          })(e3);
        }, t2.createRenderDimensions = function() {
          return { css: { canvas: { width: 0, height: 0 }, cell: { width: 0, height: 0 } }, device: { canvas: { width: 0, height: 0 }, cell: { width: 0, height: 0 }, char: { width: 0, height: 0, left: 0, top: 0 } } };
        }, t2.computeNextVariantOffset = function(e3, t3, i3 = 0) {
          return (e3 - (2 * Math.round(t3) - i3)) % (2 * Math.round(t3));
        };
      }, 6052: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.createSelectionRenderModel = void 0;
        class i2 {
          constructor() {
            this.clear();
          }
          clear() {
            this.hasSelection = false, this.columnSelectMode = false, this.viewportStartRow = 0, this.viewportEndRow = 0, this.viewportCappedStartRow = 0, this.viewportCappedEndRow = 0, this.startCol = 0, this.endCol = 0, this.selectionStart = void 0, this.selectionEnd = void 0;
          }
          update(e3, t3, i3, s2 = false) {
            if (this.selectionStart = t3, this.selectionEnd = i3, !t3 || !i3 || t3[0] === i3[0] && t3[1] === i3[1]) return void this.clear();
            const r = e3.buffers.active.ydisp, n = t3[1] - r, o = i3[1] - r, a = Math.max(n, 0), h = Math.min(o, e3.rows - 1);
            a >= e3.rows || h < 0 ? this.clear() : (this.hasSelection = true, this.columnSelectMode = s2, this.viewportStartRow = n, this.viewportEndRow = o, this.viewportCappedStartRow = a, this.viewportCappedEndRow = h, this.startCol = t3[0], this.endCol = i3[0]);
          }
          isCellSelected(e3, t3, i3) {
            return !!this.hasSelection && (i3 -= e3.buffer.active.viewportY, this.columnSelectMode ? this.startCol <= this.endCol ? t3 >= this.startCol && i3 >= this.viewportCappedStartRow && t3 < this.endCol && i3 <= this.viewportCappedEndRow : t3 < this.startCol && i3 >= this.viewportCappedStartRow && t3 >= this.endCol && i3 <= this.viewportCappedEndRow : i3 > this.viewportStartRow && i3 < this.viewportEndRow || this.viewportStartRow === this.viewportEndRow && i3 === this.viewportStartRow && t3 >= this.startCol && t3 < this.endCol || this.viewportStartRow < this.viewportEndRow && i3 === this.viewportEndRow && t3 < this.endCol || this.viewportStartRow < this.viewportEndRow && i3 === this.viewportStartRow && t3 >= this.startCol);
          }
        }
        t2.createSelectionRenderModel = function() {
          return new i2();
        };
      }, 456: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.SelectionModel = void 0, t2.SelectionModel = class {
          constructor(e3) {
            this._bufferService = e3, this.isSelectAllActive = false, this.selectionStartLength = 0;
          }
          clearSelection() {
            this.selectionStart = void 0, this.selectionEnd = void 0, this.isSelectAllActive = false, this.selectionStartLength = 0;
          }
          get finalSelectionStart() {
            return this.isSelectAllActive ? [0, 0] : this.selectionEnd && this.selectionStart && this.areSelectionValuesReversed() ? this.selectionEnd : this.selectionStart;
          }
          get finalSelectionEnd() {
            if (this.isSelectAllActive) return [this._bufferService.cols, this._bufferService.buffer.ybase + this._bufferService.rows - 1];
            if (this.selectionStart) {
              if (!this.selectionEnd || this.areSelectionValuesReversed()) {
                const e3 = this.selectionStart[0] + this.selectionStartLength;
                return e3 > this._bufferService.cols ? e3 % this._bufferService.cols == 0 ? [this._bufferService.cols, this.selectionStart[1] + Math.floor(e3 / this._bufferService.cols) - 1] : [e3 % this._bufferService.cols, this.selectionStart[1] + Math.floor(e3 / this._bufferService.cols)] : [e3, this.selectionStart[1]];
              }
              if (this.selectionStartLength && this.selectionEnd[1] === this.selectionStart[1]) {
                const e3 = this.selectionStart[0] + this.selectionStartLength;
                return e3 > this._bufferService.cols ? [e3 % this._bufferService.cols, this.selectionStart[1] + Math.floor(e3 / this._bufferService.cols)] : [Math.max(e3, this.selectionEnd[0]), this.selectionEnd[1]];
              }
              return this.selectionEnd;
            }
          }
          areSelectionValuesReversed() {
            const e3 = this.selectionStart, t3 = this.selectionEnd;
            return !(!e3 || !t3) && (e3[1] > t3[1] || e3[1] === t3[1] && e3[0] > t3[0]);
          }
          handleTrim(e3) {
            return this.selectionStart && (this.selectionStart[1] -= e3), this.selectionEnd && (this.selectionEnd[1] -= e3), this.selectionEnd && this.selectionEnd[1] < 0 ? (this.clearSelection(), true) : (this.selectionStart && this.selectionStart[1] < 0 && (this.selectionStart[1] = 0), false);
          }
        };
      }, 428: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.CharSizeService = void 0;
        const n = i2(2585), o = i2(8460), a = i2(844);
        let h = t2.CharSizeService = class extends a.Disposable {
          get hasValidSize() {
            return this.width > 0 && this.height > 0;
          }
          constructor(e3, t3, i3) {
            super(), this._optionsService = i3, this.width = 0, this.height = 0, this._onCharSizeChange = this.register(new o.EventEmitter()), this.onCharSizeChange = this._onCharSizeChange.event;
            try {
              this._measureStrategy = this.register(new d(this._optionsService));
            } catch {
              this._measureStrategy = this.register(new l(e3, t3, this._optionsService));
            }
            this.register(this._optionsService.onMultipleOptionChange(["fontFamily", "fontSize"], (() => this.measure())));
          }
          measure() {
            const e3 = this._measureStrategy.measure();
            e3.width === this.width && e3.height === this.height || (this.width = e3.width, this.height = e3.height, this._onCharSizeChange.fire());
          }
        };
        t2.CharSizeService = h = s2([r(2, n.IOptionsService)], h);
        class c extends a.Disposable {
          constructor() {
            super(...arguments), this._result = { width: 0, height: 0 };
          }
          _validateAndSet(e3, t3) {
            void 0 !== e3 && e3 > 0 && void 0 !== t3 && t3 > 0 && (this._result.width = e3, this._result.height = t3);
          }
        }
        class l extends c {
          constructor(e3, t3, i3) {
            super(), this._document = e3, this._parentElement = t3, this._optionsService = i3, this._measureElement = this._document.createElement("span"), this._measureElement.classList.add("xterm-char-measure-element"), this._measureElement.textContent = "W".repeat(32), this._measureElement.setAttribute("aria-hidden", "true"), this._measureElement.style.whiteSpace = "pre", this._measureElement.style.fontKerning = "none", this._parentElement.appendChild(this._measureElement);
          }
          measure() {
            return this._measureElement.style.fontFamily = this._optionsService.rawOptions.fontFamily, this._measureElement.style.fontSize = `${this._optionsService.rawOptions.fontSize}px`, this._validateAndSet(Number(this._measureElement.offsetWidth) / 32, Number(this._measureElement.offsetHeight)), this._result;
          }
        }
        class d extends c {
          constructor(e3) {
            super(), this._optionsService = e3, this._canvas = new OffscreenCanvas(100, 100), this._ctx = this._canvas.getContext("2d");
            const t3 = this._ctx.measureText("W");
            if (!("width" in t3 && "fontBoundingBoxAscent" in t3 && "fontBoundingBoxDescent" in t3)) throw new Error("Required font metrics not supported");
          }
          measure() {
            this._ctx.font = `${this._optionsService.rawOptions.fontSize}px ${this._optionsService.rawOptions.fontFamily}`;
            const e3 = this._ctx.measureText("W");
            return this._validateAndSet(e3.width, e3.fontBoundingBoxAscent + e3.fontBoundingBoxDescent), this._result;
          }
        }
      }, 4269: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.CharacterJoinerService = t2.JoinedCellData = void 0;
        const n = i2(3734), o = i2(643), a = i2(511), h = i2(2585);
        class c extends n.AttributeData {
          constructor(e3, t3, i3) {
            super(), this.content = 0, this.combinedData = "", this.fg = e3.fg, this.bg = e3.bg, this.combinedData = t3, this._width = i3;
          }
          isCombined() {
            return 2097152;
          }
          getWidth() {
            return this._width;
          }
          getChars() {
            return this.combinedData;
          }
          getCode() {
            return 2097151;
          }
          setFromCharData(e3) {
            throw new Error("not implemented");
          }
          getAsCharData() {
            return [this.fg, this.getChars(), this.getWidth(), this.getCode()];
          }
        }
        t2.JoinedCellData = c;
        let l = t2.CharacterJoinerService = class e3 {
          constructor(e4) {
            this._bufferService = e4, this._characterJoiners = [], this._nextCharacterJoinerId = 0, this._workCell = new a.CellData();
          }
          register(e4) {
            const t3 = { id: this._nextCharacterJoinerId++, handler: e4 };
            return this._characterJoiners.push(t3), t3.id;
          }
          deregister(e4) {
            for (let t3 = 0; t3 < this._characterJoiners.length; t3++) if (this._characterJoiners[t3].id === e4) return this._characterJoiners.splice(t3, 1), true;
            return false;
          }
          getJoinedCharacters(e4) {
            if (0 === this._characterJoiners.length) return [];
            const t3 = this._bufferService.buffer.lines.get(e4);
            if (!t3 || 0 === t3.length) return [];
            const i3 = [], s3 = t3.translateToString(true);
            let r2 = 0, n2 = 0, a2 = 0, h2 = t3.getFg(0), c2 = t3.getBg(0);
            for (let e5 = 0; e5 < t3.getTrimmedLength(); e5++) if (t3.loadCell(e5, this._workCell), 0 !== this._workCell.getWidth()) {
              if (this._workCell.fg !== h2 || this._workCell.bg !== c2) {
                if (e5 - r2 > 1) {
                  const e6 = this._getJoinedRanges(s3, a2, n2, t3, r2);
                  for (let t4 = 0; t4 < e6.length; t4++) i3.push(e6[t4]);
                }
                r2 = e5, a2 = n2, h2 = this._workCell.fg, c2 = this._workCell.bg;
              }
              n2 += this._workCell.getChars().length || o.WHITESPACE_CELL_CHAR.length;
            }
            if (this._bufferService.cols - r2 > 1) {
              const e5 = this._getJoinedRanges(s3, a2, n2, t3, r2);
              for (let t4 = 0; t4 < e5.length; t4++) i3.push(e5[t4]);
            }
            return i3;
          }
          _getJoinedRanges(t3, i3, s3, r2, n2) {
            const o2 = t3.substring(i3, s3);
            let a2 = [];
            try {
              a2 = this._characterJoiners[0].handler(o2);
            } catch (e4) {
              console.error(e4);
            }
            for (let t4 = 1; t4 < this._characterJoiners.length; t4++) try {
              const i4 = this._characterJoiners[t4].handler(o2);
              for (let t5 = 0; t5 < i4.length; t5++) e3._mergeRanges(a2, i4[t5]);
            } catch (e4) {
              console.error(e4);
            }
            return this._stringRangesToCellRanges(a2, r2, n2), a2;
          }
          _stringRangesToCellRanges(e4, t3, i3) {
            let s3 = 0, r2 = false, n2 = 0, a2 = e4[s3];
            if (a2) {
              for (let h2 = i3; h2 < this._bufferService.cols; h2++) {
                const i4 = t3.getWidth(h2), c2 = t3.getString(h2).length || o.WHITESPACE_CELL_CHAR.length;
                if (0 !== i4) {
                  if (!r2 && a2[0] <= n2 && (a2[0] = h2, r2 = true), a2[1] <= n2) {
                    if (a2[1] = h2, a2 = e4[++s3], !a2) break;
                    a2[0] <= n2 ? (a2[0] = h2, r2 = true) : r2 = false;
                  }
                  n2 += c2;
                }
              }
              a2 && (a2[1] = this._bufferService.cols);
            }
          }
          static _mergeRanges(e4, t3) {
            let i3 = false;
            for (let s3 = 0; s3 < e4.length; s3++) {
              const r2 = e4[s3];
              if (i3) {
                if (t3[1] <= r2[0]) return e4[s3 - 1][1] = t3[1], e4;
                if (t3[1] <= r2[1]) return e4[s3 - 1][1] = Math.max(t3[1], r2[1]), e4.splice(s3, 1), e4;
                e4.splice(s3, 1), s3--;
              } else {
                if (t3[1] <= r2[0]) return e4.splice(s3, 0, t3), e4;
                if (t3[1] <= r2[1]) return r2[0] = Math.min(t3[0], r2[0]), e4;
                t3[0] < r2[1] && (r2[0] = Math.min(t3[0], r2[0]), i3 = true);
              }
            }
            return i3 ? e4[e4.length - 1][1] = t3[1] : e4.push(t3), e4;
          }
        };
        t2.CharacterJoinerService = l = s2([r(0, h.IBufferService)], l);
      }, 5114: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.CoreBrowserService = void 0;
        const s2 = i2(844), r = i2(8460), n = i2(3656);
        class o extends s2.Disposable {
          constructor(e3, t3, i3) {
            super(), this._textarea = e3, this._window = t3, this.mainDocument = i3, this._isFocused = false, this._cachedIsFocused = void 0, this._screenDprMonitor = new a(this._window), this._onDprChange = this.register(new r.EventEmitter()), this.onDprChange = this._onDprChange.event, this._onWindowChange = this.register(new r.EventEmitter()), this.onWindowChange = this._onWindowChange.event, this.register(this.onWindowChange(((e4) => this._screenDprMonitor.setWindow(e4)))), this.register((0, r.forwardEvent)(this._screenDprMonitor.onDprChange, this._onDprChange)), this._textarea.addEventListener("focus", (() => this._isFocused = true)), this._textarea.addEventListener("blur", (() => this._isFocused = false));
          }
          get window() {
            return this._window;
          }
          set window(e3) {
            this._window !== e3 && (this._window = e3, this._onWindowChange.fire(this._window));
          }
          get dpr() {
            return this.window.devicePixelRatio;
          }
          get isFocused() {
            return void 0 === this._cachedIsFocused && (this._cachedIsFocused = this._isFocused && this._textarea.ownerDocument.hasFocus(), queueMicrotask((() => this._cachedIsFocused = void 0))), this._cachedIsFocused;
          }
        }
        t2.CoreBrowserService = o;
        class a extends s2.Disposable {
          constructor(e3) {
            super(), this._parentWindow = e3, this._windowResizeListener = this.register(new s2.MutableDisposable()), this._onDprChange = this.register(new r.EventEmitter()), this.onDprChange = this._onDprChange.event, this._outerListener = () => this._setDprAndFireIfDiffers(), this._currentDevicePixelRatio = this._parentWindow.devicePixelRatio, this._updateDpr(), this._setWindowResizeListener(), this.register((0, s2.toDisposable)((() => this.clearListener())));
          }
          setWindow(e3) {
            this._parentWindow = e3, this._setWindowResizeListener(), this._setDprAndFireIfDiffers();
          }
          _setWindowResizeListener() {
            this._windowResizeListener.value = (0, n.addDisposableDomListener)(this._parentWindow, "resize", (() => this._setDprAndFireIfDiffers()));
          }
          _setDprAndFireIfDiffers() {
            this._parentWindow.devicePixelRatio !== this._currentDevicePixelRatio && this._onDprChange.fire(this._parentWindow.devicePixelRatio), this._updateDpr();
          }
          _updateDpr() {
            this._outerListener && (this._resolutionMediaMatchList?.removeListener(this._outerListener), this._currentDevicePixelRatio = this._parentWindow.devicePixelRatio, this._resolutionMediaMatchList = this._parentWindow.matchMedia(`screen and (resolution: ${this._parentWindow.devicePixelRatio}dppx)`), this._resolutionMediaMatchList.addListener(this._outerListener));
          }
          clearListener() {
            this._resolutionMediaMatchList && this._outerListener && (this._resolutionMediaMatchList.removeListener(this._outerListener), this._resolutionMediaMatchList = void 0, this._outerListener = void 0);
          }
        }
      }, 779: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.LinkProviderService = void 0;
        const s2 = i2(844);
        class r extends s2.Disposable {
          constructor() {
            super(), this.linkProviders = [], this.register((0, s2.toDisposable)((() => this.linkProviders.length = 0)));
          }
          registerLinkProvider(e3) {
            return this.linkProviders.push(e3), { dispose: () => {
              const t3 = this.linkProviders.indexOf(e3);
              -1 !== t3 && this.linkProviders.splice(t3, 1);
            } };
          }
        }
        t2.LinkProviderService = r;
      }, 8934: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.MouseService = void 0;
        const n = i2(4725), o = i2(9806);
        let a = t2.MouseService = class {
          constructor(e3, t3) {
            this._renderService = e3, this._charSizeService = t3;
          }
          getCoords(e3, t3, i3, s3, r2) {
            return (0, o.getCoords)(window, e3, t3, i3, s3, this._charSizeService.hasValidSize, this._renderService.dimensions.css.cell.width, this._renderService.dimensions.css.cell.height, r2);
          }
          getMouseReportCoords(e3, t3) {
            const i3 = (0, o.getCoordsRelativeToElement)(window, e3, t3);
            if (this._charSizeService.hasValidSize) return i3[0] = Math.min(Math.max(i3[0], 0), this._renderService.dimensions.css.canvas.width - 1), i3[1] = Math.min(Math.max(i3[1], 0), this._renderService.dimensions.css.canvas.height - 1), { col: Math.floor(i3[0] / this._renderService.dimensions.css.cell.width), row: Math.floor(i3[1] / this._renderService.dimensions.css.cell.height), x: Math.floor(i3[0]), y: Math.floor(i3[1]) };
          }
        };
        t2.MouseService = a = s2([r(0, n.IRenderService), r(1, n.ICharSizeService)], a);
      }, 3230: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.RenderService = void 0;
        const n = i2(6193), o = i2(4725), a = i2(8460), h = i2(844), c = i2(7226), l = i2(2585);
        let d = t2.RenderService = class extends h.Disposable {
          get dimensions() {
            return this._renderer.value.dimensions;
          }
          constructor(e3, t3, i3, s3, r2, o2, l2, d2) {
            super(), this._rowCount = e3, this._charSizeService = s3, this._renderer = this.register(new h.MutableDisposable()), this._pausedResizeTask = new c.DebouncedIdleTask(), this._observerDisposable = this.register(new h.MutableDisposable()), this._isPaused = false, this._needsFullRefresh = false, this._isNextRenderRedrawOnly = true, this._needsSelectionRefresh = false, this._canvasWidth = 0, this._canvasHeight = 0, this._selectionState = { start: void 0, end: void 0, columnSelectMode: false }, this._onDimensionsChange = this.register(new a.EventEmitter()), this.onDimensionsChange = this._onDimensionsChange.event, this._onRenderedViewportChange = this.register(new a.EventEmitter()), this.onRenderedViewportChange = this._onRenderedViewportChange.event, this._onRender = this.register(new a.EventEmitter()), this.onRender = this._onRender.event, this._onRefreshRequest = this.register(new a.EventEmitter()), this.onRefreshRequest = this._onRefreshRequest.event, this._renderDebouncer = new n.RenderDebouncer(((e4, t4) => this._renderRows(e4, t4)), l2), this.register(this._renderDebouncer), this.register(l2.onDprChange((() => this.handleDevicePixelRatioChange()))), this.register(o2.onResize((() => this._fullRefresh()))), this.register(o2.buffers.onBufferActivate((() => this._renderer.value?.clear()))), this.register(i3.onOptionChange((() => this._handleOptionsChanged()))), this.register(this._charSizeService.onCharSizeChange((() => this.handleCharSizeChanged()))), this.register(r2.onDecorationRegistered((() => this._fullRefresh()))), this.register(r2.onDecorationRemoved((() => this._fullRefresh()))), this.register(i3.onMultipleOptionChange(["customGlyphs", "drawBoldTextInBrightColors", "letterSpacing", "lineHeight", "fontFamily", "fontSize", "fontWeight", "fontWeightBold", "minimumContrastRatio", "rescaleOverlappingGlyphs"], (() => {
              this.clear(), this.handleResize(o2.cols, o2.rows), this._fullRefresh();
            }))), this.register(i3.onMultipleOptionChange(["cursorBlink", "cursorStyle"], (() => this.refreshRows(o2.buffer.y, o2.buffer.y, true)))), this.register(d2.onChangeColors((() => this._fullRefresh()))), this._registerIntersectionObserver(l2.window, t3), this.register(l2.onWindowChange(((e4) => this._registerIntersectionObserver(e4, t3))));
          }
          _registerIntersectionObserver(e3, t3) {
            if ("IntersectionObserver" in e3) {
              const i3 = new e3.IntersectionObserver(((e4) => this._handleIntersectionChange(e4[e4.length - 1])), { threshold: 0 });
              i3.observe(t3), this._observerDisposable.value = (0, h.toDisposable)((() => i3.disconnect()));
            }
          }
          _handleIntersectionChange(e3) {
            this._isPaused = void 0 === e3.isIntersecting ? 0 === e3.intersectionRatio : !e3.isIntersecting, this._isPaused || this._charSizeService.hasValidSize || this._charSizeService.measure(), !this._isPaused && this._needsFullRefresh && (this._pausedResizeTask.flush(), this.refreshRows(0, this._rowCount - 1), this._needsFullRefresh = false);
          }
          refreshRows(e3, t3, i3 = false) {
            this._isPaused ? this._needsFullRefresh = true : (i3 || (this._isNextRenderRedrawOnly = false), this._renderDebouncer.refresh(e3, t3, this._rowCount));
          }
          _renderRows(e3, t3) {
            this._renderer.value && (e3 = Math.min(e3, this._rowCount - 1), t3 = Math.min(t3, this._rowCount - 1), this._renderer.value.renderRows(e3, t3), this._needsSelectionRefresh && (this._renderer.value.handleSelectionChanged(this._selectionState.start, this._selectionState.end, this._selectionState.columnSelectMode), this._needsSelectionRefresh = false), this._isNextRenderRedrawOnly || this._onRenderedViewportChange.fire({ start: e3, end: t3 }), this._onRender.fire({ start: e3, end: t3 }), this._isNextRenderRedrawOnly = true);
          }
          resize(e3, t3) {
            this._rowCount = t3, this._fireOnCanvasResize();
          }
          _handleOptionsChanged() {
            this._renderer.value && (this.refreshRows(0, this._rowCount - 1), this._fireOnCanvasResize());
          }
          _fireOnCanvasResize() {
            this._renderer.value && (this._renderer.value.dimensions.css.canvas.width === this._canvasWidth && this._renderer.value.dimensions.css.canvas.height === this._canvasHeight || this._onDimensionsChange.fire(this._renderer.value.dimensions));
          }
          hasRenderer() {
            return !!this._renderer.value;
          }
          setRenderer(e3) {
            this._renderer.value = e3, this._renderer.value && (this._renderer.value.onRequestRedraw(((e4) => this.refreshRows(e4.start, e4.end, true))), this._needsSelectionRefresh = true, this._fullRefresh());
          }
          addRefreshCallback(e3) {
            return this._renderDebouncer.addRefreshCallback(e3);
          }
          _fullRefresh() {
            this._isPaused ? this._needsFullRefresh = true : this.refreshRows(0, this._rowCount - 1);
          }
          clearTextureAtlas() {
            this._renderer.value && (this._renderer.value.clearTextureAtlas?.(), this._fullRefresh());
          }
          handleDevicePixelRatioChange() {
            this._charSizeService.measure(), this._renderer.value && (this._renderer.value.handleDevicePixelRatioChange(), this.refreshRows(0, this._rowCount - 1));
          }
          handleResize(e3, t3) {
            this._renderer.value && (this._isPaused ? this._pausedResizeTask.set((() => this._renderer.value?.handleResize(e3, t3))) : this._renderer.value.handleResize(e3, t3), this._fullRefresh());
          }
          handleCharSizeChanged() {
            this._renderer.value?.handleCharSizeChanged();
          }
          handleBlur() {
            this._renderer.value?.handleBlur();
          }
          handleFocus() {
            this._renderer.value?.handleFocus();
          }
          handleSelectionChanged(e3, t3, i3) {
            this._selectionState.start = e3, this._selectionState.end = t3, this._selectionState.columnSelectMode = i3, this._renderer.value?.handleSelectionChanged(e3, t3, i3);
          }
          handleCursorMove() {
            this._renderer.value?.handleCursorMove();
          }
          clear() {
            this._renderer.value?.clear();
          }
        };
        t2.RenderService = d = s2([r(2, l.IOptionsService), r(3, o.ICharSizeService), r(4, l.IDecorationService), r(5, l.IBufferService), r(6, o.ICoreBrowserService), r(7, o.IThemeService)], d);
      }, 9312: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.SelectionService = void 0;
        const n = i2(9806), o = i2(9504), a = i2(456), h = i2(4725), c = i2(8460), l = i2(844), d = i2(6114), _ = i2(4841), u = i2(511), f = i2(2585), v = String.fromCharCode(160), p = new RegExp(v, "g");
        let g = t2.SelectionService = class extends l.Disposable {
          constructor(e3, t3, i3, s3, r2, n2, o2, h2, d2) {
            super(), this._element = e3, this._screenElement = t3, this._linkifier = i3, this._bufferService = s3, this._coreService = r2, this._mouseService = n2, this._optionsService = o2, this._renderService = h2, this._coreBrowserService = d2, this._dragScrollAmount = 0, this._enabled = true, this._workCell = new u.CellData(), this._mouseDownTimeStamp = 0, this._oldHasSelection = false, this._oldSelectionStart = void 0, this._oldSelectionEnd = void 0, this._onLinuxMouseSelection = this.register(new c.EventEmitter()), this.onLinuxMouseSelection = this._onLinuxMouseSelection.event, this._onRedrawRequest = this.register(new c.EventEmitter()), this.onRequestRedraw = this._onRedrawRequest.event, this._onSelectionChange = this.register(new c.EventEmitter()), this.onSelectionChange = this._onSelectionChange.event, this._onRequestScrollLines = this.register(new c.EventEmitter()), this.onRequestScrollLines = this._onRequestScrollLines.event, this._mouseMoveListener = (e4) => this._handleMouseMove(e4), this._mouseUpListener = (e4) => this._handleMouseUp(e4), this._coreService.onUserInput((() => {
              this.hasSelection && this.clearSelection();
            })), this._trimListener = this._bufferService.buffer.lines.onTrim(((e4) => this._handleTrim(e4))), this.register(this._bufferService.buffers.onBufferActivate(((e4) => this._handleBufferActivate(e4)))), this.enable(), this._model = new a.SelectionModel(this._bufferService), this._activeSelectionMode = 0, this.register((0, l.toDisposable)((() => {
              this._removeMouseDownListeners();
            })));
          }
          reset() {
            this.clearSelection();
          }
          disable() {
            this.clearSelection(), this._enabled = false;
          }
          enable() {
            this._enabled = true;
          }
          get selectionStart() {
            return this._model.finalSelectionStart;
          }
          get selectionEnd() {
            return this._model.finalSelectionEnd;
          }
          get hasSelection() {
            const e3 = this._model.finalSelectionStart, t3 = this._model.finalSelectionEnd;
            return !(!e3 || !t3 || e3[0] === t3[0] && e3[1] === t3[1]);
          }
          get selectionText() {
            const e3 = this._model.finalSelectionStart, t3 = this._model.finalSelectionEnd;
            if (!e3 || !t3) return "";
            const i3 = this._bufferService.buffer, s3 = [];
            if (3 === this._activeSelectionMode) {
              if (e3[0] === t3[0]) return "";
              const r2 = e3[0] < t3[0] ? e3[0] : t3[0], n2 = e3[0] < t3[0] ? t3[0] : e3[0];
              for (let o2 = e3[1]; o2 <= t3[1]; o2++) {
                const e4 = i3.translateBufferLineToString(o2, true, r2, n2);
                s3.push(e4);
              }
            } else {
              const r2 = e3[1] === t3[1] ? t3[0] : void 0;
              s3.push(i3.translateBufferLineToString(e3[1], true, e3[0], r2));
              for (let r3 = e3[1] + 1; r3 <= t3[1] - 1; r3++) {
                const e4 = i3.lines.get(r3), t4 = i3.translateBufferLineToString(r3, true);
                e4?.isWrapped ? s3[s3.length - 1] += t4 : s3.push(t4);
              }
              if (e3[1] !== t3[1]) {
                const e4 = i3.lines.get(t3[1]), r3 = i3.translateBufferLineToString(t3[1], true, 0, t3[0]);
                e4 && e4.isWrapped ? s3[s3.length - 1] += r3 : s3.push(r3);
              }
            }
            return s3.map(((e4) => e4.replace(p, " "))).join(d.isWindows ? "\r\n" : "\n");
          }
          clearSelection() {
            this._model.clearSelection(), this._removeMouseDownListeners(), this.refresh(), this._onSelectionChange.fire();
          }
          refresh(e3) {
            this._refreshAnimationFrame || (this._refreshAnimationFrame = this._coreBrowserService.window.requestAnimationFrame((() => this._refresh()))), d.isLinux && e3 && this.selectionText.length && this._onLinuxMouseSelection.fire(this.selectionText);
          }
          _refresh() {
            this._refreshAnimationFrame = void 0, this._onRedrawRequest.fire({ start: this._model.finalSelectionStart, end: this._model.finalSelectionEnd, columnSelectMode: 3 === this._activeSelectionMode });
          }
          _isClickInSelection(e3) {
            const t3 = this._getMouseBufferCoords(e3), i3 = this._model.finalSelectionStart, s3 = this._model.finalSelectionEnd;
            return !!(i3 && s3 && t3) && this._areCoordsInSelection(t3, i3, s3);
          }
          isCellInSelection(e3, t3) {
            const i3 = this._model.finalSelectionStart, s3 = this._model.finalSelectionEnd;
            return !(!i3 || !s3) && this._areCoordsInSelection([e3, t3], i3, s3);
          }
          _areCoordsInSelection(e3, t3, i3) {
            return e3[1] > t3[1] && e3[1] < i3[1] || t3[1] === i3[1] && e3[1] === t3[1] && e3[0] >= t3[0] && e3[0] < i3[0] || t3[1] < i3[1] && e3[1] === i3[1] && e3[0] < i3[0] || t3[1] < i3[1] && e3[1] === t3[1] && e3[0] >= t3[0];
          }
          _selectWordAtCursor(e3, t3) {
            const i3 = this._linkifier.currentLink?.link?.range;
            if (i3) return this._model.selectionStart = [i3.start.x - 1, i3.start.y - 1], this._model.selectionStartLength = (0, _.getRangeLength)(i3, this._bufferService.cols), this._model.selectionEnd = void 0, true;
            const s3 = this._getMouseBufferCoords(e3);
            return !!s3 && (this._selectWordAt(s3, t3), this._model.selectionEnd = void 0, true);
          }
          selectAll() {
            this._model.isSelectAllActive = true, this.refresh(), this._onSelectionChange.fire();
          }
          selectLines(e3, t3) {
            this._model.clearSelection(), e3 = Math.max(e3, 0), t3 = Math.min(t3, this._bufferService.buffer.lines.length - 1), this._model.selectionStart = [0, e3], this._model.selectionEnd = [this._bufferService.cols, t3], this.refresh(), this._onSelectionChange.fire();
          }
          _handleTrim(e3) {
            this._model.handleTrim(e3) && this.refresh();
          }
          _getMouseBufferCoords(e3) {
            const t3 = this._mouseService.getCoords(e3, this._screenElement, this._bufferService.cols, this._bufferService.rows, true);
            if (t3) return t3[0]--, t3[1]--, t3[1] += this._bufferService.buffer.ydisp, t3;
          }
          _getMouseEventScrollAmount(e3) {
            let t3 = (0, n.getCoordsRelativeToElement)(this._coreBrowserService.window, e3, this._screenElement)[1];
            const i3 = this._renderService.dimensions.css.canvas.height;
            return t3 >= 0 && t3 <= i3 ? 0 : (t3 > i3 && (t3 -= i3), t3 = Math.min(Math.max(t3, -50), 50), t3 /= 50, t3 / Math.abs(t3) + Math.round(14 * t3));
          }
          shouldForceSelection(e3) {
            return d.isMac ? e3.altKey && this._optionsService.rawOptions.macOptionClickForcesSelection : e3.shiftKey;
          }
          handleMouseDown(e3) {
            if (this._mouseDownTimeStamp = e3.timeStamp, (2 !== e3.button || !this.hasSelection) && 0 === e3.button) {
              if (!this._enabled) {
                if (!this.shouldForceSelection(e3)) return;
                e3.stopPropagation();
              }
              e3.preventDefault(), this._dragScrollAmount = 0, this._enabled && e3.shiftKey ? this._handleIncrementalClick(e3) : 1 === e3.detail ? this._handleSingleClick(e3) : 2 === e3.detail ? this._handleDoubleClick(e3) : 3 === e3.detail && this._handleTripleClick(e3), this._addMouseDownListeners(), this.refresh(true);
            }
          }
          _addMouseDownListeners() {
            this._screenElement.ownerDocument && (this._screenElement.ownerDocument.addEventListener("mousemove", this._mouseMoveListener), this._screenElement.ownerDocument.addEventListener("mouseup", this._mouseUpListener)), this._dragScrollIntervalTimer = this._coreBrowserService.window.setInterval((() => this._dragScroll()), 50);
          }
          _removeMouseDownListeners() {
            this._screenElement.ownerDocument && (this._screenElement.ownerDocument.removeEventListener("mousemove", this._mouseMoveListener), this._screenElement.ownerDocument.removeEventListener("mouseup", this._mouseUpListener)), this._coreBrowserService.window.clearInterval(this._dragScrollIntervalTimer), this._dragScrollIntervalTimer = void 0;
          }
          _handleIncrementalClick(e3) {
            this._model.selectionStart && (this._model.selectionEnd = this._getMouseBufferCoords(e3));
          }
          _handleSingleClick(e3) {
            if (this._model.selectionStartLength = 0, this._model.isSelectAllActive = false, this._activeSelectionMode = this.shouldColumnSelect(e3) ? 3 : 0, this._model.selectionStart = this._getMouseBufferCoords(e3), !this._model.selectionStart) return;
            this._model.selectionEnd = void 0;
            const t3 = this._bufferService.buffer.lines.get(this._model.selectionStart[1]);
            t3 && t3.length !== this._model.selectionStart[0] && 0 === t3.hasWidth(this._model.selectionStart[0]) && this._model.selectionStart[0]++;
          }
          _handleDoubleClick(e3) {
            this._selectWordAtCursor(e3, true) && (this._activeSelectionMode = 1);
          }
          _handleTripleClick(e3) {
            const t3 = this._getMouseBufferCoords(e3);
            t3 && (this._activeSelectionMode = 2, this._selectLineAt(t3[1]));
          }
          shouldColumnSelect(e3) {
            return e3.altKey && !(d.isMac && this._optionsService.rawOptions.macOptionClickForcesSelection);
          }
          _handleMouseMove(e3) {
            if (e3.stopImmediatePropagation(), !this._model.selectionStart) return;
            const t3 = this._model.selectionEnd ? [this._model.selectionEnd[0], this._model.selectionEnd[1]] : null;
            if (this._model.selectionEnd = this._getMouseBufferCoords(e3), !this._model.selectionEnd) return void this.refresh(true);
            2 === this._activeSelectionMode ? this._model.selectionEnd[1] < this._model.selectionStart[1] ? this._model.selectionEnd[0] = 0 : this._model.selectionEnd[0] = this._bufferService.cols : 1 === this._activeSelectionMode && this._selectToWordAt(this._model.selectionEnd), this._dragScrollAmount = this._getMouseEventScrollAmount(e3), 3 !== this._activeSelectionMode && (this._dragScrollAmount > 0 ? this._model.selectionEnd[0] = this._bufferService.cols : this._dragScrollAmount < 0 && (this._model.selectionEnd[0] = 0));
            const i3 = this._bufferService.buffer;
            if (this._model.selectionEnd[1] < i3.lines.length) {
              const e4 = i3.lines.get(this._model.selectionEnd[1]);
              e4 && 0 === e4.hasWidth(this._model.selectionEnd[0]) && this._model.selectionEnd[0] < this._bufferService.cols && this._model.selectionEnd[0]++;
            }
            t3 && t3[0] === this._model.selectionEnd[0] && t3[1] === this._model.selectionEnd[1] || this.refresh(true);
          }
          _dragScroll() {
            if (this._model.selectionEnd && this._model.selectionStart && this._dragScrollAmount) {
              this._onRequestScrollLines.fire({ amount: this._dragScrollAmount, suppressScrollEvent: false });
              const e3 = this._bufferService.buffer;
              this._dragScrollAmount > 0 ? (3 !== this._activeSelectionMode && (this._model.selectionEnd[0] = this._bufferService.cols), this._model.selectionEnd[1] = Math.min(e3.ydisp + this._bufferService.rows, e3.lines.length - 1)) : (3 !== this._activeSelectionMode && (this._model.selectionEnd[0] = 0), this._model.selectionEnd[1] = e3.ydisp), this.refresh();
            }
          }
          _handleMouseUp(e3) {
            const t3 = e3.timeStamp - this._mouseDownTimeStamp;
            if (this._removeMouseDownListeners(), this.selectionText.length <= 1 && t3 < 500 && e3.altKey && this._optionsService.rawOptions.altClickMovesCursor) {
              if (this._bufferService.buffer.ybase === this._bufferService.buffer.ydisp) {
                const t4 = this._mouseService.getCoords(e3, this._element, this._bufferService.cols, this._bufferService.rows, false);
                if (t4 && void 0 !== t4[0] && void 0 !== t4[1]) {
                  const e4 = (0, o.moveToCellSequence)(t4[0] - 1, t4[1] - 1, this._bufferService, this._coreService.decPrivateModes.applicationCursorKeys);
                  this._coreService.triggerDataEvent(e4, true);
                }
              }
            } else this._fireEventIfSelectionChanged();
          }
          _fireEventIfSelectionChanged() {
            const e3 = this._model.finalSelectionStart, t3 = this._model.finalSelectionEnd, i3 = !(!e3 || !t3 || e3[0] === t3[0] && e3[1] === t3[1]);
            i3 ? e3 && t3 && (this._oldSelectionStart && this._oldSelectionEnd && e3[0] === this._oldSelectionStart[0] && e3[1] === this._oldSelectionStart[1] && t3[0] === this._oldSelectionEnd[0] && t3[1] === this._oldSelectionEnd[1] || this._fireOnSelectionChange(e3, t3, i3)) : this._oldHasSelection && this._fireOnSelectionChange(e3, t3, i3);
          }
          _fireOnSelectionChange(e3, t3, i3) {
            this._oldSelectionStart = e3, this._oldSelectionEnd = t3, this._oldHasSelection = i3, this._onSelectionChange.fire();
          }
          _handleBufferActivate(e3) {
            this.clearSelection(), this._trimListener.dispose(), this._trimListener = e3.activeBuffer.lines.onTrim(((e4) => this._handleTrim(e4)));
          }
          _convertViewportColToCharacterIndex(e3, t3) {
            let i3 = t3;
            for (let s3 = 0; t3 >= s3; s3++) {
              const r2 = e3.loadCell(s3, this._workCell).getChars().length;
              0 === this._workCell.getWidth() ? i3-- : r2 > 1 && t3 !== s3 && (i3 += r2 - 1);
            }
            return i3;
          }
          setSelection(e3, t3, i3) {
            this._model.clearSelection(), this._removeMouseDownListeners(), this._model.selectionStart = [e3, t3], this._model.selectionStartLength = i3, this.refresh(), this._fireEventIfSelectionChanged();
          }
          rightClickSelect(e3) {
            this._isClickInSelection(e3) || (this._selectWordAtCursor(e3, false) && this.refresh(true), this._fireEventIfSelectionChanged());
          }
          _getWordAt(e3, t3, i3 = true, s3 = true) {
            if (e3[0] >= this._bufferService.cols) return;
            const r2 = this._bufferService.buffer, n2 = r2.lines.get(e3[1]);
            if (!n2) return;
            const o2 = r2.translateBufferLineToString(e3[1], false);
            let a2 = this._convertViewportColToCharacterIndex(n2, e3[0]), h2 = a2;
            const c2 = e3[0] - a2;
            let l2 = 0, d2 = 0, _2 = 0, u2 = 0;
            if (" " === o2.charAt(a2)) {
              for (; a2 > 0 && " " === o2.charAt(a2 - 1); ) a2--;
              for (; h2 < o2.length && " " === o2.charAt(h2 + 1); ) h2++;
            } else {
              let t4 = e3[0], i4 = e3[0];
              0 === n2.getWidth(t4) && (l2++, t4--), 2 === n2.getWidth(i4) && (d2++, i4++);
              const s4 = n2.getString(i4).length;
              for (s4 > 1 && (u2 += s4 - 1, h2 += s4 - 1); t4 > 0 && a2 > 0 && !this._isCharWordSeparator(n2.loadCell(t4 - 1, this._workCell)); ) {
                n2.loadCell(t4 - 1, this._workCell);
                const e4 = this._workCell.getChars().length;
                0 === this._workCell.getWidth() ? (l2++, t4--) : e4 > 1 && (_2 += e4 - 1, a2 -= e4 - 1), a2--, t4--;
              }
              for (; i4 < n2.length && h2 + 1 < o2.length && !this._isCharWordSeparator(n2.loadCell(i4 + 1, this._workCell)); ) {
                n2.loadCell(i4 + 1, this._workCell);
                const e4 = this._workCell.getChars().length;
                2 === this._workCell.getWidth() ? (d2++, i4++) : e4 > 1 && (u2 += e4 - 1, h2 += e4 - 1), h2++, i4++;
              }
            }
            h2++;
            let f2 = a2 + c2 - l2 + _2, v2 = Math.min(this._bufferService.cols, h2 - a2 + l2 + d2 - _2 - u2);
            if (t3 || "" !== o2.slice(a2, h2).trim()) {
              if (i3 && 0 === f2 && 32 !== n2.getCodePoint(0)) {
                const t4 = r2.lines.get(e3[1] - 1);
                if (t4 && n2.isWrapped && 32 !== t4.getCodePoint(this._bufferService.cols - 1)) {
                  const t5 = this._getWordAt([this._bufferService.cols - 1, e3[1] - 1], false, true, false);
                  if (t5) {
                    const e4 = this._bufferService.cols - t5.start;
                    f2 -= e4, v2 += e4;
                  }
                }
              }
              if (s3 && f2 + v2 === this._bufferService.cols && 32 !== n2.getCodePoint(this._bufferService.cols - 1)) {
                const t4 = r2.lines.get(e3[1] + 1);
                if (t4?.isWrapped && 32 !== t4.getCodePoint(0)) {
                  const t5 = this._getWordAt([0, e3[1] + 1], false, false, true);
                  t5 && (v2 += t5.length);
                }
              }
              return { start: f2, length: v2 };
            }
          }
          _selectWordAt(e3, t3) {
            const i3 = this._getWordAt(e3, t3);
            if (i3) {
              for (; i3.start < 0; ) i3.start += this._bufferService.cols, e3[1]--;
              this._model.selectionStart = [i3.start, e3[1]], this._model.selectionStartLength = i3.length;
            }
          }
          _selectToWordAt(e3) {
            const t3 = this._getWordAt(e3, true);
            if (t3) {
              let i3 = e3[1];
              for (; t3.start < 0; ) t3.start += this._bufferService.cols, i3--;
              if (!this._model.areSelectionValuesReversed()) for (; t3.start + t3.length > this._bufferService.cols; ) t3.length -= this._bufferService.cols, i3++;
              this._model.selectionEnd = [this._model.areSelectionValuesReversed() ? t3.start : t3.start + t3.length, i3];
            }
          }
          _isCharWordSeparator(e3) {
            return 0 !== e3.getWidth() && this._optionsService.rawOptions.wordSeparator.indexOf(e3.getChars()) >= 0;
          }
          _selectLineAt(e3) {
            const t3 = this._bufferService.buffer.getWrappedRangeForLine(e3), i3 = { start: { x: 0, y: t3.first }, end: { x: this._bufferService.cols - 1, y: t3.last } };
            this._model.selectionStart = [0, t3.first], this._model.selectionEnd = void 0, this._model.selectionStartLength = (0, _.getRangeLength)(i3, this._bufferService.cols);
          }
        };
        t2.SelectionService = g = s2([r(3, f.IBufferService), r(4, f.ICoreService), r(5, h.IMouseService), r(6, f.IOptionsService), r(7, h.IRenderService), r(8, h.ICoreBrowserService)], g);
      }, 4725: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.ILinkProviderService = t2.IThemeService = t2.ICharacterJoinerService = t2.ISelectionService = t2.IRenderService = t2.IMouseService = t2.ICoreBrowserService = t2.ICharSizeService = void 0;
        const s2 = i2(8343);
        t2.ICharSizeService = (0, s2.createDecorator)("CharSizeService"), t2.ICoreBrowserService = (0, s2.createDecorator)("CoreBrowserService"), t2.IMouseService = (0, s2.createDecorator)("MouseService"), t2.IRenderService = (0, s2.createDecorator)("RenderService"), t2.ISelectionService = (0, s2.createDecorator)("SelectionService"), t2.ICharacterJoinerService = (0, s2.createDecorator)("CharacterJoinerService"), t2.IThemeService = (0, s2.createDecorator)("ThemeService"), t2.ILinkProviderService = (0, s2.createDecorator)("LinkProviderService");
      }, 6731: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.ThemeService = t2.DEFAULT_ANSI_COLORS = void 0;
        const n = i2(7239), o = i2(8055), a = i2(8460), h = i2(844), c = i2(2585), l = o.css.toColor("#ffffff"), d = o.css.toColor("#000000"), _ = o.css.toColor("#ffffff"), u = o.css.toColor("#000000"), f = { css: "rgba(255, 255, 255, 0.3)", rgba: 4294967117 };
        t2.DEFAULT_ANSI_COLORS = Object.freeze((() => {
          const e3 = [o.css.toColor("#2e3436"), o.css.toColor("#cc0000"), o.css.toColor("#4e9a06"), o.css.toColor("#c4a000"), o.css.toColor("#3465a4"), o.css.toColor("#75507b"), o.css.toColor("#06989a"), o.css.toColor("#d3d7cf"), o.css.toColor("#555753"), o.css.toColor("#ef2929"), o.css.toColor("#8ae234"), o.css.toColor("#fce94f"), o.css.toColor("#729fcf"), o.css.toColor("#ad7fa8"), o.css.toColor("#34e2e2"), o.css.toColor("#eeeeec")], t3 = [0, 95, 135, 175, 215, 255];
          for (let i3 = 0; i3 < 216; i3++) {
            const s3 = t3[i3 / 36 % 6 | 0], r2 = t3[i3 / 6 % 6 | 0], n2 = t3[i3 % 6];
            e3.push({ css: o.channels.toCss(s3, r2, n2), rgba: o.channels.toRgba(s3, r2, n2) });
          }
          for (let t4 = 0; t4 < 24; t4++) {
            const i3 = 8 + 10 * t4;
            e3.push({ css: o.channels.toCss(i3, i3, i3), rgba: o.channels.toRgba(i3, i3, i3) });
          }
          return e3;
        })());
        let v = t2.ThemeService = class extends h.Disposable {
          get colors() {
            return this._colors;
          }
          constructor(e3) {
            super(), this._optionsService = e3, this._contrastCache = new n.ColorContrastCache(), this._halfContrastCache = new n.ColorContrastCache(), this._onChangeColors = this.register(new a.EventEmitter()), this.onChangeColors = this._onChangeColors.event, this._colors = { foreground: l, background: d, cursor: _, cursorAccent: u, selectionForeground: void 0, selectionBackgroundTransparent: f, selectionBackgroundOpaque: o.color.blend(d, f), selectionInactiveBackgroundTransparent: f, selectionInactiveBackgroundOpaque: o.color.blend(d, f), ansi: t2.DEFAULT_ANSI_COLORS.slice(), contrastCache: this._contrastCache, halfContrastCache: this._halfContrastCache }, this._updateRestoreColors(), this._setTheme(this._optionsService.rawOptions.theme), this.register(this._optionsService.onSpecificOptionChange("minimumContrastRatio", (() => this._contrastCache.clear()))), this.register(this._optionsService.onSpecificOptionChange("theme", (() => this._setTheme(this._optionsService.rawOptions.theme))));
          }
          _setTheme(e3 = {}) {
            const i3 = this._colors;
            if (i3.foreground = p(e3.foreground, l), i3.background = p(e3.background, d), i3.cursor = p(e3.cursor, _), i3.cursorAccent = p(e3.cursorAccent, u), i3.selectionBackgroundTransparent = p(e3.selectionBackground, f), i3.selectionBackgroundOpaque = o.color.blend(i3.background, i3.selectionBackgroundTransparent), i3.selectionInactiveBackgroundTransparent = p(e3.selectionInactiveBackground, i3.selectionBackgroundTransparent), i3.selectionInactiveBackgroundOpaque = o.color.blend(i3.background, i3.selectionInactiveBackgroundTransparent), i3.selectionForeground = e3.selectionForeground ? p(e3.selectionForeground, o.NULL_COLOR) : void 0, i3.selectionForeground === o.NULL_COLOR && (i3.selectionForeground = void 0), o.color.isOpaque(i3.selectionBackgroundTransparent)) {
              const e4 = 0.3;
              i3.selectionBackgroundTransparent = o.color.opacity(i3.selectionBackgroundTransparent, e4);
            }
            if (o.color.isOpaque(i3.selectionInactiveBackgroundTransparent)) {
              const e4 = 0.3;
              i3.selectionInactiveBackgroundTransparent = o.color.opacity(i3.selectionInactiveBackgroundTransparent, e4);
            }
            if (i3.ansi = t2.DEFAULT_ANSI_COLORS.slice(), i3.ansi[0] = p(e3.black, t2.DEFAULT_ANSI_COLORS[0]), i3.ansi[1] = p(e3.red, t2.DEFAULT_ANSI_COLORS[1]), i3.ansi[2] = p(e3.green, t2.DEFAULT_ANSI_COLORS[2]), i3.ansi[3] = p(e3.yellow, t2.DEFAULT_ANSI_COLORS[3]), i3.ansi[4] = p(e3.blue, t2.DEFAULT_ANSI_COLORS[4]), i3.ansi[5] = p(e3.magenta, t2.DEFAULT_ANSI_COLORS[5]), i3.ansi[6] = p(e3.cyan, t2.DEFAULT_ANSI_COLORS[6]), i3.ansi[7] = p(e3.white, t2.DEFAULT_ANSI_COLORS[7]), i3.ansi[8] = p(e3.brightBlack, t2.DEFAULT_ANSI_COLORS[8]), i3.ansi[9] = p(e3.brightRed, t2.DEFAULT_ANSI_COLORS[9]), i3.ansi[10] = p(e3.brightGreen, t2.DEFAULT_ANSI_COLORS[10]), i3.ansi[11] = p(e3.brightYellow, t2.DEFAULT_ANSI_COLORS[11]), i3.ansi[12] = p(e3.brightBlue, t2.DEFAULT_ANSI_COLORS[12]), i3.ansi[13] = p(e3.brightMagenta, t2.DEFAULT_ANSI_COLORS[13]), i3.ansi[14] = p(e3.brightCyan, t2.DEFAULT_ANSI_COLORS[14]), i3.ansi[15] = p(e3.brightWhite, t2.DEFAULT_ANSI_COLORS[15]), e3.extendedAnsi) {
              const s3 = Math.min(i3.ansi.length - 16, e3.extendedAnsi.length);
              for (let r2 = 0; r2 < s3; r2++) i3.ansi[r2 + 16] = p(e3.extendedAnsi[r2], t2.DEFAULT_ANSI_COLORS[r2 + 16]);
            }
            this._contrastCache.clear(), this._halfContrastCache.clear(), this._updateRestoreColors(), this._onChangeColors.fire(this.colors);
          }
          restoreColor(e3) {
            this._restoreColor(e3), this._onChangeColors.fire(this.colors);
          }
          _restoreColor(e3) {
            if (void 0 !== e3) switch (e3) {
              case 256:
                this._colors.foreground = this._restoreColors.foreground;
                break;
              case 257:
                this._colors.background = this._restoreColors.background;
                break;
              case 258:
                this._colors.cursor = this._restoreColors.cursor;
                break;
              default:
                this._colors.ansi[e3] = this._restoreColors.ansi[e3];
            }
            else for (let e4 = 0; e4 < this._restoreColors.ansi.length; ++e4) this._colors.ansi[e4] = this._restoreColors.ansi[e4];
          }
          modifyColors(e3) {
            e3(this._colors), this._onChangeColors.fire(this.colors);
          }
          _updateRestoreColors() {
            this._restoreColors = { foreground: this._colors.foreground, background: this._colors.background, cursor: this._colors.cursor, ansi: this._colors.ansi.slice() };
          }
        };
        function p(e3, t3) {
          if (void 0 !== e3) try {
            return o.css.toColor(e3);
          } catch {
          }
          return t3;
        }
        t2.ThemeService = v = s2([r(0, c.IOptionsService)], v);
      }, 6349: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.CircularList = void 0;
        const s2 = i2(8460), r = i2(844);
        class n extends r.Disposable {
          constructor(e3) {
            super(), this._maxLength = e3, this.onDeleteEmitter = this.register(new s2.EventEmitter()), this.onDelete = this.onDeleteEmitter.event, this.onInsertEmitter = this.register(new s2.EventEmitter()), this.onInsert = this.onInsertEmitter.event, this.onTrimEmitter = this.register(new s2.EventEmitter()), this.onTrim = this.onTrimEmitter.event, this._array = new Array(this._maxLength), this._startIndex = 0, this._length = 0;
          }
          get maxLength() {
            return this._maxLength;
          }
          set maxLength(e3) {
            if (this._maxLength === e3) return;
            const t3 = new Array(e3);
            for (let i3 = 0; i3 < Math.min(e3, this.length); i3++) t3[i3] = this._array[this._getCyclicIndex(i3)];
            this._array = t3, this._maxLength = e3, this._startIndex = 0;
          }
          get length() {
            return this._length;
          }
          set length(e3) {
            if (e3 > this._length) for (let t3 = this._length; t3 < e3; t3++) this._array[t3] = void 0;
            this._length = e3;
          }
          get(e3) {
            return this._array[this._getCyclicIndex(e3)];
          }
          set(e3, t3) {
            this._array[this._getCyclicIndex(e3)] = t3;
          }
          push(e3) {
            this._array[this._getCyclicIndex(this._length)] = e3, this._length === this._maxLength ? (this._startIndex = ++this._startIndex % this._maxLength, this.onTrimEmitter.fire(1)) : this._length++;
          }
          recycle() {
            if (this._length !== this._maxLength) throw new Error("Can only recycle when the buffer is full");
            return this._startIndex = ++this._startIndex % this._maxLength, this.onTrimEmitter.fire(1), this._array[this._getCyclicIndex(this._length - 1)];
          }
          get isFull() {
            return this._length === this._maxLength;
          }
          pop() {
            return this._array[this._getCyclicIndex(this._length-- - 1)];
          }
          splice(e3, t3, ...i3) {
            if (t3) {
              for (let i4 = e3; i4 < this._length - t3; i4++) this._array[this._getCyclicIndex(i4)] = this._array[this._getCyclicIndex(i4 + t3)];
              this._length -= t3, this.onDeleteEmitter.fire({ index: e3, amount: t3 });
            }
            for (let t4 = this._length - 1; t4 >= e3; t4--) this._array[this._getCyclicIndex(t4 + i3.length)] = this._array[this._getCyclicIndex(t4)];
            for (let t4 = 0; t4 < i3.length; t4++) this._array[this._getCyclicIndex(e3 + t4)] = i3[t4];
            if (i3.length && this.onInsertEmitter.fire({ index: e3, amount: i3.length }), this._length + i3.length > this._maxLength) {
              const e4 = this._length + i3.length - this._maxLength;
              this._startIndex += e4, this._length = this._maxLength, this.onTrimEmitter.fire(e4);
            } else this._length += i3.length;
          }
          trimStart(e3) {
            e3 > this._length && (e3 = this._length), this._startIndex += e3, this._length -= e3, this.onTrimEmitter.fire(e3);
          }
          shiftElements(e3, t3, i3) {
            if (!(t3 <= 0)) {
              if (e3 < 0 || e3 >= this._length) throw new Error("start argument out of range");
              if (e3 + i3 < 0) throw new Error("Cannot shift elements in list beyond index 0");
              if (i3 > 0) {
                for (let s4 = t3 - 1; s4 >= 0; s4--) this.set(e3 + s4 + i3, this.get(e3 + s4));
                const s3 = e3 + t3 + i3 - this._length;
                if (s3 > 0) for (this._length += s3; this._length > this._maxLength; ) this._length--, this._startIndex++, this.onTrimEmitter.fire(1);
              } else for (let s3 = 0; s3 < t3; s3++) this.set(e3 + s3 + i3, this.get(e3 + s3));
            }
          }
          _getCyclicIndex(e3) {
            return (this._startIndex + e3) % this._maxLength;
          }
        }
        t2.CircularList = n;
      }, 1439: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.clone = void 0, t2.clone = function e3(t3, i2 = 5) {
          if ("object" != typeof t3) return t3;
          const s2 = Array.isArray(t3) ? [] : {};
          for (const r in t3) s2[r] = i2 <= 1 ? t3[r] : t3[r] && e3(t3[r], i2 - 1);
          return s2;
        };
      }, 8055: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.contrastRatio = t2.toPaddedHex = t2.rgba = t2.rgb = t2.css = t2.color = t2.channels = t2.NULL_COLOR = void 0;
        let i2 = 0, s2 = 0, r = 0, n = 0;
        var o, a, h, c, l;
        function d(e3) {
          const t3 = e3.toString(16);
          return t3.length < 2 ? "0" + t3 : t3;
        }
        function _(e3, t3) {
          return e3 < t3 ? (t3 + 0.05) / (e3 + 0.05) : (e3 + 0.05) / (t3 + 0.05);
        }
        t2.NULL_COLOR = { css: "#00000000", rgba: 0 }, (function(e3) {
          e3.toCss = function(e4, t3, i3, s3) {
            return void 0 !== s3 ? `#${d(e4)}${d(t3)}${d(i3)}${d(s3)}` : `#${d(e4)}${d(t3)}${d(i3)}`;
          }, e3.toRgba = function(e4, t3, i3, s3 = 255) {
            return (e4 << 24 | t3 << 16 | i3 << 8 | s3) >>> 0;
          }, e3.toColor = function(t3, i3, s3, r2) {
            return { css: e3.toCss(t3, i3, s3, r2), rgba: e3.toRgba(t3, i3, s3, r2) };
          };
        })(o || (t2.channels = o = {})), (function(e3) {
          function t3(e4, t4) {
            return n = Math.round(255 * t4), [i2, s2, r] = l.toChannels(e4.rgba), { css: o.toCss(i2, s2, r, n), rgba: o.toRgba(i2, s2, r, n) };
          }
          e3.blend = function(e4, t4) {
            if (n = (255 & t4.rgba) / 255, 1 === n) return { css: t4.css, rgba: t4.rgba };
            const a2 = t4.rgba >> 24 & 255, h2 = t4.rgba >> 16 & 255, c2 = t4.rgba >> 8 & 255, l2 = e4.rgba >> 24 & 255, d2 = e4.rgba >> 16 & 255, _2 = e4.rgba >> 8 & 255;
            return i2 = l2 + Math.round((a2 - l2) * n), s2 = d2 + Math.round((h2 - d2) * n), r = _2 + Math.round((c2 - _2) * n), { css: o.toCss(i2, s2, r), rgba: o.toRgba(i2, s2, r) };
          }, e3.isOpaque = function(e4) {
            return 255 == (255 & e4.rgba);
          }, e3.ensureContrastRatio = function(e4, t4, i3) {
            const s3 = l.ensureContrastRatio(e4.rgba, t4.rgba, i3);
            if (s3) return o.toColor(s3 >> 24 & 255, s3 >> 16 & 255, s3 >> 8 & 255);
          }, e3.opaque = function(e4) {
            const t4 = (255 | e4.rgba) >>> 0;
            return [i2, s2, r] = l.toChannels(t4), { css: o.toCss(i2, s2, r), rgba: t4 };
          }, e3.opacity = t3, e3.multiplyOpacity = function(e4, i3) {
            return n = 255 & e4.rgba, t3(e4, n * i3 / 255);
          }, e3.toColorRGB = function(e4) {
            return [e4.rgba >> 24 & 255, e4.rgba >> 16 & 255, e4.rgba >> 8 & 255];
          };
        })(a || (t2.color = a = {})), (function(e3) {
          let t3, a2;
          try {
            const e4 = document.createElement("canvas");
            e4.width = 1, e4.height = 1;
            const i3 = e4.getContext("2d", { willReadFrequently: true });
            i3 && (t3 = i3, t3.globalCompositeOperation = "copy", a2 = t3.createLinearGradient(0, 0, 1, 1));
          } catch {
          }
          e3.toColor = function(e4) {
            if (e4.match(/#[\da-f]{3,8}/i)) switch (e4.length) {
              case 4:
                return i2 = parseInt(e4.slice(1, 2).repeat(2), 16), s2 = parseInt(e4.slice(2, 3).repeat(2), 16), r = parseInt(e4.slice(3, 4).repeat(2), 16), o.toColor(i2, s2, r);
              case 5:
                return i2 = parseInt(e4.slice(1, 2).repeat(2), 16), s2 = parseInt(e4.slice(2, 3).repeat(2), 16), r = parseInt(e4.slice(3, 4).repeat(2), 16), n = parseInt(e4.slice(4, 5).repeat(2), 16), o.toColor(i2, s2, r, n);
              case 7:
                return { css: e4, rgba: (parseInt(e4.slice(1), 16) << 8 | 255) >>> 0 };
              case 9:
                return { css: e4, rgba: parseInt(e4.slice(1), 16) >>> 0 };
            }
            const h2 = e4.match(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(,\s*(0|1|\d?\.(\d+))\s*)?\)/);
            if (h2) return i2 = parseInt(h2[1]), s2 = parseInt(h2[2]), r = parseInt(h2[3]), n = Math.round(255 * (void 0 === h2[5] ? 1 : parseFloat(h2[5]))), o.toColor(i2, s2, r, n);
            if (!t3 || !a2) throw new Error("css.toColor: Unsupported css format");
            if (t3.fillStyle = a2, t3.fillStyle = e4, "string" != typeof t3.fillStyle) throw new Error("css.toColor: Unsupported css format");
            if (t3.fillRect(0, 0, 1, 1), [i2, s2, r, n] = t3.getImageData(0, 0, 1, 1).data, 255 !== n) throw new Error("css.toColor: Unsupported css format");
            return { rgba: o.toRgba(i2, s2, r, n), css: e4 };
          };
        })(h || (t2.css = h = {})), (function(e3) {
          function t3(e4, t4, i3) {
            const s3 = e4 / 255, r2 = t4 / 255, n2 = i3 / 255;
            return 0.2126 * (s3 <= 0.03928 ? s3 / 12.92 : Math.pow((s3 + 0.055) / 1.055, 2.4)) + 0.7152 * (r2 <= 0.03928 ? r2 / 12.92 : Math.pow((r2 + 0.055) / 1.055, 2.4)) + 0.0722 * (n2 <= 0.03928 ? n2 / 12.92 : Math.pow((n2 + 0.055) / 1.055, 2.4));
          }
          e3.relativeLuminance = function(e4) {
            return t3(e4 >> 16 & 255, e4 >> 8 & 255, 255 & e4);
          }, e3.relativeLuminance2 = t3;
        })(c || (t2.rgb = c = {})), (function(e3) {
          function t3(e4, t4, i3) {
            const s3 = e4 >> 24 & 255, r2 = e4 >> 16 & 255, n2 = e4 >> 8 & 255;
            let o2 = t4 >> 24 & 255, a3 = t4 >> 16 & 255, h2 = t4 >> 8 & 255, l2 = _(c.relativeLuminance2(o2, a3, h2), c.relativeLuminance2(s3, r2, n2));
            for (; l2 < i3 && (o2 > 0 || a3 > 0 || h2 > 0); ) o2 -= Math.max(0, Math.ceil(0.1 * o2)), a3 -= Math.max(0, Math.ceil(0.1 * a3)), h2 -= Math.max(0, Math.ceil(0.1 * h2)), l2 = _(c.relativeLuminance2(o2, a3, h2), c.relativeLuminance2(s3, r2, n2));
            return (o2 << 24 | a3 << 16 | h2 << 8 | 255) >>> 0;
          }
          function a2(e4, t4, i3) {
            const s3 = e4 >> 24 & 255, r2 = e4 >> 16 & 255, n2 = e4 >> 8 & 255;
            let o2 = t4 >> 24 & 255, a3 = t4 >> 16 & 255, h2 = t4 >> 8 & 255, l2 = _(c.relativeLuminance2(o2, a3, h2), c.relativeLuminance2(s3, r2, n2));
            for (; l2 < i3 && (o2 < 255 || a3 < 255 || h2 < 255); ) o2 = Math.min(255, o2 + Math.ceil(0.1 * (255 - o2))), a3 = Math.min(255, a3 + Math.ceil(0.1 * (255 - a3))), h2 = Math.min(255, h2 + Math.ceil(0.1 * (255 - h2))), l2 = _(c.relativeLuminance2(o2, a3, h2), c.relativeLuminance2(s3, r2, n2));
            return (o2 << 24 | a3 << 16 | h2 << 8 | 255) >>> 0;
          }
          e3.blend = function(e4, t4) {
            if (n = (255 & t4) / 255, 1 === n) return t4;
            const a3 = t4 >> 24 & 255, h2 = t4 >> 16 & 255, c2 = t4 >> 8 & 255, l2 = e4 >> 24 & 255, d2 = e4 >> 16 & 255, _2 = e4 >> 8 & 255;
            return i2 = l2 + Math.round((a3 - l2) * n), s2 = d2 + Math.round((h2 - d2) * n), r = _2 + Math.round((c2 - _2) * n), o.toRgba(i2, s2, r);
          }, e3.ensureContrastRatio = function(e4, i3, s3) {
            const r2 = c.relativeLuminance(e4 >> 8), n2 = c.relativeLuminance(i3 >> 8);
            if (_(r2, n2) < s3) {
              if (n2 < r2) {
                const n3 = t3(e4, i3, s3), o3 = _(r2, c.relativeLuminance(n3 >> 8));
                if (o3 < s3) {
                  const t4 = a2(e4, i3, s3);
                  return o3 > _(r2, c.relativeLuminance(t4 >> 8)) ? n3 : t4;
                }
                return n3;
              }
              const o2 = a2(e4, i3, s3), h2 = _(r2, c.relativeLuminance(o2 >> 8));
              if (h2 < s3) {
                const n3 = t3(e4, i3, s3);
                return h2 > _(r2, c.relativeLuminance(n3 >> 8)) ? o2 : n3;
              }
              return o2;
            }
          }, e3.reduceLuminance = t3, e3.increaseLuminance = a2, e3.toChannels = function(e4) {
            return [e4 >> 24 & 255, e4 >> 16 & 255, e4 >> 8 & 255, 255 & e4];
          };
        })(l || (t2.rgba = l = {})), t2.toPaddedHex = d, t2.contrastRatio = _;
      }, 8969: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.CoreTerminal = void 0;
        const s2 = i2(844), r = i2(2585), n = i2(4348), o = i2(7866), a = i2(744), h = i2(7302), c = i2(6975), l = i2(8460), d = i2(1753), _ = i2(1480), u = i2(7994), f = i2(9282), v = i2(5435), p = i2(5981), g = i2(2660);
        let m = false;
        class S extends s2.Disposable {
          get onScroll() {
            return this._onScrollApi || (this._onScrollApi = this.register(new l.EventEmitter()), this._onScroll.event(((e3) => {
              this._onScrollApi?.fire(e3.position);
            }))), this._onScrollApi.event;
          }
          get cols() {
            return this._bufferService.cols;
          }
          get rows() {
            return this._bufferService.rows;
          }
          get buffers() {
            return this._bufferService.buffers;
          }
          get options() {
            return this.optionsService.options;
          }
          set options(e3) {
            for (const t3 in e3) this.optionsService.options[t3] = e3[t3];
          }
          constructor(e3) {
            super(), this._windowsWrappingHeuristics = this.register(new s2.MutableDisposable()), this._onBinary = this.register(new l.EventEmitter()), this.onBinary = this._onBinary.event, this._onData = this.register(new l.EventEmitter()), this.onData = this._onData.event, this._onLineFeed = this.register(new l.EventEmitter()), this.onLineFeed = this._onLineFeed.event, this._onResize = this.register(new l.EventEmitter()), this.onResize = this._onResize.event, this._onWriteParsed = this.register(new l.EventEmitter()), this.onWriteParsed = this._onWriteParsed.event, this._onScroll = this.register(new l.EventEmitter()), this._instantiationService = new n.InstantiationService(), this.optionsService = this.register(new h.OptionsService(e3)), this._instantiationService.setService(r.IOptionsService, this.optionsService), this._bufferService = this.register(this._instantiationService.createInstance(a.BufferService)), this._instantiationService.setService(r.IBufferService, this._bufferService), this._logService = this.register(this._instantiationService.createInstance(o.LogService)), this._instantiationService.setService(r.ILogService, this._logService), this.coreService = this.register(this._instantiationService.createInstance(c.CoreService)), this._instantiationService.setService(r.ICoreService, this.coreService), this.coreMouseService = this.register(this._instantiationService.createInstance(d.CoreMouseService)), this._instantiationService.setService(r.ICoreMouseService, this.coreMouseService), this.unicodeService = this.register(this._instantiationService.createInstance(_.UnicodeService)), this._instantiationService.setService(r.IUnicodeService, this.unicodeService), this._charsetService = this._instantiationService.createInstance(u.CharsetService), this._instantiationService.setService(r.ICharsetService, this._charsetService), this._oscLinkService = this._instantiationService.createInstance(g.OscLinkService), this._instantiationService.setService(r.IOscLinkService, this._oscLinkService), this._inputHandler = this.register(new v.InputHandler(this._bufferService, this._charsetService, this.coreService, this._logService, this.optionsService, this._oscLinkService, this.coreMouseService, this.unicodeService)), this.register((0, l.forwardEvent)(this._inputHandler.onLineFeed, this._onLineFeed)), this.register(this._inputHandler), this.register((0, l.forwardEvent)(this._bufferService.onResize, this._onResize)), this.register((0, l.forwardEvent)(this.coreService.onData, this._onData)), this.register((0, l.forwardEvent)(this.coreService.onBinary, this._onBinary)), this.register(this.coreService.onRequestScrollToBottom((() => this.scrollToBottom()))), this.register(this.coreService.onUserInput((() => this._writeBuffer.handleUserInput()))), this.register(this.optionsService.onMultipleOptionChange(["windowsMode", "windowsPty"], (() => this._handleWindowsPtyOptionChange()))), this.register(this._bufferService.onScroll(((e4) => {
              this._onScroll.fire({ position: this._bufferService.buffer.ydisp, source: 0 }), this._inputHandler.markRangeDirty(this._bufferService.buffer.scrollTop, this._bufferService.buffer.scrollBottom);
            }))), this.register(this._inputHandler.onScroll(((e4) => {
              this._onScroll.fire({ position: this._bufferService.buffer.ydisp, source: 0 }), this._inputHandler.markRangeDirty(this._bufferService.buffer.scrollTop, this._bufferService.buffer.scrollBottom);
            }))), this._writeBuffer = this.register(new p.WriteBuffer(((e4, t3) => this._inputHandler.parse(e4, t3)))), this.register((0, l.forwardEvent)(this._writeBuffer.onWriteParsed, this._onWriteParsed));
          }
          write(e3, t3) {
            this._writeBuffer.write(e3, t3);
          }
          writeSync(e3, t3) {
            this._logService.logLevel <= r.LogLevelEnum.WARN && !m && (this._logService.warn("writeSync is unreliable and will be removed soon."), m = true), this._writeBuffer.writeSync(e3, t3);
          }
          input(e3, t3 = true) {
            this.coreService.triggerDataEvent(e3, t3);
          }
          resize(e3, t3) {
            isNaN(e3) || isNaN(t3) || (e3 = Math.max(e3, a.MINIMUM_COLS), t3 = Math.max(t3, a.MINIMUM_ROWS), this._bufferService.resize(e3, t3));
          }
          scroll(e3, t3 = false) {
            this._bufferService.scroll(e3, t3);
          }
          scrollLines(e3, t3, i3) {
            this._bufferService.scrollLines(e3, t3, i3);
          }
          scrollPages(e3) {
            this.scrollLines(e3 * (this.rows - 1));
          }
          scrollToTop() {
            this.scrollLines(-this._bufferService.buffer.ydisp);
          }
          scrollToBottom() {
            this.scrollLines(this._bufferService.buffer.ybase - this._bufferService.buffer.ydisp);
          }
          scrollToLine(e3) {
            const t3 = e3 - this._bufferService.buffer.ydisp;
            0 !== t3 && this.scrollLines(t3);
          }
          registerEscHandler(e3, t3) {
            return this._inputHandler.registerEscHandler(e3, t3);
          }
          registerDcsHandler(e3, t3) {
            return this._inputHandler.registerDcsHandler(e3, t3);
          }
          registerCsiHandler(e3, t3) {
            return this._inputHandler.registerCsiHandler(e3, t3);
          }
          registerOscHandler(e3, t3) {
            return this._inputHandler.registerOscHandler(e3, t3);
          }
          _setup() {
            this._handleWindowsPtyOptionChange();
          }
          reset() {
            this._inputHandler.reset(), this._bufferService.reset(), this._charsetService.reset(), this.coreService.reset(), this.coreMouseService.reset();
          }
          _handleWindowsPtyOptionChange() {
            let e3 = false;
            const t3 = this.optionsService.rawOptions.windowsPty;
            t3 && void 0 !== t3.buildNumber && void 0 !== t3.buildNumber ? e3 = !!("conpty" === t3.backend && t3.buildNumber < 21376) : this.optionsService.rawOptions.windowsMode && (e3 = true), e3 ? this._enableWindowsWrappingHeuristics() : this._windowsWrappingHeuristics.clear();
          }
          _enableWindowsWrappingHeuristics() {
            if (!this._windowsWrappingHeuristics.value) {
              const e3 = [];
              e3.push(this.onLineFeed(f.updateWindowsModeWrappedState.bind(null, this._bufferService))), e3.push(this.registerCsiHandler({ final: "H" }, (() => ((0, f.updateWindowsModeWrappedState)(this._bufferService), false)))), this._windowsWrappingHeuristics.value = (0, s2.toDisposable)((() => {
                for (const t3 of e3) t3.dispose();
              }));
            }
          }
        }
        t2.CoreTerminal = S;
      }, 8460: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.runAndSubscribe = t2.forwardEvent = t2.EventEmitter = void 0, t2.EventEmitter = class {
          constructor() {
            this._listeners = [], this._disposed = false;
          }
          get event() {
            return this._event || (this._event = (e3) => (this._listeners.push(e3), { dispose: () => {
              if (!this._disposed) {
                for (let t3 = 0; t3 < this._listeners.length; t3++) if (this._listeners[t3] === e3) return void this._listeners.splice(t3, 1);
              }
            } })), this._event;
          }
          fire(e3, t3) {
            const i2 = [];
            for (let e4 = 0; e4 < this._listeners.length; e4++) i2.push(this._listeners[e4]);
            for (let s2 = 0; s2 < i2.length; s2++) i2[s2].call(void 0, e3, t3);
          }
          dispose() {
            this.clearListeners(), this._disposed = true;
          }
          clearListeners() {
            this._listeners && (this._listeners.length = 0);
          }
        }, t2.forwardEvent = function(e3, t3) {
          return e3(((e4) => t3.fire(e4)));
        }, t2.runAndSubscribe = function(e3, t3) {
          return t3(void 0), e3(((e4) => t3(e4)));
        };
      }, 5435: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.InputHandler = t2.WindowsOptionsReportType = void 0;
        const n = i2(2584), o = i2(7116), a = i2(2015), h = i2(844), c = i2(482), l = i2(8437), d = i2(8460), _ = i2(643), u = i2(511), f = i2(3734), v = i2(2585), p = i2(1480), g = i2(6242), m = i2(6351), S = i2(5941), C = { "(": 0, ")": 1, "*": 2, "+": 3, "-": 1, ".": 2 }, b = 131072;
        function w(e3, t3) {
          if (e3 > 24) return t3.setWinLines || false;
          switch (e3) {
            case 1:
              return !!t3.restoreWin;
            case 2:
              return !!t3.minimizeWin;
            case 3:
              return !!t3.setWinPosition;
            case 4:
              return !!t3.setWinSizePixels;
            case 5:
              return !!t3.raiseWin;
            case 6:
              return !!t3.lowerWin;
            case 7:
              return !!t3.refreshWin;
            case 8:
              return !!t3.setWinSizeChars;
            case 9:
              return !!t3.maximizeWin;
            case 10:
              return !!t3.fullscreenWin;
            case 11:
              return !!t3.getWinState;
            case 13:
              return !!t3.getWinPosition;
            case 14:
              return !!t3.getWinSizePixels;
            case 15:
              return !!t3.getScreenSizePixels;
            case 16:
              return !!t3.getCellSizePixels;
            case 18:
              return !!t3.getWinSizeChars;
            case 19:
              return !!t3.getScreenSizeChars;
            case 20:
              return !!t3.getIconTitle;
            case 21:
              return !!t3.getWinTitle;
            case 22:
              return !!t3.pushTitle;
            case 23:
              return !!t3.popTitle;
            case 24:
              return !!t3.setWinLines;
          }
          return false;
        }
        var y;
        !(function(e3) {
          e3[e3.GET_WIN_SIZE_PIXELS = 0] = "GET_WIN_SIZE_PIXELS", e3[e3.GET_CELL_SIZE_PIXELS = 1] = "GET_CELL_SIZE_PIXELS";
        })(y || (t2.WindowsOptionsReportType = y = {}));
        let E = 0;
        class k extends h.Disposable {
          getAttrData() {
            return this._curAttrData;
          }
          constructor(e3, t3, i3, s3, r2, h2, _2, f2, v2 = new a.EscapeSequenceParser()) {
            super(), this._bufferService = e3, this._charsetService = t3, this._coreService = i3, this._logService = s3, this._optionsService = r2, this._oscLinkService = h2, this._coreMouseService = _2, this._unicodeService = f2, this._parser = v2, this._parseBuffer = new Uint32Array(4096), this._stringDecoder = new c.StringToUtf32(), this._utf8Decoder = new c.Utf8ToUtf32(), this._workCell = new u.CellData(), this._windowTitle = "", this._iconName = "", this._windowTitleStack = [], this._iconNameStack = [], this._curAttrData = l.DEFAULT_ATTR_DATA.clone(), this._eraseAttrDataInternal = l.DEFAULT_ATTR_DATA.clone(), this._onRequestBell = this.register(new d.EventEmitter()), this.onRequestBell = this._onRequestBell.event, this._onRequestRefreshRows = this.register(new d.EventEmitter()), this.onRequestRefreshRows = this._onRequestRefreshRows.event, this._onRequestReset = this.register(new d.EventEmitter()), this.onRequestReset = this._onRequestReset.event, this._onRequestSendFocus = this.register(new d.EventEmitter()), this.onRequestSendFocus = this._onRequestSendFocus.event, this._onRequestSyncScrollBar = this.register(new d.EventEmitter()), this.onRequestSyncScrollBar = this._onRequestSyncScrollBar.event, this._onRequestWindowsOptionsReport = this.register(new d.EventEmitter()), this.onRequestWindowsOptionsReport = this._onRequestWindowsOptionsReport.event, this._onA11yChar = this.register(new d.EventEmitter()), this.onA11yChar = this._onA11yChar.event, this._onA11yTab = this.register(new d.EventEmitter()), this.onA11yTab = this._onA11yTab.event, this._onCursorMove = this.register(new d.EventEmitter()), this.onCursorMove = this._onCursorMove.event, this._onLineFeed = this.register(new d.EventEmitter()), this.onLineFeed = this._onLineFeed.event, this._onScroll = this.register(new d.EventEmitter()), this.onScroll = this._onScroll.event, this._onTitleChange = this.register(new d.EventEmitter()), this.onTitleChange = this._onTitleChange.event, this._onColor = this.register(new d.EventEmitter()), this.onColor = this._onColor.event, this._parseStack = { paused: false, cursorStartX: 0, cursorStartY: 0, decodedLength: 0, position: 0 }, this._specialColors = [256, 257, 258], this.register(this._parser), this._dirtyRowTracker = new L(this._bufferService), this._activeBuffer = this._bufferService.buffer, this.register(this._bufferService.buffers.onBufferActivate(((e4) => this._activeBuffer = e4.activeBuffer))), this._parser.setCsiHandlerFallback(((e4, t4) => {
              this._logService.debug("Unknown CSI code: ", { identifier: this._parser.identToString(e4), params: t4.toArray() });
            })), this._parser.setEscHandlerFallback(((e4) => {
              this._logService.debug("Unknown ESC code: ", { identifier: this._parser.identToString(e4) });
            })), this._parser.setExecuteHandlerFallback(((e4) => {
              this._logService.debug("Unknown EXECUTE code: ", { code: e4 });
            })), this._parser.setOscHandlerFallback(((e4, t4, i4) => {
              this._logService.debug("Unknown OSC code: ", { identifier: e4, action: t4, data: i4 });
            })), this._parser.setDcsHandlerFallback(((e4, t4, i4) => {
              "HOOK" === t4 && (i4 = i4.toArray()), this._logService.debug("Unknown DCS code: ", { identifier: this._parser.identToString(e4), action: t4, payload: i4 });
            })), this._parser.setPrintHandler(((e4, t4, i4) => this.print(e4, t4, i4))), this._parser.registerCsiHandler({ final: "@" }, ((e4) => this.insertChars(e4))), this._parser.registerCsiHandler({ intermediates: " ", final: "@" }, ((e4) => this.scrollLeft(e4))), this._parser.registerCsiHandler({ final: "A" }, ((e4) => this.cursorUp(e4))), this._parser.registerCsiHandler({ intermediates: " ", final: "A" }, ((e4) => this.scrollRight(e4))), this._parser.registerCsiHandler({ final: "B" }, ((e4) => this.cursorDown(e4))), this._parser.registerCsiHandler({ final: "C" }, ((e4) => this.cursorForward(e4))), this._parser.registerCsiHandler({ final: "D" }, ((e4) => this.cursorBackward(e4))), this._parser.registerCsiHandler({ final: "E" }, ((e4) => this.cursorNextLine(e4))), this._parser.registerCsiHandler({ final: "F" }, ((e4) => this.cursorPrecedingLine(e4))), this._parser.registerCsiHandler({ final: "G" }, ((e4) => this.cursorCharAbsolute(e4))), this._parser.registerCsiHandler({ final: "H" }, ((e4) => this.cursorPosition(e4))), this._parser.registerCsiHandler({ final: "I" }, ((e4) => this.cursorForwardTab(e4))), this._parser.registerCsiHandler({ final: "J" }, ((e4) => this.eraseInDisplay(e4, false))), this._parser.registerCsiHandler({ prefix: "?", final: "J" }, ((e4) => this.eraseInDisplay(e4, true))), this._parser.registerCsiHandler({ final: "K" }, ((e4) => this.eraseInLine(e4, false))), this._parser.registerCsiHandler({ prefix: "?", final: "K" }, ((e4) => this.eraseInLine(e4, true))), this._parser.registerCsiHandler({ final: "L" }, ((e4) => this.insertLines(e4))), this._parser.registerCsiHandler({ final: "M" }, ((e4) => this.deleteLines(e4))), this._parser.registerCsiHandler({ final: "P" }, ((e4) => this.deleteChars(e4))), this._parser.registerCsiHandler({ final: "S" }, ((e4) => this.scrollUp(e4))), this._parser.registerCsiHandler({ final: "T" }, ((e4) => this.scrollDown(e4))), this._parser.registerCsiHandler({ final: "X" }, ((e4) => this.eraseChars(e4))), this._parser.registerCsiHandler({ final: "Z" }, ((e4) => this.cursorBackwardTab(e4))), this._parser.registerCsiHandler({ final: "`" }, ((e4) => this.charPosAbsolute(e4))), this._parser.registerCsiHandler({ final: "a" }, ((e4) => this.hPositionRelative(e4))), this._parser.registerCsiHandler({ final: "b" }, ((e4) => this.repeatPrecedingCharacter(e4))), this._parser.registerCsiHandler({ final: "c" }, ((e4) => this.sendDeviceAttributesPrimary(e4))), this._parser.registerCsiHandler({ prefix: ">", final: "c" }, ((e4) => this.sendDeviceAttributesSecondary(e4))), this._parser.registerCsiHandler({ final: "d" }, ((e4) => this.linePosAbsolute(e4))), this._parser.registerCsiHandler({ final: "e" }, ((e4) => this.vPositionRelative(e4))), this._parser.registerCsiHandler({ final: "f" }, ((e4) => this.hVPosition(e4))), this._parser.registerCsiHandler({ final: "g" }, ((e4) => this.tabClear(e4))), this._parser.registerCsiHandler({ final: "h" }, ((e4) => this.setMode(e4))), this._parser.registerCsiHandler({ prefix: "?", final: "h" }, ((e4) => this.setModePrivate(e4))), this._parser.registerCsiHandler({ final: "l" }, ((e4) => this.resetMode(e4))), this._parser.registerCsiHandler({ prefix: "?", final: "l" }, ((e4) => this.resetModePrivate(e4))), this._parser.registerCsiHandler({ final: "m" }, ((e4) => this.charAttributes(e4))), this._parser.registerCsiHandler({ final: "n" }, ((e4) => this.deviceStatus(e4))), this._parser.registerCsiHandler({ prefix: "?", final: "n" }, ((e4) => this.deviceStatusPrivate(e4))), this._parser.registerCsiHandler({ intermediates: "!", final: "p" }, ((e4) => this.softReset(e4))), this._parser.registerCsiHandler({ intermediates: " ", final: "q" }, ((e4) => this.setCursorStyle(e4))), this._parser.registerCsiHandler({ final: "r" }, ((e4) => this.setScrollRegion(e4))), this._parser.registerCsiHandler({ final: "s" }, ((e4) => this.saveCursor(e4))), this._parser.registerCsiHandler({ final: "t" }, ((e4) => this.windowOptions(e4))), this._parser.registerCsiHandler({ final: "u" }, ((e4) => this.restoreCursor(e4))), this._parser.registerCsiHandler({ intermediates: "'", final: "}" }, ((e4) => this.insertColumns(e4))), this._parser.registerCsiHandler({ intermediates: "'", final: "~" }, ((e4) => this.deleteColumns(e4))), this._parser.registerCsiHandler({ intermediates: '"', final: "q" }, ((e4) => this.selectProtected(e4))), this._parser.registerCsiHandler({ intermediates: "$", final: "p" }, ((e4) => this.requestMode(e4, true))), this._parser.registerCsiHandler({ prefix: "?", intermediates: "$", final: "p" }, ((e4) => this.requestMode(e4, false))), this._parser.setExecuteHandler(n.C0.BEL, (() => this.bell())), this._parser.setExecuteHandler(n.C0.LF, (() => this.lineFeed())), this._parser.setExecuteHandler(n.C0.VT, (() => this.lineFeed())), this._parser.setExecuteHandler(n.C0.FF, (() => this.lineFeed())), this._parser.setExecuteHandler(n.C0.CR, (() => this.carriageReturn())), this._parser.setExecuteHandler(n.C0.BS, (() => this.backspace())), this._parser.setExecuteHandler(n.C0.HT, (() => this.tab())), this._parser.setExecuteHandler(n.C0.SO, (() => this.shiftOut())), this._parser.setExecuteHandler(n.C0.SI, (() => this.shiftIn())), this._parser.setExecuteHandler(n.C1.IND, (() => this.index())), this._parser.setExecuteHandler(n.C1.NEL, (() => this.nextLine())), this._parser.setExecuteHandler(n.C1.HTS, (() => this.tabSet())), this._parser.registerOscHandler(0, new g.OscHandler(((e4) => (this.setTitle(e4), this.setIconName(e4), true)))), this._parser.registerOscHandler(1, new g.OscHandler(((e4) => this.setIconName(e4)))), this._parser.registerOscHandler(2, new g.OscHandler(((e4) => this.setTitle(e4)))), this._parser.registerOscHandler(4, new g.OscHandler(((e4) => this.setOrReportIndexedColor(e4)))), this._parser.registerOscHandler(8, new g.OscHandler(((e4) => this.setHyperlink(e4)))), this._parser.registerOscHandler(10, new g.OscHandler(((e4) => this.setOrReportFgColor(e4)))), this._parser.registerOscHandler(11, new g.OscHandler(((e4) => this.setOrReportBgColor(e4)))), this._parser.registerOscHandler(12, new g.OscHandler(((e4) => this.setOrReportCursorColor(e4)))), this._parser.registerOscHandler(104, new g.OscHandler(((e4) => this.restoreIndexedColor(e4)))), this._parser.registerOscHandler(110, new g.OscHandler(((e4) => this.restoreFgColor(e4)))), this._parser.registerOscHandler(111, new g.OscHandler(((e4) => this.restoreBgColor(e4)))), this._parser.registerOscHandler(112, new g.OscHandler(((e4) => this.restoreCursorColor(e4)))), this._parser.registerEscHandler({ final: "7" }, (() => this.saveCursor())), this._parser.registerEscHandler({ final: "8" }, (() => this.restoreCursor())), this._parser.registerEscHandler({ final: "D" }, (() => this.index())), this._parser.registerEscHandler({ final: "E" }, (() => this.nextLine())), this._parser.registerEscHandler({ final: "H" }, (() => this.tabSet())), this._parser.registerEscHandler({ final: "M" }, (() => this.reverseIndex())), this._parser.registerEscHandler({ final: "=" }, (() => this.keypadApplicationMode())), this._parser.registerEscHandler({ final: ">" }, (() => this.keypadNumericMode())), this._parser.registerEscHandler({ final: "c" }, (() => this.fullReset())), this._parser.registerEscHandler({ final: "n" }, (() => this.setgLevel(2))), this._parser.registerEscHandler({ final: "o" }, (() => this.setgLevel(3))), this._parser.registerEscHandler({ final: "|" }, (() => this.setgLevel(3))), this._parser.registerEscHandler({ final: "}" }, (() => this.setgLevel(2))), this._parser.registerEscHandler({ final: "~" }, (() => this.setgLevel(1))), this._parser.registerEscHandler({ intermediates: "%", final: "@" }, (() => this.selectDefaultCharset())), this._parser.registerEscHandler({ intermediates: "%", final: "G" }, (() => this.selectDefaultCharset()));
            for (const e4 in o.CHARSETS) this._parser.registerEscHandler({ intermediates: "(", final: e4 }, (() => this.selectCharset("(" + e4))), this._parser.registerEscHandler({ intermediates: ")", final: e4 }, (() => this.selectCharset(")" + e4))), this._parser.registerEscHandler({ intermediates: "*", final: e4 }, (() => this.selectCharset("*" + e4))), this._parser.registerEscHandler({ intermediates: "+", final: e4 }, (() => this.selectCharset("+" + e4))), this._parser.registerEscHandler({ intermediates: "-", final: e4 }, (() => this.selectCharset("-" + e4))), this._parser.registerEscHandler({ intermediates: ".", final: e4 }, (() => this.selectCharset("." + e4))), this._parser.registerEscHandler({ intermediates: "/", final: e4 }, (() => this.selectCharset("/" + e4)));
            this._parser.registerEscHandler({ intermediates: "#", final: "8" }, (() => this.screenAlignmentPattern())), this._parser.setErrorHandler(((e4) => (this._logService.error("Parsing error: ", e4), e4))), this._parser.registerDcsHandler({ intermediates: "$", final: "q" }, new m.DcsHandler(((e4, t4) => this.requestStatusString(e4, t4))));
          }
          _preserveStack(e3, t3, i3, s3) {
            this._parseStack.paused = true, this._parseStack.cursorStartX = e3, this._parseStack.cursorStartY = t3, this._parseStack.decodedLength = i3, this._parseStack.position = s3;
          }
          _logSlowResolvingAsync(e3) {
            this._logService.logLevel <= v.LogLevelEnum.WARN && Promise.race([e3, new Promise(((e4, t3) => setTimeout((() => t3("#SLOW_TIMEOUT")), 5e3)))]).catch(((e4) => {
              if ("#SLOW_TIMEOUT" !== e4) throw e4;
              console.warn("async parser handler taking longer than 5000 ms");
            }));
          }
          _getCurrentLinkId() {
            return this._curAttrData.extended.urlId;
          }
          parse(e3, t3) {
            let i3, s3 = this._activeBuffer.x, r2 = this._activeBuffer.y, n2 = 0;
            const o2 = this._parseStack.paused;
            if (o2) {
              if (i3 = this._parser.parse(this._parseBuffer, this._parseStack.decodedLength, t3)) return this._logSlowResolvingAsync(i3), i3;
              s3 = this._parseStack.cursorStartX, r2 = this._parseStack.cursorStartY, this._parseStack.paused = false, e3.length > b && (n2 = this._parseStack.position + b);
            }
            if (this._logService.logLevel <= v.LogLevelEnum.DEBUG && this._logService.debug("parsing data" + ("string" == typeof e3 ? ` "${e3}"` : ` "${Array.prototype.map.call(e3, ((e4) => String.fromCharCode(e4))).join("")}"`), "string" == typeof e3 ? e3.split("").map(((e4) => e4.charCodeAt(0))) : e3), this._parseBuffer.length < e3.length && this._parseBuffer.length < b && (this._parseBuffer = new Uint32Array(Math.min(e3.length, b))), o2 || this._dirtyRowTracker.clearRange(), e3.length > b) for (let t4 = n2; t4 < e3.length; t4 += b) {
              const n3 = t4 + b < e3.length ? t4 + b : e3.length, o3 = "string" == typeof e3 ? this._stringDecoder.decode(e3.substring(t4, n3), this._parseBuffer) : this._utf8Decoder.decode(e3.subarray(t4, n3), this._parseBuffer);
              if (i3 = this._parser.parse(this._parseBuffer, o3)) return this._preserveStack(s3, r2, o3, t4), this._logSlowResolvingAsync(i3), i3;
            }
            else if (!o2) {
              const t4 = "string" == typeof e3 ? this._stringDecoder.decode(e3, this._parseBuffer) : this._utf8Decoder.decode(e3, this._parseBuffer);
              if (i3 = this._parser.parse(this._parseBuffer, t4)) return this._preserveStack(s3, r2, t4, 0), this._logSlowResolvingAsync(i3), i3;
            }
            this._activeBuffer.x === s3 && this._activeBuffer.y === r2 || this._onCursorMove.fire();
            const a2 = this._dirtyRowTracker.end + (this._bufferService.buffer.ybase - this._bufferService.buffer.ydisp), h2 = this._dirtyRowTracker.start + (this._bufferService.buffer.ybase - this._bufferService.buffer.ydisp);
            h2 < this._bufferService.rows && this._onRequestRefreshRows.fire(Math.min(h2, this._bufferService.rows - 1), Math.min(a2, this._bufferService.rows - 1));
          }
          print(e3, t3, i3) {
            let s3, r2;
            const n2 = this._charsetService.charset, o2 = this._optionsService.rawOptions.screenReaderMode, a2 = this._bufferService.cols, h2 = this._coreService.decPrivateModes.wraparound, d2 = this._coreService.modes.insertMode, u2 = this._curAttrData;
            let f2 = this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y);
            this._dirtyRowTracker.markDirty(this._activeBuffer.y), this._activeBuffer.x && i3 - t3 > 0 && 2 === f2.getWidth(this._activeBuffer.x - 1) && f2.setCellFromCodepoint(this._activeBuffer.x - 1, 0, 1, u2);
            let v2 = this._parser.precedingJoinState;
            for (let g2 = t3; g2 < i3; ++g2) {
              if (s3 = e3[g2], s3 < 127 && n2) {
                const e4 = n2[String.fromCharCode(s3)];
                e4 && (s3 = e4.charCodeAt(0));
              }
              const t4 = this._unicodeService.charProperties(s3, v2);
              r2 = p.UnicodeService.extractWidth(t4);
              const i4 = p.UnicodeService.extractShouldJoin(t4), m2 = i4 ? p.UnicodeService.extractWidth(v2) : 0;
              if (v2 = t4, o2 && this._onA11yChar.fire((0, c.stringFromCodePoint)(s3)), this._getCurrentLinkId() && this._oscLinkService.addLineToLink(this._getCurrentLinkId(), this._activeBuffer.ybase + this._activeBuffer.y), this._activeBuffer.x + r2 - m2 > a2) {
                if (h2) {
                  const e4 = f2;
                  let t5 = this._activeBuffer.x - m2;
                  for (this._activeBuffer.x = m2, this._activeBuffer.y++, this._activeBuffer.y === this._activeBuffer.scrollBottom + 1 ? (this._activeBuffer.y--, this._bufferService.scroll(this._eraseAttrData(), true)) : (this._activeBuffer.y >= this._bufferService.rows && (this._activeBuffer.y = this._bufferService.rows - 1), this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y).isWrapped = true), f2 = this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y), m2 > 0 && f2 instanceof l.BufferLine && f2.copyCellsFrom(e4, t5, 0, m2, false); t5 < a2; ) e4.setCellFromCodepoint(t5++, 0, 1, u2);
                } else if (this._activeBuffer.x = a2 - 1, 2 === r2) continue;
              }
              if (i4 && this._activeBuffer.x) {
                const e4 = f2.getWidth(this._activeBuffer.x - 1) ? 1 : 2;
                f2.addCodepointToCell(this._activeBuffer.x - e4, s3, r2);
                for (let e5 = r2 - m2; --e5 >= 0; ) f2.setCellFromCodepoint(this._activeBuffer.x++, 0, 0, u2);
              } else if (d2 && (f2.insertCells(this._activeBuffer.x, r2 - m2, this._activeBuffer.getNullCell(u2)), 2 === f2.getWidth(a2 - 1) && f2.setCellFromCodepoint(a2 - 1, _.NULL_CELL_CODE, _.NULL_CELL_WIDTH, u2)), f2.setCellFromCodepoint(this._activeBuffer.x++, s3, r2, u2), r2 > 0) for (; --r2; ) f2.setCellFromCodepoint(this._activeBuffer.x++, 0, 0, u2);
            }
            this._parser.precedingJoinState = v2, this._activeBuffer.x < a2 && i3 - t3 > 0 && 0 === f2.getWidth(this._activeBuffer.x) && !f2.hasContent(this._activeBuffer.x) && f2.setCellFromCodepoint(this._activeBuffer.x, 0, 1, u2), this._dirtyRowTracker.markDirty(this._activeBuffer.y);
          }
          registerCsiHandler(e3, t3) {
            return "t" !== e3.final || e3.prefix || e3.intermediates ? this._parser.registerCsiHandler(e3, t3) : this._parser.registerCsiHandler(e3, ((e4) => !w(e4.params[0], this._optionsService.rawOptions.windowOptions) || t3(e4)));
          }
          registerDcsHandler(e3, t3) {
            return this._parser.registerDcsHandler(e3, new m.DcsHandler(t3));
          }
          registerEscHandler(e3, t3) {
            return this._parser.registerEscHandler(e3, t3);
          }
          registerOscHandler(e3, t3) {
            return this._parser.registerOscHandler(e3, new g.OscHandler(t3));
          }
          bell() {
            return this._onRequestBell.fire(), true;
          }
          lineFeed() {
            return this._dirtyRowTracker.markDirty(this._activeBuffer.y), this._optionsService.rawOptions.convertEol && (this._activeBuffer.x = 0), this._activeBuffer.y++, this._activeBuffer.y === this._activeBuffer.scrollBottom + 1 ? (this._activeBuffer.y--, this._bufferService.scroll(this._eraseAttrData())) : this._activeBuffer.y >= this._bufferService.rows ? this._activeBuffer.y = this._bufferService.rows - 1 : this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y).isWrapped = false, this._activeBuffer.x >= this._bufferService.cols && this._activeBuffer.x--, this._dirtyRowTracker.markDirty(this._activeBuffer.y), this._onLineFeed.fire(), true;
          }
          carriageReturn() {
            return this._activeBuffer.x = 0, true;
          }
          backspace() {
            if (!this._coreService.decPrivateModes.reverseWraparound) return this._restrictCursor(), this._activeBuffer.x > 0 && this._activeBuffer.x--, true;
            if (this._restrictCursor(this._bufferService.cols), this._activeBuffer.x > 0) this._activeBuffer.x--;
            else if (0 === this._activeBuffer.x && this._activeBuffer.y > this._activeBuffer.scrollTop && this._activeBuffer.y <= this._activeBuffer.scrollBottom && this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y)?.isWrapped) {
              this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y).isWrapped = false, this._activeBuffer.y--, this._activeBuffer.x = this._bufferService.cols - 1;
              const e3 = this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y);
              e3.hasWidth(this._activeBuffer.x) && !e3.hasContent(this._activeBuffer.x) && this._activeBuffer.x--;
            }
            return this._restrictCursor(), true;
          }
          tab() {
            if (this._activeBuffer.x >= this._bufferService.cols) return true;
            const e3 = this._activeBuffer.x;
            return this._activeBuffer.x = this._activeBuffer.nextStop(), this._optionsService.rawOptions.screenReaderMode && this._onA11yTab.fire(this._activeBuffer.x - e3), true;
          }
          shiftOut() {
            return this._charsetService.setgLevel(1), true;
          }
          shiftIn() {
            return this._charsetService.setgLevel(0), true;
          }
          _restrictCursor(e3 = this._bufferService.cols - 1) {
            this._activeBuffer.x = Math.min(e3, Math.max(0, this._activeBuffer.x)), this._activeBuffer.y = this._coreService.decPrivateModes.origin ? Math.min(this._activeBuffer.scrollBottom, Math.max(this._activeBuffer.scrollTop, this._activeBuffer.y)) : Math.min(this._bufferService.rows - 1, Math.max(0, this._activeBuffer.y)), this._dirtyRowTracker.markDirty(this._activeBuffer.y);
          }
          _setCursor(e3, t3) {
            this._dirtyRowTracker.markDirty(this._activeBuffer.y), this._coreService.decPrivateModes.origin ? (this._activeBuffer.x = e3, this._activeBuffer.y = this._activeBuffer.scrollTop + t3) : (this._activeBuffer.x = e3, this._activeBuffer.y = t3), this._restrictCursor(), this._dirtyRowTracker.markDirty(this._activeBuffer.y);
          }
          _moveCursor(e3, t3) {
            this._restrictCursor(), this._setCursor(this._activeBuffer.x + e3, this._activeBuffer.y + t3);
          }
          cursorUp(e3) {
            const t3 = this._activeBuffer.y - this._activeBuffer.scrollTop;
            return t3 >= 0 ? this._moveCursor(0, -Math.min(t3, e3.params[0] || 1)) : this._moveCursor(0, -(e3.params[0] || 1)), true;
          }
          cursorDown(e3) {
            const t3 = this._activeBuffer.scrollBottom - this._activeBuffer.y;
            return t3 >= 0 ? this._moveCursor(0, Math.min(t3, e3.params[0] || 1)) : this._moveCursor(0, e3.params[0] || 1), true;
          }
          cursorForward(e3) {
            return this._moveCursor(e3.params[0] || 1, 0), true;
          }
          cursorBackward(e3) {
            return this._moveCursor(-(e3.params[0] || 1), 0), true;
          }
          cursorNextLine(e3) {
            return this.cursorDown(e3), this._activeBuffer.x = 0, true;
          }
          cursorPrecedingLine(e3) {
            return this.cursorUp(e3), this._activeBuffer.x = 0, true;
          }
          cursorCharAbsolute(e3) {
            return this._setCursor((e3.params[0] || 1) - 1, this._activeBuffer.y), true;
          }
          cursorPosition(e3) {
            return this._setCursor(e3.length >= 2 ? (e3.params[1] || 1) - 1 : 0, (e3.params[0] || 1) - 1), true;
          }
          charPosAbsolute(e3) {
            return this._setCursor((e3.params[0] || 1) - 1, this._activeBuffer.y), true;
          }
          hPositionRelative(e3) {
            return this._moveCursor(e3.params[0] || 1, 0), true;
          }
          linePosAbsolute(e3) {
            return this._setCursor(this._activeBuffer.x, (e3.params[0] || 1) - 1), true;
          }
          vPositionRelative(e3) {
            return this._moveCursor(0, e3.params[0] || 1), true;
          }
          hVPosition(e3) {
            return this.cursorPosition(e3), true;
          }
          tabClear(e3) {
            const t3 = e3.params[0];
            return 0 === t3 ? delete this._activeBuffer.tabs[this._activeBuffer.x] : 3 === t3 && (this._activeBuffer.tabs = {}), true;
          }
          cursorForwardTab(e3) {
            if (this._activeBuffer.x >= this._bufferService.cols) return true;
            let t3 = e3.params[0] || 1;
            for (; t3--; ) this._activeBuffer.x = this._activeBuffer.nextStop();
            return true;
          }
          cursorBackwardTab(e3) {
            if (this._activeBuffer.x >= this._bufferService.cols) return true;
            let t3 = e3.params[0] || 1;
            for (; t3--; ) this._activeBuffer.x = this._activeBuffer.prevStop();
            return true;
          }
          selectProtected(e3) {
            const t3 = e3.params[0];
            return 1 === t3 && (this._curAttrData.bg |= 536870912), 2 !== t3 && 0 !== t3 || (this._curAttrData.bg &= -536870913), true;
          }
          _eraseInBufferLine(e3, t3, i3, s3 = false, r2 = false) {
            const n2 = this._activeBuffer.lines.get(this._activeBuffer.ybase + e3);
            n2.replaceCells(t3, i3, this._activeBuffer.getNullCell(this._eraseAttrData()), r2), s3 && (n2.isWrapped = false);
          }
          _resetBufferLine(e3, t3 = false) {
            const i3 = this._activeBuffer.lines.get(this._activeBuffer.ybase + e3);
            i3 && (i3.fill(this._activeBuffer.getNullCell(this._eraseAttrData()), t3), this._bufferService.buffer.clearMarkers(this._activeBuffer.ybase + e3), i3.isWrapped = false);
          }
          eraseInDisplay(e3, t3 = false) {
            let i3;
            switch (this._restrictCursor(this._bufferService.cols), e3.params[0]) {
              case 0:
                for (i3 = this._activeBuffer.y, this._dirtyRowTracker.markDirty(i3), this._eraseInBufferLine(i3++, this._activeBuffer.x, this._bufferService.cols, 0 === this._activeBuffer.x, t3); i3 < this._bufferService.rows; i3++) this._resetBufferLine(i3, t3);
                this._dirtyRowTracker.markDirty(i3);
                break;
              case 1:
                for (i3 = this._activeBuffer.y, this._dirtyRowTracker.markDirty(i3), this._eraseInBufferLine(i3, 0, this._activeBuffer.x + 1, true, t3), this._activeBuffer.x + 1 >= this._bufferService.cols && (this._activeBuffer.lines.get(i3 + 1).isWrapped = false); i3--; ) this._resetBufferLine(i3, t3);
                this._dirtyRowTracker.markDirty(0);
                break;
              case 2:
                for (i3 = this._bufferService.rows, this._dirtyRowTracker.markDirty(i3 - 1); i3--; ) this._resetBufferLine(i3, t3);
                this._dirtyRowTracker.markDirty(0);
                break;
              case 3:
                const e4 = this._activeBuffer.lines.length - this._bufferService.rows;
                e4 > 0 && (this._activeBuffer.lines.trimStart(e4), this._activeBuffer.ybase = Math.max(this._activeBuffer.ybase - e4, 0), this._activeBuffer.ydisp = Math.max(this._activeBuffer.ydisp - e4, 0), this._onScroll.fire(0));
            }
            return true;
          }
          eraseInLine(e3, t3 = false) {
            switch (this._restrictCursor(this._bufferService.cols), e3.params[0]) {
              case 0:
                this._eraseInBufferLine(this._activeBuffer.y, this._activeBuffer.x, this._bufferService.cols, 0 === this._activeBuffer.x, t3);
                break;
              case 1:
                this._eraseInBufferLine(this._activeBuffer.y, 0, this._activeBuffer.x + 1, false, t3);
                break;
              case 2:
                this._eraseInBufferLine(this._activeBuffer.y, 0, this._bufferService.cols, true, t3);
            }
            return this._dirtyRowTracker.markDirty(this._activeBuffer.y), true;
          }
          insertLines(e3) {
            this._restrictCursor();
            let t3 = e3.params[0] || 1;
            if (this._activeBuffer.y > this._activeBuffer.scrollBottom || this._activeBuffer.y < this._activeBuffer.scrollTop) return true;
            const i3 = this._activeBuffer.ybase + this._activeBuffer.y, s3 = this._bufferService.rows - 1 - this._activeBuffer.scrollBottom, r2 = this._bufferService.rows - 1 + this._activeBuffer.ybase - s3 + 1;
            for (; t3--; ) this._activeBuffer.lines.splice(r2 - 1, 1), this._activeBuffer.lines.splice(i3, 0, this._activeBuffer.getBlankLine(this._eraseAttrData()));
            return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.y, this._activeBuffer.scrollBottom), this._activeBuffer.x = 0, true;
          }
          deleteLines(e3) {
            this._restrictCursor();
            let t3 = e3.params[0] || 1;
            if (this._activeBuffer.y > this._activeBuffer.scrollBottom || this._activeBuffer.y < this._activeBuffer.scrollTop) return true;
            const i3 = this._activeBuffer.ybase + this._activeBuffer.y;
            let s3;
            for (s3 = this._bufferService.rows - 1 - this._activeBuffer.scrollBottom, s3 = this._bufferService.rows - 1 + this._activeBuffer.ybase - s3; t3--; ) this._activeBuffer.lines.splice(i3, 1), this._activeBuffer.lines.splice(s3, 0, this._activeBuffer.getBlankLine(this._eraseAttrData()));
            return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.y, this._activeBuffer.scrollBottom), this._activeBuffer.x = 0, true;
          }
          insertChars(e3) {
            this._restrictCursor();
            const t3 = this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y);
            return t3 && (t3.insertCells(this._activeBuffer.x, e3.params[0] || 1, this._activeBuffer.getNullCell(this._eraseAttrData())), this._dirtyRowTracker.markDirty(this._activeBuffer.y)), true;
          }
          deleteChars(e3) {
            this._restrictCursor();
            const t3 = this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y);
            return t3 && (t3.deleteCells(this._activeBuffer.x, e3.params[0] || 1, this._activeBuffer.getNullCell(this._eraseAttrData())), this._dirtyRowTracker.markDirty(this._activeBuffer.y)), true;
          }
          scrollUp(e3) {
            let t3 = e3.params[0] || 1;
            for (; t3--; ) this._activeBuffer.lines.splice(this._activeBuffer.ybase + this._activeBuffer.scrollTop, 1), this._activeBuffer.lines.splice(this._activeBuffer.ybase + this._activeBuffer.scrollBottom, 0, this._activeBuffer.getBlankLine(this._eraseAttrData()));
            return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop, this._activeBuffer.scrollBottom), true;
          }
          scrollDown(e3) {
            let t3 = e3.params[0] || 1;
            for (; t3--; ) this._activeBuffer.lines.splice(this._activeBuffer.ybase + this._activeBuffer.scrollBottom, 1), this._activeBuffer.lines.splice(this._activeBuffer.ybase + this._activeBuffer.scrollTop, 0, this._activeBuffer.getBlankLine(l.DEFAULT_ATTR_DATA));
            return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop, this._activeBuffer.scrollBottom), true;
          }
          scrollLeft(e3) {
            if (this._activeBuffer.y > this._activeBuffer.scrollBottom || this._activeBuffer.y < this._activeBuffer.scrollTop) return true;
            const t3 = e3.params[0] || 1;
            for (let e4 = this._activeBuffer.scrollTop; e4 <= this._activeBuffer.scrollBottom; ++e4) {
              const i3 = this._activeBuffer.lines.get(this._activeBuffer.ybase + e4);
              i3.deleteCells(0, t3, this._activeBuffer.getNullCell(this._eraseAttrData())), i3.isWrapped = false;
            }
            return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop, this._activeBuffer.scrollBottom), true;
          }
          scrollRight(e3) {
            if (this._activeBuffer.y > this._activeBuffer.scrollBottom || this._activeBuffer.y < this._activeBuffer.scrollTop) return true;
            const t3 = e3.params[0] || 1;
            for (let e4 = this._activeBuffer.scrollTop; e4 <= this._activeBuffer.scrollBottom; ++e4) {
              const i3 = this._activeBuffer.lines.get(this._activeBuffer.ybase + e4);
              i3.insertCells(0, t3, this._activeBuffer.getNullCell(this._eraseAttrData())), i3.isWrapped = false;
            }
            return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop, this._activeBuffer.scrollBottom), true;
          }
          insertColumns(e3) {
            if (this._activeBuffer.y > this._activeBuffer.scrollBottom || this._activeBuffer.y < this._activeBuffer.scrollTop) return true;
            const t3 = e3.params[0] || 1;
            for (let e4 = this._activeBuffer.scrollTop; e4 <= this._activeBuffer.scrollBottom; ++e4) {
              const i3 = this._activeBuffer.lines.get(this._activeBuffer.ybase + e4);
              i3.insertCells(this._activeBuffer.x, t3, this._activeBuffer.getNullCell(this._eraseAttrData())), i3.isWrapped = false;
            }
            return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop, this._activeBuffer.scrollBottom), true;
          }
          deleteColumns(e3) {
            if (this._activeBuffer.y > this._activeBuffer.scrollBottom || this._activeBuffer.y < this._activeBuffer.scrollTop) return true;
            const t3 = e3.params[0] || 1;
            for (let e4 = this._activeBuffer.scrollTop; e4 <= this._activeBuffer.scrollBottom; ++e4) {
              const i3 = this._activeBuffer.lines.get(this._activeBuffer.ybase + e4);
              i3.deleteCells(this._activeBuffer.x, t3, this._activeBuffer.getNullCell(this._eraseAttrData())), i3.isWrapped = false;
            }
            return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop, this._activeBuffer.scrollBottom), true;
          }
          eraseChars(e3) {
            this._restrictCursor();
            const t3 = this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y);
            return t3 && (t3.replaceCells(this._activeBuffer.x, this._activeBuffer.x + (e3.params[0] || 1), this._activeBuffer.getNullCell(this._eraseAttrData())), this._dirtyRowTracker.markDirty(this._activeBuffer.y)), true;
          }
          repeatPrecedingCharacter(e3) {
            const t3 = this._parser.precedingJoinState;
            if (!t3) return true;
            const i3 = e3.params[0] || 1, s3 = p.UnicodeService.extractWidth(t3), r2 = this._activeBuffer.x - s3, n2 = this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y).getString(r2), o2 = new Uint32Array(n2.length * i3);
            let a2 = 0;
            for (let e4 = 0; e4 < n2.length; ) {
              const t4 = n2.codePointAt(e4) || 0;
              o2[a2++] = t4, e4 += t4 > 65535 ? 2 : 1;
            }
            let h2 = a2;
            for (let e4 = 1; e4 < i3; ++e4) o2.copyWithin(h2, 0, a2), h2 += a2;
            return this.print(o2, 0, h2), true;
          }
          sendDeviceAttributesPrimary(e3) {
            return e3.params[0] > 0 || (this._is("xterm") || this._is("rxvt-unicode") || this._is("screen") ? this._coreService.triggerDataEvent(n.C0.ESC + "[?1;2c") : this._is("linux") && this._coreService.triggerDataEvent(n.C0.ESC + "[?6c")), true;
          }
          sendDeviceAttributesSecondary(e3) {
            return e3.params[0] > 0 || (this._is("xterm") ? this._coreService.triggerDataEvent(n.C0.ESC + "[>0;276;0c") : this._is("rxvt-unicode") ? this._coreService.triggerDataEvent(n.C0.ESC + "[>85;95;0c") : this._is("linux") ? this._coreService.triggerDataEvent(e3.params[0] + "c") : this._is("screen") && this._coreService.triggerDataEvent(n.C0.ESC + "[>83;40003;0c")), true;
          }
          _is(e3) {
            return 0 === (this._optionsService.rawOptions.termName + "").indexOf(e3);
          }
          setMode(e3) {
            for (let t3 = 0; t3 < e3.length; t3++) switch (e3.params[t3]) {
              case 4:
                this._coreService.modes.insertMode = true;
                break;
              case 20:
                this._optionsService.options.convertEol = true;
            }
            return true;
          }
          setModePrivate(e3) {
            for (let t3 = 0; t3 < e3.length; t3++) switch (e3.params[t3]) {
              case 1:
                this._coreService.decPrivateModes.applicationCursorKeys = true;
                break;
              case 2:
                this._charsetService.setgCharset(0, o.DEFAULT_CHARSET), this._charsetService.setgCharset(1, o.DEFAULT_CHARSET), this._charsetService.setgCharset(2, o.DEFAULT_CHARSET), this._charsetService.setgCharset(3, o.DEFAULT_CHARSET);
                break;
              case 3:
                this._optionsService.rawOptions.windowOptions.setWinLines && (this._bufferService.resize(132, this._bufferService.rows), this._onRequestReset.fire());
                break;
              case 6:
                this._coreService.decPrivateModes.origin = true, this._setCursor(0, 0);
                break;
              case 7:
                this._coreService.decPrivateModes.wraparound = true;
                break;
              case 12:
                this._optionsService.options.cursorBlink = true;
                break;
              case 45:
                this._coreService.decPrivateModes.reverseWraparound = true;
                break;
              case 66:
                this._logService.debug("Serial port requested application keypad."), this._coreService.decPrivateModes.applicationKeypad = true, this._onRequestSyncScrollBar.fire();
                break;
              case 9:
                this._coreMouseService.activeProtocol = "X10";
                break;
              case 1e3:
                this._coreMouseService.activeProtocol = "VT200";
                break;
              case 1002:
                this._coreMouseService.activeProtocol = "DRAG";
                break;
              case 1003:
                this._coreMouseService.activeProtocol = "ANY";
                break;
              case 1004:
                this._coreService.decPrivateModes.sendFocus = true, this._onRequestSendFocus.fire();
                break;
              case 1005:
                this._logService.debug("DECSET 1005 not supported (see #2507)");
                break;
              case 1006:
                this._coreMouseService.activeEncoding = "SGR";
                break;
              case 1015:
                this._logService.debug("DECSET 1015 not supported (see #2507)");
                break;
              case 1016:
                this._coreMouseService.activeEncoding = "SGR_PIXELS";
                break;
              case 25:
                this._coreService.isCursorHidden = false;
                break;
              case 1048:
                this.saveCursor();
                break;
              case 1049:
                this.saveCursor();
              case 47:
              case 1047:
                this._bufferService.buffers.activateAltBuffer(this._eraseAttrData()), this._coreService.isCursorInitialized = true, this._onRequestRefreshRows.fire(0, this._bufferService.rows - 1), this._onRequestSyncScrollBar.fire();
                break;
              case 2004:
                this._coreService.decPrivateModes.bracketedPasteMode = true;
            }
            return true;
          }
          resetMode(e3) {
            for (let t3 = 0; t3 < e3.length; t3++) switch (e3.params[t3]) {
              case 4:
                this._coreService.modes.insertMode = false;
                break;
              case 20:
                this._optionsService.options.convertEol = false;
            }
            return true;
          }
          resetModePrivate(e3) {
            for (let t3 = 0; t3 < e3.length; t3++) switch (e3.params[t3]) {
              case 1:
                this._coreService.decPrivateModes.applicationCursorKeys = false;
                break;
              case 3:
                this._optionsService.rawOptions.windowOptions.setWinLines && (this._bufferService.resize(80, this._bufferService.rows), this._onRequestReset.fire());
                break;
              case 6:
                this._coreService.decPrivateModes.origin = false, this._setCursor(0, 0);
                break;
              case 7:
                this._coreService.decPrivateModes.wraparound = false;
                break;
              case 12:
                this._optionsService.options.cursorBlink = false;
                break;
              case 45:
                this._coreService.decPrivateModes.reverseWraparound = false;
                break;
              case 66:
                this._logService.debug("Switching back to normal keypad."), this._coreService.decPrivateModes.applicationKeypad = false, this._onRequestSyncScrollBar.fire();
                break;
              case 9:
              case 1e3:
              case 1002:
              case 1003:
                this._coreMouseService.activeProtocol = "NONE";
                break;
              case 1004:
                this._coreService.decPrivateModes.sendFocus = false;
                break;
              case 1005:
                this._logService.debug("DECRST 1005 not supported (see #2507)");
                break;
              case 1006:
              case 1016:
                this._coreMouseService.activeEncoding = "DEFAULT";
                break;
              case 1015:
                this._logService.debug("DECRST 1015 not supported (see #2507)");
                break;
              case 25:
                this._coreService.isCursorHidden = true;
                break;
              case 1048:
                this.restoreCursor();
                break;
              case 1049:
              case 47:
              case 1047:
                this._bufferService.buffers.activateNormalBuffer(), 1049 === e3.params[t3] && this.restoreCursor(), this._coreService.isCursorInitialized = true, this._onRequestRefreshRows.fire(0, this._bufferService.rows - 1), this._onRequestSyncScrollBar.fire();
                break;
              case 2004:
                this._coreService.decPrivateModes.bracketedPasteMode = false;
            }
            return true;
          }
          requestMode(e3, t3) {
            const i3 = this._coreService.decPrivateModes, { activeProtocol: s3, activeEncoding: r2 } = this._coreMouseService, o2 = this._coreService, { buffers: a2, cols: h2 } = this._bufferService, { active: c2, alt: l2 } = a2, d2 = this._optionsService.rawOptions, _2 = (e4) => e4 ? 1 : 2, u2 = e3.params[0];
            return f2 = u2, v2 = t3 ? 2 === u2 ? 4 : 4 === u2 ? _2(o2.modes.insertMode) : 12 === u2 ? 3 : 20 === u2 ? _2(d2.convertEol) : 0 : 1 === u2 ? _2(i3.applicationCursorKeys) : 3 === u2 ? d2.windowOptions.setWinLines ? 80 === h2 ? 2 : 132 === h2 ? 1 : 0 : 0 : 6 === u2 ? _2(i3.origin) : 7 === u2 ? _2(i3.wraparound) : 8 === u2 ? 3 : 9 === u2 ? _2("X10" === s3) : 12 === u2 ? _2(d2.cursorBlink) : 25 === u2 ? _2(!o2.isCursorHidden) : 45 === u2 ? _2(i3.reverseWraparound) : 66 === u2 ? _2(i3.applicationKeypad) : 67 === u2 ? 4 : 1e3 === u2 ? _2("VT200" === s3) : 1002 === u2 ? _2("DRAG" === s3) : 1003 === u2 ? _2("ANY" === s3) : 1004 === u2 ? _2(i3.sendFocus) : 1005 === u2 ? 4 : 1006 === u2 ? _2("SGR" === r2) : 1015 === u2 ? 4 : 1016 === u2 ? _2("SGR_PIXELS" === r2) : 1048 === u2 ? 1 : 47 === u2 || 1047 === u2 || 1049 === u2 ? _2(c2 === l2) : 2004 === u2 ? _2(i3.bracketedPasteMode) : 0, o2.triggerDataEvent(`${n.C0.ESC}[${t3 ? "" : "?"}${f2};${v2}$y`), true;
            var f2, v2;
          }
          _updateAttrColor(e3, t3, i3, s3, r2) {
            return 2 === t3 ? (e3 |= 50331648, e3 &= -16777216, e3 |= f.AttributeData.fromColorRGB([i3, s3, r2])) : 5 === t3 && (e3 &= -50331904, e3 |= 33554432 | 255 & i3), e3;
          }
          _extractColor(e3, t3, i3) {
            const s3 = [0, 0, -1, 0, 0, 0];
            let r2 = 0, n2 = 0;
            do {
              if (s3[n2 + r2] = e3.params[t3 + n2], e3.hasSubParams(t3 + n2)) {
                const i4 = e3.getSubParams(t3 + n2);
                let o2 = 0;
                do {
                  5 === s3[1] && (r2 = 1), s3[n2 + o2 + 1 + r2] = i4[o2];
                } while (++o2 < i4.length && o2 + n2 + 1 + r2 < s3.length);
                break;
              }
              if (5 === s3[1] && n2 + r2 >= 2 || 2 === s3[1] && n2 + r2 >= 5) break;
              s3[1] && (r2 = 1);
            } while (++n2 + t3 < e3.length && n2 + r2 < s3.length);
            for (let e4 = 2; e4 < s3.length; ++e4) -1 === s3[e4] && (s3[e4] = 0);
            switch (s3[0]) {
              case 38:
                i3.fg = this._updateAttrColor(i3.fg, s3[1], s3[3], s3[4], s3[5]);
                break;
              case 48:
                i3.bg = this._updateAttrColor(i3.bg, s3[1], s3[3], s3[4], s3[5]);
                break;
              case 58:
                i3.extended = i3.extended.clone(), i3.extended.underlineColor = this._updateAttrColor(i3.extended.underlineColor, s3[1], s3[3], s3[4], s3[5]);
            }
            return n2;
          }
          _processUnderline(e3, t3) {
            t3.extended = t3.extended.clone(), (!~e3 || e3 > 5) && (e3 = 1), t3.extended.underlineStyle = e3, t3.fg |= 268435456, 0 === e3 && (t3.fg &= -268435457), t3.updateExtended();
          }
          _processSGR0(e3) {
            e3.fg = l.DEFAULT_ATTR_DATA.fg, e3.bg = l.DEFAULT_ATTR_DATA.bg, e3.extended = e3.extended.clone(), e3.extended.underlineStyle = 0, e3.extended.underlineColor &= -67108864, e3.updateExtended();
          }
          charAttributes(e3) {
            if (1 === e3.length && 0 === e3.params[0]) return this._processSGR0(this._curAttrData), true;
            const t3 = e3.length;
            let i3;
            const s3 = this._curAttrData;
            for (let r2 = 0; r2 < t3; r2++) i3 = e3.params[r2], i3 >= 30 && i3 <= 37 ? (s3.fg &= -50331904, s3.fg |= 16777216 | i3 - 30) : i3 >= 40 && i3 <= 47 ? (s3.bg &= -50331904, s3.bg |= 16777216 | i3 - 40) : i3 >= 90 && i3 <= 97 ? (s3.fg &= -50331904, s3.fg |= 16777224 | i3 - 90) : i3 >= 100 && i3 <= 107 ? (s3.bg &= -50331904, s3.bg |= 16777224 | i3 - 100) : 0 === i3 ? this._processSGR0(s3) : 1 === i3 ? s3.fg |= 134217728 : 3 === i3 ? s3.bg |= 67108864 : 4 === i3 ? (s3.fg |= 268435456, this._processUnderline(e3.hasSubParams(r2) ? e3.getSubParams(r2)[0] : 1, s3)) : 5 === i3 ? s3.fg |= 536870912 : 7 === i3 ? s3.fg |= 67108864 : 8 === i3 ? s3.fg |= 1073741824 : 9 === i3 ? s3.fg |= 2147483648 : 2 === i3 ? s3.bg |= 134217728 : 21 === i3 ? this._processUnderline(2, s3) : 22 === i3 ? (s3.fg &= -134217729, s3.bg &= -134217729) : 23 === i3 ? s3.bg &= -67108865 : 24 === i3 ? (s3.fg &= -268435457, this._processUnderline(0, s3)) : 25 === i3 ? s3.fg &= -536870913 : 27 === i3 ? s3.fg &= -67108865 : 28 === i3 ? s3.fg &= -1073741825 : 29 === i3 ? s3.fg &= 2147483647 : 39 === i3 ? (s3.fg &= -67108864, s3.fg |= 16777215 & l.DEFAULT_ATTR_DATA.fg) : 49 === i3 ? (s3.bg &= -67108864, s3.bg |= 16777215 & l.DEFAULT_ATTR_DATA.bg) : 38 === i3 || 48 === i3 || 58 === i3 ? r2 += this._extractColor(e3, r2, s3) : 53 === i3 ? s3.bg |= 1073741824 : 55 === i3 ? s3.bg &= -1073741825 : 59 === i3 ? (s3.extended = s3.extended.clone(), s3.extended.underlineColor = -1, s3.updateExtended()) : 100 === i3 ? (s3.fg &= -67108864, s3.fg |= 16777215 & l.DEFAULT_ATTR_DATA.fg, s3.bg &= -67108864, s3.bg |= 16777215 & l.DEFAULT_ATTR_DATA.bg) : this._logService.debug("Unknown SGR attribute: %d.", i3);
            return true;
          }
          deviceStatus(e3) {
            switch (e3.params[0]) {
              case 5:
                this._coreService.triggerDataEvent(`${n.C0.ESC}[0n`);
                break;
              case 6:
                const e4 = this._activeBuffer.y + 1, t3 = this._activeBuffer.x + 1;
                this._coreService.triggerDataEvent(`${n.C0.ESC}[${e4};${t3}R`);
            }
            return true;
          }
          deviceStatusPrivate(e3) {
            if (6 === e3.params[0]) {
              const e4 = this._activeBuffer.y + 1, t3 = this._activeBuffer.x + 1;
              this._coreService.triggerDataEvent(`${n.C0.ESC}[?${e4};${t3}R`);
            }
            return true;
          }
          softReset(e3) {
            return this._coreService.isCursorHidden = false, this._onRequestSyncScrollBar.fire(), this._activeBuffer.scrollTop = 0, this._activeBuffer.scrollBottom = this._bufferService.rows - 1, this._curAttrData = l.DEFAULT_ATTR_DATA.clone(), this._coreService.reset(), this._charsetService.reset(), this._activeBuffer.savedX = 0, this._activeBuffer.savedY = this._activeBuffer.ybase, this._activeBuffer.savedCurAttrData.fg = this._curAttrData.fg, this._activeBuffer.savedCurAttrData.bg = this._curAttrData.bg, this._activeBuffer.savedCharset = this._charsetService.charset, this._coreService.decPrivateModes.origin = false, true;
          }
          setCursorStyle(e3) {
            const t3 = e3.params[0] || 1;
            switch (t3) {
              case 1:
              case 2:
                this._optionsService.options.cursorStyle = "block";
                break;
              case 3:
              case 4:
                this._optionsService.options.cursorStyle = "underline";
                break;
              case 5:
              case 6:
                this._optionsService.options.cursorStyle = "bar";
            }
            const i3 = t3 % 2 == 1;
            return this._optionsService.options.cursorBlink = i3, true;
          }
          setScrollRegion(e3) {
            const t3 = e3.params[0] || 1;
            let i3;
            return (e3.length < 2 || (i3 = e3.params[1]) > this._bufferService.rows || 0 === i3) && (i3 = this._bufferService.rows), i3 > t3 && (this._activeBuffer.scrollTop = t3 - 1, this._activeBuffer.scrollBottom = i3 - 1, this._setCursor(0, 0)), true;
          }
          windowOptions(e3) {
            if (!w(e3.params[0], this._optionsService.rawOptions.windowOptions)) return true;
            const t3 = e3.length > 1 ? e3.params[1] : 0;
            switch (e3.params[0]) {
              case 14:
                2 !== t3 && this._onRequestWindowsOptionsReport.fire(y.GET_WIN_SIZE_PIXELS);
                break;
              case 16:
                this._onRequestWindowsOptionsReport.fire(y.GET_CELL_SIZE_PIXELS);
                break;
              case 18:
                this._bufferService && this._coreService.triggerDataEvent(`${n.C0.ESC}[8;${this._bufferService.rows};${this._bufferService.cols}t`);
                break;
              case 22:
                0 !== t3 && 2 !== t3 || (this._windowTitleStack.push(this._windowTitle), this._windowTitleStack.length > 10 && this._windowTitleStack.shift()), 0 !== t3 && 1 !== t3 || (this._iconNameStack.push(this._iconName), this._iconNameStack.length > 10 && this._iconNameStack.shift());
                break;
              case 23:
                0 !== t3 && 2 !== t3 || this._windowTitleStack.length && this.setTitle(this._windowTitleStack.pop()), 0 !== t3 && 1 !== t3 || this._iconNameStack.length && this.setIconName(this._iconNameStack.pop());
            }
            return true;
          }
          saveCursor(e3) {
            return this._activeBuffer.savedX = this._activeBuffer.x, this._activeBuffer.savedY = this._activeBuffer.ybase + this._activeBuffer.y, this._activeBuffer.savedCurAttrData.fg = this._curAttrData.fg, this._activeBuffer.savedCurAttrData.bg = this._curAttrData.bg, this._activeBuffer.savedCharset = this._charsetService.charset, true;
          }
          restoreCursor(e3) {
            return this._activeBuffer.x = this._activeBuffer.savedX || 0, this._activeBuffer.y = Math.max(this._activeBuffer.savedY - this._activeBuffer.ybase, 0), this._curAttrData.fg = this._activeBuffer.savedCurAttrData.fg, this._curAttrData.bg = this._activeBuffer.savedCurAttrData.bg, this._charsetService.charset = this._savedCharset, this._activeBuffer.savedCharset && (this._charsetService.charset = this._activeBuffer.savedCharset), this._restrictCursor(), true;
          }
          setTitle(e3) {
            return this._windowTitle = e3, this._onTitleChange.fire(e3), true;
          }
          setIconName(e3) {
            return this._iconName = e3, true;
          }
          setOrReportIndexedColor(e3) {
            const t3 = [], i3 = e3.split(";");
            for (; i3.length > 1; ) {
              const e4 = i3.shift(), s3 = i3.shift();
              if (/^\d+$/.exec(e4)) {
                const i4 = parseInt(e4);
                if (D(i4)) if ("?" === s3) t3.push({ type: 0, index: i4 });
                else {
                  const e5 = (0, S.parseColor)(s3);
                  e5 && t3.push({ type: 1, index: i4, color: e5 });
                }
              }
            }
            return t3.length && this._onColor.fire(t3), true;
          }
          setHyperlink(e3) {
            const t3 = e3.split(";");
            return !(t3.length < 2) && (t3[1] ? this._createHyperlink(t3[0], t3[1]) : !t3[0] && this._finishHyperlink());
          }
          _createHyperlink(e3, t3) {
            this._getCurrentLinkId() && this._finishHyperlink();
            const i3 = e3.split(":");
            let s3;
            const r2 = i3.findIndex(((e4) => e4.startsWith("id=")));
            return -1 !== r2 && (s3 = i3[r2].slice(3) || void 0), this._curAttrData.extended = this._curAttrData.extended.clone(), this._curAttrData.extended.urlId = this._oscLinkService.registerLink({ id: s3, uri: t3 }), this._curAttrData.updateExtended(), true;
          }
          _finishHyperlink() {
            return this._curAttrData.extended = this._curAttrData.extended.clone(), this._curAttrData.extended.urlId = 0, this._curAttrData.updateExtended(), true;
          }
          _setOrReportSpecialColor(e3, t3) {
            const i3 = e3.split(";");
            for (let e4 = 0; e4 < i3.length && !(t3 >= this._specialColors.length); ++e4, ++t3) if ("?" === i3[e4]) this._onColor.fire([{ type: 0, index: this._specialColors[t3] }]);
            else {
              const s3 = (0, S.parseColor)(i3[e4]);
              s3 && this._onColor.fire([{ type: 1, index: this._specialColors[t3], color: s3 }]);
            }
            return true;
          }
          setOrReportFgColor(e3) {
            return this._setOrReportSpecialColor(e3, 0);
          }
          setOrReportBgColor(e3) {
            return this._setOrReportSpecialColor(e3, 1);
          }
          setOrReportCursorColor(e3) {
            return this._setOrReportSpecialColor(e3, 2);
          }
          restoreIndexedColor(e3) {
            if (!e3) return this._onColor.fire([{ type: 2 }]), true;
            const t3 = [], i3 = e3.split(";");
            for (let e4 = 0; e4 < i3.length; ++e4) if (/^\d+$/.exec(i3[e4])) {
              const s3 = parseInt(i3[e4]);
              D(s3) && t3.push({ type: 2, index: s3 });
            }
            return t3.length && this._onColor.fire(t3), true;
          }
          restoreFgColor(e3) {
            return this._onColor.fire([{ type: 2, index: 256 }]), true;
          }
          restoreBgColor(e3) {
            return this._onColor.fire([{ type: 2, index: 257 }]), true;
          }
          restoreCursorColor(e3) {
            return this._onColor.fire([{ type: 2, index: 258 }]), true;
          }
          nextLine() {
            return this._activeBuffer.x = 0, this.index(), true;
          }
          keypadApplicationMode() {
            return this._logService.debug("Serial port requested application keypad."), this._coreService.decPrivateModes.applicationKeypad = true, this._onRequestSyncScrollBar.fire(), true;
          }
          keypadNumericMode() {
            return this._logService.debug("Switching back to normal keypad."), this._coreService.decPrivateModes.applicationKeypad = false, this._onRequestSyncScrollBar.fire(), true;
          }
          selectDefaultCharset() {
            return this._charsetService.setgLevel(0), this._charsetService.setgCharset(0, o.DEFAULT_CHARSET), true;
          }
          selectCharset(e3) {
            return 2 !== e3.length ? (this.selectDefaultCharset(), true) : ("/" === e3[0] || this._charsetService.setgCharset(C[e3[0]], o.CHARSETS[e3[1]] || o.DEFAULT_CHARSET), true);
          }
          index() {
            return this._restrictCursor(), this._activeBuffer.y++, this._activeBuffer.y === this._activeBuffer.scrollBottom + 1 ? (this._activeBuffer.y--, this._bufferService.scroll(this._eraseAttrData())) : this._activeBuffer.y >= this._bufferService.rows && (this._activeBuffer.y = this._bufferService.rows - 1), this._restrictCursor(), true;
          }
          tabSet() {
            return this._activeBuffer.tabs[this._activeBuffer.x] = true, true;
          }
          reverseIndex() {
            if (this._restrictCursor(), this._activeBuffer.y === this._activeBuffer.scrollTop) {
              const e3 = this._activeBuffer.scrollBottom - this._activeBuffer.scrollTop;
              this._activeBuffer.lines.shiftElements(this._activeBuffer.ybase + this._activeBuffer.y, e3, 1), this._activeBuffer.lines.set(this._activeBuffer.ybase + this._activeBuffer.y, this._activeBuffer.getBlankLine(this._eraseAttrData())), this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop, this._activeBuffer.scrollBottom);
            } else this._activeBuffer.y--, this._restrictCursor();
            return true;
          }
          fullReset() {
            return this._parser.reset(), this._onRequestReset.fire(), true;
          }
          reset() {
            this._curAttrData = l.DEFAULT_ATTR_DATA.clone(), this._eraseAttrDataInternal = l.DEFAULT_ATTR_DATA.clone();
          }
          _eraseAttrData() {
            return this._eraseAttrDataInternal.bg &= -67108864, this._eraseAttrDataInternal.bg |= 67108863 & this._curAttrData.bg, this._eraseAttrDataInternal;
          }
          setgLevel(e3) {
            return this._charsetService.setgLevel(e3), true;
          }
          screenAlignmentPattern() {
            const e3 = new u.CellData();
            e3.content = 1 << 22 | "E".charCodeAt(0), e3.fg = this._curAttrData.fg, e3.bg = this._curAttrData.bg, this._setCursor(0, 0);
            for (let t3 = 0; t3 < this._bufferService.rows; ++t3) {
              const i3 = this._activeBuffer.ybase + this._activeBuffer.y + t3, s3 = this._activeBuffer.lines.get(i3);
              s3 && (s3.fill(e3), s3.isWrapped = false);
            }
            return this._dirtyRowTracker.markAllDirty(), this._setCursor(0, 0), true;
          }
          requestStatusString(e3, t3) {
            const i3 = this._bufferService.buffer, s3 = this._optionsService.rawOptions;
            return ((e4) => (this._coreService.triggerDataEvent(`${n.C0.ESC}${e4}${n.C0.ESC}\\`), true))('"q' === e3 ? `P1$r${this._curAttrData.isProtected() ? 1 : 0}"q` : '"p' === e3 ? 'P1$r61;1"p' : "r" === e3 ? `P1$r${i3.scrollTop + 1};${i3.scrollBottom + 1}r` : "m" === e3 ? "P1$r0m" : " q" === e3 ? `P1$r${{ block: 2, underline: 4, bar: 6 }[s3.cursorStyle] - (s3.cursorBlink ? 1 : 0)} q` : "P0$r");
          }
          markRangeDirty(e3, t3) {
            this._dirtyRowTracker.markRangeDirty(e3, t3);
          }
        }
        t2.InputHandler = k;
        let L = class {
          constructor(e3) {
            this._bufferService = e3, this.clearRange();
          }
          clearRange() {
            this.start = this._bufferService.buffer.y, this.end = this._bufferService.buffer.y;
          }
          markDirty(e3) {
            e3 < this.start ? this.start = e3 : e3 > this.end && (this.end = e3);
          }
          markRangeDirty(e3, t3) {
            e3 > t3 && (E = e3, e3 = t3, t3 = E), e3 < this.start && (this.start = e3), t3 > this.end && (this.end = t3);
          }
          markAllDirty() {
            this.markRangeDirty(0, this._bufferService.rows - 1);
          }
        };
        function D(e3) {
          return 0 <= e3 && e3 < 256;
        }
        L = s2([r(0, v.IBufferService)], L);
      }, 844: (e2, t2) => {
        function i2(e3) {
          for (const t3 of e3) t3.dispose();
          e3.length = 0;
        }
        Object.defineProperty(t2, "__esModule", { value: true }), t2.getDisposeArrayDisposable = t2.disposeArray = t2.toDisposable = t2.MutableDisposable = t2.Disposable = void 0, t2.Disposable = class {
          constructor() {
            this._disposables = [], this._isDisposed = false;
          }
          dispose() {
            this._isDisposed = true;
            for (const e3 of this._disposables) e3.dispose();
            this._disposables.length = 0;
          }
          register(e3) {
            return this._disposables.push(e3), e3;
          }
          unregister(e3) {
            const t3 = this._disposables.indexOf(e3);
            -1 !== t3 && this._disposables.splice(t3, 1);
          }
        }, t2.MutableDisposable = class {
          constructor() {
            this._isDisposed = false;
          }
          get value() {
            return this._isDisposed ? void 0 : this._value;
          }
          set value(e3) {
            this._isDisposed || e3 === this._value || (this._value?.dispose(), this._value = e3);
          }
          clear() {
            this.value = void 0;
          }
          dispose() {
            this._isDisposed = true, this._value?.dispose(), this._value = void 0;
          }
        }, t2.toDisposable = function(e3) {
          return { dispose: e3 };
        }, t2.disposeArray = i2, t2.getDisposeArrayDisposable = function(e3) {
          return { dispose: () => i2(e3) };
        };
      }, 1505: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.FourKeyMap = t2.TwoKeyMap = void 0;
        class i2 {
          constructor() {
            this._data = {};
          }
          set(e3, t3, i3) {
            this._data[e3] || (this._data[e3] = {}), this._data[e3][t3] = i3;
          }
          get(e3, t3) {
            return this._data[e3] ? this._data[e3][t3] : void 0;
          }
          clear() {
            this._data = {};
          }
        }
        t2.TwoKeyMap = i2, t2.FourKeyMap = class {
          constructor() {
            this._data = new i2();
          }
          set(e3, t3, s2, r, n) {
            this._data.get(e3, t3) || this._data.set(e3, t3, new i2()), this._data.get(e3, t3).set(s2, r, n);
          }
          get(e3, t3, i3, s2) {
            return this._data.get(e3, t3)?.get(i3, s2);
          }
          clear() {
            this._data.clear();
          }
        };
      }, 6114: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.isChromeOS = t2.isLinux = t2.isWindows = t2.isIphone = t2.isIpad = t2.isMac = t2.getSafariVersion = t2.isSafari = t2.isLegacyEdge = t2.isFirefox = t2.isNode = void 0, t2.isNode = "undefined" != typeof process && "title" in process;
        const i2 = t2.isNode ? "node" : navigator.userAgent, s2 = t2.isNode ? "node" : navigator.platform;
        t2.isFirefox = i2.includes("Firefox"), t2.isLegacyEdge = i2.includes("Edge"), t2.isSafari = /^((?!chrome|android).)*safari/i.test(i2), t2.getSafariVersion = function() {
          if (!t2.isSafari) return 0;
          const e3 = i2.match(/Version\/(\d+)/);
          return null === e3 || e3.length < 2 ? 0 : parseInt(e3[1]);
        }, t2.isMac = ["Macintosh", "MacIntel", "MacPPC", "Mac68K"].includes(s2), t2.isIpad = "iPad" === s2, t2.isIphone = "iPhone" === s2, t2.isWindows = ["Windows", "Win16", "Win32", "WinCE"].includes(s2), t2.isLinux = s2.indexOf("Linux") >= 0, t2.isChromeOS = /\bCrOS\b/.test(i2);
      }, 6106: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.SortedList = void 0;
        let i2 = 0;
        t2.SortedList = class {
          constructor(e3) {
            this._getKey = e3, this._array = [];
          }
          clear() {
            this._array.length = 0;
          }
          insert(e3) {
            0 !== this._array.length ? (i2 = this._search(this._getKey(e3)), this._array.splice(i2, 0, e3)) : this._array.push(e3);
          }
          delete(e3) {
            if (0 === this._array.length) return false;
            const t3 = this._getKey(e3);
            if (void 0 === t3) return false;
            if (i2 = this._search(t3), -1 === i2) return false;
            if (this._getKey(this._array[i2]) !== t3) return false;
            do {
              if (this._array[i2] === e3) return this._array.splice(i2, 1), true;
            } while (++i2 < this._array.length && this._getKey(this._array[i2]) === t3);
            return false;
          }
          *getKeyIterator(e3) {
            if (0 !== this._array.length && (i2 = this._search(e3), !(i2 < 0 || i2 >= this._array.length) && this._getKey(this._array[i2]) === e3)) do {
              yield this._array[i2];
            } while (++i2 < this._array.length && this._getKey(this._array[i2]) === e3);
          }
          forEachByKey(e3, t3) {
            if (0 !== this._array.length && (i2 = this._search(e3), !(i2 < 0 || i2 >= this._array.length) && this._getKey(this._array[i2]) === e3)) do {
              t3(this._array[i2]);
            } while (++i2 < this._array.length && this._getKey(this._array[i2]) === e3);
          }
          values() {
            return [...this._array].values();
          }
          _search(e3) {
            let t3 = 0, i3 = this._array.length - 1;
            for (; i3 >= t3; ) {
              let s2 = t3 + i3 >> 1;
              const r = this._getKey(this._array[s2]);
              if (r > e3) i3 = s2 - 1;
              else {
                if (!(r < e3)) {
                  for (; s2 > 0 && this._getKey(this._array[s2 - 1]) === e3; ) s2--;
                  return s2;
                }
                t3 = s2 + 1;
              }
            }
            return t3;
          }
        };
      }, 7226: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.DebouncedIdleTask = t2.IdleTaskQueue = t2.PriorityTaskQueue = void 0;
        const s2 = i2(6114);
        class r {
          constructor() {
            this._tasks = [], this._i = 0;
          }
          enqueue(e3) {
            this._tasks.push(e3), this._start();
          }
          flush() {
            for (; this._i < this._tasks.length; ) this._tasks[this._i]() || this._i++;
            this.clear();
          }
          clear() {
            this._idleCallback && (this._cancelCallback(this._idleCallback), this._idleCallback = void 0), this._i = 0, this._tasks.length = 0;
          }
          _start() {
            this._idleCallback || (this._idleCallback = this._requestCallback(this._process.bind(this)));
          }
          _process(e3) {
            this._idleCallback = void 0;
            let t3 = 0, i3 = 0, s3 = e3.timeRemaining(), r2 = 0;
            for (; this._i < this._tasks.length; ) {
              if (t3 = Date.now(), this._tasks[this._i]() || this._i++, t3 = Math.max(1, Date.now() - t3), i3 = Math.max(t3, i3), r2 = e3.timeRemaining(), 1.5 * i3 > r2) return s3 - t3 < -20 && console.warn(`task queue exceeded allotted deadline by ${Math.abs(Math.round(s3 - t3))}ms`), void this._start();
              s3 = r2;
            }
            this.clear();
          }
        }
        class n extends r {
          _requestCallback(e3) {
            return setTimeout((() => e3(this._createDeadline(16))));
          }
          _cancelCallback(e3) {
            clearTimeout(e3);
          }
          _createDeadline(e3) {
            const t3 = Date.now() + e3;
            return { timeRemaining: () => Math.max(0, t3 - Date.now()) };
          }
        }
        t2.PriorityTaskQueue = n, t2.IdleTaskQueue = !s2.isNode && "requestIdleCallback" in window ? class extends r {
          _requestCallback(e3) {
            return requestIdleCallback(e3);
          }
          _cancelCallback(e3) {
            cancelIdleCallback(e3);
          }
        } : n, t2.DebouncedIdleTask = class {
          constructor() {
            this._queue = new t2.IdleTaskQueue();
          }
          set(e3) {
            this._queue.clear(), this._queue.enqueue(e3);
          }
          flush() {
            this._queue.flush();
          }
        };
      }, 9282: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.updateWindowsModeWrappedState = void 0;
        const s2 = i2(643);
        t2.updateWindowsModeWrappedState = function(e3) {
          const t3 = e3.buffer.lines.get(e3.buffer.ybase + e3.buffer.y - 1), i3 = t3?.get(e3.cols - 1), r = e3.buffer.lines.get(e3.buffer.ybase + e3.buffer.y);
          r && i3 && (r.isWrapped = i3[s2.CHAR_DATA_CODE_INDEX] !== s2.NULL_CELL_CODE && i3[s2.CHAR_DATA_CODE_INDEX] !== s2.WHITESPACE_CELL_CODE);
        };
      }, 3734: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.ExtendedAttrs = t2.AttributeData = void 0;
        class i2 {
          constructor() {
            this.fg = 0, this.bg = 0, this.extended = new s2();
          }
          static toColorRGB(e3) {
            return [e3 >>> 16 & 255, e3 >>> 8 & 255, 255 & e3];
          }
          static fromColorRGB(e3) {
            return (255 & e3[0]) << 16 | (255 & e3[1]) << 8 | 255 & e3[2];
          }
          clone() {
            const e3 = new i2();
            return e3.fg = this.fg, e3.bg = this.bg, e3.extended = this.extended.clone(), e3;
          }
          isInverse() {
            return 67108864 & this.fg;
          }
          isBold() {
            return 134217728 & this.fg;
          }
          isUnderline() {
            return this.hasExtendedAttrs() && 0 !== this.extended.underlineStyle ? 1 : 268435456 & this.fg;
          }
          isBlink() {
            return 536870912 & this.fg;
          }
          isInvisible() {
            return 1073741824 & this.fg;
          }
          isItalic() {
            return 67108864 & this.bg;
          }
          isDim() {
            return 134217728 & this.bg;
          }
          isStrikethrough() {
            return 2147483648 & this.fg;
          }
          isProtected() {
            return 536870912 & this.bg;
          }
          isOverline() {
            return 1073741824 & this.bg;
          }
          getFgColorMode() {
            return 50331648 & this.fg;
          }
          getBgColorMode() {
            return 50331648 & this.bg;
          }
          isFgRGB() {
            return 50331648 == (50331648 & this.fg);
          }
          isBgRGB() {
            return 50331648 == (50331648 & this.bg);
          }
          isFgPalette() {
            return 16777216 == (50331648 & this.fg) || 33554432 == (50331648 & this.fg);
          }
          isBgPalette() {
            return 16777216 == (50331648 & this.bg) || 33554432 == (50331648 & this.bg);
          }
          isFgDefault() {
            return 0 == (50331648 & this.fg);
          }
          isBgDefault() {
            return 0 == (50331648 & this.bg);
          }
          isAttributeDefault() {
            return 0 === this.fg && 0 === this.bg;
          }
          getFgColor() {
            switch (50331648 & this.fg) {
              case 16777216:
              case 33554432:
                return 255 & this.fg;
              case 50331648:
                return 16777215 & this.fg;
              default:
                return -1;
            }
          }
          getBgColor() {
            switch (50331648 & this.bg) {
              case 16777216:
              case 33554432:
                return 255 & this.bg;
              case 50331648:
                return 16777215 & this.bg;
              default:
                return -1;
            }
          }
          hasExtendedAttrs() {
            return 268435456 & this.bg;
          }
          updateExtended() {
            this.extended.isEmpty() ? this.bg &= -268435457 : this.bg |= 268435456;
          }
          getUnderlineColor() {
            if (268435456 & this.bg && ~this.extended.underlineColor) switch (50331648 & this.extended.underlineColor) {
              case 16777216:
              case 33554432:
                return 255 & this.extended.underlineColor;
              case 50331648:
                return 16777215 & this.extended.underlineColor;
              default:
                return this.getFgColor();
            }
            return this.getFgColor();
          }
          getUnderlineColorMode() {
            return 268435456 & this.bg && ~this.extended.underlineColor ? 50331648 & this.extended.underlineColor : this.getFgColorMode();
          }
          isUnderlineColorRGB() {
            return 268435456 & this.bg && ~this.extended.underlineColor ? 50331648 == (50331648 & this.extended.underlineColor) : this.isFgRGB();
          }
          isUnderlineColorPalette() {
            return 268435456 & this.bg && ~this.extended.underlineColor ? 16777216 == (50331648 & this.extended.underlineColor) || 33554432 == (50331648 & this.extended.underlineColor) : this.isFgPalette();
          }
          isUnderlineColorDefault() {
            return 268435456 & this.bg && ~this.extended.underlineColor ? 0 == (50331648 & this.extended.underlineColor) : this.isFgDefault();
          }
          getUnderlineStyle() {
            return 268435456 & this.fg ? 268435456 & this.bg ? this.extended.underlineStyle : 1 : 0;
          }
          getUnderlineVariantOffset() {
            return this.extended.underlineVariantOffset;
          }
        }
        t2.AttributeData = i2;
        class s2 {
          get ext() {
            return this._urlId ? -469762049 & this._ext | this.underlineStyle << 26 : this._ext;
          }
          set ext(e3) {
            this._ext = e3;
          }
          get underlineStyle() {
            return this._urlId ? 5 : (469762048 & this._ext) >> 26;
          }
          set underlineStyle(e3) {
            this._ext &= -469762049, this._ext |= e3 << 26 & 469762048;
          }
          get underlineColor() {
            return 67108863 & this._ext;
          }
          set underlineColor(e3) {
            this._ext &= -67108864, this._ext |= 67108863 & e3;
          }
          get urlId() {
            return this._urlId;
          }
          set urlId(e3) {
            this._urlId = e3;
          }
          get underlineVariantOffset() {
            const e3 = (3758096384 & this._ext) >> 29;
            return e3 < 0 ? 4294967288 ^ e3 : e3;
          }
          set underlineVariantOffset(e3) {
            this._ext &= 536870911, this._ext |= e3 << 29 & 3758096384;
          }
          constructor(e3 = 0, t3 = 0) {
            this._ext = 0, this._urlId = 0, this._ext = e3, this._urlId = t3;
          }
          clone() {
            return new s2(this._ext, this._urlId);
          }
          isEmpty() {
            return 0 === this.underlineStyle && 0 === this._urlId;
          }
        }
        t2.ExtendedAttrs = s2;
      }, 9092: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.Buffer = t2.MAX_BUFFER_SIZE = void 0;
        const s2 = i2(6349), r = i2(7226), n = i2(3734), o = i2(8437), a = i2(4634), h = i2(511), c = i2(643), l = i2(4863), d = i2(7116);
        t2.MAX_BUFFER_SIZE = 4294967295, t2.Buffer = class {
          constructor(e3, t3, i3) {
            this._hasScrollback = e3, this._optionsService = t3, this._bufferService = i3, this.ydisp = 0, this.ybase = 0, this.y = 0, this.x = 0, this.tabs = {}, this.savedY = 0, this.savedX = 0, this.savedCurAttrData = o.DEFAULT_ATTR_DATA.clone(), this.savedCharset = d.DEFAULT_CHARSET, this.markers = [], this._nullCell = h.CellData.fromCharData([0, c.NULL_CELL_CHAR, c.NULL_CELL_WIDTH, c.NULL_CELL_CODE]), this._whitespaceCell = h.CellData.fromCharData([0, c.WHITESPACE_CELL_CHAR, c.WHITESPACE_CELL_WIDTH, c.WHITESPACE_CELL_CODE]), this._isClearing = false, this._memoryCleanupQueue = new r.IdleTaskQueue(), this._memoryCleanupPosition = 0, this._cols = this._bufferService.cols, this._rows = this._bufferService.rows, this.lines = new s2.CircularList(this._getCorrectBufferLength(this._rows)), this.scrollTop = 0, this.scrollBottom = this._rows - 1, this.setupTabStops();
          }
          getNullCell(e3) {
            return e3 ? (this._nullCell.fg = e3.fg, this._nullCell.bg = e3.bg, this._nullCell.extended = e3.extended) : (this._nullCell.fg = 0, this._nullCell.bg = 0, this._nullCell.extended = new n.ExtendedAttrs()), this._nullCell;
          }
          getWhitespaceCell(e3) {
            return e3 ? (this._whitespaceCell.fg = e3.fg, this._whitespaceCell.bg = e3.bg, this._whitespaceCell.extended = e3.extended) : (this._whitespaceCell.fg = 0, this._whitespaceCell.bg = 0, this._whitespaceCell.extended = new n.ExtendedAttrs()), this._whitespaceCell;
          }
          getBlankLine(e3, t3) {
            return new o.BufferLine(this._bufferService.cols, this.getNullCell(e3), t3);
          }
          get hasScrollback() {
            return this._hasScrollback && this.lines.maxLength > this._rows;
          }
          get isCursorInViewport() {
            const e3 = this.ybase + this.y - this.ydisp;
            return e3 >= 0 && e3 < this._rows;
          }
          _getCorrectBufferLength(e3) {
            if (!this._hasScrollback) return e3;
            const i3 = e3 + this._optionsService.rawOptions.scrollback;
            return i3 > t2.MAX_BUFFER_SIZE ? t2.MAX_BUFFER_SIZE : i3;
          }
          fillViewportRows(e3) {
            if (0 === this.lines.length) {
              void 0 === e3 && (e3 = o.DEFAULT_ATTR_DATA);
              let t3 = this._rows;
              for (; t3--; ) this.lines.push(this.getBlankLine(e3));
            }
          }
          clear() {
            this.ydisp = 0, this.ybase = 0, this.y = 0, this.x = 0, this.lines = new s2.CircularList(this._getCorrectBufferLength(this._rows)), this.scrollTop = 0, this.scrollBottom = this._rows - 1, this.setupTabStops();
          }
          resize(e3, t3) {
            const i3 = this.getNullCell(o.DEFAULT_ATTR_DATA);
            let s3 = 0;
            const r2 = this._getCorrectBufferLength(t3);
            if (r2 > this.lines.maxLength && (this.lines.maxLength = r2), this.lines.length > 0) {
              if (this._cols < e3) for (let t4 = 0; t4 < this.lines.length; t4++) s3 += +this.lines.get(t4).resize(e3, i3);
              let n2 = 0;
              if (this._rows < t3) for (let s4 = this._rows; s4 < t3; s4++) this.lines.length < t3 + this.ybase && (this._optionsService.rawOptions.windowsMode || void 0 !== this._optionsService.rawOptions.windowsPty.backend || void 0 !== this._optionsService.rawOptions.windowsPty.buildNumber ? this.lines.push(new o.BufferLine(e3, i3)) : this.ybase > 0 && this.lines.length <= this.ybase + this.y + n2 + 1 ? (this.ybase--, n2++, this.ydisp > 0 && this.ydisp--) : this.lines.push(new o.BufferLine(e3, i3)));
              else for (let e4 = this._rows; e4 > t3; e4--) this.lines.length > t3 + this.ybase && (this.lines.length > this.ybase + this.y + 1 ? this.lines.pop() : (this.ybase++, this.ydisp++));
              if (r2 < this.lines.maxLength) {
                const e4 = this.lines.length - r2;
                e4 > 0 && (this.lines.trimStart(e4), this.ybase = Math.max(this.ybase - e4, 0), this.ydisp = Math.max(this.ydisp - e4, 0), this.savedY = Math.max(this.savedY - e4, 0)), this.lines.maxLength = r2;
              }
              this.x = Math.min(this.x, e3 - 1), this.y = Math.min(this.y, t3 - 1), n2 && (this.y += n2), this.savedX = Math.min(this.savedX, e3 - 1), this.scrollTop = 0;
            }
            if (this.scrollBottom = t3 - 1, this._isReflowEnabled && (this._reflow(e3, t3), this._cols > e3)) for (let t4 = 0; t4 < this.lines.length; t4++) s3 += +this.lines.get(t4).resize(e3, i3);
            this._cols = e3, this._rows = t3, this._memoryCleanupQueue.clear(), s3 > 0.1 * this.lines.length && (this._memoryCleanupPosition = 0, this._memoryCleanupQueue.enqueue((() => this._batchedMemoryCleanup())));
          }
          _batchedMemoryCleanup() {
            let e3 = true;
            this._memoryCleanupPosition >= this.lines.length && (this._memoryCleanupPosition = 0, e3 = false);
            let t3 = 0;
            for (; this._memoryCleanupPosition < this.lines.length; ) if (t3 += this.lines.get(this._memoryCleanupPosition++).cleanupMemory(), t3 > 100) return true;
            return e3;
          }
          get _isReflowEnabled() {
            const e3 = this._optionsService.rawOptions.windowsPty;
            return e3 && e3.buildNumber ? this._hasScrollback && "conpty" === e3.backend && e3.buildNumber >= 21376 : this._hasScrollback && !this._optionsService.rawOptions.windowsMode;
          }
          _reflow(e3, t3) {
            this._cols !== e3 && (e3 > this._cols ? this._reflowLarger(e3, t3) : this._reflowSmaller(e3, t3));
          }
          _reflowLarger(e3, t3) {
            const i3 = (0, a.reflowLargerGetLinesToRemove)(this.lines, this._cols, e3, this.ybase + this.y, this.getNullCell(o.DEFAULT_ATTR_DATA));
            if (i3.length > 0) {
              const s3 = (0, a.reflowLargerCreateNewLayout)(this.lines, i3);
              (0, a.reflowLargerApplyNewLayout)(this.lines, s3.layout), this._reflowLargerAdjustViewport(e3, t3, s3.countRemoved);
            }
          }
          _reflowLargerAdjustViewport(e3, t3, i3) {
            const s3 = this.getNullCell(o.DEFAULT_ATTR_DATA);
            let r2 = i3;
            for (; r2-- > 0; ) 0 === this.ybase ? (this.y > 0 && this.y--, this.lines.length < t3 && this.lines.push(new o.BufferLine(e3, s3))) : (this.ydisp === this.ybase && this.ydisp--, this.ybase--);
            this.savedY = Math.max(this.savedY - i3, 0);
          }
          _reflowSmaller(e3, t3) {
            const i3 = this.getNullCell(o.DEFAULT_ATTR_DATA), s3 = [];
            let r2 = 0;
            for (let n2 = this.lines.length - 1; n2 >= 0; n2--) {
              let h2 = this.lines.get(n2);
              if (!h2 || !h2.isWrapped && h2.getTrimmedLength() <= e3) continue;
              const c2 = [h2];
              for (; h2.isWrapped && n2 > 0; ) h2 = this.lines.get(--n2), c2.unshift(h2);
              const l2 = this.ybase + this.y;
              if (l2 >= n2 && l2 < n2 + c2.length) continue;
              const d2 = c2[c2.length - 1].getTrimmedLength(), _ = (0, a.reflowSmallerGetNewLineLengths)(c2, this._cols, e3), u = _.length - c2.length;
              let f;
              f = 0 === this.ybase && this.y !== this.lines.length - 1 ? Math.max(0, this.y - this.lines.maxLength + u) : Math.max(0, this.lines.length - this.lines.maxLength + u);
              const v = [];
              for (let e4 = 0; e4 < u; e4++) {
                const e5 = this.getBlankLine(o.DEFAULT_ATTR_DATA, true);
                v.push(e5);
              }
              v.length > 0 && (s3.push({ start: n2 + c2.length + r2, newLines: v }), r2 += v.length), c2.push(...v);
              let p = _.length - 1, g = _[p];
              0 === g && (p--, g = _[p]);
              let m = c2.length - u - 1, S = d2;
              for (; m >= 0; ) {
                const e4 = Math.min(S, g);
                if (void 0 === c2[p]) break;
                if (c2[p].copyCellsFrom(c2[m], S - e4, g - e4, e4, true), g -= e4, 0 === g && (p--, g = _[p]), S -= e4, 0 === S) {
                  m--;
                  const e5 = Math.max(m, 0);
                  S = (0, a.getWrappedLineTrimmedLength)(c2, e5, this._cols);
                }
              }
              for (let t4 = 0; t4 < c2.length; t4++) _[t4] < e3 && c2[t4].setCell(_[t4], i3);
              let C = u - f;
              for (; C-- > 0; ) 0 === this.ybase ? this.y < t3 - 1 ? (this.y++, this.lines.pop()) : (this.ybase++, this.ydisp++) : this.ybase < Math.min(this.lines.maxLength, this.lines.length + r2) - t3 && (this.ybase === this.ydisp && this.ydisp++, this.ybase++);
              this.savedY = Math.min(this.savedY + u, this.ybase + t3 - 1);
            }
            if (s3.length > 0) {
              const e4 = [], t4 = [];
              for (let e5 = 0; e5 < this.lines.length; e5++) t4.push(this.lines.get(e5));
              const i4 = this.lines.length;
              let n2 = i4 - 1, o2 = 0, a2 = s3[o2];
              this.lines.length = Math.min(this.lines.maxLength, this.lines.length + r2);
              let h2 = 0;
              for (let c3 = Math.min(this.lines.maxLength - 1, i4 + r2 - 1); c3 >= 0; c3--) if (a2 && a2.start > n2 + h2) {
                for (let e5 = a2.newLines.length - 1; e5 >= 0; e5--) this.lines.set(c3--, a2.newLines[e5]);
                c3++, e4.push({ index: n2 + 1, amount: a2.newLines.length }), h2 += a2.newLines.length, a2 = s3[++o2];
              } else this.lines.set(c3, t4[n2--]);
              let c2 = 0;
              for (let t5 = e4.length - 1; t5 >= 0; t5--) e4[t5].index += c2, this.lines.onInsertEmitter.fire(e4[t5]), c2 += e4[t5].amount;
              const l2 = Math.max(0, i4 + r2 - this.lines.maxLength);
              l2 > 0 && this.lines.onTrimEmitter.fire(l2);
            }
          }
          translateBufferLineToString(e3, t3, i3 = 0, s3) {
            const r2 = this.lines.get(e3);
            return r2 ? r2.translateToString(t3, i3, s3) : "";
          }
          getWrappedRangeForLine(e3) {
            let t3 = e3, i3 = e3;
            for (; t3 > 0 && this.lines.get(t3).isWrapped; ) t3--;
            for (; i3 + 1 < this.lines.length && this.lines.get(i3 + 1).isWrapped; ) i3++;
            return { first: t3, last: i3 };
          }
          setupTabStops(e3) {
            for (null != e3 ? this.tabs[e3] || (e3 = this.prevStop(e3)) : (this.tabs = {}, e3 = 0); e3 < this._cols; e3 += this._optionsService.rawOptions.tabStopWidth) this.tabs[e3] = true;
          }
          prevStop(e3) {
            for (null == e3 && (e3 = this.x); !this.tabs[--e3] && e3 > 0; ) ;
            return e3 >= this._cols ? this._cols - 1 : e3 < 0 ? 0 : e3;
          }
          nextStop(e3) {
            for (null == e3 && (e3 = this.x); !this.tabs[++e3] && e3 < this._cols; ) ;
            return e3 >= this._cols ? this._cols - 1 : e3 < 0 ? 0 : e3;
          }
          clearMarkers(e3) {
            this._isClearing = true;
            for (let t3 = 0; t3 < this.markers.length; t3++) this.markers[t3].line === e3 && (this.markers[t3].dispose(), this.markers.splice(t3--, 1));
            this._isClearing = false;
          }
          clearAllMarkers() {
            this._isClearing = true;
            for (let e3 = 0; e3 < this.markers.length; e3++) this.markers[e3].dispose(), this.markers.splice(e3--, 1);
            this._isClearing = false;
          }
          addMarker(e3) {
            const t3 = new l.Marker(e3);
            return this.markers.push(t3), t3.register(this.lines.onTrim(((e4) => {
              t3.line -= e4, t3.line < 0 && t3.dispose();
            }))), t3.register(this.lines.onInsert(((e4) => {
              t3.line >= e4.index && (t3.line += e4.amount);
            }))), t3.register(this.lines.onDelete(((e4) => {
              t3.line >= e4.index && t3.line < e4.index + e4.amount && t3.dispose(), t3.line > e4.index && (t3.line -= e4.amount);
            }))), t3.register(t3.onDispose((() => this._removeMarker(t3)))), t3;
          }
          _removeMarker(e3) {
            this._isClearing || this.markers.splice(this.markers.indexOf(e3), 1);
          }
        };
      }, 8437: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.BufferLine = t2.DEFAULT_ATTR_DATA = void 0;
        const s2 = i2(3734), r = i2(511), n = i2(643), o = i2(482);
        t2.DEFAULT_ATTR_DATA = Object.freeze(new s2.AttributeData());
        let a = 0;
        class h {
          constructor(e3, t3, i3 = false) {
            this.isWrapped = i3, this._combined = {}, this._extendedAttrs = {}, this._data = new Uint32Array(3 * e3);
            const s3 = t3 || r.CellData.fromCharData([0, n.NULL_CELL_CHAR, n.NULL_CELL_WIDTH, n.NULL_CELL_CODE]);
            for (let t4 = 0; t4 < e3; ++t4) this.setCell(t4, s3);
            this.length = e3;
          }
          get(e3) {
            const t3 = this._data[3 * e3 + 0], i3 = 2097151 & t3;
            return [this._data[3 * e3 + 1], 2097152 & t3 ? this._combined[e3] : i3 ? (0, o.stringFromCodePoint)(i3) : "", t3 >> 22, 2097152 & t3 ? this._combined[e3].charCodeAt(this._combined[e3].length - 1) : i3];
          }
          set(e3, t3) {
            this._data[3 * e3 + 1] = t3[n.CHAR_DATA_ATTR_INDEX], t3[n.CHAR_DATA_CHAR_INDEX].length > 1 ? (this._combined[e3] = t3[1], this._data[3 * e3 + 0] = 2097152 | e3 | t3[n.CHAR_DATA_WIDTH_INDEX] << 22) : this._data[3 * e3 + 0] = t3[n.CHAR_DATA_CHAR_INDEX].charCodeAt(0) | t3[n.CHAR_DATA_WIDTH_INDEX] << 22;
          }
          getWidth(e3) {
            return this._data[3 * e3 + 0] >> 22;
          }
          hasWidth(e3) {
            return 12582912 & this._data[3 * e3 + 0];
          }
          getFg(e3) {
            return this._data[3 * e3 + 1];
          }
          getBg(e3) {
            return this._data[3 * e3 + 2];
          }
          hasContent(e3) {
            return 4194303 & this._data[3 * e3 + 0];
          }
          getCodePoint(e3) {
            const t3 = this._data[3 * e3 + 0];
            return 2097152 & t3 ? this._combined[e3].charCodeAt(this._combined[e3].length - 1) : 2097151 & t3;
          }
          isCombined(e3) {
            return 2097152 & this._data[3 * e3 + 0];
          }
          getString(e3) {
            const t3 = this._data[3 * e3 + 0];
            return 2097152 & t3 ? this._combined[e3] : 2097151 & t3 ? (0, o.stringFromCodePoint)(2097151 & t3) : "";
          }
          isProtected(e3) {
            return 536870912 & this._data[3 * e3 + 2];
          }
          loadCell(e3, t3) {
            return a = 3 * e3, t3.content = this._data[a + 0], t3.fg = this._data[a + 1], t3.bg = this._data[a + 2], 2097152 & t3.content && (t3.combinedData = this._combined[e3]), 268435456 & t3.bg && (t3.extended = this._extendedAttrs[e3]), t3;
          }
          setCell(e3, t3) {
            2097152 & t3.content && (this._combined[e3] = t3.combinedData), 268435456 & t3.bg && (this._extendedAttrs[e3] = t3.extended), this._data[3 * e3 + 0] = t3.content, this._data[3 * e3 + 1] = t3.fg, this._data[3 * e3 + 2] = t3.bg;
          }
          setCellFromCodepoint(e3, t3, i3, s3) {
            268435456 & s3.bg && (this._extendedAttrs[e3] = s3.extended), this._data[3 * e3 + 0] = t3 | i3 << 22, this._data[3 * e3 + 1] = s3.fg, this._data[3 * e3 + 2] = s3.bg;
          }
          addCodepointToCell(e3, t3, i3) {
            let s3 = this._data[3 * e3 + 0];
            2097152 & s3 ? this._combined[e3] += (0, o.stringFromCodePoint)(t3) : 2097151 & s3 ? (this._combined[e3] = (0, o.stringFromCodePoint)(2097151 & s3) + (0, o.stringFromCodePoint)(t3), s3 &= -2097152, s3 |= 2097152) : s3 = t3 | 1 << 22, i3 && (s3 &= -12582913, s3 |= i3 << 22), this._data[3 * e3 + 0] = s3;
          }
          insertCells(e3, t3, i3) {
            if ((e3 %= this.length) && 2 === this.getWidth(e3 - 1) && this.setCellFromCodepoint(e3 - 1, 0, 1, i3), t3 < this.length - e3) {
              const s3 = new r.CellData();
              for (let i4 = this.length - e3 - t3 - 1; i4 >= 0; --i4) this.setCell(e3 + t3 + i4, this.loadCell(e3 + i4, s3));
              for (let s4 = 0; s4 < t3; ++s4) this.setCell(e3 + s4, i3);
            } else for (let t4 = e3; t4 < this.length; ++t4) this.setCell(t4, i3);
            2 === this.getWidth(this.length - 1) && this.setCellFromCodepoint(this.length - 1, 0, 1, i3);
          }
          deleteCells(e3, t3, i3) {
            if (e3 %= this.length, t3 < this.length - e3) {
              const s3 = new r.CellData();
              for (let i4 = 0; i4 < this.length - e3 - t3; ++i4) this.setCell(e3 + i4, this.loadCell(e3 + t3 + i4, s3));
              for (let e4 = this.length - t3; e4 < this.length; ++e4) this.setCell(e4, i3);
            } else for (let t4 = e3; t4 < this.length; ++t4) this.setCell(t4, i3);
            e3 && 2 === this.getWidth(e3 - 1) && this.setCellFromCodepoint(e3 - 1, 0, 1, i3), 0 !== this.getWidth(e3) || this.hasContent(e3) || this.setCellFromCodepoint(e3, 0, 1, i3);
          }
          replaceCells(e3, t3, i3, s3 = false) {
            if (s3) for (e3 && 2 === this.getWidth(e3 - 1) && !this.isProtected(e3 - 1) && this.setCellFromCodepoint(e3 - 1, 0, 1, i3), t3 < this.length && 2 === this.getWidth(t3 - 1) && !this.isProtected(t3) && this.setCellFromCodepoint(t3, 0, 1, i3); e3 < t3 && e3 < this.length; ) this.isProtected(e3) || this.setCell(e3, i3), e3++;
            else for (e3 && 2 === this.getWidth(e3 - 1) && this.setCellFromCodepoint(e3 - 1, 0, 1, i3), t3 < this.length && 2 === this.getWidth(t3 - 1) && this.setCellFromCodepoint(t3, 0, 1, i3); e3 < t3 && e3 < this.length; ) this.setCell(e3++, i3);
          }
          resize(e3, t3) {
            if (e3 === this.length) return 4 * this._data.length * 2 < this._data.buffer.byteLength;
            const i3 = 3 * e3;
            if (e3 > this.length) {
              if (this._data.buffer.byteLength >= 4 * i3) this._data = new Uint32Array(this._data.buffer, 0, i3);
              else {
                const e4 = new Uint32Array(i3);
                e4.set(this._data), this._data = e4;
              }
              for (let i4 = this.length; i4 < e3; ++i4) this.setCell(i4, t3);
            } else {
              this._data = this._data.subarray(0, i3);
              const t4 = Object.keys(this._combined);
              for (let i4 = 0; i4 < t4.length; i4++) {
                const s4 = parseInt(t4[i4], 10);
                s4 >= e3 && delete this._combined[s4];
              }
              const s3 = Object.keys(this._extendedAttrs);
              for (let t5 = 0; t5 < s3.length; t5++) {
                const i4 = parseInt(s3[t5], 10);
                i4 >= e3 && delete this._extendedAttrs[i4];
              }
            }
            return this.length = e3, 4 * i3 * 2 < this._data.buffer.byteLength;
          }
          cleanupMemory() {
            if (4 * this._data.length * 2 < this._data.buffer.byteLength) {
              const e3 = new Uint32Array(this._data.length);
              return e3.set(this._data), this._data = e3, 1;
            }
            return 0;
          }
          fill(e3, t3 = false) {
            if (t3) for (let t4 = 0; t4 < this.length; ++t4) this.isProtected(t4) || this.setCell(t4, e3);
            else {
              this._combined = {}, this._extendedAttrs = {};
              for (let t4 = 0; t4 < this.length; ++t4) this.setCell(t4, e3);
            }
          }
          copyFrom(e3) {
            this.length !== e3.length ? this._data = new Uint32Array(e3._data) : this._data.set(e3._data), this.length = e3.length, this._combined = {};
            for (const t3 in e3._combined) this._combined[t3] = e3._combined[t3];
            this._extendedAttrs = {};
            for (const t3 in e3._extendedAttrs) this._extendedAttrs[t3] = e3._extendedAttrs[t3];
            this.isWrapped = e3.isWrapped;
          }
          clone() {
            const e3 = new h(0);
            e3._data = new Uint32Array(this._data), e3.length = this.length;
            for (const t3 in this._combined) e3._combined[t3] = this._combined[t3];
            for (const t3 in this._extendedAttrs) e3._extendedAttrs[t3] = this._extendedAttrs[t3];
            return e3.isWrapped = this.isWrapped, e3;
          }
          getTrimmedLength() {
            for (let e3 = this.length - 1; e3 >= 0; --e3) if (4194303 & this._data[3 * e3 + 0]) return e3 + (this._data[3 * e3 + 0] >> 22);
            return 0;
          }
          getNoBgTrimmedLength() {
            for (let e3 = this.length - 1; e3 >= 0; --e3) if (4194303 & this._data[3 * e3 + 0] || 50331648 & this._data[3 * e3 + 2]) return e3 + (this._data[3 * e3 + 0] >> 22);
            return 0;
          }
          copyCellsFrom(e3, t3, i3, s3, r2) {
            const n2 = e3._data;
            if (r2) for (let r3 = s3 - 1; r3 >= 0; r3--) {
              for (let e4 = 0; e4 < 3; e4++) this._data[3 * (i3 + r3) + e4] = n2[3 * (t3 + r3) + e4];
              268435456 & n2[3 * (t3 + r3) + 2] && (this._extendedAttrs[i3 + r3] = e3._extendedAttrs[t3 + r3]);
            }
            else for (let r3 = 0; r3 < s3; r3++) {
              for (let e4 = 0; e4 < 3; e4++) this._data[3 * (i3 + r3) + e4] = n2[3 * (t3 + r3) + e4];
              268435456 & n2[3 * (t3 + r3) + 2] && (this._extendedAttrs[i3 + r3] = e3._extendedAttrs[t3 + r3]);
            }
            const o2 = Object.keys(e3._combined);
            for (let s4 = 0; s4 < o2.length; s4++) {
              const r3 = parseInt(o2[s4], 10);
              r3 >= t3 && (this._combined[r3 - t3 + i3] = e3._combined[r3]);
            }
          }
          translateToString(e3, t3, i3, s3) {
            t3 = t3 ?? 0, i3 = i3 ?? this.length, e3 && (i3 = Math.min(i3, this.getTrimmedLength())), s3 && (s3.length = 0);
            let r2 = "";
            for (; t3 < i3; ) {
              const e4 = this._data[3 * t3 + 0], i4 = 2097151 & e4, a2 = 2097152 & e4 ? this._combined[t3] : i4 ? (0, o.stringFromCodePoint)(i4) : n.WHITESPACE_CELL_CHAR;
              if (r2 += a2, s3) for (let e5 = 0; e5 < a2.length; ++e5) s3.push(t3);
              t3 += e4 >> 22 || 1;
            }
            return s3 && s3.push(t3), r2;
          }
        }
        t2.BufferLine = h;
      }, 4841: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.getRangeLength = void 0, t2.getRangeLength = function(e3, t3) {
          if (e3.start.y > e3.end.y) throw new Error(`Buffer range end (${e3.end.x}, ${e3.end.y}) cannot be before start (${e3.start.x}, ${e3.start.y})`);
          return t3 * (e3.end.y - e3.start.y) + (e3.end.x - e3.start.x + 1);
        };
      }, 4634: (e2, t2) => {
        function i2(e3, t3, i3) {
          if (t3 === e3.length - 1) return e3[t3].getTrimmedLength();
          const s2 = !e3[t3].hasContent(i3 - 1) && 1 === e3[t3].getWidth(i3 - 1), r = 2 === e3[t3 + 1].getWidth(0);
          return s2 && r ? i3 - 1 : i3;
        }
        Object.defineProperty(t2, "__esModule", { value: true }), t2.getWrappedLineTrimmedLength = t2.reflowSmallerGetNewLineLengths = t2.reflowLargerApplyNewLayout = t2.reflowLargerCreateNewLayout = t2.reflowLargerGetLinesToRemove = void 0, t2.reflowLargerGetLinesToRemove = function(e3, t3, s2, r, n) {
          const o = [];
          for (let a = 0; a < e3.length - 1; a++) {
            let h = a, c = e3.get(++h);
            if (!c.isWrapped) continue;
            const l = [e3.get(a)];
            for (; h < e3.length && c.isWrapped; ) l.push(c), c = e3.get(++h);
            if (r >= a && r < h) {
              a += l.length - 1;
              continue;
            }
            let d = 0, _ = i2(l, d, t3), u = 1, f = 0;
            for (; u < l.length; ) {
              const e4 = i2(l, u, t3), r2 = e4 - f, o2 = s2 - _, a2 = Math.min(r2, o2);
              l[d].copyCellsFrom(l[u], f, _, a2, false), _ += a2, _ === s2 && (d++, _ = 0), f += a2, f === e4 && (u++, f = 0), 0 === _ && 0 !== d && 2 === l[d - 1].getWidth(s2 - 1) && (l[d].copyCellsFrom(l[d - 1], s2 - 1, _++, 1, false), l[d - 1].setCell(s2 - 1, n));
            }
            l[d].replaceCells(_, s2, n);
            let v = 0;
            for (let e4 = l.length - 1; e4 > 0 && (e4 > d || 0 === l[e4].getTrimmedLength()); e4--) v++;
            v > 0 && (o.push(a + l.length - v), o.push(v)), a += l.length - 1;
          }
          return o;
        }, t2.reflowLargerCreateNewLayout = function(e3, t3) {
          const i3 = [];
          let s2 = 0, r = t3[s2], n = 0;
          for (let o = 0; o < e3.length; o++) if (r === o) {
            const i4 = t3[++s2];
            e3.onDeleteEmitter.fire({ index: o - n, amount: i4 }), o += i4 - 1, n += i4, r = t3[++s2];
          } else i3.push(o);
          return { layout: i3, countRemoved: n };
        }, t2.reflowLargerApplyNewLayout = function(e3, t3) {
          const i3 = [];
          for (let s2 = 0; s2 < t3.length; s2++) i3.push(e3.get(t3[s2]));
          for (let t4 = 0; t4 < i3.length; t4++) e3.set(t4, i3[t4]);
          e3.length = t3.length;
        }, t2.reflowSmallerGetNewLineLengths = function(e3, t3, s2) {
          const r = [], n = e3.map(((s3, r2) => i2(e3, r2, t3))).reduce(((e4, t4) => e4 + t4));
          let o = 0, a = 0, h = 0;
          for (; h < n; ) {
            if (n - h < s2) {
              r.push(n - h);
              break;
            }
            o += s2;
            const c = i2(e3, a, t3);
            o > c && (o -= c, a++);
            const l = 2 === e3[a].getWidth(o - 1);
            l && o--;
            const d = l ? s2 - 1 : s2;
            r.push(d), h += d;
          }
          return r;
        }, t2.getWrappedLineTrimmedLength = i2;
      }, 5295: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.BufferSet = void 0;
        const s2 = i2(8460), r = i2(844), n = i2(9092);
        class o extends r.Disposable {
          constructor(e3, t3) {
            super(), this._optionsService = e3, this._bufferService = t3, this._onBufferActivate = this.register(new s2.EventEmitter()), this.onBufferActivate = this._onBufferActivate.event, this.reset(), this.register(this._optionsService.onSpecificOptionChange("scrollback", (() => this.resize(this._bufferService.cols, this._bufferService.rows)))), this.register(this._optionsService.onSpecificOptionChange("tabStopWidth", (() => this.setupTabStops())));
          }
          reset() {
            this._normal = new n.Buffer(true, this._optionsService, this._bufferService), this._normal.fillViewportRows(), this._alt = new n.Buffer(false, this._optionsService, this._bufferService), this._activeBuffer = this._normal, this._onBufferActivate.fire({ activeBuffer: this._normal, inactiveBuffer: this._alt }), this.setupTabStops();
          }
          get alt() {
            return this._alt;
          }
          get active() {
            return this._activeBuffer;
          }
          get normal() {
            return this._normal;
          }
          activateNormalBuffer() {
            this._activeBuffer !== this._normal && (this._normal.x = this._alt.x, this._normal.y = this._alt.y, this._alt.clearAllMarkers(), this._alt.clear(), this._activeBuffer = this._normal, this._onBufferActivate.fire({ activeBuffer: this._normal, inactiveBuffer: this._alt }));
          }
          activateAltBuffer(e3) {
            this._activeBuffer !== this._alt && (this._alt.fillViewportRows(e3), this._alt.x = this._normal.x, this._alt.y = this._normal.y, this._activeBuffer = this._alt, this._onBufferActivate.fire({ activeBuffer: this._alt, inactiveBuffer: this._normal }));
          }
          resize(e3, t3) {
            this._normal.resize(e3, t3), this._alt.resize(e3, t3), this.setupTabStops(e3);
          }
          setupTabStops(e3) {
            this._normal.setupTabStops(e3), this._alt.setupTabStops(e3);
          }
        }
        t2.BufferSet = o;
      }, 511: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.CellData = void 0;
        const s2 = i2(482), r = i2(643), n = i2(3734);
        class o extends n.AttributeData {
          constructor() {
            super(...arguments), this.content = 0, this.fg = 0, this.bg = 0, this.extended = new n.ExtendedAttrs(), this.combinedData = "";
          }
          static fromCharData(e3) {
            const t3 = new o();
            return t3.setFromCharData(e3), t3;
          }
          isCombined() {
            return 2097152 & this.content;
          }
          getWidth() {
            return this.content >> 22;
          }
          getChars() {
            return 2097152 & this.content ? this.combinedData : 2097151 & this.content ? (0, s2.stringFromCodePoint)(2097151 & this.content) : "";
          }
          getCode() {
            return this.isCombined() ? this.combinedData.charCodeAt(this.combinedData.length - 1) : 2097151 & this.content;
          }
          setFromCharData(e3) {
            this.fg = e3[r.CHAR_DATA_ATTR_INDEX], this.bg = 0;
            let t3 = false;
            if (e3[r.CHAR_DATA_CHAR_INDEX].length > 2) t3 = true;
            else if (2 === e3[r.CHAR_DATA_CHAR_INDEX].length) {
              const i3 = e3[r.CHAR_DATA_CHAR_INDEX].charCodeAt(0);
              if (55296 <= i3 && i3 <= 56319) {
                const s3 = e3[r.CHAR_DATA_CHAR_INDEX].charCodeAt(1);
                56320 <= s3 && s3 <= 57343 ? this.content = 1024 * (i3 - 55296) + s3 - 56320 + 65536 | e3[r.CHAR_DATA_WIDTH_INDEX] << 22 : t3 = true;
              } else t3 = true;
            } else this.content = e3[r.CHAR_DATA_CHAR_INDEX].charCodeAt(0) | e3[r.CHAR_DATA_WIDTH_INDEX] << 22;
            t3 && (this.combinedData = e3[r.CHAR_DATA_CHAR_INDEX], this.content = 2097152 | e3[r.CHAR_DATA_WIDTH_INDEX] << 22);
          }
          getAsCharData() {
            return [this.fg, this.getChars(), this.getWidth(), this.getCode()];
          }
        }
        t2.CellData = o;
      }, 643: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.WHITESPACE_CELL_CODE = t2.WHITESPACE_CELL_WIDTH = t2.WHITESPACE_CELL_CHAR = t2.NULL_CELL_CODE = t2.NULL_CELL_WIDTH = t2.NULL_CELL_CHAR = t2.CHAR_DATA_CODE_INDEX = t2.CHAR_DATA_WIDTH_INDEX = t2.CHAR_DATA_CHAR_INDEX = t2.CHAR_DATA_ATTR_INDEX = t2.DEFAULT_EXT = t2.DEFAULT_ATTR = t2.DEFAULT_COLOR = void 0, t2.DEFAULT_COLOR = 0, t2.DEFAULT_ATTR = 256 | t2.DEFAULT_COLOR << 9, t2.DEFAULT_EXT = 0, t2.CHAR_DATA_ATTR_INDEX = 0, t2.CHAR_DATA_CHAR_INDEX = 1, t2.CHAR_DATA_WIDTH_INDEX = 2, t2.CHAR_DATA_CODE_INDEX = 3, t2.NULL_CELL_CHAR = "", t2.NULL_CELL_WIDTH = 1, t2.NULL_CELL_CODE = 0, t2.WHITESPACE_CELL_CHAR = " ", t2.WHITESPACE_CELL_WIDTH = 1, t2.WHITESPACE_CELL_CODE = 32;
      }, 4863: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.Marker = void 0;
        const s2 = i2(8460), r = i2(844);
        class n {
          get id() {
            return this._id;
          }
          constructor(e3) {
            this.line = e3, this.isDisposed = false, this._disposables = [], this._id = n._nextId++, this._onDispose = this.register(new s2.EventEmitter()), this.onDispose = this._onDispose.event;
          }
          dispose() {
            this.isDisposed || (this.isDisposed = true, this.line = -1, this._onDispose.fire(), (0, r.disposeArray)(this._disposables), this._disposables.length = 0);
          }
          register(e3) {
            return this._disposables.push(e3), e3;
          }
        }
        t2.Marker = n, n._nextId = 1;
      }, 7116: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.DEFAULT_CHARSET = t2.CHARSETS = void 0, t2.CHARSETS = {}, t2.DEFAULT_CHARSET = t2.CHARSETS.B, t2.CHARSETS[0] = { "`": "\u25C6", a: "\u2592", b: "\u2409", c: "\u240C", d: "\u240D", e: "\u240A", f: "\xB0", g: "\xB1", h: "\u2424", i: "\u240B", j: "\u2518", k: "\u2510", l: "\u250C", m: "\u2514", n: "\u253C", o: "\u23BA", p: "\u23BB", q: "\u2500", r: "\u23BC", s: "\u23BD", t: "\u251C", u: "\u2524", v: "\u2534", w: "\u252C", x: "\u2502", y: "\u2264", z: "\u2265", "{": "\u03C0", "|": "\u2260", "}": "\xA3", "~": "\xB7" }, t2.CHARSETS.A = { "#": "\xA3" }, t2.CHARSETS.B = void 0, t2.CHARSETS[4] = { "#": "\xA3", "@": "\xBE", "[": "ij", "\\": "\xBD", "]": "|", "{": "\xA8", "|": "f", "}": "\xBC", "~": "\xB4" }, t2.CHARSETS.C = t2.CHARSETS[5] = { "[": "\xC4", "\\": "\xD6", "]": "\xC5", "^": "\xDC", "`": "\xE9", "{": "\xE4", "|": "\xF6", "}": "\xE5", "~": "\xFC" }, t2.CHARSETS.R = { "#": "\xA3", "@": "\xE0", "[": "\xB0", "\\": "\xE7", "]": "\xA7", "{": "\xE9", "|": "\xF9", "}": "\xE8", "~": "\xA8" }, t2.CHARSETS.Q = { "@": "\xE0", "[": "\xE2", "\\": "\xE7", "]": "\xEA", "^": "\xEE", "`": "\xF4", "{": "\xE9", "|": "\xF9", "}": "\xE8", "~": "\xFB" }, t2.CHARSETS.K = { "@": "\xA7", "[": "\xC4", "\\": "\xD6", "]": "\xDC", "{": "\xE4", "|": "\xF6", "}": "\xFC", "~": "\xDF" }, t2.CHARSETS.Y = { "#": "\xA3", "@": "\xA7", "[": "\xB0", "\\": "\xE7", "]": "\xE9", "`": "\xF9", "{": "\xE0", "|": "\xF2", "}": "\xE8", "~": "\xEC" }, t2.CHARSETS.E = t2.CHARSETS[6] = { "@": "\xC4", "[": "\xC6", "\\": "\xD8", "]": "\xC5", "^": "\xDC", "`": "\xE4", "{": "\xE6", "|": "\xF8", "}": "\xE5", "~": "\xFC" }, t2.CHARSETS.Z = { "#": "\xA3", "@": "\xA7", "[": "\xA1", "\\": "\xD1", "]": "\xBF", "{": "\xB0", "|": "\xF1", "}": "\xE7" }, t2.CHARSETS.H = t2.CHARSETS[7] = { "@": "\xC9", "[": "\xC4", "\\": "\xD6", "]": "\xC5", "^": "\xDC", "`": "\xE9", "{": "\xE4", "|": "\xF6", "}": "\xE5", "~": "\xFC" }, t2.CHARSETS["="] = { "#": "\xF9", "@": "\xE0", "[": "\xE9", "\\": "\xE7", "]": "\xEA", "^": "\xEE", _: "\xE8", "`": "\xF4", "{": "\xE4", "|": "\xF6", "}": "\xFC", "~": "\xFB" };
      }, 2584: (e2, t2) => {
        var i2, s2, r;
        Object.defineProperty(t2, "__esModule", { value: true }), t2.C1_ESCAPED = t2.C1 = t2.C0 = void 0, (function(e3) {
          e3.NUL = "\0", e3.SOH = "", e3.STX = "", e3.ETX = "", e3.EOT = "", e3.ENQ = "", e3.ACK = "", e3.BEL = "\x07", e3.BS = "\b", e3.HT = "	", e3.LF = "\n", e3.VT = "\v", e3.FF = "\f", e3.CR = "\r", e3.SO = "", e3.SI = "", e3.DLE = "", e3.DC1 = "", e3.DC2 = "", e3.DC3 = "", e3.DC4 = "", e3.NAK = "", e3.SYN = "", e3.ETB = "", e3.CAN = "", e3.EM = "", e3.SUB = "", e3.ESC = "\x1B", e3.FS = "", e3.GS = "", e3.RS = "", e3.US = "", e3.SP = " ", e3.DEL = "\x7F";
        })(i2 || (t2.C0 = i2 = {})), (function(e3) {
          e3.PAD = "\x80", e3.HOP = "\x81", e3.BPH = "\x82", e3.NBH = "\x83", e3.IND = "\x84", e3.NEL = "\x85", e3.SSA = "\x86", e3.ESA = "\x87", e3.HTS = "\x88", e3.HTJ = "\x89", e3.VTS = "\x8A", e3.PLD = "\x8B", e3.PLU = "\x8C", e3.RI = "\x8D", e3.SS2 = "\x8E", e3.SS3 = "\x8F", e3.DCS = "\x90", e3.PU1 = "\x91", e3.PU2 = "\x92", e3.STS = "\x93", e3.CCH = "\x94", e3.MW = "\x95", e3.SPA = "\x96", e3.EPA = "\x97", e3.SOS = "\x98", e3.SGCI = "\x99", e3.SCI = "\x9A", e3.CSI = "\x9B", e3.ST = "\x9C", e3.OSC = "\x9D", e3.PM = "\x9E", e3.APC = "\x9F";
        })(s2 || (t2.C1 = s2 = {})), (function(e3) {
          e3.ST = `${i2.ESC}\\`;
        })(r || (t2.C1_ESCAPED = r = {}));
      }, 7399: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.evaluateKeyboardEvent = void 0;
        const s2 = i2(2584), r = { 48: ["0", ")"], 49: ["1", "!"], 50: ["2", "@"], 51: ["3", "#"], 52: ["4", "$"], 53: ["5", "%"], 54: ["6", "^"], 55: ["7", "&"], 56: ["8", "*"], 57: ["9", "("], 186: [";", ":"], 187: ["=", "+"], 188: [",", "<"], 189: ["-", "_"], 190: [".", ">"], 191: ["/", "?"], 192: ["`", "~"], 219: ["[", "{"], 220: ["\\", "|"], 221: ["]", "}"], 222: ["'", '"'] };
        t2.evaluateKeyboardEvent = function(e3, t3, i3, n) {
          const o = { type: 0, cancel: false, key: void 0 }, a = (e3.shiftKey ? 1 : 0) | (e3.altKey ? 2 : 0) | (e3.ctrlKey ? 4 : 0) | (e3.metaKey ? 8 : 0);
          switch (e3.keyCode) {
            case 0:
              "UIKeyInputUpArrow" === e3.key ? o.key = t3 ? s2.C0.ESC + "OA" : s2.C0.ESC + "[A" : "UIKeyInputLeftArrow" === e3.key ? o.key = t3 ? s2.C0.ESC + "OD" : s2.C0.ESC + "[D" : "UIKeyInputRightArrow" === e3.key ? o.key = t3 ? s2.C0.ESC + "OC" : s2.C0.ESC + "[C" : "UIKeyInputDownArrow" === e3.key && (o.key = t3 ? s2.C0.ESC + "OB" : s2.C0.ESC + "[B");
              break;
            case 8:
              o.key = e3.ctrlKey ? "\b" : s2.C0.DEL, e3.altKey && (o.key = s2.C0.ESC + o.key);
              break;
            case 9:
              if (e3.shiftKey) {
                o.key = s2.C0.ESC + "[Z";
                break;
              }
              o.key = s2.C0.HT, o.cancel = true;
              break;
            case 13:
              o.key = e3.altKey ? s2.C0.ESC + s2.C0.CR : s2.C0.CR, o.cancel = true;
              break;
            case 27:
              o.key = s2.C0.ESC, e3.altKey && (o.key = s2.C0.ESC + s2.C0.ESC), o.cancel = true;
              break;
            case 37:
              if (e3.metaKey) break;
              a ? (o.key = s2.C0.ESC + "[1;" + (a + 1) + "D", o.key === s2.C0.ESC + "[1;3D" && (o.key = s2.C0.ESC + (i3 ? "b" : "[1;5D"))) : o.key = t3 ? s2.C0.ESC + "OD" : s2.C0.ESC + "[D";
              break;
            case 39:
              if (e3.metaKey) break;
              a ? (o.key = s2.C0.ESC + "[1;" + (a + 1) + "C", o.key === s2.C0.ESC + "[1;3C" && (o.key = s2.C0.ESC + (i3 ? "f" : "[1;5C"))) : o.key = t3 ? s2.C0.ESC + "OC" : s2.C0.ESC + "[C";
              break;
            case 38:
              if (e3.metaKey) break;
              a ? (o.key = s2.C0.ESC + "[1;" + (a + 1) + "A", i3 || o.key !== s2.C0.ESC + "[1;3A" || (o.key = s2.C0.ESC + "[1;5A")) : o.key = t3 ? s2.C0.ESC + "OA" : s2.C0.ESC + "[A";
              break;
            case 40:
              if (e3.metaKey) break;
              a ? (o.key = s2.C0.ESC + "[1;" + (a + 1) + "B", i3 || o.key !== s2.C0.ESC + "[1;3B" || (o.key = s2.C0.ESC + "[1;5B")) : o.key = t3 ? s2.C0.ESC + "OB" : s2.C0.ESC + "[B";
              break;
            case 45:
              e3.shiftKey || e3.ctrlKey || (o.key = s2.C0.ESC + "[2~");
              break;
            case 46:
              o.key = a ? s2.C0.ESC + "[3;" + (a + 1) + "~" : s2.C0.ESC + "[3~";
              break;
            case 36:
              o.key = a ? s2.C0.ESC + "[1;" + (a + 1) + "H" : t3 ? s2.C0.ESC + "OH" : s2.C0.ESC + "[H";
              break;
            case 35:
              o.key = a ? s2.C0.ESC + "[1;" + (a + 1) + "F" : t3 ? s2.C0.ESC + "OF" : s2.C0.ESC + "[F";
              break;
            case 33:
              e3.shiftKey ? o.type = 2 : e3.ctrlKey ? o.key = s2.C0.ESC + "[5;" + (a + 1) + "~" : o.key = s2.C0.ESC + "[5~";
              break;
            case 34:
              e3.shiftKey ? o.type = 3 : e3.ctrlKey ? o.key = s2.C0.ESC + "[6;" + (a + 1) + "~" : o.key = s2.C0.ESC + "[6~";
              break;
            case 112:
              o.key = a ? s2.C0.ESC + "[1;" + (a + 1) + "P" : s2.C0.ESC + "OP";
              break;
            case 113:
              o.key = a ? s2.C0.ESC + "[1;" + (a + 1) + "Q" : s2.C0.ESC + "OQ";
              break;
            case 114:
              o.key = a ? s2.C0.ESC + "[1;" + (a + 1) + "R" : s2.C0.ESC + "OR";
              break;
            case 115:
              o.key = a ? s2.C0.ESC + "[1;" + (a + 1) + "S" : s2.C0.ESC + "OS";
              break;
            case 116:
              o.key = a ? s2.C0.ESC + "[15;" + (a + 1) + "~" : s2.C0.ESC + "[15~";
              break;
            case 117:
              o.key = a ? s2.C0.ESC + "[17;" + (a + 1) + "~" : s2.C0.ESC + "[17~";
              break;
            case 118:
              o.key = a ? s2.C0.ESC + "[18;" + (a + 1) + "~" : s2.C0.ESC + "[18~";
              break;
            case 119:
              o.key = a ? s2.C0.ESC + "[19;" + (a + 1) + "~" : s2.C0.ESC + "[19~";
              break;
            case 120:
              o.key = a ? s2.C0.ESC + "[20;" + (a + 1) + "~" : s2.C0.ESC + "[20~";
              break;
            case 121:
              o.key = a ? s2.C0.ESC + "[21;" + (a + 1) + "~" : s2.C0.ESC + "[21~";
              break;
            case 122:
              o.key = a ? s2.C0.ESC + "[23;" + (a + 1) + "~" : s2.C0.ESC + "[23~";
              break;
            case 123:
              o.key = a ? s2.C0.ESC + "[24;" + (a + 1) + "~" : s2.C0.ESC + "[24~";
              break;
            default:
              if (!e3.ctrlKey || e3.shiftKey || e3.altKey || e3.metaKey) if (i3 && !n || !e3.altKey || e3.metaKey) !i3 || e3.altKey || e3.ctrlKey || e3.shiftKey || !e3.metaKey ? e3.key && !e3.ctrlKey && !e3.altKey && !e3.metaKey && e3.keyCode >= 48 && 1 === e3.key.length ? o.key = e3.key : e3.key && e3.ctrlKey && ("_" === e3.key && (o.key = s2.C0.US), "@" === e3.key && (o.key = s2.C0.NUL)) : 65 === e3.keyCode && (o.type = 1);
              else {
                const t4 = r[e3.keyCode], i4 = t4?.[e3.shiftKey ? 1 : 0];
                if (i4) o.key = s2.C0.ESC + i4;
                else if (e3.keyCode >= 65 && e3.keyCode <= 90) {
                  const t5 = e3.ctrlKey ? e3.keyCode - 64 : e3.keyCode + 32;
                  let i5 = String.fromCharCode(t5);
                  e3.shiftKey && (i5 = i5.toUpperCase()), o.key = s2.C0.ESC + i5;
                } else if (32 === e3.keyCode) o.key = s2.C0.ESC + (e3.ctrlKey ? s2.C0.NUL : " ");
                else if ("Dead" === e3.key && e3.code.startsWith("Key")) {
                  let t5 = e3.code.slice(3, 4);
                  e3.shiftKey || (t5 = t5.toLowerCase()), o.key = s2.C0.ESC + t5, o.cancel = true;
                }
              }
              else e3.keyCode >= 65 && e3.keyCode <= 90 ? o.key = String.fromCharCode(e3.keyCode - 64) : 32 === e3.keyCode ? o.key = s2.C0.NUL : e3.keyCode >= 51 && e3.keyCode <= 55 ? o.key = String.fromCharCode(e3.keyCode - 51 + 27) : 56 === e3.keyCode ? o.key = s2.C0.DEL : 219 === e3.keyCode ? o.key = s2.C0.ESC : 220 === e3.keyCode ? o.key = s2.C0.FS : 221 === e3.keyCode && (o.key = s2.C0.GS);
          }
          return o;
        };
      }, 482: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.Utf8ToUtf32 = t2.StringToUtf32 = t2.utf32ToString = t2.stringFromCodePoint = void 0, t2.stringFromCodePoint = function(e3) {
          return e3 > 65535 ? (e3 -= 65536, String.fromCharCode(55296 + (e3 >> 10)) + String.fromCharCode(e3 % 1024 + 56320)) : String.fromCharCode(e3);
        }, t2.utf32ToString = function(e3, t3 = 0, i2 = e3.length) {
          let s2 = "";
          for (let r = t3; r < i2; ++r) {
            let t4 = e3[r];
            t4 > 65535 ? (t4 -= 65536, s2 += String.fromCharCode(55296 + (t4 >> 10)) + String.fromCharCode(t4 % 1024 + 56320)) : s2 += String.fromCharCode(t4);
          }
          return s2;
        }, t2.StringToUtf32 = class {
          constructor() {
            this._interim = 0;
          }
          clear() {
            this._interim = 0;
          }
          decode(e3, t3) {
            const i2 = e3.length;
            if (!i2) return 0;
            let s2 = 0, r = 0;
            if (this._interim) {
              const i3 = e3.charCodeAt(r++);
              56320 <= i3 && i3 <= 57343 ? t3[s2++] = 1024 * (this._interim - 55296) + i3 - 56320 + 65536 : (t3[s2++] = this._interim, t3[s2++] = i3), this._interim = 0;
            }
            for (let n = r; n < i2; ++n) {
              const r2 = e3.charCodeAt(n);
              if (55296 <= r2 && r2 <= 56319) {
                if (++n >= i2) return this._interim = r2, s2;
                const o = e3.charCodeAt(n);
                56320 <= o && o <= 57343 ? t3[s2++] = 1024 * (r2 - 55296) + o - 56320 + 65536 : (t3[s2++] = r2, t3[s2++] = o);
              } else 65279 !== r2 && (t3[s2++] = r2);
            }
            return s2;
          }
        }, t2.Utf8ToUtf32 = class {
          constructor() {
            this.interim = new Uint8Array(3);
          }
          clear() {
            this.interim.fill(0);
          }
          decode(e3, t3) {
            const i2 = e3.length;
            if (!i2) return 0;
            let s2, r, n, o, a = 0, h = 0, c = 0;
            if (this.interim[0]) {
              let s3 = false, r2 = this.interim[0];
              r2 &= 192 == (224 & r2) ? 31 : 224 == (240 & r2) ? 15 : 7;
              let n2, o2 = 0;
              for (; (n2 = 63 & this.interim[++o2]) && o2 < 4; ) r2 <<= 6, r2 |= n2;
              const h2 = 192 == (224 & this.interim[0]) ? 2 : 224 == (240 & this.interim[0]) ? 3 : 4, l2 = h2 - o2;
              for (; c < l2; ) {
                if (c >= i2) return 0;
                if (n2 = e3[c++], 128 != (192 & n2)) {
                  c--, s3 = true;
                  break;
                }
                this.interim[o2++] = n2, r2 <<= 6, r2 |= 63 & n2;
              }
              s3 || (2 === h2 ? r2 < 128 ? c-- : t3[a++] = r2 : 3 === h2 ? r2 < 2048 || r2 >= 55296 && r2 <= 57343 || 65279 === r2 || (t3[a++] = r2) : r2 < 65536 || r2 > 1114111 || (t3[a++] = r2)), this.interim.fill(0);
            }
            const l = i2 - 4;
            let d = c;
            for (; d < i2; ) {
              for (; !(!(d < l) || 128 & (s2 = e3[d]) || 128 & (r = e3[d + 1]) || 128 & (n = e3[d + 2]) || 128 & (o = e3[d + 3])); ) t3[a++] = s2, t3[a++] = r, t3[a++] = n, t3[a++] = o, d += 4;
              if (s2 = e3[d++], s2 < 128) t3[a++] = s2;
              else if (192 == (224 & s2)) {
                if (d >= i2) return this.interim[0] = s2, a;
                if (r = e3[d++], 128 != (192 & r)) {
                  d--;
                  continue;
                }
                if (h = (31 & s2) << 6 | 63 & r, h < 128) {
                  d--;
                  continue;
                }
                t3[a++] = h;
              } else if (224 == (240 & s2)) {
                if (d >= i2) return this.interim[0] = s2, a;
                if (r = e3[d++], 128 != (192 & r)) {
                  d--;
                  continue;
                }
                if (d >= i2) return this.interim[0] = s2, this.interim[1] = r, a;
                if (n = e3[d++], 128 != (192 & n)) {
                  d--;
                  continue;
                }
                if (h = (15 & s2) << 12 | (63 & r) << 6 | 63 & n, h < 2048 || h >= 55296 && h <= 57343 || 65279 === h) continue;
                t3[a++] = h;
              } else if (240 == (248 & s2)) {
                if (d >= i2) return this.interim[0] = s2, a;
                if (r = e3[d++], 128 != (192 & r)) {
                  d--;
                  continue;
                }
                if (d >= i2) return this.interim[0] = s2, this.interim[1] = r, a;
                if (n = e3[d++], 128 != (192 & n)) {
                  d--;
                  continue;
                }
                if (d >= i2) return this.interim[0] = s2, this.interim[1] = r, this.interim[2] = n, a;
                if (o = e3[d++], 128 != (192 & o)) {
                  d--;
                  continue;
                }
                if (h = (7 & s2) << 18 | (63 & r) << 12 | (63 & n) << 6 | 63 & o, h < 65536 || h > 1114111) continue;
                t3[a++] = h;
              }
            }
            return a;
          }
        };
      }, 225: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.UnicodeV6 = void 0;
        const s2 = i2(1480), r = [[768, 879], [1155, 1158], [1160, 1161], [1425, 1469], [1471, 1471], [1473, 1474], [1476, 1477], [1479, 1479], [1536, 1539], [1552, 1557], [1611, 1630], [1648, 1648], [1750, 1764], [1767, 1768], [1770, 1773], [1807, 1807], [1809, 1809], [1840, 1866], [1958, 1968], [2027, 2035], [2305, 2306], [2364, 2364], [2369, 2376], [2381, 2381], [2385, 2388], [2402, 2403], [2433, 2433], [2492, 2492], [2497, 2500], [2509, 2509], [2530, 2531], [2561, 2562], [2620, 2620], [2625, 2626], [2631, 2632], [2635, 2637], [2672, 2673], [2689, 2690], [2748, 2748], [2753, 2757], [2759, 2760], [2765, 2765], [2786, 2787], [2817, 2817], [2876, 2876], [2879, 2879], [2881, 2883], [2893, 2893], [2902, 2902], [2946, 2946], [3008, 3008], [3021, 3021], [3134, 3136], [3142, 3144], [3146, 3149], [3157, 3158], [3260, 3260], [3263, 3263], [3270, 3270], [3276, 3277], [3298, 3299], [3393, 3395], [3405, 3405], [3530, 3530], [3538, 3540], [3542, 3542], [3633, 3633], [3636, 3642], [3655, 3662], [3761, 3761], [3764, 3769], [3771, 3772], [3784, 3789], [3864, 3865], [3893, 3893], [3895, 3895], [3897, 3897], [3953, 3966], [3968, 3972], [3974, 3975], [3984, 3991], [3993, 4028], [4038, 4038], [4141, 4144], [4146, 4146], [4150, 4151], [4153, 4153], [4184, 4185], [4448, 4607], [4959, 4959], [5906, 5908], [5938, 5940], [5970, 5971], [6002, 6003], [6068, 6069], [6071, 6077], [6086, 6086], [6089, 6099], [6109, 6109], [6155, 6157], [6313, 6313], [6432, 6434], [6439, 6440], [6450, 6450], [6457, 6459], [6679, 6680], [6912, 6915], [6964, 6964], [6966, 6970], [6972, 6972], [6978, 6978], [7019, 7027], [7616, 7626], [7678, 7679], [8203, 8207], [8234, 8238], [8288, 8291], [8298, 8303], [8400, 8431], [12330, 12335], [12441, 12442], [43014, 43014], [43019, 43019], [43045, 43046], [64286, 64286], [65024, 65039], [65056, 65059], [65279, 65279], [65529, 65531]], n = [[68097, 68099], [68101, 68102], [68108, 68111], [68152, 68154], [68159, 68159], [119143, 119145], [119155, 119170], [119173, 119179], [119210, 119213], [119362, 119364], [917505, 917505], [917536, 917631], [917760, 917999]];
        let o;
        t2.UnicodeV6 = class {
          constructor() {
            if (this.version = "6", !o) {
              o = new Uint8Array(65536), o.fill(1), o[0] = 0, o.fill(0, 1, 32), o.fill(0, 127, 160), o.fill(2, 4352, 4448), o[9001] = 2, o[9002] = 2, o.fill(2, 11904, 42192), o[12351] = 1, o.fill(2, 44032, 55204), o.fill(2, 63744, 64256), o.fill(2, 65040, 65050), o.fill(2, 65072, 65136), o.fill(2, 65280, 65377), o.fill(2, 65504, 65511);
              for (let e3 = 0; e3 < r.length; ++e3) o.fill(0, r[e3][0], r[e3][1] + 1);
            }
          }
          wcwidth(e3) {
            return e3 < 32 ? 0 : e3 < 127 ? 1 : e3 < 65536 ? o[e3] : (function(e4, t3) {
              let i3, s3 = 0, r2 = t3.length - 1;
              if (e4 < t3[0][0] || e4 > t3[r2][1]) return false;
              for (; r2 >= s3; ) if (i3 = s3 + r2 >> 1, e4 > t3[i3][1]) s3 = i3 + 1;
              else {
                if (!(e4 < t3[i3][0])) return true;
                r2 = i3 - 1;
              }
              return false;
            })(e3, n) ? 0 : e3 >= 131072 && e3 <= 196605 || e3 >= 196608 && e3 <= 262141 ? 2 : 1;
          }
          charProperties(e3, t3) {
            let i3 = this.wcwidth(e3), r2 = 0 === i3 && 0 !== t3;
            if (r2) {
              const e4 = s2.UnicodeService.extractWidth(t3);
              0 === e4 ? r2 = false : e4 > i3 && (i3 = e4);
            }
            return s2.UnicodeService.createPropertyValue(0, i3, r2);
          }
        };
      }, 5981: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.WriteBuffer = void 0;
        const s2 = i2(8460), r = i2(844);
        class n extends r.Disposable {
          constructor(e3) {
            super(), this._action = e3, this._writeBuffer = [], this._callbacks = [], this._pendingData = 0, this._bufferOffset = 0, this._isSyncWriting = false, this._syncCalls = 0, this._didUserInput = false, this._onWriteParsed = this.register(new s2.EventEmitter()), this.onWriteParsed = this._onWriteParsed.event;
          }
          handleUserInput() {
            this._didUserInput = true;
          }
          writeSync(e3, t3) {
            if (void 0 !== t3 && this._syncCalls > t3) return void (this._syncCalls = 0);
            if (this._pendingData += e3.length, this._writeBuffer.push(e3), this._callbacks.push(void 0), this._syncCalls++, this._isSyncWriting) return;
            let i3;
            for (this._isSyncWriting = true; i3 = this._writeBuffer.shift(); ) {
              this._action(i3);
              const e4 = this._callbacks.shift();
              e4 && e4();
            }
            this._pendingData = 0, this._bufferOffset = 2147483647, this._isSyncWriting = false, this._syncCalls = 0;
          }
          write(e3, t3) {
            if (this._pendingData > 5e7) throw new Error("write data discarded, use flow control to avoid losing data");
            if (!this._writeBuffer.length) {
              if (this._bufferOffset = 0, this._didUserInput) return this._didUserInput = false, this._pendingData += e3.length, this._writeBuffer.push(e3), this._callbacks.push(t3), void this._innerWrite();
              setTimeout((() => this._innerWrite()));
            }
            this._pendingData += e3.length, this._writeBuffer.push(e3), this._callbacks.push(t3);
          }
          _innerWrite(e3 = 0, t3 = true) {
            const i3 = e3 || Date.now();
            for (; this._writeBuffer.length > this._bufferOffset; ) {
              const e4 = this._writeBuffer[this._bufferOffset], s3 = this._action(e4, t3);
              if (s3) {
                const e5 = (e6) => Date.now() - i3 >= 12 ? setTimeout((() => this._innerWrite(0, e6))) : this._innerWrite(i3, e6);
                return void s3.catch(((e6) => (queueMicrotask((() => {
                  throw e6;
                })), Promise.resolve(false)))).then(e5);
              }
              const r2 = this._callbacks[this._bufferOffset];
              if (r2 && r2(), this._bufferOffset++, this._pendingData -= e4.length, Date.now() - i3 >= 12) break;
            }
            this._writeBuffer.length > this._bufferOffset ? (this._bufferOffset > 50 && (this._writeBuffer = this._writeBuffer.slice(this._bufferOffset), this._callbacks = this._callbacks.slice(this._bufferOffset), this._bufferOffset = 0), setTimeout((() => this._innerWrite()))) : (this._writeBuffer.length = 0, this._callbacks.length = 0, this._pendingData = 0, this._bufferOffset = 0), this._onWriteParsed.fire();
          }
        }
        t2.WriteBuffer = n;
      }, 5941: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.toRgbString = t2.parseColor = void 0;
        const i2 = /^([\da-f])\/([\da-f])\/([\da-f])$|^([\da-f]{2})\/([\da-f]{2})\/([\da-f]{2})$|^([\da-f]{3})\/([\da-f]{3})\/([\da-f]{3})$|^([\da-f]{4})\/([\da-f]{4})\/([\da-f]{4})$/, s2 = /^[\da-f]+$/;
        function r(e3, t3) {
          const i3 = e3.toString(16), s3 = i3.length < 2 ? "0" + i3 : i3;
          switch (t3) {
            case 4:
              return i3[0];
            case 8:
              return s3;
            case 12:
              return (s3 + s3).slice(0, 3);
            default:
              return s3 + s3;
          }
        }
        t2.parseColor = function(e3) {
          if (!e3) return;
          let t3 = e3.toLowerCase();
          if (0 === t3.indexOf("rgb:")) {
            t3 = t3.slice(4);
            const e4 = i2.exec(t3);
            if (e4) {
              const t4 = e4[1] ? 15 : e4[4] ? 255 : e4[7] ? 4095 : 65535;
              return [Math.round(parseInt(e4[1] || e4[4] || e4[7] || e4[10], 16) / t4 * 255), Math.round(parseInt(e4[2] || e4[5] || e4[8] || e4[11], 16) / t4 * 255), Math.round(parseInt(e4[3] || e4[6] || e4[9] || e4[12], 16) / t4 * 255)];
            }
          } else if (0 === t3.indexOf("#") && (t3 = t3.slice(1), s2.exec(t3) && [3, 6, 9, 12].includes(t3.length))) {
            const e4 = t3.length / 3, i3 = [0, 0, 0];
            for (let s3 = 0; s3 < 3; ++s3) {
              const r2 = parseInt(t3.slice(e4 * s3, e4 * s3 + e4), 16);
              i3[s3] = 1 === e4 ? r2 << 4 : 2 === e4 ? r2 : 3 === e4 ? r2 >> 4 : r2 >> 8;
            }
            return i3;
          }
        }, t2.toRgbString = function(e3, t3 = 16) {
          const [i3, s3, n] = e3;
          return `rgb:${r(i3, t3)}/${r(s3, t3)}/${r(n, t3)}`;
        };
      }, 5770: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.PAYLOAD_LIMIT = void 0, t2.PAYLOAD_LIMIT = 1e7;
      }, 6351: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.DcsHandler = t2.DcsParser = void 0;
        const s2 = i2(482), r = i2(8742), n = i2(5770), o = [];
        t2.DcsParser = class {
          constructor() {
            this._handlers = /* @__PURE__ */ Object.create(null), this._active = o, this._ident = 0, this._handlerFb = () => {
            }, this._stack = { paused: false, loopPosition: 0, fallThrough: false };
          }
          dispose() {
            this._handlers = /* @__PURE__ */ Object.create(null), this._handlerFb = () => {
            }, this._active = o;
          }
          registerHandler(e3, t3) {
            void 0 === this._handlers[e3] && (this._handlers[e3] = []);
            const i3 = this._handlers[e3];
            return i3.push(t3), { dispose: () => {
              const e4 = i3.indexOf(t3);
              -1 !== e4 && i3.splice(e4, 1);
            } };
          }
          clearHandler(e3) {
            this._handlers[e3] && delete this._handlers[e3];
          }
          setHandlerFallback(e3) {
            this._handlerFb = e3;
          }
          reset() {
            if (this._active.length) for (let e3 = this._stack.paused ? this._stack.loopPosition - 1 : this._active.length - 1; e3 >= 0; --e3) this._active[e3].unhook(false);
            this._stack.paused = false, this._active = o, this._ident = 0;
          }
          hook(e3, t3) {
            if (this.reset(), this._ident = e3, this._active = this._handlers[e3] || o, this._active.length) for (let e4 = this._active.length - 1; e4 >= 0; e4--) this._active[e4].hook(t3);
            else this._handlerFb(this._ident, "HOOK", t3);
          }
          put(e3, t3, i3) {
            if (this._active.length) for (let s3 = this._active.length - 1; s3 >= 0; s3--) this._active[s3].put(e3, t3, i3);
            else this._handlerFb(this._ident, "PUT", (0, s2.utf32ToString)(e3, t3, i3));
          }
          unhook(e3, t3 = true) {
            if (this._active.length) {
              let i3 = false, s3 = this._active.length - 1, r2 = false;
              if (this._stack.paused && (s3 = this._stack.loopPosition - 1, i3 = t3, r2 = this._stack.fallThrough, this._stack.paused = false), !r2 && false === i3) {
                for (; s3 >= 0 && (i3 = this._active[s3].unhook(e3), true !== i3); s3--) if (i3 instanceof Promise) return this._stack.paused = true, this._stack.loopPosition = s3, this._stack.fallThrough = false, i3;
                s3--;
              }
              for (; s3 >= 0; s3--) if (i3 = this._active[s3].unhook(false), i3 instanceof Promise) return this._stack.paused = true, this._stack.loopPosition = s3, this._stack.fallThrough = true, i3;
            } else this._handlerFb(this._ident, "UNHOOK", e3);
            this._active = o, this._ident = 0;
          }
        };
        const a = new r.Params();
        a.addParam(0), t2.DcsHandler = class {
          constructor(e3) {
            this._handler = e3, this._data = "", this._params = a, this._hitLimit = false;
          }
          hook(e3) {
            this._params = e3.length > 1 || e3.params[0] ? e3.clone() : a, this._data = "", this._hitLimit = false;
          }
          put(e3, t3, i3) {
            this._hitLimit || (this._data += (0, s2.utf32ToString)(e3, t3, i3), this._data.length > n.PAYLOAD_LIMIT && (this._data = "", this._hitLimit = true));
          }
          unhook(e3) {
            let t3 = false;
            if (this._hitLimit) t3 = false;
            else if (e3 && (t3 = this._handler(this._data, this._params), t3 instanceof Promise)) return t3.then(((e4) => (this._params = a, this._data = "", this._hitLimit = false, e4)));
            return this._params = a, this._data = "", this._hitLimit = false, t3;
          }
        };
      }, 2015: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.EscapeSequenceParser = t2.VT500_TRANSITION_TABLE = t2.TransitionTable = void 0;
        const s2 = i2(844), r = i2(8742), n = i2(6242), o = i2(6351);
        class a {
          constructor(e3) {
            this.table = new Uint8Array(e3);
          }
          setDefault(e3, t3) {
            this.table.fill(e3 << 4 | t3);
          }
          add(e3, t3, i3, s3) {
            this.table[t3 << 8 | e3] = i3 << 4 | s3;
          }
          addMany(e3, t3, i3, s3) {
            for (let r2 = 0; r2 < e3.length; r2++) this.table[t3 << 8 | e3[r2]] = i3 << 4 | s3;
          }
        }
        t2.TransitionTable = a;
        const h = 160;
        t2.VT500_TRANSITION_TABLE = (function() {
          const e3 = new a(4095), t3 = Array.apply(null, Array(256)).map(((e4, t4) => t4)), i3 = (e4, i4) => t3.slice(e4, i4), s3 = i3(32, 127), r2 = i3(0, 24);
          r2.push(25), r2.push.apply(r2, i3(28, 32));
          const n2 = i3(0, 14);
          let o2;
          for (o2 in e3.setDefault(1, 0), e3.addMany(s3, 0, 2, 0), n2) e3.addMany([24, 26, 153, 154], o2, 3, 0), e3.addMany(i3(128, 144), o2, 3, 0), e3.addMany(i3(144, 152), o2, 3, 0), e3.add(156, o2, 0, 0), e3.add(27, o2, 11, 1), e3.add(157, o2, 4, 8), e3.addMany([152, 158, 159], o2, 0, 7), e3.add(155, o2, 11, 3), e3.add(144, o2, 11, 9);
          return e3.addMany(r2, 0, 3, 0), e3.addMany(r2, 1, 3, 1), e3.add(127, 1, 0, 1), e3.addMany(r2, 8, 0, 8), e3.addMany(r2, 3, 3, 3), e3.add(127, 3, 0, 3), e3.addMany(r2, 4, 3, 4), e3.add(127, 4, 0, 4), e3.addMany(r2, 6, 3, 6), e3.addMany(r2, 5, 3, 5), e3.add(127, 5, 0, 5), e3.addMany(r2, 2, 3, 2), e3.add(127, 2, 0, 2), e3.add(93, 1, 4, 8), e3.addMany(s3, 8, 5, 8), e3.add(127, 8, 5, 8), e3.addMany([156, 27, 24, 26, 7], 8, 6, 0), e3.addMany(i3(28, 32), 8, 0, 8), e3.addMany([88, 94, 95], 1, 0, 7), e3.addMany(s3, 7, 0, 7), e3.addMany(r2, 7, 0, 7), e3.add(156, 7, 0, 0), e3.add(127, 7, 0, 7), e3.add(91, 1, 11, 3), e3.addMany(i3(64, 127), 3, 7, 0), e3.addMany(i3(48, 60), 3, 8, 4), e3.addMany([60, 61, 62, 63], 3, 9, 4), e3.addMany(i3(48, 60), 4, 8, 4), e3.addMany(i3(64, 127), 4, 7, 0), e3.addMany([60, 61, 62, 63], 4, 0, 6), e3.addMany(i3(32, 64), 6, 0, 6), e3.add(127, 6, 0, 6), e3.addMany(i3(64, 127), 6, 0, 0), e3.addMany(i3(32, 48), 3, 9, 5), e3.addMany(i3(32, 48), 5, 9, 5), e3.addMany(i3(48, 64), 5, 0, 6), e3.addMany(i3(64, 127), 5, 7, 0), e3.addMany(i3(32, 48), 4, 9, 5), e3.addMany(i3(32, 48), 1, 9, 2), e3.addMany(i3(32, 48), 2, 9, 2), e3.addMany(i3(48, 127), 2, 10, 0), e3.addMany(i3(48, 80), 1, 10, 0), e3.addMany(i3(81, 88), 1, 10, 0), e3.addMany([89, 90, 92], 1, 10, 0), e3.addMany(i3(96, 127), 1, 10, 0), e3.add(80, 1, 11, 9), e3.addMany(r2, 9, 0, 9), e3.add(127, 9, 0, 9), e3.addMany(i3(28, 32), 9, 0, 9), e3.addMany(i3(32, 48), 9, 9, 12), e3.addMany(i3(48, 60), 9, 8, 10), e3.addMany([60, 61, 62, 63], 9, 9, 10), e3.addMany(r2, 11, 0, 11), e3.addMany(i3(32, 128), 11, 0, 11), e3.addMany(i3(28, 32), 11, 0, 11), e3.addMany(r2, 10, 0, 10), e3.add(127, 10, 0, 10), e3.addMany(i3(28, 32), 10, 0, 10), e3.addMany(i3(48, 60), 10, 8, 10), e3.addMany([60, 61, 62, 63], 10, 0, 11), e3.addMany(i3(32, 48), 10, 9, 12), e3.addMany(r2, 12, 0, 12), e3.add(127, 12, 0, 12), e3.addMany(i3(28, 32), 12, 0, 12), e3.addMany(i3(32, 48), 12, 9, 12), e3.addMany(i3(48, 64), 12, 0, 11), e3.addMany(i3(64, 127), 12, 12, 13), e3.addMany(i3(64, 127), 10, 12, 13), e3.addMany(i3(64, 127), 9, 12, 13), e3.addMany(r2, 13, 13, 13), e3.addMany(s3, 13, 13, 13), e3.add(127, 13, 0, 13), e3.addMany([27, 156, 24, 26], 13, 14, 0), e3.add(h, 0, 2, 0), e3.add(h, 8, 5, 8), e3.add(h, 6, 0, 6), e3.add(h, 11, 0, 11), e3.add(h, 13, 13, 13), e3;
        })();
        class c extends s2.Disposable {
          constructor(e3 = t2.VT500_TRANSITION_TABLE) {
            super(), this._transitions = e3, this._parseStack = { state: 0, handlers: [], handlerPos: 0, transition: 0, chunkPos: 0 }, this.initialState = 0, this.currentState = this.initialState, this._params = new r.Params(), this._params.addParam(0), this._collect = 0, this.precedingJoinState = 0, this._printHandlerFb = (e4, t3, i3) => {
            }, this._executeHandlerFb = (e4) => {
            }, this._csiHandlerFb = (e4, t3) => {
            }, this._escHandlerFb = (e4) => {
            }, this._errorHandlerFb = (e4) => e4, this._printHandler = this._printHandlerFb, this._executeHandlers = /* @__PURE__ */ Object.create(null), this._csiHandlers = /* @__PURE__ */ Object.create(null), this._escHandlers = /* @__PURE__ */ Object.create(null), this.register((0, s2.toDisposable)((() => {
              this._csiHandlers = /* @__PURE__ */ Object.create(null), this._executeHandlers = /* @__PURE__ */ Object.create(null), this._escHandlers = /* @__PURE__ */ Object.create(null);
            }))), this._oscParser = this.register(new n.OscParser()), this._dcsParser = this.register(new o.DcsParser()), this._errorHandler = this._errorHandlerFb, this.registerEscHandler({ final: "\\" }, (() => true));
          }
          _identifier(e3, t3 = [64, 126]) {
            let i3 = 0;
            if (e3.prefix) {
              if (e3.prefix.length > 1) throw new Error("only one byte as prefix supported");
              if (i3 = e3.prefix.charCodeAt(0), i3 && 60 > i3 || i3 > 63) throw new Error("prefix must be in range 0x3c .. 0x3f");
            }
            if (e3.intermediates) {
              if (e3.intermediates.length > 2) throw new Error("only two bytes as intermediates are supported");
              for (let t4 = 0; t4 < e3.intermediates.length; ++t4) {
                const s4 = e3.intermediates.charCodeAt(t4);
                if (32 > s4 || s4 > 47) throw new Error("intermediate must be in range 0x20 .. 0x2f");
                i3 <<= 8, i3 |= s4;
              }
            }
            if (1 !== e3.final.length) throw new Error("final must be a single byte");
            const s3 = e3.final.charCodeAt(0);
            if (t3[0] > s3 || s3 > t3[1]) throw new Error(`final must be in range ${t3[0]} .. ${t3[1]}`);
            return i3 <<= 8, i3 |= s3, i3;
          }
          identToString(e3) {
            const t3 = [];
            for (; e3; ) t3.push(String.fromCharCode(255 & e3)), e3 >>= 8;
            return t3.reverse().join("");
          }
          setPrintHandler(e3) {
            this._printHandler = e3;
          }
          clearPrintHandler() {
            this._printHandler = this._printHandlerFb;
          }
          registerEscHandler(e3, t3) {
            const i3 = this._identifier(e3, [48, 126]);
            void 0 === this._escHandlers[i3] && (this._escHandlers[i3] = []);
            const s3 = this._escHandlers[i3];
            return s3.push(t3), { dispose: () => {
              const e4 = s3.indexOf(t3);
              -1 !== e4 && s3.splice(e4, 1);
            } };
          }
          clearEscHandler(e3) {
            this._escHandlers[this._identifier(e3, [48, 126])] && delete this._escHandlers[this._identifier(e3, [48, 126])];
          }
          setEscHandlerFallback(e3) {
            this._escHandlerFb = e3;
          }
          setExecuteHandler(e3, t3) {
            this._executeHandlers[e3.charCodeAt(0)] = t3;
          }
          clearExecuteHandler(e3) {
            this._executeHandlers[e3.charCodeAt(0)] && delete this._executeHandlers[e3.charCodeAt(0)];
          }
          setExecuteHandlerFallback(e3) {
            this._executeHandlerFb = e3;
          }
          registerCsiHandler(e3, t3) {
            const i3 = this._identifier(e3);
            void 0 === this._csiHandlers[i3] && (this._csiHandlers[i3] = []);
            const s3 = this._csiHandlers[i3];
            return s3.push(t3), { dispose: () => {
              const e4 = s3.indexOf(t3);
              -1 !== e4 && s3.splice(e4, 1);
            } };
          }
          clearCsiHandler(e3) {
            this._csiHandlers[this._identifier(e3)] && delete this._csiHandlers[this._identifier(e3)];
          }
          setCsiHandlerFallback(e3) {
            this._csiHandlerFb = e3;
          }
          registerDcsHandler(e3, t3) {
            return this._dcsParser.registerHandler(this._identifier(e3), t3);
          }
          clearDcsHandler(e3) {
            this._dcsParser.clearHandler(this._identifier(e3));
          }
          setDcsHandlerFallback(e3) {
            this._dcsParser.setHandlerFallback(e3);
          }
          registerOscHandler(e3, t3) {
            return this._oscParser.registerHandler(e3, t3);
          }
          clearOscHandler(e3) {
            this._oscParser.clearHandler(e3);
          }
          setOscHandlerFallback(e3) {
            this._oscParser.setHandlerFallback(e3);
          }
          setErrorHandler(e3) {
            this._errorHandler = e3;
          }
          clearErrorHandler() {
            this._errorHandler = this._errorHandlerFb;
          }
          reset() {
            this.currentState = this.initialState, this._oscParser.reset(), this._dcsParser.reset(), this._params.reset(), this._params.addParam(0), this._collect = 0, this.precedingJoinState = 0, 0 !== this._parseStack.state && (this._parseStack.state = 2, this._parseStack.handlers = []);
          }
          _preserveStack(e3, t3, i3, s3, r2) {
            this._parseStack.state = e3, this._parseStack.handlers = t3, this._parseStack.handlerPos = i3, this._parseStack.transition = s3, this._parseStack.chunkPos = r2;
          }
          parse(e3, t3, i3) {
            let s3, r2 = 0, n2 = 0, o2 = 0;
            if (this._parseStack.state) if (2 === this._parseStack.state) this._parseStack.state = 0, o2 = this._parseStack.chunkPos + 1;
            else {
              if (void 0 === i3 || 1 === this._parseStack.state) throw this._parseStack.state = 1, new Error("improper continuation due to previous async handler, giving up parsing");
              const t4 = this._parseStack.handlers;
              let n3 = this._parseStack.handlerPos - 1;
              switch (this._parseStack.state) {
                case 3:
                  if (false === i3 && n3 > -1) {
                    for (; n3 >= 0 && (s3 = t4[n3](this._params), true !== s3); n3--) if (s3 instanceof Promise) return this._parseStack.handlerPos = n3, s3;
                  }
                  this._parseStack.handlers = [];
                  break;
                case 4:
                  if (false === i3 && n3 > -1) {
                    for (; n3 >= 0 && (s3 = t4[n3](), true !== s3); n3--) if (s3 instanceof Promise) return this._parseStack.handlerPos = n3, s3;
                  }
                  this._parseStack.handlers = [];
                  break;
                case 6:
                  if (r2 = e3[this._parseStack.chunkPos], s3 = this._dcsParser.unhook(24 !== r2 && 26 !== r2, i3), s3) return s3;
                  27 === r2 && (this._parseStack.transition |= 1), this._params.reset(), this._params.addParam(0), this._collect = 0;
                  break;
                case 5:
                  if (r2 = e3[this._parseStack.chunkPos], s3 = this._oscParser.end(24 !== r2 && 26 !== r2, i3), s3) return s3;
                  27 === r2 && (this._parseStack.transition |= 1), this._params.reset(), this._params.addParam(0), this._collect = 0;
              }
              this._parseStack.state = 0, o2 = this._parseStack.chunkPos + 1, this.precedingJoinState = 0, this.currentState = 15 & this._parseStack.transition;
            }
            for (let i4 = o2; i4 < t3; ++i4) {
              switch (r2 = e3[i4], n2 = this._transitions.table[this.currentState << 8 | (r2 < 160 ? r2 : h)], n2 >> 4) {
                case 2:
                  for (let s4 = i4 + 1; ; ++s4) {
                    if (s4 >= t3 || (r2 = e3[s4]) < 32 || r2 > 126 && r2 < h) {
                      this._printHandler(e3, i4, s4), i4 = s4 - 1;
                      break;
                    }
                    if (++s4 >= t3 || (r2 = e3[s4]) < 32 || r2 > 126 && r2 < h) {
                      this._printHandler(e3, i4, s4), i4 = s4 - 1;
                      break;
                    }
                    if (++s4 >= t3 || (r2 = e3[s4]) < 32 || r2 > 126 && r2 < h) {
                      this._printHandler(e3, i4, s4), i4 = s4 - 1;
                      break;
                    }
                    if (++s4 >= t3 || (r2 = e3[s4]) < 32 || r2 > 126 && r2 < h) {
                      this._printHandler(e3, i4, s4), i4 = s4 - 1;
                      break;
                    }
                  }
                  break;
                case 3:
                  this._executeHandlers[r2] ? this._executeHandlers[r2]() : this._executeHandlerFb(r2), this.precedingJoinState = 0;
                  break;
                case 0:
                  break;
                case 1:
                  if (this._errorHandler({ position: i4, code: r2, currentState: this.currentState, collect: this._collect, params: this._params, abort: false }).abort) return;
                  break;
                case 7:
                  const o3 = this._csiHandlers[this._collect << 8 | r2];
                  let a2 = o3 ? o3.length - 1 : -1;
                  for (; a2 >= 0 && (s3 = o3[a2](this._params), true !== s3); a2--) if (s3 instanceof Promise) return this._preserveStack(3, o3, a2, n2, i4), s3;
                  a2 < 0 && this._csiHandlerFb(this._collect << 8 | r2, this._params), this.precedingJoinState = 0;
                  break;
                case 8:
                  do {
                    switch (r2) {
                      case 59:
                        this._params.addParam(0);
                        break;
                      case 58:
                        this._params.addSubParam(-1);
                        break;
                      default:
                        this._params.addDigit(r2 - 48);
                    }
                  } while (++i4 < t3 && (r2 = e3[i4]) > 47 && r2 < 60);
                  i4--;
                  break;
                case 9:
                  this._collect <<= 8, this._collect |= r2;
                  break;
                case 10:
                  const c2 = this._escHandlers[this._collect << 8 | r2];
                  let l = c2 ? c2.length - 1 : -1;
                  for (; l >= 0 && (s3 = c2[l](), true !== s3); l--) if (s3 instanceof Promise) return this._preserveStack(4, c2, l, n2, i4), s3;
                  l < 0 && this._escHandlerFb(this._collect << 8 | r2), this.precedingJoinState = 0;
                  break;
                case 11:
                  this._params.reset(), this._params.addParam(0), this._collect = 0;
                  break;
                case 12:
                  this._dcsParser.hook(this._collect << 8 | r2, this._params);
                  break;
                case 13:
                  for (let s4 = i4 + 1; ; ++s4) if (s4 >= t3 || 24 === (r2 = e3[s4]) || 26 === r2 || 27 === r2 || r2 > 127 && r2 < h) {
                    this._dcsParser.put(e3, i4, s4), i4 = s4 - 1;
                    break;
                  }
                  break;
                case 14:
                  if (s3 = this._dcsParser.unhook(24 !== r2 && 26 !== r2), s3) return this._preserveStack(6, [], 0, n2, i4), s3;
                  27 === r2 && (n2 |= 1), this._params.reset(), this._params.addParam(0), this._collect = 0, this.precedingJoinState = 0;
                  break;
                case 4:
                  this._oscParser.start();
                  break;
                case 5:
                  for (let s4 = i4 + 1; ; s4++) if (s4 >= t3 || (r2 = e3[s4]) < 32 || r2 > 127 && r2 < h) {
                    this._oscParser.put(e3, i4, s4), i4 = s4 - 1;
                    break;
                  }
                  break;
                case 6:
                  if (s3 = this._oscParser.end(24 !== r2 && 26 !== r2), s3) return this._preserveStack(5, [], 0, n2, i4), s3;
                  27 === r2 && (n2 |= 1), this._params.reset(), this._params.addParam(0), this._collect = 0, this.precedingJoinState = 0;
              }
              this.currentState = 15 & n2;
            }
          }
        }
        t2.EscapeSequenceParser = c;
      }, 6242: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.OscHandler = t2.OscParser = void 0;
        const s2 = i2(5770), r = i2(482), n = [];
        t2.OscParser = class {
          constructor() {
            this._state = 0, this._active = n, this._id = -1, this._handlers = /* @__PURE__ */ Object.create(null), this._handlerFb = () => {
            }, this._stack = { paused: false, loopPosition: 0, fallThrough: false };
          }
          registerHandler(e3, t3) {
            void 0 === this._handlers[e3] && (this._handlers[e3] = []);
            const i3 = this._handlers[e3];
            return i3.push(t3), { dispose: () => {
              const e4 = i3.indexOf(t3);
              -1 !== e4 && i3.splice(e4, 1);
            } };
          }
          clearHandler(e3) {
            this._handlers[e3] && delete this._handlers[e3];
          }
          setHandlerFallback(e3) {
            this._handlerFb = e3;
          }
          dispose() {
            this._handlers = /* @__PURE__ */ Object.create(null), this._handlerFb = () => {
            }, this._active = n;
          }
          reset() {
            if (2 === this._state) for (let e3 = this._stack.paused ? this._stack.loopPosition - 1 : this._active.length - 1; e3 >= 0; --e3) this._active[e3].end(false);
            this._stack.paused = false, this._active = n, this._id = -1, this._state = 0;
          }
          _start() {
            if (this._active = this._handlers[this._id] || n, this._active.length) for (let e3 = this._active.length - 1; e3 >= 0; e3--) this._active[e3].start();
            else this._handlerFb(this._id, "START");
          }
          _put(e3, t3, i3) {
            if (this._active.length) for (let s3 = this._active.length - 1; s3 >= 0; s3--) this._active[s3].put(e3, t3, i3);
            else this._handlerFb(this._id, "PUT", (0, r.utf32ToString)(e3, t3, i3));
          }
          start() {
            this.reset(), this._state = 1;
          }
          put(e3, t3, i3) {
            if (3 !== this._state) {
              if (1 === this._state) for (; t3 < i3; ) {
                const i4 = e3[t3++];
                if (59 === i4) {
                  this._state = 2, this._start();
                  break;
                }
                if (i4 < 48 || 57 < i4) return void (this._state = 3);
                -1 === this._id && (this._id = 0), this._id = 10 * this._id + i4 - 48;
              }
              2 === this._state && i3 - t3 > 0 && this._put(e3, t3, i3);
            }
          }
          end(e3, t3 = true) {
            if (0 !== this._state) {
              if (3 !== this._state) if (1 === this._state && this._start(), this._active.length) {
                let i3 = false, s3 = this._active.length - 1, r2 = false;
                if (this._stack.paused && (s3 = this._stack.loopPosition - 1, i3 = t3, r2 = this._stack.fallThrough, this._stack.paused = false), !r2 && false === i3) {
                  for (; s3 >= 0 && (i3 = this._active[s3].end(e3), true !== i3); s3--) if (i3 instanceof Promise) return this._stack.paused = true, this._stack.loopPosition = s3, this._stack.fallThrough = false, i3;
                  s3--;
                }
                for (; s3 >= 0; s3--) if (i3 = this._active[s3].end(false), i3 instanceof Promise) return this._stack.paused = true, this._stack.loopPosition = s3, this._stack.fallThrough = true, i3;
              } else this._handlerFb(this._id, "END", e3);
              this._active = n, this._id = -1, this._state = 0;
            }
          }
        }, t2.OscHandler = class {
          constructor(e3) {
            this._handler = e3, this._data = "", this._hitLimit = false;
          }
          start() {
            this._data = "", this._hitLimit = false;
          }
          put(e3, t3, i3) {
            this._hitLimit || (this._data += (0, r.utf32ToString)(e3, t3, i3), this._data.length > s2.PAYLOAD_LIMIT && (this._data = "", this._hitLimit = true));
          }
          end(e3) {
            let t3 = false;
            if (this._hitLimit) t3 = false;
            else if (e3 && (t3 = this._handler(this._data), t3 instanceof Promise)) return t3.then(((e4) => (this._data = "", this._hitLimit = false, e4)));
            return this._data = "", this._hitLimit = false, t3;
          }
        };
      }, 8742: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.Params = void 0;
        const i2 = 2147483647;
        class s2 {
          static fromArray(e3) {
            const t3 = new s2();
            if (!e3.length) return t3;
            for (let i3 = Array.isArray(e3[0]) ? 1 : 0; i3 < e3.length; ++i3) {
              const s3 = e3[i3];
              if (Array.isArray(s3)) for (let e4 = 0; e4 < s3.length; ++e4) t3.addSubParam(s3[e4]);
              else t3.addParam(s3);
            }
            return t3;
          }
          constructor(e3 = 32, t3 = 32) {
            if (this.maxLength = e3, this.maxSubParamsLength = t3, t3 > 256) throw new Error("maxSubParamsLength must not be greater than 256");
            this.params = new Int32Array(e3), this.length = 0, this._subParams = new Int32Array(t3), this._subParamsLength = 0, this._subParamsIdx = new Uint16Array(e3), this._rejectDigits = false, this._rejectSubDigits = false, this._digitIsSub = false;
          }
          clone() {
            const e3 = new s2(this.maxLength, this.maxSubParamsLength);
            return e3.params.set(this.params), e3.length = this.length, e3._subParams.set(this._subParams), e3._subParamsLength = this._subParamsLength, e3._subParamsIdx.set(this._subParamsIdx), e3._rejectDigits = this._rejectDigits, e3._rejectSubDigits = this._rejectSubDigits, e3._digitIsSub = this._digitIsSub, e3;
          }
          toArray() {
            const e3 = [];
            for (let t3 = 0; t3 < this.length; ++t3) {
              e3.push(this.params[t3]);
              const i3 = this._subParamsIdx[t3] >> 8, s3 = 255 & this._subParamsIdx[t3];
              s3 - i3 > 0 && e3.push(Array.prototype.slice.call(this._subParams, i3, s3));
            }
            return e3;
          }
          reset() {
            this.length = 0, this._subParamsLength = 0, this._rejectDigits = false, this._rejectSubDigits = false, this._digitIsSub = false;
          }
          addParam(e3) {
            if (this._digitIsSub = false, this.length >= this.maxLength) this._rejectDigits = true;
            else {
              if (e3 < -1) throw new Error("values lesser than -1 are not allowed");
              this._subParamsIdx[this.length] = this._subParamsLength << 8 | this._subParamsLength, this.params[this.length++] = e3 > i2 ? i2 : e3;
            }
          }
          addSubParam(e3) {
            if (this._digitIsSub = true, this.length) if (this._rejectDigits || this._subParamsLength >= this.maxSubParamsLength) this._rejectSubDigits = true;
            else {
              if (e3 < -1) throw new Error("values lesser than -1 are not allowed");
              this._subParams[this._subParamsLength++] = e3 > i2 ? i2 : e3, this._subParamsIdx[this.length - 1]++;
            }
          }
          hasSubParams(e3) {
            return (255 & this._subParamsIdx[e3]) - (this._subParamsIdx[e3] >> 8) > 0;
          }
          getSubParams(e3) {
            const t3 = this._subParamsIdx[e3] >> 8, i3 = 255 & this._subParamsIdx[e3];
            return i3 - t3 > 0 ? this._subParams.subarray(t3, i3) : null;
          }
          getSubParamsAll() {
            const e3 = {};
            for (let t3 = 0; t3 < this.length; ++t3) {
              const i3 = this._subParamsIdx[t3] >> 8, s3 = 255 & this._subParamsIdx[t3];
              s3 - i3 > 0 && (e3[t3] = this._subParams.slice(i3, s3));
            }
            return e3;
          }
          addDigit(e3) {
            let t3;
            if (this._rejectDigits || !(t3 = this._digitIsSub ? this._subParamsLength : this.length) || this._digitIsSub && this._rejectSubDigits) return;
            const s3 = this._digitIsSub ? this._subParams : this.params, r = s3[t3 - 1];
            s3[t3 - 1] = ~r ? Math.min(10 * r + e3, i2) : e3;
          }
        }
        t2.Params = s2;
      }, 5741: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.AddonManager = void 0, t2.AddonManager = class {
          constructor() {
            this._addons = [];
          }
          dispose() {
            for (let e3 = this._addons.length - 1; e3 >= 0; e3--) this._addons[e3].instance.dispose();
          }
          loadAddon(e3, t3) {
            const i2 = { instance: t3, dispose: t3.dispose, isDisposed: false };
            this._addons.push(i2), t3.dispose = () => this._wrappedAddonDispose(i2), t3.activate(e3);
          }
          _wrappedAddonDispose(e3) {
            if (e3.isDisposed) return;
            let t3 = -1;
            for (let i2 = 0; i2 < this._addons.length; i2++) if (this._addons[i2] === e3) {
              t3 = i2;
              break;
            }
            if (-1 === t3) throw new Error("Could not dispose an addon that has not been loaded");
            e3.isDisposed = true, e3.dispose.apply(e3.instance), this._addons.splice(t3, 1);
          }
        };
      }, 8771: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.BufferApiView = void 0;
        const s2 = i2(3785), r = i2(511);
        t2.BufferApiView = class {
          constructor(e3, t3) {
            this._buffer = e3, this.type = t3;
          }
          init(e3) {
            return this._buffer = e3, this;
          }
          get cursorY() {
            return this._buffer.y;
          }
          get cursorX() {
            return this._buffer.x;
          }
          get viewportY() {
            return this._buffer.ydisp;
          }
          get baseY() {
            return this._buffer.ybase;
          }
          get length() {
            return this._buffer.lines.length;
          }
          getLine(e3) {
            const t3 = this._buffer.lines.get(e3);
            if (t3) return new s2.BufferLineApiView(t3);
          }
          getNullCell() {
            return new r.CellData();
          }
        };
      }, 3785: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.BufferLineApiView = void 0;
        const s2 = i2(511);
        t2.BufferLineApiView = class {
          constructor(e3) {
            this._line = e3;
          }
          get isWrapped() {
            return this._line.isWrapped;
          }
          get length() {
            return this._line.length;
          }
          getCell(e3, t3) {
            if (!(e3 < 0 || e3 >= this._line.length)) return t3 ? (this._line.loadCell(e3, t3), t3) : this._line.loadCell(e3, new s2.CellData());
          }
          translateToString(e3, t3, i3) {
            return this._line.translateToString(e3, t3, i3);
          }
        };
      }, 8285: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.BufferNamespaceApi = void 0;
        const s2 = i2(8771), r = i2(8460), n = i2(844);
        class o extends n.Disposable {
          constructor(e3) {
            super(), this._core = e3, this._onBufferChange = this.register(new r.EventEmitter()), this.onBufferChange = this._onBufferChange.event, this._normal = new s2.BufferApiView(this._core.buffers.normal, "normal"), this._alternate = new s2.BufferApiView(this._core.buffers.alt, "alternate"), this._core.buffers.onBufferActivate((() => this._onBufferChange.fire(this.active)));
          }
          get active() {
            if (this._core.buffers.active === this._core.buffers.normal) return this.normal;
            if (this._core.buffers.active === this._core.buffers.alt) return this.alternate;
            throw new Error("Active buffer is neither normal nor alternate");
          }
          get normal() {
            return this._normal.init(this._core.buffers.normal);
          }
          get alternate() {
            return this._alternate.init(this._core.buffers.alt);
          }
        }
        t2.BufferNamespaceApi = o;
      }, 7975: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.ParserApi = void 0, t2.ParserApi = class {
          constructor(e3) {
            this._core = e3;
          }
          registerCsiHandler(e3, t3) {
            return this._core.registerCsiHandler(e3, ((e4) => t3(e4.toArray())));
          }
          addCsiHandler(e3, t3) {
            return this.registerCsiHandler(e3, t3);
          }
          registerDcsHandler(e3, t3) {
            return this._core.registerDcsHandler(e3, ((e4, i2) => t3(e4, i2.toArray())));
          }
          addDcsHandler(e3, t3) {
            return this.registerDcsHandler(e3, t3);
          }
          registerEscHandler(e3, t3) {
            return this._core.registerEscHandler(e3, t3);
          }
          addEscHandler(e3, t3) {
            return this.registerEscHandler(e3, t3);
          }
          registerOscHandler(e3, t3) {
            return this._core.registerOscHandler(e3, t3);
          }
          addOscHandler(e3, t3) {
            return this.registerOscHandler(e3, t3);
          }
        };
      }, 7090: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.UnicodeApi = void 0, t2.UnicodeApi = class {
          constructor(e3) {
            this._core = e3;
          }
          register(e3) {
            this._core.unicodeService.register(e3);
          }
          get versions() {
            return this._core.unicodeService.versions;
          }
          get activeVersion() {
            return this._core.unicodeService.activeVersion;
          }
          set activeVersion(e3) {
            this._core.unicodeService.activeVersion = e3;
          }
        };
      }, 744: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.BufferService = t2.MINIMUM_ROWS = t2.MINIMUM_COLS = void 0;
        const n = i2(8460), o = i2(844), a = i2(5295), h = i2(2585);
        t2.MINIMUM_COLS = 2, t2.MINIMUM_ROWS = 1;
        let c = t2.BufferService = class extends o.Disposable {
          get buffer() {
            return this.buffers.active;
          }
          constructor(e3) {
            super(), this.isUserScrolling = false, this._onResize = this.register(new n.EventEmitter()), this.onResize = this._onResize.event, this._onScroll = this.register(new n.EventEmitter()), this.onScroll = this._onScroll.event, this.cols = Math.max(e3.rawOptions.cols || 0, t2.MINIMUM_COLS), this.rows = Math.max(e3.rawOptions.rows || 0, t2.MINIMUM_ROWS), this.buffers = this.register(new a.BufferSet(e3, this));
          }
          resize(e3, t3) {
            this.cols = e3, this.rows = t3, this.buffers.resize(e3, t3), this._onResize.fire({ cols: e3, rows: t3 });
          }
          reset() {
            this.buffers.reset(), this.isUserScrolling = false;
          }
          scroll(e3, t3 = false) {
            const i3 = this.buffer;
            let s3;
            s3 = this._cachedBlankLine, s3 && s3.length === this.cols && s3.getFg(0) === e3.fg && s3.getBg(0) === e3.bg || (s3 = i3.getBlankLine(e3, t3), this._cachedBlankLine = s3), s3.isWrapped = t3;
            const r2 = i3.ybase + i3.scrollTop, n2 = i3.ybase + i3.scrollBottom;
            if (0 === i3.scrollTop) {
              const e4 = i3.lines.isFull;
              n2 === i3.lines.length - 1 ? e4 ? i3.lines.recycle().copyFrom(s3) : i3.lines.push(s3.clone()) : i3.lines.splice(n2 + 1, 0, s3.clone()), e4 ? this.isUserScrolling && (i3.ydisp = Math.max(i3.ydisp - 1, 0)) : (i3.ybase++, this.isUserScrolling || i3.ydisp++);
            } else {
              const e4 = n2 - r2 + 1;
              i3.lines.shiftElements(r2 + 1, e4 - 1, -1), i3.lines.set(n2, s3.clone());
            }
            this.isUserScrolling || (i3.ydisp = i3.ybase), this._onScroll.fire(i3.ydisp);
          }
          scrollLines(e3, t3, i3) {
            const s3 = this.buffer;
            if (e3 < 0) {
              if (0 === s3.ydisp) return;
              this.isUserScrolling = true;
            } else e3 + s3.ydisp >= s3.ybase && (this.isUserScrolling = false);
            const r2 = s3.ydisp;
            s3.ydisp = Math.max(Math.min(s3.ydisp + e3, s3.ybase), 0), r2 !== s3.ydisp && (t3 || this._onScroll.fire(s3.ydisp));
          }
        };
        t2.BufferService = c = s2([r(0, h.IOptionsService)], c);
      }, 7994: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.CharsetService = void 0, t2.CharsetService = class {
          constructor() {
            this.glevel = 0, this._charsets = [];
          }
          reset() {
            this.charset = void 0, this._charsets = [], this.glevel = 0;
          }
          setgLevel(e3) {
            this.glevel = e3, this.charset = this._charsets[e3];
          }
          setgCharset(e3, t3) {
            this._charsets[e3] = t3, this.glevel === e3 && (this.charset = t3);
          }
        };
      }, 1753: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.CoreMouseService = void 0;
        const n = i2(2585), o = i2(8460), a = i2(844), h = { NONE: { events: 0, restrict: () => false }, X10: { events: 1, restrict: (e3) => 4 !== e3.button && 1 === e3.action && (e3.ctrl = false, e3.alt = false, e3.shift = false, true) }, VT200: { events: 19, restrict: (e3) => 32 !== e3.action }, DRAG: { events: 23, restrict: (e3) => 32 !== e3.action || 3 !== e3.button }, ANY: { events: 31, restrict: (e3) => true } };
        function c(e3, t3) {
          let i3 = (e3.ctrl ? 16 : 0) | (e3.shift ? 4 : 0) | (e3.alt ? 8 : 0);
          return 4 === e3.button ? (i3 |= 64, i3 |= e3.action) : (i3 |= 3 & e3.button, 4 & e3.button && (i3 |= 64), 8 & e3.button && (i3 |= 128), 32 === e3.action ? i3 |= 32 : 0 !== e3.action || t3 || (i3 |= 3)), i3;
        }
        const l = String.fromCharCode, d = { DEFAULT: (e3) => {
          const t3 = [c(e3, false) + 32, e3.col + 32, e3.row + 32];
          return t3[0] > 255 || t3[1] > 255 || t3[2] > 255 ? "" : `\x1B[M${l(t3[0])}${l(t3[1])}${l(t3[2])}`;
        }, SGR: (e3) => {
          const t3 = 0 === e3.action && 4 !== e3.button ? "m" : "M";
          return `\x1B[<${c(e3, true)};${e3.col};${e3.row}${t3}`;
        }, SGR_PIXELS: (e3) => {
          const t3 = 0 === e3.action && 4 !== e3.button ? "m" : "M";
          return `\x1B[<${c(e3, true)};${e3.x};${e3.y}${t3}`;
        } };
        let _ = t2.CoreMouseService = class extends a.Disposable {
          constructor(e3, t3) {
            super(), this._bufferService = e3, this._coreService = t3, this._protocols = {}, this._encodings = {}, this._activeProtocol = "", this._activeEncoding = "", this._lastEvent = null, this._onProtocolChange = this.register(new o.EventEmitter()), this.onProtocolChange = this._onProtocolChange.event;
            for (const e4 of Object.keys(h)) this.addProtocol(e4, h[e4]);
            for (const e4 of Object.keys(d)) this.addEncoding(e4, d[e4]);
            this.reset();
          }
          addProtocol(e3, t3) {
            this._protocols[e3] = t3;
          }
          addEncoding(e3, t3) {
            this._encodings[e3] = t3;
          }
          get activeProtocol() {
            return this._activeProtocol;
          }
          get areMouseEventsActive() {
            return 0 !== this._protocols[this._activeProtocol].events;
          }
          set activeProtocol(e3) {
            if (!this._protocols[e3]) throw new Error(`unknown protocol "${e3}"`);
            this._activeProtocol = e3, this._onProtocolChange.fire(this._protocols[e3].events);
          }
          get activeEncoding() {
            return this._activeEncoding;
          }
          set activeEncoding(e3) {
            if (!this._encodings[e3]) throw new Error(`unknown encoding "${e3}"`);
            this._activeEncoding = e3;
          }
          reset() {
            this.activeProtocol = "NONE", this.activeEncoding = "DEFAULT", this._lastEvent = null;
          }
          triggerMouseEvent(e3) {
            if (e3.col < 0 || e3.col >= this._bufferService.cols || e3.row < 0 || e3.row >= this._bufferService.rows) return false;
            if (4 === e3.button && 32 === e3.action) return false;
            if (3 === e3.button && 32 !== e3.action) return false;
            if (4 !== e3.button && (2 === e3.action || 3 === e3.action)) return false;
            if (e3.col++, e3.row++, 32 === e3.action && this._lastEvent && this._equalEvents(this._lastEvent, e3, "SGR_PIXELS" === this._activeEncoding)) return false;
            if (!this._protocols[this._activeProtocol].restrict(e3)) return false;
            const t3 = this._encodings[this._activeEncoding](e3);
            return t3 && ("DEFAULT" === this._activeEncoding ? this._coreService.triggerBinaryEvent(t3) : this._coreService.triggerDataEvent(t3, true)), this._lastEvent = e3, true;
          }
          explainEvents(e3) {
            return { down: !!(1 & e3), up: !!(2 & e3), drag: !!(4 & e3), move: !!(8 & e3), wheel: !!(16 & e3) };
          }
          _equalEvents(e3, t3, i3) {
            if (i3) {
              if (e3.x !== t3.x) return false;
              if (e3.y !== t3.y) return false;
            } else {
              if (e3.col !== t3.col) return false;
              if (e3.row !== t3.row) return false;
            }
            return e3.button === t3.button && e3.action === t3.action && e3.ctrl === t3.ctrl && e3.alt === t3.alt && e3.shift === t3.shift;
          }
        };
        t2.CoreMouseService = _ = s2([r(0, n.IBufferService), r(1, n.ICoreService)], _);
      }, 6975: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.CoreService = void 0;
        const n = i2(1439), o = i2(8460), a = i2(844), h = i2(2585), c = Object.freeze({ insertMode: false }), l = Object.freeze({ applicationCursorKeys: false, applicationKeypad: false, bracketedPasteMode: false, origin: false, reverseWraparound: false, sendFocus: false, wraparound: true });
        let d = t2.CoreService = class extends a.Disposable {
          constructor(e3, t3, i3) {
            super(), this._bufferService = e3, this._logService = t3, this._optionsService = i3, this.isCursorInitialized = false, this.isCursorHidden = false, this._onData = this.register(new o.EventEmitter()), this.onData = this._onData.event, this._onUserInput = this.register(new o.EventEmitter()), this.onUserInput = this._onUserInput.event, this._onBinary = this.register(new o.EventEmitter()), this.onBinary = this._onBinary.event, this._onRequestScrollToBottom = this.register(new o.EventEmitter()), this.onRequestScrollToBottom = this._onRequestScrollToBottom.event, this.modes = (0, n.clone)(c), this.decPrivateModes = (0, n.clone)(l);
          }
          reset() {
            this.modes = (0, n.clone)(c), this.decPrivateModes = (0, n.clone)(l);
          }
          triggerDataEvent(e3, t3 = false) {
            if (this._optionsService.rawOptions.disableStdin) return;
            const i3 = this._bufferService.buffer;
            t3 && this._optionsService.rawOptions.scrollOnUserInput && i3.ybase !== i3.ydisp && this._onRequestScrollToBottom.fire(), t3 && this._onUserInput.fire(), this._logService.debug(`sending data "${e3}"`, (() => e3.split("").map(((e4) => e4.charCodeAt(0))))), this._onData.fire(e3);
          }
          triggerBinaryEvent(e3) {
            this._optionsService.rawOptions.disableStdin || (this._logService.debug(`sending binary "${e3}"`, (() => e3.split("").map(((e4) => e4.charCodeAt(0))))), this._onBinary.fire(e3));
          }
        };
        t2.CoreService = d = s2([r(0, h.IBufferService), r(1, h.ILogService), r(2, h.IOptionsService)], d);
      }, 9074: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.DecorationService = void 0;
        const s2 = i2(8055), r = i2(8460), n = i2(844), o = i2(6106);
        let a = 0, h = 0;
        class c extends n.Disposable {
          get decorations() {
            return this._decorations.values();
          }
          constructor() {
            super(), this._decorations = new o.SortedList(((e3) => e3?.marker.line)), this._onDecorationRegistered = this.register(new r.EventEmitter()), this.onDecorationRegistered = this._onDecorationRegistered.event, this._onDecorationRemoved = this.register(new r.EventEmitter()), this.onDecorationRemoved = this._onDecorationRemoved.event, this.register((0, n.toDisposable)((() => this.reset())));
          }
          registerDecoration(e3) {
            if (e3.marker.isDisposed) return;
            const t3 = new l(e3);
            if (t3) {
              const e4 = t3.marker.onDispose((() => t3.dispose()));
              t3.onDispose((() => {
                t3 && (this._decorations.delete(t3) && this._onDecorationRemoved.fire(t3), e4.dispose());
              })), this._decorations.insert(t3), this._onDecorationRegistered.fire(t3);
            }
            return t3;
          }
          reset() {
            for (const e3 of this._decorations.values()) e3.dispose();
            this._decorations.clear();
          }
          *getDecorationsAtCell(e3, t3, i3) {
            let s3 = 0, r2 = 0;
            for (const n2 of this._decorations.getKeyIterator(t3)) s3 = n2.options.x ?? 0, r2 = s3 + (n2.options.width ?? 1), e3 >= s3 && e3 < r2 && (!i3 || (n2.options.layer ?? "bottom") === i3) && (yield n2);
          }
          forEachDecorationAtCell(e3, t3, i3, s3) {
            this._decorations.forEachByKey(t3, ((t4) => {
              a = t4.options.x ?? 0, h = a + (t4.options.width ?? 1), e3 >= a && e3 < h && (!i3 || (t4.options.layer ?? "bottom") === i3) && s3(t4);
            }));
          }
        }
        t2.DecorationService = c;
        class l extends n.Disposable {
          get isDisposed() {
            return this._isDisposed;
          }
          get backgroundColorRGB() {
            return null === this._cachedBg && (this.options.backgroundColor ? this._cachedBg = s2.css.toColor(this.options.backgroundColor) : this._cachedBg = void 0), this._cachedBg;
          }
          get foregroundColorRGB() {
            return null === this._cachedFg && (this.options.foregroundColor ? this._cachedFg = s2.css.toColor(this.options.foregroundColor) : this._cachedFg = void 0), this._cachedFg;
          }
          constructor(e3) {
            super(), this.options = e3, this.onRenderEmitter = this.register(new r.EventEmitter()), this.onRender = this.onRenderEmitter.event, this._onDispose = this.register(new r.EventEmitter()), this.onDispose = this._onDispose.event, this._cachedBg = null, this._cachedFg = null, this.marker = e3.marker, this.options.overviewRulerOptions && !this.options.overviewRulerOptions.position && (this.options.overviewRulerOptions.position = "full");
          }
          dispose() {
            this._onDispose.fire(), super.dispose();
          }
        }
      }, 4348: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.InstantiationService = t2.ServiceCollection = void 0;
        const s2 = i2(2585), r = i2(8343);
        class n {
          constructor(...e3) {
            this._entries = /* @__PURE__ */ new Map();
            for (const [t3, i3] of e3) this.set(t3, i3);
          }
          set(e3, t3) {
            const i3 = this._entries.get(e3);
            return this._entries.set(e3, t3), i3;
          }
          forEach(e3) {
            for (const [t3, i3] of this._entries.entries()) e3(t3, i3);
          }
          has(e3) {
            return this._entries.has(e3);
          }
          get(e3) {
            return this._entries.get(e3);
          }
        }
        t2.ServiceCollection = n, t2.InstantiationService = class {
          constructor() {
            this._services = new n(), this._services.set(s2.IInstantiationService, this);
          }
          setService(e3, t3) {
            this._services.set(e3, t3);
          }
          getService(e3) {
            return this._services.get(e3);
          }
          createInstance(e3, ...t3) {
            const i3 = (0, r.getServiceDependencies)(e3).sort(((e4, t4) => e4.index - t4.index)), s3 = [];
            for (const t4 of i3) {
              const i4 = this._services.get(t4.id);
              if (!i4) throw new Error(`[createInstance] ${e3.name} depends on UNKNOWN service ${t4.id}.`);
              s3.push(i4);
            }
            const n2 = i3.length > 0 ? i3[0].index : t3.length;
            if (t3.length !== n2) throw new Error(`[createInstance] First service dependency of ${e3.name} at position ${n2 + 1} conflicts with ${t3.length} static arguments`);
            return new e3(...[...t3, ...s3]);
          }
        };
      }, 7866: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a2 = e3.length - 1; a2 >= 0; a2--) (r2 = e3[a2]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.traceCall = t2.setTraceLogger = t2.LogService = void 0;
        const n = i2(844), o = i2(2585), a = { trace: o.LogLevelEnum.TRACE, debug: o.LogLevelEnum.DEBUG, info: o.LogLevelEnum.INFO, warn: o.LogLevelEnum.WARN, error: o.LogLevelEnum.ERROR, off: o.LogLevelEnum.OFF };
        let h, c = t2.LogService = class extends n.Disposable {
          get logLevel() {
            return this._logLevel;
          }
          constructor(e3) {
            super(), this._optionsService = e3, this._logLevel = o.LogLevelEnum.OFF, this._updateLogLevel(), this.register(this._optionsService.onSpecificOptionChange("logLevel", (() => this._updateLogLevel()))), h = this;
          }
          _updateLogLevel() {
            this._logLevel = a[this._optionsService.rawOptions.logLevel];
          }
          _evalLazyOptionalParams(e3) {
            for (let t3 = 0; t3 < e3.length; t3++) "function" == typeof e3[t3] && (e3[t3] = e3[t3]());
          }
          _log(e3, t3, i3) {
            this._evalLazyOptionalParams(i3), e3.call(console, (this._optionsService.options.logger ? "" : "xterm.js: ") + t3, ...i3);
          }
          trace(e3, ...t3) {
            this._logLevel <= o.LogLevelEnum.TRACE && this._log(this._optionsService.options.logger?.trace.bind(this._optionsService.options.logger) ?? console.log, e3, t3);
          }
          debug(e3, ...t3) {
            this._logLevel <= o.LogLevelEnum.DEBUG && this._log(this._optionsService.options.logger?.debug.bind(this._optionsService.options.logger) ?? console.log, e3, t3);
          }
          info(e3, ...t3) {
            this._logLevel <= o.LogLevelEnum.INFO && this._log(this._optionsService.options.logger?.info.bind(this._optionsService.options.logger) ?? console.info, e3, t3);
          }
          warn(e3, ...t3) {
            this._logLevel <= o.LogLevelEnum.WARN && this._log(this._optionsService.options.logger?.warn.bind(this._optionsService.options.logger) ?? console.warn, e3, t3);
          }
          error(e3, ...t3) {
            this._logLevel <= o.LogLevelEnum.ERROR && this._log(this._optionsService.options.logger?.error.bind(this._optionsService.options.logger) ?? console.error, e3, t3);
          }
        };
        t2.LogService = c = s2([r(0, o.IOptionsService)], c), t2.setTraceLogger = function(e3) {
          h = e3;
        }, t2.traceCall = function(e3, t3, i3) {
          if ("function" != typeof i3.value) throw new Error("not supported");
          const s3 = i3.value;
          i3.value = function(...e4) {
            if (h.logLevel !== o.LogLevelEnum.TRACE) return s3.apply(this, e4);
            h.trace(`GlyphRenderer#${s3.name}(${e4.map(((e5) => JSON.stringify(e5))).join(", ")})`);
            const t4 = s3.apply(this, e4);
            return h.trace(`GlyphRenderer#${s3.name} return`, t4), t4;
          };
        };
      }, 7302: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.OptionsService = t2.DEFAULT_OPTIONS = void 0;
        const s2 = i2(8460), r = i2(844), n = i2(6114);
        t2.DEFAULT_OPTIONS = { cols: 80, rows: 24, cursorBlink: false, cursorStyle: "block", cursorWidth: 1, cursorInactiveStyle: "outline", customGlyphs: true, drawBoldTextInBrightColors: true, documentOverride: null, fastScrollModifier: "alt", fastScrollSensitivity: 5, fontFamily: "courier-new, courier, monospace", fontSize: 15, fontWeight: "normal", fontWeightBold: "bold", ignoreBracketedPasteMode: false, lineHeight: 1, letterSpacing: 0, linkHandler: null, logLevel: "info", logger: null, scrollback: 1e3, scrollOnUserInput: true, scrollSensitivity: 1, screenReaderMode: false, smoothScrollDuration: 0, macOptionIsMeta: false, macOptionClickForcesSelection: false, minimumContrastRatio: 1, disableStdin: false, allowProposedApi: false, allowTransparency: false, tabStopWidth: 8, theme: {}, rescaleOverlappingGlyphs: false, rightClickSelectsWord: n.isMac, windowOptions: {}, windowsMode: false, windowsPty: {}, wordSeparator: " ()[]{}',\"`", altClickMovesCursor: true, convertEol: false, termName: "xterm", cancelEvents: false, overviewRulerWidth: 0 };
        const o = ["normal", "bold", "100", "200", "300", "400", "500", "600", "700", "800", "900"];
        class a extends r.Disposable {
          constructor(e3) {
            super(), this._onOptionChange = this.register(new s2.EventEmitter()), this.onOptionChange = this._onOptionChange.event;
            const i3 = { ...t2.DEFAULT_OPTIONS };
            for (const t3 in e3) if (t3 in i3) try {
              const s3 = e3[t3];
              i3[t3] = this._sanitizeAndValidateOption(t3, s3);
            } catch (e4) {
              console.error(e4);
            }
            this.rawOptions = i3, this.options = { ...i3 }, this._setupOptions(), this.register((0, r.toDisposable)((() => {
              this.rawOptions.linkHandler = null, this.rawOptions.documentOverride = null;
            })));
          }
          onSpecificOptionChange(e3, t3) {
            return this.onOptionChange(((i3) => {
              i3 === e3 && t3(this.rawOptions[e3]);
            }));
          }
          onMultipleOptionChange(e3, t3) {
            return this.onOptionChange(((i3) => {
              -1 !== e3.indexOf(i3) && t3();
            }));
          }
          _setupOptions() {
            const e3 = (e4) => {
              if (!(e4 in t2.DEFAULT_OPTIONS)) throw new Error(`No option with key "${e4}"`);
              return this.rawOptions[e4];
            }, i3 = (e4, i4) => {
              if (!(e4 in t2.DEFAULT_OPTIONS)) throw new Error(`No option with key "${e4}"`);
              i4 = this._sanitizeAndValidateOption(e4, i4), this.rawOptions[e4] !== i4 && (this.rawOptions[e4] = i4, this._onOptionChange.fire(e4));
            };
            for (const t3 in this.rawOptions) {
              const s3 = { get: e3.bind(this, t3), set: i3.bind(this, t3) };
              Object.defineProperty(this.options, t3, s3);
            }
          }
          _sanitizeAndValidateOption(e3, i3) {
            switch (e3) {
              case "cursorStyle":
                if (i3 || (i3 = t2.DEFAULT_OPTIONS[e3]), !/* @__PURE__ */ (function(e4) {
                  return "block" === e4 || "underline" === e4 || "bar" === e4;
                })(i3)) throw new Error(`"${i3}" is not a valid value for ${e3}`);
                break;
              case "wordSeparator":
                i3 || (i3 = t2.DEFAULT_OPTIONS[e3]);
                break;
              case "fontWeight":
              case "fontWeightBold":
                if ("number" == typeof i3 && 1 <= i3 && i3 <= 1e3) break;
                i3 = o.includes(i3) ? i3 : t2.DEFAULT_OPTIONS[e3];
                break;
              case "cursorWidth":
                i3 = Math.floor(i3);
              case "lineHeight":
              case "tabStopWidth":
                if (i3 < 1) throw new Error(`${e3} cannot be less than 1, value: ${i3}`);
                break;
              case "minimumContrastRatio":
                i3 = Math.max(1, Math.min(21, Math.round(10 * i3) / 10));
                break;
              case "scrollback":
                if ((i3 = Math.min(i3, 4294967295)) < 0) throw new Error(`${e3} cannot be less than 0, value: ${i3}`);
                break;
              case "fastScrollSensitivity":
              case "scrollSensitivity":
                if (i3 <= 0) throw new Error(`${e3} cannot be less than or equal to 0, value: ${i3}`);
                break;
              case "rows":
              case "cols":
                if (!i3 && 0 !== i3) throw new Error(`${e3} must be numeric, value: ${i3}`);
                break;
              case "windowsPty":
                i3 = i3 ?? {};
            }
            return i3;
          }
        }
        t2.OptionsService = a;
      }, 2660: function(e2, t2, i2) {
        var s2 = this && this.__decorate || function(e3, t3, i3, s3) {
          var r2, n2 = arguments.length, o2 = n2 < 3 ? t3 : null === s3 ? s3 = Object.getOwnPropertyDescriptor(t3, i3) : s3;
          if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) o2 = Reflect.decorate(e3, t3, i3, s3);
          else for (var a = e3.length - 1; a >= 0; a--) (r2 = e3[a]) && (o2 = (n2 < 3 ? r2(o2) : n2 > 3 ? r2(t3, i3, o2) : r2(t3, i3)) || o2);
          return n2 > 3 && o2 && Object.defineProperty(t3, i3, o2), o2;
        }, r = this && this.__param || function(e3, t3) {
          return function(i3, s3) {
            t3(i3, s3, e3);
          };
        };
        Object.defineProperty(t2, "__esModule", { value: true }), t2.OscLinkService = void 0;
        const n = i2(2585);
        let o = t2.OscLinkService = class {
          constructor(e3) {
            this._bufferService = e3, this._nextId = 1, this._entriesWithId = /* @__PURE__ */ new Map(), this._dataByLinkId = /* @__PURE__ */ new Map();
          }
          registerLink(e3) {
            const t3 = this._bufferService.buffer;
            if (void 0 === e3.id) {
              const i4 = t3.addMarker(t3.ybase + t3.y), s4 = { data: e3, id: this._nextId++, lines: [i4] };
              return i4.onDispose((() => this._removeMarkerFromLink(s4, i4))), this._dataByLinkId.set(s4.id, s4), s4.id;
            }
            const i3 = e3, s3 = this._getEntryIdKey(i3), r2 = this._entriesWithId.get(s3);
            if (r2) return this.addLineToLink(r2.id, t3.ybase + t3.y), r2.id;
            const n2 = t3.addMarker(t3.ybase + t3.y), o2 = { id: this._nextId++, key: this._getEntryIdKey(i3), data: i3, lines: [n2] };
            return n2.onDispose((() => this._removeMarkerFromLink(o2, n2))), this._entriesWithId.set(o2.key, o2), this._dataByLinkId.set(o2.id, o2), o2.id;
          }
          addLineToLink(e3, t3) {
            const i3 = this._dataByLinkId.get(e3);
            if (i3 && i3.lines.every(((e4) => e4.line !== t3))) {
              const e4 = this._bufferService.buffer.addMarker(t3);
              i3.lines.push(e4), e4.onDispose((() => this._removeMarkerFromLink(i3, e4)));
            }
          }
          getLinkData(e3) {
            return this._dataByLinkId.get(e3)?.data;
          }
          _getEntryIdKey(e3) {
            return `${e3.id};;${e3.uri}`;
          }
          _removeMarkerFromLink(e3, t3) {
            const i3 = e3.lines.indexOf(t3);
            -1 !== i3 && (e3.lines.splice(i3, 1), 0 === e3.lines.length && (void 0 !== e3.data.id && this._entriesWithId.delete(e3.key), this._dataByLinkId.delete(e3.id)));
          }
        };
        t2.OscLinkService = o = s2([r(0, n.IBufferService)], o);
      }, 8343: (e2, t2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.createDecorator = t2.getServiceDependencies = t2.serviceRegistry = void 0;
        const i2 = "di$target", s2 = "di$dependencies";
        t2.serviceRegistry = /* @__PURE__ */ new Map(), t2.getServiceDependencies = function(e3) {
          return e3[s2] || [];
        }, t2.createDecorator = function(e3) {
          if (t2.serviceRegistry.has(e3)) return t2.serviceRegistry.get(e3);
          const r = function(e4, t3, n) {
            if (3 !== arguments.length) throw new Error("@IServiceName-decorator can only be used to decorate a parameter");
            !(function(e5, t4, r2) {
              t4[i2] === t4 ? t4[s2].push({ id: e5, index: r2 }) : (t4[s2] = [{ id: e5, index: r2 }], t4[i2] = t4);
            })(r, e4, n);
          };
          return r.toString = () => e3, t2.serviceRegistry.set(e3, r), r;
        };
      }, 2585: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.IDecorationService = t2.IUnicodeService = t2.IOscLinkService = t2.IOptionsService = t2.ILogService = t2.LogLevelEnum = t2.IInstantiationService = t2.ICharsetService = t2.ICoreService = t2.ICoreMouseService = t2.IBufferService = void 0;
        const s2 = i2(8343);
        var r;
        t2.IBufferService = (0, s2.createDecorator)("BufferService"), t2.ICoreMouseService = (0, s2.createDecorator)("CoreMouseService"), t2.ICoreService = (0, s2.createDecorator)("CoreService"), t2.ICharsetService = (0, s2.createDecorator)("CharsetService"), t2.IInstantiationService = (0, s2.createDecorator)("InstantiationService"), (function(e3) {
          e3[e3.TRACE = 0] = "TRACE", e3[e3.DEBUG = 1] = "DEBUG", e3[e3.INFO = 2] = "INFO", e3[e3.WARN = 3] = "WARN", e3[e3.ERROR = 4] = "ERROR", e3[e3.OFF = 5] = "OFF";
        })(r || (t2.LogLevelEnum = r = {})), t2.ILogService = (0, s2.createDecorator)("LogService"), t2.IOptionsService = (0, s2.createDecorator)("OptionsService"), t2.IOscLinkService = (0, s2.createDecorator)("OscLinkService"), t2.IUnicodeService = (0, s2.createDecorator)("UnicodeService"), t2.IDecorationService = (0, s2.createDecorator)("DecorationService");
      }, 1480: (e2, t2, i2) => {
        Object.defineProperty(t2, "__esModule", { value: true }), t2.UnicodeService = void 0;
        const s2 = i2(8460), r = i2(225);
        class n {
          static extractShouldJoin(e3) {
            return 0 != (1 & e3);
          }
          static extractWidth(e3) {
            return e3 >> 1 & 3;
          }
          static extractCharKind(e3) {
            return e3 >> 3;
          }
          static createPropertyValue(e3, t3, i3 = false) {
            return (16777215 & e3) << 3 | (3 & t3) << 1 | (i3 ? 1 : 0);
          }
          constructor() {
            this._providers = /* @__PURE__ */ Object.create(null), this._active = "", this._onChange = new s2.EventEmitter(), this.onChange = this._onChange.event;
            const e3 = new r.UnicodeV6();
            this.register(e3), this._active = e3.version, this._activeProvider = e3;
          }
          dispose() {
            this._onChange.dispose();
          }
          get versions() {
            return Object.keys(this._providers);
          }
          get activeVersion() {
            return this._active;
          }
          set activeVersion(e3) {
            if (!this._providers[e3]) throw new Error(`unknown Unicode version "${e3}"`);
            this._active = e3, this._activeProvider = this._providers[e3], this._onChange.fire(e3);
          }
          register(e3) {
            this._providers[e3.version] = e3;
          }
          wcwidth(e3) {
            return this._activeProvider.wcwidth(e3);
          }
          getStringCellWidth(e3) {
            let t3 = 0, i3 = 0;
            const s3 = e3.length;
            for (let r2 = 0; r2 < s3; ++r2) {
              let o = e3.charCodeAt(r2);
              if (55296 <= o && o <= 56319) {
                if (++r2 >= s3) return t3 + this.wcwidth(o);
                const i4 = e3.charCodeAt(r2);
                56320 <= i4 && i4 <= 57343 ? o = 1024 * (o - 55296) + i4 - 56320 + 65536 : t3 += this.wcwidth(i4);
              }
              const a = this.charProperties(o, i3);
              let h = n.extractWidth(a);
              n.extractShouldJoin(a) && (h -= n.extractWidth(i3)), t3 += h, i3 = a;
            }
            return t3;
          }
          charProperties(e3, t3) {
            return this._activeProvider.charProperties(e3, t3);
          }
        }
        t2.UnicodeService = n;
      } }, t = {};
      function i(s2) {
        var r = t[s2];
        if (void 0 !== r) return r.exports;
        var n = t[s2] = { exports: {} };
        return e[s2].call(n.exports, n, n.exports, i), n.exports;
      }
      var s = {};
      return (() => {
        var e2 = s;
        Object.defineProperty(e2, "__esModule", { value: true }), e2.Terminal = void 0;
        const t2 = i(9042), r = i(3236), n = i(844), o = i(5741), a = i(8285), h = i(7975), c = i(7090), l = ["cols", "rows"];
        class d extends n.Disposable {
          constructor(e3) {
            super(), this._core = this.register(new r.Terminal(e3)), this._addonManager = this.register(new o.AddonManager()), this._publicOptions = { ...this._core.options };
            const t3 = (e4) => this._core.options[e4], i2 = (e4, t4) => {
              this._checkReadonlyOptions(e4), this._core.options[e4] = t4;
            };
            for (const e4 in this._core.options) {
              const s2 = { get: t3.bind(this, e4), set: i2.bind(this, e4) };
              Object.defineProperty(this._publicOptions, e4, s2);
            }
          }
          _checkReadonlyOptions(e3) {
            if (l.includes(e3)) throw new Error(`Option "${e3}" can only be set in the constructor`);
          }
          _checkProposedApi() {
            if (!this._core.optionsService.rawOptions.allowProposedApi) throw new Error("You must set the allowProposedApi option to true to use proposed API");
          }
          get onBell() {
            return this._core.onBell;
          }
          get onBinary() {
            return this._core.onBinary;
          }
          get onCursorMove() {
            return this._core.onCursorMove;
          }
          get onData() {
            return this._core.onData;
          }
          get onKey() {
            return this._core.onKey;
          }
          get onLineFeed() {
            return this._core.onLineFeed;
          }
          get onRender() {
            return this._core.onRender;
          }
          get onResize() {
            return this._core.onResize;
          }
          get onScroll() {
            return this._core.onScroll;
          }
          get onSelectionChange() {
            return this._core.onSelectionChange;
          }
          get onTitleChange() {
            return this._core.onTitleChange;
          }
          get onWriteParsed() {
            return this._core.onWriteParsed;
          }
          get element() {
            return this._core.element;
          }
          get parser() {
            return this._parser || (this._parser = new h.ParserApi(this._core)), this._parser;
          }
          get unicode() {
            return this._checkProposedApi(), new c.UnicodeApi(this._core);
          }
          get textarea() {
            return this._core.textarea;
          }
          get rows() {
            return this._core.rows;
          }
          get cols() {
            return this._core.cols;
          }
          get buffer() {
            return this._buffer || (this._buffer = this.register(new a.BufferNamespaceApi(this._core))), this._buffer;
          }
          get markers() {
            return this._checkProposedApi(), this._core.markers;
          }
          get modes() {
            const e3 = this._core.coreService.decPrivateModes;
            let t3 = "none";
            switch (this._core.coreMouseService.activeProtocol) {
              case "X10":
                t3 = "x10";
                break;
              case "VT200":
                t3 = "vt200";
                break;
              case "DRAG":
                t3 = "drag";
                break;
              case "ANY":
                t3 = "any";
            }
            return { applicationCursorKeysMode: e3.applicationCursorKeys, applicationKeypadMode: e3.applicationKeypad, bracketedPasteMode: e3.bracketedPasteMode, insertMode: this._core.coreService.modes.insertMode, mouseTrackingMode: t3, originMode: e3.origin, reverseWraparoundMode: e3.reverseWraparound, sendFocusMode: e3.sendFocus, wraparoundMode: e3.wraparound };
          }
          get options() {
            return this._publicOptions;
          }
          set options(e3) {
            for (const t3 in e3) this._publicOptions[t3] = e3[t3];
          }
          blur() {
            this._core.blur();
          }
          focus() {
            this._core.focus();
          }
          input(e3, t3 = true) {
            this._core.input(e3, t3);
          }
          resize(e3, t3) {
            this._verifyIntegers(e3, t3), this._core.resize(e3, t3);
          }
          open(e3) {
            this._core.open(e3);
          }
          attachCustomKeyEventHandler(e3) {
            this._core.attachCustomKeyEventHandler(e3);
          }
          attachCustomWheelEventHandler(e3) {
            this._core.attachCustomWheelEventHandler(e3);
          }
          registerLinkProvider(e3) {
            return this._core.registerLinkProvider(e3);
          }
          registerCharacterJoiner(e3) {
            return this._checkProposedApi(), this._core.registerCharacterJoiner(e3);
          }
          deregisterCharacterJoiner(e3) {
            this._checkProposedApi(), this._core.deregisterCharacterJoiner(e3);
          }
          registerMarker(e3 = 0) {
            return this._verifyIntegers(e3), this._core.registerMarker(e3);
          }
          registerDecoration(e3) {
            return this._checkProposedApi(), this._verifyPositiveIntegers(e3.x ?? 0, e3.width ?? 0, e3.height ?? 0), this._core.registerDecoration(e3);
          }
          hasSelection() {
            return this._core.hasSelection();
          }
          select(e3, t3, i2) {
            this._verifyIntegers(e3, t3, i2), this._core.select(e3, t3, i2);
          }
          getSelection() {
            return this._core.getSelection();
          }
          getSelectionPosition() {
            return this._core.getSelectionPosition();
          }
          clearSelection() {
            this._core.clearSelection();
          }
          selectAll() {
            this._core.selectAll();
          }
          selectLines(e3, t3) {
            this._verifyIntegers(e3, t3), this._core.selectLines(e3, t3);
          }
          dispose() {
            super.dispose();
          }
          scrollLines(e3) {
            this._verifyIntegers(e3), this._core.scrollLines(e3);
          }
          scrollPages(e3) {
            this._verifyIntegers(e3), this._core.scrollPages(e3);
          }
          scrollToTop() {
            this._core.scrollToTop();
          }
          scrollToBottom() {
            this._core.scrollToBottom();
          }
          scrollToLine(e3) {
            this._verifyIntegers(e3), this._core.scrollToLine(e3);
          }
          clear() {
            this._core.clear();
          }
          write(e3, t3) {
            this._core.write(e3, t3);
          }
          writeln(e3, t3) {
            this._core.write(e3), this._core.write("\r\n", t3);
          }
          paste(e3) {
            this._core.paste(e3);
          }
          refresh(e3, t3) {
            this._verifyIntegers(e3, t3), this._core.refresh(e3, t3);
          }
          reset() {
            this._core.reset();
          }
          clearTextureAtlas() {
            this._core.clearTextureAtlas();
          }
          loadAddon(e3) {
            this._addonManager.loadAddon(this, e3);
          }
          static get strings() {
            return t2;
          }
          _verifyIntegers(...e3) {
            for (const t3 of e3) if (t3 === 1 / 0 || isNaN(t3) || t3 % 1 != 0) throw new Error("This API only accepts integers");
          }
          _verifyPositiveIntegers(...e3) {
            for (const t3 of e3) if (t3 && (t3 === 1 / 0 || isNaN(t3) || t3 % 1 != 0 || t3 < 0)) throw new Error("This API only accepts positive integers");
          }
        }
        e2.Terminal = d;
      })(), s;
    })()));
  }
});

// node_modules/.pnpm/@xterm+addon-fit@0.10.0_@xterm+xterm@5.5.0/node_modules/@xterm/addon-fit/lib/addon-fit.js
var require_addon_fit = __commonJS({
  "node_modules/.pnpm/@xterm+addon-fit@0.10.0_@xterm+xterm@5.5.0/node_modules/@xterm/addon-fit/lib/addon-fit.js"(exports, module2) {
    !(function(e, t) {
      "object" == typeof exports && "object" == typeof module2 ? module2.exports = t() : "function" == typeof define && define.amd ? define([], t) : "object" == typeof exports ? exports.FitAddon = t() : e.FitAddon = t();
    })(self, (() => (() => {
      "use strict";
      var e = {};
      return (() => {
        var t = e;
        Object.defineProperty(t, "__esModule", { value: true }), t.FitAddon = void 0, t.FitAddon = class {
          activate(e2) {
            this._terminal = e2;
          }
          dispose() {
          }
          fit() {
            const e2 = this.proposeDimensions();
            if (!e2 || !this._terminal || isNaN(e2.cols) || isNaN(e2.rows)) return;
            const t2 = this._terminal._core;
            this._terminal.rows === e2.rows && this._terminal.cols === e2.cols || (t2._renderService.clear(), this._terminal.resize(e2.cols, e2.rows));
          }
          proposeDimensions() {
            if (!this._terminal) return;
            if (!this._terminal.element || !this._terminal.element.parentElement) return;
            const e2 = this._terminal._core, t2 = e2._renderService.dimensions;
            if (0 === t2.css.cell.width || 0 === t2.css.cell.height) return;
            const r = 0 === this._terminal.options.scrollback ? 0 : e2.viewport.scrollBarWidth, i = window.getComputedStyle(this._terminal.element.parentElement), o = parseInt(i.getPropertyValue("height")), s = Math.max(0, parseInt(i.getPropertyValue("width"))), n = window.getComputedStyle(this._terminal.element), l = o - (parseInt(n.getPropertyValue("padding-top")) + parseInt(n.getPropertyValue("padding-bottom"))), a = s - (parseInt(n.getPropertyValue("padding-right")) + parseInt(n.getPropertyValue("padding-left"))) - r;
            return { cols: Math.max(2, Math.floor(a / t2.css.cell.width)), rows: Math.max(1, Math.floor(l / t2.css.cell.height)) };
          }
        };
      })(), e;
    })()));
  }
});

// src/client.ts
var client_exports = {};
__export(client_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(client_exports);

// src/client/mount.ts
var import_react10 = require("react");
var import_client = require("react-dom/client");

// src/client/app.tsx
var import_react9 = require("react");

// src/metrics.ts
var BUCKET_MS = {
  "10s": 1e4,
  "30s": 3e4,
  "1m": 6e4,
  "5m": 3e5,
  "15m": 9e5,
  "1h": 36e5
};
var THREE_H_MS = 3 * 36e5;
var DAY_MS = 24 * 36e5;
var WEEK_MS = 7 * DAY_MS;
var MONTH_MS = 31 * DAY_MS;
function formatSize(n, suffix) {
  if (n === void 0 || !Number.isFinite(n) || n < 0) return "\u2014";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let v = n;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  const shown = i === 0 ? String(Math.round(v)) : (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, "");
  return `${shown} ${units[i]}${suffix}`;
}
function formatBytes(n) {
  return formatSize(n, "");
}
function formatBps(n) {
  return formatSize(n, "/s");
}

// src/client/api.ts
async function jfetch(path, init) {
  const res = await fetch(`/server-deck/api${path}`, {
    headers: { "content-type": "application/json" },
    ...init
  });
  let body = null;
  try {
    body = await res.json();
  } catch {
  }
  if (!res.ok) {
    const msg = body?.error ?? `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return body;
}
function listHosts() {
  return jfetch("/hosts");
}
function createHost(input) {
  return jfetch("/hosts", { method: "POST", body: JSON.stringify(input) });
}
function updateHost(id, input) {
  return jfetch(`/hosts/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(input) });
}
function deleteHost(id) {
  return jfetch(`/hosts/${encodeURIComponent(id)}`, { method: "DELETE" });
}
function testHost(id) {
  return jfetch(`/hosts/${encodeURIComponent(id)}/test`, { method: "POST", body: "{}" });
}
function testUnsavedHost(input) {
  return jfetch("/hosts/test-unsaved", { method: "POST", body: JSON.stringify(input) });
}
function listSshKeys() {
  return jfetch("/ssh-keys");
}
function getStatuses(force = false) {
  return jfetch(`/status${force ? "?force=1" : ""}`);
}
function getAlerts() {
  return jfetch("/alerts");
}
function patchAlertConfig(patch) {
  return jfetch("/alerts/config", { method: "PATCH", body: JSON.stringify(patch) });
}
function getMetricSeries(q) {
  const params = new URLSearchParams({ range: q.range, bucket: q.bucket ?? "auto" });
  if (q.from !== void 0) params.set("from", String(q.from));
  if (q.to !== void 0) params.set("to", String(q.to));
  return jfetch(`/metrics?${params}`);
}
function getMetricsSettings() {
  return jfetch("/metrics/settings");
}
function patchMetricsSettings(patch) {
  return jfetch("/metrics/settings", { method: "PATCH", body: JSON.stringify(patch) });
}
function previewSshConfig() {
  return jfetch("/import-ssh-config", { method: "POST", body: JSON.stringify({ action: "preview" }) });
}
function confirmSshImport(selection) {
  return jfetch("/import-ssh-config", { method: "POST", body: JSON.stringify({ action: "confirm", ...selection }) });
}
function sftpList(hostId, path = "") {
  const q = path.length > 0 ? `?path=${encodeURIComponent(path)}` : "";
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/sftp/list${q}`);
}
function sftpRead(hostId, path) {
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/sftp/read?path=${encodeURIComponent(path)}`);
}
function sftpWrite(hostId, path, content) {
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/sftp/write`, {
    method: "PUT",
    body: JSON.stringify({ path, content })
  });
}
function sftpUpload(hostId, path, filename, base64) {
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/sftp/upload`, {
    method: "POST",
    body: JSON.stringify({ path, filename, base64 })
  });
}
function sftpDownloadUrl(hostId, path) {
  return `/server-deck/api/hosts/${encodeURIComponent(hostId)}/sftp/download?path=${encodeURIComponent(path)}`;
}
function sftpMkdir(hostId, path) {
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/sftp/mkdir`, {
    method: "POST",
    body: JSON.stringify({ path })
  });
}
function sftpRename(hostId, from, to) {
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/sftp/rename`, {
    method: "POST",
    body: JSON.stringify({ from, to })
  });
}
function sftpDelete(hostId, path) {
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/sftp?path=${encodeURIComponent(path)}`, {
    method: "DELETE"
  });
}
function inspectHost(hostId) {
  return jfetch(`/hosts/${encodeURIComponent(hostId)}/inspect`);
}
function listTunnels() {
  return jfetch("/tunnels");
}
function createTunnel(input) {
  return jfetch("/tunnels", { method: "POST", body: JSON.stringify(input) });
}
function startTunnel(tid) {
  return jfetch(`/tunnels/${encodeURIComponent(tid)}/start`, { method: "POST", body: "{}" });
}
function stopTunnel(tid) {
  return jfetch(`/tunnels/${encodeURIComponent(tid)}/stop`, { method: "POST", body: "{}" });
}
function deleteTunnel(tid) {
  return jfetch(`/tunnels/${encodeURIComponent(tid)}`, { method: "DELETE" });
}
function listSnippets() {
  return jfetch("/snippets");
}
function createSnippet(input) {
  return jfetch("/snippets", { method: "POST", body: JSON.stringify(input) });
}
function updateSnippet(sid, patch) {
  return jfetch(`/snippets/${encodeURIComponent(sid)}`, { method: "PATCH", body: JSON.stringify(patch) });
}
function deleteSnippet(sid) {
  return jfetch(`/snippets/${encodeURIComponent(sid)}`, { method: "DELETE" });
}
function batchExecSnippets(payload) {
  return jfetch("/snippets/batch-exec", { method: "POST", body: JSON.stringify(payload) });
}
function ptyUrl(hostId, cols, rows) {
  const q = new URLSearchParams({ host: hostId, cols: String(cols), rows: String(rows) });
  const globals = globalThis;
  const url = new URL(`server-deck/ws/pty?${q}`, globals.__DSH_TRANSPORT__?.streamBaseUrl ?? document.baseURI);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return url.href;
}

// src/client/badge-store.ts
var import_react = require("react");
var FALLBACK_USE_TAB_INFO = () => void 0;
function resolveNativeTabVisible(useTabInfo) {
  const hook = typeof useTabInfo === "function" ? useTabInfo : FALLBACK_USE_TAB_INFO;
  const info = hook();
  return info?.tab?.visible ?? true;
}
var DEFAULT_BADGE = {
  total: 0,
  online: 0,
  offline: 0,
  alertCount: 0
};
var current = DEFAULT_BADGE;
var listeners = /* @__PURE__ */ new Set();
function getDeckBadge() {
  return current;
}
function subscribeDeckBadge(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function publishDeckBadge(next) {
  if (current.total === next.total && current.online === next.online && current.offline === next.offline && current.alertCount === next.alertCount) {
    return;
  }
  current = next;
  for (const listener of listeners) {
    try {
      listener();
    } catch {
    }
  }
}
function NativeTitle() {
  const badge = (0, import_react.useSyncExternalStore)(subscribeDeckBadge, getDeckBadge, getDeckBadge);
  if (badge.offline > 0) {
    return (0, import_react.createElement)(
      "span",
      { className: "sd-nav-title" },
      "\u670D\u52A1\u5668",
      (0, import_react.createElement)("span", { className: "sd-nav-badge", title: `${String(badge.offline)} \u53F0\u79BB\u7EBF` }, String(badge.offline))
    );
  }
  if (badge.online > 0) {
    return (0, import_react.createElement)(
      "span",
      { className: "sd-nav-title" },
      "\u670D\u52A1\u5668",
      (0, import_react.createElement)("span", { className: "sd-nav-dot", title: `${String(badge.online)}/${String(badge.total)} \u5728\u7EBF` })
    );
  }
  return "\u670D\u52A1\u5668";
}

// src/client/config.ts
var WIDTH_KEY = "serverDeck.width";
var REFRESH_KEY = "serverDeck.refreshSec";
var RANGE_KEY = "serverDeck.trendRange";
var BUCKET_KEY = "serverDeck.trendBucket";
var PINNED_KEY = "serverDeck.pinnedHostIds";
var SORT_KEY = "serverDeck.sortBy";
var TERM_FONT_KEY = "serverDeck.termFontSize";
var TERM_THEME_KEY = "serverDeck.termTheme";
var NOTIFY_KEY = "serverDeck.alertNotify";
function loadPanelWidth() {
  const raw = globalThis.localStorage?.getItem(WIDTH_KEY);
  const n = Number(raw);
  return Number.isFinite(n) ? Math.min(760, Math.max(380, n)) : 480;
}
function savePanelWidth(width) {
  try {
    globalThis.localStorage?.setItem(WIDTH_KEY, String(Math.min(760, Math.max(380, Math.round(width)))));
  } catch {
  }
}
function loadRefreshSec() {
  const raw = globalThis.localStorage?.getItem(REFRESH_KEY);
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.min(120, n) : 15;
}
function saveRefreshSec(sec) {
  try {
    globalThis.localStorage?.setItem(REFRESH_KEY, String(Math.min(120, Math.max(0, Math.round(sec)))));
  } catch {
  }
}
var RANGE_PREFS = ["1h", "24h", "7d", "30d", "custom"];
function loadTrendRange() {
  const raw = globalThis.localStorage?.getItem(RANGE_KEY);
  if (raw === "3h") return "1h";
  if (raw === "today") return "24h";
  return RANGE_PREFS.includes(raw) ? raw : "1h";
}
function saveTrendRange(range) {
  try {
    globalThis.localStorage?.setItem(RANGE_KEY, range);
  } catch {
  }
}
var BUCKET_PREFS = ["auto", "10s", "30s", "1m", "5m", "15m", "1h"];
function loadTrendBucket() {
  const raw = globalThis.localStorage?.getItem(BUCKET_KEY);
  return BUCKET_PREFS.includes(raw ?? "") ? raw : "auto";
}
function saveTrendBucket(bucket) {
  try {
    globalThis.localStorage?.setItem(BUCKET_KEY, bucket);
  } catch {
  }
}
function loadPinnedHostIds() {
  try {
    const raw = globalThis.localStorage?.getItem(PINNED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((v) => typeof v === "string" && v.length > 0))];
  } catch {
    return [];
  }
}
function savePinnedHostIds(ids) {
  try {
    globalThis.localStorage?.setItem(PINNED_KEY, JSON.stringify([...new Set(ids)]));
  } catch {
  }
}
var SORT_MODES = ["default", "offline", "cpu", "name"];
function loadHostSort() {
  const raw = globalThis.localStorage?.getItem(SORT_KEY);
  return SORT_MODES.includes(raw) ? raw : "default";
}
function saveHostSort(mode) {
  try {
    globalThis.localStorage?.setItem(SORT_KEY, mode);
  } catch {
  }
}
var MIN_TERM_FONT_SIZE = 10;
var MAX_TERM_FONT_SIZE = 22;
function clampTermFontSize(n) {
  if (!Number.isFinite(n)) return 13;
  return Math.min(MAX_TERM_FONT_SIZE, Math.max(MIN_TERM_FONT_SIZE, Math.round(n)));
}
function loadTermFontSize() {
  const raw = globalThis.localStorage?.getItem(TERM_FONT_KEY);
  const n = Number(raw);
  return raw !== null && raw !== "" && Number.isFinite(n) ? clampTermFontSize(n) : 13;
}
function saveTermFontSize(size) {
  try {
    globalThis.localStorage?.setItem(TERM_FONT_KEY, String(clampTermFontSize(size)));
  } catch {
  }
}
function loadTermTheme() {
  const raw = globalThis.localStorage?.getItem(TERM_THEME_KEY);
  return raw === "light" ? "light" : "dark";
}
function saveTermTheme(mode) {
  try {
    globalThis.localStorage?.setItem(TERM_THEME_KEY, mode);
  } catch {
  }
}
function loadAlertNotify() {
  try {
    return globalThis.localStorage?.getItem(NOTIFY_KEY) === "1";
  } catch {
    return false;
  }
}
function saveAlertNotify(enabled) {
  try {
    globalThis.localStorage?.setItem(NOTIFY_KEY, enabled ? "1" : "0");
  } catch {
  }
}

// src/client/deck-helpers.ts
function collectAllTags(hosts) {
  const seen = /* @__PURE__ */ new Set();
  for (const h of hosts) {
    for (const tag of h.tags ?? []) {
      const trimmed = tag.trim();
      if (trimmed.length > 0) seen.add(trimmed);
    }
  }
  return [...seen].sort((a, b) => a.localeCompare(b, "zh-Hans-CN"));
}
function togglePinId(pinned, hostId) {
  if (pinned.includes(hostId)) return pinned.filter((id) => id !== hostId);
  return [...pinned, hostId];
}
function matchesHostFilter(host, query, activeTag) {
  if (activeTag !== null && activeTag.length > 0) {
    const tags = host.tags ?? [];
    if (!tags.includes(activeTag)) return false;
  }
  const q = query.trim().toLowerCase();
  if (q.length === 0) return true;
  const fields = [
    host.name,
    host.host,
    host.username,
    host.notes ?? "",
    ...host.tags ?? []
  ];
  return fields.some((value) => value.toLowerCase().includes(q));
}
function offlineRank(status) {
  switch (status?.state) {
    case "offline":
      return 0;
    case "probing":
      return 1;
    case "unknown":
    case void 0:
      return 2;
    case "online":
      return 3;
  }
}
function filterAndSortHosts(hosts, statuses, options) {
  const pinnedSet = new Set(options.pinnedIds);
  const indexMap = /* @__PURE__ */ new Map();
  hosts.forEach((h, i) => indexMap.set(h.id, i));
  const filtered = hosts.filter((h) => matchesHostFilter(h, options.query, options.tag));
  return filtered.sort((a, b) => {
    const pinA = pinnedSet.has(a.id) ? 0 : 1;
    const pinB = pinnedSet.has(b.id) ? 0 : 1;
    if (pinA !== pinB) return pinA - pinB;
    if (options.sort === "offline") {
      const diff = offlineRank(statuses[a.id]) - offlineRank(statuses[b.id]);
      if (diff !== 0) return diff;
    } else if (options.sort === "cpu") {
      const cpuA = statuses[a.id]?.cpuPercent ?? -1;
      const cpuB = statuses[b.id]?.cpuPercent ?? -1;
      if (cpuA !== cpuB) return cpuB - cpuA;
    } else if (options.sort === "name") {
      const cmp = a.name.localeCompare(b.name, "zh-Hans-CN");
      if (cmp !== 0) return cmp;
    }
    return (indexMap.get(a.id) ?? 0) - (indexMap.get(b.id) ?? 0);
  });
}
function summarizeHostCounts(hosts, statuses) {
  let online = 0;
  let offline = 0;
  let other = 0;
  for (const h of hosts) {
    const st = statuses[h.id]?.state;
    if (st === "online") online += 1;
    else if (st === "offline") offline += 1;
    else other += 1;
  }
  return { total: hosts.length, online, offline, other };
}
function compactSize(bytes, unitIndex) {
  const value = bytes / 1024 ** unitIndex;
  if (unitIndex === 0) return String(Math.round(value));
  return (Math.round(value * 10) / 10).toFixed(1).replace(/\.0$/, "");
}
var SHORT_UNITS = ["B", "K", "M", "G", "T"];
function formatCapacityPair(usedBytes, totalBytes) {
  if (usedBytes === void 0 || totalBytes === void 0 || !Number.isFinite(usedBytes) || !Number.isFinite(totalBytes) || totalBytes <= 0 || usedBytes < 0) {
    return null;
  }
  let unit = 0;
  let scaled = totalBytes;
  while (scaled >= 1024 && unit < SHORT_UNITS.length - 1) {
    scaled /= 1024;
    unit += 1;
  }
  const uStr = compactSize(usedBytes, unit);
  const tStr = compactSize(totalBytes, unit);
  return `${uStr}/${tStr}${SHORT_UNITS[unit]}`;
}
function formatMeterValue(percent, usedBytes, totalBytes) {
  if (percent === void 0) return "\u2014";
  const pct = `${String(Math.round(percent))}%`;
  const cap = formatCapacityPair(usedBytes, totalBytes);
  return cap !== null ? `${pct} \xB7 ${cap}` : pct;
}
function normalizePosixPath(raw) {
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed === "~") return ".";
  const isAbs = trimmed.startsWith("/");
  const parts = trimmed.split("/");
  const out = [];
  for (const part of parts) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      if (out.length > 0 && out[out.length - 1] !== "..") {
        out.pop();
      } else if (!isAbs) {
        out.push("..");
      }
    } else {
      out.push(part);
    }
  }
  if (isAbs) return `/${out.join("/")}`;
  return out.length > 0 ? out.join("/") : ".";
}
function joinPosixPath(dir, name2) {
  const cleanName = name2.replace(/^\/+|\/+$/g, "");
  if (cleanName.length === 0) return normalizePosixPath(dir);
  const base = normalizePosixPath(dir);
  if (base === "/") return `/${cleanName}`;
  if (base === ".") return cleanName;
  return `${base}/${cleanName}`;
}
function parentPosixPath(path) {
  const norm = normalizePosixPath(path);
  if (norm === "/" || norm === ".") return norm;
  const idx = norm.lastIndexOf("/");
  if (idx < 0) return ".";
  if (idx === 0) return "/";
  return norm.slice(0, idx);
}
function splitPathCrumbs(path) {
  const norm = normalizePosixPath(path);
  if (norm === "/") return [{ label: "/", path: "/" }];
  const isAbs = norm.startsWith("/");
  const segments = norm.split("/").filter(Boolean);
  const crumbs = [];
  if (isAbs) crumbs.push({ label: "/", path: "/" });
  let acc = isAbs ? "" : "";
  for (const seg of segments) {
    acc = isAbs ? `${acc}/${seg}` : acc.length > 0 ? `${acc}/${seg}` : seg;
    crumbs.push({ label: seg, path: acc });
  }
  return crumbs.length > 0 ? crumbs : [{ label: "~", path: "." }];
}
function sortSftpEntries(entries) {
  return [...entries].sort((a, b) => {
    const dirA = a.kind === "dir" ? 0 : 1;
    const dirB = b.kind === "dir" ? 0 : 1;
    if (dirA !== dirB) return dirA - dirB;
    return a.name.localeCompare(b.name, void 0, { sensitivity: "base" });
  });
}
function formatRemoteMtime(mtime) {
  if (mtime === void 0 || !Number.isFinite(mtime) || mtime <= 0) return "\u2014";
  const ms = mtime < 1e12 ? mtime * 1e3 : mtime;
  const d = new Date(ms);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 32768;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}
function getAlertTimestamp(ev) {
  return Number.isFinite(ev.timestamp) ? ev.timestamp : 0;
}
function getAlertKey(ev) {
  if (ev.id.length > 0) return ev.id;
  return `${ev.kind}:${ev.hostId}:${String(getAlertTimestamp(ev))}:${ev.message}`;
}
function formatAlertBannerText(ev) {
  const msg = ev.message.trim();
  const host = ev.hostName.trim();
  if (host.length === 0 || msg.startsWith(host)) return msg;
  return `${host}: ${msg}`;
}
function formatAlertDetailBody(ev) {
  const msg = ev.message.trim();
  const host = ev.hostName.trim();
  if (host.length > 0 && msg.startsWith(host)) {
    const rest = msg.slice(host.length).replace(/^[\s:：·\-]+/, "");
    if (rest.length > 0) return rest;
  }
  return msg;
}
function resolveSparklineBucketMs(bucketUsedMs, collectIntervalSec) {
  const collectMs = typeof collectIntervalSec === "number" && Number.isFinite(collectIntervalSec) && collectIntervalSec > 0 ? collectIntervalSec * 1e3 : 1e4;
  return Math.max(bucketUsedMs, collectMs);
}

// src/client/icons.tsx
var import_jsx_runtime = require("react/jsx-runtime");
function Svg(props) {
  const s = props.size ?? 14;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "svg",
    {
      width: s,
      height: s,
      viewBox: "0 0 16 16",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      className: props.className ? `sd-ico ${props.className}` : "sd-ico",
      children: props.children
    }
  );
}
function IconTerminal(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Svg, { ...p, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "1.5", y: "2.5", width: "13", height: "11", rx: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4.5 6.2 7 8.2 4.5 10.2" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8.5 10.2h3" })
  ] });
}
function IconFolder(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M1.8 4.2a1.4 1.4 0 0 1 1.4-1.4h3l1.4 1.6h5.2a1.4 1.4 0 0 1 1.4 1.4v6.2a1.4 1.4 0 0 1-1.4 1.4H3.2a1.4 1.4 0 0 1-1.4-1.4V4.2Z" }) });
}
function IconFolderPlus(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Svg, { ...p, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M1.8 4.2a1.4 1.4 0 0 1 1.4-1.4h3l1.4 1.6h5.2a1.4 1.4 0 0 1 1.4 1.4v6.2a1.4 1.4 0 0 1-1.4 1.4H3.2a1.4 1.4 0 0 1-1.4-1.4V4.2Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 7v4M6 9h4" })
  ] });
}
function IconFile(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Svg, { ...p, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3.5 2.2h6l3 3v8.6a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9.5 2.2v3h3" })
  ] });
}
function IconSymlink(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Svg, { ...p, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3.5 2.2h6l3 3v8.6a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6 10.5 10 6.5M7.2 6.5H10v2.8" })
  ] });
}
function IconActivity(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M1.5 8.5h2.6l1.7-4.5 2.5 8 1.8-4.5 1.3 1H14.5" }) });
}
function IconTunnel(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Svg, { ...p, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6.4 9.6 9.6 6.4" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7.5 4.8 9.2 3.1a2.6 2.6 0 0 1 3.7 3.7l-1.7 1.7" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8.5 11.2 6.8 12.9a2.6 2.6 0 0 1-3.7-3.7l1.7-1.7" })
  ] });
}
function IconSnippet(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8.8 1.8 3.5 9h4.1l-.4 5.2L12.5 7H8.4l.4-5.2Z" }) });
}
function IconTrend(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Svg, { ...p, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2 12.8h12" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2.5 10.2 6 6.8l2.8 2.4 4.7-5.4" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10.5 3.8h3v3" })
  ] });
}
function IconRefresh(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Svg, { ...p, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13.5 8a5.5 5.5 0 1 1-1.4-3.7" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13.5 2.5v2.8h-2.8" })
  ] });
}
function IconImport(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Svg, { ...p, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 2.2v7.6M5.2 7.2 8 10l2.8-2.8" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2.5 11.2v1.6a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-1.6" })
  ] });
}
function IconUpload(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Svg, { ...p, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 10.2V2.6M5.2 5.4 8 2.6l2.8 2.8" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2.5 11.2v1.6a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-1.6" })
  ] });
}
function IconDownload(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconImport, { ...p });
}
function IconPlus(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 3v10M3 8h10" }) });
}
function IconEdit(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M11.4 2.4a1.5 1.5 0 0 1 2.2 2.2L6 12.2l-3.2.9.9-3.2 7.7-7.5Z" }) });
}
function IconTrash(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Svg, { ...p, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2.8 4.2h10.4M6 4.2V2.8a.8.8 0 0 1 .8-.8h2.4a.8.8 0 0 1 .8.8v1.4" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4.2 4.2l.6 8.8a1 1 0 0 0 1 .9h4.4a1 1 0 0 0 1-.9l.6-8.8" })
  ] });
}
function IconPin(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "path",
    {
      d: "M8 2.1l1.8 3.6 4 .6-2.9 2.8.7 4L8 11.2l-3.6 1.9.7-4-2.9-2.8 4-.6L8 2.1Z",
      fill: p.filled ? "currentColor" : "none"
    }
  ) });
}
function IconSearch(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Svg, { ...p, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "7.1", cy: "7.1", r: "4.6" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m10.6 10.6 3.1 3.1" })
  ] });
}
function IconCopy(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Svg, { ...p, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "5.2", y: "5.2", width: "8.2", height: "8.2", rx: "1.4" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10.8 5.2V3.6a1.2 1.2 0 0 0-1.2-1.2H3.6a1.2 1.2 0 0 0-1.2 1.2v6a1.2 1.2 0 0 0 1.2 1.2h1.6" })
  ] });
}
function IconCheck(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m3.2 8.4 3.1 3.1 6.5-6.8" }) });
}
function IconReconnect(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Svg, { ...p, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2.8 6.5a5.5 5.5 0 0 1 9.5-2.1" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12.8 2.2v2.6h-2.6" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13.2 9.5a5.5 5.5 0 0 1-9.5 2.1" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3.2 13.8v-2.6h2.6" })
  ] });
}
function IconClose(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m4 4 8 8M12 4l-8 8" }) });
}
function IconAlert(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Svg, { ...p, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 2.2a3.8 3.8 0 0 0-3.8 3.8v2.4L2.8 10.8h10.4l-1.4-2.4V6A3.8 3.8 0 0 0 8 2.2Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6.6 12.6a1.5 1.5 0 0 0 2.8 0" })
  ] });
}
function IconBack(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10.5 3.5 6 8l4.5 4.5" }) });
}
function IconPlay(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4.5 3.2 12.6 8l-8.1 4.8V3.2Z", fill: p.filled ? "currentColor" : "none" }) });
}
function IconPause(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5.5 3.2v9.6M10.5 3.2v9.6" }) });
}
function IconStop(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "3.5", y: "3.5", width: "9", height: "9", rx: "1.4", fill: p.filled ? "currentColor" : "none" }) });
}
function IconSun(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Svg, { ...p, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "8", cy: "8", r: "2.8" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.6 3.6l1 1M11.4 11.4l1 1M12.4 3.6l-1 1M4.6 11.4l-1 1" })
  ] });
}
function IconMoon(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12.8 9.8A5.2 5.2 0 1 1 6.2 3.2a4.2 4.2 0 0 0 6.6 6.6Z" }) });
}
function IconClear(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 4.5h10M5.2 8h5.6M6.8 11.5h2.4" }) });
}
function IconChevron(p) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: p.open ? "m4 6 4 4 4-4" : "m6 4 4 4-4 4" }) });
}

// src/client/import-view.tsx
var import_react2 = require("react");
var import_jsx_runtime2 = require("react/jsx-runtime");
var canSelect = (action) => action === "create" || action === "update";
var actionText = { create: "\u65B0\u589E", update: "\u8865\u5173\u8054", skip: "\u8DF3\u8FC7", invalid: "\u4E0D\u53EF\u5BFC\u5165" };
function ImportView(props) {
  const [preview, setPreview] = (0, import_react2.useState)(null);
  const [selected, setSelected] = (0, import_react2.useState)(/* @__PURE__ */ new Set());
  const [busy, setBusy] = (0, import_react2.useState)("preview");
  const [error, setError] = (0, import_react2.useState)(null);
  const [needsPreview, setNeedsPreview] = (0, import_react2.useState)(false);
  const [result, setResult] = (0, import_react2.useState)(null);
  const lock = (0, import_react2.useRef)(false);
  const mounted = (0, import_react2.useRef)(false);
  const detect = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy("preview");
    setError(null);
    setResult(null);
    setPreview(null);
    try {
      const value = await previewSshConfig();
      if (!mounted.current) return;
      setPreview(value);
      setSelected(new Set(value.candidates.filter((row) => canSelect(row.action)).map((row) => row.id)));
      setNeedsPreview(false);
    } catch (value) {
      if (mounted.current) setError(value instanceof Error ? value.message : String(value));
    } finally {
      lock.current = false;
      if (mounted.current) setBusy(null);
    }
  };
  (0, import_react2.useEffect)(() => {
    mounted.current = true;
    void detect();
    return () => {
      mounted.current = false;
    };
  }, []);
  const rows = preview?.candidates ?? [];
  const byId = new Map(rows.map((row) => [row.id, row]));
  const included = /* @__PURE__ */ new Set();
  const include = (id) => {
    if (included.has(id)) return;
    included.add(id);
    for (const dependency of byId.get(id)?.dependencies ?? []) include(dependency);
  };
  for (const id of selected) include(id);
  const creates = rows.filter((row) => included.has(row.id) && row.action === "create").length;
  const updates = rows.filter((row) => included.has(row.id) && row.action === "update").length;
  const automatic = rows.filter((row) => included.has(row.id) && !selected.has(row.id) && canSelect(row.action)).length;
  const confirm2 = async () => {
    if (lock.current || !preview || needsPreview || selected.size === 0 || result) return;
    lock.current = true;
    setBusy("confirm");
    setError(null);
    try {
      const value = await confirmSshImport({ fingerprint: preview.fingerprint, selectedIds: [...selected] });
      if (!mounted.current) return;
      setResult(value);
      props.onImported();
    } catch (value) {
      if (mounted.current) {
        setError(value instanceof Error ? value.message : String(value));
        setNeedsPreview(true);
      }
    } finally {
      lock.current = false;
      if (mounted.current) setBusy(null);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "sd-body sd-import", "aria-busy": busy !== null, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "sd-import-intro", children: "\u5148\u68C0\u6D4B SSH \u914D\u7F6E\u5E76\u9009\u62E9\u4E3B\u673A\uFF0C\u786E\u8BA4\u540E\u5199\u5165\u53F0\u8D26\u3002\u5FC5\u9700\u8DF3\u677F\u4F1A\u81EA\u52A8\u5305\u542B\u3002" }),
    busy === "preview" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "sd-hint", role: "status", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { className: "sd-spin" }),
      " \u6B63\u5728\u53EA\u8BFB\u68C0\u6D4B\u2026"
    ] }) : null,
    error ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "sd-msg err", role: "alert", children: error }) : null,
    result ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: `sd-msg ${result.error ? "err" : "ok"}`, role: "status", children: [
      result.error ? "\u5BFC\u5165\u672A\u5168\u90E8\u5B8C\u6210" : "\u5BFC\u5165\u5B8C\u6210",
      "\uFF1A\u65B0\u589E ",
      result.createdCount,
      " \u53F0\uFF0C\u66F4\u65B0\u8DF3\u677F\u5173\u8054 ",
      result.updatedCount,
      " \u53F0\uFF0C\u8DF3\u8FC7 ",
      result.skippedCount,
      " \u6761\u3002",
      result.includedDependencies > 0 ? ` \u5DF2\u81EA\u52A8\u5305\u542B ${result.includedDependencies} \u4E2A\u8DF3\u677F\u4F9D\u8D56\u3002` : "",
      result.error ? ` ${result.error}` : ""
    ] }) : null,
    preview && !result ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
      preview.warnings.map((warning) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "sd-hint", children: warning }, warning)),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "sd-import-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          "\u68C0\u6D4B\u5230 ",
          rows.length,
          " \u6761"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "sd-btn", disabled: busy !== null || needsPreview, onClick: () => setSelected(new Set(rows.filter((row) => canSelect(row.action)).map((row) => row.id))), children: "\u5168\u9009\u6709\u6548\u9879" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "sd-btn", disabled: busy !== null || needsPreview, onClick: () => setSelected(/* @__PURE__ */ new Set()), children: "\u53D6\u6D88\u5168\u9009" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "sd-import-list", children: [
        rows.map((row) => {
          const required = included.has(row.id) && !selected.has(row.id);
          const writable = canSelect(row.action);
          return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: `sd-import-item ${row.action === "invalid" ? "invalid" : ""}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "input",
              {
                type: "checkbox",
                "aria-label": row.name,
                checked: included.has(row.id),
                disabled: !writable || required || busy !== null || needsPreview,
                onChange: (event) => setSelected((old) => {
                  const next = new Set(old);
                  if (event.target.checked) next.add(row.id);
                  else next.delete(row.id);
                  return next;
                })
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "sd-import-detail", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "sd-import-name", children: [
                row.name,
                " ",
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "sd-tag", children: actionText[row.action] }),
                required ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "sd-tag", children: "\u81EA\u52A8\u5305\u542B" }) : null
              ] }),
              row.host ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                row.username || "\u7F3A\u5C11\u7528\u6237\u540D",
                "@",
                row.host,
                ":",
                row.port
              ] }) : null,
              row.aliases.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                "\u522B\u540D\uFF1A",
                row.aliases.join("\u3001")
              ] }) : null,
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: row.reason }),
              row.proxyJump ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                "ProxyJump\uFF1A",
                row.proxyJump
              ] }) : null,
              row.dependencies.length ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                "\u4F9D\u8D56\uFF1A",
                row.dependencies.map((id) => byId.get(id)?.name ?? id).join("\u3001")
              ] }) : null
            ] })
          ] }, row.id);
        }),
        rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "sd-hint", children: "\u6CA1\u6709\u68C0\u6D4B\u5230 Host \u6761\u76EE\u3002" }) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "sd-import-summary", "aria-live": "polite", children: [
        "\u5C06\u65B0\u589E ",
        creates,
        " \u53F0\uFF0C\u66F4\u65B0\u8DF3\u677F\u5173\u8054 ",
        updates,
        " \u53F0",
        automatic > 0 ? `\uFF08\u81EA\u52A8\u5305\u542B ${automatic} \u4E2A\u4F9D\u8D56\uFF09` : "",
        "\u3002"
      ] })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "sd-import-actions", children: [
      !result ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "sd-btn primary", disabled: busy !== null || !preview || needsPreview || creates + updates === 0, onClick: () => void confirm2(), children: busy === "confirm" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { className: "sd-spin" }),
        " \u5BFC\u5165\u4E2D\u2026"
      ] }) : "\u786E\u8BA4\u5BFC\u5165" }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "sd-btn", disabled: busy !== null, onClick: () => void detect(), children: "\u91CD\u65B0\u68C0\u6D4B" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "sd-btn", disabled: busy === "confirm", onClick: props.onCancel, children: result ? "\u8FD4\u56DE\u670D\u52A1\u5668" : "\u53D6\u6D88" })
    ] })
  ] });
}

// src/client/inspect-view.tsx
var import_react4 = require("react");

// src/client/sparkline.tsx
var import_react3 = require("react");
var import_jsx_runtime3 = require("react/jsx-runtime");
function valueClass(v) {
  if (v === void 0) return "";
  return v >= 85 ? "bad" : v >= 60 ? "warn" : "";
}
var STROKE_VARS = {
  "": "var(--sd-ok, #1f883d)",
  warn: "var(--sd-warn, #b26a00)",
  bad: "var(--sd-danger, #cf222e)"
};
var LOGICAL_W = 240;
var PAD = 3;
function pad2(n) {
  return String(n).padStart(2, "0");
}
function fmtTipTime(t, from) {
  const d = new Date(t);
  const hm = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  if (new Date(from).getDate() !== d.getDate() || new Date(from).getMonth() !== d.getMonth()) {
    return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${hm}`;
  }
  return hm;
}
function findNearestPoint(sortedPoints, targetT) {
  const n = sortedPoints.length;
  if (n === 0) return void 0;
  if (n === 1) return sortedPoints[0];
  if (targetT <= sortedPoints[0].t) return sortedPoints[0];
  if (targetT >= sortedPoints[n - 1].t) return sortedPoints[n - 1];
  let lo = 0;
  let hi = n - 1;
  while (lo <= hi) {
    const mid = lo + hi >> 1;
    const mt = sortedPoints[mid].t;
    if (mt === targetT) return sortedPoints[mid];
    if (mt < targetT) lo = mid + 1;
    else hi = mid - 1;
  }
  const left = sortedPoints[hi];
  const right = sortedPoints[lo];
  return Math.abs(targetT - left.t) <= Math.abs(right.t - targetT) ? left : right;
}
function computeTooltipAnchor(xFrac) {
  const clamped = Math.min(1, Math.max(0, xFrac));
  if (clamped >= 0.65) {
    return { right: `${((1 - clamped) * 100).toFixed(2)}%`, transform: "translateX(-6px)" };
  }
  if (clamped <= 0.35) {
    return { left: `${(clamped * 100).toFixed(2)}%`, transform: "translateX(6px)" };
  }
  return { left: `${(clamped * 100).toFixed(2)}%`, transform: "translateX(-50%)" };
}
function buildPercentPath(points, field, from, to, bucketMs, height) {
  const span = Math.max(1, to - from);
  const gapMs = bucketMs * 2.5;
  const x = (t) => (t - from) / span * LOGICAL_W;
  const y = (v) => height - PAD - Math.min(100, Math.max(0, v)) / 100 * (height - PAD * 2);
  let d = "";
  let prevT;
  let latest;
  const valid = [];
  for (const p of points) {
    const v = p[field];
    if (!p.online || v === void 0) {
      prevT = void 0;
      continue;
    }
    valid.push({ t: p.t, v });
    latest = v;
    const cmd = prevT !== void 0 && p.t - prevT <= gapMs ? "L" : "M";
    d += `${cmd}${x(p.t).toFixed(1)},${y(v).toFixed(1)} `;
    prevT = p.t;
  }
  return { d, latest, valid };
}
function Sparkline(props) {
  const H = props.height ?? 44;
  const span = Math.max(1, props.to - props.from);
  const [localHoverT, setLocalHoverT] = (0, import_react3.useState)(null);
  const isControlled = props.onHoverChange !== void 0;
  const activeT = isControlled ? props.linkedHoverT ?? null : localHoverT;
  const { d, latest, valid } = (0, import_react3.useMemo)(
    () => buildPercentPath(props.points, props.field, props.from, props.to, props.bucketMs, H),
    [props.points, props.field, props.from, props.to, props.bucketMs, H]
  );
  const y = (v) => H - PAD - Math.min(100, Math.max(0, v)) / 100 * (H - PAD * 2);
  const color = STROKE_VARS[valueClass(latest)];
  const gridY = [y(0), y(50), y(100)];
  const hover = (0, import_react3.useMemo)(() => {
    if (activeT === null) return null;
    const best = findNearestPoint(valid, activeT);
    if (best === void 0) return null;
    const xFrac = Math.min(1, Math.max(0, (best.t - props.from) / span));
    return { xFrac, t: best.t, v: best.v };
  }, [activeT, valid, props.from, span]);
  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!(rect.width > 0)) return;
    const frac = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const targetT = props.from + frac * span;
    const best = findNearestPoint(valid, targetT);
    const nextT = best?.t ?? targetT;
    if (isControlled) props.onHoverChange?.(nextT);
    else setLocalHoverT(nextT);
  };
  const onLeave = () => {
    if (isControlled) props.onHoverChange?.(null);
    else setLocalHoverT(null);
  };
  const hx = hover !== null ? hover.xFrac * LOGICAL_W : 0;
  const tipStyle = hover !== null ? computeTooltipAnchor(hover.xFrac) : void 0;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sd-spark-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "svg",
      {
        className: "sd-spark",
        viewBox: `0 0 ${LOGICAL_W} ${H}`,
        preserveAspectRatio: "none",
        style: { height: H },
        role: "img",
        "aria-label": `${props.field} trend`,
        onMouseMove: onMove,
        onMouseLeave: onLeave,
        children: [
          props.grid === true ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("g", { children: gridY.map((gy) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "line",
            {
              x1: 0,
              x2: LOGICAL_W,
              y1: gy,
              y2: gy,
              stroke: "var(--sd-border, rgba(128,128,128,.2))",
              strokeWidth: 1,
              vectorEffect: "non-scaling-stroke"
            },
            gy
          )) }) : null,
          d.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "path",
            {
              d,
              fill: "none",
              stroke: color,
              strokeWidth: 1.6,
              vectorEffect: "non-scaling-stroke",
              strokeLinejoin: "round",
              strokeLinecap: "round"
            }
          ) : null,
          hover !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("g", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "line",
              {
                x1: hx,
                x2: hx,
                y1: 0,
                y2: H,
                stroke: "var(--sd-crosshair, rgba(128,128,128,.55))",
                strokeWidth: 1,
                vectorEffect: "non-scaling-stroke"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "circle",
              {
                cx: hx,
                cy: y(hover.v),
                r: 2.8,
                fill: STROKE_VARS[valueClass(hover.v)],
                stroke: "var(--sd-surface-elevated, #fff)",
                strokeWidth: 1
              }
            )
          ] }) : null
        ]
      }
    ),
    hover !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sd-spark-tip", style: tipStyle, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("b", { children: fmtTipTime(hover.t, props.from) }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: `${String(Math.round(hover.v * 10) / 10)}%` })
    ] }) : null
  ] });
}
function buildNetPaths(points, from, to, bucketMs, height) {
  const span = Math.max(1, to - from);
  const gapMs = bucketMs * 2.5;
  const valid = [];
  let maxVal = 0;
  for (const p of points) {
    if (!p.online) continue;
    if (p.netRxBps === void 0 && p.netTxBps === void 0) continue;
    valid.push({ t: p.t, rx: p.netRxBps, tx: p.netTxBps });
    if (p.netRxBps !== void 0 && p.netRxBps > maxVal) maxVal = p.netRxBps;
    if (p.netTxBps !== void 0 && p.netTxBps > maxVal) maxVal = p.netTxBps;
  }
  const maxBps = Math.max(1024, maxVal * 1.1);
  const x = (t) => (t - from) / span * LOGICAL_W;
  const y = (v) => height - PAD - Math.min(maxBps, Math.max(0, v)) / maxBps * (height - PAD * 2);
  let rxPath = "";
  let txPath = "";
  let prevRxT;
  let prevTxT;
  for (const p of points) {
    if (!p.online) {
      prevRxT = void 0;
      prevTxT = void 0;
      continue;
    }
    if (p.netRxBps !== void 0) {
      const cmd = prevRxT !== void 0 && p.t - prevRxT <= gapMs ? "L" : "M";
      rxPath += `${cmd}${x(p.t).toFixed(1)},${y(p.netRxBps).toFixed(1)} `;
      prevRxT = p.t;
    } else {
      prevRxT = void 0;
    }
    if (p.netTxBps !== void 0) {
      const cmd = prevTxT !== void 0 && p.t - prevTxT <= gapMs ? "L" : "M";
      txPath += `${cmd}${x(p.t).toFixed(1)},${y(p.netTxBps).toFixed(1)} `;
      prevTxT = p.t;
    } else {
      prevTxT = void 0;
    }
  }
  return { rxPath, txPath, maxBps, valid };
}
function NetSparkline(props) {
  const H = props.height ?? 44;
  const span = Math.max(1, props.to - props.from);
  const [localHoverT, setLocalHoverT] = (0, import_react3.useState)(null);
  const isControlled = props.onHoverChange !== void 0;
  const activeT = isControlled ? props.linkedHoverT ?? null : localHoverT;
  const { rxPath, txPath, maxBps, valid } = (0, import_react3.useMemo)(
    () => buildNetPaths(props.points, props.from, props.to, props.bucketMs, H),
    [props.points, props.from, props.to, props.bucketMs, H]
  );
  const y = (v) => H - PAD - Math.min(maxBps, Math.max(0, v)) / maxBps * (H - PAD * 2);
  const gridY = [y(0), y(maxBps / 2), y(maxBps)];
  const hover = (0, import_react3.useMemo)(() => {
    if (activeT === null) return null;
    const best = findNearestPoint(valid, activeT);
    if (best === void 0) return null;
    const xFrac = Math.min(1, Math.max(0, (best.t - props.from) / span));
    return { xFrac, t: best.t, rx: best.rx, tx: best.tx };
  }, [activeT, valid, props.from, span]);
  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!(rect.width > 0)) return;
    const frac = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const targetT = props.from + frac * span;
    const best = findNearestPoint(valid, targetT);
    const nextT = best?.t ?? targetT;
    if (isControlled) props.onHoverChange?.(nextT);
    else setLocalHoverT(nextT);
  };
  const onLeave = () => {
    if (isControlled) props.onHoverChange?.(null);
    else setLocalHoverT(null);
  };
  const hx = hover !== null ? hover.xFrac * LOGICAL_W : 0;
  const tipStyle = hover !== null ? computeTooltipAnchor(hover.xFrac) : void 0;
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sd-spark-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "svg",
      {
        className: "sd-spark",
        viewBox: `0 0 ${LOGICAL_W} ${H}`,
        preserveAspectRatio: "none",
        style: { height: H },
        role: "img",
        "aria-label": "network trend",
        onMouseMove: onMove,
        onMouseLeave: onLeave,
        children: [
          props.grid === true ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("g", { children: gridY.map((gy) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "line",
            {
              x1: 0,
              x2: LOGICAL_W,
              y1: gy,
              y2: gy,
              stroke: "var(--sd-border, rgba(128,128,128,.2))",
              strokeWidth: 1,
              vectorEffect: "non-scaling-stroke"
            },
            gy
          )) }) : null,
          rxPath.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "path",
            {
              d: rxPath,
              fill: "none",
              stroke: "var(--sd-net-rx, #0969da)",
              strokeWidth: 1.6,
              vectorEffect: "non-scaling-stroke",
              strokeLinejoin: "round",
              strokeLinecap: "round"
            }
          ) : null,
          txPath.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            "path",
            {
              d: txPath,
              fill: "none",
              stroke: "var(--sd-net-tx, #bf8700)",
              strokeWidth: 1.4,
              strokeDasharray: "3 2",
              vectorEffect: "non-scaling-stroke",
              strokeLinejoin: "round",
              strokeLinecap: "round"
            }
          ) : null,
          hover !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("g", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "line",
              {
                x1: hx,
                x2: hx,
                y1: 0,
                y2: H,
                stroke: "var(--sd-crosshair, rgba(128,128,128,.55))",
                strokeWidth: 1,
                vectorEffect: "non-scaling-stroke"
              }
            ),
            hover.rx !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "circle",
              {
                cx: hx,
                cy: y(hover.rx),
                r: 2.6,
                fill: "var(--sd-net-rx, #0969da)",
                stroke: "var(--sd-surface-elevated, #fff)",
                strokeWidth: 1
              }
            ) : null,
            hover.tx !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "circle",
              {
                cx: hx,
                cy: y(hover.tx),
                r: 2.6,
                fill: "var(--sd-net-tx, #bf8700)",
                stroke: "var(--sd-surface-elevated, #fff)",
                strokeWidth: 1
              }
            ) : null
          ] }) : null
        ]
      }
    ),
    hover !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "sd-spark-tip", style: tipStyle, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("b", { children: fmtTipTime(hover.t, props.from) }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { color: "var(--sd-net-rx)" }, children: [
        "\u2193 ",
        formatBps(hover.rx)
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { style: { color: "var(--sd-net-tx)" }, children: [
        "\u2191 ",
        formatBps(hover.tx)
      ] })
    ] }) : null
  ] });
}

// src/client/inspect-view.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
async function copyText(text) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}
function InspectView(props) {
  const [report, setReport] = (0, import_react4.useState)(null);
  const [loading, setLoading] = (0, import_react4.useState)(true);
  const [error, setError] = (0, import_react4.useState)(null);
  const [copied, setCopied] = (0, import_react4.useState)(false);
  const runInspect = (0, import_react4.useCallback)(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await inspectHost(props.host.id);
      setReport(res.report);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [props.host.id]);
  (0, import_react4.useEffect)(() => {
    void runInspect();
  }, [runInspect]);
  const handleCopySummary = (0, import_react4.useCallback)(async () => {
    if (!report?.aiSummary) return;
    const ok = await copyText(report.aiSummary);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2e3);
    }
  }, [report]);
  const disks = report?.disks ?? [];
  const topCpu = report?.topCpu ?? [];
  const topMem = report?.topMem ?? [];
  const containers = report?.containers ?? [];
  const failedUnits = report?.failedUnits ?? [];
  const ports = report?.ports ?? [];
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-body", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "sd-stack", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "sd-line", style: { flex: 1 }, children: [
        props.host.username,
        "@",
        props.host.host,
        ":",
        String(props.host.port),
        report?.loadAvg ? ` \xB7 \u8D1F\u8F7D ${report.loadAvg.map((v) => v.toFixed(2)).join(" / ")}` : ""
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "button",
        {
          type: "button",
          className: "sd-btn primary",
          disabled: !report?.aiSummary,
          onClick: () => void handleCopySummary(),
          title: "\u590D\u5236\u7ED3\u6784\u5316 Markdown \u8BCA\u65AD\u4E0A\u4E0B\u6587,\u76F4\u63A5\u7C98\u8D34\u7ED9 AI \u6392\u67E5",
          children: copied ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(IconCheck, { size: 13 }),
            " \u5DF2\u590D\u5236\u7ED9 AI"
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(IconCopy, { size: 13 }),
            " \u590D\u5236\u6392\u969C\u4E0A\u4E0B\u6587\u7ED9 AI"
          ] })
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "sd-btn", disabled: loading, onClick: () => void runInspect(), children: loading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("i", { className: "sd-spin" }),
        " \u8BCA\u65AD\u4E2D"
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(IconRefresh, { size: 13 }),
        " \u91CD\u65B0\u91C7\u6837"
      ] }) })
    ] }),
    error !== null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-msg err", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "sd-msg-text", children: [
      "\u8BCA\u65AD\u5931\u8D25\uFF1A",
      error
    ] }) }) : null,
    loading && report === null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "sd-empty", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("i", { className: "sd-spin" }),
      " \u6B63\u5728\u6309\u9700\u91C7\u96C6\u7CFB\u7EDF\u8BCA\u65AD\u4FE1\u606F\u2026"
    ] }) : report !== null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
      report.osName || report.collectedAt || report.loadAvg ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "sd-kv-grid", children: [
        report.osName ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "sd-kv", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-kv-label", children: "\u7CFB\u7EDF" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-kv-val", title: report.osName, children: report.osName })
        ] }) : null,
        report.loadAvg ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "sd-kv", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-kv-label", children: "\u8D1F\u8F7D (1/5/15m)" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-kv-val", children: report.loadAvg.map((v) => v.toFixed(2)).join(" / ") })
        ] }) : null,
        report.collectedAt ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "sd-kv", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-kv-label", children: "\u91C7\u6837\u65F6\u95F4" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-kv-val", title: report.collectedAt, children: new Date(report.collectedAt).toLocaleTimeString() })
        ] }) : null
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: "sd-section", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-section-head", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h3", { className: "sd-section-title", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(IconActivity, { size: 13 }),
          " \u78C1\u76D8\u6302\u8F7D\u70B9 (",
          disks.length,
          ")"
        ] }) }),
        disks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-hint", children: "\u65E0\u6302\u8F7D\u70B9\u6570\u636E" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-meters", children: disks.map((d) => {
          const cap = formatCapacityPair(d.usedBytes, d.totalBytes);
          return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "sd-meter", title: `${d.fs} \u2192 ${d.mount} (\u53EF\u7528 ${formatBytes(d.availBytes)})`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { style: { width: 68, textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: d.mount }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "sd-bar", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("i", { className: valueClass(d.usePercent), style: { width: `${Math.min(100, Math.max(0, d.usePercent))}%` } }) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "sd-meter-val", children: `${Math.round(d.usePercent)}%${cap ? ` \xB7 ${cap}` : ""}` })
          ] }, `${d.fs}:${d.mount}`);
        }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: "sd-section", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-section-head", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h3", { className: "sd-section-title", children: [
          "Top CPU \u8FDB\u7A0B (",
          topCpu.length,
          ")"
        ] }) }),
        topCpu.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-hint", children: "\u65E0\u8FDB\u7A0B\u6570\u636E" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { overflowX: "auto" }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("table", { className: "sd-table", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("tr", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "PID" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "\u7528\u6237" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "CPU%" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "MEM%" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "\u547D\u4EE4" })
          ] }) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("tbody", { children: topCpu.map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("tr", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { className: "sd-mono", children: String(p.pid) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { children: p.user }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("td", { className: "sd-mono", children: [
              p.cpu.toFixed(1),
              "%"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("td", { className: "sd-mono", children: [
              p.mem.toFixed(1),
              "%"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { className: "sd-mono", style: { maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, title: p.command, children: p.command })
          ] }, `cpu-${String(p.pid)}-${idx}`)) })
        ] }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: "sd-section", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-section-head", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h3", { className: "sd-section-title", children: [
          "Top \u5185\u5B58\u8FDB\u7A0B (",
          topMem.length,
          ")"
        ] }) }),
        topMem.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-hint", children: "\u65E0\u8FDB\u7A0B\u6570\u636E" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { overflowX: "auto" }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("table", { className: "sd-table", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("tr", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "PID" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "\u7528\u6237" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "MEM%" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "CPU%" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "\u547D\u4EE4" })
          ] }) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("tbody", { children: topMem.map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("tr", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { className: "sd-mono", children: String(p.pid) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { children: p.user }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("td", { className: "sd-mono", children: [
              p.mem.toFixed(1),
              "%"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("td", { className: "sd-mono", children: [
              p.cpu.toFixed(1),
              "%"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { className: "sd-mono", style: { maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, title: p.command, children: p.command })
          ] }, `mem-${String(p.pid)}-${idx}`)) })
        ] }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: "sd-section", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-section-head", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h3", { className: "sd-section-title", children: [
          "Docker \u5BB9\u5668 (",
          containers.length,
          ")"
        ] }) }),
        containers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-hint", children: "\u672A\u68C0\u6D4B\u5230\u8FD0\u884C\u6216\u5DF2\u914D\u7F6E\u7684 Docker \u5BB9\u5668" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { overflowX: "auto" }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("table", { className: "sd-table", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("tr", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "\u540D\u79F0" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "\u72B6\u6001" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { className: "sd-hide-xs", children: "\u955C\u50CF" })
          ] }) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("tbody", { children: containers.map((c) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("tr", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { className: "sd-mono", title: c.id, children: c.name }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: `sd-tag ${c.state === "running" ? "ok" : "err"}`, children: c.state || c.status }) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { className: "sd-mono sd-hide-xs", style: { maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, title: c.image, children: c.image })
          ] }, c.id || c.name)) })
        ] }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: "sd-section", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "sd-section-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h3", { className: "sd-section-title", children: [
            "Systemd \u5F02\u5E38\u5355\u5143 (",
            failedUnits.length,
            ")"
          ] }),
          failedUnits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "sd-tag ok", children: "\u6B63\u5E38" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "sd-tag err", children: [
            failedUnits.length,
            " \u9879\u5F02\u5E38"
          ] })
        ] }),
        failedUnits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-hint", children: "\u65E0 failed \u72B6\u6001\u7684 systemd \u670D\u52A1\u5355\u5143" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { overflowX: "auto" }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("table", { className: "sd-table", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("tr", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "\u5355\u5143" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "\u72B6\u6001" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "\u8BF4\u660E" })
          ] }) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("tbody", { children: failedUnits.map((u) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("tr", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { className: "sd-mono", children: u.unit }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "sd-tag err", children: [
              u.active,
              "/",
              u.sub
            ] }) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { children: u.description })
          ] }, u.unit)) })
        ] }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: "sd-section", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-section-head", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h3", { className: "sd-section-title", children: [
          "\u76D1\u542C\u7AEF\u53E3 (",
          ports.length,
          ")"
        ] }) }),
        ports.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "sd-hint", children: "\u65E0\u76D1\u542C\u7AEF\u53E3\u6570\u636E" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { style: { overflowX: "auto" }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("table", { className: "sd-table", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("tr", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "\u534F\u8BAE" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "\u76D1\u542C\u5730\u5740" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "\u7AEF\u53E3" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("th", { children: "\u8FDB\u7A0B" })
          ] }) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("tbody", { children: ports.map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("tr", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { className: "sd-mono", children: p.proto }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { className: "sd-mono", children: p.address }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { className: "sd-mono", children: String(p.port) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("td", { className: "sd-mono", children: p.process ?? "\u2014" })
          ] }, `${p.proto}-${p.address}-${String(p.port)}-${idx}`)) })
        ] }) })
      ] })
    ] }) : null
  ] }) });
}

// src/client/sftp-view.tsx
var import_react5 = require("react");
var import_jsx_runtime5 = require("react/jsx-runtime");
var MAX_UPLOAD_BYTES = 16 * 1024 * 1024;
function SftpView(props) {
  const [currentPath, setCurrentPath] = (0, import_react5.useState)("");
  const [entries, setEntries] = (0, import_react5.useState)([]);
  const [loading, setLoading] = (0, import_react5.useState)(true);
  const [busy, setBusy] = (0, import_react5.useState)(false);
  const [error, setError] = (0, import_react5.useState)(null);
  const [notice, setNotice] = (0, import_react5.useState)(null);
  const [dragging, setDragging] = (0, import_react5.useState)(false);
  const [mkdirOpen, setMkdirOpen] = (0, import_react5.useState)(false);
  const [mkdirName, setMkdirName] = (0, import_react5.useState)("");
  const [renameTarget, setRenameTarget] = (0, import_react5.useState)(null);
  const [renameValue, setRenameValue] = (0, import_react5.useState)("");
  const [confirmDeletePath, setConfirmDeletePath] = (0, import_react5.useState)(null);
  const [editor, setEditor] = (0, import_react5.useState)(null);
  const [savingFile, setSavingFile] = (0, import_react5.useState)(false);
  const fileInputRef = (0, import_react5.useRef)(null);
  const loadDir = (0, import_react5.useCallback)(async (targetPath = "") => {
    setLoading(true);
    setError(null);
    setConfirmDeletePath(null);
    setRenameTarget(null);
    try {
      const res = await sftpList(props.host.id, targetPath);
      setCurrentPath(res.path);
      setEntries(sortSftpEntries(res.entries ?? []));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [props.host.id]);
  (0, import_react5.useEffect)(() => {
    setEditor(null);
    void loadDir("");
  }, [loadDir]);
  const openFile = (0, import_react5.useCallback)(async (entry) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await sftpRead(props.host.id, entry.path);
      setEditor({
        path: res.path,
        name: entry.name,
        size: res.size,
        content: res.content,
        savedContent: res.content,
        truncated: res.truncated,
        binary: res.binary
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [props.host.id]);
  const saveEditor = (0, import_react5.useCallback)(async () => {
    if (editor === null) return;
    setSavingFile(true);
    setError(null);
    setNotice(null);
    try {
      const res = await sftpWrite(props.host.id, editor.path, editor.content);
      setEditor((prev) => prev ? { ...prev, size: res.size, savedContent: prev.content } : null);
      setNotice(`\u5DF2\u4FDD\u5B58 ${editor.name} (${formatBytes(res.size)})`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSavingFile(false);
    }
  }, [editor, props.host.id]);
  const uploadFiles = (0, import_react5.useCallback)(async (files) => {
    const list = Array.from(files);
    if (list.length === 0) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    let okCount = 0;
    try {
      for (const file of list) {
        if (file.size > MAX_UPLOAD_BYTES) {
          throw new Error(`\u6587\u4EF6\u300C${file.name}\u300D\u8D85\u8FC7 16 MB \u4E0A\u4F20\u4E0A\u9650`);
        }
        const buf = await file.arrayBuffer();
        const base64 = arrayBufferToBase64(buf);
        await sftpUpload(props.host.id, currentPath || ".", file.name, base64);
        okCount += 1;
      }
      setNotice(`\u5DF2\u4E0A\u4F20 ${String(okCount)} \u4E2A\u6587\u4EF6`);
      await loadDir(currentPath);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [props.host.id, currentPath, loadDir]);
  const runMkdir = (0, import_react5.useCallback)(async () => {
    const name2 = mkdirName.trim();
    if (name2.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const dest = joinPosixPath(currentPath || ".", name2);
      await sftpMkdir(props.host.id, dest);
      setMkdirOpen(false);
      setMkdirName("");
      setNotice(`\u5DF2\u65B0\u5EFA\u76EE\u5F55 ${name2}`);
      await loadDir(currentPath);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [mkdirName, currentPath, props.host.id, loadDir]);
  const runRename = (0, import_react5.useCallback)(async () => {
    if (renameTarget === null) return;
    const nextName = renameValue.trim();
    if (nextName.length === 0 || nextName === renameTarget.name) {
      setRenameTarget(null);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const to = joinPosixPath(parentPosixPath(renameTarget.path), nextName);
      await sftpRename(props.host.id, renameTarget.path, to);
      setRenameTarget(null);
      setNotice(`\u5DF2\u91CD\u547D\u540D\u4E3A ${nextName}`);
      await loadDir(currentPath);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [renameTarget, renameValue, props.host.id, currentPath, loadDir]);
  const runDelete = (0, import_react5.useCallback)(async (entry) => {
    setBusy(true);
    setError(null);
    try {
      await sftpDelete(props.host.id, entry.path);
      setConfirmDeletePath(null);
      setNotice(`\u5DF2\u5220\u9664 ${entry.name}`);
      await loadDir(currentPath);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [props.host.id, currentPath, loadDir]);
  const crumbs = splitPathCrumbs(currentPath || "/");
  const canGoUp = currentPath.length > 0 && currentPath !== "/";
  if (editor !== null) {
    const dirty = editor.content !== editor.savedContent;
    return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "sd-sftp", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "sd-editor-wrap", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "sd-editor-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "sd-btn", onClick: () => setEditor(null), children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconBack, { size: 13 }),
          " \u8FD4\u56DE\u76EE\u5F55"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "sd-mono", style: { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, title: editor.path, children: editor.path }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "sd-tag neutral", children: formatBytes(editor.size) }),
        dirty ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "sd-tag jump", children: "\u672A\u4FDD\u5B58" }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
          "a",
          {
            className: "sd-btn",
            href: sftpDownloadUrl(props.host.id, editor.path),
            download: editor.name,
            style: { textDecoration: "none" },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconDownload, { size: 13 }),
              " \u4E0B\u8F7D"
            ]
          }
        ),
        !editor.binary && !editor.truncated ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            type: "button",
            className: "sd-btn primary",
            disabled: savingFile || !dirty,
            onClick: () => void saveEditor(),
            children: savingFile ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { className: "sd-spin" }),
              " \u4FDD\u5B58\u4E2D"
            ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconCheck, { size: 13 }),
              " \u4FDD\u5B58"
            ] })
          }
        ) : null
      ] }),
      error !== null ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "sd-msg err", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "sd-msg-text", children: error }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "sd-msg-close", onClick: () => setError(null), "aria-label": "\u5173\u95ED", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconClose, { size: 12 }) })
      ] }) : null,
      notice !== null ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "sd-msg ok", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "sd-msg-text", children: notice }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "sd-msg-close", onClick: () => setNotice(null), "aria-label": "\u5173\u95ED", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconClose, { size: 12 }) })
      ] }) : null,
      editor.binary ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "sd-empty", children: [
        "\u8BE5\u6587\u4EF6\u4E3A\u4E8C\u8FDB\u5236\u5185\u5BB9\uFF0C\u65E0\u6CD5\u5728\u7EBF\u6587\u672C\u7F16\u8F91\u3002",
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("br", {}),
        "\u8BF7\u4F7F\u7528\u53F3\u4E0A\u89D2\u300C\u4E0B\u8F7D\u300D\u4FDD\u5B58\u5230\u672C\u5730\u67E5\u770B\u3002"
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
        editor.truncated ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "sd-msg warn", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "sd-msg-text", children: "\u6587\u4EF6\u8D85\u8FC7 512 KB \u9884\u89C8\u4E0A\u9650\uFF0C\u5F53\u524D\u4EC5\u5C55\u793A\u524D\u6BB5\u5185\u5BB9\uFF08\u53EA\u8BFB\uFF0C\u9632\u6B62\u622A\u65AD\u5199\u56DE\uFF09\u3002" }) }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "textarea",
          {
            className: "sd-editor-area",
            value: editor.content,
            readOnly: editor.truncated,
            spellCheck: false,
            onChange: (e) => setEditor((prev) => prev ? { ...prev, content: e.target.value } : null)
          }
        )
      ] })
    ] }) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "sd-sftp", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "sd-sftp-bar", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "sd-crumbs", "aria-label": "\u8DEF\u5F84\u5BFC\u822A", children: crumbs.map((c, idx) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 2 }, children: [
        idx > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "sd-crumb-sep", children: "/" }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            type: "button",
            className: `sd-crumb${idx === crumbs.length - 1 ? " current" : ""}`,
            onClick: () => void loadDir(c.path),
            title: c.path,
            children: c.label
          }
        )
      ] }, c.path)) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "sd-btn sm", disabled: loading || busy, onClick: () => void loadDir(currentPath), title: "\u5237\u65B0\u76EE\u5F55", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconRefresh, { size: 12 }),
        " \u5237\u65B0"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "sd-btn sm", disabled: busy, onClick: () => {
        setMkdirOpen((v) => !v);
        setMkdirName("");
      }, title: "\u65B0\u5EFA\u76EE\u5F55", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconFolderPlus, { size: 12 }),
        " \u65B0\u5EFA\u76EE\u5F55"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "sd-btn primary sm", disabled: busy, onClick: () => fileInputRef.current?.click(), title: "\u4E0A\u4F20\u6587\u4EF6\u5230\u5F53\u524D\u76EE\u5F55(\u4E5F\u53EF\u76F4\u63A5\u62D6\u62FD)", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconUpload, { size: 12 }),
        " \u4E0A\u4F20"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "input",
        {
          ref: fileInputRef,
          type: "file",
          multiple: true,
          style: { display: "none" },
          onChange: (e) => {
            if (e.target.files) void uploadFiles(e.target.files);
            e.target.value = "";
          }
        }
      )
    ] }),
    mkdirOpen ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "sd-sftp-bar", style: { background: "var(--sd-surface-subtle)" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        "input",
        {
          className: "sd-search-input",
          style: { paddingLeft: 8, maxWidth: 260 },
          value: mkdirName,
          placeholder: "\u8F93\u5165\u65B0\u76EE\u5F55\u540D\u2026",
          autoFocus: true,
          onChange: (e) => setMkdirName(e.target.value),
          onKeyDown: (e) => {
            if (e.key === "Enter") void runMkdir();
            else if (e.key === "Escape") setMkdirOpen(false);
          }
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "sd-btn primary sm", disabled: busy || mkdirName.trim().length === 0, onClick: () => void runMkdir(), children: "\u521B\u5EFA" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "sd-btn sm", onClick: () => setMkdirOpen(false), children: "\u53D6\u6D88" })
    ] }) : null,
    error !== null ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "sd-banner-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "sd-msg err", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "sd-msg-text", children: error }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "sd-msg-close", onClick: () => setError(null), "aria-label": "\u5173\u95ED", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconClose, { size: 12 }) })
    ] }) }) : null,
    notice !== null ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "sd-banner-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "sd-msg ok", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "sd-msg-text", children: notice }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "sd-msg-close", onClick: () => setNotice(null), "aria-label": "\u5173\u95ED", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconClose, { size: 12 }) })
    ] }) }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
      "div",
      {
        className: `sd-dropzone${dragging ? " dragging" : ""}`,
        onDragOver: (e) => {
          e.preventDefault();
          setDragging(true);
        },
        onDragLeave: () => setDragging(false),
        onDrop: (e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length > 0) void uploadFiles(e.dataTransfer.files);
        },
        children: loading ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "sd-empty", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { className: "sd-spin" }),
          " \u6B63\u5728\u8BFB\u53D6\u76EE\u5F55\u2026"
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("table", { className: "sd-table", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("tr", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { children: "\u540D\u79F0" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { children: "\u5927\u5C0F" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { className: "sd-hide-xs", children: "\u4FEE\u6539\u65F6\u95F4" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { className: "sd-hide-xs", children: "\u6743\u9650" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { style: { textAlign: "right" }, children: "\u64CD\u4F5C" })
          ] }) }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("tbody", { children: [
            canGoUp ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { colSpan: 5, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
              "button",
              {
                type: "button",
                className: "sd-file-btn",
                onClick: () => void loadDir(parentPosixPath(currentPath)),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconFolder, { size: 14 }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "sd-file-name", children: ".. (\u4E0A\u7EA7\u76EE\u5F55)" })
                ]
              }
            ) }) }) : null,
            entries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { colSpan: 5, style: { textAlign: "center", color: "var(--sd-text-dim)", padding: "24px 8px" }, children: "\u76EE\u5F55\u4E3A\u7A7A\uFF0C\u53EF\u70B9\u51FB\u300C\u4E0A\u4F20\u300D\u6216\u76F4\u63A5\u62D6\u5165\u6587\u4EF6" }) }) : entries.map((entry) => {
              const isRenaming = renameTarget?.path === entry.path;
              const isConfirmingDel = confirmDeletePath === entry.path;
              return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("tr", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { children: isRenaming ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 4 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                    "input",
                    {
                      className: "sd-search-input",
                      style: { paddingLeft: 6, width: 150 },
                      value: renameValue,
                      autoFocus: true,
                      onChange: (e) => setRenameValue(e.target.value),
                      onKeyDown: (e) => {
                        if (e.key === "Enter") void runRename();
                        else if (e.key === "Escape") setRenameTarget(null);
                      }
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "sd-btn primary sm", disabled: busy, onClick: () => void runRename(), children: "\u786E\u5B9A" }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "sd-btn sm", onClick: () => setRenameTarget(null), children: "\u53D6\u6D88" })
                ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: "sd-file-btn",
                    onClick: () => {
                      if (entry.kind === "dir") void loadDir(entry.path);
                      else void openFile(entry);
                    },
                    title: entry.path,
                    children: [
                      entry.kind === "dir" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconFolder, { size: 14 }) : entry.kind === "symlink" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconSymlink, { size: 14 }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconFile, { size: 14 }),
                      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "sd-file-name", children: [
                        entry.name,
                        entry.kind === "dir" ? "/" : ""
                      ] })
                    ]
                  }
                ) }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { className: "sd-mono", children: entry.kind === "dir" ? "\u2014" : formatBytes(entry.size) }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { className: "sd-mono sd-hide-xs", children: formatRemoteMtime(entry.mtime) }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { className: "sd-mono sd-hide-xs", children: entry.permissions ?? "\u2014" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { style: { textAlign: "right", whiteSpace: "nowrap" }, children: isConfirmingDel ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "sd-confirm-inline", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u5220\u9664?" }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "sd-btn danger-solid sm", disabled: busy, onClick: () => void runDelete(entry), children: "\u786E\u8BA4" }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "sd-btn sm", onClick: () => setConfirmDeletePath(null), children: "\u53D6\u6D88" })
                ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { style: { display: "inline-flex", gap: 3 }, children: [
                  entry.kind !== "dir" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                    "a",
                    {
                      className: "sd-btn ghost sm icon-only",
                      href: sftpDownloadUrl(props.host.id, entry.path),
                      download: entry.name,
                      title: "\u4E0B\u8F7D\u6587\u4EF6",
                      "aria-label": `\u4E0B\u8F7D ${entry.name}`,
                      style: { textDecoration: "none" },
                      children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconDownload, { size: 12 })
                    }
                  ) : null,
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "sd-btn ghost sm icon-only",
                      disabled: busy,
                      onClick: () => {
                        setRenameTarget(entry);
                        setRenameValue(entry.name);
                        setConfirmDeletePath(null);
                      },
                      title: "\u91CD\u547D\u540D",
                      "aria-label": `\u91CD\u547D\u540D ${entry.name}`,
                      children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconEdit, { size: 12 })
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "sd-btn ghost danger sm icon-only",
                      disabled: busy,
                      onClick: () => {
                        setConfirmDeletePath(entry.path);
                        setRenameTarget(null);
                      },
                      title: "\u5220\u9664",
                      "aria-label": `\u5220\u9664 ${entry.name}`,
                      children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(IconTrash, { size: 12 })
                    }
                  )
                ] }) })
              ] }, entry.path);
            })
          ] })
        ] })
      }
    )
  ] });
}

// src/client/snippets-view.tsx
var import_react6 = require("react");
var import_jsx_runtime6 = require("react/jsx-runtime");
function SnippetsView(props) {
  const [tab, setTab] = (0, import_react6.useState)("library");
  const [loading, setLoading] = (0, import_react6.useState)(false);
  const [error, setError] = (0, import_react6.useState)(null);
  const [search, setSearch] = (0, import_react6.useState)("");
  const [activeTag, setActiveTag] = (0, import_react6.useState)(null);
  const [editing, setEditing] = (0, import_react6.useState)(null);
  const [formOpen, setFormOpen] = (0, import_react6.useState)(false);
  const [fName, setFName] = (0, import_react6.useState)("");
  const [fCmd, setFCmd] = (0, import_react6.useState)("");
  const [fDesc, setFDesc] = (0, import_react6.useState)("");
  const [fTags, setFTags] = (0, import_react6.useState)("");
  const [fAutoRun, setFAutoRun] = (0, import_react6.useState)(false);
  const [saving, setSaving] = (0, import_react6.useState)(false);
  const [confirmDelId, setConfirmDelId] = (0, import_react6.useState)(null);
  const [copiedId, setCopiedId] = (0, import_react6.useState)(null);
  const [selectedHostIds, setSelectedHostIds] = (0, import_react6.useState)(() => new Set(
    props.hosts.filter((h) => props.statuses[h.id]?.state !== "offline").map((h) => h.id)
  ));
  const [batchCmd, setBatchCmd] = (0, import_react6.useState)("");
  const [timeoutMs, setTimeoutMs] = (0, import_react6.useState)(3e4);
  const [runningBatch, setRunningBatch] = (0, import_react6.useState)(false);
  const [results, setResults] = (0, import_react6.useState)(null);
  const [openCards, setOpenCards] = (0, import_react6.useState)(/* @__PURE__ */ new Set());
  const refreshSnippets = (0, import_react6.useCallback)(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listSnippets();
      props.onSnippetsChange(res.snippets ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [props]);
  (0, import_react6.useEffect)(() => {
    if (props.snippets.length === 0) void refreshSnippets();
  }, []);
  const snippetTags = (0, import_react6.useMemo)(() => {
    const set = /* @__PURE__ */ new Set();
    for (const s of props.snippets) {
      for (const t of s.tags ?? []) {
        if (t.trim().length > 0) set.add(t.trim());
      }
    }
    return [...set].sort();
  }, [props.snippets]);
  const filteredSnippets = (0, import_react6.useMemo)(() => {
    const q = search.trim().toLowerCase();
    return props.snippets.filter((s) => {
      if (activeTag !== null && !(s.tags ?? []).includes(activeTag)) return false;
      if (q.length === 0) return true;
      return [s.name, s.command, s.description ?? "", ...s.tags ?? []].some((v) => v.toLowerCase().includes(q));
    });
  }, [props.snippets, search, activeTag]);
  const hostTags = (0, import_react6.useMemo)(() => collectAllTags(props.hosts), [props.hosts]);
  const startCreate = () => {
    setEditing(null);
    setFName("");
    setFCmd("");
    setFDesc("");
    setFTags("");
    setFAutoRun(false);
    setFormOpen(true);
  };
  const startEdit = (s) => {
    setEditing(s);
    setFName(s.name);
    setFCmd(s.command);
    setFDesc(s.description ?? "");
    setFTags((s.tags ?? []).join(", "));
    setFAutoRun(Boolean(s.autoRun));
    setFormOpen(true);
  };
  const submitSnippet = (0, import_react6.useCallback)(async () => {
    setError(null);
    if (!fName.trim() || !fCmd.trim()) {
      setError("\u7247\u6BB5\u540D\u79F0\u4E0E\u547D\u4EE4\u4E3A\u5FC5\u586B");
      return;
    }
    const payload = {
      name: fName.trim(),
      command: fCmd.trim(),
      description: fDesc.trim() || void 0,
      tags: fTags.split(",").map((t) => t.trim()).filter(Boolean),
      autoRun: fAutoRun
    };
    setSaving(true);
    try {
      if (editing !== null && !editing.builtin) {
        const res = await updateSnippet(editing.id, payload);
        props.onSnippetsChange(props.snippets.map((s) => s.id === editing.id ? res.snippet : s));
      } else {
        const res = await createSnippet(payload);
        props.onSnippetsChange([...props.snippets, res.snippet]);
      }
      setFormOpen(false);
      setEditing(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }, [fName, fCmd, fDesc, fTags, fAutoRun, editing, props]);
  const removeSnippet = (0, import_react6.useCallback)(async (sid) => {
    setError(null);
    try {
      await deleteSnippet(sid);
      props.onSnippetsChange(props.snippets.filter((s) => s.id !== sid));
      setConfirmDelId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [props]);
  const toggleHost = (id) => {
    setSelectedHostIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const selectHostsByTag = (tag) => {
    const tagged = props.hosts.filter((h) => (h.tags ?? []).includes(tag)).map((h) => h.id);
    if (tagged.length === 0) return;
    setSelectedHostIds((prev) => {
      const next = new Set(prev);
      const allSelected = tagged.every((id) => next.has(id));
      for (const id of tagged) {
        if (allSelected) next.delete(id);
        else next.add(id);
      }
      return next;
    });
  };
  const runBatch = (0, import_react6.useCallback)(async () => {
    const ids = [...selectedHostIds];
    if (ids.length === 0) {
      setError("\u8BF7\u81F3\u5C11\u9009\u62E9\u4E00\u53F0\u76EE\u6807\u670D\u52A1\u5668");
      return;
    }
    if (batchCmd.trim().length === 0) {
      setError("\u8BF7\u8F93\u5165\u8981\u6267\u884C\u7684\u547D\u4EE4");
      return;
    }
    setRunningBatch(true);
    setError(null);
    try {
      const res = await batchExecSnippets({
        hostIds: ids,
        command: batchCmd.trim(),
        timeoutMs
      });
      setResults(res.results ?? []);
      setOpenCards(new Set((res.results ?? []).map((r) => r.hostId)));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunningBatch(false);
    }
  }, [selectedHostIds, batchCmd, timeoutMs]);
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-subtabs", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
        "button",
        {
          type: "button",
          className: `sd-btn sm${tab === "library" ? " active" : " ghost"}`,
          onClick: () => setTab("library"),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(IconSnippet, { size: 12 }),
            " \u7247\u6BB5\u5E93 (",
            props.snippets.length,
            ")"
          ]
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
        "button",
        {
          type: "button",
          className: `sd-btn sm${tab === "batch" ? " active" : " ghost"}`,
          onClick: () => setTab("batch"),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(IconPlay, { size: 12 }),
            " \u591A\u673A\u6279\u91CF\u6267\u884C"
          ]
        }
      ),
      tab === "library" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "sd-btn primary sm", style: { marginLeft: "auto" }, onClick: startCreate, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(IconPlus, { size: 12 }),
        " \u65B0\u5EFA\u7247\u6BB5"
      ] }) : null
    ] }),
    error !== null ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "sd-banner-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-msg err", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "sd-msg-text", children: error }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "sd-msg-close", onClick: () => setError(null), "aria-label": "\u5173\u95ED", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(IconClose, { size: 12 }) })
    ] }) }) : null,
    tab === "library" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "sd-body", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-stack", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "sd-filter-row", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-search-box", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(IconSearch, { size: 13 }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "input",
          {
            className: "sd-search-input",
            value: search,
            placeholder: "\u641C\u7D22\u7247\u6BB5\u540D\u3001\u547D\u4EE4\u3001\u6807\u7B7E\u2026",
            onChange: (e) => setSearch(e.target.value)
          }
        ),
        search.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "sd-search-clear", onClick: () => setSearch(""), "aria-label": "\u6E05\u7A7A", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(IconClose, { size: 12 }) }) : null
      ] }) }),
      snippetTags.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-tag-filters", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            className: `sd-tag-pill${activeTag === null ? " active" : ""}`,
            onClick: () => setActiveTag(null),
            children: "\u5168\u90E8"
          }
        ),
        snippetTags.map((t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            className: `sd-tag-pill${activeTag === t ? " active" : ""}`,
            onClick: () => setActiveTag((cur) => cur === t ? null : t),
            children: t
          },
          t
        ))
      ] }) : null,
      formOpen ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "sd-section", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "sd-section-head", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h3", { className: "sd-section-title", children: editing ? editing.builtin ? "\u590D\u5236\u5E76\u81EA\u5B9A\u4E49\u7247\u6BB5" : "\u7F16\u8F91\u7247\u6BB5" : "\u65B0\u5EFA\u547D\u4EE4\u7247\u6BB5" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-form", style: { maxWidth: "100%" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { children: [
            "\u540D\u79F0 *",
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { value: fName, onChange: (e) => setFName(e.target.value), placeholder: "\u5982 \u67E5\u770B\u78C1\u76D8\u5360\u7528" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { children: [
            "\u547D\u4EE4 *",
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("textarea", { value: fCmd, onChange: (e) => setFCmd(e.target.value), placeholder: "df -h" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { children: [
              "\u8BF4\u660E",
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { value: fDesc, onChange: (e) => setFDesc(e.target.value), placeholder: "\u53EF\u9009\u8BF4\u660E" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { children: [
              "\u6807\u7B7E(\u9017\u53F7\u5206\u9694)",
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { value: fTags, onChange: (e) => setFTags(e.target.value), placeholder: "\u5DE1\u68C0, \u78C1\u76D8" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { style: { flexDirection: "row", alignItems: "center", gap: 6, cursor: "pointer" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { type: "checkbox", checked: fAutoRun, onChange: (e) => setFAutoRun(e.target.checked) }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "\u7EC8\u7AEF\u5FEB\u6377\u53D1\u9001\u65F6\u81EA\u52A8\u9644\u5E26\u56DE\u8F66\u6267\u884C" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "sd-btn primary", disabled: saving, onClick: () => void submitSnippet(), children: saving ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("i", { className: "sd-spin" }),
              " \u4FDD\u5B58\u4E2D"
            ] }) : "\u4FDD\u5B58" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "sd-btn", onClick: () => {
              setFormOpen(false);
              setEditing(null);
            }, children: "\u53D6\u6D88" })
          ] })
        ] })
      ] }) : null,
      loading && props.snippets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-empty", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("i", { className: "sd-spin" }),
        " \u52A0\u8F7D\u547D\u4EE4\u7247\u6BB5\u2026"
      ] }) : filteredSnippets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "sd-empty", children: "\u6CA1\u6709\u5339\u914D\u7684\u547D\u4EE4\u7247\u6BB5\u3002" }) : filteredSnippets.map((sn) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-card-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "sd-name", children: sn.name }),
          sn.builtin ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "sd-tag neutral", children: "\u5185\u7F6E" }) : null,
          sn.autoRun ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "sd-tag ok", children: "\u81EA\u52A8\u6267\u884C" }) : null,
          (sn.tags ?? []).slice(0, 3).map((t) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "sd-tag", children: t }, t))
        ] }),
        sn.description ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "sd-line", children: sn.description }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("pre", { className: "sd-pre", style: { maxHeight: 90 }, children: sn.command }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-card-foot", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
            "button",
            {
              type: "button",
              className: "sd-btn primary sm",
              onClick: () => {
                setBatchCmd(sn.command);
                setTab("batch");
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(IconPlay, { size: 11 }),
                " \u6279\u91CF\u6267\u884C"
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "sd-btn sm",
              onClick: () => {
                void navigator.clipboard?.writeText(sn.command);
                setCopiedId(sn.id);
                setTimeout(() => setCopiedId((cur) => cur === sn.id ? null : cur), 1500);
              },
              children: copiedId === sn.id ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(IconCheck, { size: 11 }),
                " \u5DF2\u590D\u5236"
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(IconCopy, { size: 11 }),
                " \u590D\u5236"
              ] })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "sd-card-foot-right", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "button",
              {
                type: "button",
                className: "sd-btn ghost sm icon-only",
                onClick: () => startEdit(sn),
                title: sn.builtin ? "\u57FA\u4E8E\u5185\u7F6E\u7247\u6BB5\u65B0\u5EFA\u526F\u672C" : "\u7F16\u8F91\u7247\u6BB5",
                "aria-label": `\u7F16\u8F91 ${sn.name}`,
                children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(IconEdit, { size: 12 })
              }
            ),
            !sn.builtin ? confirmDelId === sn.id ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "sd-confirm-inline", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "\u5220\u9664?" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "sd-btn danger-solid sm", onClick: () => void removeSnippet(sn.id), children: "\u786E\u8BA4" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "sd-btn sm", onClick: () => setConfirmDelId(null), children: "\u53D6\u6D88" })
            ] }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "button",
              {
                type: "button",
                className: "sd-btn ghost danger sm icon-only",
                onClick: () => setConfirmDelId(sn.id),
                title: "\u5220\u9664\u7247\u6BB5",
                "aria-label": `\u5220\u9664 ${sn.name}`,
                children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(IconTrash, { size: 12 })
              }
            ) : null
          ] })
        ] })
      ] }, sn.id))
    ] }) }) : (
      /* ---- 多机批量执行视图 ---- */
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "sd-body", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-stack", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "sd-section", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-section-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("h3", { className: "sd-section-title", children: [
              "\u76EE\u6807\u4E3B\u673A (",
              selectedHostIds.size,
              "/",
              props.hosts.length,
              ")"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "inline-flex", gap: 4 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "button",
                {
                  type: "button",
                  className: "sd-btn sm",
                  onClick: () => setSelectedHostIds(new Set(props.hosts.filter((h) => props.statuses[h.id]?.state !== "offline").map((h) => h.id))),
                  children: "\u5168\u9009\u5728\u7EBF"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
                "button",
                {
                  type: "button",
                  className: "sd-btn sm",
                  onClick: () => setSelectedHostIds(/* @__PURE__ */ new Set()),
                  children: "\u6E05\u7A7A"
                }
              )
            ] })
          ] }),
          hostTags.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-tag-filters", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "sd-hint", style: { padding: 0 }, children: "\u6309\u6807\u7B7E\u52FE\u9009:" }),
            hostTags.map((tag) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "sd-tag-pill", onClick: () => selectHostsByTag(tag), children: [
              "#",
              tag
            ] }, tag))
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "sd-check-grid", children: props.hosts.map((h) => {
            const checked = selectedHostIds.has(h.id);
            const st = props.statuses[h.id]?.state;
            return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: `sd-check-chip${checked ? " selected" : ""}`, children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { type: "checkbox", checked, onChange: () => toggleHost(h.id) }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: `sd-dot ${st ?? "unknown"}` }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: h.name })
            ] }, h.id);
          }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "sd-section", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-section-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h3", { className: "sd-section-title", children: "\u6267\u884C\u547D\u4EE4" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
              "select",
              {
                className: "sd-select",
                value: "",
                onChange: (e) => {
                  const found = props.snippets.find((s) => s.id === e.target.value);
                  if (found) setBatchCmd(found.command);
                },
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("option", { value: "", children: "\u4ECE\u7247\u6BB5\u5FEB\u901F\u586B\u5165\u2026" }),
                  props.snippets.map((s) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("option", { value: s.id, children: s.name }, s.id))
                ]
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "textarea",
            {
              className: "sd-editor-area",
              style: { minHeight: 74, resize: "vertical" },
              value: batchCmd,
              placeholder: "\u8F93\u5165\u53EA\u8BFB\u5DE1\u68C0\u547D\u4EE4\uFF0C\u4F8B\u5982 uptime && df -h /",
              onChange: (e) => setBatchCmd(e.target.value)
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "sd-tb-item", children: [
              "\u8D85\u65F6",
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("select", { className: "sd-select", value: timeoutMs, onChange: (e) => setTimeoutMs(Number(e.target.value)), children: [
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("option", { value: 1e4, children: "10s" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("option", { value: 3e4, children: "30s" }),
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("option", { value: 6e4, children: "60s" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "button",
              {
                type: "button",
                className: "sd-btn primary",
                disabled: runningBatch || selectedHostIds.size === 0 || batchCmd.trim().length === 0,
                onClick: () => void runBatch(),
                children: runningBatch ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("i", { className: "sd-spin" }),
                  " \u5E76\u53D1\u6267\u884C\u4E2D\u2026"
                ] }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(IconPlay, { size: 12 }),
                  " \u5728 ",
                  selectedHostIds.size,
                  " \u53F0\u4E3B\u673A\u6267\u884C"
                ] })
              }
            )
          ] })
        ] }),
        results !== null ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-stack", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-hint", children: [
            "\u6267\u884C\u5B8C\u6210\uFF1A\u6210\u529F ",
            results.filter((r) => r.ok).length,
            " \u53F0\uFF0C\u5931\u8D25 ",
            results.filter((r) => !r.ok).length,
            " \u53F0"
          ] }),
          results.map((r) => {
            const isOpen = openCards.has(r.hostId);
            return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-card", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
                "div",
                {
                  className: "sd-card-head",
                  style: { cursor: "pointer" },
                  onClick: () => setOpenCards((prev) => {
                    const next = new Set(prev);
                    if (next.has(r.hostId)) next.delete(r.hostId);
                    else next.add(r.hostId);
                    return next;
                  }),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(IconChevron, { size: 13, open: isOpen }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "sd-name", children: r.name }),
                    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: `sd-tag ${r.ok ? "ok" : "err"}`, children: r.timedOut ? "\u8D85\u65F6" : r.ok ? `\u9000\u51FA\u7801 ${String(r.code ?? 0)}` : r.code !== void 0 ? `\u9000\u51FA\u7801 ${String(r.code)}` : "\u5931\u8D25" }),
                    r.durationMs !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "sd-tb-meta", children: [
                      String(r.durationMs),
                      "ms"
                    ] }) : null,
                    r.truncated ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "sd-tag jump", children: "\u5DF2\u622A\u65AD" }) : null
                  ]
                }
              ),
              isOpen ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-stack", style: { gap: 6 }, children: [
                r.error ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "sd-line err", children: [
                  "\u2717 ",
                  r.error
                ] }) : null,
                r.stdout.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("pre", { className: "sd-pre", children: r.stdout }) : null,
                r.stderr.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("pre", { className: "sd-pre err", children: r.stderr }) : null,
                !r.error && r.stdout.length === 0 && r.stderr.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "sd-hint", children: "(\u65E0\u8F93\u51FA)" }) : null
              ] }) : null
            ] }, r.hostId);
          })
        ] }) : null
      ] }) })
    )
  ] });
}

// src/client/terminal-tabs.tsx
var import_jsx_runtime7 = require("react/jsx-runtime");
function findBufferMatches(lines, query) {
  const needle = query.trim().toLowerCase();
  if (needle.length === 0) return [];
  const matches = [];
  for (let line = 0; line < lines.length; line += 1) {
    const hay = lines[line].toLowerCase();
    let offset = 0;
    while (offset <= hay.length - needle.length) {
      const idx = hay.indexOf(needle, offset);
      if (idx < 0) break;
      matches.push({ line, col: idx, length: needle.length });
      offset = idx + Math.max(1, needle.length);
    }
  }
  return matches;
}
function encodeResizeFrame(cols, rows) {
  return `\0resize:${JSON.stringify({ cols, rows })}`;
}
function createTrailingRafDebounce(fn, delayMs = 80) {
  let rafId = null;
  let timerId = null;
  const cancel = () => {
    if (rafId !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  };
  const schedule = () => {
    if (timerId !== null) clearTimeout(timerId);
    timerId = setTimeout(() => {
      timerId = null;
      if (typeof requestAnimationFrame === "function") {
        if (rafId !== null && typeof cancelAnimationFrame === "function") {
          cancelAnimationFrame(rafId);
        }
        rafId = requestAnimationFrame(() => {
          rafId = null;
          fn();
        });
      } else {
        fn();
      }
    }, delayMs);
  };
  return { schedule, cancel };
}
function nextTabId(tabs, hostId) {
  const prefix = `term_${hostId}_`;
  let maxN = 0;
  for (const t of tabs) {
    if (t.tabId.startsWith(prefix)) {
      const n = Number(t.tabId.slice(prefix.length));
      if (Number.isInteger(n) && n > maxN) maxN = n;
    }
  }
  return `${prefix}${String(maxN + 1)}`;
}
function formatHostEndpoint(host) {
  return `${host.username}@${host.host}:${String(host.port)}`;
}
function openTerminalTab(tabs, host, forceNew = false) {
  if (!forceNew) {
    const existing = tabs.find((t) => t.hostId === host.id);
    if (existing !== void 0) {
      return { tabs: [...tabs], activeTabId: existing.tabId };
    }
  }
  const session = {
    tabId: nextTabId(tabs, host.id),
    hostId: host.id,
    name: host.name,
    endpoint: formatHostEndpoint(host),
    status: "connecting",
    reconnectSeq: 0
  };
  return { tabs: [...tabs, session], activeTabId: session.tabId };
}
function closeTerminalTab(tabs, activeTabId, targetTabId) {
  const idx = tabs.findIndex((t) => t.tabId === targetTabId);
  if (idx < 0) return { tabs: [...tabs], activeTabId };
  const next = tabs.filter((t) => t.tabId !== targetTabId);
  if (activeTabId !== targetTabId) {
    return { tabs: next, activeTabId };
  }
  if (next.length === 0) {
    return { tabs: next, activeTabId: null };
  }
  const fallbackIdx = Math.min(idx, next.length - 1);
  return { tabs: next, activeTabId: next[fallbackIdx].tabId };
}
function removeHostTerminalTabs(tabs, activeTabId, hostId) {
  const next = tabs.filter((t) => t.hostId !== hostId);
  if (next.length === tabs.length) return { tabs: [...tabs], activeTabId };
  const stillExists = activeTabId !== null && next.some((t) => t.tabId === activeTabId);
  return {
    tabs: next,
    activeTabId: stillExists ? activeTabId : next[0]?.tabId ?? null
  };
}
function updateTerminalTabStatus(tabs, tabId, status) {
  let changed = false;
  const next = tabs.map((t) => {
    if (t.tabId !== tabId || t.status === status) return t;
    changed = true;
    return { ...t, status };
  });
  return changed ? next : tabs;
}
function bumpTerminalTabReconnect(tabs, tabId) {
  return tabs.map((t) => t.tabId === tabId ? { ...t, status: "connecting", reconnectSeq: t.reconnectSeq + 1 } : t);
}
function formatTerminalTabLabel(tabs, tab) {
  const siblings = tabs.filter((t) => t.hostId === tab.hostId);
  if (siblings.length <= 1) return tab.name;
  const ordinal = siblings.findIndex((t) => t.tabId === tab.tabId) + 1;
  return `${tab.name} #${String(ordinal)}`;
}
function tabDotClass(status) {
  switch (status) {
    case "open":
      return "sd-dot online";
    case "connecting":
      return "sd-dot probing";
    case "closed":
      return "sd-dot offline";
  }
}
function TerminalTabsBar(props) {
  if (props.tabs.length === 0) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "sd-term-strip", role: "tablist", "aria-label": "\u6D3B\u52A8\u7EC8\u7AEF\u4F1A\u8BDD", children: [
    props.tabs.map((tab) => {
      const isActive = props.viewingTerminal && props.activeTabId === tab.tabId;
      const label = formatTerminalTabLabel(props.tabs, tab);
      return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
        "div",
        {
          role: "tab",
          "aria-selected": isActive,
          className: `sd-term-pill${isActive ? " active" : ""}`,
          onClick: () => props.onSelect(tab.tabId),
          title: `${label} (${tab.endpoint}) \xB7 ${tab.status === "open" ? "\u5DF2\u8FDE\u63A5" : tab.status === "connecting" ? "\u8FDE\u63A5\u4E2D" : "\u5DF2\u65AD\u5F00"}`,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: tabDotClass(tab.status) }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(IconTerminal, { size: 12 }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "sd-term-pill-label", children: label }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
              "button",
              {
                type: "button",
                className: "sd-term-pill-x",
                "aria-label": `\u5173\u95ED\u7EC8\u7AEF ${label}`,
                title: "\u5173\u95ED\u6B64\u7EC8\u7AEF",
                onClick: (e) => {
                  e.stopPropagation();
                  props.onClose(tab.tabId);
                },
                children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(IconClose, { size: 11 })
              }
            )
          ]
        },
        tab.tabId
      );
    }),
    props.viewingTerminal && props.onDuplicateActive !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
      "button",
      {
        type: "button",
        className: "sd-btn ghost sm icon-only",
        onClick: props.onDuplicateActive,
        title: "\u5728\u540C\u4E00\u4E3B\u673A\u65B0\u5EFA\u7EC8\u7AEF\u6807\u7B7E",
        "aria-label": "\u65B0\u5EFA\u540C\u4E3B\u673A\u7EC8\u7AEF",
        children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(IconPlus, { size: 12 })
      }
    ) : null
  ] });
}

// src/client/terminal.tsx
var import_react7 = require("react");
var import_xterm = __toESM(require_xterm(), 1);
var import_addon_fit = __toESM(require_addon_fit(), 1);

// src/client/terminal-connection.ts
var openWebSocket;
function installTerminalConnection(connection) {
  const open = typeof connection?.openWebSocket === "function" ? connection.openWebSocket.bind(connection) : void 0;
  openWebSocket = open;
  return () => {
    if (openWebSocket === open) openWebSocket = void 0;
  };
}
function openTerminalWebSocket(url) {
  if (openWebSocket === void 0) throw new Error("\u5BBF\u4E3B\u9274\u6743\u8FDE\u63A5\u4E0D\u53EF\u7528,\u8BF7\u5347\u7EA7\u81F3 DSH 0.2.1-rc.5 \u6216\u66F4\u65B0\u7248\u672C");
  const target = new URL(url);
  return openWebSocket(`/server-deck/ws/pty${target.search}`);
}

// src/client/terminal.tsx
var import_jsx_runtime8 = require("react/jsx-runtime");
var TERM_THEMES = {
  dark: {
    background: "#0d1117",
    foreground: "#c9d1d9",
    cursor: "#58a6ff",
    selectionBackground: "rgba(88,166,255,.30)"
  },
  light: {
    background: "#f8fafc",
    foreground: "#1f2328",
    cursor: "#2563eb",
    selectionBackground: "rgba(37,99,235,.22)"
  }
};
function TerminalPane(props) {
  const bodyRef = (0, import_react7.useRef)(null);
  const termRef = (0, import_react7.useRef)(null);
  const fitRef = (0, import_react7.useRef)(null);
  const wsRef = (0, import_react7.useRef)(null);
  const lastSizeRef = (0, import_react7.useRef)(null);
  const activeRef = (0, import_react7.useRef)(props.active);
  activeRef.current = props.active;
  const backRef = (0, import_react7.useRef)(props.onBack);
  backRef.current = props.onBack;
  const statusCbRef = (0, import_react7.useRef)(props.onStatusChange);
  statusCbRef.current = props.onStatusChange;
  const [fontSize, setFontSize] = (0, import_react7.useState)(() => loadTermFontSize());
  const [termTheme, setTermTheme] = (0, import_react7.useState)(() => loadTermTheme());
  const [searchOpen, setSearchOpen] = (0, import_react7.useState)(false);
  const [searchQuery, setSearchQuery] = (0, import_react7.useState)("");
  const [matchIdx, setMatchIdx] = (0, import_react7.useState)(0);
  const [matchCount, setMatchCount] = (0, import_react7.useState)(0);
  const [snippetsOpen, setSnippetsOpen] = (0, import_react7.useState)(false);
  const searchInputRef = (0, import_react7.useRef)(null);
  const matchesRef = (0, import_react7.useRef)([]);
  const fontSizeRef = (0, import_react7.useRef)(fontSize);
  fontSizeRef.current = fontSize;
  const termThemeRef = (0, import_react7.useRef)(termTheme);
  termThemeRef.current = termTheme;
  const syncSize = (0, import_react7.useCallback)((forceSend = false) => {
    const el = bodyRef.current;
    const fit = fitRef.current;
    const term = termRef.current;
    if (!activeRef.current || el === null || fit === null || term === null) return;
    const rect = el.getBoundingClientRect();
    if (!(rect.width > 0 && rect.height > 0)) return;
    try {
      fit.fit();
    } catch {
    }
    const cols = Math.max(2, term.cols);
    const rows = Math.max(2, term.rows);
    const prev = lastSizeRef.current;
    if (!forceSend && prev !== null && prev.cols === cols && prev.rows === rows) return;
    lastSizeRef.current = { cols, rows };
    const ws = wsRef.current;
    if (ws !== null && ws.readyState === WebSocket.OPEN) {
      ws.send(encodeResizeFrame(cols, rows));
    }
  }, []);
  (0, import_react7.useEffect)(() => {
    const el = bodyRef.current;
    if (el === null) return void 0;
    lastSizeRef.current = null;
    statusCbRef.current("connecting");
    const term = new import_xterm.Terminal({
      cursorBlink: true,
      fontSize: fontSizeRef.current,
      scrollback: 5e3,
      fontFamily: "'JetBrains Mono','Fira Code',Menlo,Consolas,'Courier New',monospace",
      theme: TERM_THEMES[termThemeRef.current]
    });
    const fit = new import_addon_fit.FitAddon();
    term.loadAddon(fit);
    term.open(el);
    termRef.current = term;
    fitRef.current = fit;
    term.writeln(`\x1B[90m[server-deck] \u6B63\u5728\u8FDE\u63A5 ${props.name}(${props.endpoint}) \u2026\x1B[0m`);
    try {
      fit.fit();
    } catch {
    }
    let ws = null;
    let disposed = false;
    try {
      ws = openTerminalWebSocket(ptyUrl(props.hostId, Math.max(term.cols, 2), Math.max(term.rows, 2)));
      wsRef.current = ws;
    } catch (error) {
      statusCbRef.current("closed");
      term.writeln(`\r
\x1B[31m[server-deck] ${error instanceof Error ? error.message : String(error)}\x1B[0m`);
      return () => {
        termRef.current = null;
        fitRef.current = null;
        wsRef.current = null;
        term.dispose();
      };
    }
    ws.binaryType = "arraybuffer";
    ws.onopen = () => {
      if (disposed) return;
      statusCbRef.current("open");
      term.reset();
      syncSize(true);
    };
    ws.onmessage = (ev) => {
      if (disposed) return;
      term.write(typeof ev.data === "string" ? ev.data : new Uint8Array(ev.data));
    };
    ws.onclose = (ev) => {
      if (disposed) return;
      statusCbRef.current("closed");
      term.writeln(`\r
\x1B[90m[server-deck] \u8FDE\u63A5\u5DF2\u5173\u95ED${ev.reason !== "" && ev.reason.length > 0 ? ":" + ev.reason : ""}\x1B[0m`);
    };
    ws.onerror = () => {
      if (disposed) return;
      statusCbRef.current("closed");
      term.writeln("\r\n\x1B[31m[server-deck] WebSocket \u9519\u8BEF\x1B[0m");
    };
    const dataSub = term.onData((d) => {
      if (ws !== null && ws.readyState === WebSocket.OPEN) ws.send(d);
    });
    const debounced = createTrailingRafDebounce(() => syncSize(false), 80);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => debounced.schedule()) : null;
    if (ro !== null) ro.observe(el);
    return () => {
      disposed = true;
      debounced.cancel();
      dataSub.dispose();
      ro?.disconnect();
      try {
        ws?.close();
      } catch {
      }
      if (wsRef.current === ws) wsRef.current = null;
      if (termRef.current === term) termRef.current = null;
      if (fitRef.current === fit) fitRef.current = null;
      term.dispose();
    };
  }, [props.hostId, props.name, props.endpoint, props.reconnectSeq, syncSize]);
  (0, import_react7.useEffect)(() => {
    if (!props.active) return void 0;
    const raf = typeof requestAnimationFrame === "function" ? requestAnimationFrame(() => {
      syncSize(false);
      termRef.current?.focus();
    }) : null;
    return () => {
      if (raf !== null && typeof cancelAnimationFrame === "function") cancelAnimationFrame(raf);
    };
  }, [props.active, syncSize]);
  (0, import_react7.useEffect)(() => {
    const term = termRef.current;
    if (term === null) return;
    term.options.fontSize = fontSize;
    syncSize(false);
  }, [fontSize, syncSize]);
  (0, import_react7.useEffect)(() => {
    const term = termRef.current;
    if (term === null) return;
    term.options.theme = TERM_THEMES[termTheme];
  }, [termTheme]);
  const runSearch = (0, import_react7.useCallback)((query, moveDelta = 0) => {
    const term = termRef.current;
    if (term === null || query.trim().length === 0) {
      matchesRef.current = [];
      setMatchCount(0);
      setMatchIdx(0);
      term?.clearSelection();
      return;
    }
    const buf = term.buffer.active;
    const lines = [];
    for (let i = 0; i < buf.length; i += 1) {
      const line = buf.getLine(i);
      lines.push(line ? line.translateToString(true) : "");
    }
    const found = findBufferMatches(lines, query);
    matchesRef.current = found;
    setMatchCount(found.length);
    if (found.length === 0) {
      setMatchIdx(0);
      term.clearSelection();
      return;
    }
    setMatchIdx((prev) => {
      const base = moveDelta === 0 ? found.length - 1 : (prev + moveDelta + found.length) % found.length;
      const target = found[base];
      term.scrollToLine(Math.max(0, target.line - 2));
      term.select(target.col, target.line, target.length);
      return base;
    });
  }, []);
  const openSearch = (0, import_react7.useCallback)(() => {
    setSearchOpen(true);
    setSnippetsOpen(false);
    setTimeout(() => searchInputRef.current?.focus(), 0);
  }, []);
  const closeSearch = (0, import_react7.useCallback)(() => {
    setSearchOpen(false);
    setSearchQuery("");
    matchesRef.current = [];
    setMatchCount(0);
    setMatchIdx(0);
    termRef.current?.clearSelection();
    termRef.current?.focus();
  }, []);
  const handleKeyDown = (0, import_react7.useCallback)((e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
      e.preventDefault();
      openSearch();
    } else if (e.key === "Escape" && searchOpen) {
      e.preventDefault();
      closeSearch();
    }
  }, [openSearch, closeSearch, searchOpen]);
  const adjustFont = (0, import_react7.useCallback)((delta) => {
    setFontSize((prev) => {
      const next = clampTermFontSize(prev + delta);
      saveTermFontSize(next);
      return next;
    });
  }, []);
  const toggleTheme = (0, import_react7.useCallback)(() => {
    setTermTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      saveTermTheme(next);
      return next;
    });
  }, []);
  const clearTerminal = (0, import_react7.useCallback)(() => {
    termRef.current?.clear();
    termRef.current?.focus();
  }, []);
  const sendSnippet = (0, import_react7.useCallback)((snippet, forceExecute) => {
    const ws = wsRef.current;
    if (ws === null || ws.readyState !== WebSocket.OPEN) return;
    const execute = forceExecute ?? Boolean(snippet.autoRun);
    ws.send(execute ? `${snippet.command}\r` : snippet.command);
    setSnippetsOpen(false);
    termRef.current?.focus();
  }, []);
  const availableSnippets = (0, import_react7.useMemo)(() => props.snippets ?? [], [props.snippets]);
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "sd-term-wrap", onKeyDown: handleKeyDown, children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "sd-term-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("button", { type: "button", className: "sd-btn", onClick: () => backRef.current(), title: "\u8FD4\u56DE\u5361\u7247\u89C6\u56FE(\u4FDD\u6301\u7EC8\u7AEF\u540E\u53F0\u8FD0\u884C)", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(IconBack, { size: 13 }),
        " \u8FD4\u56DE"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "sd-title", title: `${props.name} \xB7 ${props.endpoint}`, children: props.name }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "sd-line", children: props.endpoint }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "sd-term-controls", children: [
        props.status === "closed" ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
          "button",
          {
            type: "button",
            className: "sd-btn primary sm",
            onClick: props.onReconnect,
            title: "\u91CD\u65B0\u8FDE\u63A5 SSH \u7EC8\u7AEF",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(IconReconnect, { size: 12 }),
              " \u91CD\u8FDE"
            ]
          }
        ) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          "button",
          {
            type: "button",
            className: "sd-btn ghost sm icon-only sd-term-hide-narrow",
            onClick: props.onReconnect,
            title: "\u91CD\u65B0\u8FDE\u63A5",
            "aria-label": "\u91CD\u65B0\u8FDE\u63A5",
            children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(IconReconnect, { size: 13 })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          "button",
          {
            type: "button",
            className: "sd-btn ghost sm icon-only sd-term-hide-narrow",
            disabled: fontSize <= MIN_TERM_FONT_SIZE,
            onClick: () => adjustFont(-1),
            title: `\u7F29\u5C0F\u5B57\u53F7(${String(fontSize)}px)`,
            "aria-label": "\u7F29\u5C0F\u5B57\u53F7",
            children: "A-"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          "button",
          {
            type: "button",
            className: "sd-btn ghost sm icon-only sd-term-hide-narrow",
            disabled: fontSize >= MAX_TERM_FONT_SIZE,
            onClick: () => adjustFont(1),
            title: `\u653E\u5927\u5B57\u53F7(${String(fontSize)}px)`,
            "aria-label": "\u653E\u5927\u5B57\u53F7",
            children: "A+"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          "button",
          {
            type: "button",
            className: "sd-btn ghost sm icon-only sd-term-hide-narrow",
            onClick: clearTerminal,
            title: "\u6E05\u5C4F",
            "aria-label": "\u6E05\u5C4F",
            children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(IconClear, { size: 13 })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          "button",
          {
            type: "button",
            className: "sd-btn ghost sm icon-only sd-term-hide-narrow",
            onClick: toggleTheme,
            title: termTheme === "dark" ? "\u5207\u6362\u6D45\u8272\u7EC8\u7AEF\u914D\u8272" : "\u5207\u6362\u6DF1\u8272\u7EC8\u7AEF\u914D\u8272",
            "aria-label": termTheme === "dark" ? "\u5207\u6362\u6D45\u8272\u7EC8\u7AEF" : "\u5207\u6362\u6DF1\u8272\u7EC8\u7AEF",
            children: termTheme === "dark" ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(IconSun, { size: 13 }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(IconMoon, { size: 13 })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          "button",
          {
            type: "button",
            className: `sd-btn ghost sm icon-only sd-term-hide-narrow${searchOpen ? " active" : ""}`,
            onClick: () => searchOpen ? closeSearch() : openSearch(),
            title: "\u641C\u7D22\u7EC8\u7AEF\u8F93\u51FA (Ctrl/Cmd+F)",
            "aria-label": "\u641C\u7D22\u7EC8\u7AEF",
            children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(IconSearch, { size: 13 })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "sd-term-snippets sd-term-hide-narrow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
            "button",
            {
              type: "button",
              className: `sd-btn ghost sm icon-only${snippetsOpen ? " active" : ""}`,
              onClick: () => setSnippetsOpen((v) => !v),
              title: "\u5FEB\u6377\u53D1\u9001\u547D\u4EE4\u7247\u6BB5",
              "aria-label": "\u547D\u4EE4\u7247\u6BB5",
              children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(IconSnippet, { size: 13 })
            }
          ),
          snippetsOpen ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "sd-term-snippets-menu", role: "menu", children: availableSnippets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "sd-hint", style: { padding: "6px 8px" }, children: "\u6682\u65E0\u7247\u6BB5\uFF0C\u53EF\u5728\u300C\u7247\u6BB5/\u6279\u91CF\u300D\u9875\u6DFB\u52A0" }) : availableSnippets.map((sn) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(
            "button",
            {
              type: "button",
              className: "sd-term-snippet-item",
              role: "menuitem",
              onClick: () => sendSnippet(sn),
              title: sn.autoRun ? "\u70B9\u51FB\u76F4\u63A5\u6267\u884C(\u9644\u5E26\u56DE\u8F66)" : "\u70B9\u51FB\u8F93\u5165\u5230\u7EC8\u7AEF(\u4E0D\u81EA\u52A8\u56DE\u8F66)",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { style: { display: "flex", alignItems: "center", gap: 5 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("strong", { style: { fontWeight: 600 }, children: sn.name }),
                  sn.autoRun ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "sd-tag ok", children: "\u81EA\u52A8\u6267\u884C" }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "sd-tag neutral", children: "\u4EC5\u8F93\u5165" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "sd-term-snippet-cmd", children: sn.command })
              ]
            },
            sn.id
          )) }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          "button",
          {
            type: "button",
            className: "sd-btn ghost sm icon-only",
            onClick: props.onCloseTab,
            title: "\u5173\u95ED\u5E76\u65AD\u5F00\u6B64\u7EC8\u7AEF",
            "aria-label": "\u5173\u95ED\u7EC8\u7AEF",
            children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(IconClose, { size: 13 })
          }
        )
      ] })
    ] }),
    searchOpen ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "sd-term-search", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(IconSearch, { size: 13 }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
        "input",
        {
          ref: searchInputRef,
          value: searchQuery,
          placeholder: "\u641C\u7D22\u7EC8\u7AEF\u7F13\u51B2\u5185\u5BB9\u2026",
          onChange: (e) => {
            const val = e.target.value;
            setSearchQuery(val);
            runSearch(val, 0);
          },
          onKeyDown: (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              runSearch(searchQuery, e.shiftKey ? -1 : 1);
            } else if (e.key === "Escape") {
              e.preventDefault();
              closeSearch();
            }
          }
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "sd-tb-meta", children: matchCount > 0 ? `${String(matchIdx + 1)}/${String(matchCount)}` : searchQuery.trim() ? "\u65E0\u5339\u914D" : "" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "sd-btn sm", disabled: matchCount === 0, onClick: () => runSearch(searchQuery, -1), title: "\u4E0A\u4E00\u4E2A", children: "\u2191" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "sd-btn sm", disabled: matchCount === 0, onClick: () => runSearch(searchQuery, 1), title: "\u4E0B\u4E00\u4E2A", children: "\u2193" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { type: "button", className: "sd-btn ghost sm icon-only", onClick: closeSearch, "aria-label": "\u5173\u95ED\u641C\u7D22", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(IconClose, { size: 12 }) })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "sd-term-body", "data-term-theme": termTheme, children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { ref: bodyRef, style: { position: "absolute", inset: 0 } }) })
  ] });
}

// src/client/tunnels-view.tsx
var import_react8 = require("react");
var import_jsx_runtime9 = require("react/jsx-runtime");
function formatHostPort(host, port) {
  const hostDisplay = host.includes(":") && !host.startsWith("[") ? `[${host}]` : host;
  return `${hostDisplay}:${String(port)}`;
}
function TunnelsView(props) {
  const [tunnels, setTunnels] = (0, import_react8.useState)([]);
  const [loading, setLoading] = (0, import_react8.useState)(true);
  const [busyId, setBusyId] = (0, import_react8.useState)(null);
  const [error, setError] = (0, import_react8.useState)(null);
  const [copiedId, setCopiedId] = (0, import_react8.useState)(null);
  const [confirmDeleteId, setConfirmDeleteId] = (0, import_react8.useState)(null);
  const [formOpen, setFormOpen] = (0, import_react8.useState)(false);
  const [hostId, setHostId] = (0, import_react8.useState)(props.hosts[0]?.id ?? "");
  const [name2, setName] = (0, import_react8.useState)("");
  const [localHost, setLocalHost] = (0, import_react8.useState)("127.0.0.1");
  const [localPort, setLocalPort] = (0, import_react8.useState)("0");
  const [remoteHost, setRemoteHost] = (0, import_react8.useState)("127.0.0.1");
  const [remotePort, setRemotePort] = (0, import_react8.useState)("5432");
  const [creating, setCreating] = (0, import_react8.useState)(false);
  (0, import_react8.useEffect)(() => {
    if (hostId.length === 0 && props.hosts.length > 0) setHostId(props.hosts[0].id);
  }, [hostId, props.hosts]);
  const loadTunnels = (0, import_react8.useCallback)(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listTunnels();
      setTunnels(res.tunnels ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);
  (0, import_react8.useEffect)(() => {
    void loadTunnels();
  }, [loadTunnels]);
  const hostNameOf = (id) => props.hosts.find((h) => h.id === id)?.name ?? id;
  const toggleTunnel = (0, import_react8.useCallback)(async (tunnel) => {
    setBusyId(tunnel.id);
    setError(null);
    try {
      const res = tunnel.state === "running" ? await stopTunnel(tunnel.id) : await startTunnel(tunnel.id);
      setTunnels((prev) => prev.map((t) => t.id === tunnel.id ? res.tunnel : t));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      void loadTunnels();
    } finally {
      setBusyId(null);
    }
  }, [loadTunnels]);
  const removeTunnel = (0, import_react8.useCallback)(async (tid) => {
    setBusyId(tid);
    setError(null);
    try {
      await deleteTunnel(tid);
      setTunnels((prev) => prev.filter((t) => t.id !== tid));
      setConfirmDeleteId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusyId(null);
    }
  }, []);
  const submitCreate = (0, import_react8.useCallback)(async () => {
    setError(null);
    const lp = Number(localPort);
    const rp = Number(remotePort);
    if (!hostId) {
      setError("\u8BF7\u5148\u9009\u62E9\u76EE\u6807\u670D\u52A1\u5668");
      return;
    }
    if (!Number.isInteger(lp) || lp !== 0 && (lp < 1024 || lp > 65535)) {
      setError("\u672C\u5730\u7AEF\u53E3\u9700\u4E3A 0(\u81EA\u52A8\u5206\u914D)\u6216 1024-65535");
      return;
    }
    if (!remoteHost.trim()) {
      setError("\u8FDC\u7AEF\u5730\u5740\u4E0D\u80FD\u4E3A\u7A7A");
      return;
    }
    if (!Number.isInteger(rp) || rp < 1 || rp > 65535) {
      setError("\u8FDC\u7AEF\u7AEF\u53E3\u9700\u4E3A 1-65535");
      return;
    }
    setCreating(true);
    try {
      const res = await createTunnel({
        hostId,
        name: name2.trim() || void 0,
        localHost,
        localPort: lp,
        remoteHost: remoteHost.trim(),
        remotePort: rp
      });
      setTunnels((prev) => [...prev, res.tunnel]);
      setName("");
      setFormOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setCreating(false);
    }
  }, [hostId, name2, localHost, localPort, remoteHost, remotePort]);
  const copyAddr = (0, import_react8.useCallback)(async (t) => {
    const port = t.boundPort ?? t.localPort;
    const text = formatHostPort(t.localHost, port);
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedId(t.id);
      setTimeout(() => setCopiedId((cur) => cur === t.id ? null : cur), 1800);
    } catch {
    }
  }, []);
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "sd-body", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "sd-stack", children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "sd-line", style: { flex: 1 }, children: "SSH \u672C\u5730\u7AEF\u53E3\u8F6C\u53D1\uFF08\u4EC5\u7ED1\u5B9A\u56DE\u73AF 127.0.0.1 / ::1\uFF09" }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("button", { type: "button", className: "sd-btn", disabled: loading, onClick: () => void loadTunnels(), children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(IconRefresh, { size: 12 }),
        " \u5237\u65B0"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
        "button",
        {
          type: "button",
          className: "sd-btn primary",
          disabled: props.hosts.length === 0,
          onClick: () => setFormOpen((v) => !v),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(IconPlus, { size: 12 }),
            " \u65B0\u589E\u7AEF\u53E3\u8F6C\u53D1"
          ]
        }
      )
    ] }),
    error !== null ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "sd-msg err", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "sd-msg-text", children: error }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "sd-msg-close", onClick: () => setError(null), "aria-label": "\u5173\u95ED", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(IconClose, { size: 12 }) })
    ] }) : null,
    formOpen ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("section", { className: "sd-section", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "sd-section-head", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("h3", { className: "sd-section-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(IconTunnel, { size: 13 }),
        " \u65B0\u589E\u672C\u5730\u7AEF\u53E3\u8F6C\u53D1"
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "sd-form", style: { maxWidth: "100%" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "sd-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { children: [
            "\u7ECF\u7531\u670D\u52A1\u5668 *",
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("select", { value: hostId, onChange: (e) => setHostId(e.target.value), children: props.hosts.map((h) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("option", { value: h.id, children: [
              h.name,
              " (",
              h.host,
              ")"
            ] }, h.id)) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { children: [
            "\u5907\u6CE8\u540D\u79F0",
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { value: name2, onChange: (e) => setName(e.target.value), placeholder: "\u5982 \u751F\u4EA7 PostgreSQL" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "sd-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { style: { maxWidth: 130 }, children: [
            "\u672C\u5730\u56DE\u73AF",
            /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("select", { value: localHost, onChange: (e) => setLocalHost(e.target.value), children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: "127.0.0.1", children: "127.0.0.1" }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("option", { value: "::1", children: "::1" })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { style: { maxWidth: 120 }, children: [
            "\u672C\u5730\u7AEF\u53E3(0=\u81EA\u52A8)",
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { value: localPort, onChange: (e) => setLocalPort(e.target.value), placeholder: "0 \u6216 15432" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { children: [
            "\u8FDC\u7AEF\u76EE\u6807\u4E3B\u673A *",
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { value: remoteHost, onChange: (e) => setRemoteHost(e.target.value), placeholder: "127.0.0.1" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("label", { style: { maxWidth: 100 }, children: [
            "\u8FDC\u7AEF\u7AEF\u53E3 *",
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("input", { value: remotePort, onChange: (e) => setRemotePort(e.target.value), placeholder: "5432" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "sd-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "sd-btn primary", disabled: creating, onClick: () => void submitCreate(), children: creating ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("i", { className: "sd-spin" }),
            " \u521B\u5EFA\u4E2D"
          ] }) : "\u521B\u5EFA\u8F6C\u53D1" }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "sd-btn", onClick: () => setFormOpen(false), children: "\u53D6\u6D88" })
        ] })
      ] })
    ] }) : null,
    loading && tunnels.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "sd-empty", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("i", { className: "sd-spin" }),
      " \u52A0\u8F7D\u8F6C\u53D1\u5217\u8868\u2026"
    ] }) : tunnels.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "sd-empty", children: [
      "\u6682\u65E0\u672C\u5730\u7AEF\u53E3\u8F6C\u53D1\u3002",
      /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("br", {}),
      "\u70B9\u300C\u65B0\u589E\u7AEF\u53E3\u8F6C\u53D1\u300D\u5C06\u8FDC\u7AEF\u6570\u636E\u5E93\u3001Redis \u6216\u5185\u7F51 Web \u6620\u5C04\u5230\u672C\u673A 127.0.0.1\u3002"
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "sd-stack", children: tunnels.map((t) => {
      const port = t.boundPort ?? t.localPort;
      const localDisplay = formatHostPort(t.localHost, port);
      const remoteDisplay = formatHostPort(t.remoteHost, t.remotePort);
      const isRunning = t.state === "running";
      const isBusy = busyId === t.id;
      return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "sd-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "sd-card-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: `sd-dot ${isRunning ? "online" : t.state === "error" ? "offline" : "unknown"}` }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "sd-name", children: t.name || remoteDisplay }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "sd-tag", children: hostNameOf(t.hostId) }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: `sd-tag ${isRunning ? "ok" : t.state === "error" ? "err" : "neutral"}`, children: isRunning ? `\u8FD0\u884C\u4E2D \xB7 ${String(t.activeConnections)} \u8FDE\u63A5` : t.state === "error" ? "\u9519\u8BEF" : "\u5DF2\u505C\u6B62" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "sd-line sd-mono", children: [
          localDisplay,
          " \u2192 ",
          remoteDisplay
        ] }),
        t.error ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "sd-line err", title: t.error, children: [
          "\u2717 ",
          t.error
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "sd-card-foot", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            "button",
            {
              type: "button",
              className: `sd-btn ${isRunning ? "" : "primary"}`,
              disabled: isBusy,
              onClick: () => void toggleTunnel(t),
              children: isBusy ? /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("i", { className: "sd-spin" }) : isRunning ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(IconStop, { size: 12 }),
                " \u505C\u6B62"
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(IconPlay, { size: 12 }),
                " \u542F\u52A8"
              ] })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            "button",
            {
              type: "button",
              className: "sd-btn",
              onClick: () => void copyAddr(t),
              title: `\u590D\u5236 ${localDisplay}`,
              children: copiedId === t.id ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(IconCheck, { size: 12 }),
                " \u5DF2\u590D\u5236"
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(IconCopy, { size: 12 }),
                " \u590D\u5236\u672C\u5730\u5730\u5740"
              ] })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "sd-card-foot-right", children: confirmDeleteId === t.id ? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("span", { className: "sd-confirm-inline", children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: "\u5220\u9664?" }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "sd-btn danger-solid sm", disabled: isBusy, onClick: () => void removeTunnel(t.id), children: "\u786E\u8BA4" }),
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("button", { type: "button", className: "sd-btn sm", onClick: () => setConfirmDeleteId(null), children: "\u53D6\u6D88" })
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            "button",
            {
              type: "button",
              className: "sd-btn ghost danger icon-only",
              disabled: isBusy,
              onClick: () => setConfirmDeleteId(t.id),
              title: "\u5220\u9664\u8F6C\u53D1",
              "aria-label": `\u5220\u9664\u8F6C\u53D1 ${t.name}`,
              children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(IconTrash, { size: 13 })
            }
          ) })
        ] })
      ] }, t.id);
    }) })
  ] }) });
}

// src/client/app.tsx
var import_jsx_runtime10 = require("react/jsx-runtime");
function pad22(n) {
  return String(n).padStart(2, "0");
}
function fmtClock(t) {
  const d = new Date(t);
  return `${pad22(d.getMonth() + 1)}-${pad22(d.getDate())} ${pad22(d.getHours())}:${pad22(d.getMinutes())}`;
}
function toLocalInput(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad22(d.getMonth() + 1)}-${pad22(d.getDate())}T${pad22(d.getHours())}:${pad22(d.getMinutes())}`;
}
function fmtPct(v) {
  return v === void 0 ? "\u2014" : `${String(Math.round(v * 10) / 10)}%`;
}
var bannerSeq = 0;
function ServerDeckApp(props) {
  const [hosts, setHosts] = (0, import_react9.useState)([]);
  const [statuses, setStatuses] = (0, import_react9.useState)({});
  const [view, setView] = (0, import_react9.useState)({ kind: "grid" });
  const [refreshSec, setRefreshSec] = (0, import_react9.useState)(loadRefreshSec());
  const [busyId, setBusyId] = (0, import_react9.useState)(null);
  const [probing, setProbing] = (0, import_react9.useState)(false);
  const [banner, setBanner] = (0, import_react9.useState)(null);
  const [searchQuery, setSearchQuery] = (0, import_react9.useState)("");
  const [activeTag, setActiveTag] = (0, import_react9.useState)(null);
  const [sortBy, setSortBy] = (0, import_react9.useState)(loadHostSort());
  const [pinnedIds, setPinnedIds] = (0, import_react9.useState)(loadPinnedHostIds());
  const [termState, setTermState] = (0, import_react9.useState)({ tabs: [], activeTabId: null });
  const terminalTabs = termState.tabs;
  const activeTabId = termState.activeTabId;
  const [alerts, setAlerts] = (0, import_react9.useState)([]);
  const [alertConfig, setAlertConfig] = (0, import_react9.useState)(null);
  const [dismissedAlerts, setDismissedAlerts] = (0, import_react9.useState)(() => /* @__PURE__ */ new Set());
  const [alertsPanelOpen, setAlertsPanelOpen] = (0, import_react9.useState)(false);
  const [notifyEnabled, setNotifyEnabled] = (0, import_react9.useState)(loadAlertNotify());
  const notifiedKeysRef = (0, import_react9.useRef)(/* @__PURE__ */ new Set());
  const [snippets, setSnippets] = (0, import_react9.useState)([]);
  const snippetsLoadedRef = (0, import_react9.useRef)(false);
  const [trendRange, setTrendRange] = (0, import_react9.useState)(loadTrendRange());
  const [trendBucket, setTrendBucket] = (0, import_react9.useState)(loadTrendBucket());
  const now0 = Date.now();
  const [customFrom, setCustomFrom] = (0, import_react9.useState)(toLocalInput(now0 - 6 * 36e5));
  const [customTo, setCustomTo] = (0, import_react9.useState)(toLocalInput(now0));
  const [seriesMap, setSeriesMap] = (0, import_react9.useState)({});
  const [trendMeta, setTrendMeta] = (0, import_react9.useState)(null);
  const [trendLoading, setTrendLoading] = (0, import_react9.useState)(false);
  const [trendError, setTrendError] = (0, import_react9.useState)(null);
  const [settings, setSettings] = (0, import_react9.useState)(null);
  const showBanner = (0, import_react9.useCallback)((kind, text) => {
    bannerSeq += 1;
    setBanner({ id: bannerSeq, kind, text });
  }, []);
  (0, import_react9.useEffect)(() => {
    if (banner === null || banner.kind !== "ok") return void 0;
    const id = banner.id;
    const timer = setTimeout(() => {
      setBanner((cur) => cur?.id === id ? null : cur);
    }, 4e3);
    return () => clearTimeout(timer);
  }, [banner]);
  const bootHashRef = (0, import_react9.useRef)(
    typeof location !== "undefined" && location.hash.startsWith("#sd-") ? location.hash : null
  );
  const customFromMs = trendRange === "custom" && customFrom.length > 0 ? Date.parse(customFrom) : void 0;
  const customToMs = trendRange === "custom" && customTo.length > 0 ? Date.parse(customTo) : void 0;
  const customReady = trendRange !== "custom" || customFromMs !== void 0 && !Number.isNaN(customFromMs) && customToMs !== void 0 && !Number.isNaN(customToMs) && customToMs > customFromMs;
  const ensureSnippetsLoaded = (0, import_react9.useCallback)(() => {
    if (snippetsLoadedRef.current) return;
    snippetsLoadedRef.current = true;
    void listSnippets().then((res) => setSnippets(res.snippets ?? [])).catch(() => {
      snippetsLoadedRef.current = false;
    });
  }, []);
  const openHostTerminal = (0, import_react9.useCallback)((host, forceNew = false) => {
    ensureSnippetsLoaded();
    setTermState((prev) => openTerminalTab(prev.tabs, host, forceNew));
    setView({ kind: "terminal" });
  }, [ensureSnippetsLoaded]);
  const handleCloseTerminalTab = (0, import_react9.useCallback)((tabId) => {
    setTermState((prev) => closeTerminalTab(prev.tabs, prev.activeTabId, tabId));
  }, []);
  (0, import_react9.useEffect)(() => {
    if (view.kind === "terminal" && terminalTabs.length === 0) {
      setView({ kind: "grid" });
    }
  }, [view.kind, terminalTabs.length]);
  const handleSelectTerminalTab = (0, import_react9.useCallback)((tabId) => {
    setTermState((prev) => prev.activeTabId === tabId ? prev : { ...prev, activeTabId: tabId });
    setView({ kind: "terminal" });
  }, []);
  const handleTabStatusChange = (0, import_react9.useCallback)((tabId, status) => {
    setTermState((prev) => {
      const nextTabs = updateTerminalTabStatus(prev.tabs, tabId, status);
      return nextTabs === prev.tabs ? prev : { ...prev, tabs: nextTabs };
    });
  }, []);
  const handleTabReconnect = (0, import_react9.useCallback)((tabId) => {
    setTermState((prev) => ({ ...prev, tabs: bumpTerminalTabReconnect(prev.tabs, tabId) }));
  }, []);
  const refreshAlerts = (0, import_react9.useCallback)(async () => {
    try {
      const res = await getAlerts();
      const next = res.alerts ?? [];
      setAlerts(next);
      if (res.config) setAlertConfig(res.config);
      if (notifyEnabled && typeof Notification !== "undefined" && Notification.permission === "granted") {
        for (const ev of next.slice(0, 3)) {
          const key = getAlertKey(ev);
          if (notifiedKeysRef.current.has(key)) continue;
          notifiedKeysRef.current.add(key);
          if (ev.kind !== "recovered") {
            try {
              new Notification(`Server Deck \xB7 ${ev.hostName}`, { body: ev.message });
            } catch {
            }
          }
        }
      } else {
        for (const ev of next) notifiedKeysRef.current.add(getAlertKey(ev));
      }
    } catch {
    }
  }, [notifyEnabled]);
  const refreshStatuses = (0, import_react9.useCallback)(async (force = false) => {
    try {
      const { statuses: list } = await getStatuses(force);
      const map = {};
      for (const s of list) map[s.id] = s;
      setStatuses(map);
    } catch {
    }
  }, []);
  const applyHashNav = (0, import_react9.useCallback)((raw, list) => {
    const mTerm = /^#sd-terminal\/(.+)$/.exec(raw);
    if (mTerm !== null) {
      const host = list.find((h) => h.id === decodeURIComponent(mTerm[1]));
      if (host !== void 0) openHostTerminal(host, false);
      return;
    }
    const mSftp = /^#sd-sftp\/(.+)$/.exec(raw);
    if (mSftp !== null) {
      const host = list.find((h) => h.id === decodeURIComponent(mSftp[1]));
      if (host !== void 0) setView({ kind: "sftp", host });
      return;
    }
    const mInspect = /^#sd-inspect\/(.+)$/.exec(raw);
    if (mInspect !== null) {
      const host = list.find((h) => h.id === decodeURIComponent(mInspect[1]));
      if (host !== void 0) setView({ kind: "inspect", host });
      return;
    }
    if (/^#sd-form/.test(raw)) setView({ kind: "form" });
    else if (/^#sd-trend/.test(raw)) setView({ kind: "trend" });
    else if (/^#sd-tunnels/.test(raw)) setView({ kind: "tunnels" });
    else if (/^#sd-snippets/.test(raw)) setView({ kind: "snippets" });
    else if (/^#sd-grid/.test(raw)) setView({ kind: "grid" });
  }, [openHostTerminal]);
  const refreshHosts = (0, import_react9.useCallback)(async () => {
    try {
      const { hosts: list } = await listHosts();
      setHosts(list);
      const raw = bootHashRef.current;
      if (raw !== null) {
        bootHashRef.current = null;
        applyHashNav(raw, list);
      }
    } catch (error) {
      showBanner("err", error instanceof Error ? error.message : String(error));
    }
  }, [applyHashNav, showBanner]);
  const hostsRef = (0, import_react9.useRef)([]);
  (0, import_react9.useEffect)(() => {
    hostsRef.current = hosts;
  }, [hosts]);
  (0, import_react9.useEffect)(() => {
    const onHash = () => {
      if (location.hash.startsWith("#sd-")) applyHashNav(location.hash, hostsRef.current);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [applyHashNav]);
  (0, import_react9.useEffect)(() => {
    if (view.kind !== "grid" && view.kind !== "trend") return void 0;
    void refreshHosts();
    void refreshStatuses(false);
    if (props.visible) void refreshAlerts();
    if (!props.visible || refreshSec <= 0) return void 0;
    const timer = setInterval(() => {
      if (document.visibilityState !== "hidden") {
        void refreshStatuses(false);
        void refreshAlerts();
      }
    }, refreshSec * 1e3);
    return () => clearInterval(timer);
  }, [view.kind, props.visible, refreshSec, refreshHosts, refreshStatuses, refreshAlerts]);
  (0, import_react9.useEffect)(() => {
    void getMetricsSettings().then((r) => setSettings(r.settings)).catch(() => {
    });
  }, []);
  const loadSeries = (0, import_react9.useCallback)(async () => {
    if (!customReady) return;
    setTrendLoading(true);
    try {
      const r = await getMetricSeries({
        range: trendRange,
        bucket: trendBucket === "auto" ? "auto" : trendBucket,
        from: customFromMs,
        to: customToMs
      });
      const map = {};
      for (const s of r.series) map[s.hostId] = s;
      setSeriesMap(map);
      setTrendMeta({ from: r.from, to: r.to, bucketUsed: r.bucketUsed });
      setTrendError(null);
    } catch (error) {
      setTrendError(error instanceof Error ? error.message : String(error));
    } finally {
      setTrendLoading(false);
    }
  }, [trendRange, trendBucket, customFromMs, customToMs, customReady]);
  (0, import_react9.useEffect)(() => {
    if (view.kind !== "trend") return void 0;
    if (!customReady) return void 0;
    void loadSeries();
    if (!props.visible) return void 0;
    const timer = setInterval(() => {
      if (document.visibilityState !== "hidden") void loadSeries();
    }, 3e4);
    return () => clearInterval(timer);
  }, [view.kind, props.visible, customReady, loadSeries]);
  const counts = (0, import_react9.useMemo)(() => summarizeHostCounts(hosts, statuses), [hosts, statuses]);
  const unreadAlerts = (0, import_react9.useMemo)(
    () => alerts.filter((a) => !dismissedAlerts.has(getAlertKey(a)) && a.kind !== "recovered"),
    [alerts, dismissedAlerts]
  );
  (0, import_react9.useEffect)(() => {
    publishDeckBadge({
      total: counts.total,
      online: counts.online,
      offline: counts.offline,
      alertCount: unreadAlerts.length
    });
  }, [counts.total, counts.online, counts.offline, unreadAlerts.length]);
  const runTest = (0, import_react9.useCallback)(async (host) => {
    setBusyId(host.id);
    setBanner(null);
    try {
      const r = await testHost(host.id);
      if (r.ok) showBanner("ok", `\u2713 ${host.name} \u8FDE\u63A5\u6210\u529F (${String(r.latencyMs ?? "?")}ms)`);
      else showBanner("err", `\u2717 ${host.name}: ${r.error ?? "\u8FDE\u63A5\u5931\u8D25"}`);
    } catch (error) {
      showBanner("err", error instanceof Error ? error.message : String(error));
    } finally {
      setBusyId(null);
    }
  }, [showBanner]);
  const runDelete = (0, import_react9.useCallback)(async (host) => {
    setBusyId(host.id);
    try {
      await deleteHost(host.id);
      setTermState((prev) => removeHostTerminalTabs(prev.tabs, prev.activeTabId, host.id));
      await refreshHosts();
      void refreshStatuses(false);
      if (view.kind === "trend") void loadSeries();
      setView((cur) => cur.kind === "trend" ? cur : { kind: "grid" });
      showBanner("ok", `\u5DF2\u5220\u9664 ${host.name}`);
    } catch (error) {
      showBanner("err", error instanceof Error ? error.message : String(error));
    } finally {
      setBusyId(null);
    }
  }, [refreshHosts, refreshStatuses, view.kind, loadSeries, showBanner]);
  const manualProbe = (0, import_react9.useCallback)(async () => {
    setProbing(true);
    try {
      await refreshStatuses(true);
      if (props.visible) void refreshAlerts();
    } finally {
      setProbing(false);
    }
  }, [refreshStatuses, refreshAlerts, props.visible]);
  const changeRefresh = (0, import_react9.useCallback)((sec) => {
    setRefreshSec(sec);
    saveRefreshSec(sec);
  }, []);
  const changeSort = (0, import_react9.useCallback)((mode) => {
    setSortBy(mode);
    saveHostSort(mode);
  }, []);
  const handleTogglePin = (0, import_react9.useCallback)((hostId) => {
    setPinnedIds((prev) => {
      const next = togglePinId(prev, hostId);
      savePinnedHostIds(next);
      return next;
    });
  }, []);
  const changeTrendRange = (0, import_react9.useCallback)((r) => {
    setTrendRange(r);
    saveTrendRange(r);
  }, []);
  const changeTrendBucket = (0, import_react9.useCallback)((b) => {
    setTrendBucket(b);
    saveTrendBucket(b);
  }, []);
  const changeCollect = (0, import_react9.useCallback)(async (sec) => {
    try {
      const r = await patchMetricsSettings({ collectIntervalSec: sec });
      setSettings(r.settings);
      showBanner("ok", `\u2713 \u91C7\u96C6\u5468\u671F\u5DF2\u6539\u4E3A ${String(sec)} \u79D2\uFF0C\u4E3B\u673A\u4FA7\u7ACB\u5373\u751F\u6548`);
    } catch (error) {
      showBanner("err", error instanceof Error ? error.message : String(error));
    }
  }, [showBanner]);
  const toggleGlobalRecording = (0, import_react9.useCallback)(async () => {
    const nextRec = settings?.recording === false;
    try {
      const r = await patchMetricsSettings({ recording: nextRec });
      setSettings(r.settings);
      showBanner("ok", nextRec ? "\u2713 \u5DF2\u6062\u590D\u5168\u5C40\u8D8B\u52BF\u8BB0\u5F55" : "\u5DF2\u6682\u505C\u5168\u5C40\u8D8B\u52BF\u8BB0\u5F55");
    } catch (error) {
      showBanner("err", error instanceof Error ? error.message : String(error));
    }
  }, [settings, showBanner]);
  const toggleHostRecording = (0, import_react9.useCallback)(async (hostId) => {
    const currentPaused = settings?.pausedHostIds ?? [];
    const isPaused = currentPaused.includes(hostId);
    const nextPaused = isPaused ? currentPaused.filter((id) => id !== hostId) : [...currentPaused, hostId];
    try {
      const r = await patchMetricsSettings({ pausedHostIds: nextPaused });
      setSettings(r.settings);
    } catch (error) {
      showBanner("err", error instanceof Error ? error.message : String(error));
    }
  }, [settings, showBanner]);
  const toggleBrowserNotify = (0, import_react9.useCallback)(async () => {
    if (!notifyEnabled) {
      if (typeof Notification !== "undefined" && Notification.permission === "default") {
        try {
          const perm = await Notification.requestPermission();
          if (perm !== "granted") {
            showBanner("err", "\u6D4F\u89C8\u5668\u672A\u6388\u4E88\u684C\u9762\u901A\u77E5\u6743\u9650");
            return;
          }
        } catch {
        }
      }
      setNotifyEnabled(true);
      saveAlertNotify(true);
    } else {
      setNotifyEnabled(false);
      saveAlertNotify(false);
    }
  }, [notifyEnabled, showBanner]);
  const toggleServerAlerts = (0, import_react9.useCallback)(async () => {
    if (alertConfig === null) return;
    try {
      const r = await patchAlertConfig({ enabled: !alertConfig.enabled });
      setAlertConfig(r.config);
    } catch (error) {
      showBanner("err", error instanceof Error ? error.message : String(error));
    }
  }, [alertConfig, showBanner]);
  const allTags = (0, import_react9.useMemo)(() => collectAllTags(hosts), [hosts]);
  const visibleHosts = (0, import_react9.useMemo)(
    () => filterAndSortHosts(hosts, statuses, { query: searchQuery, tag: activeTag, sort: sortBy, pinnedIds }),
    [hosts, statuses, searchQuery, activeTag, sortBy, pinnedIds]
  );
  const hostNameById = (0, import_react9.useMemo)(() => {
    const m = /* @__PURE__ */ new Map();
    for (const h of hosts) m.set(h.id, h.name);
    return m;
  }, [hosts]);
  const pinnedSet = (0, import_react9.useMemo)(() => new Set(pinnedIds), [pinnedIds]);
  const pausedSet = (0, import_react9.useMemo)(() => new Set(settings?.pausedHostIds ?? []), [settings]);
  const title = view.kind === "grid" ? "\u670D\u52A1\u5668" : view.kind === "import" ? "\u5BFC\u5165 SSH \u914D\u7F6E" : view.kind === "trend" ? "\u8D8B\u52BF" : view.kind === "tunnels" ? "\u7AEF\u53E3\u8F6C\u53D1" : view.kind === "snippets" ? "\u547D\u4EE4\u7247\u6BB5\u4E0E\u6279\u91CF" : view.kind === "sftp" ? `\u6587\u4EF6 \xB7 ${view.host.name}` : view.kind === "inspect" ? `\u8BCA\u65AD \xB7 ${view.host.name}` : view.kind === "form" ? view.host !== void 0 ? "\u7F16\u8F91\u4E3B\u673A" : "\u6DFB\u52A0\u670D\u52A1\u5668" : "\u7EC8\u7AEF";
  const bucketUsedText = trendMeta !== null ? { "10s": "10 \u79D2", "30s": "30 \u79D2", "1m": "1 \u5206\u949F", "5m": "5 \u5206\u949F", "15m": "15 \u5206\u949F", "1h": "1 \u5C0F\u65F6" }[trendMeta.bucketUsed] ?? trendMeta.bucketUsed : null;
  const dataStart = (0, import_react9.useMemo)(() => {
    let min;
    for (const s of Object.values(seriesMap)) {
      for (const p of s.points) {
        if (min === void 0 || p.t < min) min = p.t;
      }
    }
    return min;
  }, [seriesMap]);
  const bucketUsedMs = trendMeta !== null ? BUCKET_MS[trendMeta.bucketUsed] ?? 3e4 : 3e4;
  const sparklineBucketMs = resolveSparklineBucketMs(bucketUsedMs, settings?.collectIntervalSec);
  const showDataStart = dataStart !== void 0 && trendMeta !== null && dataStart - trendMeta.from > sparklineBucketMs * 3;
  const activeTabObj = terminalTabs.find((t) => t.tabId === activeTabId) ?? null;
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-app", children: [
    view.kind !== "terminal" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-toolbar", children: [
      view.kind !== "grid" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("button", { type: "button", className: "sd-btn", onClick: () => setView({ kind: "grid" }), children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconBack, { size: 13 }),
        " \u5361\u7247"
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("h2", { children: title }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-toolbar-actions", children: [
        view.kind === "grid" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
            "select",
            {
              className: "sd-select",
              value: refreshSec,
              onChange: (e) => changeRefresh(Number(e.target.value)),
              title: "\u72B6\u6001\u5237\u65B0\u5468\u671F(\u8BFB\u4E3B\u673A\u4FA7\u5FEB\u7167)",
              "aria-label": "\u72B6\u6001\u5237\u65B0\u5468\u671F",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: 0, children: "\u624B\u52A8" }),
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: 10, children: "10s" }),
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: 15, children: "15s" }),
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: 30, children: "30s" }),
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: 60, children: "60s" })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "sd-btn", disabled: probing, onClick: () => void manualProbe(), title: "\u7ACB\u5373\u63A2\u6D4B\u6240\u6709\u4E3B\u673A", children: probing ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("i", { className: "sd-spin" }),
            " \u63A2\u6D4B\u4E2D"
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconRefresh, { size: 13 }),
            " \u5237\u65B0"
          ] }) }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
            "button",
            {
              type: "button",
              className: "sd-btn",
              disabled: probing,
              onClick: () => {
                setBanner(null);
                setView({ kind: "import" });
              },
              title: "\u53EA\u8BFB\u68C0\u6D4B ~/.ssh/config\uFF0C\u9884\u89C8\u5E76\u786E\u8BA4\u540E\u5BFC\u5165",
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconImport, { size: 13 }),
                " \u5BFC\u5165"
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("button", { type: "button", className: "sd-btn primary", onClick: () => setView({ kind: "form" }), children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconPlus, { size: 13 }),
            " \u6DFB\u52A0"
          ] })
        ] }) : null,
        view.kind === "trend" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "sd-btn", disabled: trendLoading, onClick: () => void loadSeries(), children: trendLoading ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("i", { className: "sd-spin" }),
          " \u52A0\u8F7D\u4E2D"
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconRefresh, { size: 13 }),
          " \u5237\u65B0"
        ] }) }) : null
      ] })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
      TerminalTabsBar,
      {
        tabs: terminalTabs,
        activeTabId,
        viewingTerminal: view.kind === "terminal",
        onSelect: handleSelectTerminalTab,
        onClose: handleCloseTerminalTab,
        onDuplicateActive: activeTabObj !== null ? () => {
          const host = hosts.find((h) => h.id === activeTabObj.hostId);
          if (host !== void 0) openHostTerminal(host, true);
        } : void 0
      }
    ),
    view.kind === "grid" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-summary-bar", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "sd-summary-stat", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: `sd-dot ${counts.offline > 0 ? "offline" : counts.online > 0 ? "online" : "unknown"}` }),
        "\u5728\u7EBF ",
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("strong", { children: [
          counts.online,
          "/",
          counts.total
        ] }),
        counts.offline > 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
          " \xB7 \u79BB\u7EBF ",
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "sd-stat-off", children: counts.offline })
        ] }) : null
      ] }),
      unreadAlerts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
        "button",
        {
          type: "button",
          className: "sd-alert-pill",
          onClick: () => setAlertsPanelOpen((v) => !v),
          title: "\u67E5\u770B\u544A\u8B66\u8BB0\u5F55",
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconAlert, { size: 11 }),
            " ",
            unreadAlerts.length,
            " \u544A\u8B66"
          ]
        }
      ) : alerts.length > 0 || alertConfig !== null ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        "button",
        {
          type: "button",
          className: `sd-btn ghost sm icon-only${alertsPanelOpen ? " active" : ""}`,
          onClick: () => setAlertsPanelOpen((v) => !v),
          title: "\u544A\u8B66\u5386\u53F2\u4E0E\u8BBE\u7F6E",
          "aria-label": "\u544A\u8B66",
          children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconAlert, { size: 12 })
        }
      ) : null,
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-nav-pills", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("button", { type: "button", className: "sd-btn sm", onClick: () => setView({ kind: "trend" }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconTrend, { size: 12 }),
          " \u8D8B\u52BF"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("button", { type: "button", className: "sd-btn sm", onClick: () => setView({ kind: "tunnels" }), children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconTunnel, { size: 12 }),
          " \u8F6C\u53D1"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("button", { type: "button", className: "sd-btn sm", onClick: () => {
          ensureSnippetsLoaded();
          setView({ kind: "snippets" });
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconSnippet, { size: 12 }),
          " \u7247\u6BB5/\u6279\u91CF"
        ] })
      ] })
    ] }) : null,
    view.kind === "grid" && !alertsPanelOpen && unreadAlerts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-alert-strip", role: "status", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconAlert, { size: 13 }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
        "span",
        {
          className: "sd-alert-strip-text",
          style: { cursor: "pointer" },
          onClick: () => setAlertsPanelOpen(true),
          title: formatAlertBannerText(unreadAlerts[0]),
          children: [
            formatAlertBannerText(unreadAlerts[0]),
            unreadAlerts.length > 1 ? ` (+${String(unreadAlerts.length - 1)} \u6761)` : ""
          ]
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        "button",
        {
          type: "button",
          className: "sd-msg-close",
          "aria-label": "\u5FFD\u7565\u544A\u8B66",
          title: "\u5FFD\u7565\u5F53\u524D\u544A\u8B66",
          onClick: () => setDismissedAlerts((prev) => {
            const next = new Set(prev);
            for (const ev of unreadAlerts) next.add(getAlertKey(ev));
            return next;
          }),
          children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconClose, { size: 12 })
        }
      )
    ] }) : null,
    view.kind === "grid" && alertsPanelOpen ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-alert-panel", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-alert-panel-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("strong", { style: { fontSize: 11.5 }, children: [
          "\u544A\u8B66\u4E2D\u5FC3 (",
          alerts.length,
          ")"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { style: { display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }, children: [
          alertConfig !== null ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: `sd-btn sm${alertConfig.enabled ? " active" : ""}`, onClick: () => void toggleServerAlerts(), children: alertConfig.enabled ? "\u670D\u52A1\u7AEF\u544A\u8B66: \u5F00" : "\u670D\u52A1\u7AEF\u544A\u8B66: \u5173" }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: `sd-btn sm${notifyEnabled ? " active" : ""}`, onClick: () => void toggleBrowserNotify(), children: notifyEnabled ? "\u684C\u9762\u901A\u77E5: \u5F00" : "\u684C\u9762\u901A\u77E5: \u5173" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "sd-btn ghost sm icon-only", onClick: () => setAlertsPanelOpen(false), "aria-label": "\u6536\u8D77\u544A\u8B66\u9762\u677F", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconClose, { size: 12 }) })
        ] })
      ] }),
      alerts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "sd-hint", children: "\u6682\u65E0\u544A\u8B66\u4E8B\u4EF6\u3002" }) : alerts.slice(0, 12).map((ev) => {
        const ts = getAlertTimestamp(ev);
        const cls = ev.kind === "recovered" ? "recovered" : ev.kind === "offline" ? "crit" : "warn";
        return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: `sd-alert-item ${cls}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "sd-alert-time", children: ts > 0 ? fmtClock(ts) : "\u2014" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "sd-alert-msg", children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("strong", { children: ev.hostName }),
            " \xB7 ",
            formatAlertDetailBody(ev)
          ] })
        ] }, getAlertKey(ev));
      })
    ] }) : null,
    view.kind === "grid" && hosts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-filter-bar", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-filter-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-search-box", children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconSearch, { size: 13 }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
            "input",
            {
              className: "sd-search-input",
              value: searchQuery,
              placeholder: "\u641C\u7D22\u4E3B\u673A\u540D / IP / \u7528\u6237 / \u6807\u7B7E / \u5907\u6CE8\u2026",
              "aria-label": "\u641C\u7D22\u4E3B\u673A",
              onChange: (e) => setSearchQuery(e.target.value)
            }
          ),
          searchQuery.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "sd-search-clear", onClick: () => setSearchQuery(""), "aria-label": "\u6E05\u7A7A\u641C\u7D22", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconClose, { size: 12 }) }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
          "select",
          {
            className: "sd-select",
            value: sortBy,
            onChange: (e) => changeSort(e.target.value),
            title: "\u5361\u7247\u6392\u5E8F\u65B9\u5F0F(\u7F6E\u9876\u4E3B\u673A\u59CB\u7EC8\u4F18\u5148)",
            "aria-label": "\u6392\u5E8F\u65B9\u5F0F",
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "default", children: "\u9ED8\u8BA4\u6392\u5E8F" }),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "offline", children: "\u79BB\u7EBF\u4F18\u5148" }),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "cpu", children: "CPU \u9AD8\u2192\u4F4E" }),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "name", children: "\u540D\u79F0\u6392\u5E8F" })
            ]
          }
        )
      ] }),
      allTags.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-tag-filters", role: "group", "aria-label": "\u6309\u6807\u7B7E\u7B5B\u9009", children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
          "button",
          {
            type: "button",
            className: `sd-tag-pill${activeTag === null ? " active" : ""}`,
            onClick: () => setActiveTag(null),
            children: [
              "\u5168\u90E8 (",
              hosts.length,
              ")"
            ]
          }
        ),
        allTags.map((tag) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "button",
          {
            type: "button",
            className: `sd-tag-pill${activeTag === tag ? " active" : ""}`,
            onClick: () => setActiveTag((cur) => cur === tag ? null : tag),
            children: tag
          },
          tag
        ))
      ] }) : null
    ] }) : null,
    view.kind === "trend" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-trend-bar", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { className: "sd-tb-item", children: [
        "\u7A97\u53E3",
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("select", { value: trendRange, onChange: (e) => changeTrendRange(e.target.value), children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "1h", children: "1 \u5C0F\u65F6" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "24h", children: "24 \u5C0F\u65F6" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "7d", children: "\u4E00\u5468" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "30d", children: "\u4E00\u4E2A\u6708" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "custom", children: "\u81EA\u5B9A\u4E49" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { className: "sd-tb-item", children: [
        "\u7C92\u5EA6",
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("select", { value: trendBucket, onChange: (e) => changeTrendBucket(e.target.value), children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "auto", children: "\u81EA\u52A8" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "10s", children: "10 \u79D2" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "30s", children: "30 \u79D2" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "1m", children: "1 \u5206\u949F" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "5m", children: "5 \u5206\u949F" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "15m", children: "15 \u5206\u949F" }),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "1h", children: "1 \u5C0F\u65F6" })
        ] })
      ] }),
      trendRange === "custom" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { className: "sd-tb-item", children: [
          "\u8D77",
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("input", { type: "datetime-local", value: customFrom, onChange: (e) => setCustomFrom(e.target.value) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { className: "sd-tb-item", children: [
          "\u6B62",
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("input", { type: "datetime-local", value: customTo, onChange: (e) => setCustomTo(e.target.value) })
        ] })
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { className: "sd-tb-item", title: "\u4E3B\u673A\u4FA7\u91C7\u96C6\u5468\u671F(\u5E38\u9A7B,\u4E0E\u9762\u677F\u662F\u5426\u6253\u5F00\u65E0\u5173)", children: [
        "\u91C7\u96C6",
        /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
          "select",
          {
            value: String(settings?.collectIntervalSec ?? 10),
            onChange: (e) => void changeCollect(Number(e.target.value)),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "10", children: "10 \u79D2" }),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "30", children: "30 \u79D2" }),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "60", children: "1 \u5206\u949F" }),
              /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "300", children: "5 \u5206\u949F" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        "button",
        {
          type: "button",
          className: `sd-btn sm${settings?.recording === false ? " active" : ""}`,
          onClick: () => void toggleGlobalRecording(),
          title: settings?.recording === false ? "\u6062\u590D\u6240\u6709\u4E3B\u673A\u8D8B\u52BF\u8BB0\u5F55" : "\u6682\u505C\u5168\u5C40\u8D8B\u52BF\u8BB0\u5F55",
          children: settings?.recording === false ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconPlay, { size: 11 }),
            " \u6062\u590D\u8BB0\u5F55"
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconPause, { size: 11 }),
            " \u6682\u505C\u8BB0\u5F55"
          ] })
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "sd-tb-meta", children: trendError !== null ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { style: { color: "var(--sd-danger-text)" }, children: [
        "\u2717 ",
        trendError
      ] }) : trendMeta !== null ? `${fmtClock(trendMeta.from)} \u2192 ${fmtClock(trendMeta.to)} \xB7 \u7C92\u5EA6 ${bucketUsedText ?? "\u2014"}${showDataStart ? ` \xB7 \u6570\u636E\u81EA ${fmtClock(dataStart ?? 0)} \u8D77` : ""}${settings?.recording === false ? " \xB7 \u5168\u5C40\u5DF2\u6682\u505C" : ""}` : customReady ? "\u52A0\u8F7D\u4E2D\u2026" : "\u8BF7\u9009\u62E9\u6709\u6548\u7684\u81EA\u5B9A\u4E49\u8D77\u6B62\u65F6\u95F4" })
    ] }) : null,
    banner !== null && view.kind !== "terminal" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "sd-banner-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: `sd-msg ${banner.kind}`, role: "status", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "sd-msg-text", children: banner.text }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "sd-msg-close", onClick: () => setBanner(null), "aria-label": "\u5173\u95ED\u63D0\u793A", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconClose, { size: 12 }) })
    ] }) }) : null,
    view.kind === "grid" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "sd-body", children: hosts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-empty", children: [
      "\u8FD8\u6CA1\u6709\u670D\u52A1\u5668\u3002",
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("br", {}),
      "\u70B9\u53F3\u4E0A\u89D2\u300C\u6DFB\u52A0\u300D\u624B\u5DE5\u5F55\u5165\uFF0C\u6216\u7528\u300C\u5BFC\u5165\u300D\u53EA\u8BFB\u68C0\u6D4B SSH \u914D\u7F6E\u540E\u52FE\u9009\u786E\u8BA4\u3002"
    ] }) : visibleHosts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-empty", children: [
      "\u6CA1\u6709\u5339\u914D\u300C",
      searchQuery || activeTag,
      "\u300D\u7684\u670D\u52A1\u5668\u3002",
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("br", {}),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "sd-btn", style: { marginTop: 8 }, onClick: () => {
        setSearchQuery("");
        setActiveTag(null);
      }, children: "\u6E05\u9664\u7B5B\u9009\u6761\u4EF6" })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "sd-grid", children: visibleHosts.map((h) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
      ServerCard,
      {
        host: h,
        status: statuses[h.id],
        jumpName: h.jumpHostId ? hostNameById.get(h.jumpHostId) : void 0,
        pinned: pinnedSet.has(h.id),
        busy: busyId === h.id,
        onTogglePin: () => handleTogglePin(h.id),
        onTerminal: () => openHostTerminal(h, false),
        onSftp: () => setView({ kind: "sftp", host: h }),
        onInspect: () => setView({ kind: "inspect", host: h }),
        onTest: () => void runTest(h),
        onEdit: () => setView({ kind: "form", host: h }),
        onDelete: () => void runDelete(h)
      },
      h.id
    )) }) }) : null,
    view.kind === "trend" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "sd-body", children: hosts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "sd-empty", children: "\u8FD8\u6CA1\u6709\u670D\u52A1\u5668\u3002\u5148\u56DE\u5361\u7247\u89C6\u56FE\u6DFB\u52A0\u6216\u5BFC\u5165\u3002" }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "sd-tgrid", children: hosts.map((h) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
      TrendCard,
      {
        host: h,
        status: statuses[h.id],
        series: seriesMap[h.id],
        from: trendMeta?.from ?? (customReady && customFromMs !== void 0 ? customFromMs : Date.now() - 36e5),
        to: trendMeta?.to ?? (customReady && customToMs !== void 0 ? customToMs : Date.now()),
        bucketMs: sparklineBucketMs,
        paused: pausedSet.has(h.id),
        busy: busyId === h.id,
        onTogglePause: () => void toggleHostRecording(h.id),
        onTerminal: () => openHostTerminal(h, false),
        onSftp: () => setView({ kind: "sftp", host: h }),
        onInspect: () => setView({ kind: "inspect", host: h }),
        onTest: () => void runTest(h),
        onEdit: () => setView({ kind: "form", host: h }),
        onDelete: () => void runDelete(h)
      },
      h.id
    )) }) }) : null,
    view.kind === "import" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(ImportView, { onCancel: () => setView({ kind: "grid" }), onImported: () => {
      void refreshHosts();
    } }) : null,
    view.kind === "form" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "sd-body", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
      HostForm,
      {
        initial: view.host,
        hosts,
        onCancel: () => setView({ kind: "grid" }),
        onSaved: (host) => {
          showBanner("ok", `\u2713 \u5DF2\u4FDD\u5B58 ${host.name}`);
          setView({ kind: "grid" });
          void refreshHosts();
        }
      }
    ) }) : null,
    view.kind === "sftp" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(SftpView, { host: view.host, onBack: () => setView({ kind: "grid" }) }) : null,
    view.kind === "inspect" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(InspectView, { host: view.host, onBack: () => setView({ kind: "grid" }) }) : null,
    view.kind === "tunnels" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(TunnelsView, { hosts }) : null,
    view.kind === "snippets" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(SnippetsView, { hosts, statuses, snippets, onSnippetsChange: setSnippets }) : null,
    terminalTabs.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: view.kind === "terminal" ? "sd-term-dock" : "sd-term-dock hidden", children: terminalTabs.map((tab) => {
      const isTabActive = view.kind === "terminal" && activeTabId === tab.tabId;
      return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: isTabActive ? "sd-term-slot" : "sd-term-slot hidden", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        TerminalPane,
        {
          tabId: tab.tabId,
          hostId: tab.hostId,
          name: tab.name,
          endpoint: tab.endpoint,
          active: isTabActive,
          status: tab.status,
          reconnectSeq: tab.reconnectSeq,
          snippets,
          onStatusChange: (st) => handleTabStatusChange(tab.tabId, st),
          onReconnect: () => handleTabReconnect(tab.tabId),
          onCloseTab: () => handleCloseTerminalTab(tab.tabId),
          onBack: () => setView({ kind: "grid" })
        }
      ) }, tab.tabId);
    }) }) : null
  ] });
}
function dotClass(state) {
  switch (state) {
    case "online":
      return "sd-dot online";
    case "offline":
      return "sd-dot offline";
    case "probing":
      return "sd-dot probing";
    default:
      return "sd-dot unknown";
  }
}
function Meter(props) {
  const v = props.value;
  const cls = v === void 0 ? "" : valueClass(v);
  const text = formatMeterValue(v, props.usedBytes, props.totalBytes);
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-meter", title: text, children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("b", { children: props.label }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "sd-bar", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("i", { className: cls, style: { width: `${v === void 0 ? 0 : Math.min(100, v)}%` } }) }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "sd-meter-val", children: text })
  ] });
}
function NetLine(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-meter sd-net", title: props.title, children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("b", { children: props.label }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "sd-net-val", children: [
      "\u2193 ",
      props.left
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "sd-net-val", children: [
      "\u2191 ",
      props.right
    ] })
  ] });
}
function CardFooterActions(props) {
  const [confirming, setConfirming] = (0, import_react9.useState)(false);
  if (confirming) {
    return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "sd-card-foot", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "sd-confirm-inline", style: { flex: 1 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { style: { flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: [
        "\u786E\u8BA4\u5220\u9664\u300C",
        props.hostName,
        "\u300D\u53CA\u5176\u8D8B\u52BF\u8BB0\u5F55\uFF1F"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        "button",
        {
          type: "button",
          className: "sd-btn danger-solid sm",
          disabled: props.busy,
          onClick: () => {
            setConfirming(false);
            props.onDelete();
          },
          children: "\u5220\u9664"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "sd-btn sm", onClick: () => setConfirming(false), children: "\u53D6\u6D88" })
    ] }) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-card-foot", children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
      "button",
      {
        type: "button",
        className: "sd-btn primary sm",
        disabled: props.busy || props.offline,
        onClick: props.onTerminal,
        title: props.offline ? "\u4E3B\u673A\u5F53\u524D\u79BB\u7EBF" : "\u6253\u5F00\u4EA4\u4E92\u7EC8\u7AEF",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconTerminal, { size: 12 }),
          " \u7EC8\u7AEF"
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
      "button",
      {
        type: "button",
        className: "sd-btn sm",
        disabled: props.busy || props.offline,
        onClick: props.onSftp,
        title: props.offline ? "\u4E3B\u673A\u5F53\u524D\u79BB\u7EBF" : "SFTP \u6587\u4EF6\u7BA1\u7406",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconFolder, { size: 12 }),
          " \u6587\u4EF6"
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
      "button",
      {
        type: "button",
        className: "sd-btn sm",
        disabled: props.busy || props.offline,
        onClick: props.onInspect,
        title: props.offline ? "\u4E3B\u673A\u5F53\u524D\u79BB\u7EBF" : "\u6309\u9700\u4E3B\u673A\u8BCA\u65AD",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconActivity, { size: 12 }),
          " \u8BE6\u60C5"
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "sd-card-foot-right", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "sd-btn sm", disabled: props.busy, onClick: props.onTest, title: "\u6D4B\u8BD5 SSH \u8FDE\u901A\u6027", children: props.busy ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("i", { className: "sd-spin" }) : "\u6D4B\u8BD5" }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "sd-btn ghost sm icon-only", onClick: props.onEdit, title: "\u7F16\u8F91\u4E3B\u673A", "aria-label": "\u7F16\u8F91", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconEdit, { size: 13 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "sd-btn ghost danger sm icon-only", disabled: props.busy, onClick: () => setConfirming(true), title: "\u5220\u9664\u4E3B\u673A", "aria-label": "\u5220\u9664", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconTrash, { size: 13 }) })
    ] })
  ] });
}
function ServerCard(props) {
  const { host, status } = props;
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: `sd-card${props.pinned ? " pinned" : ""}`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-card-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: dotClass(status?.state), title: status?.state ?? "unknown" }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "sd-name", title: host.name, children: host.name }),
      props.jumpName ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "sd-tag jump", title: `\u7ECF\u7531\u8DF3\u677F\u673A ${props.jumpName}`, children: [
        "via ",
        props.jumpName
      ] }) : null,
      (host.tags ?? []).slice(0, 2).map((t) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "sd-tag", children: t }, t)),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        "button",
        {
          type: "button",
          className: `sd-pin-btn${props.pinned ? " pinned" : ""}`,
          onClick: props.onTogglePin,
          title: props.pinned ? "\u53D6\u6D88\u7F6E\u9876" : "\u7F6E\u9876\u6B64\u4E3B\u673A",
          "aria-label": props.pinned ? `\u53D6\u6D88\u7F6E\u9876 ${host.name}` : `\u7F6E\u9876 ${host.name}`,
          children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconPin, { size: 13, filled: props.pinned })
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-line", children: [
      host.username,
      "@",
      host.host,
      ":",
      String(host.port)
    ] }),
    host.notes && host.notes.trim().length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "sd-notes", title: host.notes, children: host.notes }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-line", children: [
      status?.osName ?? "\u7CFB\u7EDF\u672A\u77E5",
      status?.uptimeText !== void 0 && status.uptimeText.length > 0 ? ` \xB7 \u5DF2\u8FD0\u884C ${status.uptimeText}` : "",
      status?.cores !== void 0 ? ` \xB7 ${String(status.cores)} \u6838` : "",
      status?.latencyMs !== void 0 ? ` \xB7 ${String(status.latencyMs)}ms` : ""
    ] }),
    status?.state === "offline" && status.error !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-line err", title: status.error, children: [
      "\u2717 ",
      status.error.length > 64 ? `${status.error.slice(0, 64)}\u2026` : status.error
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-meters", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Meter, { label: "CPU", value: status?.cpuPercent }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Meter, { label: "\u5185\u5B58", value: status?.memPercent, usedBytes: status?.memUsedBytes, totalBytes: status?.memTotalBytes }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(Meter, { label: "\u78C1\u76D8", value: status?.diskPercent, usedBytes: status?.diskUsedBytes, totalBytes: status?.diskTotalBytes }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        NetLine,
        {
          label: "\u7F51\u901F",
          left: formatBps(status?.netRxBps),
          right: formatBps(status?.netTxBps),
          title: "\u5B9E\u65F6\u63A5\u6536 / \u53D1\u9001"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        NetLine,
        {
          label: "\u672C\u6708",
          left: formatBytes(status?.monthRxBytes),
          right: formatBytes(status?.monthTxBytes),
          title: status?.monthKey !== void 0 ? `\u672C\u6708\u7D2F\u8BA1 ${status.monthKey}\uFF08\u63A5\u6536 / \u53D1\u9001\uFF09` : "\u672C\u6708\u7D2F\u8BA1\u63A5\u6536 / \u53D1\u9001"
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
      CardFooterActions,
      {
        hostName: host.name,
        offline: status?.state === "offline",
        busy: props.busy,
        onTerminal: props.onTerminal,
        onSftp: props.onSftp,
        onInspect: props.onInspect,
        onTest: props.onTest,
        onEdit: props.onEdit,
        onDelete: props.onDelete
      }
    )
  ] });
}
function TrendMetric(props) {
  const sum = props.series !== void 0 ? props.series[props.field] : void 0;
  const latest = sum?.latest;
  const tip = sum !== void 0 && sum.samples > 0 ? `\u6700\u9AD8 ${fmtPct(sum.max)} \xB7 \u6700\u4F4E ${fmtPct(sum.min)} \xB7 \u6837\u672C ${String(sum.samples)}` : "\u6682\u65E0\u5386\u53F2\u6837\u672C(\u8BB0\u5F55\u5F00\u542F\u540E\u7EA6\u4E00\u4E2A\u91C7\u96C6\u5468\u671F\u51FA\u73B0\u7B2C\u4E00\u4E2A\u70B9)";
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-tmetric", title: tip, children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-tmetric-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("b", { children: props.label }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "sd-tval", children: [
        "\u73B0 ",
        fmtPct(latest)
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "sd-tval dim", children: [
        "\u5747 ",
        fmtPct(sum?.avg)
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
      Sparkline,
      {
        points: props.series?.points ?? [],
        field: props.field,
        from: props.from,
        to: props.to,
        bucketMs: props.bucketMs,
        height: 44,
        grid: true,
        linkedHoverT: props.linkedHoverT,
        onHoverChange: props.onHoverChange
      }
    )
  ] });
}
function TrendNetMetric(props) {
  const rxLatest = props.series?.netRx?.latest;
  const txLatest = props.series?.netTx?.latest;
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-tmetric", title: "\u5B9E\u65F6\u63A5\u6536(\u5B9E\u7EBF) / \u53D1\u9001(\u865A\u7EBF)\u7F51\u7EDC\u901F\u7387\u8D8B\u52BF", children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-tmetric-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("b", { children: "\u7F51\u901F" }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "sd-tval rx", children: [
        "\u2193 ",
        formatBps(rxLatest)
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("span", { className: "sd-tval tx", children: [
        "\u2191 ",
        formatBps(txLatest)
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
      NetSparkline,
      {
        points: props.series?.points ?? [],
        from: props.from,
        to: props.to,
        bucketMs: props.bucketMs,
        height: 44,
        grid: true,
        linkedHoverT: props.linkedHoverT,
        onHoverChange: props.onHoverChange
      }
    )
  ] });
}
function TrendCard(props) {
  const { host, status } = props;
  const [linkedHoverT, setLinkedHoverT] = (0, import_react9.useState)(null);
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-card sd-tcard", children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-card-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: dotClass(status?.state), title: status?.state ?? "unknown" }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "sd-name", title: host.name, children: host.name }),
      props.paused ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "sd-tag jump", children: "\u5DF2\u6682\u505C" }) : null,
      (host.tags ?? []).slice(0, 2).map((t) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "sd-tag", children: t }, t)),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        "button",
        {
          type: "button",
          className: `sd-btn ghost sm icon-only${props.paused ? " active" : ""}`,
          onClick: props.onTogglePause,
          title: props.paused ? "\u6062\u590D\u6B64\u4E3B\u673A\u7684\u8D8B\u52BF\u8BB0\u5F55" : "\u6682\u505C\u6B64\u4E3B\u673A\u7684\u8D8B\u52BF\u8BB0\u5F55",
          "aria-label": props.paused ? `\u6062\u590D ${host.name} \u8BB0\u5F55` : `\u6682\u505C ${host.name} \u8BB0\u5F55`,
          children: props.paused ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconPlay, { size: 12 }) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(IconPause, { size: 12 })
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-line", children: [
      host.username,
      "@",
      host.host,
      ":",
      String(host.port),
      status?.latencyMs !== void 0 ? ` \xB7 ${String(status.latencyMs)}ms` : ""
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-tmetrics", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(TrendMetric, { label: "CPU", series: props.series, field: "cpu", from: props.from, to: props.to, bucketMs: props.bucketMs, linkedHoverT, onHoverChange: setLinkedHoverT }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(TrendMetric, { label: "\u5185\u5B58", series: props.series, field: "mem", from: props.from, to: props.to, bucketMs: props.bucketMs, linkedHoverT, onHoverChange: setLinkedHoverT }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(TrendMetric, { label: "\u78C1\u76D8", series: props.series, field: "disk", from: props.from, to: props.to, bucketMs: props.bucketMs, linkedHoverT, onHoverChange: setLinkedHoverT }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(TrendNetMetric, { series: props.series, from: props.from, to: props.to, bucketMs: props.bucketMs, linkedHoverT, onHoverChange: setLinkedHoverT })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-taxis", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: fmtClock(props.from) }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: fmtClock(props.to) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
      CardFooterActions,
      {
        hostName: host.name,
        offline: status?.state === "offline",
        busy: props.busy,
        onTerminal: props.onTerminal,
        onSftp: props.onSftp,
        onInspect: props.onInspect,
        onTest: props.onTest,
        onEdit: props.onEdit,
        onDelete: props.onDelete
      }
    )
  ] });
}
function HostForm(props) {
  const editing = props.initial;
  const [name2, setName] = (0, import_react9.useState)(editing?.name ?? "");
  const [host, setHost] = (0, import_react9.useState)(editing?.host ?? "");
  const [port, setPort] = (0, import_react9.useState)(String(editing?.port ?? 22));
  const [username, setUsername] = (0, import_react9.useState)(editing?.username ?? "");
  const [auth, setAuth] = (0, import_react9.useState)(editing?.auth ?? "key");
  const [keyPath, setKeyPath] = (0, import_react9.useState)(editing?.keyPath ?? "~/.ssh/id_ed25519");
  const [jumpHostId, setJumpHostId] = (0, import_react9.useState)(() => {
    const id = editing?.jumpHostId;
    return id !== void 0 && props.hosts.some((h) => h.id === id) ? id : "";
  });
  const [tags, setTags] = (0, import_react9.useState)((editing?.tags ?? []).join(","));
  const [notes, setNotes] = (0, import_react9.useState)(editing?.notes ?? "");
  const [password, setPassword] = (0, import_react9.useState)("");
  const [passphrase, setPassphrase] = (0, import_react9.useState)("");
  const [sshKeys, setSshKeys] = (0, import_react9.useState)([]);
  const [saving, setSaving] = (0, import_react9.useState)(false);
  const [testing, setTesting] = (0, import_react9.useState)(false);
  const [testResult, setTestResult] = (0, import_react9.useState)(null);
  const [error, setError] = (0, import_react9.useState)(null);
  (0, import_react9.useEffect)(() => {
    let active = true;
    void listSshKeys().then((res) => {
      if (active) setSshKeys(res.keys ?? []);
    }).catch(() => {
    });
    return () => {
      active = false;
    };
  }, []);
  const secretDirty = password.length > 0 || passphrase.length > 0;
  const secretHint = editing !== void 0 && !secretDirty ? editing.auth === "password" ? "(\u7559\u7A7A = \u4E0D\u4FEE\u6539\u5DF2\u5B58\u5BC6\u7801)" : "(\u7559\u7A7A = \u4E0D\u4FEE\u6539\u5DF2\u5B58\u53E3\u4EE4)" : "";
  const buildInput = (0, import_react9.useCallback)(() => {
    const p = Number(port);
    if (host.trim().length === 0 || username.trim().length === 0) {
      setError("\u4E3B\u673A\u5730\u5740\u4E0E\u7528\u6237\u540D\u4E3A\u5FC5\u586B");
      return null;
    }
    if (!Number.isInteger(p) || p < 1 || p > 65535) {
      setError("\u7AEF\u53E3\u5FC5\u987B\u662F 1-65535 \u7684\u6574\u6570");
      return null;
    }
    return {
      name: name2.trim(),
      host: host.trim(),
      port: p,
      username: username.trim(),
      auth,
      keyPath: auth === "key" ? keyPath.trim() : void 0,
      jumpHostId: jumpHostId || null,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      notes: notes.trim(),
      ...password.length > 0 ? { password } : {},
      ...passphrase.length > 0 ? { passphrase } : {}
    };
  }, [name2, host, port, username, auth, keyPath, jumpHostId, tags, notes, password, passphrase]);
  const runUnsavedTest = (0, import_react9.useCallback)(async () => {
    setError(null);
    setTestResult(null);
    const input = buildInput();
    if (input === null) return;
    setTesting(true);
    try {
      const r = await testUnsavedHost({
        ...input,
        ...editing !== void 0 ? { id: editing.id } : {}
      });
      setTestResult(r.ok ? { ok: true, text: `\u2713 \u8FDE\u63A5\u6D4B\u8BD5\u901A\u8FC7 (${String(r.latencyMs ?? "?")}ms)` } : { ok: false, text: `\u2717 \u8FDE\u63A5\u5931\u8D25: ${r.error ?? "\u672A\u77E5\u9519\u8BEF"}` });
    } catch (e) {
      setTestResult({ ok: false, text: `\u2717 ${e instanceof Error ? e.message : String(e)}` });
    } finally {
      setTesting(false);
    }
  }, [buildInput, editing]);
  const submit = (0, import_react9.useCallback)(async () => {
    setError(null);
    const input = buildInput();
    if (input === null) return;
    setSaving(true);
    try {
      const result = editing !== void 0 ? await updateHost(editing.id, input) : await createHost(input);
      props.onSaved(result.host);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }, [buildInput, editing, props]);
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-form", children: [
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { children: [
      "\u5C55\u793A\u540D",
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("input", { value: name2, onChange: (e) => setName(e.target.value), placeholder: "\u5982 \u751F\u4EA7\u7F51\u5173(\u7559\u7A7A\u5219\u7528 user@host)" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { children: [
        "\u4E3B\u673A\u5730\u5740 *",
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("input", { value: host, onChange: (e) => setHost(e.target.value), placeholder: "IP \u6216\u57DF\u540D" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { style: { maxWidth: 96, minWidth: 78 }, children: [
        "\u7AEF\u53E3",
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("input", { value: port, onChange: (e) => setPort(e.target.value) })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { children: [
      "\u7528\u6237\u540D *",
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("input", { value: username, onChange: (e) => setUsername(e.target.value), placeholder: "root" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { children: [
      "\u8BA4\u8BC1\u65B9\u5F0F",
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("select", { value: auth, onChange: (e) => setAuth(e.target.value), children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "key", children: "\u79C1\u94A5\u6587\u4EF6" }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "password", children: "\u5BC6\u7801" }),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "agent", children: "SSH Agent" })
      ] })
    ] }),
    auth === "key" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { children: [
      "\u79C1\u94A5\u8DEF\u5F84",
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
        "input",
        {
          list: "sd-ssh-keys",
          value: keyPath,
          onChange: (e) => setKeyPath(e.target.value),
          placeholder: "~/.ssh/id_ed25519"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("datalist", { id: "sd-ssh-keys", children: sshKeys.map((k) => /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: k }, k)) })
    ] }) : null,
    auth === "password" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { children: [
      "\u5BC6\u7801 ",
      secretHint,
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("input", { type: "password", value: password, onChange: (e) => setPassword(e.target.value), autoComplete: "off" })
    ] }) : null,
    auth === "key" ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { children: [
      "\u79C1\u94A5\u53E3\u4EE4 ",
      secretHint,
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("input", { type: "password", value: passphrase, onChange: (e) => setPassphrase(e.target.value), autoComplete: "off" })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { children: [
      "\u8DF3\u677F\u673A(\u53EF\u9009)",
      /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("select", { value: jumpHostId, onChange: (e) => setJumpHostId(e.target.value), children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("option", { value: "", children: "\u76F4\u8FDE" }),
        props.hosts.filter((h) => h.id !== editing?.id).map((h) => /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("option", { value: h.id, children: [
          h.name,
          "(",
          h.host,
          ")"
        ] }, h.id))
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "sd-line", children: "\u8FDE\u63A5\u65F6\u5148\u767B\u5F55\u8DF3\u677F\u673A\uFF0C\u518D\u8F6C\u53D1\u5230\u76EE\u6807\uFF1B\u8DF3\u677F\u673A\u4F7F\u7528\u81EA\u5DF1\u7684\u8BA4\u8BC1\u3002" }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { children: [
      "\u6807\u7B7E(\u9017\u53F7\u5206\u9694)",
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("input", { value: tags, onChange: (e) => setTags(e.target.value), placeholder: "\u751F\u4EA7, \u534E\u4E1C" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("label", { children: [
      "\u5907\u6CE8",
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("textarea", { value: notes, onChange: (e) => setNotes(e.target.value), placeholder: "\u7528\u9014\u3001\u673A\u623F\u3001\u8FD0\u7EF4\u8BF4\u660E(\u53EF\u9009)" })
    ] }),
    error !== null ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "sd-msg err", children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "sd-msg-text", children: error }) }) : null,
    testResult !== null ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: `sd-msg ${testResult.ok ? "ok" : "err"}`, children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "sd-msg-text", children: testResult.text }) }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)("div", { className: "sd-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "sd-btn primary", disabled: saving || testing, onClick: () => void submit(), children: saving ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("i", { className: "sd-spin" }),
        " \u4FDD\u5B58\u4E2D"
      ] }) : "\u4FDD\u5B58" }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "sd-btn", disabled: saving || testing, onClick: () => void runUnsavedTest(), children: testing ? /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("i", { className: "sd-spin" }),
        " \u6D4B\u8BD5\u4E2D"
      ] }) : "\u6D4B\u8BD5\u8FDE\u63A5" }),
      /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("button", { type: "button", className: "sd-btn", onClick: props.onCancel, children: "\u53D6\u6D88" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", { className: "sd-line", children: "\u5BC6\u7801/\u53E3\u4EE4\u53EA\u4FDD\u5B58\u5728\u672C\u673A ~/.dsh/server-deck.secrets.json(0600)\uFF0C\u4E0D\u968F\u53F0\u8D26\u56DE\u4F20\u3002" })
  ] });
}

// src/client/xterm-css.generated.ts
var XTERM_CSS = `/**
 * Copyright (c) 2014 The xterm.js authors. All rights reserved.
 * Copyright (c) 2012-2013, Christopher Jeffrey (MIT License)
 * https://github.com/chjj/term.js
 * @license MIT
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 *
 * Originally forked from (with the author's permission):
 *   Fabrice Bellard's javascript vt100 for jslinux:
 *   http://bellard.org/jslinux/
 *   Copyright (c) 2011 Fabrice Bellard
 *   The original design remains. The terminal itself
 *   has been extended to include xterm CSI codes, among
 *   other features.
 */

/**
 *  Default styles for xterm.js
 */

.xterm {
    cursor: text;
    position: relative;
    user-select: none;
    -ms-user-select: none;
    -webkit-user-select: none;
}

.xterm.focus,
.xterm:focus {
    outline: none;
}

.xterm .xterm-helpers {
    position: absolute;
    top: 0;
    /**
     * The z-index of the helpers must be higher than the canvases in order for
     * IMEs to appear on top.
     */
    z-index: 5;
}

.xterm .xterm-helper-textarea {
    padding: 0;
    border: 0;
    margin: 0;
    /* Move textarea out of the screen to the far left, so that the cursor is not visible */
    position: absolute;
    opacity: 0;
    left: -9999em;
    top: 0;
    width: 0;
    height: 0;
    z-index: -5;
    /** Prevent wrapping so the IME appears against the textarea at the correct position */
    white-space: nowrap;
    overflow: hidden;
    resize: none;
}

.xterm .composition-view {
    /* TODO: Composition position got messed up somewhere */
    background: #000;
    color: #FFF;
    display: none;
    position: absolute;
    white-space: nowrap;
    z-index: 1;
}

.xterm .composition-view.active {
    display: block;
}

.xterm .xterm-viewport {
    /* On OS X this is required in order for the scroll bar to appear fully opaque */
    background-color: #000;
    overflow-y: scroll;
    cursor: default;
    position: absolute;
    right: 0;
    left: 0;
    top: 0;
    bottom: 0;
}

.xterm .xterm-screen {
    position: relative;
}

.xterm .xterm-screen canvas {
    position: absolute;
    left: 0;
    top: 0;
}

.xterm .xterm-scroll-area {
    visibility: hidden;
}

.xterm-char-measure-element {
    display: inline-block;
    visibility: hidden;
    position: absolute;
    top: 0;
    left: -9999em;
    line-height: normal;
}

.xterm.enable-mouse-events {
    /* When mouse events are enabled (eg. tmux), revert to the standard pointer cursor */
    cursor: default;
}

.xterm.xterm-cursor-pointer,
.xterm .xterm-cursor-pointer {
    cursor: pointer;
}

.xterm.column-select.focus {
    /* Column selection mode */
    cursor: crosshair;
}

.xterm .xterm-accessibility:not(.debug),
.xterm .xterm-message {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    right: 0;
    z-index: 10;
    color: transparent;
    pointer-events: none;
}

.xterm .xterm-accessibility-tree:not(.debug) *::selection {
  color: transparent;
}

.xterm .xterm-accessibility-tree {
  user-select: text;
  white-space: pre;
}

.xterm .live-region {
    position: absolute;
    left: -9999px;
    width: 1px;
    height: 1px;
    overflow: hidden;
}

.xterm-dim {
    /* Dim should not apply to background, so the opacity of the foreground color is applied
     * explicitly in the generated class and reset to 1 here */
    opacity: 1 !important;
}

.xterm-underline-1 { text-decoration: underline; }
.xterm-underline-2 { text-decoration: double underline; }
.xterm-underline-3 { text-decoration: wavy underline; }
.xterm-underline-4 { text-decoration: dotted underline; }
.xterm-underline-5 { text-decoration: dashed underline; }

.xterm-overline {
    text-decoration: overline;
}

.xterm-overline.xterm-underline-1 { text-decoration: overline underline; }
.xterm-overline.xterm-underline-2 { text-decoration: overline double underline; }
.xterm-overline.xterm-underline-3 { text-decoration: overline wavy underline; }
.xterm-overline.xterm-underline-4 { text-decoration: overline dotted underline; }
.xterm-overline.xterm-underline-5 { text-decoration: overline dashed underline; }

.xterm-strikethrough {
    text-decoration: line-through;
}

.xterm-screen .xterm-decoration-container .xterm-decoration {
	z-index: 6;
	position: absolute;
}

.xterm-screen .xterm-decoration-container .xterm-decoration.xterm-decoration-top-layer {
	z-index: 7;
}

.xterm-decoration-overview-ruler {
    z-index: 8;
    position: absolute;
    top: 0;
    right: 0;
    pointer-events: none;
}

.xterm-decoration-top {
    z-index: 2;
    position: relative;
}
`;

// src/client/styles.ts
var STYLE_ID = "server-deck-styles";
var APP_CSS = `
/* ---- \u6D45/\u6DF1\u8272\u81EA\u9002\u5E94\u8BED\u4E49\u4EE4\u724C ---- */
.sd-app{
  --sd-bg-base:var(--dsw-alias-bg-base,transparent);
  --sd-surface:var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-layer-1,rgba(128,128,128,.07)));
  --sd-surface-subtle:var(--dsw-alias-bg-layer-1,rgba(128,128,128,.05));
  --sd-surface-elevated:var(--dsw-alias-tooltip-bg,var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base,#f6f8fa)));
  --sd-surface-hover:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.13));
  --sd-surface-active:var(--dsw-alias-interactive-bg-active,rgba(128,128,128,.2));
  --sd-border:var(--dsw-alias-border-l1,rgba(128,128,128,.22));
  --sd-border-strong:var(--dsw-alias-border-l2,rgba(128,128,128,.35));
  --sd-text:var(--dsw-alias-label-primary,inherit);
  --sd-text-muted:var(--dsw-alias-label-secondary,color-mix(in srgb,currentColor 70%,transparent));
  --sd-text-dim:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary,color-mix(in srgb,currentColor 55%,transparent)));
  --sd-accent:var(--dsw-alias-brand-primary,var(--dsw-alias-button-primary-fill,#2563eb));
  --sd-accent-hover:var(--dsw-alias-button-primary-hover,#1d4ed8);
  --sd-accent-text:var(--dsw-alias-brand-text,var(--dsw-alias-link,var(--dsw-alias-brand-primary,#2563eb)));
  --sd-accent-ink:var(--dsw-alias-label-primary-inverted,#ffffff);
  --sd-accent-soft:color-mix(in srgb,var(--sd-accent) 13%,transparent);
  --sd-ok:var(--dsw-alias-state-success-primary,#1f883d);
  --sd-ok-soft:var(--dsw-alias-state-success-tertiary,color-mix(in srgb,var(--sd-ok) 14%,transparent));
  --sd-warn:var(--dsw-alias-state-warn-primary,#b26a00);
  --sd-warn-soft:var(--dsw-alias-state-warn-tertiary,color-mix(in srgb,var(--sd-warn) 15%,transparent));
  --sd-danger:var(--dsw-alias-state-danger-primary,var(--dsw-alias-state-error-primary,#cf222e));
  --sd-danger-text:var(--dsw-alias-label-error,var(--sd-danger));
  --sd-danger-soft:var(--dsw-alias-interactive-bg-hover-danger,color-mix(in srgb,var(--sd-danger) 13%,transparent));
  --sd-idle:var(--dsw-alias-state-idle-primary,#6e7781);
  --sd-crosshair:var(--dsw-alias-label-tertiary,color-mix(in srgb,currentColor 45%,transparent));
  --sd-net-rx:var(--dsw-alias-state-business-primary,#0969da);
  --sd-net-tx:var(--dsw-alias-state-warn-primary,#bf8700);
  --sd-shadow:0 4px 14px rgba(0,0,0,.16);
  display:flex;flex-direction:column;height:100%;min-height:0;min-width:0;
  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'PingFang SC','Microsoft YaHei',sans-serif;
  background:transparent;color:var(--sd-text);container-type:inline-size;box-sizing:border-box}
@media (prefers-color-scheme:dark){
  .sd-app{
    --sd-surface-elevated:var(--dsw-alias-tooltip-bg,var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base,#161b22)));
    --sd-ok:var(--dsw-alias-state-success-primary,#3fb950);
    --sd-warn:var(--dsw-alias-state-warn-primary,#d29922);
    --sd-danger:var(--dsw-alias-state-danger-primary,var(--dsw-alias-state-error-primary,#f85149));
    --sd-net-rx:var(--dsw-alias-state-business-primary,#58a6ff);
    --sd-net-tx:var(--dsw-alias-state-warn-primary,#e3b341);
    --sd-shadow:0 4px 16px rgba(0,0,0,.42)}
}
.sd-app *,.sd-app *::before,.sd-app *::after{box-sizing:border-box}
.sd-ico{flex:none;display:inline-block;vertical-align:middle}

/* ---- \u9876\u90E8\u4E3B\u5DE5\u5177\u680F ---- */
.sd-toolbar{display:flex;align-items:center;gap:6px;row-gap:6px;flex-wrap:wrap;padding:8px 10px;
  border-bottom:1px solid var(--sd-border);flex:none;min-width:0}
.sd-toolbar h2{margin:0;font-size:13px;font-weight:600;
  flex:0 1 auto;min-width:24px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  color:var(--sd-text)}
.sd-toolbar-spacer{flex:1 1 auto;min-width:4px}
.sd-toolbar-actions{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-left:auto}

/* ---- \u901A\u7528\u6309\u94AE / \u63A7\u4EF6 ---- */
.sd-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;
  border:1px solid var(--sd-border);border-radius:6px;
  background:var(--sd-surface);color:var(--sd-text);
  font-size:11px;line-height:1.35;padding:4px 8px;
  cursor:pointer;white-space:nowrap;flex:none;
  transition:background-color .14s,border-color .14s,color .14s}
.sd-btn:hover:not(:disabled){background:var(--sd-surface-hover);border-color:var(--sd-border-strong)}
.sd-btn:active:not(:disabled){background:var(--sd-surface-active)}
.sd-btn:focus-visible{outline:2px solid var(--sd-accent);outline-offset:1px}
.sd-btn.primary{background:var(--sd-accent);border-color:var(--sd-accent);color:var(--sd-accent-ink)}
.sd-btn.primary:hover:not(:disabled){background:var(--sd-accent-hover);border-color:var(--sd-accent-hover)}
.sd-btn.danger{color:var(--sd-danger-text)}
.sd-btn.danger:hover:not(:disabled){background:var(--sd-danger);border-color:var(--sd-danger);color:#fff}
.sd-btn.danger-solid{background:var(--sd-danger);border-color:var(--sd-danger);color:#fff}
.sd-btn.danger-solid:hover:not(:disabled){opacity:.9}
.sd-btn.ghost{background:transparent;border-color:transparent;color:var(--sd-text-muted)}
.sd-btn.ghost:hover:not(:disabled){background:var(--sd-surface-hover);color:var(--sd-text);border-color:transparent}
.sd-btn.active{background:var(--sd-accent-soft);border-color:var(--sd-accent);color:var(--sd-accent-text)}
.sd-btn.icon-only{padding:4px 6px}
.sd-btn.sm{padding:2px 6px;font-size:10.5px}
.sd-btn:disabled{opacity:.48;cursor:default}

/* ---- \u591A\u7EC8\u7AEF\u4FDD\u6D3B\u6807\u7B7E\u680F ---- */
.sd-term-strip{display:flex;align-items:center;gap:5px;padding:5px 10px;flex:none;
  overflow-x:auto;border-bottom:1px solid var(--sd-border);background:var(--sd-surface-subtle)}
.sd-term-strip::-webkit-scrollbar{height:4px}
.sd-term-pill{display:inline-flex;align-items:center;gap:5px;max-width:190px;flex:none;
  border:1px solid var(--sd-border);border-radius:14px;padding:2px 6px 2px 8px;
  background:var(--sd-surface);color:var(--sd-text-muted);font-size:11px;cursor:pointer;
  transition:background-color .14s,border-color .14s,color .14s}
.sd-term-pill:hover{background:var(--sd-surface-hover);color:var(--sd-text)}
.sd-term-pill.active{background:var(--sd-accent-soft);border-color:var(--sd-accent);color:var(--sd-accent-text);font-weight:500}
.sd-term-pill-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.sd-term-pill-x{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;
  border:none;border-radius:50%;background:transparent;color:inherit;padding:0;cursor:pointer;opacity:.7;flex:none}
.sd-term-pill-x:hover{opacity:1;background:var(--sd-surface-active)}
.sd-term-dock{display:flex;flex-direction:column;flex:1;min-height:0;min-width:0}
.sd-term-dock.hidden{display:none}
.sd-term-slot{display:flex;flex:1;min-height:0;min-width:0;flex-direction:column}
.sd-term-slot.hidden{display:none}

/* ---- \u6458\u8981\u6761\u4E0E\u7B5B\u9009\u680F ---- */
.sd-summary-bar{display:flex;align-items:center;gap:6px;row-gap:5px;flex-wrap:wrap;
  padding:6px 10px;border-bottom:1px solid var(--sd-border);flex:none;font-size:11px;color:var(--sd-text-muted)}
.sd-summary-stat{display:inline-flex;align-items:center;gap:5px;font-variant-numeric:tabular-nums;white-space:nowrap}
.sd-summary-stat strong{color:var(--sd-text);font-weight:600}
.sd-summary-stat .sd-stat-off{color:var(--sd-danger-text);font-weight:600}
.sd-nav-pills{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-left:auto}
.sd-alert-pill{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--sd-danger);
  border-radius:12px;padding:1px 7px;font-size:10.5px;background:var(--sd-danger-soft);
  color:var(--sd-danger-text);cursor:pointer;font-weight:500}
.sd-alert-pill:hover{background:var(--sd-danger);color:#fff}

.sd-filter-bar{display:flex;flex-direction:column;gap:6px;padding:7px 10px;
  border-bottom:1px solid var(--sd-border);flex:none}
.sd-filter-row{display:flex;align-items:center;gap:6px;min-width:0}
.sd-search-box{position:relative;display:flex;align-items:center;flex:1;min-width:0}
.sd-search-box .sd-ico{position:absolute;left:8px;color:var(--sd-text-dim);pointer-events:none}
.sd-search-input{width:100%;min-width:0;border:1px solid var(--sd-border);border-radius:6px;
  background:var(--sd-surface-subtle);color:var(--sd-text);font-size:11.5px;
  padding:4px 24px 4px 26px;outline:none}
.sd-search-input:focus{border-color:var(--sd-accent);background:var(--sd-bg-base)}
.sd-search-clear{position:absolute;right:4px;border:none;background:transparent;color:var(--sd-text-dim);
  padding:2px;cursor:pointer;display:inline-flex;border-radius:4px}
.sd-search-clear:hover{color:var(--sd-text);background:var(--sd-surface-hover)}
.sd-select{border:1px solid var(--sd-border);border-radius:6px;background:var(--sd-surface);
  color:var(--sd-text);font-size:11px;padding:4px 6px;outline:none;cursor:pointer;flex:none}
.sd-select:focus{border-color:var(--sd-accent)}
.sd-tag-filters{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
.sd-tag-pill{border:1px solid var(--sd-border);border-radius:10px;padding:1px 8px;
  background:transparent;color:var(--sd-text-muted);font-size:10.5px;cursor:pointer;transition:all .12s}
.sd-tag-pill:hover{background:var(--sd-surface-hover);color:var(--sd-text)}
.sd-tag-pill.active{background:var(--sd-accent-soft);border-color:var(--sd-accent);color:var(--sd-accent-text);font-weight:500}

/* ---- \u544A\u8B66\u6761\u4E0E\u62BD\u5C49 ---- */
.sd-alert-strip{display:flex;align-items:center;gap:8px;padding:6px 10px;flex:none;
  background:var(--sd-danger-soft);border-bottom:1px solid color-mix(in srgb,var(--sd-danger) 35%,transparent);
  color:var(--sd-danger-text);font-size:11.5px}
.sd-alert-strip-text{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-alert-panel{display:flex;flex-direction:column;gap:6px;padding:8px 10px;flex:none;
  border-bottom:1px solid var(--sd-border);background:var(--sd-surface-subtle);max-height:210px;overflow:auto;font-size:11.5px}
.sd-alert-panel-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.sd-alert-item{display:flex;align-items:baseline;gap:8px;padding:5px 8px;border-radius:6px;
  border:1px solid var(--sd-border);background:var(--sd-surface)}
.sd-alert-item.recovered{border-color:color-mix(in srgb,var(--sd-ok) 40%,transparent)}
.sd-alert-item.warn{border-color:color-mix(in srgb,var(--sd-warn) 40%,transparent)}
.sd-alert-item.crit{border-color:color-mix(in srgb,var(--sd-danger) 40%,transparent)}
.sd-alert-time{font-size:10px;color:var(--sd-text-dim);font-variant-numeric:tabular-nums;flex:none}
.sd-alert-msg{flex:1;min-width:0;color:var(--sd-text);overflow-wrap:anywhere}

/* ---- \u6D88\u606F\u6A2A\u5E45(\u53EF\u5173\u95ED) ---- */
.sd-banner-wrap{padding:8px 10px 0;flex:none}
.sd-msg{display:flex;align-items:center;gap:8px;font-size:12px;border-radius:7px;padding:6px 9px;
  border:1px solid transparent}
.sd-msg-text{flex:1;min-width:0;overflow-wrap:anywhere}
.sd-msg-close{border:none;background:transparent;color:inherit;cursor:pointer;padding:2px;
  display:inline-flex;border-radius:4px;opacity:.75;flex:none}
.sd-msg-close:hover{opacity:1;background:var(--sd-surface-hover)}
.sd-msg.err{background:var(--sd-danger-soft);border-color:color-mix(in srgb,var(--sd-danger) 30%,transparent);color:var(--sd-danger-text)}
.sd-msg.ok{background:var(--sd-ok-soft);border-color:color-mix(in srgb,var(--sd-ok) 30%,transparent);color:var(--sd-ok)}
.sd-msg.warn{background:var(--sd-warn-soft);border-color:color-mix(in srgb,var(--sd-warn) 30%,transparent);color:var(--sd-warn)}

/* ---- \u4E3B\u4F53\u6EDA\u52A8\u533A & \u5361\u7247\u7F51\u683C ---- */
.sd-body{flex:1;min-height:0;min-width:0;overflow:auto;padding:10px}
.sd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.sd-card{border:1px solid var(--sd-border);border-radius:10px;
  padding:10px 12px;display:flex;flex-direction:column;gap:6px;min-width:0;
  background:var(--sd-surface);transition:border-color .15s,box-shadow .15s}
.sd-card:hover{border-color:color-mix(in srgb,var(--sd-accent) 55%,var(--sd-border))}
.sd-card.pinned{border-color:color-mix(in srgb,var(--sd-warn) 45%,var(--sd-border))}
.sd-card-head{display:flex;align-items:center;gap:6px;min-width:0}
.sd-dot{width:8px;height:8px;border-radius:50%;flex:none;display:inline-block}
.sd-dot.online{background:var(--sd-ok);box-shadow:0 0 6px color-mix(in srgb,var(--sd-ok) 65%,transparent)}
.sd-dot.offline{background:var(--sd-danger)}
.sd-dot.probing{background:var(--sd-warn);animation:sd-pulse 1s infinite alternate}
.sd-dot.unknown{background:var(--sd-idle)}
@keyframes sd-pulse{from{opacity:.38}to{opacity:1}}
.sd-name{font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;color:var(--sd-text)}
.sd-pin-btn{border:none;background:transparent;color:var(--sd-text-dim);padding:2px;cursor:pointer;
  display:inline-flex;border-radius:4px;flex:none;transition:color .12s,background-color .12s}
.sd-pin-btn:hover{background:var(--sd-surface-hover);color:var(--sd-warn)}
.sd-pin-btn.pinned{color:var(--sd-warn)}
.sd-tags{display:flex;gap:4px;flex-wrap:wrap;align-items:center}
.sd-tag{font-size:10px;padding:1px 6px;border-radius:8px;
  background:var(--sd-accent-soft);color:var(--sd-accent-text);white-space:nowrap}
.sd-tag.jump{background:var(--sd-warn-soft);color:var(--sd-warn)}
.sd-tag.ok{background:var(--sd-ok-soft);color:var(--sd-ok)}
.sd-tag.err{background:var(--sd-danger-soft);color:var(--sd-danger-text)}
.sd-tag.neutral{background:var(--sd-surface-hover);color:var(--sd-text-muted)}
.sd-line{font-size:11px;color:var(--sd-text-muted);
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-line.err{color:var(--sd-danger-text)}
.sd-notes{font-size:11px;color:var(--sd-text-dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-meters{display:flex;flex-direction:column;gap:5px;margin-top:2px}
.sd-meter{display:flex;align-items:center;gap:6px;font-size:10.5px;color:var(--sd-text-muted);min-width:0}
.sd-meter b{width:28px;text-align:right;font-weight:500;flex:none}
.sd-bar{flex:1;min-width:36px;height:5px;border-radius:3px;background:color-mix(in srgb,var(--sd-text) 12%,transparent);overflow:hidden}
.sd-bar i{display:block;height:100%;border-radius:3px;background:var(--sd-ok);transition:width .25s ease}
.sd-bar i.warn{background:var(--sd-warn)}.sd-bar i.bad{background:var(--sd-danger)}
.sd-meter-val{min-width:38px;max-width:118px;text-align:right;font-variant-numeric:tabular-nums;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:none;color:var(--sd-text)}
.sd-net{gap:6px}
.sd-net-val{flex:1;min-width:0;font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-card-foot{display:flex;align-items:center;gap:5px;margin-top:4px;flex-wrap:wrap}
.sd-card-foot-right{display:inline-flex;align-items:center;gap:4px;margin-left:auto}
.sd-confirm-inline{display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:6px;
  background:var(--sd-danger-soft);border:1px solid color-mix(in srgb,var(--sd-danger) 35%,transparent);
  font-size:10.5px;color:var(--sd-danger-text)}

/* ---- \u8D8B\u52BF\u89C6\u56FE ---- */
.sd-trend-bar{display:flex;align-items:center;gap:8px;row-gap:6px;flex-wrap:wrap;padding:7px 10px;
  border-bottom:1px solid var(--sd-border);flex:none;
  font-size:11px;color:var(--sd-text-muted)}
.sd-tb-item{display:inline-flex;align-items:center;gap:5px;white-space:nowrap;font-size:11px;color:var(--sd-text-muted)}
.sd-tb-item select,.sd-tb-item input{border:1px solid var(--sd-border);
  border-radius:6px;background:var(--sd-surface);
  color:var(--sd-text);font-size:11px;padding:3px 6px;outline:none}
.sd-tb-item select{cursor:pointer}
.sd-tb-meta{font-size:10.5px;color:var(--sd-text-dim);
  font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.sd-tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}
.sd-tcard .sd-tmetrics{display:flex;flex-direction:column;gap:8px;margin-top:4px}
.sd-taxis{display:flex;justify-content:space-between;font-size:9.5px;
  color:var(--sd-text-dim);font-variant-numeric:tabular-nums;padding:0 2px}
.sd-tmetric{display:flex;flex-direction:column;gap:3px}
.sd-tmetric-head{display:flex;align-items:baseline;gap:7px;font-size:10.5px;
  color:var(--sd-text-muted);flex-wrap:wrap}
.sd-tmetric-head b{width:30px;text-align:right;font-weight:500;flex:none}
.sd-tval{font-variant-numeric:tabular-nums;color:var(--sd-text)}
.sd-tval.dim{color:var(--sd-text-dim)}
.sd-tval.rx{color:var(--sd-net-rx)}
.sd-tval.tx{color:var(--sd-net-tx)}
.sd-spark-wrap{position:relative;overflow:visible}
.sd-spark{width:100%;display:block;border-radius:4px;background:color-mix(in srgb,var(--sd-text) 5%,transparent);cursor:crosshair}
.sd-spark-tip{position:absolute;top:3px;z-index:4;display:inline-flex;gap:6px;align-items:baseline;
  padding:2px 7px;border-radius:5px;pointer-events:none;white-space:nowrap;
  background:var(--sd-surface-elevated);border:1px solid var(--sd-border-strong);
  box-shadow:var(--sd-shadow);font-size:10px;font-variant-numeric:tabular-nums;line-height:1.35}
.sd-spark-tip b{font-weight:600;color:var(--sd-text-muted)}
.sd-spark-tip span{color:var(--sd-text)}

/* ---- \u7A7A\u72B6\u6001 / \u8868\u5355 ---- */
.sd-empty{padding:36px 16px;text-align:center;color:var(--sd-text-muted);font-size:12.5px;line-height:1.8}
.sd-hint{font-size:11px;color:var(--sd-text-dim);padding:2px 2px 6px}
.sd-form{display:flex;flex-direction:column;gap:9px;max-width:460px}
.sd-form label{display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--sd-text-muted)}
.sd-form input,.sd-form select,.sd-form textarea{border:1px solid var(--sd-border);
  border-radius:6px;background:var(--sd-surface-subtle);color:var(--sd-text);
  padding:6px 8px;font-size:12px;outline:none;font-family:inherit}
.sd-form textarea{resize:vertical;min-height:64px;line-height:1.45}
.sd-form input:focus,.sd-form select:focus,.sd-form textarea:focus{border-color:var(--sd-accent);background:var(--sd-bg-base)}
.sd-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.sd-row>label{flex:1;min-width:120px}

/* ---- \u4EA4\u4E92\u7EC8\u7AEF ---- */
.sd-term-wrap{display:flex;flex:1;min-height:0;min-width:0;flex-direction:column;
  overflow:hidden;container-type:inline-size;background:var(--dsw-alias-bg-base,transparent)}
.sd-term-head{display:flex;align-items:center;gap:6px;padding:6px 10px;flex:none;
  min-width:0;overflow:hidden;background:transparent;
  border-bottom:1px solid var(--sd-border)}
.sd-term-head .sd-title{font-size:12px;font-weight:600;flex:1;min-width:0;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--sd-text)}
.sd-term-head .sd-line{flex:0 1 auto;min-width:0;max-width:34%;text-align:right}
.sd-term-controls{display:inline-flex;align-items:center;gap:3px;flex:none}
.sd-term-search{display:flex;align-items:center;gap:6px;padding:5px 10px;flex:none;
  border-bottom:1px solid var(--sd-border);background:var(--sd-surface-subtle);font-size:11px}
.sd-term-search input{flex:1;min-width:80px;border:1px solid var(--sd-border);border-radius:5px;
  background:var(--sd-surface);color:var(--sd-text);padding:3px 7px;font-size:11.5px;outline:none}
.sd-term-search input:focus{border-color:var(--sd-accent)}
.sd-term-snippets{position:relative;display:inline-flex}
@container (max-width:540px){.sd-term-head .sd-line{display:none}}
@container (max-width:360px){.sd-term-head .sd-term-hide-narrow{display:none}}
.sd-term-snippets-menu{position:absolute;top:calc(100% + 4px);right:0;z-index:20;
  width:260px;max-width:85vw;max-height:260px;overflow:auto;
  border:1px solid var(--sd-border-strong);border-radius:8px;padding:4px;
  background:var(--sd-surface-elevated);box-shadow:var(--sd-shadow);display:flex;flex-direction:column;gap:2px}
.sd-term-snippet-item{display:flex;flex-direction:column;gap:2px;text-align:left;width:100%;
  border:none;border-radius:6px;background:transparent;color:var(--sd-text);
  padding:6px 8px;cursor:pointer;font-size:11.5px}
.sd-term-snippet-item:hover{background:var(--sd-surface-hover)}
.sd-term-snippet-cmd{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  font-size:10.5px;color:var(--sd-text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-term-body{flex:1;min-height:0;min-width:0;position:relative;overflow:hidden;background:#0d1117}
.sd-term-body[data-term-theme="light"]{background:#f8fafc}
.sd-term-body .xterm,.sd-term-body .xterm .xterm-viewport,
.sd-term-body .xterm .xterm-screen{background:transparent!important}
.sd-term-body .xterm{padding:6px 8px;height:100%}

/* ---- SSH \u5BFC\u5165\u9884\u89C8 ---- */
.sd-import{display:flex;flex-direction:column;gap:10px;font-size:12px}
.sd-import-intro{margin:0;color:var(--sd-text-muted);line-height:1.6}
.sd-import-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.sd-import-list{display:flex;flex-direction:column;border-top:1px solid var(--sd-border)}
.sd-import-item{display:flex;align-items:flex-start;gap:8px;padding:10px 0;
  border-bottom:1px solid var(--sd-border)}
.sd-import-item input{margin:3px 0;flex:none;accent-color:var(--sd-accent)}
.sd-import-detail{display:flex;flex-direction:column;gap:4px;min-width:0;
  color:var(--sd-text-muted);overflow-wrap:anywhere;line-height:1.5}
.sd-import-name{display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-weight:600;color:var(--sd-text)}
.sd-import-item.invalid .sd-import-detail{color:var(--sd-danger-text)}
.sd-import-summary{line-height:1.6}

/* ---- Batch 3: SFTP \u6587\u4EF6\u7BA1\u7406\u5668 ---- */
.sd-sftp{display:flex;flex-direction:column;flex:1;min-height:0;min-width:0}
.sd-sftp-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:7px 10px;
  border-bottom:1px solid var(--sd-border);flex:none}
.sd-crumbs{display:flex;align-items:center;gap:2px;flex-wrap:wrap;flex:1;min-width:120px;font-size:11.5px}
.sd-crumb{border:none;background:transparent;color:var(--sd-accent-text);padding:2px 5px;
  border-radius:4px;cursor:pointer;font-size:11.5px;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-crumb:hover{background:var(--sd-surface-hover)}
.sd-crumb.current{color:var(--sd-text);font-weight:600}
.sd-crumb-sep{color:var(--sd-text-dim);font-size:10px}
.sd-dropzone{position:relative;flex:1;min-height:0;overflow:auto;padding:8px 10px}
.sd-dropzone.dragging{outline:2px dashed var(--sd-accent);outline-offset:-4px;background:var(--sd-accent-soft)}
.sd-table{width:100%;border-collapse:collapse;font-size:11.5px}
.sd-table th{text-align:left;font-weight:500;font-size:10.5px;color:var(--sd-text-dim);
  padding:5px 6px;border-bottom:1px solid var(--sd-border);white-space:nowrap}
.sd-table td{padding:6px;border-bottom:1px solid var(--sd-border);vertical-align:middle;color:var(--sd-text)}
.sd-table tr:hover td{background:var(--sd-surface-subtle)}
.sd-file-btn{display:inline-flex;align-items:center;gap:6px;border:none;background:transparent;
  color:var(--sd-text);padding:0;cursor:pointer;font-size:11.5px;text-align:left;max-width:220px}
.sd-file-btn:hover{color:var(--sd-accent-text);text-decoration:underline}
.sd-file-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;font-variant-numeric:tabular-nums}
.sd-editor-wrap{display:flex;flex-direction:column;gap:8px;flex:1;min-height:0;padding:10px}
.sd-editor-head{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.sd-editor-area{flex:1;min-height:240px;width:100%;border:1px solid var(--sd-border);border-radius:6px;
  padding:8px 10px;background:var(--sd-surface-subtle);color:var(--sd-text);
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.5;resize:none;outline:none}
.sd-editor-area:focus{border-color:var(--sd-accent)}

/* ---- Batch 3: Inspect \u4E3B\u673A\u8BCA\u65AD\u9762\u677F ---- */
.sd-section{border:1px solid var(--sd-border);border-radius:9px;padding:10px 12px;
  background:var(--sd-surface);display:flex;flex-direction:column;gap:8px}
.sd-section-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.sd-section-title{margin:0;font-size:12px;font-weight:600;color:var(--sd-text);display:inline-flex;align-items:center;gap:6px}
.sd-stack{display:flex;flex-direction:column;gap:10px}
.sd-kv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px}
.sd-kv{padding:6px 8px;border-radius:6px;background:var(--sd-surface-subtle);border:1px solid var(--sd-border)}
.sd-kv-label{font-size:10px;color:var(--sd-text-dim)}
.sd-kv-val{font-size:12px;font-weight:600;color:var(--sd-text);font-variant-numeric:tabular-nums;margin-top:2px;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* ---- Batch 3: Tunnels & Snippets ---- */
.sd-subtabs{display:flex;align-items:center;gap:4px;padding:6px 10px;
  border-bottom:1px solid var(--sd-border);flex:none}
.sd-check-grid{display:flex;flex-wrap:wrap;gap:6px}
.sd-check-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:6px;
  border:1px solid var(--sd-border);background:var(--sd-surface);font-size:11px;cursor:pointer;color:var(--sd-text)}
.sd-check-chip.selected{background:var(--sd-accent-soft);border-color:var(--sd-accent);color:var(--sd-accent-text)}
.sd-check-chip input{margin:0;accent-color:var(--sd-accent)}
.sd-pre{margin:0;padding:8px 10px;border-radius:6px;background:var(--sd-surface-subtle);
  border:1px solid var(--sd-border);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  font-size:11px;line-height:1.45;overflow:auto;max-height:220px;white-space:pre-wrap;word-break:break-word;color:var(--sd-text)}
.sd-pre.err{border-color:color-mix(in srgb,var(--sd-danger) 35%,transparent);color:var(--sd-danger-text)}

/* ---- \u4FA7\u680F\u6807\u9898\u539F\u751F\u5FBD\u6807 ---- */
.sd-nav-title{display:inline-flex;align-items:center;gap:5px}
.sd-nav-badge{display:inline-flex;align-items:center;justify-content:center;min-width:15px;height:15px;
  padding:0 4px;border-radius:8px;font-size:10px;font-weight:600;line-height:1;
  background:var(--dsw-alias-state-danger-primary,#cf222e);color:#fff;font-variant-numeric:tabular-nums}
.sd-nav-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-success-primary,#1f883d);flex:none}

/* ---- \u7A84\u4FA7\u680F\u9002\u914D(340px-420px) ---- */
@container (max-width:420px){
  .sd-toolbar{padding:7px 8px;gap:5px}
  .sd-summary-bar{padding:5px 8px}
  .sd-filter-bar{padding:6px 8px}
  .sd-body{padding:8px}
  .sd-grid,.sd-tgrid{grid-template-columns:1fr}
  .sd-hide-xs{display:none}
}

.sd-spin{display:inline-block;width:11px;height:11px;border:2px solid var(--sd-border-strong);
  border-top-color:var(--sd-accent);border-radius:50%;animation:sd-rot .8s linear infinite;vertical-align:-2px}
@keyframes sd-rot{to{transform:rotate(360deg)}}
`;
function ensureStyles() {
  const existing = document.getElementById(STYLE_ID);
  if (existing !== null) {
    existing.setAttribute("data-plugin", "dsh-server-deck");
    existing.setAttribute("data-plugin-css", "dsh-server-deck/styles");
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.setAttribute("data-plugin", "dsh-server-deck");
  style.setAttribute("data-plugin-css", "dsh-server-deck/styles");
  style.textContent = `${APP_CSS}
${XTERM_CSS}`;
  document.head.appendChild(style);
}

// src/client/mount.ts
var TAB_ID = "server-deck:servers";
var NATIVE_ID = "dsh-server-deck";
var NATIVE_KIND = "server-deck";
var GRACE_MS = 3e3;
function serverIcon(size = 16) {
  return (0, import_react10.createElement)(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 16 16",
      fill: "none",
      "aria-hidden": true,
      style: { flex: "none", display: "block" }
    },
    (0, import_react10.createElement)("rect", { x: 1.5, y: 2.2, width: 13, height: 4.9, rx: 1.2, stroke: "currentColor", strokeWidth: 1.3 }),
    (0, import_react10.createElement)("rect", { x: 1.5, y: 8.9, width: 13, height: 4.9, rx: 1.2, stroke: "currentColor", strokeWidth: 1.3 }),
    (0, import_react10.createElement)("circle", { cx: 4.6, cy: 4.65, r: 1, fill: "currentColor" }),
    (0, import_react10.createElement)("circle", { cx: 4.6, cy: 11.35, r: 1, fill: "currentColor" }),
    (0, import_react10.createElement)("path", { d: "M7.5 4.65h4.3M7.5 11.35h4.3", stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round" })
  );
}
function NativeBody(props) {
  const visible = resolveNativeTabVisible(props?.useTabInfo);
  return (0, import_react10.createElement)(ServerDeckApp, { visible });
}
function mountServerDeck(ctx) {
  ensureStyles();
  const bootHash = typeof location !== "undefined" && location.hash.startsWith("#sd-") ? location.hash : null;
  let form = "none";
  let nativeDisposer = null;
  let tabDisposer = null;
  let drawerDisposer = null;
  let fiberDisposer;
  let seatDisposer;
  let nativeOpen = null;
  let sidebarOpen = null;
  const openActiveTab = () => {
    if (form === "native") nativeOpen?.();
    else if (form === "sidebar") sidebarOpen?.();
  };
  const descriptor = {
    id: TAB_ID,
    title: () => "\u670D\u52A1\u5668",
    icon: serverIcon,
    order: 45,
    single: true,
    component: (props) => (0, import_react10.createElement)(ServerDeckApp, { visible: props.visible })
  };
  if (typeof ctx.inject === "function") {
    try {
      const seat = ctx.inject(["sidebarRightTabs", "sidebarRight"], (injected) => {
        const tabs = injected.get("sidebarRightTabs");
        if (tabs === void 0 || typeof tabs.register !== "function") return;
        const sidebarRight = injected.get("sidebarRight");
        if (form === "sidebar") {
          tabDisposer?.();
          tabDisposer = null;
        }
        form = "native";
        const disposeType = tabs.register({
          id: NATIVE_ID,
          kind: NATIVE_KIND,
          priority: "extension",
          title: () => "\u670D\u52A1\u5668",
          guide: [{
            id: NATIVE_ID,
            order: 45,
            title: () => "\u670D\u52A1\u5668",
            icon: (props) => serverIcon(props.size ?? 16)
          }]
        });
        const slots = ctx.slots;
        const disposeSlots = [];
        if (slots !== void 0) {
          disposeSlots.push(
            slots.inject("sidebar.right.pane.tab", () => slots.register({
              name: "sidebar.right.pane.tab",
              key: NATIVE_ID,
              inject: (sessionId) => ({ sessionId })
            }, NativeBody)),
            slots.inject("sidebar.right.pane.tab.title", () => slots.register({
              name: "sidebar.right.pane.tab.title",
              key: NATIVE_ID,
              inject: () => ({})
            }, NativeTitle))
          );
        } else {
          console.warn("[server-deck] ctx.slots \u4E0D\u53EF\u7528,\u539F\u751F\u5185\u5BB9\u4F53\u672A\u6CE8\u518C");
        }
        nativeOpen = () => {
          try {
            sidebarRight?.openTab(NATIVE_KIND);
          } catch (error) {
            console.warn("[server-deck] \u539F\u751F openTab \u5931\u8D25:", error);
          }
        };
        let disposedNative = false;
        const disposeNative = () => {
          if (disposedNative) return;
          disposedNative = true;
          for (const dispose of [...disposeSlots].reverse()) dispose();
          disposeType();
          nativeOpen = null;
          if (form === "native") form = "none";
          if (nativeDisposer === disposeNative) nativeDisposer = null;
        };
        nativeDisposer = disposeNative;
        if (typeof injected.effect === "function") {
          injected.effect(() => disposeNative, "server-deck: native right sidebar");
        }
        if (bootHash !== null) nativeOpen();
        globalThis.__serverDeck = { open: openActiveTab };
        if (drawerDisposer !== null) {
          drawerDisposer();
          drawerDisposer = null;
        }
        return disposeNative;
      });
      seatDisposer = typeof seat?.dispose === "function" ? () => seat.dispose?.() : void 0;
    } catch (error) {
      console.warn("[server-deck] \u539F\u751F\u53F3\u4FA7\u680F\u7B49\u5F85\u542F\u52A8\u5931\u8D25:", error);
    }
  }
  if (typeof ctx.plugin === "function") {
    try {
      const fiber = ctx.plugin({
        name: "server-deck:sidebar-tab",
        inject: ["betterSidebar"],
        apply: (inner) => {
          inner.effect(() => {
            if (form === "native") return () => void 0;
            try {
              tabDisposer = inner.betterSidebar.registerTab(descriptor) ?? null;
            } catch (error) {
              console.warn("[server-deck] registerTab \u5931\u8D25:", error);
              return;
            }
            form = "sidebar";
            sidebarOpen = () => {
              try {
                inner.betterSidebar.openTab?.({ type: TAB_ID, path: "#auto", title: "\u670D\u52A1\u5668" });
              } catch (error) {
                console.warn("[server-deck] open \u5931\u8D25:", error);
              }
            };
            if (bootHash !== null) {
              try {
                inner.betterSidebar.openTab?.({ type: TAB_ID, path: "#boot", title: "\u670D\u52A1\u5668" });
              } catch (error) {
                console.warn("[server-deck] \u6DF1\u94FE\u6253\u5F00\u9875\u7B7E\u5931\u8D25:", error);
              }
            }
            globalThis.__serverDeck = { open: openActiveTab };
            if (drawerDisposer !== null) {
              drawerDisposer();
              drawerDisposer = null;
            }
            return () => {
              tabDisposer = null;
              sidebarOpen = null;
              if (form === "sidebar") form = "none";
            };
          }, "server-deck: register tab");
        }
      });
      fiberDisposer = typeof fiber?.dispose === "function" ? () => fiber.dispose?.() : void 0;
    } catch (error) {
      console.warn("[server-deck] \u52A8\u6001\u5B50\u63D2\u4EF6\u542F\u52A8\u5931\u8D25:", error);
    }
  } else {
    console.warn("[server-deck] ctx.plugin \u4E0D\u53EF\u7528,\u4EC5\u72EC\u7ACB\u9762\u677F\u5F62\u6001\u53EF\u7528");
  }
  const started = Date.now();
  const timer = setInterval(() => {
    if (form !== "none" || drawerDisposer !== null) {
      clearInterval(timer);
      return;
    }
    if (Date.now() - started > GRACE_MS) {
      clearInterval(timer);
      drawerDisposer = mountStandalone();
    }
  }, 250);
  return () => {
    clearInterval(timer);
    drawerDisposer?.();
    nativeDisposer?.();
    tabDisposer?.();
    seatDisposer?.();
    fiberDisposer?.();
  };
}
function mountStandalone() {
  const host = document.createElement("div");
  host.setAttribute("data-serverdeck-host", "");
  host.style.cssText = [
    "position:fixed",
    "top:0",
    "right:0",
    "bottom:0",
    "z-index:40",
    "display:flex",
    "align-items:stretch",
    "pointer-events:none"
  ].join(";");
  document.body.appendChild(host);
  const width = loadPanelWidth();
  const panel = document.createElement("div");
  panel.style.cssText = [
    "pointer-events:auto",
    "width:100%",
    "height:100%",
    "position:relative",
    "display:flex",
    "flex-direction:column",
    "background:var(--dsw-alias-bg-layer-1,var(--dsw-alias-bg-base,Canvas))",
    "border-left:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.22))",
    "box-shadow:-12px 0 32px rgba(0,0,0,.18)",
    "color:var(--dsw-alias-label-primary,CanvasText)",
    "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif"
  ].join(";");
  host.appendChild(panel);
  const inner = document.createElement("div");
  inner.style.cssText = "flex:1;min-height:0;position:relative";
  panel.appendChild(inner);
  const toggle = document.createElement("button");
  toggle.title = "\u6536\u8D77\u670D\u52A1\u5668\u9762\u677F";
  toggle.textContent = "\u203A";
  toggle.style.cssText = [
    "position:absolute",
    "left:-13px",
    "top:50%",
    "transform:translateY(-50%)",
    "z-index:5",
    "width:26px",
    "height:52px",
    "border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.25))",
    "border-radius:8px",
    "background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base,Canvas))",
    "color:var(--dsw-alias-label-secondary,CanvasText)",
    "cursor:pointer",
    "font-size:14px",
    "padding:0"
  ].join(";");
  panel.appendChild(toggle);
  const edge = document.createElement("button");
  edge.textContent = "\u670D\u52A1\u5668";
  edge.title = "\u5C55\u5F00\u670D\u52A1\u5668\u9762\u677F";
  edge.style.cssText = [
    "position:fixed",
    "right:0",
    "top:50%",
    "transform:translateY(-50%)",
    "z-index:41",
    "writing-mode:vertical-rl",
    "padding:16px 7px",
    "letter-spacing:.18em",
    "font-size:12px",
    "border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.25))",
    "border-right:none",
    "border-radius:10px 0 0 10px",
    "background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base,Canvas))",
    "color:var(--dsw-alias-label-secondary,CanvasText)",
    "cursor:pointer",
    "display:none",
    "pointer-events:auto"
  ].join(";");
  document.body.appendChild(edge);
  const resizer = document.createElement("div");
  resizer.style.cssText = [
    "position:absolute",
    "left:-3px",
    "top:0",
    "bottom:0",
    "width:6px",
    "cursor:col-resize",
    "z-index:6",
    "pointer-events:auto"
  ].join(";");
  panel.appendChild(resizer);
  let root = (0, import_client.createRoot)(inner);
  let observer = null;
  let visible = true;
  function render() {
    root?.render((0, import_react10.createElement)(ServerDeckApp, { visible }));
  }
  function setCollapsed(v) {
    host.style.display = v ? "none" : "flex";
    edge.style.display = v ? "inline-flex" : "none";
  }
  toggle.addEventListener("click", () => setCollapsed(true));
  edge.addEventListener("click", () => setCollapsed(false));
  let dragStartX = 0;
  let startWidth = width;
  function onDown(e) {
    dragStartX = e.clientX;
    startWidth = panel.getBoundingClientRect().width;
    resizer.setPointerCapture(e.pointerId);
    e.preventDefault();
  }
  function onMove(e) {
    if (!resizer.hasPointerCapture(e.pointerId)) return;
    const w = Math.min(760, Math.max(380, Math.round(startWidth + (dragStartX - e.clientX))));
    host.style.width = `${w}px`;
  }
  function onUp(e) {
    if (!resizer.hasPointerCapture(e.pointerId)) return;
    resizer.releasePointerCapture(e.pointerId);
    savePanelWidth(panel.getBoundingClientRect().width);
  }
  resizer.addEventListener("pointerdown", onDown);
  resizer.addEventListener("pointermove", onMove);
  resizer.addEventListener("pointerup", onUp);
  if (typeof IntersectionObserver !== "undefined") {
    observer = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      render();
    }, { threshold: 0 });
    observer.observe(panel);
  }
  host.style.width = `${width}px`;
  render();
  return () => {
    observer?.disconnect();
    root?.unmount();
    root = null;
    host.remove();
    edge.remove();
  };
}

// src/client.ts
var name = "server-deck";
var inject = ["slots", "connection"];
function apply(ctx) {
  ctx.effect(() => {
    let connection;
    try {
      connection = ctx.connection;
    } catch {
    }
    return installTerminalConnection(connection);
  }, "server-deck: authenticated terminal carrier");
  ctx.effect(() => mountServerDeck(ctx), "server-deck: dual-mode mount");
}

return module.exports;
}});
