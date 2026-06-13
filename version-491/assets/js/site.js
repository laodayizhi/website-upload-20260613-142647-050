(function () {
  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function normalize(value) {
    return String(value || '').trim().toLowerCase();
  }

  function initNavigation() {
    var toggle = qs('[data-nav-toggle]');
    var panel = qs('[data-nav-panel]');

    if (!toggle || !panel) {
      return;
    }

    toggle.addEventListener('click', function () {
      panel.classList.toggle('is-open');
    });
  }

  function initHero() {
    var hero = qs('[data-hero]');

    if (!hero) {
      return;
    }

    var slides = qsa('[data-hero-slide]', hero);
    var dots = qsa('[data-hero-dot]', hero);
    var current = 0;
    var timer = null;

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === current);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
      }
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(Number(dot.getAttribute('data-hero-dot') || 0));
        start();
      });
    });

    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);

    if (slides.length > 1) {
      start();
    }
  }

  function initSearchForms() {
    qsa('[data-site-search-form]').forEach(function (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var input = qs('input[name="q"]', form);
        var target = form.getAttribute('data-search-target') || 'search.html';
        var keyword = input ? input.value.trim() : '';
        window.location.href = target + (keyword ? '?q=' + encodeURIComponent(keyword) : '');
      });
    });
  }

  function buildOptions(select, values) {
    if (!select) {
      return;
    }

    var existing = select.value;
    values.forEach(function (value) {
      if (!value) {
        return;
      }
      var option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
    select.value = existing;
  }

  function initFilters() {
    var scope = qs('[data-filter-scope]');
    var grid = qs('[data-movie-grid]');

    if (!scope || !grid) {
      return;
    }

    var input = qs('[data-filter-input]', scope);
    var yearSelect = qs('[data-year-filter]', scope);
    var typeSelect = qs('[data-type-filter]', scope);
    var sortSelect = qs('[data-sort-filter]', scope);
    var count = qs('[data-filter-count]', scope);
    var cards = qsa('[data-title]', grid);

    var years = Array.from(new Set(cards.map(function (card) {
      return card.getAttribute('data-year') || '';
    }).filter(Boolean))).sort(function (a, b) {
      return Number(b) - Number(a);
    });

    var types = Array.from(new Set(cards.map(function (card) {
      return card.getAttribute('data-type') || '';
    }).filter(Boolean))).sort();

    buildOptions(yearSelect, years);
    buildOptions(typeSelect, types);

    function matches(card) {
      var keyword = normalize(input ? input.value : '');
      var year = yearSelect ? yearSelect.value : '';
      var type = typeSelect ? typeSelect.value : '';
      var haystack = normalize([
        card.getAttribute('data-title'),
        card.getAttribute('data-year'),
        card.getAttribute('data-type'),
        card.getAttribute('data-region'),
        card.getAttribute('data-genre')
      ].join(' '));

      if (keyword && haystack.indexOf(keyword) === -1) {
        return false;
      }
      if (year && card.getAttribute('data-year') !== year) {
        return false;
      }
      if (type && card.getAttribute('data-type') !== type) {
        return false;
      }
      return true;
    }

    function sortCards() {
      var mode = sortSelect ? sortSelect.value : 'score';
      var sorted = cards.slice().sort(function (a, b) {
        if (mode === 'year') {
          return Number(b.getAttribute('data-year') || 0) - Number(a.getAttribute('data-year') || 0);
        }
        if (mode === 'title') {
          return String(a.getAttribute('data-title') || '').localeCompare(String(b.getAttribute('data-title') || ''), 'zh-Hans-CN');
        }
        return Number(b.getAttribute('data-score') || 0) - Number(a.getAttribute('data-score') || 0);
      });

      sorted.forEach(function (card) {
        grid.appendChild(card);
      });
      cards = sorted;
    }

    function applyFilter() {
      var visible = 0;
      sortCards();
      cards.forEach(function (card) {
        var isVisible = matches(card);
        card.classList.toggle('is-hidden', !isVisible);
        if (isVisible) {
          visible += 1;
        }
      });
      if (count) {
        count.textContent = visible;
      }
    }

    [input, yearSelect, typeSelect, sortSelect].forEach(function (control) {
      if (control) {
        control.addEventListener('input', applyFilter);
        control.addEventListener('change', applyFilter);
      }
    });

    applyFilter();
  }

  function movieCard(item) {
    var tags = (item.tags || []).slice(0, 3).map(function (tag) {
      return '<span>' + escapeHtml(tag) + '</span>';
    }).join('');

    return [
      '<article class="movie-card">',
      '  <a class="movie-poster-link" href="' + escapeAttribute(item.url) + '">',
      '    <div class="poster-box poster-portrait" data-title="' + escapeAttribute(item.title) + '">',
      '      <img class="poster-image" src="' + escapeAttribute(item.poster) + '" alt="' + escapeAttribute(item.title) + '" loading="lazy" onerror="this.classList.add(\'is-missing\'); this.parentElement.classList.add(\'poster-missing\');">',
      '    </div>',
      '    <span class="play-badge">播放</span>',
      '  </a>',
      '  <div class="movie-card-body">',
      '    <div class="movie-meta-line"><span>' + escapeHtml(item.year) + '</span><span>' + escapeHtml(item.type) + '</span></div>',
      '    <h3><a href="' + escapeAttribute(item.url) + '">' + escapeHtml(item.title) + '</a></h3>',
      '    <p class="movie-one-line">' + escapeHtml(item.oneLine || '') + '</p>',
      '    <div class="tag-list">' + tags + '</div>',
      '    <div class="card-actions"><a class="text-link" href="' + escapeAttribute(item.url) + '">进入详情</a></div>',
      '  </div>',
      '</article>'
    ].join('');
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttribute(value) {
    return escapeHtml(value);
  }

  function initSearchPage() {
    var form = qs('[data-search-page-form]');
    var results = qs('[data-search-results]');
    var status = qs('[data-search-status]');

    if (!form || !results || !status) {
      return;
    }

    var input = qs('input[name="q"]', form);
    var params = new URLSearchParams(window.location.search);
    var initial = params.get('q') || '';
    var data = window.MOVIE_DATA || [];

    input.value = initial;

    function runSearch() {
      var keyword = normalize(input.value);
      var matched = data;

      if (keyword) {
        matched = data.filter(function (item) {
          return normalize([
            item.title,
            item.year,
            item.region,
            item.type,
            item.genre,
            (item.tags || []).join(' '),
            item.oneLine
          ].join(' ')).indexOf(keyword) !== -1;
        });
      }

      matched = matched.slice().sort(function (a, b) {
        return Number(b.score || 0) - Number(a.score || 0);
      }).slice(0, 120);

      status.textContent = keyword
        ? '找到 ' + matched.length + ' 条相关影片，当前最多展示 120 条结果。'
        : '当前展示热播影片，输入关键词可搜索完整片库。';
      results.innerHTML = matched.map(movieCard).join('');
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var keyword = input.value.trim();
      var url = keyword ? 'search.html?q=' + encodeURIComponent(keyword) : 'search.html';
      window.history.replaceState(null, '', url);
      runSearch();
    });

    input.addEventListener('input', runSearch);
    runSearch();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNavigation();
    initHero();
    initSearchForms();
    initFilters();
    initSearchPage();
  });
})();
