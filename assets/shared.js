/* Audit Conveyor Belt: shared data, level logic and live sync.
   Used by index.html (team phones) and host.html (projector). */

const ACB = (() => {
  // ---------- Formatting ----------
  const rm = (n) =>
    "RM" + n.toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // ---------- The voucher population used in Levels 1-5 ----------
  const PAYMENTS = [
    { id: "PV-101", vendor: "Maju Jaya Supplies", amount: 4250.0, approved: true },
    { id: "PV-102", vendor: "Seri Logistics", amount: 12800.0, approved: true },
    { id: "PV-103", vendor: "Kilang Teknik", amount: 10000.0, approved: true },
    { id: "PV-104", vendor: "Delta Office Mart", amount: 860.5, approved: true },
    { id: "PV-105", vendor: "Seri Logistics", amount: 25400.0, approved: false },
    { id: "PV-106", vendor: "Nusa IT Services", amount: 9999.9, approved: true },
    { id: "PV-107", vendor: "Maju Jaya Supplies", amount: 15000.0, approved: false },
    { id: "PV-108", vendor: "Harmoni Catering", amount: 3120.0, approved: true },
  ];

  // ---------- Warm-up ("Human Loop") population ----------
  const WARMUP = [
    { id: "PV-201", vendor: "Delta Office Mart", amount: 3400.0 },
    { id: "PV-202", vendor: "Seri Logistics", amount: 18250.0 },
    { id: "PV-203", vendor: "Harmoni Catering", amount: 7980.0 },
    { id: "PV-204", vendor: "Kilang Teknik", amount: 10000.0 },
    { id: "PV-205", vendor: "Nusa IT Services", amount: 2115.4 },
    { id: "PV-206", vendor: "Maju Jaya Supplies", amount: 46000.0 },
    { id: "PV-207", vendor: "Delta Office Mart", amount: 9870.0 },
    { id: "PV-208", vendor: "Seri Logistics", amount: 11050.0 },
    { id: "PV-209", vendor: "Harmoni Catering", amount: 640.0 },
    { id: "PV-210", vendor: "Kilang Teknik", amount: 13999.0 },
    { id: "PV-211", vendor: "Nusa IT Services", amount: 5500.0 },
    { id: "PV-212", vendor: "Delta Office Mart", amount: 1200.0 },
    { id: "PV-213", vendor: "Maju Jaya Supplies", amount: 27300.0 },
    { id: "PV-214", vendor: "Seri Logistics", amount: 9999.99 },
    { id: "PV-215", vendor: "Harmoni Catering", amount: 4410.0 },
  ];
  const WARMUP_LIMIT = 10000;
  const WARMUP_CODE = [
    "for pv in vouchers:",
    '    if pv["amount"] > 10000:',
    "        flag(pv)",
  ];

  // A trace is a list of steps the belt animation plays back:
  // { line, item, vars, stamp, print, stop, check }
  // `line` is the 0-based code line to highlight, `item` the voucher index under the scanner.
  // `hints` are short reminders shown under the code; text in `backticks` is set as code.

  const LEVELS = [
    {
      n: 1,
      title: "Flag the big ones",
      concept: "for loop + if",
      rule: "Limits of Authority test: any voucher above RM10,000 needs director sign-off. Flag every one of them.",
      code: [
        "exceptions = []",
        "for pv in payments:",
        '    if pv["amount"] > 10000:',
        '        exceptions.append(pv["id"])',
        "print(len(exceptions))",
      ],
      hints: [
        "`for pv in payments:` runs the indented lines once for every voucher.",
        "`>` means strictly greater than, so `10000 > 10000` is False.",
        "`.append()` adds an item to the end of a list. `len()` counts the items in it.",
      ],
      stamp: "EXCEPTION",
      trap: "PV-103 is exactly RM10,000, and > means strictly greater.",
      question: "What number does this print?",
      options: ["2", "3", "4", "5"],
      answer: 1,
      why:
        "PV-102, PV-105 and PV-107 are flagged: 3. PV-103 is exactly RM10,000, and > means strictly greater, so it passes. Read the policy wording before you code the threshold: \"RM10,000 and above\" would need >=.",
      trace() {
        const s = [];
        let ex = [];
        s.push({ line: 0, vars: { exceptions: "[]" } });
        PAYMENTS.forEach((pv, i) => {
          s.push({ line: 1, item: i, vars: { pv: pv.id } });
          const hit = pv.amount > 10000;
          s.push({ line: 2, item: i, check: hit });
          if (hit) {
            ex.push(pv.id);
            s.push({ line: 3, item: i, stamp: true, vars: { exceptions: `[${ex.length} items]` } });
          }
        });
        s.push({ line: 4, print: String(ex.length) });
        return s;
      },
    },
    {
      n: 2,
      title: "Every third voucher",
      concept: "range(), len() and %",
      rule: "Systematic sampling: pick every 3rd voucher from the population for vouching.",
      code: [
        "sample = []",
        "for i in range(len(payments)):",
        "    if i % 3 == 0:",
        '        sample.append(payments[i]["id"])',
        "print(sample)",
      ],
      hints: [
        "`len(payments)` is 8, so `range(8)` counts 0, 1, 2 … 7. Counting starts at 0, not 1.",
        "`i` is the voucher's position: the number in [ ] on each voucher and in the i column.",
        "`%` gives the remainder after dividing: `6 % 3` is 0, `7 % 3` is 1.",
      ],
      stamp: "SAMPLED",
      trap: "range() starts counting at 0, so the first voucher is picked.",
      question: "Which vouchers end up in the sample?",
      options: [
        "PV-101, PV-104, PV-107",
        "PV-103, PV-106",
        "PV-102, PV-105, PV-108",
        "PV-101, PV-103, PV-105, PV-107",
      ],
      answer: 0,
      why:
        "range() starts at 0, and 0 % 3 is 0, so the very first voucher is picked. Positions 0, 3 and 6 give PV-101, PV-104 and PV-107. If your sampling plan says \"start from the 3rd item\", the condition becomes i % 3 == 2.",
      trace() {
        const s = [];
        const picked = [];
        s.push({ line: 0, vars: { sample: "[]" } });
        PAYMENTS.forEach((pv, i) => {
          s.push({ line: 1, item: i, vars: { i: String(i) } });
          const hit = i % 3 === 0;
          s.push({ line: 2, item: i, check: hit, vars: { "i % 3": String(i % 3) } });
          if (hit) {
            picked.push(pv.id);
            s.push({ line: 3, item: i, stamp: true, vars: { sample: `[${picked.length} items]` } });
          }
        });
        s.push({ line: 4, print: "[" + picked.map((x) => `'${x}'`).join(", ") + "]" });
        return s;
      },
    },
    {
      n: 3,
      title: "Stop and escalate",
      concept: "break",
      rule: "Escalation rule: stop the test at the first unapproved voucher and escalate it straight away.",
      code: [
        "checked = 0",
        "for pv in payments:",
        "    checked += 1",
        '    if pv["approved"] == False:',
        '        print("Escalate", pv["id"])',
        "        break",
        "print(checked)",
      ],
      hints: [
        "`checked += 1` adds 1 to the counter each time the loop runs.",
        "`== False` is True for an unapproved voucher (no signature on the slip).",
        "`break` stops the loop at once: no voucher after it is checked.",
      ],
      stamp: "ESCALATE",
      trap: "checked counts the voucher that triggers break, and nothing after it is tested.",
      question: "What does print(checked) show at the end?",
      options: ["4", "5", "7", "8"],
      answer: 1,
      why:
        "checked goes up before the approval check, so PV-105 itself is counted: 5. Then break ends the loop, which means PV-106 to PV-108 were never tested. Good for fast escalation, risky for coverage.",
      trace() {
        const s = [];
        let checked = 0;
        s.push({ line: 0, vars: { checked: "0" } });
        for (let i = 0; i < PAYMENTS.length; i++) {
          const pv = PAYMENTS[i];
          s.push({ line: 1, item: i, vars: { pv: pv.id } });
          checked++;
          s.push({ line: 2, item: i, vars: { checked: String(checked) } });
          const hit = pv.approved === false;
          s.push({ line: 3, item: i, check: hit });
          if (hit) {
            s.push({ line: 4, item: i, stamp: true, print: `Escalate ${pv.id}` });
            s.push({ line: 5, item: i, stop: true });
            break;
          }
        }
        s.push({ line: 6, print: String(checked) });
        return s;
      },
    },
    {
      n: 4,
      title: "Where's the sign-off?",
      concept: "indentation",
      rule: "Reviewer sign-off: the working paper should say \"Test complete\" once, at the end of the test.",
      code: [
        "exceptions = 0",
        "for pv in payments:",
        '    if pv["amount"] > 10000:',
        "        exceptions += 1",
        '    print("Test complete")',
      ],
      hints: [
        "Lines indented under `for` repeat once for every voucher.",
        "A line level with `for` (not indented) runs once, after the loop ends.",
        "Count the spaces in front of `print` to see which block it belongs to.",
      ],
      stamp: "EXCEPTION",
      trap: "An indented print sits inside the loop and runs for every voucher.",
      question: "How many times does \"Test complete\" appear?",
      options: ["1", "3", "8", "0"],
      answer: 2,
      why:
        "The print is indented inside the for loop, so it runs once per voucher: 8 times. Move it left, level with for, and it prints once after the loop finishes. In Python, indentation decides what repeats.",
      trace() {
        const s = [];
        let ex = 0;
        s.push({ line: 0, vars: { exceptions: "0" } });
        PAYMENTS.forEach((pv, i) => {
          s.push({ line: 1, item: i, vars: { pv: pv.id } });
          const hit = pv.amount > 10000;
          s.push({ line: 2, item: i, check: hit });
          if (hit) {
            ex++;
            s.push({ line: 3, item: i, stamp: true, vars: { exceptions: String(ex) } });
          }
          s.push({ line: 4, item: i, print: "Test complete" });
        });
        return s;
      },
    },
    {
      n: 5,
      title: "Size the finding",
      concept: "running total with +=",
      rule: "Quantify the finding: report the total value of unapproved vouchers in the population.",
      code: [
        "exposure = 0",
        "for pv in payments:",
        '    if pv["approved"] == False:',
        '        exposure += pv["amount"]',
        'print(f"RM{exposure:,.2f}")',
      ],
      hints: [
        "`exposure += pv[\"amount\"]` adds this voucher's amount to the running total.",
        "Only vouchers where `approved` is False are added.",
        "There is no `break` here, so every voucher is checked. `:,.2f` just adds commas and 2 decimals.",
      ],
      stamp: "UNAPPROVED",
      trap: "Only unapproved vouchers are added, and with no break the whole population is covered.",
      question: "What exposure figure goes into the finding?",
      options: ["RM40,400.00", "RM25,400.00", "RM15,000.00", "RM81,430.40"],
      answer: 0,
      why:
        "Only PV-105 (RM25,400) and PV-107 (RM15,000) are unapproved: RM40,400.00. There's no break this time, so the loop covers the whole population. RM81,430.40 would be every voucher added together.",
      trace() {
        const s = [];
        let total = 0;
        s.push({ line: 0, vars: { exposure: "0" } });
        PAYMENTS.forEach((pv, i) => {
          s.push({ line: 1, item: i, vars: { pv: pv.id } });
          const hit = pv.approved === false;
          s.push({ line: 2, item: i, check: hit });
          if (hit) {
            total += pv.amount;
            s.push({ line: 3, item: i, stamp: true, vars: { exposure: total.toLocaleString("en-MY") } });
          }
        });
        s.push({ line: 4, print: rm(total) });
        return s;
      },
    },
  ];

  const ANSWER_SECONDS = 60;
  const pointsFor = (correct, secondsLeft) =>
    correct ? 100 + Math.round(50 * Math.max(0, secondsLeft) / ANSWER_SECONDS) : 0;

  // ---------- Session helpers ----------
  const params = new URLSearchParams(location.search);
  const newCode = () => {
    const a = "abcdefghjkmnpqrstuvwxyz23456789";
    let c = "";
    const r = crypto.getRandomValues(new Uint8Array(8));
    r.forEach((x) => (c += a[x % a.length]));
    return c;
  };
  const uid = () => newCode() + Date.now().toString(36);
  // Short code people can compare between the phone and the big screen
  const shortCode = (session) => session.slice(0, 4).toUpperCase();

  // ---------- Live sync ----------
  // Live mode: ntfy.sh, a free public relay. No account, no setup.
  //   Each session uses its own unguessable topic; messages are cached ~12h so
  //   a refreshed phone or projector rebuilds its state from history.
  //   Two ways in, so one blocked path doesn't stop the game:
  //   - a live stream (EventSource), which some office networks and proxies block or buffer;
  //   - plain polling of the cached messages, switched on with pollEvery().
  // Demo mode (?demo=1): BroadcastChannel + localStorage, so the host and test
  //   teams can run in tabs of one browser with no network at all.
  // onEcho(mid) fires when a message this page published comes back from the relay,
  //   which proves the round trip works.
  function connect(session, { demo, onMessage, onStatus, onEcho }) {
    const topic = "auditbelt_" + session;
    const seen = new Set();
    const mine = new Set();
    const echoed = new Set();
    const queue = [];
    let status = "connecting";
    let es = null;
    let chan = null;
    let flushing = false;
    let lastId = null;
    let lastHeard = 0;
    let pollTimer = null;
    let sentOk = false; // true once a message from this page was accepted by the relay

    const setStatus = (s) => {
      if (s === status) return;
      status = s;
      onStatus && onStatus(s);
    };
    const deliver = (msg) => {
      if (!msg || !msg.mid || seen.has(msg.mid)) return;
      seen.add(msg.mid);
      try { onMessage(msg); } catch (e) { console.error(e); }
    };
    const fromNetwork = (msg) => {
      if (!msg || !msg.mid) return;
      lastHeard = Date.now();
      if (mine.has(msg.mid) && !echoed.has(msg.mid)) {
        echoed.add(msg.mid);
        try { onEcho && onEcho(msg.mid); } catch (e) { console.error(e); }
      }
      deliver(msg);
    };

    if (demo) {
      const logKey = "acb-demo-log-" + session;
      const readLog = () => { try { return JSON.parse(localStorage.getItem(logKey) || "[]"); } catch { return []; } };
      chan = new BroadcastChannel(topic);
      chan.onmessage = (e) => fromNetwork(e.data);
      setTimeout(() => { readLog().forEach(fromNetwork); setStatus("live"); }, 0);
      return {
        mode: "demo",
        publish(obj) {
          const msg = { ...obj, mid: uid(), t: Date.now() };
          mine.add(msg.mid);
          const log = readLog(); log.push(msg);
          try { localStorage.setItem(logKey, JSON.stringify(log)); } catch {}
          chan.postMessage(msg);
          deliver(msg);
          setTimeout(() => fromNetwork(msg), 50);
          return msg.mid;
        },
        pollEvery() {},
        status: () => status,
        lastHeard: () => lastHeard,
        close() { chan.close(); },
      };
    }

    const base = "https://ntfy.sh/" + topic;
    const handleEnvelope = (env) => {
      if (!env || env.event !== "message" || !env.message) return;
      if (env.id) lastId = env.id;
      try { fromNetwork(JSON.parse(env.message)); } catch {}
    };

    const open = () => {
      try {
        es = new EventSource(base + "/sse?since=" + (lastId || "all"));
      } catch (e) {
        setStatus("offline");
        return;
      }
      es.onopen = () => { setStatus("live"); reopenDelay = 10000; };
      es.onmessage = (e) => { try { handleEnvelope(JSON.parse(e.data)); } catch {} };
      es.onerror = () => {
        // Refused stream: still fine if polling runs or this page's messages are getting through.
        if (es.readyState === 2) { setStatus(pollTimer || sentOk ? "live" : "offline"); scheduleReopen(); }
        else setStatus("reconnecting");
      };
    };
    // If the stream is refused outright (as some networks do), retry it slowly: 10 s, 20 s, 40 s, then every 60 s.
    // Every request counts toward the relay's shared allowance for the whole network.
    let reopenDelay = 10000;
    let reopenTimer = null;
    const scheduleReopen = () => {
      if (reopenTimer) return;
      reopenTimer = setTimeout(() => { reopenTimer = null; open(); }, reopenDelay);
      reopenDelay = Math.min(reopenDelay * 2, 60000);
    };
    open();

    // Polling: fetch whatever the relay has cached since the last message we saw.
    const poll = async () => {
      try {
        const r = await fetch(base + "/json?poll=1&since=" + (lastId || "all"), { cache: "no-store" });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const text = await r.text();
        text.split("\n").forEach((line) => {
          if (!line.trim()) return;
          try { handleEnvelope(JSON.parse(line)); } catch {}
        });
        if (status !== "live") setStatus("live");
      } catch (e) {
        setStatus(es && es.readyState === 1 ? "live" : "reconnecting");
      }
    };

    const flush = async () => {
      if (flushing) return;
      flushing = true;
      while (queue.length) {
        const msg = queue[0];
        try {
          // A plain-text POST is a "simple" CORS request: no preflight needed.
          const r = await fetch(base, { method: "POST", body: JSON.stringify(msg) });
          if (!r.ok) throw new Error("HTTP " + r.status);
          queue.shift();
          sentOk = true;
          setStatus("live");
        } catch (e) {
          sentOk = false;
          setStatus("reconnecting");
          await new Promise((r) => setTimeout(r, 3000));
        }
      }
      flushing = false;
    };

    return {
      mode: "live",
      publish(obj) {
        const msg = { ...obj, mid: uid(), t: Date.now() };
        mine.add(msg.mid);
        deliver(msg); // reflect locally at once; the echo is de-duplicated
        queue.push(msg);
        flush();
        return msg.mid;
      },
      // Poll every `ms` milliseconds (0 or null stops). Kept slow: the public relay
      // allows about one request every 5 seconds per network, shared by every device on it.
      pollEvery(ms) {
        if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
        if (ms) { poll(); pollTimer = setInterval(poll, ms); }
      },
      pending: () => queue.length,
      status: () => status,
      lastHeard: () => lastHeard,
      close() { es && es.close(); if (pollTimer) clearInterval(pollTimer); },
    };
  }

  // Build the scoreboard from the message history. Idempotent: replays are safe.
  function reduce(state, msg) {
    state.teams = state.teams || {};
    if (msg.kind === "start") { state.started = state.started || msg.t; return state; }
    if (!msg.team) return state;
    const t = (state.teams[msg.team.id] = state.teams[msg.team.id] || {
      id: msg.team.id, name: msg.team.name, joined: msg.t, levels: {}, warmup: null, finished: false,
    });
    t.name = msg.team.name;
    t.last = Math.max(t.last || 0, msg.t);
    if (msg.kind === "warmup") t.warmup = { caught: msg.caught, wrong: msg.wrong, total: msg.total };
    if (msg.kind === "level") t.levels[msg.level] = { correct: msg.correct, points: msg.points, choice: msg.choice };
    if (msg.kind === "finish") t.finished = true;
    t.score = Object.values(t.levels).reduce((a, l) => a + (l.points || 0), 0);
    return state;
  }
  const ranked = (state) =>
    Object.values(state.teams || {}).sort((a, b) => b.score - a.score || a.joined - b.joined);

  // ---------- Rendering helpers ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KW = new Set(["for", "in", "if", "else", "elif", "break", "False", "True", "return", "def", "not", "and", "or"]);
  const FN = new Set(["print", "range", "len", "sum", "flag"]);
  function highlight(line) {
    const re = /(f?"[^"]*"|f?'[^']*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z_0-9]*)|(==|\+=|%|>=|<=|>|<)|(\s+|.)/g;
    let out = "", m;
    while ((m = re.exec(line))) {
      if (m[1]) out += `<span class="str">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="num">${m[2]}</span>`;
      else if (m[3]) out += KW.has(m[3]) ? `<span class="kw">${m[3]}</span>` : FN.has(m[3]) ? `<span class="fn">${m[3]}</span>` : m[3];
      else if (m[4]) out += `<span class="op">${esc(m[4])}</span>`;
      else out += esc(m[5]);
    }
    return out;
  }
  const codeHTML = (lines) =>
    lines.map((l, i) => `<div class="ln" data-l="${i}"><span class="no">${i + 1}</span><span>${highlight(l)}</span></div>`).join("");

  // Hint text: escape, then set `backticked` parts as inline code.
  const hintHTML = (text) => esc(text).replace(/`([^`]+)`/g, "<code>$1</code>");
  const hintsHTML = (hints) =>
    !hints || !hints.length ? "" :
      `<div class="hints" role="note"><p class="hint-title">Hints</p><ul>${hints.map((h) => `<li>${hintHTML(h)}</li>`).join("")}</ul></div>`;

  const SIGNERS = ["H. Lim", "A. Rahman", "S. Kumar", "N. Aziz"];
  function slipHTML(pv, i, { showApproval = true, showIndex = true } = {}) {
    const sig = !showApproval ? "" :
      pv.approved
        ? `<div class="sig">Approved: <b>${SIGNERS[i % SIGNERS.length]}</b></div>`
        : `<div class="sig">Approved: <span class="blank"></span></div>`;
    return `<div class="slip" data-i="${i}">
      <div class="pv"><span>${pv.id}</span>${showIndex ? `<span>[${i}]</span>` : ""}</div>
      <div class="vendor">${esc(pv.vendor)}</div>
      <div class="amt"><small>RM</small>${rm(pv.amount).slice(2)}</div>${sig}
    </div>`;
  }

  return { rm, esc, highlight, codeHTML, hintsHTML, slipHTML, PAYMENTS, WARMUP, WARMUP_LIMIT, WARMUP_CODE, LEVELS, ANSWER_SECONDS, pointsFor, params, newCode, uid, shortCode, connect, reduce, ranked };
})();
