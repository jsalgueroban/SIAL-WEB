import { a as e, i as t, n, r, t as i } from "./proposal-style-ZRFBnemO.js";
import { Fragment as a, jsx as o, jsxs as s } from "react/jsx-runtime";
import { Suspense as c, lazy as l, useCallback as u, useEffect as d, useId as f, useMemo as p, useRef as m, useState as h, useSyncExternalStore as g } from "react";
//#region src/components/Charts/ECharts/use-chart-environment.ts
function _() {
	let e = typeof document > "u" ? null : getComputedStyle(document.documentElement), t = (t, n) => e?.getPropertyValue(t).trim() || n;
	return {
		text: t("--color-text", "#1a1f36"),
		muted: t("--color-text-2", "#5b6475"),
		border: t("--color-border-subtle", "#e7eaf0"),
		surface: t("--color-surface", "#ffffff"),
		palette: {
			primary: t("--color-primary-500", "#005ca8"),
			info: t("--color-info-main", "#0288d1"),
			neutral: t("--color-text-3", "#8c94a6"),
			warning: t("--color-warning-main", "#d4a800"),
			success: t("--color-success-main", "#2e7d32"),
			soft: t("--color-primary-50", "#f2f7fc"),
			overlay: t("--color-surface-overlay", "#ffffff")
		},
		fontFamily: t("--font-primary", "Poppins, sans-serif"),
		controlRadius: Number.parseFloat(t("--radius-control", "8")) || 8
	};
}
function v(e) {
	let t = matchMedia("(prefers-color-scheme: dark)"), n = new MutationObserver(e);
	return n.observe(document.documentElement, {
		attributes: !0,
		attributeFilter: [
			"class",
			"style",
			"data-theme"
		]
	}), t.addEventListener("change", e), () => {
		n.disconnect(), t.removeEventListener("change", e);
	};
}
function y(e) {
	let t = matchMedia("(prefers-reduced-motion: reduce)");
	return t.addEventListener("change", e), () => t.removeEventListener("change", e);
}
function b() {
	let e = g(v, () => JSON.stringify(_()), () => ""), t = x();
	return {
		theme: p(() => e ? JSON.parse(e) : _(), [e]),
		reduced: t
	};
}
function x() {
	return g(y, () => matchMedia("(prefers-reduced-motion: reduce)").matches, () => !0);
}
//#endregion
//#region src/components/Charts/ECharts/chart-number.tsx
function S({ value: e, motion: t = !0, replayKey: n = 0, maximumFractionDigits: i = Number.isInteger(e) ? 0 : 2, suffix: a = "" }) {
	let s = x(), c = t && !s && Number.isFinite(e), [l, u] = h(e), f = m(e), p = m(n);
	d(() => {
		let t = 0, i = p.current === n && Number.isFinite(f.current) ? f.current : 0;
		if (p.current = n, !c) return f.current = e, t = requestAnimationFrame(() => u(e)), () => cancelAnimationFrame(t);
		let a = performance.now(), o = (n) => {
			let s = Math.min(1, (n - a) / r.counterDuration), c = i + (e - i) * (1 - (1 - s) ** 3);
			f.current = c, u(c), s < 1 && (t = requestAnimationFrame(o));
		};
		return t = requestAnimationFrame(o), () => cancelAnimationFrame(t);
	}, [
		e,
		c,
		n
	]);
	let g = (e) => Number.isFinite(e) ? e.toLocaleString("es-CO", { maximumFractionDigits: i }) + a : "Sin dato";
	return /* @__PURE__ */ o("span", {
		className: "bui-chart-number",
		"aria-label": g(e),
		children: /* @__PURE__ */ o("span", {
			"aria-hidden": "true",
			children: g(c ? l : e)
		})
	});
}
//#endregion
//#region src/components/Charts/ECharts/generic-data.ts
var C = new Set([
	"rose",
	"funnel",
	"percent",
	"pie",
	"donut",
	"radar",
	"gauge",
	"stacked-area"
]), w = new Set([
	"rose",
	"funnel",
	"percent",
	"pie",
	"donut",
	"radar",
	"gauge",
	"stacked-area"
]);
function T(e) {
	return [
		"columns",
		"horizontal",
		"area",
		"pie",
		"donut",
		"gauge",
		"rose",
		"funnel"
	].includes(e);
}
function E(e, t) {
	return t.series.every((t) => t.values.every((t) => t === null ? !w.has(e) : Number.isFinite(t) && (!C.has(e) || t >= 0)));
}
function D(e) {
	return {
		...e,
		series: e.series.map((t) => ({
			...t,
			values: t.values.map((t, n) => {
				let r = e.series.reduce((e, t) => e + (t.values[n] ?? 0), 0);
				return r > 0 && t !== null ? t / r * 100 : 0;
			})
		}))
	};
}
//#endregion
//#region src/components/Charts/ECharts/chart-colors.ts
function O(e, t) {
	if (!t.length) return "#005ca8";
	let n = 0;
	for (let t of e) n = Math.imul(n, 31) + t.charCodeAt(0) >>> 0;
	return t[n % t.length];
}
//#endregion
//#region src/components/Charts/ECharts/generic-options.ts
var k = {
	motion: !0,
	labels: !0,
	grid: !0,
	smooth: !1,
	zoom: !1,
	target: 500
};
function A(a, o, s, c) {
	let l = t(c), u = s.palette?.length ? s.palette : n(c), d = c.fontFamily || "Poppins, sans-serif", f = a.series.map((t, n) => ({
		...t,
		color: s.palette?.length ? O(t.id, s.palette) : e(t.color, c, n)
	})), p = T(o) ? f.slice(0, 1) : f, m = {
		...a,
		series: p
	}, h = {
		animation: s.motion,
		animationDuration: s.motion ? r.entryDuration : 0,
		animationDurationUpdate: s.motion ? r.updateDuration : 0,
		animationEasing: "cubicOut",
		animationEasingUpdate: "cubicInOut",
		textStyle: {
			fontFamily: d,
			color: c.text
		},
		color: p.map((e) => e.color),
		tooltip: {
			trigger: "item",
			renderMode: "html",
			backgroundColor: l.overlay,
			borderColor: c.border,
			borderWidth: 1,
			borderRadius: c.controlRadius ?? 8,
			padding: [12, 16],
			shadowBlur: 24,
			shadowOffsetY: 8,
			shadowColor: "rgba(16,24,40,.14)",
			textStyle: {
				color: c.text,
				fontFamily: d,
				fontSize: 13
			},
			confine: !1,
			appendTo: () => document.body,
			transitionDuration: 0,
			hideDelay: 0,
			valueFormatter: (e) => typeof e == "number" ? `${e.toLocaleString("es-CO", { maximumFractionDigits: 1 })}${s.unit ? ` ${s.unit}` : ""}` : String(e ?? "Sin dato"),
			extraCssText: "z-index:10000;max-width:calc(100vw - 24px);font-variant-numeric:tabular-nums;"
		},
		aria: {
			enabled: !0,
			description: `${a.categories.length} categorías. ${p.map((e) => `${e.label}: ${e.values.map((e, t) => `${a.categories[t].label} ${e === null ? "sin dato" : e}`).join(", ")}`).join(". ")}. Valores disponibles en la tabla de datos de la gráfica.`
		},
		legend: [],
		xAxis: [],
		yAxis: [],
		grid: [],
		graphic: [],
		radar: [],
		visualMap: [],
		dataZoom: []
	}, g = {
		bottom: 0,
		selectedMode: !1,
		textStyle: {
			color: c.muted,
			fontFamily: d,
			fontSize: r.legendFontSize
		},
		icon: "roundRect",
		itemGap: 16,
		itemWidth: 8,
		itemHeight: 8
	}, _ = p[0];
	if (!_ || a.categories.length === 0) return {
		...h,
		series: []
	};
	let v = (e) => e.values.map((t, n) => ({
		id: a.categories[n].id,
		name: a.categories[n].label,
		value: t,
		categoryId: a.categories[n].id,
		seriesId: e.id
	}));
	if (o === "pie" || o === "donut" || o === "rose") {
		let e = _.values.reduce((e, t) => e + (t ?? 0), 0);
		return {
			...h,
			legend: {
				...g,
				show: s.legend !== "hidden",
				type: "plain",
				formatter: (t) => {
					let n = a.categories.findIndex((e) => e.label === t), r = _.values[n] ?? 0;
					return s.labels ? `${t}  ${e ? (r / e * 100).toLocaleString("es-CO", { maximumFractionDigits: 1 }) : 0}%` : t;
				}
			},
			series: [{
				id: _.id,
				name: _.label,
				type: "pie",
				radius: o === "donut" ? ["65%", "84%"] : ["0%", "70%"],
				center: ["50%", "43%"],
				roseType: o === "rose" ? "area" : void 0,
				stillShowZeroSum: !1,
				padAngle: 3,
				animationType: "scale",
				animationDuration: s.motion ? r.pieDuration : 0,
				stateAnimation: { duration: s.motion ? r.emphasisDuration : 0 },
				universalTransition: { enabled: s.motion },
				label: {
					valueAnimation: s.motion,
					show: !1,
					position: "inside",
					formatter: "{d}%",
					color: "#fff",
					fontSize: 10
				},
				emphasis: {
					scaleSize: 3,
					focus: "self"
				},
				blur: { itemStyle: { opacity: .25 } },
				data: v(_).flatMap((e, t) => e.value === null ? [] : [{
					...e,
					value: e.value,
					itemStyle: {
						color: a.categories[t].color ?? O(a.categories[t].id, u),
						borderColor: c.surface,
						borderWidth: 0,
						borderRadius: 7
					}
				}])
			}],
			graphic: o === "donut" && s.center !== !1 ? [{
				type: "text",
				left: "center",
				top: "34%",
				style: {
					text: String(e),
					fill: c.text,
					font: `600 30px ${d}`
				}
			}, {
				type: "text",
				left: "center",
				top: "46%",
				style: {
					text: "total",
					fill: c.muted,
					font: `12px ${d}`
				}
			}] : []
		};
	}
	if (o === "funnel") return {
		...h,
		series: [{
			id: _.id,
			name: _.label,
			type: "funnel",
			left: "12%",
			right: "12%",
			top: 16,
			bottom: 20,
			minSize: "0%",
			min: 0,
			max: Math.max(1, ..._.values.map((e) => e ?? 0)),
			maxSize: "95%",
			sort: "none",
			gap: 5,
			label: {
				valueAnimation: s.motion,
				show: s.labels,
				position: "inside",
				color: "#fff",
				formatter: "{b}: {c}",
				fontSize: 11
			},
			itemStyle: {
				borderWidth: 0,
				borderRadius: 4
			},
			emphasis: { focus: "self" },
			data: v(_).map((e, t) => ({
				...e,
				value: e.value ?? 0,
				itemStyle: { color: a.categories[t].color ?? O(a.categories[t].id, u) }
			}))
		}]
	};
	if (o === "gauge") {
		let e = _.values.reduce((e, t) => e + (t ?? 0), 0), t = Math.max(1, s.target), n = e / t * 100;
		return {
			...h,
			series: [{
				id: _.id,
				type: "gauge",
				name: _.label,
				min: 0,
				max: Math.max(100, Math.ceil(n / 25) * 25),
				center: ["50%", "55%"],
				radius: "83%",
				startAngle: 210,
				endAngle: -30,
				progress: {
					show: !0,
					width: 14
				},
				axisLine: { lineStyle: {
					width: 14,
					color: [[1, c.border]]
				} },
				pointer: {
					length: "55%",
					width: 5
				},
				anchor: {
					show: !0,
					size: 10
				},
				axisLabel: {
					color: c.muted,
					distance: 18,
					fontSize: 9
				},
				axisTick: { show: !1 },
				splitLine: {
					length: 8,
					lineStyle: { color: c.muted }
				},
				detail: {
					valueAnimation: s.motion,
					formatter: "{value}%",
					color: c.text,
					fontSize: 24,
					offsetCenter: [0, "45%"]
				},
				title: {
					offsetCenter: [0, "70%"],
					color: c.muted,
					fontSize: 11
				},
				data: [{
					seriesId: _.id,
					name: `${e} / ${t} ${s.unit ?? "unidades"}`,
					value: Number(n.toFixed(1))
				}]
			}]
		};
	}
	if (o === "radar") {
		let e = Math.max(1, ...p.flatMap((e) => e.values.map((e) => e ?? 0))) * 1.15;
		return {
			...h,
			legend: g,
			radar: {
				center: ["50%", "43%"],
				radius: "58%",
				indicator: a.categories.map((t) => ({
					name: t.label.split(" · ")[0],
					max: e
				})),
				axisName: {
					color: c.muted,
					fontSize: 10
				},
				splitArea: { show: !1 },
				splitLine: { lineStyle: { color: c.border } },
				axisLine: { lineStyle: { color: c.border } }
			},
			series: [{
				id: "radar-profiles",
				type: "radar",
				emphasis: { focus: "self" },
				blur: { itemStyle: { opacity: .25 } },
				areaStyle: { opacity: .07 },
				data: p.map((e) => ({
					id: e.id,
					name: e.label,
					value: e.values.map((e) => e ?? 0),
					seriesId: e.id,
					itemStyle: { color: e.color }
				}))
			}]
		};
	}
	let y = {
		axisLine: { show: !1 },
		axisTick: { show: !1 },
		axisLabel: {
			color: c.muted,
			fontSize: r.axisFontSize,
			width: 80,
			overflow: "break"
		},
		splitLine: {
			show: s.grid,
			lineStyle: {
				color: c.border,
				type: r.gridDash
			}
		}
	}, b = {
		left: 8,
		outerBoundsMode: "same",
		outerBoundsContain: "axisLabel",
		right: 44,
		top: 40,
		bottom: s.zoom ? 100 : s.legend !== "hidden" && p.length > 1 ? 84 : 40
	};
	if (o === "heatmap") {
		let e = p.flatMap((e) => e.values.filter((e) => e !== null));
		return {
			...h,
			grid: {
				...b,
				left: 78,
				bottom: 72
			},
			xAxis: {
				...y,
				type: "category",
				data: a.categories.map((e) => e.label)
			},
			yAxis: {
				...y,
				type: "category",
				data: p.map((e) => e.label)
			},
			visualMap: {
				min: Math.min(0, ...e),
				max: Math.max(1, ...e),
				orient: "horizontal",
				left: "center",
				bottom: 0,
				calculable: !1,
				textStyle: { color: c.muted },
				inRange: { color: [
					l.soft,
					l.info,
					l.primary
				] }
			},
			series: [{
				id: "heatmap-values",
				type: "heatmap",
				emphasis: { focus: "self" },
				blur: { itemStyle: { opacity: .25 } },
				label: {
					valueAnimation: s.motion,
					show: s.labels,
					color: "#10253d",
					textBorderColor: "#ffffff",
					textBorderWidth: 2,
					fontSize: 10
				},
				data: p.flatMap((e, t) => e.values.flatMap((n, r) => n === null ? [] : [{
					id: `${e.id}-${a.categories[r].id}`,
					value: [
						r,
						t,
						n
					],
					name: `${a.categories[r].label} · ${e.label}`,
					seriesId: e.id,
					categoryId: a.categories[r].id
				}]))
			}]
		};
	}
	if (o === "scatter") {
		let e = p[1];
		return e ? {
			...h,
			grid: b,
			xAxis: {
				...y,
				type: "value",
				name: _.label,
				nameTextStyle: { color: c.muted }
			},
			yAxis: {
				...y,
				type: "value",
				name: e.label,
				nameTextStyle: { color: c.muted }
			},
			series: [{
				id: "scatter-pairs",
				type: "scatter",
				emphasis: { focus: "self" },
				blur: { itemStyle: { opacity: .25 } },
				symbolSize: 17,
				itemStyle: {
					color: _.color,
					opacity: .8
				},
				label: {
					valueAnimation: s.motion,
					show: s.labels,
					position: "top",
					color: c.muted,
					formatter: "{b}",
					fontSize: 9
				},
				data: _.values.flatMap((t, n) => t === null || e.values[n] === null ? [] : [{
					id: a.categories[n].id,
					name: a.categories[n].label.split(" · ")[0],
					value: [t, e.values[n]],
					categoryId: a.categories[n].id,
					seriesId: _.id
				}])
			}]
		} : {
			...h,
			series: []
		};
	}
	let x = o === "horizontal" || o === "stacked-horizontal", S = [
		"stacked",
		"stacked-horizontal",
		"percent",
		"stacked-area"
	].includes(o), C = o === "percent" ? D(m) : m, w = {
		...y,
		type: "category",
		data: a.categories.map((e) => e.label),
		axisLabel: {
			...y.axisLabel,
			interval: 0,
			width: x ? 95 : 48,
			lineHeight: 15,
			margin: 12
		},
		inverse: x,
		splitLine: { show: !1 }
	}, E = {
		...y,
		type: "value",
		splitNumber: 4,
		...o === "percent" ? {
			min: 0,
			max: 100,
			axisLabel: {
				...y.axisLabel,
				formatter: "{value}%"
			}
		} : {}
	}, k = (e) => typeof e == "number" ? e.toLocaleString("es-CO", {
		notation: Math.abs(e) >= 1e4 ? "compact" : "standard",
		maximumFractionDigits: 1
	}) : "", A = C.series.map((e, t) => {
		let n = [
			"line",
			"step",
			"area",
			"stacked-area"
		].includes(o) || o === "combo" && t > 0, i = v(e);
		return n ? {
			id: e.id,
			name: e.label,
			type: "line",
			data: i,
			smooth: o === "step" ? !1 : s.smooth,
			step: o === "step" ? "middle" : !1,
			connectNulls: !1,
			blur: {
				lineStyle: { opacity: .25 },
				itemStyle: { opacity: .25 }
			},
			symbol: "circle",
			symbolSize: r.pointSize,
			lineStyle: {
				width: r.lineWidth,
				color: e.color
			},
			stack: S ? "total" : void 0,
			areaStyle: ["area", "stacked-area"].includes(o) ? {
				color: e.color,
				opacity: o === "area" ? .15 : .35
			} : void 0,
			emphasis: {
				focus: "series",
				scale: 1.4,
				itemStyle: { borderWidth: 3 },
				label: { show: s.labels }
			},
			labelLayout: { hideOverlap: !1 },
			label: {
				valueAnimation: s.motion,
				show: s.labels,
				position: "top",
				formatter: (e) => k(e.value),
				distance: 8,
				color: c.text,
				fontSize: r.labelFontSize
			},
			itemStyle: {
				color: c.surface,
				borderColor: e.color,
				borderWidth: 2
			}
		} : {
			id: e.id,
			name: e.label,
			type: "bar",
			data: i.map((e, t) => T(o) ? {
				...e,
				itemStyle: { color: a.categories[t].color ?? O(a.categories[t].id, u) }
			} : e),
			stack: S ? "total" : void 0,
			labelLayout: { hideOverlap: !0 },
			barMaxWidth: x ? r.horizontalBarSize : 52,
			animationDuration: s.motion ? r.barDuration : 0,
			animationDelay: (e) => s.motion ? e * r.stagger : 0,
			animationDelayUpdate: 0,
			showBackground: x && !S,
			backgroundStyle: {
				color: l.soft,
				borderRadius: 5
			},
			universalTransition: { enabled: s.motion && T(o) },
			emphasis: {
				focus: T(o) ? "self" : "series",
				itemStyle: {
					borderColor: c.surface,
					borderWidth: 2,
					opacity: .85
				}
			},
			label: {
				valueAnimation: s.motion,
				show: s.labels,
				position: S ? "inside" : x ? "right" : "top",
				color: S ? "#fff" : c.text,
				fontSize: x ? 11 : r.labelFontSize,
				formatter: o === "percent" ? (e) => `${Number(e.value).toFixed(0)}%` : (e) => k(e.value)
			},
			itemStyle: {
				color: e.color,
				borderRadius: S ? 0 : x ? [
					0,
					r.barRadius,
					r.barRadius,
					0
				] : [
					r.barRadius,
					r.barRadius,
					0,
					0
				]
			}
		};
	});
	return {
		...h,
		tooltip: {
			...h.tooltip,
			trigger: "axis",
			formatter: (e) => i(e, new Map(p.map((e) => [e.id, e.color])), o === "percent" ? "%" : s.unit ? ` ${s.unit}` : ""),
			axisPointer: {
				type: "shadow",
				shadowStyle: {
					color: l.soft,
					opacity: .65
				}
			}
		},
		legend: p.length > 1 && s.legend !== "hidden" ? {
			...g,
			data: p.map((e) => ({
				name: e.label,
				itemStyle: { color: e.color }
			}))
		} : [],
		grid: {
			...b,
			left: 8
		},
		xAxis: x ? E : w,
		yAxis: x ? w : E,
		series: A,
		dataZoom: s.zoom ? [{
			type: "inside",
			...x ? { yAxisIndex: 0 } : { xAxisIndex: 0 },
			filterMode: "none"
		}, {
			type: "slider",
			...x ? {
				yAxisIndex: 0,
				orient: "vertical",
				right: 0,
				top: 35,
				bottom: 60
			} : {
				xAxisIndex: 0,
				bottom: 27,
				height: 16
			},
			filterMode: "none",
			textStyle: { color: c.muted }
		}] : []
	};
}
function j(e, t, n, i) {
	let a = A(e, t, n, i), o = Array.isArray(a.series) ? a.series : a.series ? [a.series] : [];
	return {
		...a,
		series: o.map((e) => ({
			...e,
			labelLayout: e.labelLayout ?? { hideOverlap: !0 },
			animationDuration: n.motion ? e.animationDuration ?? r.entryDuration : 0,
			animationDurationUpdate: n.motion ? r.updateDuration : 0,
			animationDelay: n.motion ? e.animationDelay ?? ((e) => e * r.stagger) : 0,
			animationDelayUpdate: 0,
			animationEasing: "cubicOut",
			animationEasingUpdate: "cubicInOut",
			stateAnimation: {
				duration: n.motion ? r.emphasisDuration : 0,
				easing: "cubicOut"
			}
		}))
	};
}
//#endregion
//#region src/components/Charts/ECharts/sial-chart.tsx
var M = l(() => import("./chart-canvas-LwauqMXC.js"));
function N({ data: e, kind: t, label: n, height: r = 280, center: i, highlight: l, selection: d, valuesPresentation: m = "disclosure", settings: g, status: _ = "ready", errorMessage: v = "No fue posible cargar la gráfica.", replayKey: y, onSelect: x, onHover: C }) {
	let { theme: w, reduced: T } = b(), D = f(), [O, A] = h(null), N = u((e) => {
		A(e), C?.(e);
	}, [C]), P = O?.categoryId ?? l?.categoryId ?? d?.categoryId, F = P ? e.categories.findIndex((e) => e.id === P) : -1, I = e.series[0]?.values.reduce((e, t) => e + (t ?? 0), 0) ?? 0, L = i ?? /* @__PURE__ */ s(a, { children: [/* @__PURE__ */ o("strong", { children: /* @__PURE__ */ o(S, {
		value: F >= 0 ? e.series[0]?.values[F] ?? 0 : I,
		motion: g?.motion ?? !0,
		replayKey: y
	}) }), /* @__PURE__ */ o("small", { children: F >= 0 ? e.categories[F].label : "total" })] }), R = !E(t, e) || new Set(e.categories.map((e) => e.id)).size !== e.categories.length || new Set(e.series.map((e) => e.id)).size !== e.series.length || e.series.some((t) => t.values.length !== e.categories.length), z = p(() => R ? {} : j(e, t, {
		...k,
		...g,
		motion: !T && (g?.motion ?? !0),
		center: t !== "donut"
	}, w), [
		e,
		t,
		g,
		w,
		T,
		R
	]), B = e.categories.length === 0 || e.series.length === 0 || e.series.every((e) => e.values.every((e) => e === null)), V = _ === "loading" ? "Cargando gráfica…" : _ === "error" ? v : R ? "Los datos no son compatibles con esta gráfica." : B ? "Sin datos para mostrar." : null;
	return /* @__PURE__ */ o("figure", {
		className: "bui-sial-chart",
		"aria-label": n,
		"aria-busy": _ === "loading",
		children: V ? /* @__PURE__ */ o("div", {
			className: "bui-sial-chart-state",
			style: { minHeight: r },
			role: "status",
			children: V
		}) : /* @__PURE__ */ s(a, { children: [/* @__PURE__ */ s("div", {
			className: "bui-chart-surface",
			style: { height: r },
			children: [/* @__PURE__ */ o(c, {
				fallback: /* @__PURE__ */ o("div", {
					className: "bui-sial-chart-state",
					style: { minHeight: r },
					children: "Preparando gráfica…"
				}),
				children: /* @__PURE__ */ o(M, {
					option: z,
					label: n,
					height: r,
					onSelect: x,
					onHover: N,
					highlight: l,
					selection: d,
					replayKey: y
				})
			}), t === "donut" && /* @__PURE__ */ o("div", {
				className: "bui-chart-center",
				children: L
			})]
		}), /* @__PURE__ */ s("details", {
			open: m === "screen-reader" || void 0,
			className: `bui-sial-chart-values ${m === "screen-reader" ? "bui-chart-sr" : ""}`,
			children: [/* @__PURE__ */ o("summary", {
				"aria-controls": D,
				tabIndex: m === "screen-reader" ? -1 : void 0,
				children: "Consultar datos de la gráfica"
			}), /* @__PURE__ */ o("div", {
				className: "bui-sial-chart-table",
				id: D,
				children: /* @__PURE__ */ s("table", { children: [
					/* @__PURE__ */ o("caption", { children: n }),
					/* @__PURE__ */ o("thead", { children: /* @__PURE__ */ s("tr", { children: [/* @__PURE__ */ o("th", {
						scope: "col",
						children: "Categoría"
					}), e.series.map((e) => /* @__PURE__ */ o("th", {
						scope: "col",
						children: e.label
					}, e.id))] }) }),
					/* @__PURE__ */ o("tbody", { children: e.categories.map((t, n) => /* @__PURE__ */ s("tr", { children: [/* @__PURE__ */ o("th", {
						scope: "row",
						children: t.label
					}), e.series.map((e, r) => /* @__PURE__ */ o("td", { children: x && m !== "screen-reader" ? /* @__PURE__ */ o("button", {
						type: "button",
						onClick: () => x({
							categoryId: t.id,
							seriesId: e.id,
							dataIndex: n,
							seriesIndex: r,
							name: t.label
						}),
						children: e.values[n] === null ? "Sin dato" : e.values[n]
					}) : e.values[n] === null ? "Sin dato" : e.values[n] }, e.id))] }, t.id)) })
				] })
			})]
		})] })
	});
}
//#endregion
//#region src/components/Charts/ECharts/chart-panel.tsx
function P({ title: e, description: t, label: r, summary: i, footer: c, data: l, kind: u, settings: d, onSelect: f, onHover: m, valuesPresentation: g = "screen-reader", selection: _, onSelectionChange: v, ...y }) {
	let [x, C] = h(null), w = _ === void 0 ? x : _, [D, k] = h(), [A, j] = h(), M = (y.status ?? "ready") === "ready" && E(u, l) && l.series.every((e) => e.values.length === l.categories.length), P = T(u) && !["gauge", "area"].includes(u) || u === "scatter", { theme: F } = b(), I = d?.palette?.length ? d.palette : n(F), L = l.series[0]?.values.reduce((e, t) => e + (t ?? 0), 0) ?? 0, R = P ? l.categories.map((e, t) => ({
		key: e.id,
		label: e.label,
		color: u === "scatter" ? d?.palette?.length ? O(l.series[0]?.id ?? "", I) : l.series[0]?.color ?? I[0] : e.color ?? O(e.id, I),
		value: u === "scatter" ? void 0 : l.series[0]?.values[t],
		categoryId: e.id,
		seriesId: void 0
	})) : l.series.map((e) => ({
		key: e.id,
		label: e.label,
		color: d?.palette?.length ? O(e.id, I) : e.color,
		value: void 0,
		categoryId: void 0,
		seriesId: e.id
	})), z = p(() => ({
		...d,
		legend: "hidden"
	}), [d]), B = (e) => {
		let t = w?.categoryId === e.categoryId && w?.seriesId === e.seriesId ? null : e;
		_ === void 0 && C(t), v?.(t), f?.(e);
	};
	return /* @__PURE__ */ s("section", {
		className: "bui-chart-panel",
		"aria-label": e,
		children: [
			/* @__PURE__ */ s("header", { children: [/* @__PURE__ */ o("h3", { children: e }), t && /* @__PURE__ */ o("p", { children: t })] }),
			i && /* @__PURE__ */ s("div", {
				className: "bui-chart-panel-summary",
				children: [/* @__PURE__ */ o("strong", { children: typeof i.value == "number" ? /* @__PURE__ */ o(S, {
					value: i.value,
					motion: d?.motion ?? !0,
					replayKey: y.replayKey
				}) : i.value }), /* @__PURE__ */ o("span", { children: i.label })]
			}),
			/* @__PURE__ */ o("div", {
				style: { minHeight: y.height ?? 280 },
				children: /* @__PURE__ */ o(N, {
					...y,
					data: l,
					kind: u,
					label: r ?? e,
					settings: z,
					valuesPresentation: g,
					onSelect: B,
					onHover: (e) => {
						k((t) => t?.categoryId === e?.categoryId && t?.seriesId === e?.seriesId ? t : e ?? void 0), m?.(e);
					},
					highlight: A ?? D ?? y.highlight,
					selection: w ?? void 0
				})
			}),
			/* @__PURE__ */ o("div", {
				className: "bui-chart-panel-legend",
				"aria-label": `Selección de ${e}`,
				children: R.map((e, t) => /* @__PURE__ */ s("button", {
					type: "button",
					"aria-pressed": P ? w?.categoryId === e.key : w?.seriesId === e.key,
					disabled: !M,
					onMouseEnter: () => j({
						categoryId: e.categoryId,
						seriesId: e.seriesId
					}),
					onMouseLeave: () => j(void 0),
					onFocus: () => j({
						categoryId: e.categoryId,
						seriesId: e.seriesId
					}),
					onBlur: () => j(void 0),
					onClick: () => B({
						name: e.label,
						categoryId: e.categoryId,
						seriesId: e.seriesId,
						dataIndex: P ? t : 0,
						seriesIndex: P ? 0 : t
					}),
					children: [
						/* @__PURE__ */ o("i", { style: { background: e.color } }),
						/* @__PURE__ */ o("span", { children: e.label }),
						e.value !== void 0 && /* @__PURE__ */ s(a, { children: [/* @__PURE__ */ o("strong", { children: e.value === null ? "—" : /* @__PURE__ */ o(S, {
							value: e.value,
							motion: d?.motion ?? !0,
							replayKey: y.replayKey
						}) }), [
							"donut",
							"pie",
							"rose"
						].includes(u) && M && /* @__PURE__ */ o("small", { children: e.value === null ? "Sin dato" : /* @__PURE__ */ o(S, {
							value: L ? e.value / L * 100 : 0,
							maximumFractionDigits: 1,
							suffix: "%",
							motion: d?.motion ?? !0,
							replayKey: y.replayKey
						}) })] })
					]
				}, e.key))
			}),
			c && /* @__PURE__ */ o("footer", { children: c })
		]
	});
}
//#endregion
//#region src/components/Charts/ECharts/chart-palettes.ts
var F = {
	Cromática: [
		"#278565",
		"#d29329",
		"#5779c5",
		"#cb5d60",
		"#2778b1",
		"#8b6aa8"
	],
	Azules: [
		"#005ca8",
		"#2781b5",
		"#53a1c7",
		"#78b9d5",
		"#8d94ba",
		"#3f5b81"
	],
	Contrastada: [
		"#006e62",
		"#a36b14",
		"#6251a6",
		"#b64a51",
		"#176ba0",
		"#94682d"
	]
};
//#endregion
export { S as AnimatedChartNumber, N as SialChart, P as SialChartPanel, F as sialChartPalettes };
