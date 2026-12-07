(function () {
    var PDFJS_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/';
    var pdfjsReady = null;

    function loadPdfjs() {
        if (!pdfjsReady) {
            pdfjsReady = new Promise(function (resolve, reject) {
                var script = document.createElement('script');
                script.src = PDFJS_BASE + 'pdf.min.js';
                script.onload = function () {
                    pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_BASE + 'pdf.worker.min.js';
                    resolve(pdfjsLib);
                };
                script.onerror = function () {
                    pdfjsReady = null;
                    reject(new Error('pdf.js failed to load'));
                };
                document.head.appendChild(script);
            });
        }
        return pdfjsReady;
    }

    function showFallbackIcon(canvas) {
        var icon = document.createElement('i');
        icon.className = 'fa fa-file-pdf-o doc-thumb-icon';
        canvas.replaceWith(icon);
    }

    function render(pdfjs, canvas) {
        return pdfjs.getDocument(canvas.getAttribute('data-pdf-thumb')).promise
            .then(function (pdf) { return pdf.getPage(1); })
            .then(function (page) {
                var scale = canvas.parentElement.clientWidth / page.getViewport({ scale: 1 }).width;
                var viewport = page.getViewport({ scale: scale });
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                return page.render({ canvasContext: canvas.getContext('2d'), viewport: viewport }).promise;
            });
    }

    document.addEventListener('site:pageload', function () {
        var canvases = document.querySelectorAll('main canvas[data-pdf-thumb]');
        if (!canvases.length) {
            return;
        }
        loadPdfjs().then(function (pdfjs) {
            canvases.forEach(function (canvas) {
                render(pdfjs, canvas).catch(function () { showFallbackIcon(canvas); });
            });
        }, function () {
            canvases.forEach(showFallbackIcon);
        });
    });
})();
