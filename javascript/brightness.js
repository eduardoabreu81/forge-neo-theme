// Forge Neo Theme — UI and image preview brightness, applied live from opts
// (Settings → Forge Neo Theme, or the Quicksettings bar).
//
// UI brightness re-tints the theme's own surface palette (--fnt-base*, --fnt-surface*, ...)
// instead of filtering the page: a CSS filter on an ancestor breaks Gradio's dropdown
// positioning and would also change the images. Text and accent colors are left alone.
(function () {
    'use strict';

    const SURFACE_VARS = [
        '--fnt-mantle',
        '--fnt-base0', '--fnt-base1', '--fnt-base2',
        '--fnt-surface0', '--fnt-surface1', '--fnt-surface2',
        '--fnt-overlay0', '--fnt-overlay1', '--fnt-overlay2',
    ];
    const IMAGE_STYLE_ID = 'fnt-image-brightness';
    const IMAGE_SELECTORS = [
        '[id$="_gallery_container"] img',
        '#lightboxModal #modalImage',
        '#pnginfo_image img',
    ].join(',\n');

    function percent(key) {
        const value = parseFloat(typeof opts !== 'undefined' ? opts[key] : NaN);
        if (!isFinite(value)) return 100;
        return Math.min(150, Math.max(50, value));
    }

    function parseColor(text) {
        text = (text || '').trim();
        let m = text.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
        if (m) {
            let hex = m[1];
            if (hex.length === 3) hex = hex.replace(/./g, (c) => c + c);
            return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
        }
        m = text.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
        if (m) return [m[1], m[2], m[3]].map(Number);
        return null;
    }

    // 100% = unchanged. Below: scale toward black. Above: mix toward white (up to 25% at 150%).
    function adjust(rgb, pct) {
        const f = pct / 100;
        const out = f <= 1
            ? rgb.map((c) => c * f)
            : rgb.map((c) => c + (255 - c) * (f - 1) * 0.5);
        return `rgb(${out.map((c) => Math.round(Math.min(255, Math.max(0, c)))).join(', ')})`;
    }

    function applyUiBrightness() {
        const root = document.documentElement;
        const pct = percent('fnt_ui_brightness');

        // Drop our overrides first so the computed values are the flavor's originals.
        SURFACE_VARS.forEach((name) => root.style.removeProperty(name));
        if (pct === 100) return;

        const computed = getComputedStyle(root);
        SURFACE_VARS.forEach((name) => {
            const rgb = parseColor(computed.getPropertyValue(name));
            if (rgb) root.style.setProperty(name, adjust(rgb, pct));
        });
    }

    function applyImageBrightness() {
        const pct = percent('fnt_image_brightness');
        let style = document.getElementById(IMAGE_STYLE_ID);

        if (pct === 100) {
            if (style) style.remove();
            return;
        }
        if (!style) {
            style = document.createElement('style');
            style.id = IMAGE_STYLE_ID;
            document.head.appendChild(style);
        }
        style.textContent = `${IMAGE_SELECTORS} {\n  filter: brightness(${pct / 100});\n}`;
    }

    onOptionsChanged(function () {
        applyUiBrightness();
        applyImageBrightness();
    });
})();
