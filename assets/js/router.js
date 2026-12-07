// Swaps <main> instead of reloading; emits site:navigate and site:pageload (see CLAUDE.md).
(function () {
    var scrollPositions = {};
    var currentEntry = (history.state && history.state.id) || newEntryId();
    var requestedPath = location.pathname;
    var latestNavigation = 0;
    var inFlight = null;

    history.scrollRestoration = 'manual';
    history.replaceState({ id: currentEntry }, '');

    function newEntryId() {
        return Date.now().toString(36) + Math.random().toString(36).slice(2);
    }

    function emit(name, detail) {
        document.dispatchEvent(new CustomEvent(name, { detail: detail }));
    }

    function activeHrefIn(doc) {
        var link = doc.querySelector('.nav-right .underline.active');
        return link ? link.getAttribute('href') : null;
    }

    function pageStyles(doc) {
        return Array.prototype.map.call(doc.querySelectorAll('link[data-page-style]'), function (link) {
            return link.getAttribute('href');
        });
    }

    // New sheets load disabled (media="not all") so they can't restyle the outgoing page early.
    function prepareStyles(hrefs) {
        var current = Array.prototype.slice.call(document.querySelectorAll('link[data-page-style]:not([media])'));
        var unchanged = current.length === hrefs.length && current.every(function (link, i) {
            return link.getAttribute('href') === hrefs[i];
        });
        if (unchanged) {
            return Promise.resolve({ activate: function () {}, discard: function () {} });
        }
        var incoming = hrefs.map(function (href) {
            var link = document.createElement('link');
            link.rel = 'stylesheet';
            link.media = 'not all';
            link.href = href;
            link.setAttribute('data-page-style', '');
            return link;
        });
        return Promise.all(incoming.map(function (link) {
            return new Promise(function (resolve) {
                link.onload = link.onerror = resolve;
                document.head.appendChild(link);
            });
        })).then(function () {
            return {
                activate: function () {
                    incoming.forEach(function (link) { link.removeAttribute('media'); });
                    current.forEach(function (link) { link.remove(); });
                },
                discard: function () {
                    incoming.forEach(function (link) { link.remove(); });
                }
            };
        });
    }

    function scrollAfterSwap(url, savedY) {
        var target = url.hash && document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (target) {
            target.scrollIntoView();
        } else {
            window.scrollTo(0, savedY || 0);
        }
    }

    function navigate(href, options) {
        var url = new URL(href, location.href);
        var navigation = ++latestNavigation;
        requestedPath = url.pathname;
        if (inFlight) {
            inFlight.abort();
        }
        inFlight = new AbortController();
        emit('site:navigate', { url: url.href, link: options.link || null });

        fetch(url.href, { signal: inFlight.signal, credentials: 'same-origin' })
            .then(function (response) {
                var type = response.headers.get('content-type') || '';
                if (!response.ok || type.indexOf('text/html') === -1) {
                    throw new Error('not a page');
                }
                return response.text();
            })
            .then(function (html) {
                var doc = new DOMParser().parseFromString(html, 'text/html');
                var newMain = doc.querySelector('main');
                if (!newMain) {
                    throw new Error('no main');
                }
                return prepareStyles(pageStyles(doc)).then(function (styles) {
                    if (navigation !== latestNavigation) {
                        styles.discard();
                        return;
                    }
                    if (options.push && url.href !== location.href) {
                        scrollPositions[currentEntry] = window.scrollY;
                        currentEntry = newEntryId();
                        history.pushState({ id: currentEntry }, '', url.href);
                    }
                    document.title = doc.title;
                    newMain.setAttribute('tabindex', '-1');
                    styles.activate();
                    document.querySelector('main').replaceWith(document.adoptNode(newMain));
                    inFlight = null;
                    scrollAfterSwap(url, options.restoreY);
                    newMain.focus({ preventScroll: true });
                    emit('site:pageload', { activeHref: activeHrefIn(doc) });
                });
            })
            .catch(function (error) {
                if (error.name !== 'AbortError' && navigation === latestNavigation) {
                    location.href = url.href;
                }
            });
    }

    document.addEventListener('click', function (event) {
        var link = event.target.closest('a[href]');
        if (!link || event.defaultPrevented || event.button !== 0 ||
            event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
            (link.target && link.target !== '_self') || link.hasAttribute('download')) {
            return;
        }
        var url = new URL(link.href, location.href);
        if (url.origin !== location.origin || url.pathname.slice(-1) !== '/') {
            return;
        }
        if (url.pathname === requestedPath && url.search === location.search) {
            if (!url.hash) {
                event.preventDefault();
                var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
            }
            return;
        }
        event.preventDefault();
        navigate(url.href, { push: true, link: link });
    });

    window.addEventListener('popstate', function (event) {
        if (location.pathname === requestedPath) {
            return;
        }
        scrollPositions[currentEntry] = window.scrollY;
        currentEntry = (event.state && event.state.id) || newEntryId();
        navigate(location.href, { push: false, restoreY: scrollPositions[currentEntry] });
    });

    document.addEventListener('DOMContentLoaded', function () {
        emit('site:pageload', { activeHref: activeHrefIn(document) });
    });
})();
