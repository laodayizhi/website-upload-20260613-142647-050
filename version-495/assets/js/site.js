(function () {
  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  var toggle = qs('[data-mobile-toggle]');
  var panel = qs('[data-mobile-panel]');

  if (toggle && panel) {
    toggle.addEventListener('click', function () {
      var open = panel.classList.toggle('is-open');
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  qsa('[data-search-form]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var input = qs('input', form);
      var value = input ? input.value.trim() : '';
      var target = 'search.html';
      window.location.href = value ? target + '?q=' + encodeURIComponent(value) : target;
    });
  });

  var slides = qsa('[data-hero-slide]');
  var dots = qsa('[data-hero-dot]');
  var active = 0;

  function showSlide(index) {
    if (!slides.length) {
      return;
    }
    active = (index + slides.length) % slides.length;
    slides.forEach(function (slide, slideIndex) {
      slide.classList.toggle('is-active', slideIndex === active);
    });
    dots.forEach(function (dot, dotIndex) {
      dot.classList.toggle('is-active', dotIndex === active);
    });
  }

  dots.forEach(function (dot, index) {
    dot.addEventListener('click', function () {
      showSlide(index);
    });
  });

  if (slides.length > 1) {
    showSlide(0);
    window.setInterval(function () {
      showSlide(active + 1);
    }, 5200);
  }

  var params = new URLSearchParams(window.location.search);
  var initialQuery = params.get('q') || '';
  var filterInput = qs('[data-filter-input]');
  var cards = qsa('[data-filter-card]');
  var resultText = qs('[data-filter-result]');

  function applyFilter() {
    if (!filterInput || !cards.length) {
      return;
    }
    var value = filterInput.value.trim().toLowerCase();
    var count = 0;
    cards.forEach(function (card) {
      var matched = !value || card.textContent.toLowerCase().indexOf(value) !== -1;
      card.style.display = matched ? '' : 'none';
      if (matched) {
        count += 1;
      }
    });
    if (resultText) {
      resultText.textContent = count + ' 部影片';
    }
  }

  if (filterInput) {
    if (initialQuery) {
      filterInput.value = initialQuery;
    }
    filterInput.addEventListener('input', applyFilter);
    applyFilter();
  }
})();
