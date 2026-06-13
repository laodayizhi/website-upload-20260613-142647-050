(function () {
    var mobileButton = document.querySelector(".menu-toggle");
    var mobileMenu = document.querySelector(".mobile-menu");

    if (mobileButton && mobileMenu) {
        mobileButton.addEventListener("click", function () {
            var expanded = mobileButton.getAttribute("aria-expanded") === "true";
            mobileButton.setAttribute("aria-expanded", String(!expanded));
            mobileMenu.classList.toggle("open");
        });
    }

    var hero = document.querySelector("[data-hero]");
    if (hero) {
        var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-slide"));
        var dots = Array.prototype.slice.call(hero.querySelectorAll(".hero-dot"));
        var current = 0;
        var timer = null;

        var showSlide = function (next) {
            if (!slides.length) {
                return;
            }
            current = (next + slides.length) % slides.length;
            slides.forEach(function (slide, index) {
                slide.classList.toggle("active", index === current);
            });
            dots.forEach(function (dot, index) {
                dot.classList.toggle("active", index === current);
            });
        };

        var run = function () {
            window.clearInterval(timer);
            timer = window.setInterval(function () {
                showSlide(current + 1);
            }, 5200);
        };

        dots.forEach(function (dot) {
            dot.addEventListener("click", function () {
                showSlide(Number(dot.getAttribute("data-hero-dot")) || 0);
                run();
            });
        });

        run();
    }

    var searchInput = document.querySelector("[data-search]");
    var filters = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
    var cards = Array.prototype.slice.call(document.querySelectorAll(".movie-card"));
    var empty = document.querySelector(".filter-empty");

    if (searchInput || filters.length) {
        var applyFilters = function () {
            var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
            var values = {};
            filters.forEach(function (item) {
                values[item.getAttribute("data-filter")] = item.value;
            });

            var visible = 0;
            cards.forEach(function (card) {
                var haystack = [
                    card.getAttribute("data-title") || "",
                    card.getAttribute("data-year") || "",
                    card.getAttribute("data-type") || "",
                    card.getAttribute("data-region") || "",
                    card.getAttribute("data-tags") || ""
                ].join(" ").toLowerCase();

                var matched = true;
                if (query && haystack.indexOf(query) === -1) {
                    matched = false;
                }
                Object.keys(values).forEach(function (key) {
                    if (values[key] && (card.getAttribute("data-" + key) || "") !== values[key]) {
                        matched = false;
                    }
                });

                card.style.display = matched ? "" : "none";
                if (matched) {
                    visible += 1;
                }
            });

            if (empty) {
                empty.classList.toggle("show", visible === 0);
            }
        };

        if (searchInput) {
            searchInput.addEventListener("input", applyFilters);
        }
        filters.forEach(function (item) {
            item.addEventListener("change", applyFilters);
        });
    }

    window.setupMoviePlayer = function (playerId, source) {
        var player = document.getElementById(playerId);
        if (!player) {
            return;
        }

        var video = player.querySelector("video");
        var overlay = player.querySelector(".player-overlay");
        var hlsInstance = null;
        var attached = false;

        var attach = function () {
            if (attached || !video) {
                return;
            }
            attached = true;

            if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = source;
                return;
            }

            if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hlsInstance.loadSource(source);
                hlsInstance.attachMedia(video);
                return;
            }

            video.src = source;
        };

        var play = function () {
            attach();
            if (overlay) {
                overlay.classList.add("is-hidden");
            }
            var promise = video.play();
            if (promise && typeof promise.catch === "function") {
                promise.catch(function () {});
            }
        };

        if (overlay) {
            overlay.addEventListener("click", play);
        }

        video.addEventListener("click", function () {
            if (video.paused) {
                play();
            }
        });

        video.addEventListener("play", function () {
            if (overlay) {
                overlay.classList.add("is-hidden");
            }
        });

        window.addEventListener("beforeunload", function () {
            if (hlsInstance) {
                hlsInstance.destroy();
            }
        });
    };
})();
