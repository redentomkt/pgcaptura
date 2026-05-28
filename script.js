const phoneInput = document.querySelector('input[name="whatsapp"]');
const form = document.querySelector(".lead-form");
const pageStage = document.querySelector(".page-stage");
const designFrame = document.querySelector(".design-frame");
const videoModal = document.querySelector(".video-modal");
const socialVideo = document.querySelector(".social-video");
const socialYoutube = document.querySelector(".social-youtube");
let socialVimeo = document.querySelector(".social-vimeo");
const videoEmpty = document.querySelector(".video-empty");
const videoFallback = document.querySelector(".video-fallback");
const videoClose = document.querySelector(".video-close");
const counters = document.querySelectorAll(".count-up");
const storyCards = document.querySelectorAll(".story-card");
const mapSection = document.querySelector(".map-section");
const leadModal = document.querySelector(".lead-modal");
const leadClose = document.querySelector(".lead-close");
const actionButtons = document.querySelectorAll(".pill-button, .coverage-cta, .map-cta, .faq-cta");
const whatsappLink = document.querySelector(".whatsapp-link");
const useExternalVimeoPlayback = false;

function syncPageScale() {
  if (!pageStage || !designFrame) return;
  const isMobile = window.matchMedia("(max-width: 1200px)").matches;
  const designWidth = isMobile ? window.innerWidth : 1924;
  const scale = isMobile ? 1 : window.innerWidth / designWidth;
  document.documentElement.style.setProperty("--page-scale", scale);
  pageStage.style.height = `${designFrame.scrollHeight * scale}px`;
}

syncPageScale();
window.addEventListener("resize", syncPageScale);
window.addEventListener("load", syncPageScale);

function openLeadModal() {
  if (!leadModal) return;
  leadModal.dataset.dismissed = "false";
  if (videoModal?.open) closeVideoModal();

  try {
    if (!leadModal.open) leadModal.show();
  } catch {
    leadModal.setAttribute("open", "");
  }
}

actionButtons.forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    openLeadModal();
  });
});

if (whatsappLink) {
  whatsappLink.addEventListener("click", (event) => {
    event.preventDefault();
    const opened = window.open(whatsappLink.href, "_blank", "noopener");
    if (!opened) window.location.href = whatsappLink.href;
  });
}

if (phoneInput) {
  phoneInput.addEventListener("input", () => {
    const digits = phoneInput.value.replace(/\D/g, "").slice(0, 11);
    const ddd = digits.slice(0, 2);
    const first = digits.length > 10 ? digits.slice(2, 7) : digits.slice(2, 6);
    const second = digits.length > 10 ? digits.slice(7, 11) : digits.slice(6, 10);

    if (digits.length <= 2) {
      phoneInput.value = ddd ? `(${ddd}` : "";
      return;
    }

    phoneInput.value = second ? `(${ddd}) ${first}-${second}` : `(${ddd}) ${first}`;
  });
}

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    openLeadModal();
    const button = form.querySelector("button");
    if (button) {
      button.textContent = "Enviando...";
      button.disabled = true;
      window.setTimeout(() => {
        button.textContent = "Quero minha cotação";
        button.disabled = false;
      }, 7000);
    }
  });
}

function showVideoModal() {
  if (!videoModal) return;
  if (leadModal) {
    leadModal.dataset.dismissed = "true";
    if (leadModal.open) leadModal.close();
  }
  if (videoModal.open) return;

  try {
    videoModal.showModal();
  } catch {
    videoModal.setAttribute("open", "");
  }

  videoModal.classList.add("is-open");
}

function buildVimeoUrl(url) {
  const vimeo = new URL(url);
  vimeo.searchParams.set("autoplay", "1");
  vimeo.searchParams.set("muted", "1");
  vimeo.searchParams.set("playsinline", "1");
  vimeo.searchParams.set("autopause", "0");
  vimeo.searchParams.set("controls", "1");
  vimeo.searchParams.set("title", "0");
  vimeo.searchParams.set("byline", "0");
  vimeo.searchParams.set("portrait", "0");
  vimeo.searchParams.set("badge", "0");
  vimeo.searchParams.set("player_id", "0");
  vimeo.searchParams.set("app_id", "58479");
  return vimeo.toString();
}

function buildVimeoPageUrl(url) {
  const vimeo = new URL(url);
  const videoId = vimeo.pathname.split("/").filter(Boolean).pop();
  const hash = vimeo.searchParams.get("h");
  return hash ? `https://vimeo.com/${videoId}/${hash}` : `https://vimeo.com/${videoId}`;
}

function getYouTubeId(url) {
  const youtube = new URL(url);
  const parts = youtube.pathname.split("/").filter(Boolean);
  return parts[0] === "shorts" ? parts[1] : youtube.searchParams.get("v") || parts.pop();
}

function buildYouTubeEmbedUrl(url) {
  const videoId = getYouTubeId(url);
  return `https://www.youtube.com/embed/${videoId}?playsinline=1&rel=0&modestbranding=1&autoplay=0`;
}

function resetVimeoFrame() {
  if (!socialVimeo) return null;
  const freshFrame = socialVimeo.cloneNode(false);
  freshFrame.removeAttribute("src");
  freshFrame.setAttribute("loading", "eager");
  freshFrame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
  freshFrame.hidden = true;
  socialVimeo.replaceWith(freshFrame);
  socialVimeo = freshFrame;
  return socialVimeo;
}

function loadVisibleVimeo(url) {
  if (!socialVimeo) return;
  const frame = resetVimeoFrame();
  if (!frame) return;

  if (videoFallback) {
    videoFallback.href = buildVimeoPageUrl(url);
    videoFallback.hidden = false;
  }

  frame.hidden = false;
  showVideoModal();

  window.requestAnimationFrame(() => {
    window.setTimeout(() => {
      frame.src = buildVimeoUrl(url);
    }, 80);
  });

  window.setTimeout(() => {
    if (videoModal?.open && !frame.src && videoFallback) videoFallback.hidden = false;
  }, 4500);
}

function loadVisibleYouTube(url) {
  if (!socialYoutube) return;
  if (videoFallback) {
    videoFallback.href = url;
    videoFallback.hidden = false;
  }

  socialYoutube.removeAttribute("src");
  socialYoutube.removeAttribute("srcdoc");
  socialYoutube.hidden = false;
  showVideoModal();

  window.requestAnimationFrame(() => {
    window.setTimeout(() => {
      socialYoutube.src = buildYouTubeEmbedUrl(url);
    }, 80);
  });
}

document.addEventListener("click", async (event) => {
  const card = event.target.closest(".story-card");
  if (!card || !videoModal || !socialVideo) return;

  event.preventDefault();
  const videoUrl = card.dataset.video;
  const youtubeUrl = card.dataset.youtube || (card.dataset.vimeo?.includes("youtube.com") ? card.dataset.vimeo : "");
  const vimeoUrl = card.dataset.vimeo;

  if (useExternalVimeoPlayback && vimeoUrl) {
    window.location.href = card.dataset.link || buildVimeoPageUrl(vimeoUrl);
    return;
  }

  socialVideo.pause();
  socialVideo.removeAttribute("src");
  socialVideo.load();
  socialVideo.hidden = true;
  if (videoEmpty) videoEmpty.hidden = true;
  if (videoFallback) videoFallback.hidden = true;

  if (socialYoutube) {
    socialYoutube.removeAttribute("src");
    socialYoutube.removeAttribute("srcdoc");
    socialYoutube.hidden = true;
  }

  resetVimeoFrame();

  if (videoUrl) {
    try {
      const response = await fetch(videoUrl, { method: "GET" });
      if (!response.ok) throw new Error("missing video");
      socialVideo.src = videoUrl;
      socialVideo.hidden = false;
      showVideoModal();
      await socialVideo.play();
    } catch {
      if (videoEmpty) videoEmpty.hidden = false;
      showVideoModal();
    }
    return;
  }

  if (youtubeUrl && socialYoutube) {
    loadVisibleYouTube(youtubeUrl);
    return;
  }

  if (vimeoUrl && socialVimeo) {
    loadVisibleVimeo(vimeoUrl);
    return;
  }

  if (videoEmpty) videoEmpty.hidden = false;
  showVideoModal();
});

function closeVideoModal() {
  if (!videoModal || !socialVideo) return;
  socialVideo.pause();
  socialVideo.removeAttribute("src");
  socialVideo.load();
  if (socialYoutube) {
    socialYoutube.removeAttribute("src");
    socialYoutube.removeAttribute("srcdoc");
    socialYoutube.hidden = true;
  }
  if (socialVimeo) {
    resetVimeoFrame();
  }
  if (videoFallback) videoFallback.hidden = true;
  videoModal.classList.remove("is-open");
  if (videoModal.open) videoModal.close();
}

if (videoClose) {
  videoClose.addEventListener("click", closeVideoModal);
}

if (videoModal) {
  videoModal.addEventListener("click", (event) => {
    if (event.target === videoModal) closeVideoModal();
  });
}

if (leadModal) {
  window.setTimeout(() => {
    if (!leadModal.open && !videoModal?.open && leadModal.dataset.dismissed !== "true") leadModal.show();
  }, 2000);

  leadModal.addEventListener("click", (event) => {
    if (event.target === leadModal) {
      leadModal.dataset.dismissed = "true";
      leadModal.close();
    }
  });
}

if (leadClose) {
  leadClose.addEventListener("click", () => {
    leadModal.dataset.dismissed = "true";
    leadModal.close();
  });
}

function animateCounter(counter) {
  const target = Number(counter.dataset.target || 0);
  const suffix = counter.dataset.suffix || "";
  const duration = 1400;
  const startTime = performance.now();
  counter.dataset.animating = "true";

  function tick(now) {
    if (counter.dataset.animating !== "true") return;
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * eased);
    counter.textContent = `+${value}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      counter.textContent = `+${target}${suffix}`;
      counter.dataset.animating = "false";
    }
  }

  requestAnimationFrame(tick);
}

function resetCounter(counter) {
  counter.dataset.animating = "false";
  const suffix = counter.dataset.suffix || "";
  counter.textContent = `+0${suffix}`;
}

if (counters.length) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll(".count-up").forEach(animateCounter);
        } else {
          entry.target.querySelectorAll(".count-up").forEach(resetCounter);
        }
      });
    },
    { threshold: 0.35 }
  );

  const statsSection = document.querySelector(".stats");
  if (statsSection) counterObserver.observe(statsSection);
}

if (storyCards.length) {
  const storyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          storyCards.forEach((card) => card.classList.add("is-visible"));
        } else {
          storyCards.forEach((card) => card.classList.remove("is-visible"));
        }
      });
    },
    { threshold: 0.28 }
  );

  const trustSection = document.querySelector(".trust");
  if (trustSection) storyObserver.observe(trustSection);
}

if (mapSection) {
  const mapObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          mapSection.classList.add("is-visible");
        } else {
          mapSection.classList.remove("is-visible");
        }
      });
    },
    { threshold: 0.3 }
  );

  mapObserver.observe(mapSection);
}
