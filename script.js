async function fetchPosts() {
  const listEl = document.getElementById("blog-list");

  try {
    const response = await fetch(`blog-posts.json?v=${Date.now()}`, {
      cache: "no-store"
    });
    const posts = await response.json();

    renderHeroGallery(posts);
    listEl.innerHTML = "";

    if (!Array.isArray(posts) || posts.length === 0) {
      listEl.innerHTML = '<li class="blog-empty">등록된 글이 없습니다.</li>';
      return;
    }

    posts.forEach((post) => {
      const li = document.createElement("li");
      const title = escapeHtml(post.title || "");
      const link = escapeAttribute(post.link || "#");
      const thumbnail = escapeAttribute(post.thumbnail || "");
      const summary = escapeHtml(post.summary || "");
      const date = formatDate(post.pubDate || post.publishedDate);

      const thumbHtml = thumbnail
        ? `<a class="blog-thumb-link" href="${link}" target="_blank" rel="noopener" aria-label="${title}">
            <img class="blog-thumb" src="${thumbnail}" alt="${title}" loading="lazy" decoding="async" width="365" height="365" referrerpolicy="no-referrer" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
            <div class="blog-thumb-placeholder" style="display:none">🏗️</div>
          </a>`
        : `<a class="blog-thumb-link" href="${link}" target="_blank" rel="noopener" aria-label="${title}">
            <div class="blog-thumb-placeholder">🏗️</div>
          </a>`;

      li.innerHTML = `${thumbHtml}
        <div class="blog-body">
          <a href="${link}" target="_blank" rel="noopener">${title}</a>
          ${summary ? `<p class="blog-summary">${summary}</p>` : ""}
          ${date ? `<div class="blog-date">📅 ${date}</div>` : ""}
        </div>`;

      listEl.appendChild(li);
    });
  } catch (e) {
    listEl.innerHTML = '<li class="blog-empty">블로그 글을 불러오지 못했습니다.</li>';
  }
}

function renderHeroGallery(posts) {
  const box = document.getElementById("hero-gallery");
  if (!box || !Array.isArray(posts)) return;
  const safe = (u) => /^https?:\/\//.test(u || "");
  const items = posts.filter((p) => safe(p.thumbnail)).slice(0, 6);
  if (!items.length) return;
  box.innerHTML = "";
  items.forEach((p) => {
    const a = document.createElement("a");
    a.href = safe(p.link) ? p.link : "https://blog.naver.com/myong4405";
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", p.title || "최근 작업 현장");
    const img = document.createElement("img");
    img.src = p.thumbnail;
    img.alt = p.title || "최근 작업 현장";
    img.loading = "lazy";
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    a.appendChild(img);
    box.appendChild(a);
  });
}

function formatDate(rawDate) {
  if (!rawDate) return "";
  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("ko-KR");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttribute(value) {
  return escapeHtml(value).replaceAll("`", "&#096;");
}

function revealOnScroll(nodes) {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add("in");
      io.unobserve(el);
      // 등장 후에는 reveal 클래스를 제거해 카드 hover 효과가 정상 동작하게 한다
      setTimeout(() => el.classList.remove("reveal", "in"), 1200);
    });
  }, { threshold: 0.12 });

  nodes.forEach((el, i) => {
    el.classList.add("reveal");
    el.style.setProperty("--d", `${Math.min(i % 6, 5) * 80}ms`);
    io.observe(el);
  });

  // 안전장치: 어떤 이유로 관찰이 실패해도 3초 뒤에는 모두 보이게 한다
  setTimeout(() => nodes.forEach((el) => el.classList.add("in")), 3000);
}

revealOnScroll(document.querySelectorAll(
  ".trust-item, .svc-card, .step, .faq-item, .seo-area-text, .cta-box"
));
fetchPosts().then(() => revealOnScroll(document.querySelectorAll("#blog-list li")));
