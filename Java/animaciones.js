document.addEventListener("DOMContentLoaded", () => {
  // Aparición progresiva al desplazarse (respeta la preferencia de movimiento reducido).
  const revealItems = document.querySelectorAll(".reveal, .foto, .tarjeta, .deporte, .biografia, .match-card, .package-card");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    revealItems.forEach(item => item.classList.add("visible", "mostrar"));
  } else {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible", "mostrar");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => { item.classList.add("reveal"); observer.observe(item); });
  }

  // Carrusel de portada.
  const carousel = document.querySelector(".hero-carousel");
  if (carousel) {
    const slides = [...carousel.querySelectorAll(".hero-slide")];
    const dots = [...carousel.querySelectorAll(".hero-dot")];
    const counter = carousel.querySelector(".hero-counter");
    const previous = carousel.querySelector(".hero-arrow.prev");
    const next = carousel.querySelector(".hero-arrow.next");
    let active = 0, interval;
    const show = index => {
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle("active", i === active));
      dots.forEach((dot, i) => dot.classList.toggle("active", i === active));
      if (counter) counter.innerHTML = `0${active + 1} <span>/</span> 0${slides.length}`;
    };
    const restart = () => { clearInterval(interval); interval = setInterval(() => show(active + 1), 5500); };
    previous?.addEventListener("click", () => { show(active - 1); restart(); });
    next?.addEventListener("click", () => { show(active + 1); restart(); });
    dots.forEach((dot, i) => dot.addEventListener("click", () => { show(i); restart(); }));
    carousel.addEventListener("mouseenter", () => clearInterval(interval));
    carousel.addEventListener("mouseleave", restart);
    document.addEventListener("visibilitychange", () => document.hidden ? clearInterval(interval) : restart());
    restart();
  }

  // Menú móvil accesible.
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  toggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    toggle.textContent = open ? "×" : "☰";
  });
  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open"); toggle?.setAttribute("aria-expanded", "false");
    if (toggle) { toggle.textContent = "☰"; toggle.setAttribute("aria-label", "Abrir menú"); }
  }));

  // Galería: búsqueda por nombre/número y filtros.
  const gallery = document.getElementById("photoGallery");
  if (gallery) {
    const items = [...gallery.querySelectorAll(".gallery-item")];
    const search = document.getElementById("playerSearch");
    const count = document.getElementById("resultsCount");
    const empty = document.getElementById("emptyState");
    const chips = [...document.querySelectorAll(".filter-chip")];
    let activeFilter = "todos";
    const update = () => {
      const query = (search?.value || "").trim().toLocaleLowerCase("es");
      let visible = 0;
      items.forEach(item => {
        const haystack = `${item.dataset.player || ""} ${item.dataset.number || ""} ${item.dataset.title || ""}`.toLocaleLowerCase("es");
        const matches = (activeFilter === "todos" || item.dataset.category === activeFilter) && (!query || haystack.includes(query));
        item.hidden = !matches;
        if (matches) visible++;
      });
      if (count) count.textContent = `${visible} ${visible === 1 ? "fotografía" : "fotografías"}`;
      if (empty) empty.hidden = visible !== 0;
    };
    search?.addEventListener("input", update);
    chips.forEach(chip => chip.addEventListener("click", () => {
      activeFilter = chip.dataset.filter;
      chips.forEach(button => button.classList.toggle("active", button === chip));
      update();
    }));
    document.querySelectorAll("[data-match-filter]").forEach(button => button.addEventListener("click", () => {
      const filter = button.dataset.matchFilter;
      activeFilter = filter;
      chips.forEach(chip => chip.classList.toggle("active", chip.dataset.filter === filter));
      update();
      document.getElementById("galeria")?.scrollIntoView({ behavior: "smooth" });
    }));
    update();
  }

  // Visor de fotografías con navegación por teclado y botones.
  const lightbox = document.getElementById("photoLightbox");
  if (lightbox && gallery) {
    const image = lightbox.querySelector("figure img");
    const caption = lightbox.querySelector("figcaption");
    const visiblePhotos = () => [...gallery.querySelectorAll(".gallery-item:not([hidden]) .photo-open")];
    let current = 0;
    const open = index => {
      const photos = visiblePhotos(); if (!photos.length) return;
      current = (index + photos.length) % photos.length;
      const button = photos[current], img = button.querySelector("img");
      image.src = img.src; image.alt = img.alt;
      caption.textContent = button.getAttribute("aria-label").replace("Ampliar fotografía: ", "");
      lightbox.classList.add("open"); lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    };
    const close = () => { lightbox.classList.remove("open"); lightbox.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; };
    gallery.addEventListener("click", event => {
      const button = event.target.closest(".photo-open"); if (button) open(visiblePhotos().indexOf(button));
    });
    lightbox.querySelector(".lightbox-close")?.addEventListener("click", close);
    lightbox.querySelector(".lightbox-prev")?.addEventListener("click", () => open(current - 1));
    lightbox.querySelector(".lightbox-next")?.addEventListener("click", () => open(current + 1));
    lightbox.addEventListener("click", event => { if (event.target === lightbox) close(); });
    document.addEventListener("keydown", event => {
      if (!lightbox.classList.contains("open")) return;
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") open(current - 1);
      if (event.key === "ArrowRight") open(current + 1);
    });
  }

  // WhatsApp: reemplazar este número por el número comercial real, con código de país.
  const WHATSAPP_NUMBER = "51999999999";
  document.querySelectorAll(".wa-order").forEach(link => {
    const packageName = link.dataset.package || "un paquete de fotografías";
    const message = `Hola FOTOSPORT, quiero solicitar: ${packageName}. ¿Me pueden ayudar?`;
    link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    link.target = "_blank"; link.rel = "noopener noreferrer";
  });
});
