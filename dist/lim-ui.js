// src/utils/dom.js
var e = new class {
	svgTags = /* @__PURE__ */ new Set([
		"svg",
		"path",
		"circle",
		"ellipse",
		"rect",
		"mask",
		"image",
		"g",
		"line",
		"text",
		"pattern",
		"defs",
		"filter",
		"effect",
		"foreignObject"
	]);
	svgCamelCaseAttributes = /* @__PURE__ */ new Set([
		"viewBox",
		"preserveAspectRatio",
		"pathLength",
		"markerWidth",
		"markerHeight",
		"refX",
		"refY",
		"lengthAdjust",
		"textLength",
		"startOffset",
		"spreadMethod",
		"viewTarget",
		"filterRes"
	]);
	create(e, t) {
		let n;
		if (e.indexOf("<") === 0) {
			let t = document.createElement("div");
			t.innerHTML = e, n = t.firstChild;
		} else n = this.isSVGElement(e) ? document.createElementNS("http://www.w3.org/2000/svg", e) : document.createElement(e);
		return t && this.setAttributes(n, t), n;
	}
	clone(e, t, n = !0) {
		let r = e.cloneNode(n);
		return t && this.setAttributes(r, t), r;
	}
	isSVGElement(e) {
		let t = typeof e == "string" ? e : e.tagName;
		return this.svgTags.has(t.toLowerCase()) || t.substring(0, 2) === "fe";
	}
	setAttributes(e, t) {
		for (var n in t) {
			let r = t[n];
			if (r == null) continue;
			if (n == "html") {
				e.innerHTML = r;
				continue;
			}
			if (n == "text") {
				e.appendChild(document.createTextNode(r));
				continue;
			}
			if (n == "append") {
				Array.isArray(r) ? r.forEach((t) => e.append(t)) : e.appendChild(r);
				continue;
			}
			if (n == "insertBefore" && r.parentNode.insertBefore(e, r), n == "insertAfter" && r.parentNode.insertAfter(e, r), n == "parent" || n == "wrapper") {
				r.appendChild(e);
				continue;
			}
			if (n == "styles" && typeof r == "object") {
				this.setStyles(e, r);
				continue;
			}
			if (Array.isArray(r) && (r = r.join(" ")), n == "classAdd") {
				this.addClass(e, r);
				continue;
			}
			if (n == "checked") {
				e.checked = r;
				continue;
			}
			if (n == "click" || n == "change") {
				e.addEventListener(n, r);
				continue;
			}
			if (typeof r == "object") continue;
			let i = this.getCase(e, n) === "camel" ? n : this.toKebabCase(n);
			e.setAttribute(i, r);
		}
		return e;
	}
	toKebabCase(e) {
		return e.split(/(?=[A-Z])/).join("-").toLowerCase();
	}
	getCase(e, t) {
		return !t || !/[A-Z]/.test(t) || !this.isSVGElement(e) ? "kebab" : (typeof e == "string" ? e : e.tagName || "").toLowerCase().substring(0, 2) === "fe" || this.svgCamelCaseAttributes.has(t) || /(Units|Transform)$/.test(t) ? "camel" : "kebab";
	}
	select(e) {
		return typeof e == "string" ? document.querySelector(e) : e;
	}
	selectAll(e) {
		return document.querySelectorAll(e);
	}
	getAttributes(e) {
		let t = {};
		for (var n = e.attributes, r = 0, i = n.length; r < i; r++) t[n[r].nodeName] = n[r].nodeValue;
		return t;
	}
	setStyles(e, t) {
		for (var n in t) e.style[n.split(/(?=[A-Z])/).join("-").toLowerCase()] = t[n];
		return e;
	}
	addClass(e, t) {
		let n = t.split(" ");
		for (let t = 0; t < n.length; t++) e.classList.add(n[t]);
		return e;
	}
	removeClass(e, t) {
		let n = t.split(" ");
		for (let t = 0; t < n.length; t++) e.classList.remove(n[t]);
		return e;
	}
	addRemoveClass(e, t, n) {
		return this.addClass(e, t), this.removeClass(e, n), e;
	}
	wrap(e, t) {
		(typeof t == "string" || t.tagName) && (t = this.create(t)), e.after(t), t.append(e);
	}
	addEventListeners(e, t, n, r) {
		t.split(" ").forEach((t) => {
			e.addEventListener(t, n, r);
		});
	}
	remove(e) {
		e && e.parentNode && e.parentNode.removeChild(e);
	}
	getUniqueId(e = 6) {
		let t;
		if (typeof e == "string") {
			if (t = e, document.getElementById(t)) {
				let e = 1;
				for (; document.getElementById(t + e);) e++;
				t += e;
			}
		} else {
			let n = "abcdefghijklmnopqrstuvwxyz"[Math.floor(Math.random() * 26)], r = e;
			t = n + Math.random().toString(36).substring(2, r + 1), t = this.getUniqueId(t);
		}
		return t;
	}
	autoHeight(e) {
		let t = function() {
			e.style.height = "", e.style.height = e.scrollHeight + 3 + "px";
		};
		e.addEventListener("input", () => {
			t();
		}), t();
	}
	getEventPosition(e, t, n) {
		let r = {};
		if (e.touches && e.touches.length && e.touches[0].clientX ? (r.x = e.touches[0].clientX, r.y = e.touches[0].clientY) : (r.x = e.clientX, r.y = e.clientY), t) {
			let e = {
				x: r.x,
				y: r.y
			};
			if (r = this.absToLocalPoint(r.x, r.y, t), r.screen = e, n) {
				let e = this.getRect(t, !0);
				r.x /= e.width, r.y /= e.height;
			}
		}
		return r;
	}
	absToLocalPoint(e, t, n) {
		let r = this.getRect(n, !0);
		return e -= r.left, t -= r.top, {
			x: e,
			y: t
		};
	}
	getRect(e, t, n) {
		if (e.node && (e = e.node), Array.isArray(e)) {
			if (!e.length) return !1;
			let t = {
				bottom: 0,
				left: 1e400,
				right: 0,
				top: 1e400
			};
			for (var r = 0; r < e.length; r++) {
				var i = this.getRect(e[r].node || e[r].path.node, !0, n);
				i.bottom > t.bottom && (t.bottom = i.bottom), i.left < t.left && (t.left = i.left), i.right > t.right && (t.right = i.right), i.top < t.top && (t.top = i.top);
			}
			return t.x = t.left, t.y = t.top, t.width = t.right - t.left, t.height = t.bottom - t.top, t;
		}
		let a = null;
		if (e.hasAttribute("clippath") && (console.log("temp removed clippath"), a = e.getAttribute("clippath"), e.removeAttribute("clippath")), t && !n) return a && e.setAttribute("clippath", a), e.getBoundingClientRect();
		let o = e.getBoundingClientRect();
		if (a && e.setAttribute("clippath", a), n) {
			let e = this.getRect(n, !0);
			return {
				bottom: o.bottom - e.top,
				height: o.height,
				left: o.left - e.left,
				right: o.right - e.left,
				top: o.top - e.top,
				width: o.width,
				x: o.x - e.left,
				y: o.y - e.top
			};
		}
		return {
			bottom: o.bottom,
			height: o.height,
			left: o.left,
			right: o.right,
			top: o.top,
			width: o.width,
			x: o.x,
			y: o.y
		};
	}
	rectToFractions(e, t, n) {
		var r = {
			x: +((e.left - t.left) / t.width).toFixed(3),
			y: +((e.top - t.top) / t.height).toFixed(3),
			height: +(e.height / t.height).toFixed(3),
			width: +(e.width / t.width).toFixed(3)
		};
		return n && (r.x = Math.min(1, Math.max(0, r.x)), r.y = Math.min(1, Math.max(0, r.y)), r.height = Math.min(1, Math.max(0, r.height)), r.width = Math.min(1, Math.max(0, r.width))), r;
	}
}(), t = new class {
	capitalize(e) {
		return e.charAt(0).toUpperCase() + e.slice(1);
	}
	toText(e) {
		var t = document.createElement("p");
		return t.textContent = e, t.innerHTML;
	}
	lineBreaksToHTML(e) {
		return e.replace(/\r?\n/g, "<br>");
	}
	simpleMarkupToHTML(e) {
		let t = this.toText(String(e ?? ""));
		return t = t.replace(/^ {0,3}(#{1,6})[ \t]+(.+?)[ \t]*#*[ \t]*$/gm, (e, t, n) => `<h${t.length}>${n}</h${t.length}>`), t = t.replace(/^ {0,3}(?:\*[ \t]*){3,}$/gm, "<hr>"), t = t.replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>"), t = t.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"), t = t.replace(/\*(.+?)\*/g, "<em>$1</em>"), t = this.lineBreaksToHTML(t), t;
	}
	toClassName(e, t, n) {
		return e = e.replace(/ /g, "-").replace(/[^0-9A-Za-z\-_]/g, ""), n && e.length > n && (e = e.substring(0, n)), t ? e.replace(/-|_/g, t) : e;
	}
	random(e) {
		return [...Array(e)].map(() => Math.random().toString(36)[2]).join("");
	}
	padLeft(e, t, n = "0") {
		return e.toString().length < t ? this.padLeft(n + e, t, n) : e;
	}
	singleSpaces(e) {
		return e.replace(/\s\s+/g, " ");
	}
	toLinesArray(e, t = !0) {
		let n = e.split(/\r?\n/);
		if (t) for (let e = 0; e < n.length; e++) n[e] = n[e].trim();
		return n;
	}
	wordCount(e) {
		let t = e.match(/\S+/g);
		return t ? t.length : 0;
	}
	getTextBetween(e, t, n) {
		return e.indexOf(t) === -1 || e.indexOf(n) === -1 ? !1 : e.substring(e.indexOf(t) + t.length, e.indexOf(n));
	}
}(), n = {
	frameToMinutes(e, t) {
		return this.secondsToMinutes(Math.floor(e / t));
	},
	secondsToMinutes(e) {
		return isNaN(parseInt(e)) ? e : Math.floor(e / 60) + ":" + t.padLeft(Math.floor(e % 60), 2);
	},
	stringToMilliseconds(e, t = 0) {
		if (e == null) return t;
		if (typeof e == "number") return e;
		if (e == "auto") return t;
		if (e = e.replace(/\[|\]|\(|\)/gi, "").trim(), e.indexOf(":") > -1) {
			e = e.replace(".", ":").replace(",", ":");
			let t = 0, n = e.split(":"), r = 0;
			if (n.length == 4) {
				let e = parseInt(n[0].substr(0, 2));
				n.shift(), r += isNaN(e) ? 0 : e * 1e3 * 60 * 60;
			}
			let i = parseInt(n[0].substr(0, 2));
			r += isNaN(i) ? 0 : i * 1e3 * 60;
			let a = n.length > 1 ? parseInt(n[1].substr(0, 2)) : 0;
			return r += isNaN(a) ? 0 : a * 1e3, n.length > 2 && (n[2].length == 1 && (n[2] += "00"), n[2].length == 2 && (n[2] += "0"), t = parseInt(n[2])), r += isNaN(t) ? 0 : t, r;
		}
		if (e = e.replace(",", "."), e.indexOf(".") > -1) return e = parseFloat(e), isNaN(e) ? 1e3 : e * 1e3;
		if (e.slice(-1) == "s" && e.slice(-2) != "ms") return e = parseInt(e), isNaN(e) ? 1e3 : e * 1e3;
		if (e.slice(-1) == "m" && e.slice(-2) !== "ms") return e = parseInt(e), isNaN(e) ? 6e4 : e * 6e4;
		let n = parseInt(e);
		return !isNaN(n) && n > 0 && n <= 10 && (n *= 1e3), !isNaN(n) && n > 10 && n < 100 && (n *= 10), isNaN(n) ? t : n;
	},
	stringToMs(e, t = 0) {
		return this.stringToMilliseconds(e, t);
	},
	millisecondsToString(e, n = !0, r = !1) {
		if (r === !0 && (r = "auto"), r !== !1 && e === r) return r;
		e = this.stringToMilliseconds(e);
		let i = t.padLeft(Math.floor(e / 1e3 / 60), 2), a = t.padLeft(Math.floor(e % 6e4 / 1e3), 2);
		return n ? `${i}:${a},${t.padLeft(Math.floor(e % 1e3 / 10), 2)}` : `${i}:${a}`;
	},
	msToString(e, t = !0, n = !1) {
		return this.millisecondsToString(e, t, n);
	},
	secondsToString(e, t, n) {
		return e *= 1e3, this.msToString(e, t, n);
	},
	msToSecondsString(e, t = " sec.") {
		return parseFloat((e / 1e3).toFixed(2)) + t;
	},
	ago(e) {
		let t = (Date.now() - e) / 1e3;
		return t < 10 ? "Just now" : t < 120 ? Math.floor(t) + " seconds ago" : t < 7200 ? Math.floor(t / 60) + " minutes ago" : Math.floor(t * 3600) + " hours ago";
	}
}, r = new class {
	constructor() {
		this.colors = {
			black: "#000000",
			silver: "#c0c0c0",
			gray: "#808080",
			white: "#ffffff",
			maroon: "#800000",
			red: "#ff0000",
			purple: "#800080",
			fuchsia: "#ff00ff",
			green: "#008000",
			lime: "#00ff00",
			olive: "#808000",
			yellow: "#ffff00",
			navy: "#000080",
			blue: "#0000ff",
			teal: "#008080",
			aqua: "#00FFff"
		};
	}
	isColor(e) {
		return e ? !!this.getType(e) : !1;
	}
	getType(e) {
		return e ? this.isHex(e) ? "hex" : this.isRGB(e) ? "rgb" : this.isHSL(e) ? "hsl" : !1 : !1;
	}
	isHex(e) {
		return (/* @__PURE__ */ new RegExp(/^#([\da-f]{3}){1,2}$/i)).test(e) || (/* @__PURE__ */ new RegExp(/^#([\da-f]{4}){1,2}$/i)).test(e);
	}
	isRGB(e) {
		return (/* @__PURE__ */ new RegExp(/^rgba?\((\s*-?\d+%?\s*[, ]){2}(\s*-?\d+%?\s*,?\s*\)?)([, ]\s*(0?\.\d+)?|1)?\)$/)).test(e);
	}
	isHSL(e) {
		return e = e.replace(".", ""), (/* @__PURE__ */ new RegExp(/^hsla?\((\s*-?[0-9.]+%?\s*,){2}(\s*-?[0-9.]+%?\s*,?\s*\)?)(,\s*(0?\.\d+)?|1)?\)$/)).test(e);
	}
	isUrl(e) {
		return (/* @__PURE__ */ new RegExp(/^url\(['"]?#[a-zA-Z0-9\-_]+['"]?\)$/)).test(e);
	}
	isImage(e) {
		return this.getFillUrlType(e) == "image";
	}
	toHex(e) {
		return this.objectToHex(this.toObject(e));
	}
	toObject(e) {
		return typeof e == "object" ? e : this.isHex(e) ? this.hexToObject(e) : this.isRGB(e) ? this.rgbToObject(e) : this.isHSL(e) ? this.hslToObject(e) : null;
	}
	parseColor(e) {
		if (!e || e === "none") return null;
		let t = this.toObject(e);
		if (!t) return null;
		let n = this.objectToHex(t), r = t.a === void 0 ? 1 : t.a;
		return {
			r: t.r,
			g: t.g,
			b: t.b,
			hex: n,
			opacity: r
		};
	}
	rgbToObject(e) {
		let t = e.replace(/, | |\//gi, ",");
		t = t.replace(",,", ",");
		let n = t.replace(/[^0-9%,.]/gi, "").split(",");
		if (n.length == 3 ? n.push(1) : n[3] = parseFloat(n[3]), n.length != 4) return null;
		for (let e = 0; e < 3; e++) n[e].indexOf("%") == -1 ? n[e] = parseFloat(n[e]) : n[e] = Math.round(parseInt(n[e]) * .01 * 255);
		return {
			r: n[0],
			g: n[1],
			b: n[2],
			a: n[3]
		};
	}
	hexToObject(e) {
		let t;
		if (t = e.length < 6 ? /^#?([a-f\d]{1})([a-f\d]{1})([a-f\d]{1})([a-f\d]{1})?$/i.exec(e) : /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})?$/i.exec(e), t.length !== 5) return null;
		t.shift();
		let n = t.map((e) => parseInt(e === void 0 ? "FF" : (e + e).substring(0, 2), 16));
		return {
			r: n[0],
			g: n[1],
			b: n[2],
			a: n[3]
		};
	}
	hslToObject(e) {
		let t = e.replace(/[^0-9%,.]/gi, "").split(",");
		for (let e = 0; e < t.length; e++) t[e].indexOf("%") > 0 && (t[e] = parseFloat(t[e].replace("%", "")) / 100), t[e] = parseFloat(t[e]);
		if (t.length < 3) return null;
		let n = t[0], r = t[1], i = t[2], a = r * Math.min(i, 1 - i), o = (e, t = (e + n / 30) % 12) => i - a * Math.max(Math.min(t - 3, 9 - t, 1), -1), s = t.length > 3 ? t[3] : 1;
		return {
			r: parseInt(o(0) * 255),
			g: parseInt(o(8) * 255),
			b: parseInt(o(4) * 255),
			a: s
		};
	}
	objectToHex(e) {
		if (!e) return null;
		let t = "#" + [
			e.r,
			e.g,
			e.b
		].map((e) => e.toString(16).padStart(2, "0")).join("");
		return e.a != null && e.a < 1 && (t += e.a.toString(16).padStart(2, "0")), t;
	}
	getFillUrlData(e) {
		if (!this.isUrl(e)) return null;
		let t = e.replace(/^url\('?"?|^'?"?\)$|[^a-zA-Z0-9\-_#]/gi, "");
		if (t.length < 2 || t.charAt(0) !== "#") return null;
		let n = document.getElementById(t.replace("#", ""));
		if (n.tagName != "pattern") return null;
		let r = n.firstChild;
		return r ? {
			element: n,
			child: r,
			type: r.tagName
		} : null;
	}
	getFillUrlType(e) {
		let t = this.getFillUrlData(e);
		return t == null ? "" : t.type;
	}
	difference(e, t) {
		let n = this.toObject(e), r = this.toObject(t);
		return !n?.r == null || !r?.r == null ? 1e400 : Math.abs(n.r - r.r) + Math.abs(n.g - r.g) + Math.abs(n.b - r.b);
	}
	sanitize(e, t = !0) {
		return e === "" || (e = e.replace(/[^A-Za-z0-9_\-#(),]+/g, ""), this.colors[e] && (e = this.colors[e]), !this.isColor(e) && !(t && this.isUrl(e)) && (e = "#" + e, !this.isHex(e))) ? "" : e;
	}
	random(e = 1, t = .5) {
		let n = Math.floor(Math.random() * 360);
		return this.toObject(`hsl(${n}, ${e}, ${t})`);
	}
	randomHex() {
		return this.objectToHex(this.random());
	}
}(), i = class {
	constructor(t) {
		return t.tagName && typeof t.tagName == "string" && (t = { el: t }), this.container = t.container ? e.select(t.container) : document.createElement("div"), e.addClass(this.container, t.class || "component"), t.id && (this.container.id = t.id), t.style && this.container.setAttribute("style", t.style), this.components = {}, t.components && this.addComponents(t.components), this.parentElement = t.el || t.parentElement || t.parent, this.parentElement && this.appendToDom(e.select(this.parentElement)), t.click && this.container.addEventListener("click", (e) => {
			t.click(e, this);
		}), this;
	}
	addClass(t) {
		e.addClass(this.container, t);
	}
	removeClass(t) {
		e.removeClass(this.container, t);
	}
	startKeyListener() {
		this.keyDownMethod || (this.keyDownMethod = (e) => {
			let t = document.activeElement?.tagName;
			if (this.keyPressed = e.key, this.keyPressed == "Enter" || this.keyPressed == "Escape") {
				if (t == "INPUT" && document.activeElement.blur(), t == "TEXTAREA") return;
			} else if (t == "INPUT" || t == "TEXTAREA" || t == "SELECT") return;
			(this.keyPressed && e.ctrlKey || e.metaKey) && (this.keyPressed = "Control+" + this.keyPressed), this.keyPressed === " " && (this.keyPressed = "Space"), this.triggerKeyBindEvents(e);
		}, this.keyUpMethod = () => {
			this.keyPressed = null;
		}, document.body.addEventListener("keydown", this.keyDownMethod, !1), document.body.addEventListener("keyup", this.keyUpMethod, !1));
	}
	stopKeyListener() {
		this.keyDownMethod !== void 0 && (document.body.removeEventListener("keydown", this.keyDownMethod, !1), document.body.removeEventListener("keyup", this.keyUpMethod, !1), this.keyDownMethod = void 0, this.keyUpMethod = void 0);
	}
	triggerKeyBindEvents(e) {
		this.eventsDisabled || Object.keys(this.components).forEach((t) => {
			if (this.components[t].keybind === void 0) return;
			let n = this.components[t], r = n.keybind;
			typeof r == "string" && r === this.keyPressed && typeof n.click == "function" && (n.click(e, n), e.preventDefault()), typeof r == "object" && Object.keys(r).forEach((t) => {
				t === this.keyPressed && (r[t](e, n), e.preventDefault());
			});
		});
	}
	addComponents(e) {
		for (let t in e) this.addComponent(t, e[t]);
		for (let t in e) this.components[t].afterLoad && this.components[t].afterLoad();
	}
	addComponent(t, n) {
		typeof t == "object" && (n = t, t = Object.keys(this.components).length), n.preload && n.preload(), n.parent = this, n.siblings = this.components, n.getSibling = (e) => n.siblings[e], n.getChildren = () => {
			let e = [];
			for (let t in n.siblings) n.siblings[t].parentComponent == n.name && e.push(n.siblings[t]);
			return e;
		}, n.name = t;
		let r = n.type, i = n.wrapper = n.wrapper ? e.create(n.wrapper) : document.createElement("div");
		if (i.classList.add("component-element", "name-" + t, "type-" + (n.type || "default")), n.style && i.setAttribute("style", n.style), n.styles && e.setStyles(i, n.styles), n.hide = () => {
			i.style.display = "none";
		}, n.show = () => {
			i.style.display = "";
		}, n.toggle = () => {
			n[i.style.display == "none" ? "show" : "hide"]();
		}, n.setVisibility = (e) => {
			n[e ? "show" : "hide"]();
		}, n.addEvent = (e, t) => {
			this.addEvent(n, e, t);
		}, (n.visible === !1 || n.hidden === !0) && n.hide(), n.class && n.class.split(" ").forEach((e) => i.classList.add(e)), n.label && (typeof n.label == "string" && n.label.indexOf("<") !== 0 ? n.label = e.create("label", { text: n.label }) : n.label = e.create(n.label), n.label.classList.add("label"), n.labelClass && n.labelClass.split(" ").forEach((e) => n.label.classList.add(e)), i.appendChild(n.label), i.classList.add("has-label")), n.description && (n.description = e.create("small", {
			html: n.description,
			class: "description"
		}), n.descriptionDisplay != "after" && i.appendChild(n.description)), n.before && n.before(n), r) {
			let e = n.addFunction = "add" + r.charAt(0).toUpperCase() + r.slice(1);
			this[e] || (e = "addOther"), this[e](n);
		} else n.element = i, n.text && (i.textContent = n.text), n.html != null && (typeof n.html == "string" ? i.innerHTML = n.html : i.append(n.html));
		n.elementClass && e.addClass(n.element, n.elementClass), n.elementStyle && e.setStyle(n.element, n.elementStyle), n.elementStyles && e.setStyles(n.element, n.elementStyles);
		let a = n.ariaElement || n.element;
		if (n.aria !== !1 && (n.description && (n.description.id = e.getUniqueId(), a.setAttribute("aria-describedby", n.description.id)), n.aria)) for (let e in n.aria) {
			let t = e.startsWith("aria-") ? e : "aria-" + e;
			n.aria[e] != null && a.setAttribute(t, n.aria[e]);
		}
		if (this.addComponentEvents(n), n.after && n.after(n), n.parentComponent) {
			typeof n.parentComponent == "object" && (n.parentComponent = n.parentComponent.name);
			let e = this.getComponent(n.parentComponent);
			e.type == "input" || e.type == "select" ? e.wrapper.appendChild(i) : e.element.appendChild(i);
		} else this.container.appendChild(i);
		return r && (n.elementBeforeLabel ? i.prepend(n.element) : i.append(n.element)), n.beforeElement && n.element.before(n.beforeElement), n.afterElement && n.element.after(n.afterElement), n.description && n.descriptionDisplay == "after" && i.appendChild(n.description), this.components[t] = n, n.load && n.load(n), n.setText = (e) => {
			n.element.textContent = e;
		}, n.setHTML = (e) => {
			n.element.innerHTML = e;
		}, n.addClass = (t) => {
			e.addClass(n.element, t);
		}, n.removeClass = (t) => {
			e.removeClass(n.element, t);
		}, n.remove = () => {
			this.removeComponent(n);
		}, n.dispatchEvent = (e) => {
			this.eventsDisabled || n.element.dispatchEvent(new Event(e));
		}, n;
	}
	getComponent(e) {
		return this.components[e];
	}
	getElement(e) {
		return e ? this.components[e].element : this.container;
	}
	getElements() {
		let e = {};
		for (let t in this.components) e[t] = this.components[t].element;
		return e;
	}
	getWrapper(e) {
		return this.getComponent(e).wrapper;
	}
	getOuterElement(e) {
		return this.getWrapper(e);
	}
	getValue(e) {
		return this.components[e].getValue();
	}
	setValue(e, t) {
		this.components[e].setValue && this.components[e].setValue(t);
	}
	removeComponent(e) {
		e.deconstructor && e.deconstructor(), [
			"label",
			"description",
			"element",
			"beforeElement",
			"afterElement",
			"wrapper"
		].forEach((t) => {
			e[t] && this.removeElement(e[t]);
		}), delete this.components[e.name];
	}
	removeElement(e) {
		e.parentNode && e.parentNode.removeChild(e);
	}
	removeAll(e) {
		Object.keys(this.components).forEach((e) => {
			this.removeComponent(this.components[e]), delete this.components[e];
		}), e && (this.stopKeyListener(), this.container && this.container.parentNode && this.container.parentNode.removeChild(this.container));
	}
	remove() {
		this.removeAll(!0);
	}
	addComponentEvents(e) {
		Array.isArray(e.on) && this.addEvents(e, e.on[0], e.on[1]), e.click && this.addEvent(e, "click", e.click);
		for (let t of [
			"change",
			"keyup",
			"keydown",
			"input",
			"focus",
			"blur",
			"pointerover",
			"pointermove",
			"pointerout",
			"pointerleave",
			"pointerenter",
			"pointerdown",
			"pointerup",
			"mouseover",
			"mousemove",
			"mouseout",
			"mouseleave",
			"mouseenter",
			"mousedown",
			"mouseup"
		]) e[t] && this.addEvent(e, t);
		e.keybind && this.startKeyListener();
	}
	addEvents(e, t, n) {
		t.split(" ").forEach((t) => {
			t = t.replace(" ", ""), t && this.addEvent(e, t, n);
		});
	}
	addEvent(e, t, n) {
		n ||= e[t], (e.eventElements ?? [e.element]).forEach((r) => {
			r.addEventListener(t, (t) => {
				this.eventsDisabled || n(t, e);
			});
		});
	}
	appendToDom(t = e.select(this.parentElement)) {
		t.appendChild(this.container);
	}
	addInput(t) {
		t.element = document.createElement("input"), t.value != null && (t.element.value = t.value), t.size && (t.size == "auto" ? (t.element.setAttribute("oninput", "this.size = this.value.length || 1"), t.element.setAttribute("size", "this.value.length || 1"), t.resizeField = () => {
			t.element.setAttribute("size", t.element.value.length || 1);
		}) : t.element.setAttribute("size", t.size)), t.maxLength && t.element.setAttribute("maxlength", t.maxLength), t.disabled && (t.element.disabled = !0), t.label && (t.element.id = e.getUniqueId(), t.label.setAttribute("for", t.element.id)), t.getValue = () => t.element.value, t.setValue = (e) => {
			t.value = e, t.element.value = e;
		}, this.addEvents(t, "change keyup", (e) => {
			t.value = t.value != e.target.value && t.alterValue ? e.target.value = t.alterValue(e.target.value) : e.target.value, t.max != null && isNaN(t.value) && (t.value = t.value ?? t.min), t.min != null && t.value < t.min && t.setValue(t.min), t.max != null && t.value > t.max && t.setValue(t.max);
		});
	}
	addColorInput(t) {
		let n = document.createElement("div");
		n.className = "color-input-wrapper", n.style.display = "inline-flex", n.style.alignItems = "center", n.style.gap = "8px";
		let i = document.createElement("input");
		i.type = "text", t.value != null && (i.value = t.value);
		let a = t.size ?? 10;
		i.setAttribute("size", a), t.disabled && (i.disabled = !0), t.label && (i.id = e.getUniqueId(), t.label.setAttribute("for", i.id)), t.ariaElement = i;
		let o = document.createElement("input");
		o.type = "color", o.disabled = !!t.disabled, t.aria !== !1 && o.setAttribute("aria-label", t.label ? `${t.label.textContent} picker` : "Choose color"), o.className = "rounded h-4 w-4", o.style.cursor = "pointer", o.style.flexShrink = "0", o.style.border = "1px solid #ccc", o.style.width = "24px", o.style.height = "24px", o.style.padding = "2px", t.value !== "" && (t.value = r.sanitize(t.value, !1) || "#ffffff"), i.value = t.value, o.value = t.value, i.addEventListener("input", (e) => {
			let n = r.sanitize(e.target.value, !1);
			n && (t.value = n, o.value = n);
		}), o.addEventListener("change", (e) => {
			t.value = e.target.value, i.value = e.target.value, t.change && t.change({ target: i }, t);
		}), o.addEventListener("input", (e) => {
			t.value = e.target.value, i.value = e.target.value;
		}), i.addEventListener("change", (e) => {
			t.value = r.sanitize(e.target.value, !1), i.value = t.value, o.value = t.value;
		}), t.getValue = () => t.value, t.setValue = (e) => {
			let n = r.sanitize(e, !1);
			t.value = n, i.value = n, o.value = n;
		}, n.appendChild(i), n.appendChild(o), t.element = n;
	}
	addTimeInput(e) {
		e.size = e.size ?? 5, this.addInput(e), e.setValue = (t) => {
			t.toString().indexOf(":") === -1 && (t = n.millisecondsToString(t)), e.value = t, e.element.value = t;
		}, e.getMsValue = () => n.stringToMilliseconds(e.getValue()), this.addEvents(e, "change", (t) => {
			let r = n.stringToMilliseconds(e.getValue());
			e.setValue(n.millisecondsToString(r));
		}), this.addEvents(e, "keydown", (t) => {
			if (t.key !== "ArrowUp" && t.key !== "ArrowDown") return;
			t.preventDefault();
			let r = t.key === "ArrowUp" ? 100 : -100;
			(t.shiftKey || t.ctrlKey || t.metaKey) && (r *= .1);
			let i = Math.max(0, n.stringToMilliseconds(e.getValue()) + r);
			e.setValue(n.millisecondsToString(i)), e.element.dispatchEvent(new Event("input")), e.element.dispatchEvent(new Event("change"));
		});
	}
	addTextarea(t) {
		if (t.element = document.createElement("textarea"), t.value != null && (t.element.value = t.value), t.rows && t.element.setAttribute("rows", t.rows), t.cols && t.element.setAttribute("cols", t.cols), t.disabled && (t.element.disabled = !0), t.spellcheck === !1 && t.element.setAttribute("spellcheck", !1), t.readonly && t.element.setAttribute("readonly", !0), t.autogrow) {
			let e = () => {
				t.element.style.height = "auto";
				let e = Math.max(30, t.element.scrollHeight + 3);
				t.element.style.height = e + "px";
			};
			t.element.classList.add("autogrow"), t.element.addEventListener("input", () => e()), document.body.append(t.element), e(), t.wrapper.append(t.element);
		}
		t.label && (t.element.id = e.getUniqueId(), t.label.setAttribute("for", t.element.id)), t.getValue = () => t.element.value, t.setValue = (e) => {
			t.element.value = e, t.value = e;
		}, this.addEvents(t, "change keyup", (e) => {
			t.value = t.value != e.target.value && t.alterValue ? e.target.value = t.alterValue(e.target.value) : e.target.value;
		});
	}
	addSelect(t) {
		t.element = document.createElement("select");
		let n = (e, t, n) => {
			let r = document.createElement("option"), i = document.createTextNode(n);
			r.appendChild(i), r.setAttribute("value", t), e.appendChild(r);
		}, r = (r, i) => {
			let a = e.create("optGroup", {
				label: r,
				parent: t.element
			});
			for (let e in i) n(a, e, i[e]);
		};
		t.setOptions = (e) => {
			t.element.innerHTML = "";
			for (let i in e) typeof e[i] == "object" ? r(e[i].label, e[i].options) : n(t.element, i, e[i]);
		}, t.options && t.setOptions(t.options), t.label && (t.element.id = e.getUniqueId(), t.label.setAttribute("for", t.element.id)), t.getValue = () => t.element.value, t.setValue = (e) => {
			t.element.value = e, t.value = e;
		}, t.addOption = (e, n) => {
			let r = document.createElement("option");
			r.textContent = n, r.value = e, t.element.appendChild(r);
		}, t.value !== void 0 && (t.element.value = t.value), this.addEvents(t, "change", (e) => {
			t.value = e.target.value;
		});
	}
	addIconsSelect(t) {
		this.addSelect(t), t.icons = [], t.beforeElement = e.create("div", { class: "select-icons" });
		let n = () => {
			t.icons.forEach((e) => {
				let n = e.value === t.element.value;
				e.classList[n ? "add" : "remove"]("selected"), t.aria !== !1 && e.setAttribute("aria-pressed", String(n));
			});
		}, r = t.setValue;
		t.setValue = (e) => {
			r(e), n();
		};
		for (let n in t.options || {}) {
			let r = e.create("button", {
				type: "button",
				class: "icon-" + t.options[n],
				parent: t.beforeElement,
				click: () => {
					t.setValue(n), t.element.dispatchEvent(new Event("change", { bubbles: !0 }));
				}
			});
			t.aria !== !1 && r.setAttribute("aria-label", t.options[n]), r.value = n, t.icons.push(r);
		}
		n(), this.addEvents(t, "change", n), t.deconstructor = () => {
			t.icons.forEach((e) => e.remove()), delete t.icons;
		};
	}
	addDatalist(t) {
		let n = e.getUniqueId();
		if (this.addInput(t), t.element.setAttribute("list", n), t.beforeElement = e.create("datalist", { id: n }), t.options) {
			let n = t.options;
			for (let r in n) e.create("option", {
				value: r,
				text: n[r],
				parent: t.beforeElement
			});
		}
	}
	addCheckbox(t) {
		t.element = e.create("input", {
			type: "checkbox",
			checked: t.value,
			id: e.getUniqueId()
		}), t.elementBeforeLabel = !0, t.label && (t.element.id = e.getUniqueId(), t.label.setAttribute("for", t.element.id)), t.getValue = () => t.element.checked, t.setValue = (e) => {
			t.element.checked = e, t.value = e;
		}, this.addEvents(t, "change", (e) => {
			t.value = e.target.checked;
		});
	}
	addSwitch(t) {
		this.addCheckbox(t), t.beforeElement = e.create("label", {
			class: `switch-element ${t.value ? "checked" : ""}`,
			for: t.element.id,
			text: t.value ? "checked" : "unchecked"
		}), t.aria !== !1 && (t.element.setAttribute("role", "switch"), t.label && t.beforeElement.setAttribute("aria-hidden", "true"));
		let n = (e) => {
			t.beforeElement.classList[e ? "add" : "remove"]("checked"), t.beforeElement.textContent = e ? "checked" : "unchecked";
		}, r = t.setValue;
		t.setValue = (e) => {
			r(e), n(e);
		}, this.addEvents(t, "change", (e) => {
			n(e.target.checked);
		});
	}
	addClassSwitch(t) {
		this.addCheckbox(t), t.off = (t.off || "") + " switch-element", t.on = (t.on || "") + " switch-element", t.beforeElement = e.create("label", {
			class: t[t.value ? "on" : "off"],
			for: t.element.id,
			text: t.text ?? ""
		});
		let n = (e) => {
			t.beforeElement.className = t[e ? "on" : "off"];
		}, r = t.setValue;
		t.setValue = (e) => {
			r(e), n(e);
		}, this.addEvents(t, "change", (e) => {
			n(e.target.checked);
		});
	}
	addRadio(t) {
		t.element = e.create("div"), t.label && t.aria !== !1 && (t.label.id = e.getUniqueId(), t.element.setAttribute("role", "radiogroup"), t.element.setAttribute("aria-labelledby", t.label.id));
		let n = [], r = [], i = t.groupName ?? e.getUniqueId(), a = () => {
			n.forEach((e, t) => {
				r[t].classList[e.checked ? "add" : "remove"]("checked");
			});
		};
		if (t.options) {
			let o = t.options;
			for (let s in o) {
				let c = e.create("div", {
					class: "radio-element-wrapper",
					parent: t.element
				});
				r.push(c);
				let l = e.getUniqueId(), u = e.create("input", {
					type: "radio",
					name: i,
					value: s,
					id: l,
					parent: c,
					checked: t.value != null && t.value == s,
					change: (e) => {
						t.value = e.target.value, a();
					}
				});
				n.push(u), typeof o[s] == "object" ? e.create("div", {
					append: o[s],
					click: (e) => u.click(),
					parent: c
				}) : e.create("label", {
					text: o[s],
					for: l,
					parent: c
				});
			}
			t.eventElements = n, t.getValue = () => n.filter((e) => e.checked).shift()?.value, t.setValue = (e) => {
				let r = n.filter((t) => t.value == e).shift();
				r && (n.forEach((e) => {
					e.checked = e === r;
				}), t.value = r.value, a());
			}, a();
		}
	}
	addRangeSlider(t) {
		this.addInput(t), t.deconstructor = () => {
			t.sliderElement && (t.sliderElement.remove(), t.outerElement.remove());
		}, t.handleElement = e.create("div", { class: "range-slider-handle" }), t.barElement = e.create("div", {
			class: "range-slider-bar",
			append: t.handleElement
		}), t.outerElement = e.create("div", {
			class: "range-slider-outer",
			append: t.barElement
		}), t.wrapper.classList.add("component-range-slider"), t.beforeElement = t.outerElement;
		let n = t.min ?? 0, r = t.max ?? 1, i = r - n, a = t.suffix ?? "", o = t.setValue;
		t.setValue = (e) => {
			let r = String(e);
			o(a && !r.endsWith(a) ? r + a : r);
			let s = parseFloat(r), c = i && Number.isFinite(s) ? (s - n) / i : 0;
			t.handleElement.style.left = Math.min(1, Math.max(0, c)) * 100 + "%";
		};
		let s = t.value;
		s = isNaN(s) ? 0 : (s - n) / i, s = Math.min(1, Math.max(0, s)), t.handleElement.style.left = s * 100 + "%", t.element.value = t.element.value.replace(a, "") + a, t.element.addEventListener("input", (e) => {
			let o = parseFloat(e.target.value.replace(a, ""));
			o = Math.min(Math.max(o, n), r), e.target.value = o + a, s = isNaN(o) ? 0 : (o - n) / i, s = Math.min(1, Math.max(0, s)), t.handleElement.style.left = s * 100 + "%";
		});
		let c = () => {
			t.setValue(Math.min(r, Math.max(n, s)) + a), t.input && t.input({ target: t.element }, t), t.change && t.change({ target: t.element }, t);
		}, l = (r) => {
			s = e.getEventPosition(r, t.barElement, !0).x, s = Math.max(0, Math.min(1, s)), t.handleElement.style.left = s * 100 + "%", s = s * i + n, t.decimals && (s = (+s).toFixed(t.decimals)), (t.round || t.decimals === 0) && (s = Math.round(s)), c();
		}, u = !1;
		t.outerElement.addEventListener("mousedown", (e) => {
			l(e), u = !0;
		}), t.outerElement.addEventListener("mouseleave", (e) => {
			u &&= (l(e), !1);
		}), t.outerElement.addEventListener("mouseup", () => {
			u = !1;
		}), t.outerElement.addEventListener("mousemove", (e) => {
			u && l(e);
		}), t.getValue = () => t.element.value.replace(a, "");
	}
	addTabs(t) {
		t.element = e.create("div", { class: "tab-controls" }), t.aria !== !1 && t.element.setAttribute("role", "tablist"), t.tabs = {}, t.hideAllTabs = () => {
			for (let e in t.tabs) this.components[e].hide(), t.tabs[e].classList.remove("active"), t.aria !== !1 && (t.tabs[e].setAttribute("aria-selected", "false"), t.tabs[e].setAttribute("tabindex", "-1"));
		}, t.activateTab = (e) => {
			t.hideAllTabs(), this.components[e].show(), t.tabs[e].classList.add("active"), t.aria !== !1 && (t.tabs[e].setAttribute("aria-selected", "true"), t.tabs[e].setAttribute("tabindex", "0"));
		};
		for (let n in t.controls) t.tabs[n] = e.create("button", {
			class: "tab-button",
			type: "button",
			dataControls: n,
			text: t.controls[n],
			click: (e) => {
				t.activateTab(n);
			},
			parent: t.element
		}), t.aria !== !1 && (t.tabs[n].id = e.getUniqueId(), t.tabs[n].setAttribute("role", "tab")), t.tabs[n].addEventListener("keydown", (e) => {
			let r = Object.keys(t.tabs), i = r.indexOf(n), a;
			if (e.key === "ArrowRight") a = (i + 1) % r.length;
			else if (e.key === "ArrowLeft") a = (i - 1 + r.length) % r.length;
			else if (e.key === "Home") a = 0;
			else if (e.key === "End") a = r.length - 1;
			else return;
			e.preventDefault(), t.activateTab(r[a]), t.tabs[r[a]].focus();
		});
		t.afterLoad = () => {
			if (t.aria !== !1) for (let n in t.tabs) {
				let r = this.components[n].wrapper;
				r.id ||= e.getUniqueId(), r.setAttribute("role", "tabpanel"), r.setAttribute("aria-labelledby", t.tabs[n].id), t.tabs[n].setAttribute("aria-controls", r.id);
			}
			Object.keys(t.tabs).length && (t.activeTab ? t.activateTab(t.activeTab) : t.activateTab(Object.keys(t.tabs)[0]));
		}, t.deconstructor = () => {
			Object.values(t.tabs).forEach((e) => e.remove());
		};
	}
	addAnchor(e) {
		e.element = document.createElement("a"), e.html && (e.element.innerHTML = e.html);
	}
	addHeader(t) {
		let n = "h" + (t.heading ?? 3);
		t.element = e.create(n), t.text && (t.element.textContent = t.text), t.html && (typeof t.html == "string" ? t.element.innerHTML = t.html : t.element.appendChild(t.html));
	}
	addHtml(t) {
		t.element = e.create(t.html);
	}
	addIcon(t) {
		t.element = e.create("i", { class: `icon icon-${t.icon}` }), t.currentIcon = t.icon, t.click && (t.element.style.cursor = "pointer"), t.changeIcon = (e) => {
			t.element.classList.remove(`icon-${t.currentIcon}`), t.element.classList.add(`icon-${e}`), t.currentIcon = e;
		}, t.resetIcon = () => {
			t.element.classList.remove(`icon-${t.currentIcon}`), t.element.classList.add(`icon-${t.icon}`);
		};
	}
	addFiledrop(t) {
		t.drop ||= (e) => {
			console.log(e.length + " files");
		};
		let n = Array.isArray(t.accept) ? t.accept.join(",") : t.accept || "", r = n.toLowerCase().split(",").map((e) => e.trim()).filter(Boolean), i = (e) => !e.length || t.multiple === !1 && e.length > 1 ? !1 : !r.length || r.includes("*") || r.includes("*/*") ? !0 : e.every((e) => r.some((t) => t.startsWith(".") ? e.name.toLowerCase().endsWith(t) : t.endsWith("/*") ? e.type.toLowerCase().startsWith(t.slice(0, -1)) : e.type.toLowerCase() === t));
		t.getValue = () => t.value, t.clearValue = t.setValue = () => {
			t.value = null, t.clear && t.clear({ event: { target: t.element } }, t), a(), setTimeout(() => {
				t.element.classList.remove("dropped");
			}, 1);
		};
		let a = () => {
			let e = t.element.querySelector("b");
			if (e && (e.innerHTML = "", t.value && t.value.length)) for (let n = 0; n < t.value.length; n++) n > 0 && (e.textContent += ", "), e.textContent += t.value[n].name;
		}, o = (e) => {
			e.preventDefault();
			let n = Array.from(e.dataTransfer.files);
			i(n) ? (t.value = n, t.drop(n, t), t.element.classList.add("dropped"), t.element.classList.remove("drag-over"), a()) : t.element.classList.remove("drag-over");
		}, s = (e) => {
			i(Array.from(e.target.files)) && (t.value = e.target.files, t.drop(e.target.files, t), t.element.classList.add("dropped"), a());
		};
		t.html ? (t.element = e.create("<div class=\"file-drop-icon\">"), t.element.innerHTML = t.html) : t.element = e.create("<div class=\"file-drop\"><span></span><i>Drop a file here</i><b></b></div>"), t.element.setAttribute("tabindex", "0"), t.aria !== !1 && t.element.setAttribute("role", "button"), t.element.addEventListener("keydown", (e) => {
			(e.key === "Enter" || e.key === " ") && (e.preventDefault(), t.element.click());
		}), t.element.addEventListener("click", (r) => {
			t.clearValue();
			let i = e.create("<input type=\"file\" style=\"display:none;\" />", { accept: n || "*" });
			i.multiple = t.multiple ?? !0, document.body.appendChild(i), i.addEventListener("change", (e) => s(e)), i.click(), i.remove();
		}), t.element.addEventListener("drop", (e) => {
			o(e);
		}), t.element.addEventListener("dragover", (e) => {
			let n = e.dataTransfer.items;
			n && n.length && n[0].kind === "file" && t.element.classList.add("drag-over"), e.preventDefault();
		}), t.element.addEventListener("dragleave", (e) => {
			t.element.classList.remove("drag-over");
		});
	}
	addSortable(e) {
		let t = e.element = document.createElement("div");
		t.classList.add("sortable");
		let n, r = (n, r) => {
			let i = Array.from(t.children), a = i.indexOf(n), o = i.indexOf(r);
			a < 0 || o < 0 || a === o || (a < o ? r.after(n) : r.before(n), e.sortChange && e.sortChange(e, a, o));
		}, i = () => {
			n &&= (n.item.classList.remove("sorting"), t.style.userSelect = n.userSelect, null);
		};
		t.addEventListener("pointerdown", (e) => {
			if (n || e.button !== 0 || e.target.closest("button, input, select, textarea, a")) return;
			let r = Array.from(t.children).find((t) => t.contains(e.target));
			r && (n = {
				item: r,
				pointerId: e.pointerId,
				x: e.clientX,
				y: e.clientY,
				active: !1,
				userSelect: t.style.userSelect
			}, t.style.userSelect = "none", t.setPointerCapture(e.pointerId));
		}), t.addEventListener("pointermove", (e) => {
			if (!n || e.pointerId !== n.pointerId || !n.active && Math.abs(n.x - e.clientX) + Math.abs(n.y - e.clientY) < 8) return;
			n.active = !0, n.item.classList.add("sorting");
			let i = Array.from(t.children).find((t) => {
				let n = t.getBoundingClientRect();
				return e.clientX >= n.left && e.clientX <= n.right && e.clientY >= n.top && e.clientY <= n.bottom;
			});
			i && r(n.item, i);
		}), t.addEventListener("pointerup", (e) => {
			n && e.pointerId === n.pointerId && i();
		}), t.addEventListener("pointercancel", (e) => {
			n && e.pointerId === n.pointerId && i();
		}), t.addEventListener("lostpointercapture", i), t.addEventListener("keydown", (e) => {
			if (!e.altKey || !["ArrowUp", "ArrowDown"].includes(e.key) || e.target.closest("button, input, select, textarea, a")) return;
			let n = Array.from(t.children).find((t) => t.contains(e.target));
			if (!n) return;
			let i = e.key === "ArrowUp" ? n.previousElementSibling : n.nextElementSibling;
			i && (e.preventDefault(), r(n, i), e.target.focus());
		});
	}
	addCanvas(e) {
		e.element = document.createElement("canvas"), e.width && e.element.setAttribute("width", e.width), e.height && e.element.setAttribute("height", e.height);
	}
	addOther(e) {
		e.element = document.createElement(e.type), e.text != null && (e.element.textContent = e.text), e.html != null && (e.element.innerHTML = e.html);
	}
	disableEvents() {
		this.eventsDisabled = !0;
	}
	enableEvents() {
		this.eventsDisabled = !1;
	}
	hide() {
		this.container.style.display = "none";
	}
	hideComponents(...e) {
		e.forEach((e) => {
			typeof e == "object" ? e.hide() : this.components[e].hide();
		});
	}
	show() {
		this.container.style.display = "";
	}
	showComponents(...e) {
		e.forEach((e) => {
			typeof e == "object" ? e.show() : this.components[e].show();
		});
	}
}, a = { Component: i }, o = e, s = {
	Dom: e,
	Components: a,
	Time: n,
	Color: r,
	String: t,
	Component: i
};
export { r as ColorUtils, i as Component, a as Components, e as Dom, o as DomUtils, t as StringUtils, n as TimeUtils, s as default };
