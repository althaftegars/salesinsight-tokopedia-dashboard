const $ = (id) => document.getElementById(id),
  icon = (i) => '<i data-lucide="' + i + '"></i>';
const pages = [
  [
    "index",
    "panels-top-left",
    "Ringkasan",
    "Performa produk",
    "Penjualan kumulatif dan aktivitas ulasan dalam sampel Tokopedia.",
  ],
  [
    "produk",
    "package",
    "Produk",
    "Analisis produk",
    "Bandingkan jumlah terjual dan harga produk di tiap kategori.",
  ],
  [
    "ulasan",
    "messages-square",
    "Ulasan",
    "Aktivitas ulasan",
    "Telusuri kapan ulasan diberikan dan bagaimana pembeli menilai produk.",
  ],
  [
    "wilayah",
    "map-pin",
    "Wilayah",
    "Lokasi toko",
    "Lihat penjualan berdasarkan lokasi penjual, bukan alamat pembeli.",
  ],
  [
    "katalog",
    "table-2",
    "Katalog",
    "Katalog produk",
    "Telusuri satu baris per produk dan unduh hasil pencarian.",
  ],
  [
    "sumber",
    "book-open",
    "Sumber data",
    "Tentang data",
    "Asal, cakupan, serta batas interpretasi data Tokopedia.",
  ],
];
const [page, , menu, title, desc] = pages.find(
  (p) => p[0] === document.body.id,
);
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const number = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }),
  n = (v) => (v == null ? "—" : number.format(v)),
  rp = (v) => "Rp" + n(v);
const sum = (a) => a.reduce((s, v) => s + (v || 0), 0);
const pct = (v, total) =>
  total ? n(Math.round((v / total) * 1000) / 10) + "%" : "—";
const uniq = (a, k) => [...new Set(a.map((o) => o[k]))].sort();
const theme = () => {
  document.body.classList.toggle("dark", localStorage.siMode === "dark");
  $("theme").innerHTML =
    icon(document.body.classList.contains("dark") ? "sun" : "moon") +
    (document.body.classList.contains("dark") ? "Mode terang" : "Mode gelap");
  lucide.createIcons();
};
const link = (p) =>
  "<a " +
  (page === p[0] ? 'aria-current="page"' : "") +
  ' href="' +
  p[0] +
  '.html">' +
  icon(p[1]) +
  p[2] +
  "</a>";
document.body.innerHTML = `<aside><a href="index.html" class="brand"><svg width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#076758"/><path d="M6 21L14 13M12 24L25 11" stroke="white" stroke-width="3.5"/><circle cx="22" cy="21" r="3" fill="#ffbb72"/></svg>SalesInsight</a><nav><small>Ruang kerja</small>${pages.slice(0, 4).map(link).join("")}<small>Data</small>${pages.slice(4).map(link).join("")}</nav><button id="theme"></button><div class="profile"><b>AT</b><div>Althaf Tegar Sofyan<p>Telkom University</p></div></div></aside><div id="shade"></div>
<main><header><button id="menu" aria-label="Menu">${icon("menu")}</button><span>Tokopedia</span>${icon("chevron-right")}${menu}<a href="sumber.html" class="source">${icon("database")} Sampel 2025</a></header>
<div class="wrap"><div class="row head"><div><h1>${title}</h1><p>${desc}</p></div>${page === "sumber" ? "" : '<button class="primary" disabled id="export">' + icon("download") + "Unduh CSV</button>"}</div>
<div id="filters" hidden></div><div id="view" aria-live="polite"><article class="loading">Memuat katalog…</article></div>
<footer>SalesInsight &nbsp; / &nbsp; Althaf Tegar Sofyan <a href="sumber.html">Tokopedia · musabiam · CC BY-NC 4.0</a></footer></div></main>`;
const toggle = () => document.body.classList.toggle("open");
$("menu").onclick = $("shade").onclick = toggle;
document.onkeydown = (e) => {
  if (e.key === "Escape") document.body.classList.remove("open");
};
let data = [],
  rows = [],
  filtered = [],
  charts = [],
  year = sessionStorage.siYear || "2025",
  query = "",
  sort = "sold",
  dir = -1,
  pos = 0,
  size = 10;
theme();
$("theme").onclick = () => {
  localStorage.siMode = document.body.classList.contains("dark")
    ? "light"
    : "dark";
  theme();
  if (data.length) render();
};
const source =
  "https://www.kaggle.com/datasets/musabiam/tokopedia-product-and-review-dataset";
function about() {
  $("view").innerHTML =
    `<article class="text"><h2>Tokopedia Product and Review Dataset</h2><p>Data publik dikumpulkan pada 2025 oleh musabiam. Sampel ini tidak mewakili semua penjualan Tokopedia atau seluruh Indonesia.</p><a href="${source}">Buka dataset di Kaggle ↗</a><h2>Bagaimana data disiapkan?</h2><p>Dari 5.553 baris, skrip olah.py mempertahankan kemunculan pertama setiap ID produk. Sebanyak 143 pengulangan dikeluarkan. Hasilnya 5.410 produk dari 1.316 ID toko. Kategori memakai bagian sebelum pemisah |. Nama kategori kosong diberi label Tanpa kategori.</p><h2>Apa arti angka terjual?</h2><p>Jumlah terjual adalah penjumlahan count_sold kumulatif yang tersedia. Sebanyak 798 produk tidak memiliki angka ini. Tanda — berarti data tidak tersedia. Harga adalah harga saat pengambilan data, sehingga tidak dapat dipakai untuk menghitung omzet historis. Satu toko dapat diwakili banyak produk.</p><h2>Bagaimana membaca grafik waktu?</h2><p>Waktu ulasan dikonversi ke WIB dan dikelompokkan per bulan serta bintang. Arsip mencakup Maret 2015 hingga November 2025. Bulan tepi bisa parsial. Filter tahun hanya berlaku pada grafik dan statistik ulasan terkait. Ekspor CSV berisi katalog kumulatif, tanpa teks atau identitas pengulas.</p><h2>Lisensi</h2><p>Adaptasi untuk pendidikan. Sertakan atribusi dan nyatakan perubahan bila membagikan data turunan. Penggunaan komersial tidak diizinkan oleh <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>.</p></article>`;
}
const select = (id, label, entries) =>
  `<select aria-label="${label}" id="${id}">${entries.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select>`;
function filters() {
  $("filters").hidden = false;
  $("filters").innerHTML =
    [
      ["cat", "Semua kategori"],
      ["city", "Semua lokasi"],
      ["official", "Semua jenis toko"],
    ]
      .map(([k, l]) =>
        select(k, l, [
          ["", l],
          ...(k === "official"
            ? [
                ["true", "Official Store"],
                ["false", "Non-official"],
              ]
            : uniq(data, k).map((v) => [v, v])),
        ]),
      )
      .join("") +
    '<button id="reset">' +
    icon("rotate-ccw") +
    "Reset</button>";
  for (const el of $("filters").querySelectorAll("select")) {
    el.value = sessionStorage["si" + el.id] || "";
    el.onchange = () => {
      sessionStorage["si" + el.id] = el.value;
      pos = 0;
      query = "";
      render();
    };
  }
  $("reset").onclick = () => {
    for (const el of $("filters").querySelectorAll("select"))
      sessionStorage["si" + el.id] = el.value = "";
    query = "";
    pos = 0;
    sessionStorage.siYear = year = "2025";
    render();
  };
  $("export").onclick = download;
}
const palette = ["#108574", "#ed9850", "#6f8db9", "#a994c0", "#cf6064"];
const monthNames = "Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des".split(" ");
const years = Array.from({ length: 11 }, (_, i) => String(2025 - i));
function reviewHistory(a) {
  const result = {};
  for (const o of a)
    for (const [m, stars] of Object.entries(o.history)) {
      if (!m.startsWith(year)) continue;
      result[m] ??= [0, 0, 0, 0, 0];
      stars.forEach((v, i) => (result[m][i] += v));
    }
  const months = monthNames
    .map((label, i) => [label, year + "-" + String(i + 1).padStart(2, "0")])
    .filter(([, m]) => m >= "2015-03" && m <= "2025-11");
  const stars = Array.from({ length: 5 }, (_, i) =>
    sum(Object.values(result).map((s) => s[i])),
  );
  return { stars, monthly: months.map(([l, m]) => [l, sum(result[m] || [])]) };
}
function plot(id, type, entries, colors = palette) {
  const line = type === "line",
    pie = type === "pie",
    bar = type === "bar",
    total = sum(entries.map((e) => e[1]));
  const css = getComputedStyle(document.body),
    muted = css.getPropertyValue("--muted"),
    border = css.getPropertyValue("--line");
  if (!total) {
    $(id).parentElement.textContent = "Tidak ada nilai untuk ditampilkan.";
    return;
  }
  const ticks = { color: muted, font: { family: "Inter", size: 11 } };
  const grid = { color: border },
    fmt = new Intl.NumberFormat("id-ID", {
      notation: "compact",
      maximumFractionDigits: 1,
    });
  const val = {
    beginAtZero: true,
    grid,
    ticks: {
      ...ticks,
      maxTicksLimit: 5,
      precision: 0,
      callback: (v) => fmt.format(v),
    },
    border: { display: false },
  };
  const cat = {
    grid: { display: false },
    border: { display: false },
    ticks: { ...ticks, autoSkip: !bar, maxRotation: 0 },
  };
  charts.push(
    new Chart($(id), {
      type,
      data: {
        labels: entries.map((e) => e[0]),
        datasets: [
          {
            data: entries.map((e) => e[1]),
            backgroundColor: line
              ? "#12897812"
              : bar
                ? entries.map((_, i) => (i === 0 ? "#087663" : "#68b6a4"))
                : colors,
            borderColor: line ? "#13917b" : css.getPropertyValue("--paper"),
            borderWidth: bar ? 0 : 2.5,
            pointRadius: 3,
            pointBackgroundColor: "#108574",
            pointBorderWidth: 0,
            tension: 0.23,
            fill: line,
            borderRadius: bar ? 4 : 0,
            maxBarThickness: 18,
          },
        ],
      },
      options: {
        indexAxis: bar ? "y" : "x",
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: pie ? "nearest" : "index", intersect: pie },
        plugins: {
          legend: { display: false },
          tooltip: {
            padding: 12,
            callbacks: {
              label: (c) =>
                c.label +
                " · " +
                n(c.raw) +
                (pie ? " (" + pct(c.raw, total) + ")" : ""),
            },
          },
        },
        scales: pie ? {} : bar ? { x: val, y: cat } : { x: cat, y: val },
      },
    }),
  );
}
const panel = (id, title, sub, action = "", cls = "") =>
  `<article><div class="row"><div><h2>${title}</h2><p>${sub}</p></div>${action}</div><div class="chart ${cls}"><canvas id="${id}" aria-label="${title}" role="img"></canvas></div>${cls === "pie" ? '<div id="legend"></div>' : ""}</article>`;
function pie(entries, colors = palette) {
  plot("pie", "pie", entries, colors);
  const total = sum(entries.map((e) => e[1]));
  $("legend").innerHTML = entries
    .map(
      ([l, v], i) =>
        `<div><i style="background:${colors[i]}"></i>${l}<b>${n(v)}</b><span>${pct(v, total)}</span></div>`,
    )
    .join("");
}
function metrics(items) {
  return (
    '<section class="metrics">' +
    items
      .map(
        ([l, v, desc]) =>
          `<div><span>${l}</span><strong>${v}</strong><p>${desc}</p></div>`,
      )
      .join("") +
    "</section>"
  );
}
function rank(key) {
  const groups = new Map();
  for (const o of rows) {
    if (!groups.has(o[key])) groups.set(o[key], []);
    groups.get(o[key]).push(o);
  }
  return [...groups]
    .map(([l, a]) => [
      l,
      a.some((o) => o.sold != null) ? sum(a.map((o) => o.sold)) : null,
      a.length,
      uniq(a, "shop").length,
      a.filter((o) => o.sold != null).length,
      medianPrice(a),
    ])
    .sort((a, b) => (b[1] ?? -1) - (a[1] ?? -1));
}
const go = (file, label) =>
  '<a class="more" href="' + file + '.html">' + label + " ↗</a>";
function render() {
  charts.forEach((c) => c.destroy());
  charts = [];
  rows = data.filter((o) =>
    ["cat", "city", "official"].every(
      (k) => !$(k).value || String(o[k]) === $(k).value,
    ),
  );
  filtered = rows.slice();
  $("export").disabled = !rows.length;
  const view = $("view");
  if (!rows.length) {
    view.innerHTML =
      "<article>Tidak ada produk yang cocok. Ubah filter atau pilih Reset.</article>";
    return;
  }
  const known = rows.filter((o) => o.sold != null),
    sold = sum(known.map((o) => o.sold)),
    official = rows.filter((o) => o.official).length;
  const totalReviews = sum(rows.map((o) => o.reviews));
  const summary = metrics([
    [
      "Unit terjual",
      known.length ? n(sold) : "—",
      n(known.length) + " produk dengan data",
    ],
    [
      "Produk",
      n(rows.length),
      n(uniq(rows, "cat").length) + " kelompok kategori",
    ],
    [
      "Toko",
      n(uniq(rows, "shop").length),
      n(uniq(rows, "city").length) + " lokasi penjual",
    ],
    ["Ulasan", n(totalReviews), "Seluruh periode"],
  ]);
  if (page === "index" || page === "ulasan") {
    const { stars, monthly } = reviewHistory(rows),
      count = sum(stars),
      peak = monthly.slice().sort((a, b) => b[1] - a[1])[0];
    const home = page === "index";
    view.innerHTML =
      (home
        ? summary
        : metrics([
            ["Ulasan " + year, n(count), "Tahun terpilih"],
            [
              "Rata-rata bintang",
              count ? n(sum(stars.map((v, i) => v * (i + 1))) / count) : "—",
              "Skala 1–5",
            ],
            ["Bintang lima", pct(stars[4], count), n(stars[4]) + " ulasan"],
            ["Bulan tersibuk", count ? peak[0] : "—", n(peak[1]) + " ulasan"],
          ])) +
      '<section class="grid">' +
      panel(
        "trend",
        "Tren ulasan",
        "Jumlah ulasan per bulan · WIB",
        select(
          "year",
          "Tahun ulasan",
          years.map((y) => [y, y]),
        ),
      ) +
      panel(
        "pie",
        home ? "Jenis toko" : "Distribusi bintang",
        home ? "Berdasarkan jumlah produk" : "Jumlah ulasan pada " + year,
        "",
        "pie",
      ) +
      "</section>";
    $("year").value = year;
    $("year").onchange = (e) => {
      year = sessionStorage.siYear = e.target.value;
      render();
    };
    plot("trend", "line", monthly);
    pie(
      home
        ? [
            ["Official Store", official],
            ["Non-official", rows.length - official],
          ]
        : stars.map((v, i) => [i + 1 + " bintang", v]).reverse(),
    );
    if (home) {
      view.insertAdjacentHTML(
        "beforeend",
        '<section class="grid equal">' +
          panel(
            "cats",
            "Kategori teratas",
            "Unit terjual kumulatif",
            go("produk", "Produk"),
            "short",
          ) +
          panel(
            "cities",
            "Lokasi toko teratas",
            "Unit terjual kumulatif",
            go("wilayah", "Wilayah"),
            "short",
          ) +
          "</section>",
      );
      plot("cats", "bar", rank("cat").slice(0, 5));
      plot("cities", "bar", rank("city").slice(0, 5));
    } else
      view.insertAdjacentHTML(
        "beforeend",
        "<article><h2>Rincian bulanan</h2><p>Data terakhir tersedia hingga November 2025. Bulan batas dapat mencakup sebagian bulan.</p>" +
          simpleTable(
            ["Bulan", "Ulasan", "Kontribusi"],
            monthly.map(([m, v]) => [m + " " + year, n(v), pct(v, count)]),
          ) +
          "</article>",
      );
  } else if (page === "katalog") catalog();
  else {
    const area = page === "wilayah",
      key = area ? "city" : "cat",
      name = area ? "Lokasi toko" : "Kategori",
      a = rank(key);
    view.innerHTML =
      summary +
      panel(
        "rank",
        name + " dengan penjualan tertinggi",
        "Maksimal 10 kelompok berdasarkan unit terjual",
        go("katalog", "Katalog"),
        "tall",
      ) +
      "<article><h2>Seluruh kelompok</h2><p>Pilih nama untuk membuka katalog terkait. Satu toko bisa berada di beberapa kelompok.</p>" +
      simpleTable(
        [
          name,
          "Toko",
          "Produk",
          "Ada data terjual",
          "Unit terjual",
          "Median harga",
          "Kontribusi",
        ],
        a.map(([l, v, m, t, k, median]) => [
          '<a href="katalog.html?' +
            key +
            "=" +
            encodeURIComponent(l) +
            '">' +
            esc(l) +
            " ↗</a>",
          n(t),
          n(m),
          n(k),
          n(v),
          rp(median),
          v == null ? "—" : pct(v, sold),
        ]),
      ) +
      "</article>";
    plot("rank", "bar", a.slice(0, 10));
  }
}
function simpleTable(headers, body) {
  return (
    '<div class="scroll"><table><thead><tr>' +
    headers.map((h) => "<th>" + h + "</th>").join("") +
    "</tr></thead><tbody>" +
    body
      .map(
        (row) =>
          "<tr>" + row.map((v) => "<td>" + v + "</td>").join("") + "</tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
const cols = {
  name: "Produk",
  cat: "Kategori",
  city: "Lokasi",
  price: "Harga",
  sold: "Terjual",
  reviews: "Ulasan",
};
function catalog() {
  $("view").innerHTML =
    `<article><div class="row"><input id="search" type="search" aria-label="Cari produk" placeholder="Cari produk atau ID…" value="${esc(query)}">${select(
      "size",
      "Ukuran halaman",
      [10, 25, 50].map((x) => [x, x + " baris"]),
    )}</div><div id="table"></div><div class="row pagination"><span id="count"></span><button id="prev">Sebelumnya</button><button id="next">Berikutnya</button></div><p>Terjual bersifat kumulatif. Tanda — menunjukkan nilai yang tidak tersedia.</p></article>`;
  $("size").value = size;
  $("search").oninput = (e) => {
    query = e.target.value;
    pos = 0;
    update();
  };
  $("size").onchange = (e) => {
    size = Number(e.target.value);
    pos = 0;
    update();
  };
  $("prev").onclick = () => {
    pos -= size;
    update();
  };
  $("next").onclick = () => {
    pos += size;
    update();
  };
  update();
}
function update() {
  filtered = rows
    .filter((o) =>
      (o.name + " " + o.id).toLowerCase().includes(query.toLowerCase().trim()),
    )
    .sort((a, b) =>
      a[sort] == null
        ? Number(b[sort] != null)
        : b[sort] == null
          ? -1
          : dir * ((a[sort] > b[sort]) - (a[sort] < b[sort])),
    );
  $("table").innerHTML = simpleTable(
    Object.entries(cols).map(
      ([k, l]) =>
        '<button data-key="' +
        k +
        '">' +
        l +
        (sort === k ? (dir === 1 ? " ↑" : " ↓") : " ↕") +
        "</button>",
    ),
    filtered
      .slice(pos, pos + size)
      .map((o) => [
        esc(o.name) +
          "<p>" +
          esc(o.id) +
          " · " +
          (o.official ? "Official Store" : "Non-official") +
          "</p>",
        esc(o.cat),
        esc(o.city),
        rp(o.price),
        n(o.sold),
        n(o.reviews),
      ]),
  );
  for (const btn of document.querySelectorAll("th button"))
    btn.onclick = () => {
      dir = sort === btn.dataset.key ? -dir : 1;
      sort = btn.dataset.key;
      pos = 0;
      update();
    };
  $("count").textContent = filtered.length
    ? n(pos + 1) +
      "–" +
      n(Math.min(pos + size, filtered.length)) +
      " dari " +
      n(filtered.length)
    : "Produk tidak ditemukan";
  $("prev").disabled = !pos;
  $("next").disabled = pos + size >= filtered.length;
  $("export").disabled = !filtered.length;
}
function download() {
  const quote = (v) =>
    '"' +
    String(v ?? "")
      .replace(/^([\s]*[=+@-])/, "'$1")
      .replaceAll('"', '""') +
    '"';
  const lines = [
    [
      "ID Produk",
      "Nama produk",
      "Kategori",
      "Lokasi toko",
      "Official Store",
      "Harga IDR",
      "Unit terjual",
      "Total ulasan",
    ],
    ...filtered.map((o) => [
      o.id,
      o.name,
      o.cat,
      o.city,
      o.official ? "Ya" : "Tidak",
      o.price,
      o.sold,
      o.reviews,
    ]),
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        "\ufeffsep=;\r\n" +
          lines.map((row) => row.map(quote).join(";")).join("\r\n"),
      ],
      { type: "text/csv;charset=utf-8" },
    ),
  );
  a.download = "SalesInsight-Tokopedia.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function init() {
  if (page === "sumber") return about();
  try {
    const response = await fetch("data/produk.json");
    data = await response.json();
    for (const o of data) o.reviews = sum(Object.values(o.history).map(sum));
    for (const [k, v] of new URLSearchParams(location.search))
      if (["cat", "city"].includes(k) && data.some((o) => o[k] === v))
        sessionStorage["si" + k] = v;
    if (location.search) historyReplace();
    filters();
    await document.fonts.ready;
    render();
    lucide.createIcons();
  } catch (e) {
    console.error(e);
    $("view").innerHTML =
      "<article>Data gagal dibuka. Jalankan melalui Live Server dan periksa folder data dan assets.</article>";
  }
}
function historyReplace() {
  window.history.replaceState(null, "", location.pathname);
}
init();
function medianPrice(items) {
  const prices = items.map((o) => o.price).sort((a, b) => a - b);
  const i = Math.floor(prices.length / 2);
  return prices.length % 2 ? prices[i] : (prices[i - 1] + prices[i]) / 2;
}
