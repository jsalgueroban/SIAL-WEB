import { r as e } from "./proposal-style-ZRFBnemO.js";
import { jsx as t } from "react/jsx-runtime";
import { useEffect as n, useRef as r, useState as i } from "react";
import { init as a, use as o } from "echarts/core";
import { BarChart as s, FunnelChart as c, GaugeChart as l, HeatmapChart as u, LineChart as d, PieChart as f, RadarChart as p, ScatterChart as m } from "echarts/charts";
import { AriaComponent as h, DataZoomComponent as g, GraphicComponent as _, GridComponent as v, LegendComponent as y, TooltipComponent as b, VisualMapComponent as x } from "echarts/components";
import { SVGRenderer as S } from "echarts/renderers";
import { LabelLayout as C, UniversalTransition as w } from "echarts/features";
//#region src/components/Charts/ECharts/chart-label-layout.ts
function T(e, t, n) {
	let r = 0, i = 1;
	for (let [a, o, s, c] of [[
		t[0],
		n[0] - t[0],
		e.x,
		e.x + e.width
	], [
		t[1],
		n[1] - t[1],
		e.y,
		e.y + e.height
	]]) if (Math.abs(o) < .001) {
		if (a < s || a > c) return !1;
	} else {
		let e = (s - a) / o, t = (c - a) / o;
		if (r = Math.max(r, Math.min(e, t)), i = Math.min(i, Math.max(e, t)), r > i) return !1;
	}
	return !0;
}
function E(e, t) {
	if (!Array.isArray(e)) return e;
	let n = e;
	if (!n.some((e) => e.type === "line")) return e;
	let r = (e) => {
		let r = /* @__PURE__ */ new Map();
		return n.flatMap((n, i) => {
			if (n.type !== "line" && n.type !== "bar") return [];
			let a = n.data?.[e], o = typeof a == "number" ? a : a && typeof a == "object" && "value" in a ? a.value : null;
			if (typeof o != "number") return [];
			let s = typeof n.stack == "string" ? n.stack : void 0, c = o + (s ? r.get(s) ?? 0 : 0);
			s && r.set(s, c);
			let l = t.convertToPixel({ seriesIndex: i }, [e, c]);
			return Array.isArray(l) && l.every(Number.isFinite) ? [{
				index: i,
				pixel: l
			}] : [];
		});
	};
	return n.map((e, i) => e.type !== "line" && e.type !== "bar" ? e : {
		...e,
		labelLine: {
			show: !0,
			silent: !0,
			lineStyle: {
				width: 1,
				opacity: .45
			}
		},
		labelLayout: (e) => {
			let a = r(e.dataIndex ?? 0).sort((e, t) => e.pixel[1] - t.pixel[1] || e.index - t.index), o = a.findIndex((e) => e.index === i);
			if (o < 0) return { hideOverlap: !1 };
			let s = a.map((e) => e.pixel[1]);
			for (let e = 1; e < s.length; e++) s[e] = Math.max(s[e], s[e - 1] + 22);
			let c = s.reduce((e, t, n) => e + t - a[n].pixel[1], 0) / s.length;
			for (let e = 0; e < s.length; e++) s[e] -= c;
			let l = t.getOption().grid, u = Array.isArray(l) ? l[0] : void 0, d = u && typeof u == "object" && "bottom" in u && typeof u.bottom == "number" ? u.bottom : 40, f = t.getHeight() - d - 36, p = Math.max(0, 18 - s[0]) - Math.max(0, s[s.length - 1] - f);
			for (let e = 0; e < s.length; e++) s[e] += p;
			let m = a[o].pixel, h = Math.max(...n.map((e) => Array.isArray(e.data) ? e.data.length : 0)), g = [];
			for (let e of n) {
				if (e.type !== "line") continue;
				let t = n.indexOf(e), i = [];
				for (let n = 0; n < h; n++) {
					let a = r(n).find((e) => e.index === t)?.pixel;
					if (a) {
						if (i.length && e.step) {
							let t = i[i.length - 1], n = e.step === "start" ? t[0] : e.step === "end" ? a[0] : (t[0] + a[0]) / 2;
							i.push([n, t[1]], [n, a[1]]);
						}
						i.push(a);
					}
				}
				g.push(i);
			}
			let _ = (e, n) => a.reduce((r, i, a) => {
				let o = {
					x: i.pixel[0] + e * 18 - (e < 0 ? 36 : 0),
					y: s[a] + n - 16 / 2,
					width: 36,
					height: 16
				}, c = Math.abs(n) + (e === 1 ? 0 : 4);
				(o.x < 34 || o.x + o.width > t.getWidth() - 6 || o.y < 8 || o.y + o.height > f + 22 / 2) && (c += 1e4);
				for (let e of g) for (let t = 1; t < e.length; t++) T(o, e[t - 1], e[t]) && (c += 100);
				return r + c;
			}, 0), v = [1].flatMap((e) => [
				0,
				-8,
				8,
				-14,
				14
			].map((t) => ({
				side: e,
				offset: t
			}))).reduce((e, t) => _(t.side, t.offset) < _(e.side, e.offset) ? t : e), y = m[0] + v.side * 18, b = s[o] + v.offset;
			return {
				x: y,
				y: b,
				align: v.side > 0 ? "left" : "right",
				verticalAlign: "middle",
				hideOverlap: !1,
				labelLinePoints: [[m[0] + v.side * 5, m[1]], [y - v.side * 4, b]]
			};
		}
	});
}
//#endregion
//#region src/components/Charts/ECharts/chart-focus.ts
function D(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function O(e, t) {
	if (!t || !t.categoryId && !t.seriesId || !Array.isArray(e)) return e;
	let n = (e, n) => D(n) && (!t.categoryId || n.categoryId === t.categoryId) && (!t.seriesId || e.id === t.seriesId || n.seriesId === t.seriesId);
	return e.some((e) => D(e) && Array.isArray(e.data) && e.data.some((t) => n(e, t))) ? e.map((e) => {
		if (!D(e) || !Array.isArray(e.data)) return e;
		let t = e.data.some((t) => n(e, t)), r = D(e.lineStyle) ? e.lineStyle : {}, i = D(e.emphasis) ? e.emphasis : {}, a = D(i.itemStyle) ? i.itemStyle : {};
		return {
			...e,
			emphasis: {
				...i,
				focus: "none",
				itemStyle: {
					...a,
					opacity: 1
				}
			},
			...D(e.areaStyle) ? { areaStyle: {
				...e.areaStyle,
				opacity: t ? e.areaStyle.opacity ?? .15 : .04
			} } : {},
			lineStyle: {
				...r,
				opacity: t ? r.opacity ?? 1 : .2
			},
			data: e.data.map((t) => {
				if (!D(t)) return t;
				let r = n(e, t), i = D(t.itemStyle) ? t.itemStyle : {}, a = D(t.label) ? t.label : {};
				return {
					...t,
					itemStyle: {
						...i,
						opacity: r ? 1 : .22,
						shadowBlur: r ? 10 : 0,
						shadowColor: "rgba(16,40,60,.18)"
					},
					label: {
						...a,
						opacity: e.type === "line" || r ? 1 : .28
					}
				};
			})
		};
	}) : e;
}
//#endregion
//#region src/components/Charts/ECharts/chart-canvas.tsx
o([
	s,
	f,
	d,
	m,
	p,
	u,
	l,
	c,
	v,
	b,
	h,
	_,
	y,
	x,
	g,
	S,
	w,
	C
]);
function k({ option: o, label: s, height: c = 260, onSelect: l, onHover: u, highlight: d, selection: f, replayKey: p = 0 }) {
	let m = r(null), h = r(null), g = r(p), _ = r(o), v = d ?? f, y = r(v), [b, x] = i(!1);
	return n(() => {
		_.current = o, y.current = v;
	}, [o, v]), n(() => {
		if (!m.current) return;
		if (typeof IntersectionObserver > "u") {
			let e = requestAnimationFrame(() => x(!0));
			return () => cancelAnimationFrame(e);
		}
		let e = new IntersectionObserver((t) => {
			t.some((e) => e.isIntersecting) && (x(!0), e.disconnect());
		}, { threshold: .15 });
		return e.observe(m.current), () => e.disconnect();
	}, []), n(() => {
		if (!m.current) return;
		let e = a(m.current, void 0, { renderer: "svg" });
		h.current = e;
		let t = () => {
			e.isDisposed() || e.dispatchAction({ type: "hideTip" });
		}, n = new ResizeObserver(() => {
			t(), e.isDisposed() || e.resize();
		});
		return window.addEventListener("scroll", t, !0), e.on("globalout", t), n.observe(m.current), () => {
			n.disconnect(), window.removeEventListener("scroll", t, !0), e.off("globalout", t), e.dispose(), h.current = null;
		};
	}, []), n(() => {
		if (!b) return;
		g.current !== p && (h.current?.clear(), g.current = p);
		let e = h.current;
		e?.dispatchAction({ type: "hideTip" });
		let t = o.tooltip, n = e && t && !Array.isArray(t) ? {
			...o,
			tooltip: {
				...t,
				position: (t, n, r, i, a) => {
					let o = e.getDom().getBoundingClientRect();
					return [Math.max(8 - o.left, Math.min(t[0] + 18, window.innerWidth - o.left - a.contentSize[0] - 8)), Math.max(8 - o.top, Math.min(t[1] + 18, window.innerHeight - o.top - a.contentSize[1] - 8))];
				}
			}
		} : o;
		e?.setOption({
			...n,
			series: e ? E(O(n.series, y.current), e) : n.series
		}, { replaceMerge: [
			"series",
			"xAxis",
			"yAxis",
			"grid",
			"graphic",
			"legend",
			"radar",
			"visualMap",
			"dataZoom"
		] });
	}, [
		o,
		p,
		b
	]), n(() => {
		let e = h.current;
		if (!e) return;
		let t = (e) => {
			if (!e || typeof e != "object" || !("dataIndex" in e) || typeof e.dataIndex != "number" || !("seriesIndex" in e) || typeof e.seriesIndex != "number") return null;
			let t = "data" in e && e.data && typeof e.data == "object" ? e.data : null;
			return {
				dataIndex: e.dataIndex,
				seriesIndex: e.seriesIndex,
				name: "name" in e && typeof e.name == "string" ? e.name : "",
				categoryId: t && "categoryId" in t && typeof t.categoryId == "string" ? t.categoryId : void 0,
				seriesId: t && "seriesId" in t && typeof t.seriesId == "string" ? t.seriesId : void 0
			};
		}, n = (e) => {
			let n = t(e);
			n && l?.(n);
		}, r = (e) => u?.(t(e)), i = () => u?.(null);
		return e.on("click", n), e.on("mouseover", r), e.on("mouseout", i), e.on("globalout", i), () => {
			e.isDisposed() || (e.off("click", n), e.off("mouseover", r), e.off("mouseout", i), e.off("globalout", i));
		};
	}, [l, u]), n(() => {
		let t = h.current;
		if (!t || !b) return;
		let n = O(_.current.series, v), r = _.current.animation === !1 ? 0 : e.emphasisDuration, i = Array.isArray(n) ? n.map((e) => e && typeof e == "object" ? {
			...e,
			animationDurationUpdate: r
		} : e) : n;
		t.setOption({ series: E(i, t) });
	}, [v, b]), n(() => {
		let e = h.current;
		if (!e || (e.dispatchAction({ type: "downplay" }), !v || !b)) return;
		let t = e.getOption().series;
		Array.isArray(t) && t.forEach((t, n) => {
			if (!t || typeof t != "object") return;
			let r = "data" in t && Array.isArray(t.data) ? t.data : [];
			if (!v.categoryId && v.seriesId && "id" in t && t.id === v.seriesId) {
				e.dispatchAction({
					type: "highlight",
					seriesIndex: n
				});
				return;
			}
			r.forEach((r, i) => {
				if (!r || typeof r != "object") return;
				let a = v.categoryId && "categoryId" in r && r.categoryId === v.categoryId, o = v.seriesId && "seriesId" in r && r.seriesId === v.seriesId;
				v.categoryId && !a || v.seriesId && !o && !("id" in t && t.id === v.seriesId) || e.dispatchAction({
					type: "highlight",
					seriesIndex: n,
					dataIndex: i
				});
			});
		});
	}, [
		v,
		o,
		p,
		b
	]), /* @__PURE__ */ t("div", {
		ref: m,
		className: "bui-echarts-preview",
		style: { height: c },
		role: "img",
		"aria-label": s
	});
}
//#endregion
export { k as default };
