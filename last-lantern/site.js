// The guide works without any of this. With it there's a search, a menu on a phone, your own number on a skill's lamps,
// and a choice among the spells. Nothing is sent anywhere: your numbers stay in your own browser. (The trailer comes from YouTube, when it's asked for.)
(function () {
	"use strict";
	var $ = function (s, from) { return (from || document).querySelector(s); };
	var all = function (s, from) { return Array.prototype.slice.call((from || document).querySelectorAll(s)); };
	document.documentElement.className += " has-script";

	// --- The menu, on a phone
	var open = $(".open"), nav = $("#ways");
	open.hidden = false;
	open.addEventListener("click", function () {
		var on = nav.classList.toggle("shown");
		open.setAttribute("aria-expanded", on);
	});

	// --- The search
	var box = $(".find"), field = $("#find"), hits = $("#hits"), at = -1;
	var words = window.FOUND || [];
	box.hidden = !words.length;

	function look() {
		var q = field.value.trim().toLowerCase();
		hits.textContent = "";
		at = -1;
		hits.hidden = !q;
		if (!q) return;
		var got = [];
		words.forEach(function (w, i) {
			var name = w[0].toLowerCase(), n = name.indexOf(q);
			if (n < 0) return;
			got.push([name === q ? 0 : n === 0 ? 1 : /\W/.test(name.charAt(n - 1)) ? 2 : 3, i, w]);
		});
		got.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
		var seen = {};
		got.forEach(function (g) {
			var w = g[2], key = w[0] + "|" + w[2];
			if (seen[key] || hits.children.length >= 12) return;
			seen[key] = true;
			var li = document.createElement("li"), a = document.createElement("a"), kind = document.createElement("small");
			li.style.margin = 0;
			a.href = w[2];
			a.textContent = w[0];
			kind.textContent = w[1];
			a.appendChild(kind);
			li.appendChild(a);
			hits.appendChild(li);
		});
		if (!hits.children.length) {
			var none = document.createElement("li");
			none.className = "none";
			none.textContent = "Nothing by that name. Try a shorter word.";
			hits.appendChild(none);
		}
	}
	field.addEventListener("input", look);
	field.addEventListener("focus", look);
	field.addEventListener("keydown", function (e) {
		var rows = all("a", hits);
		if (e.key === "Escape") { field.value = ""; look(); return; }
		if (e.key === "Enter" && rows.length) { rows[Math.max(at, 0)].click(); return; }
		if (e.key !== "ArrowDown" && e.key !== "ArrowUp" || !rows.length) return;
		e.preventDefault();
		at = (at + (e.key === "ArrowDown" ? 1 : rows.length - 1 + (at < 0 ? 1 : 0))) % rows.length;
		rows.forEach(function (r, i) { r.className = i === at ? "at" : ""; });
		rows[at].scrollIntoView({ block: "nearest" });
	});
	hits.addEventListener("click", function (e) { if (e.target.closest("a")) hits.hidden = true; });
	document.addEventListener("click", function (e) { if (!box.contains(e.target)) hits.hidden = true; });

	// --- Your own number, on a skill's lamps
	var ladder = $(".ladder");
	if (ladder) {
		var dial = $(".dial", ladder), slide = $("input", dial), key = "lantern." + ladder.dataset.skill;
		var rows = all("ol li", ladder);
		try { slide.value = localStorage.getItem(key) || 0; } catch (e) { /* (a browser that keeps nothing) */ }
		var show = function () {
			var mine = Number(slide.value), next = null;
			$("output", dial).textContent = mine;
			rows.forEach(function (r) {
				var lit = Number(r.dataset.at) <= mine;
				r.classList.toggle("lit", lit);
				r.classList.remove("soon");
				if (!lit && !next) next = r;
			});
			if (next) next.classList.add("soon");
			$(".next", dial).textContent = next ? "Next, at " + next.dataset.at + ": " + $(".what", next).textContent : "Every lamp is lit. You're a Grandmaster.";
		};
		slide.addEventListener("input", function () {
			show();
			try { localStorage.setItem(key, slide.value); } catch (e) { /* (no matter) */ }
		});
		dial.hidden = false;
		ladder.classList.add("yours");
		show();
	}

	// --- The trailer: YouTube is asked for it only when somebody presses play
	all(".film").forEach(function (film) {
		$("a", film).addEventListener("click", function (e) {
			if (e.ctrlKey || e.metaKey || e.shiftKey) return;
			e.preventDefault();
			var f = document.createElement("iframe");
			f.src = "https://www.youtube-nocookie.com/embed/" + film.dataset.film + "?autoplay=1&playsinline=1&rel=0";
			f.title = "The trailer of The Last Lantern";
			f.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
			f.allowFullscreen = true;
			f.referrerPolicy = "strict-origin-when-cross-origin";
			film.textContent = "";
			film.appendChild(f);
			f.focus();
		});
	});

	// --- Which spells
	var spells = $("#spells"), pick = $(".pick");
	if (spells && pick) {
		pick.hidden = false;
		pick.addEventListener("click", function (e) {
			var b = e.target.closest("button");
			if (!b) return;
			all("button", pick).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
			all("li[data-side]", spells).forEach(function (li) { li.hidden = b.value !== "all" && li.dataset.side !== b.value; });
		});
	}
})();
