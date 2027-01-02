// Plain browser module, no build step. All server text goes in through textContent or value, never innerHTML.
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  for (const child of children) node.append(child);
  return node;
};

class LoginNeeded extends Error {}

const api = async (path, options = {}) => {
  const res = await fetch(`/api${path}`, { ...options, headers: { "x-requested-with": "pdf-to-json", ...(options.headers ?? {}) } });
  if (res.status === 401 && path !== "/login") {
    showLogin();
    throw new LoginNeeded("Cần đăng nhập");
  }
  if (!res.ok) {
    let message = `Lỗi ${res.status}`;
    try {
      message = (await res.json()).error ?? message;
    } catch {
      /* keep the status text */
    }
    throw new Error(message);
  }
  return res.json();
};

const say = (id, text, kind = "") => {
  const node = $(id);
  node.textContent = text;
  node.className = `msg ${kind}`;
};

const state = { doc: null, job: null, dataset: null, source: null, poll: null };

const show = (view) => {
  for (const id of ["login-view", "docs-view", "doc-view", "job-view"]) $(id).hidden = id !== view;
};

// ---------- sign-in ----------
const showLogin = () => {
  stopWatching();
  $("who").hidden = true;
  $("logout").hidden = true;
  show("login-view");
};

$("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await api("/login", { method: "POST", body: JSON.stringify({ name: $("login-name").value, password: $("login-password").value }) });
    $("login-password").value = "";
    say("login-msg", "");
    await start();
  } catch (error) {
    say("login-msg", error.message, "error");
  }
});

$("logout").addEventListener("click", async () => {
  await api("/logout", { method: "POST" }).catch(() => undefined);
  showLogin();
});

const loadModels = async () => {
  const { models, default: def } = await api("/providers");
  $("model").replaceChildren(...models.map((m) => el("option", { value: m, textContent: m, selected: m === def })));
};

// ---------- documents ----------
const loadDocs = async () => {
  const docs = await api("/documents");
  const list = $("doc-list");
  list.replaceChildren();
  if (docs.length === 0) list.append(el("li", { textContent: "Chưa có tài liệu nào." }));
  for (const d of docs) {
    const open = el("button", { textContent: "Mở" });
    open.addEventListener("click", () => openDoc(d));
    list.append(el("li", {}, el("span", { textContent: `${d.name} (${d.pages} trang)` }), open));
  }
};

$("upload").addEventListener("click", async () => {
  const file = $("file").files[0];
  if (!file) return say("upload-msg", "Hãy chọn một file PDF trước.", "error");
  say("upload-msg", "Đang tải lên…");
  try {
    const doc = await api(`/documents?name=${encodeURIComponent(file.name)}`, { method: "POST", body: file });
    say("upload-msg", "Đã tải lên.", "ok");
    await loadDocs();
    openDoc(doc);
  } catch (error) {
    say("upload-msg", error.message, "error");
  }
});

// ---------- document view ----------
const unitRow = (unit) => {
  const cell = (key, type = "text") => {
    const input = el("input", { type, value: unit[key] ?? "" });
    input.setAttribute("aria-label", key);
    input.dataset.key = key;
    return el("td", {}, input);
  };
  const remove = el("button", { textContent: "Xóa" });
  const row = el("tr", {}, cell("unit_id"), cell("title"), cell("page_start", "number"), cell("page_end", "number"), el("td", {}, remove));
  remove.addEventListener("click", () => row.remove());
  return row;
};

const readUnits = () =>
  [...$("units").tBodies[0].rows].map((row) => {
    const get = (key) => row.querySelector(`[data-key=${key}]`).value.trim();
    return { unit_id: get("unit_id"), title: get("title"), page_start: Number(get("page_start")), page_end: Number(get("page_end")) };
  });

const fillScope = (structure) => {
  const scope = $("scope");
  scope.replaceChildren(el("option", { value: "", textContent: "Tự nhập dải trang" }));
  for (const u of structure?.units ?? []) scope.append(el("option", { value: u.unit_id, textContent: `${u.unit_id}: ${u.title} (trang ${u.page_start}-${u.page_end})` }));
};

const showStructure = (structure) => {
  const body = $("units").tBodies[0];
  body.replaceChildren(...(structure?.units ?? []).map(unitRow));
  fillScope(structure);
};

const loadJobs = async () => {
  const jobs = (await api("/jobs")).filter((j) => j.document_id === state.doc.document_id);
  const list = $("job-list");
  list.replaceChildren();
  if (jobs.length === 0) list.append(el("li", { textContent: "Chưa có lần chạy nào." }));
  for (const j of jobs) {
    const open = el("button", { textContent: "Xem" });
    open.addEventListener("click", () => openJob(j));
    list.append(el("li", {}, el("span", { textContent: `${new Date(j.created_at).toLocaleString("vi-VN")} · ${j.mode === "generate_new" ? "tạo mới" : "lấy có sẵn"} · ${STATUS[j.status]} (${j.done}/${j.total})` }), open));
  }
};

const openDoc = async (doc) => {
  state.doc = doc;
  show("doc-view");
  $("doc-title").textContent = doc.name;
  $("doc-sub").textContent = `${doc.pages} trang`;
  $("pages").replaceChildren();
  say("structure-msg", "");
  say("run-msg", "");
  const [pages, structure] = await Promise.all([api(`/documents/${doc.document_id}/pages`), api(`/documents/${doc.document_id}/structure`)]);
  $("pages").replaceChildren(...pages.map((p) => el("span", { className: `pg ${p.kind}`, textContent: String(p.page), title: p.kind === "text" ? "có lớp chữ" : "ảnh quét" })));
  showStructure(structure);
  await loadJobs();
};

$("back-docs").addEventListener("click", () => {
  show("docs-view");
  loadDocs();
});

$("add-unit").addEventListener("click", () => $("units").tBodies[0].append(unitRow({ unit_id: `UNIT-${String($("units").tBodies[0].rows.length + 1).padStart(2, "0")}`, title: "", page_start: 1, page_end: state.doc.pages })));

$("detect").addEventListener("click", async () => {
  try {
    const structure = await api(`/documents/${state.doc.document_id}/structure`, { method: "POST" });
    showStructure(structure);
    say("structure-msg", structure.units.length === 0 ? "Không tìm thấy tiêu đề nào (sách quét ảnh không có lớp chữ). Hãy thêm dòng bằng tay." : `Tìm thấy ${structure.units.length} phần. Hãy kiểm tra rồi lưu.`, structure.units.length ? "ok" : "");
  } catch (error) {
    say("structure-msg", error.message, "error");
  }
});

$("save-structure").addEventListener("click", async () => {
  try {
    const structure = await api(`/documents/${state.doc.document_id}/structure`, { method: "PUT", body: JSON.stringify({ units: readUnits() }) });
    showStructure(structure);
    say("structure-msg", `Đã lưu bản cấu trúc ${structure.revision}.`, "ok");
  } catch (error) {
    say("structure-msg", error.message, "error");
  }
});

const parseRange = (text) => {
  const pages = new Set();
  for (const part of text.split(",")) {
    const [a, b] = part.trim().split("-");
    const start = Number(a);
    const end = b === undefined ? start : Number(b);
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start) throw new Error(`Dải trang không đúng: "${part}"`);
    for (let p = start; p <= end; p += 1) pages.add(p);
  }
  return [...pages].sort((x, y) => x - y);
};

$("run").addEventListener("click", async () => {
  try {
    const unit = $("scope").value;
    const body = { mode: $("mode").value, model: $("model").value, group: Number($("group").value) || 1, ...(unit ? { unit } : { pages: parseRange($("range").value) }) };
    const job = await api(`/documents/${state.doc.document_id}/jobs`, { method: "POST", body: JSON.stringify(body) });
    openJob(job);
  } catch (error) {
    say("run-msg", error.message, "error");
  }
});

// ---------- job view ----------
const STATUS = { queued: "đang chờ", running: "đang chạy", succeeded: "xong", failed: "lỗi", cancelled: "đã dừng" };
const TERMINAL = ["succeeded", "failed", "cancelled"];

const renderJob = (job) => {
  state.job = job;
  const pct = job.total === 0 ? 0 : Math.round((job.done / job.total) * 100);
  $("bar-fill").style.width = `${pct}%`;
  const parts = [`${STATUS[job.status]}: ${job.done}/${job.total} lượt gọi`];
  if (job.error) parts.push(job.error);
  if (job.failed_groups?.length) parts.push(`${job.failed_groups.length} nhóm trang lỗi (trang ${job.failed_groups.flatMap((g) => g.pages).join(", ")})`);
  $("job-state").textContent = parts.join(" · ");
  $("cancel").disabled = TERMINAL.includes(job.status);
};

const stopWatching = () => {
  state.source?.close();
  state.source = null;
  clearInterval(state.poll);
  state.poll = null;
};

const refreshJob = async () => {
  const job = await api(`/jobs/${state.job.job_id}`);
  renderJob(job);
  if (TERMINAL.includes(job.status)) {
    stopWatching();
    await loadResult();
  }
};

const watch = () => {
  stopWatching();
  $("conn").textContent = "nhận tiến độ trực tiếp";
  const startPolling = () => {
    $("conn").textContent = "nhận tiến độ bằng cách hỏi lại mỗi 2 giây";
    state.poll ??= setInterval(() => refreshJob().catch(() => undefined), 2000);
  };
  if (typeof EventSource === "undefined") return startPolling();
  const source = new EventSource(`/api/jobs/${state.job.job_id}/events`);
  state.source = source;
  const onEvent = () => refreshJob().catch(() => undefined);
  source.addEventListener("status", onEvent);
  source.addEventListener("progress", onEvent);
  // The server closes the stream after the last event, which also fires onerror; only fall back to polling when the job is still going.
  source.onerror = () => {
    source.close();
    state.source = null;
    refreshJob()
      .then(() => TERMINAL.includes(state.job.status) || startPolling())
      .catch(startPolling);
  };
};

const openJob = async (job) => {
  state.job = job;
  state.dataset = null;
  show("job-view");
  $("job-title").textContent = `Lần chạy ${new Date(job.created_at).toLocaleString("vi-VN")}`;
  $("review").hidden = true;
  $("export").hidden = true;
  renderJob(job);
  if (TERMINAL.includes(job.status)) await loadResult();
  else watch();
};

$("back-doc").addEventListener("click", () => {
  stopWatching();
  openDoc(state.doc);
});

$("cancel").addEventListener("click", async () => {
  await api(`/jobs/${state.job.job_id}/cancel`, { method: "POST" });
});

// ---------- review ----------
const answerOf = (ex) => (ex.answer_key.status === "provided" ? (ex.answer_key.data.correct_option_ids ?? []) : []);

const exerciseCard = (ex) => {
  const review = ex.answer_key.status !== "provided";
  const card = el("div", { className: `ex${review ? " review" : ""}` });
  card.dataset.id = ex.exercise_id;
  const page = ex.provenance.source_refs[0]?.page_start;
  card.append(
    el("div", { className: "meta" }, el("span", { className: "pill", textContent: ex.type }), el("span", { textContent: ex.exercise_id }), ...(page ? [el("span", { textContent: `trang ${page}` })] : []), ...(review ? [el("span", { className: "pill warn", textContent: "cần xem lại đáp án" })] : [])),
    el("p", { textContent: ex.question_text }),
  );
  if (ex.content.passage) card.append(el("p", { className: "muted", textContent: ex.content.passage }));
  if (ex.type === "multiple_choice") {
    const chosen = answerOf(ex);
    for (const o of ex.content.options) {
      const radio = el("input", { type: "radio", name: `a-${ex.exercise_id}`, value: o.option_id, checked: chosen.includes(o.option_id) });
      radio.addEventListener("change", () => {
        ex.answer_key = { status: "provided", data: { correct_option_ids: [o.option_id] } };
        card.classList.remove("review");
      });
      card.append(el("label", { className: "opt" }, radio, el("span", { textContent: `${o.option_id}. ${o.text}` })));
    }
  } else {
    card.append(el("pre", { textContent: JSON.stringify({ content: ex.content, answer_key: ex.answer_key }, null, 2) }));
  }
  return card;
};

const renderExercises = () => {
  const only = $("only-review").checked;
  const list = state.dataset.exercises.filter((ex) => !only || ex.answer_key.status !== "provided");
  $("exercises").replaceChildren(...list.map(exerciseCard));
  const needs = state.dataset.exercises.filter((ex) => ex.answer_key.status !== "provided").length;
  $("review-sum").textContent = `${state.dataset.exercises.length} câu, ${needs} câu cần xem lại. Câu trắc nghiệm có thể chọn lại đáp án đúng; loại khác hiện dạng dữ liệu.`;
};

const loadResult = async () => {
  const dataset = await api(`/jobs/${state.job.job_id}/dataset`);
  if (!dataset) return;
  state.dataset = dataset;
  $("review").hidden = false;
  $("export").hidden = false;
  renderExercises();
  for (const link of document.querySelectorAll("#export a[data-format]")) link.href = `/api/jobs/${state.job.job_id}/export?format=${link.dataset.format}`;
  updateLessonLink();
};

$("only-review").addEventListener("change", () => state.dataset && renderExercises());

$("save-dataset").addEventListener("click", async () => {
  try {
    await api(`/jobs/${state.job.job_id}/dataset`, { method: "PUT", body: JSON.stringify(state.dataset) });
    say("save-msg", "Đã lưu chỉnh sửa.", "ok");
    renderExercises();
  } catch (error) {
    say("save-msg", error.message, "error");
  }
});

const updateLessonLink = () => {
  const q = new URLSearchParams({ format: "app-lesson", id: $("lesson-id").value, title: $("lesson-title").value, level: $("lesson-level").value, order: $("lesson-order").value });
  $("lesson-download").href = `/api/jobs/${state.job?.job_id}/export?${q}`;
};
for (const id of ["lesson-id", "lesson-title", "lesson-level", "lesson-order"]) $(id).addEventListener("input", updateLessonLink);
$("lesson-download").addEventListener("click", (event) => {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test($("lesson-id").value) || $("lesson-title").value.trim() === "") {
    event.preventDefault();
    say("lesson-msg", "Mã bài phải là chữ thường, số và gạch nối; tiêu đề không được để trống.", "error");
  } else say("lesson-msg", "");
});

// ---------- start ----------
const start = async () => {
  const me = await api("/me");
  $("conn").textContent = "đã kết nối";
  if (me.mode === "server") {
    $("who").textContent = `${me.name} (${me.role})`;
    $("who").hidden = false;
    $("logout").hidden = false;
  }
  $("save-structure").disabled = $("run").disabled = $("upload").disabled = me.role === "viewer";
  show("docs-view");
  await Promise.all([loadDocs(), loadModels()]);
};

api("/health")
  .then(start)
  .catch((error) => {
    if (!(error instanceof LoginNeeded)) $("conn").textContent = "không kết nối được máy chủ";
  });
