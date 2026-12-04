//#region src/components/Charts/ECharts/proposal-style.ts
var e = {
	axisFontSize: 12,
	labelFontSize: 12,
	legendFontSize: 12,
	lineWidth: 3,
	pointSize: 10,
	barRadius: 4,
	horizontalBarSize: 18,
	entryDuration: 820,
	updateDuration: 460,
	counterDuration: 650,
	pieDuration: 900,
	barDuration: 720,
	emphasisDuration: 180,
	stagger: 75,
	gridDash: [3, 4]
};
function t(e) {
	return e.palette ?? {
		primary: "#005ca8",
		info: "#0288d1",
		neutral: "#8c94a6",
		warning: "#d4a800",
		success: "#2e7d32",
		soft: "#f2f7fc",
		overlay: e.surface
	};
}
function n(e) {
	let n = t(e);
	return [
		n.success,
		n.warning,
		n.primary,
		n.info,
		n.info,
		n.neutral
	];
}
function r(e, n, r) {
	let i = t(n), a = {
		"--color-primary-500": i.primary,
		"--color-info-main": i.info,
		"--color-text-3": i.neutral
	}, o = e.match(/^var\((--[\w-]+)\)$/)?.[1];
	return o ? a[o] ?? [
		i.primary,
		i.info,
		i.neutral
	][r % 3] : e;
}
function i(e, t, n = "") {
	let r = (Array.isArray(e) ? e : [e]).filter((e) => typeof e == "object" && !!e), i = (e) => String(e ?? "").replace(/[&<>"']/g, (e) => ({
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;",
		"'": "&#39;"
	})[e] ?? e), a = (e) => typeof e == "number" && Number.isFinite(e) ? e.toLocaleString("es-CO", { maximumFractionDigits: 1 }) : "Sin dato";
	return `<div class="bui-echarts-tooltip"><strong>${i(r[0]?.axisValueLabel ?? r[0]?.name)}</strong>${r.map((e) => `<div><i style="background:${i(t.get(String(e.seriesId)) ?? "#005ca8")}"></i><span>${i(e.seriesName)}</span><b>${i(a(e.value) + n)}</b></div>`).join("")}</div>`;
}
//#endregion
export { r as a, t as i, n, e as r, i as t };
