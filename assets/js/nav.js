(function () {
    var nav = document.querySelector('.nav-right');
    var indicator = nav && nav.querySelector('.nav-indicator');
    if (!indicator) {
        return;
    }

    var links = Array.prototype.slice.call(nav.querySelectorAll('.underline'));

    nav.classList.add('js-nav');

    function activeLink() {
        return nav.querySelector('.underline.active');
    }

    function moveTo(link) {
        if (!link) {
            indicator.style.width = '0';
            return;
        }
        var label = link.querySelector('h2') || link;
        var navRect = nav.getBoundingClientRect();
        var labelRect = label.getBoundingClientRect();
        indicator.style.left = (labelRect.left - navRect.left + nav.scrollLeft) + 'px';
        indicator.style.top = (labelRect.bottom - navRect.top + nav.scrollTop) + 'px';
        indicator.style.width = labelRect.width + 'px';
    }

    function revealActive() {
        var link = activeLink();
        if (link) {
            nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
        }
    }

    function placeWithoutAnimation() {
        indicator.classList.remove('is-animated');
        moveTo(activeLink());
        void indicator.offsetWidth;
        indicator.classList.add('is-animated');
    }

    function select(link) {
        if (link === activeLink()) {
            return;
        }
        links.forEach(function (l) { l.classList.toggle('active', l === link); });
        moveTo(link);
    }

    revealActive();
    placeWithoutAnimation();

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
            revealActive();
            placeWithoutAnimation();
        });
    }

    window.addEventListener('resize', placeWithoutAnimation);

    window.addEventListener('pageshow', function (event) {
        if (event.persisted) {
            revealActive();
            placeWithoutAnimation();
        }
    });

    document.addEventListener('site:navigate', function (event) {
        var link = event.detail.link;
        if (link && links.indexOf(link) !== -1) {
            select(link);
        }
    });

    document.addEventListener('site:pageload', function (event) {
        var href = event.detail.activeHref;
        select(links.filter(function (l) { return l.getAttribute('href') === href; })[0] || null);
        revealActive();
    });
})();
