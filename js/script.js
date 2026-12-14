// ==============================
// ハンバーガーメニュー
// ==============================
function toggleMenu() {
  const mainNav = document.querySelector('.main-nav');
  if (!mainNav) return;

  mainNav.classList.toggle('open');

  const dropdownMenus = document.querySelectorAll('.dropdown-menu');
  if (mainNav.classList.contains('open')) {
    dropdownMenus.forEach(function (menu) {
      menu.style.display = 'block';
    });
  } else {
    dropdownMenus.forEach(function (menu) {
      menu.style.display = '';
    });
  }
}

document.addEventListener('DOMContentLoaded', function () {
  const menuBtn = document.querySelector('.menu');
  const closeBtn = document.querySelector('.close-menu');

  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      toggleMenu();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      toggleMenu();
    });
  }

  document.querySelectorAll('.dropdown').forEach(function (dropdown) {
    dropdown.addEventListener('click', function () {
      const mainNav = document.querySelector('.main-nav');
      const dropdownMenu = this.querySelector('.dropdown-menu');

      if (!dropdownMenu) return;

      if (mainNav && mainNav.classList.contains('open')) {
        dropdownMenu.style.display = 'block';
      } else {
        this.classList.toggle('open');
        dropdownMenu.style.display =
          dropdownMenu.style.display === 'block' ? '' : 'block';
      }
    });
  });
});


// ==============================
// ページネーション
// ==============================
document.addEventListener('DOMContentLoaded', function () {
  const links = document.querySelectorAll('.Pagination-Item-Link');
  if (!links.length) return;

  const here = location.pathname.replace(/\/$/, '');

  links.forEach(function (link) {
    const href = link.getAttribute('href');
    if (!href) return;

    const path = href.replace(location.origin, '').replace(/\/$/, '');
    const hasNumber = /\d+/.test(link.textContent.trim());

    if (hasNumber && path === here) {
      link.classList.add('isActive');
    }
  });
});


// ==============================
// 症例スライダー
// ==============================
(function () {
  function initCaseSlider() {
    const sliders = document.querySelectorAll('.js-case-slider');
    if (!sliders.length) return;

    sliders.forEach(function (slider) {
      const track = slider.querySelector('.js-case-track');
      const prevBtn = slider.querySelector('.js-case-prev');
      const nextBtn = slider.querySelector('.js-case-next');
      const cards = Array.from(slider.querySelectorAll('.case-card'));

      if (!track || !prevBtn || !nextBtn || !cards.length) return;

      let currentPage = 0;

      function getPerView() {
        return window.innerWidth <= 767 ? 1 : 2;
      }

      function getGap() {
        const styles = window.getComputedStyle(track);
        return parseFloat(styles.gap || styles.columnGap || 0);
      }

      function getCardWidth() {
        return cards[0].getBoundingClientRect().width;
      }

      function getTotalPages() {
        return Math.max(1, Math.ceil(cards.length / getPerView()));
      }

      function updateButtons() {
        const totalPages = getTotalPages();
        const isFirst = currentPage === 0;
        const isLast = currentPage >= totalPages - 1;

        prevBtn.classList.toggle('is-disabled', isFirst);
        nextBtn.classList.toggle('is-disabled', isLast);
        prevBtn.disabled = isFirst;
        nextBtn.disabled = isLast;
      }

      function updateSlider() {
        const perView = getPerView();
        const gap = getGap();
        const cardWidth = getCardWidth();
        const totalPages = getTotalPages();

        if (currentPage < 0) currentPage = 0;
        if (currentPage > totalPages - 1) currentPage = totalPages - 1;

        const moveX = currentPage * perView * (cardWidth + gap);

        track.style.transform = 'translate3d(-' + moveX + 'px, 0, 0)';
        updateButtons();
      }

      prevBtn.addEventListener('click', function () {
        if (currentPage <= 0) return;
        currentPage--;
        updateSlider();
      });

      nextBtn.addEventListener('click', function () {
        if (currentPage >= getTotalPages() - 1) return;
        currentPage++;
        updateSlider();
      });

      let resizeTimer = null;
      window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          updateSlider();
        }, 100);
      });

      window.addEventListener('load', updateSlider);

      updateSlider();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCaseSlider);
  } else {
    initCaseSlider();
  }
})();


// ==============================
// 院長賞状 自動横スクロール
// ==============================
(function () {
  function initDirectorAwardsMarquee() {
    const awards = document.querySelector('#director-awards');
    if (!awards) return;

    const track = awards.querySelector('.director-awards__track');
    if (!track) return;

    if (track.dataset.marqueeInitialized === 'true') return;
    track.dataset.marqueeInitialized = 'true';

    const originalItems = Array.from(
      track.querySelectorAll('.director-awards__item')
    );

    if (!originalItems.length) return;

    originalItems.forEach(function (item) {
      const clone = item.cloneNode(true);
      clone.classList.add('is-clone');
      clone.setAttribute('aria-hidden', 'true');
      clone.tabIndex = -1;

      const cloneImg = clone.querySelector('img');
      if (cloneImg) {
        cloneImg.setAttribute('aria-hidden', 'true');
      }

      track.appendChild(clone);
    });

    let position = 0;
    let originalWidth = 0;
    let isPaused = false;
    let rafId = null;
    let resizeTimer = null;

    function getGap() {
      const styles = window.getComputedStyle(track);
      return parseFloat(styles.gap || styles.columnGap || 0);
    }

    function getSpeed() {
      if (window.innerWidth <= 767) return 0.35;
      if (window.innerWidth <= 1024) return 0.45;
      return 0.6;
    }

    let speed = getSpeed();

    function calcOriginalWidth() {
      const items = Array.from(
        track.querySelectorAll('.director-awards__item:not(.is-clone)')
      );
      const gap = getGap();

      originalWidth = 0;

      items.forEach(function (item, index) {
        originalWidth += item.getBoundingClientRect().width;
        if (index < items.length - 1) {
          originalWidth += gap;
        }
      });
    }

    function pauseMarquee() {
      isPaused = true;
    }

    function resumeMarquee() {
      const hash = window.location.hash;
      const isLightboxOpen = /^#director-lightbox-\d+$/.test(hash);
      if (isLightboxOpen) return;
      isPaused = false;
    }

    function updatePosition() {
      if (!isPaused && originalWidth > 0) {
        position -= speed;

        if (Math.abs(position) >= originalWidth) {
          position = 0;
        }

        track.style.transform = 'translate3d(' + position + 'px, 0, 0)';
      }

      rafId = window.requestAnimationFrame(updatePosition);
    }

    function handleHashChange() {
      const hash = window.location.hash;
      const isLightboxOpen = /^#director-lightbox-\d+$/.test(hash);

      if (isLightboxOpen) {
        pauseMarquee();
      } else {
        resumeMarquee();
      }
    }

    awards.addEventListener('mouseenter', pauseMarquee);
    awards.addEventListener('mouseleave', resumeMarquee);

    awards.addEventListener('focusin', pauseMarquee);
    awards.addEventListener('focusout', function (e) {
      if (!awards.contains(e.relatedTarget)) {
        resumeMarquee();
      }
    });

    track.addEventListener('click', function (e) {
      const item = e.target.closest('.director-awards__item');
      if (!item) return;
      pauseMarquee();
    });

    window.addEventListener('hashchange', handleHashChange);

    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        speed = getSpeed();
        calcOriginalWidth();

        if (Math.abs(position) >= originalWidth) {
          position = 0;
        }

        track.style.transform = 'translate3d(' + position + 'px, 0, 0)';
      }, 100);
    });

    calcOriginalWidth();
    handleHashChange();

    if (rafId === null) {
      updatePosition();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDirectorAwardsMarquee);
  } else {
    initDirectorAwardsMarquee();
  }
})();


// ==============================
// アコーディオン
// ==============================
document.addEventListener('DOMContentLoaded', function () {
    const faqItems = document.querySelectorAll('#lower-faq-accordion .lower-faq-accordion__item');

    faqItems.forEach(function (item) {
        const trigger = item.querySelector('.lower-faq-accordion__trigger');

        trigger.addEventListener('click', function () {
            item.classList.toggle('is-open');
            const isOpen = item.classList.contains('is-open');
            trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    });
});

// ==============================
// 院長紹介ページ 横スクロール
// ==============================
(function () {
  function initDirectorMarquee() {
    const marquees = document.querySelectorAll('.js-director-marquee');
    if (!marquees.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    marquees.forEach(function (marquee) {
      const track = marquee.querySelector('.director-marquee__track');
      if (!track) return;

      if (track.dataset.marqueeInitialized === 'true') return;
      track.dataset.marqueeInitialized = 'true';

      const originalItems = Array.from(track.children);
      if (!originalItems.length) return;

      originalItems.forEach(function (item) {
        const clone = item.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        track.appendChild(clone);
      });

      let position = 0;
      let originalWidth = 0;
      let rafId = null;
      let isPaused = false;
      let resizeTimer = null;
      let speed = parseFloat(marquee.dataset.speed || '0.6');

      function getGap() {
        const styles = window.getComputedStyle(track);
        return parseFloat(styles.gap || styles.columnGap || 0);
      }

      function calcOriginalWidth() {
        const items = Array.from(track.children).slice(0, originalItems.length);
        const gap = getGap();
        let width = 0;

        items.forEach(function (item, index) {
          width += item.getBoundingClientRect().width;
          if (index < items.length - 1) width += gap;
        });

        originalWidth = width;
      }

      function animate() {
        if (!isPaused && originalWidth > 0) {
          position -= speed;

          if (Math.abs(position) >= originalWidth) {
            position = 0;
          }

          track.style.transform = 'translate3d(' + position + 'px, 0, 0)';
        }

        rafId = window.requestAnimationFrame(animate);
      }

      function pause() {
        isPaused = true;
      }

      function resume() {
        isPaused = false;
      }

      marquee.addEventListener('mouseenter', pause);
      marquee.addEventListener('mouseleave', resume);
      marquee.addEventListener('focusin', pause);
      marquee.addEventListener('focusout', function (e) {
        if (!marquee.contains(e.relatedTarget)) resume();
      });
      marquee.addEventListener('touchstart', pause, { passive: true });
      marquee.addEventListener('touchend', resume);

      window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          calcOriginalWidth();
          if (Math.abs(position) >= originalWidth) {
            position = 0;
          }
          track.style.transform = 'translate3d(' + position + 'px, 0, 0)';
        }, 120);
      });

      calcOriginalWidth();

      if (rafId === null) {
        animate();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDirectorMarquee);
  } else {
    initDirectorMarquee();
  }
})();

// ==============================
// 院長紹介ページ 横スクロール画像 拡大表示
// ==============================
(function () {
  function initDirectorImageModal() {
    const directorPage = document.querySelector('#director-page');
    if (!directorPage) return;

    if (document.querySelector('.director-image-modal')) return;

    const modal = document.createElement('div');
    modal.className = 'director-image-modal';
    modal.setAttribute('aria-hidden', 'true');

    modal.innerHTML = `
      <div class="director-image-modal__inner" role="dialog" aria-modal="true">
        <button type="button" class="director-image-modal__close" aria-label="閉じる">×</button>
        <img src="" alt="" class="director-image-modal__img">
      </div>
    `;

    document.body.appendChild(modal);

    const modalImg = modal.querySelector('.director-image-modal__img');
    const closeBtn = modal.querySelector('.director-image-modal__close');

    function openModal(img) {
      modalImg.src = img.currentSrc || img.src;
      modalImg.alt = img.alt || '';
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-director-modal-open');
    }

    function closeModal() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-director-modal-open');

      setTimeout(function () {
        if (!modal.classList.contains('is-open')) {
          modalImg.src = '';
          modalImg.alt = '';
        }
      }, 250);
    }

    document.addEventListener('click', function (e) {
      const img = e.target.closest('#director-page .director-marquee__item img');
      if (!img) return;

      e.preventDefault();
      e.stopPropagation();
      openModal(img);
    });

    closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        closeModal();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDirectorImageModal);
  } else {
    initDirectorImageModal();
  }
})();

// ==============================
// 院長紹介ページ 講演実績 SP版 もっと見る
// ==============================
(function () {
  function initDirectorLectureToggle() {
    const lectureList = document.querySelector('#director-lecture-list');
    const toggleBtn = document.querySelector('.js-director-lecture-toggle');

    if (!lectureList || !toggleBtn) return;

    const text = toggleBtn.querySelector('.director-lecture-more__text');
    const items = lectureList.querySelectorAll('.director-timeline__item');

    if (items.length <= 4) {
      toggleBtn.parentElement.style.display = 'none';
      return;
    }

    toggleBtn.addEventListener('click', function () {
      const isOpen = lectureList.classList.toggle('is-open');

      toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

      if (text) {
        text.textContent = isOpen ? '閉じる' : 'もっと見る';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDirectorLectureToggle);
  } else {
    initDirectorLectureToggle();
  }
})();

// Local TwentyTwenty comparison
(function () {
  function initComparison(container) {
    if (!container || container.dataset.twentytwentyReady === '1') return;

    const images = Array.prototype.filter.call(container.children, function (child) {
      return child.tagName && child.tagName.toLowerCase() === 'img';
    });

    if (images.length < 2) return;

    const before = images[0];
    const after = images[1];
    container.dataset.twentytwentyReady = '1';
    container.classList.add('twentytwenty-container');
    before.classList.add('twentytwenty-before');
    after.classList.add('twentytwenty-after');

    const overlay = document.createElement('div');
    overlay.className = 'twentytwenty-overlay';

    const handle = document.createElement('div');
    handle.className = 'twentytwenty-handle';
    handle.setAttribute('role', 'slider');
    handle.setAttribute('aria-label', '画像比較');
    handle.setAttribute('aria-valuemin', '0');
    handle.setAttribute('aria-valuemax', '100');
    handle.setAttribute('aria-valuenow', '50');
    handle.tabIndex = 0;
    handle.innerHTML = '<span class="twentytwenty-left-arrow"></span><span class="twentytwenty-right-arrow"></span>';

    container.appendChild(overlay);
    container.appendChild(handle);

    function setPosition(percent) {
      const value = Math.max(0, Math.min(100, percent));
      before.style.clipPath = 'inset(0 ' + (100 - value) + '% 0 0)';
      after.style.clipPath = 'inset(0 0 0 ' + value + '%)';
      handle.style.left = value + '%';
      handle.setAttribute('aria-valuenow', String(Math.round(value)));
    }

    function positionFromEvent(event) {
      const point = event.touches ? event.touches[0] : event;
      const rect = container.getBoundingClientRect();
      if (!rect.width) return 50;
      return ((point.clientX - rect.left) / rect.width) * 100;
    }

    let dragging = false;

    function start(event) {
      dragging = true;
      setPosition(positionFromEvent(event));
      event.preventDefault();
    }

    function move(event) {
      if (!dragging) return;
      setPosition(positionFromEvent(event));
      event.preventDefault();
    }

    function end() {
      dragging = false;
    }

    container.addEventListener('mousedown', start);
    container.addEventListener('touchstart', start, { passive: false });
    window.addEventListener('mousemove', move);
    window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('mouseup', end);
    window.addEventListener('touchend', end);

    handle.addEventListener('keydown', function (event) {
      const current = Number(handle.getAttribute('aria-valuenow')) || 50;
      if (event.key === 'ArrowLeft') {
        setPosition(current - 5);
        event.preventDefault();
      }
      if (event.key === 'ArrowRight') {
        setPosition(current + 5);
        event.preventDefault();
      }
    });

    setPosition(50);
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.twentytwenty').forEach(initComparison);
  });
})();
