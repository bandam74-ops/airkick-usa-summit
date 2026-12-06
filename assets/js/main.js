(function () {
  "use strict";
  var CFG = window.SUMMIT_CONFIG || {};
  var LEGENDS = window.SUMMIT_LEGENDS || [];
  var root = document.documentElement;

  /* ---------- Language ---------- */
  function getLang() { return root.getAttribute("data-lang") || "en"; }
  function setLang(lang) {
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang);
    try { localStorage.setItem("ak-lang", lang); } catch (e) {}
    applyLangText();
    renderPrices();
    renderSummary();
    if (msg) msg.textContent = "";
  }
  function t(en, ko) { return getLang() === "ko" ? ko : en; }
  // Text that can't hold <span lang> children (select options, document title)
  function applyLangText() {
    var ko = getLang() === "ko";
    document.title = ko ? "2027 에어킥 USA 태권도 시범 서밋" : "2027 AIRKICK USA T.K.D Demo Summit";
    document.querySelectorAll("option[data-en]").forEach(function (o) {
      o.textContent = o.getAttribute(ko ? "data-ko" : "data-en");
    });
  }

  var saved = null;
  try { saved = localStorage.getItem("ak-lang"); } catch (e) {}
  if (saved === "ko") { root.setAttribute("data-lang", "ko"); root.setAttribute("lang", "ko"); }
  var msg = null; // set below once the form exists

  document.getElementById("langToggle").addEventListener("click", function () {
    setLang(getLang() === "en" ? "ko" : "en");
  });

  /* ---------- Mobile nav ---------- */
  var burger = document.getElementById("navBurger");
  var nav = document.getElementById("mainNav");
  burger.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("nav-open", open);
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) {
      nav.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
    }
  });

  /* ---------- Header state + sticky CTA ---------- */
  var header = document.querySelector(".site-header");
  var sticky = document.getElementById("stickyCta");
  var registerSec = document.getElementById("register");
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle("scrolled", y > 40);
    var r = registerSec.getBoundingClientRect();
    var inRegister = r.top < window.innerHeight && r.bottom > 0;
    sticky.classList.toggle("show", y > window.innerHeight * 0.8 && !inRegister);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Countdown ---------- */
  var start = new Date(CFG.eventStart || "2027-02-05T19:00:00-07:00").getTime();
  var cd = {};
  ["d", "h", "m", "s"].forEach(function (k) { cd[k] = document.querySelector('[data-cd="' + k + '"]'); });
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function tick() {
    var diff = Math.max(0, start - Date.now());
    var s = Math.floor(diff / 1000);
    cd.d.textContent = Math.floor(s / 86400);
    cd.h.textContent = pad(Math.floor((s % 86400) / 3600));
    cd.m.textContent = pad(Math.floor((s % 3600) / 60));
    cd.s.textContent = pad(s % 60);
    if (diff === 0) document.getElementById("countdown").classList.add("live");
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Legends ---------- */
  var grid = document.getElementById("legendGrid");
  var modal = document.getElementById("legendModal");
  var modalBody = document.getElementById("legendModalBody");

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function bi(obj) {
    // bilingual field → two spans; empty → TBA
    var en = obj && obj.en ? obj.en : "To be announced";
    var ko = obj && obj.ko ? obj.ko : "추후 공개";
    return '<span lang="en">' + esc(en) + '</span><span lang="ko">' + esc(ko) + "</span>";
  }

  LEGENDS.forEach(function (L, i) {
    var card = document.createElement("button");
    card.type = "button";
    card.className = "legend-card";
    card.innerHTML =
      '<div class="lc-photo ' + (L.photo ? "" : "ph") + '" ' +
        (L.photo
          ? 'role="img" aria-label="' + esc(L.en) + '" style="background-image:url(\'' + esc(L.photo) + '\')' +
            (L.focus ? ";background-position:" + esc(L.focus) : "") + '"'
          : 'data-ph="PHOTO"') + "></div>" +
      '<div class="lc-num">' + pad(i + 1) + "</div>" +
      '<div class="lc-info"><p class="lc-tag"><span lang="en">AIRKICK LEGEND</span><span lang="ko">에어킥 레전드</span></p>' +
      '<h3><span lang="en">' + esc(L.en) + '</span><span lang="ko">' + esc(L.ko) + "</span></h3>" +
      '<p class="lc-spec">' + bi(L.specialty) + "</p></div>";
    card.addEventListener("click", function () { openLegend(L); });
    grid.appendChild(card);
  });

  function openLegend(L) {
    var awards = (L.awards && L.awards.length)
      ? "<ul>" + L.awards.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "</ul>"
      : '<p class="tba">' + bi(null) + "</p>";
    modalBody.innerHTML =
      '<div class="lm-media' + (!L.video && L.photo ? " lm-photo" : "") + '">' +
        (L.video
          ? '<iframe src="' + esc(L.video) + '" title="' + esc(L.en) + ' video" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>'
          : L.photo
            ? '<img src="' + esc(L.photo) + '" alt="' + esc(L.en) + '" />'
            : '<div class="ph lm-ph" data-ph="SIGNATURE TECHNIQUE VIDEO"></div>') +
      "</div>" +
      '<p class="lc-tag"><span lang="en">AIRKICK LEGEND</span><span lang="ko">에어킥 레전드</span></p>' +
      '<h3><span lang="en">' + esc(L.en) + '</span><span lang="ko">' + esc(L.ko) + "</span></h3>" +
      '<dl class="lm-dl">' +
        '<dt><span lang="en">Signature skill</span><span lang="ko">대표 기술</span></dt><dd>' + bi(L.specialty) + "</dd>" +
        '<dt><span lang="en">Teaches at the Summit</span><span lang="ko">담당 교육 분야</span></dt><dd>' + bi(L.teaches) + "</dd>" +
        '<dt><span lang="en">Major achievements</span><span lang="ko">주요 수상 경력</span></dt><dd>' + awards + "</dd>" +
      "</dl>";
    if (typeof modal.showModal === "function") modal.showModal();
    else modal.setAttribute("open", "");
  }
  function closeModal() {
    modalBody.innerHTML = ""; // stops video playback
    if (modal.open) modal.close ? modal.close() : modal.removeAttribute("open");
  }
  modal.addEventListener("click", function (e) {
    if (e.target === modal || e.target.hasAttribute("data-close")) closeModal();
  });
  modal.addEventListener("close", function () { modalBody.innerHTML = ""; });

  /* ---------- Prices ---------- */
  var P = CFG.prices || {};
  function money(v) { return "$" + Number(v).toLocaleString("en-US"); }
  function renderPrices() {
    document.querySelectorAll("[data-price]").forEach(function (el) {
      var k = el.getAttribute("data-price");
      if (k === "dojang") {
        el.textContent = (P.master != null && P.student != null)
          ? t("Master + Student rates", "지도자·수련생 요금 합산")
          : t("Pricing TBA", "참가비 추후 공지");
        return;
      }
      el.textContent = P[k] != null ? money(P[k]) : t("Pricing TBA", "참가비 추후 공지");
    });
  }
  renderPrices();

  /* ---------- Directors contacts ---------- */
  var C = CFG.contacts || {};
  document.querySelectorAll("[data-contact]").forEach(function (ul) {
    var c = C[ul.getAttribute("data-contact")] || {};
    var items = [];
    if (c.email) items.push('<li><a href="mailto:' + esc(c.email) + '">' + esc(c.email) + "</a></li>");
    if (c.phone) items.push('<li><a href="tel:' + esc(c.phone.replace(/[^\d+]/g, "")) + '">' + esc(c.phone) + "</a></li>");
    if (c.instagram) {
      var handle = c.instagram.replace(/^@/, "");
      items.push('<li><a target="_blank" rel="noopener" href="https://instagram.com/' + esc(handle) + '">@' + esc(handle) + "</a></li>");
    }
    ul.innerHTML = items.join("");
  });

  /* ---------- Registration form ---------- */
  var form = document.getElementById("regForm");
  var summary = document.getElementById("regSummary");
  msg = document.getElementById("formMsg");
  var submitBtn = document.getElementById("regSubmit");

  function currentType() { return form.querySelector('input[name="type"]:checked').value; }
  function num(name) {
    var v = parseInt(form.elements[name].value, 10);
    return isNaN(v) || v < 0 ? 0 : v;
  }

  function applyType() {
    var type = currentType();
    form.querySelectorAll("[data-for]").forEach(function (el) {
      var show = el.getAttribute("data-for").split(" ").indexOf(type) !== -1;
      el.hidden = !show;
    });
    form.elements.dojang.required = type === "dojang";
    var lbl = form.querySelector(".lbl-name");
    lbl.innerHTML = type === "dojang"
      ? '<span lang="en">Head master\'s name</span><span lang="ko">대표 지도자</span> <i>*</i>'
      : '<span lang="en">Full name</span><span lang="ko">이름</span> <i>*</i>';
    renderSummary();
  }

  function counts() {
    var type = currentType();
    if (type === "dojang") return { masters: num("instructors"), students: num("students"), guests: num("guests") };
    if (type === "master") return { masters: 1, students: 0, guests: 0 };
    if (type === "student") return { masters: 0, students: 1, guests: 0 };
    return { masters: 0, students: 0, guests: Math.max(1, num("guests")) };
  }

  function renderSummary() {
    var c = counts();
    var showSeats = c.masters + c.students + c.guests;
    var seminar = c.masters + c.students;
    var rows = [
      [t("Master Track", "지도자 과정"), c.masters],
      [t("Student Track", "수련생 과정"), c.students],
      [t("Show-only guests", "공연 관람객"), c.guests],
    ];
    var total = null;
    if (P.master != null && P.student != null && P.show != null) {
      total = c.masters * P.master + c.students * P.student + c.guests * P.show;
    }
    summary.innerHTML =
      '<div class="sum-rows">' +
        rows.map(function (r) { return "<div><span>" + r[0] + "</span><b>" + r[1] + "</b></div>"; }).join("") +
      "</div>" +
      '<div class="sum-total"><span>' + t("Performance seats", "공연 좌석") + "</span><b>" + showSeats + "</b>" +
      "<span>" + t("Seminar participants", "세미나 참가자") + "</span><b>" + seminar + "</b>" +
      (total != null ? "<span>" + t("Estimated total", "예상 참가비") + "</span><b>" + money(total) + "</b>" : "") +
      "</div>";
  }

  form.addEventListener("change", function (e) {
    if (e.target.name === "type") applyType(); else renderSummary();
  });
  form.addEventListener("input", function (e) {
    if (e.target.type === "number") renderSummary();
    e.target.classList.remove("invalid");
  });

  function setMsg(text, kind) {
    msg.textContent = text;
    msg.className = "form-msg " + (kind || "");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    setMsg("");
    var type = currentType();
    var bad = [];
    ["name", "email"].concat(type === "dojang" ? ["dojang"] : []).forEach(function (n) {
      var el = form.elements[n];
      var v = el.value.trim();
      var ok = v && (n !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
      if (!ok) { el.classList.add("invalid"); bad.push(el); }
    });
    var c = counts();
    if (type === "dojang" && c.masters + c.students === 0) {
      form.elements.students.classList.add("invalid"); bad.push(form.elements.students);
    }
    if (bad.length) {
      bad[0].focus();
      setMsg(t("Please check the highlighted fields.", "표시된 항목을 확인해 주세요."), "error");
      return;
    }

    var data = {
      submittedAt: new Date().toISOString(),
      type: type,
      dojang: form.elements.dojang.value.trim(),
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      phone: form.elements.phone.value.trim(),
      city: form.elements.city.value.trim(),
      state: form.elements.state.value.trim(),
      masters: c.masters,
      students: c.students,
      guests: c.guests,
      level: (type === "dojang" || type === "student") ? form.elements.level.value : "",
      age: type === "student" ? form.elements.age.value : "",
      membershipInterest: form.elements.membershipInterest.checked ? "yes" : "no",
      notes: form.elements.notes.value.trim(),
      lang: getLang(),
    };

    if (!CFG.registrationEndpoint) {
      console.info("[AIRKICK] Preview mode — registration not sent:", data);
      setMsg(t(
        "Preview mode: registration endpoint is not configured yet, so nothing was sent.",
        "미리보기 모드: 접수 서버가 아직 연결되지 않아 전송되지 않았습니다."
      ), "warn");
      return;
    }

    submitBtn.disabled = true;
    setMsg(t("Sending…", "전송 중…"));
    // text/plain avoids a CORS preflight with Google Apps Script
    fetch(CFG.registrationEndpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data),
    })
      .then(function (r) { return r.json().catch(function () { return { ok: r.ok }; }); })
      .then(function (res) {
        if (res && res.ok === false) throw new Error(res.error || "rejected");
        form.reset();
        applyType();
        setMsg(t(
          "Thank you! Your registration has been received. We'll email you within 2 business days.",
          "신청이 접수되었습니다! 영업일 기준 2일 이내에 이메일로 안내드리겠습니다."
        ), "ok");
      })
      .catch(function (err) {
        console.error(err);
        setMsg(t(
          "Something went wrong. Please try again or contact us directly.",
          "전송 중 오류가 발생했습니다. 다시 시도하시거나 직접 문의해 주세요."
        ), "error");
      })
      .finally(function () { submitBtn.disabled = false; });
  });

  applyType();
  applyLangText();
})();
