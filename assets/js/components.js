/* ============================================================
   components.js — Shared NAV + FOOTER for every page
   ------------------------------------------------------------
   Edit the nav or footer ONCE here and it updates on all pages.

   Each page must contain:
     <div id="site-nav"></div>      (where the nav appears)
     <div id="site-footer"></div>   (where the footer appears)
   and load this file:
     <script src="assets/js/components.js"></script>

   ---- LINKS ----
   Right now links are in-page anchors (#about, #campus, ...) which
   work on the one-page home (index.html).

   When you add separate pages, change the hrefs below to real files:
     #about      -> about.html
     #campus     -> campus.html
     #programs   -> programs.html
     #educators  -> educators.html
     #tour       -> tour.html        (or keep on home)
     #admission  -> admissions.html
     #contact    -> contact.html
   On sub-pages, links to the home sections become e.g. index.html#about
   ============================================================ */

const NAV_HTML = `<nav class="nav" id="nav">
  <div class="wrap">
    <a href="index.html#home" class="logo" aria-label="Happy Feet Kids home"><img src="assets/img/logo.png" alt="Happy Feet Kids"></a>
    <div class="nav-links" id="navLinks">
      <a href="about.html">About</a>
      <a href="campus.html">Campus</a>
      <a href="programs.html">Programs</a>
      <a href="admissions.html">Admissions</a>
      <a href="blog.html">Blog</a>
      <a href="contact.html">Contact</a>
      <a href="contact.html" class="nav-cta nav-mobile-cta">Schedule a Visit</a>
    </div>
    <a href="contact.html" class="nav-cta nav-visit">Schedule a Visit</a>
    <button class="menu-btn" id="menuBtn" aria-label="Open menu">☰</button>
  </div>
</nav>`;

const FOOTER_HTML = `<footer class="footer">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <div class="foot-logo"><img src="assets/img/logo.png" alt="Happy Feet Kids" style="height:72px;width:auto"></div>
        <p>A premium daycare & preschool where little feet take their first giant steps. Bachupally, Hyderabad.</p>
        <div class="socials">
          <a href="#" aria-label="WhatsApp" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M.057 24l1.687-6.163a11.867 11.867 0 0 1-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.82 11.82 0 0 1 8.413 3.488 11.82 11.82 0 0 1 3.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 0 1-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 0 0 1.512 5.26l-.999 3.648 3.737-.98zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg></a>
          <a href="#" aria-label="Instagram" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg></a>
          <a href="#" aria-label="YouTube" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg></a>
        </div>
      </div>
      <div>
        <h4>Explore</h4>
        <a href="about.html">About Us</a><a href="campus.html">Our Campus</a><a href="programs.html">Programs</a><a href="index.html#educators">Educators</a><a href="campus.html#virtual-tour">Virtual Tour</a>
      </div>
      <div>
        <h4>Visit</h4>
        <a href="admissions.html">Admissions</a><a href="contact.html">Schedule a Visit</a><a href="contact.html#map-title">Location</a><a href="contact.html">Contact</a>
      </div>
    </div>
    <div class="foot-bot">© 2026 Happy Feet Kids · Bachupally, Hyderabad · All rights reserved.</div>
  </div>
</footer>`;

document.addEventListener('DOMContentLoaded', function () {
  const navMount = document.getElementById('site-nav');
  const footMount = document.getElementById('site-footer');
  if (navMount)  navMount.innerHTML  = NAV_HTML;
  if (footMount) footMount.innerHTML = FOOTER_HTML;

  // Re-wire nav interactions after injection (scroll state + mobile menu)
  const nav = document.getElementById('nav');
  if (nav) {
    window.addEventListener('scroll', () =>
      nav.classList.toggle('scrolled', window.scrollY > 40));
  }
  const menuBtn = document.getElementById('menuBtn');
  const navLinks = document.getElementById('navLinks');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => navLinks.classList.toggle('open'));
    navLinks.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => navLinks.classList.remove('open')));
  }

  /* --- Adaptive nav colour: light text over dark sections --- */
  // Sections with dark backgrounds need light nav text/logo.
  const DARK_SELECTORS = ['.trust', '.tour', '.footer'];
  const darkEls = DARK_SELECTORS
    .flatMap(sel => Array.from(document.querySelectorAll(sel)));

  function updateNavColour() {
    if (!nav) return;
    // sample the point just below the nav bar, at horizontal centre
    const probeY = nav.offsetHeight * 0.5;
    let onDark = false;
    for (const el of darkEls) {
      const r = el.getBoundingClientRect();
      if (r.top <= probeY && r.bottom >= probeY) { onDark = true; break; }
    }
    nav.classList.toggle('on-dark', onDark);
  }
  updateNavColour();
  window.addEventListener('scroll', updateNavColour, { passive: true });
  window.addEventListener('resize', updateNavColour);
});
