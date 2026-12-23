// ==UserScript==
// @name               YouTube Minimal Plus
// @name:en            YouTube Minimal Plus
// @description        Enjoy a clean, distraction-free YouTube with a minimal homepage, hidden Shorts, recommendations, AI clutter, and more
// @description:en     Enjoy a clean, distraction-free YouTube with a minimal homepage, hidden Shorts, recommendations, AI clutter, and more
// @version            2.1.1
// @run-at             document-body
// @inject-into        content
// @match              https://www.youtube.com/*
// @exclude            https://*.youtube.com/live_chat*
// @exclude            https://*.youtube.com/embed*
// @exclude            https://*.youtube.com/tv*
// @icon               https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @grant              GM.getValue
// @grant              GM.setValue
// @grant              GM.xmlHttpRequest
// @grant              GM_xmlhttpRequest
// @connect            www.youtube.com
// @connect            suggestqueries-clients6.youtube.com
// @updateURL          https://github.com/fznhq/userscript-collection/raw/main/Youtube_Minimal_Plus.user.js
// @downloadURL        https://github.com/fznhq/userscript-collection/raw/main/Youtube_Minimal_Plus.user.js
// @author             Vishwamz (https://github.com/Vishwamz)
// @collaborator       Fznhq
// @namespace          https://github.com/fznhq
// @homepageURL        https://github.com/fznhq/userscript-collection
// @homepage           https://github.com/fznhq/userscript-collection
// @compatible         firefox
// @compatible         chrome
// @compatible         safari
// @compatible         opera
// @compatible         edge
// @license            GNU GPLv3
// ==/UserScript==

(async function () {
    "use strict";

    if (
        typeof GM === "undefined" ||
        typeof GM.getValue !== "function" ||
        typeof GM.setValue !== "function"
    ) {
        throw new Error(
            "[YouTube Minimal Plus] requires GM.getValue and GM.setValue support."
        );
    }

    const html = document.documentElement;
    const body = document.body;

    let popup = false;
    let isHome = false;
    let hideSuggestions = () => {};

    /**
     * @typedef {object} Option
     * @property {string} key
     * @property {string | SVGElement} [icon]
     * @property {string} label
     * @property {boolean} value
     * @property {() => void} [onUpdate]
     * @property {Record<string, Option>} [sub]
     */

    /**
     * Options must be changed via popup menu,
     * just press (b) to open the menu
     */
    const subIcon = `{"svg":{"clip-rule":"evenodd","fill-rule":"evenodd","stroke-linejoin":"round","stroke-miterlimit":"2"},"path":{"d":"M10.211 7.155A.75.75 0 0 0 9 7.747v8.501a.75.75 0 0 0 1.212.591l5.498-4.258a.746.746 0 0 0-.001-1.183zm.289 7.563V9.272l3.522 2.719z","fill-rule":"nonzero"}}`;
    const options = {
        minimal_homepage: {
            icon: `{"path":{"d":"M12 3 2 12h3v9h6v-6h2v6h6v-9h3L12 3zm5 16h-2v-6H9v6H7v-7.81l5-4.5 5 4.5V19z"}}`,
            label: "Minimal Homepage;", // Remove ";" to set your own label.
            value: true,
            onUpdate() {
                applyStyles();
            },
            sub: {
                search_suggestions: {
                    label: "Search Suggestions;", // Remove ";" to set your own label.
                    value: true,
                    onUpdate() {
                        if (!this.value) hideSuggestions();
                    },
                },
                quick_links: {
                    label: "Quick Links;", // Remove ";" to set your own label.
                    value: true,
                    onUpdate() {
                        applyStyles();
                    },
                },
            },
        },
        hide_shorts: {
            icon: `{"path":{"d":"M17.77 10.32l-1.2-.5L18 9.06a3.74 3.74 0 0 0-2.5-6.69 3.7 3.7 0 0 0-1.86.5L6 6.94a3.74 3.74 0 0 0 .23 6.74l1.2.5L6 14.94a3.74 3.74 0 0 0 4.36 6.19L18 17.06a3.74 3.74 0 0 0-.23-6.74zM10 14.65v-5.3L15 12l-5 2.65z"}}`,
            label: "Hide Shorts;", // Remove ";" to set your own label.
            value: true,
            onUpdate() {
                applyStyles();
            },
        },
        hide_related: {
            icon: `{"path":{"d":"M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H8V4h12v12zM12 5.5v9l6-4.5-6-4.5z"}}`,
            label: "Hide Recommended Videos;", // Remove ";" to set your own label.
            value: true,
            onUpdate() {
                applyStyles();
            },
        },
        hide_comments: {
            icon: `{"path":{"d":"M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12zM7 9h10v2H7V9zm0-3h10v2H7V6zm0 6h7v2H7v-2z"}}`,
            label: "Hide Comments;", // Remove ";" to set your own label.
            value: true,
            onUpdate() {
                applyStyles();
            },
        },
        hide_sidebar: {
            icon: `{"path":{"d":"M21 3H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM8 19H3V5h5v14zm13 0H10V5h11v14z"}}`,
            label: "Hide Sidebar;", // Remove ";" to set your own label.
            value: true,
            onUpdate() {
                applyStyles();
            },
        },
        hide_top_bar_buttons: {
            icon: `{"path":{"d":"M3 5v14h18V5H3zm16 2v2H5V7h14zM5 17v-6h14v6H5zm10-9h2V6h-2v2zm-3 0h2V6h-2v2z"}}`,
            label: "Hide Top Bar Buttons;", // Remove ";" to set your own label.
            value: true,
            onUpdate() {
                applyStyles();
            },
        },
        hide_clutter: {
            icon: `{"path":{"d":"M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z"}}`,
            label: "Hide AI & Promos;", // Remove ";" to set your own label.
            value: true,
            onUpdate() {
                applyStyles();
            },
        },
    };

    const quickLinks = [
        {
            label: "Subscriptions",
            href: "/feed/subscriptions",
            path: "M4 6h16v2H4zm2-4h12v2H6zm14 8H4c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2v-8c0-1.1-.9-2-2-2zm0 10H4v-8h16v8zm-10-7.27L16 16l-6 3.27v-6.54z",
        },
        {
            label: "Watch Later",
            href: "/playlist?list=WL",
            path: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z",
        },
        {
            label: "Playlists",
            href: "/feed/playlists",
            path: "M3 10h11v2H3v-2zm0-4h11v2H3V6zm0 8h7v2H3v-2zm13-1v8l6-4-6-4z",
        },
        {
            label: "History",
            href: "/feed/history",
            path: "M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6a7 7 0 1 1 2.05 4.95l-1.42 1.42A9 9 0 1 0 13 3zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z",
        },
    ];

    /**
     * @param {string} name
     * @param {Record<string, string | number | boolean>} [attributes]
     * @param {Node[]} [append]
     * @returns {SVGElement}
     */
    function createNS(name, attributes = {}, append = []) {
        const el = document.createElementNS("http://www.w3.org/2000/svg", name);
        for (const k in attributes) el.setAttributeNS(null, k, attributes[k]);
        return (el.append(...append), el);
    }

    /**
     * @param {Option} option
     * @param {boolean} value
     * @returns {boolean}
     */
    function saveOption(option, value) {
        GM.setValue(option.key, value);
        return (option.value = value);
    }

    /**
     * @param {Option} option
     * @param {string} name
     * @param {string} [subName]
     * @returns {Promise<boolean>}
     */
    async function readOptionValue(option, name, subName) {
        if (name === "hide_related" && !subName) {
            const saved = await GM.getValue(option.key);
            if (saved !== undefined) return saved;
            return GM.getValue("hide_secondary", option.value);
        }
        return GM.getValue(option.key, option.value);
    }

    /**
     * @param {string} name
     * @param {string} [subName]
     * @returns {Promise<void>}
     */
    async function loadOption(name, subName) {
        const key = subName ? `${name}_sub_${subName}` : name;
        const keyLabel = `label_${key}`;

        /** @type {Option} */
        const option = subName ? options[name].sub[subName] : options[name];
        option.key = key;
        option.value = await readOptionValue(option, name, subName);

        let label = option.label;
        if (label.endsWith(";")) label = await GM.getValue(keyLabel, label);
        else GM.setValue(keyLabel, label);
        option.label = label.replace(/;$/, "");

        const icon = JSON.parse(option.icon || subIcon);
        const svgAttrs = {
            viewBox: "0 0 24 24",
            width: "24",
            height: "24",
            ...icon.svg,
        };
        option.icon = createNS("svg", svgAttrs, [createNS("path", icon.path)]);
    }

    for (const name in options) {
        await loadOption(name);
        for (const subName in options[name].sub) {
            await loadOption(name, subName);
        }
    }

    const uniqueNumber = Date.now() + Math.round(Math.random() * 1e13);
    const uniqueChar = "u" + uniqueNumber.toString(16);
    const customClasses = {
        "ytc-popup-container": "p" + uniqueChar,
        "ytc-menu": "m" + uniqueChar,
        "ytc-home": "h" + uniqueChar,
    };

    /**
     * @param {string} value
     * @returns {string}
     */
    function applyCustomClasses(value) {
        for (const name in customClasses) {
            value = value.replace(
                new RegExp(name, "g"),
                customClasses[name]
            );
        }
        return value;
    }

    /**
     * @param {string} className
     * @param {Node[]} [append]
     * @returns {HTMLDivElement}
     */
    function createDiv(className, append = []) {
        const el = document.createElement("div");
        const mapped = applyCustomClasses(className);
        el.className =
            mapped[0] === " "
                ? mapped.trim()
                : "ytp-menuitem" + (mapped ? "-" + mapped : "");
        return (el.append(...append), el);
    }

    /**
     * @param {string} tag
     * @param {Record<string, string | boolean>} [attributes]
     * @param {Node[]} [append]
     * @returns {HTMLElement}
     */
    function createEl(tag, attributes = {}, append = []) {
        const el = document.createElement(tag);
        for (const key in attributes) {
            const value = attributes[key];
            if (value === false) continue;
            if (key === "class") {
                el.className = applyCustomClasses(String(value));
            } else if (value === true) {
                el.setAttribute(key, "");
            } else {
                el.setAttribute(key, value);
            }
        }
        return (el.append(...append), el);
    }

    /**
     * @param {KeyboardEvent} [ev]
     * @returns {boolean}
     */
    function isActiveEditable(ev) {
        const targets = [document.activeElement, ev?.composedPath?.()[0]];
        return targets.some(
            (el) =>
                !!el &&
                (el.tagName === "TEXTAREA" ||
                    el.tagName === "INPUT" ||
                    el.tagName === "SELECT" ||
                    el.isContentEditable)
        );
    }

    const attrName = "ytmp-" + uniqueChar;
    const attr = {
        is_home: "is-home",
        minimal_home: "minimal-home",
        quick_links: "quick-links",
        hide_shorts: "hide-shorts",
        hide_related: "hide-related",
        hide_comments: "hide-comments",
        hide_sidebar: "hide-sidebar",
        hide_top_bar: "hide-top-bar",
        hide_clutter: "hide-clutter",
    };

    const style = (document.head || html).appendChild(
        document.createElement("style")
    );
    style.textContent = /*css*/ `
        /* Popup menu — matches YouTube Theater Plus */
        .ytc-popup-container {
            position: fixed;
            inset: 0;
            z-index: 9000;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .ytc-menu.ytp-panel-menu {
            background: var(--yt-sys-color-baseline--base-background, var(--yt-spec-base-background, #0f0f0f));
            width: 400px;
            max-width: calc(100vw - 24px);
            font-size: 120%;
            padding: 10px;
            box-sizing: border-box;
            color: var(--yt-sys-color-baseline--text-primary, var(--yt-spec-text-primary, #f1f1f1)) !important;
            fill: currentColor !important;
        }

        .ytc-menu .ytp-menuitem-label .ytp-menuitem-icon {
            display: inline-block;
            vertical-align: middle;
            padding: 0 10px 0 0;
            margin-left: -10px;
        }

        .ytc-menu .ytp-menuitem-toggle-checkbox::after {
            background: #fff !important;
        }

        .ytc-menu [aria-checked=false] .ytp-menuitem-toggle-checkbox {
            background: #5b5b5b !important;
        }

        /* Zero-specificity fallback before YouTube's www-player.css loads */
        :where(.ytc-menu) {
            display: table;
            font-family: "Roboto", "Arial", sans-serif;
            line-height: normal;
        }

        :where(.ytc-menu .ytp-menuitem) {
            display: table-row;
            height: 40px;
            cursor: pointer;
            user-select: none;
        }

        :where(.ytc-menu .ytp-menuitem:hover) {
            background: rgba(255, 255, 255, 0.1);
        }

        :where(html:not([dark]) .ytc-menu .ytp-menuitem:hover) {
            background: rgba(0, 0, 0, 0.08);
        }

        :where(.ytc-menu .ytp-menuitem-icon),
        :where(.ytc-menu .ytp-menuitem-label),
        :where(.ytc-menu .ytp-menuitem-content) {
            display: table-cell;
            vertical-align: middle;
        }

        :where(.ytc-menu .ytp-menuitem-icon) {
            width: 24px;
            height: 24px;
            padding: 0 15px;
            line-height: 0;
        }

        :where(.ytc-menu .ytp-menuitem-label) {
            padding: 0 15px 0 0;
            font-size: 118%;
            font-weight: 500;
        }

        :where(.ytc-menu .ytp-menuitem-content) {
            text-align: right;
            padding: 0 15px;
            white-space: nowrap;
        }

        :where(.ytc-menu .ytp-menuitem-toggle-checkbox) {
            display: inline-block;
            vertical-align: middle;
            height: 14px;
            width: 36px;
            border-radius: 8px;
            background: #f00;
            position: relative;
            transition: background 0.08s cubic-bezier(0.4, 0, 1, 1);
        }

        :where(.ytc-menu .ytp-menuitem-toggle-checkbox::after) {
            content: "";
            position: absolute;
            top: -3px;
            left: 0;
            height: 20px;
            width: 20px;
            border-radius: 50%;
            box-shadow: 0 1px 5px rgba(0, 0, 0, 0.4);
            transform: translateX(16px);
            transition: transform 0.08s cubic-bezier(0.4, 0, 1, 1);
        }

        :where(.ytc-menu [aria-checked=false] .ytp-menuitem-toggle-checkbox::after) {
            transform: translateX(0);
        }

        /* Minimal homepage (preserves popups, miniplayer, and masthead controls) */
        html[is-home][minimal-home],
        html[is-home][minimal-home] body {
            overflow: hidden !important;
        }

        html[minimal-home] ytd-browse[page-subtype="home"] {
            display: none !important;
        }

        html[is-home][minimal-home] yt-page-navigation-progress {
            z-index: 2022 !important;
        }

        html[is-home][minimal-home] #frosted-glass,
        html[is-home][minimal-home] #masthead-container::before,
        html[is-home][minimal-home] #masthead-container::after,
        html[is-home][minimal-home] ytd-masthead::before,
        html[is-home][minimal-home] ytd-masthead::after {
            display: none !important;
        }

        html[is-home][minimal-home] #masthead-container,
        html[is-home][minimal-home] ytd-masthead,
        html[is-home][minimal-home] #masthead-container #container,
        html[is-home][minimal-home] #masthead-container #background {
            background: transparent !important;
            background-color: transparent !important;
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
            box-shadow: none !important;
            border: none !important;
        }

        html[is-home][minimal-home] #masthead-container #center,
        html[is-home][minimal-home] #masthead-container ytd-topbar-logo-renderer,
        html[is-home][minimal-home][hide-sidebar][hide-top-bar] #masthead-container {
            opacity: 0 !important;
            pointer-events: none !important;
        }

        html[is-home][minimal-home] .ytc-home {
            display: flex !important;
        }

        .ytc-home {
            display: none;
            position: fixed;
            inset: 0;
            z-index: 1999;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 24px;
            box-sizing: border-box;
            background-color: var(--yt-sys-color-baseline--base-background, var(--yt-spec-base-background, #0f0f0f));
            color: var(--yt-sys-color-baseline--text-primary, var(--yt-spec-text-primary, #f1f1f1));
            font-family: "Roboto", "Arial", sans-serif;
        }

        html[dark] .ytc-home {
            background-image: radial-gradient(ellipse 55% 40% at 50% 42%, rgba(255, 0, 51, 0.085), rgba(255, 60, 100, 0.025) 55%, transparent 80%);
        }

        html:not([dark]) .ytc-home {
            background-image: radial-gradient(ellipse 55% 40% at 50% 42%, rgba(255, 0, 51, 0.055), rgba(0, 0, 0, 0.015) 55%, transparent 80%);
        }

        .ytc-home-inner {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 24px;
            width: 100%;
            max-width: 620px;
            margin-top: -6vh;
        }

        .ytc-home-logo {
            display: block;
            width: 184px;
            color: var(--yt-sys-color-baseline--text-primary, var(--yt-spec-text-primary, #f1f1f1));
            filter: drop-shadow(0 6px 24px rgba(255, 0, 51, 0.14));
            text-decoration: none;
        }

        .ytc-home-search {
            position: relative;
            z-index: 20;
            width: min(580px, calc(100vw - 32px));
        }

        .ytc-home-form {
            display: flex;
            align-items: center;
            width: 100%;
            height: 48px;
            border-radius: 24px;
            border: 1px solid var(--yt-spec-10-percent-layer, rgba(128, 128, 128, 0.25));
            background: var(--ytd-searchbox-background, rgba(128, 128, 128, 0.08));
            box-shadow: 0 6px 24px rgba(0, 0, 0, 0.14);
            overflow: hidden;
            transition: border-color 0.18s ease, box-shadow 0.18s ease;
        }

        .ytc-home-form:focus-within {
            border-color: var(--yt-spec-call-to-action, #3ea6ff);
            box-shadow: 0 6px 28px rgba(0, 0, 0, 0.2), 0 0 0 3px rgba(62, 166, 255, 0.16);
        }

        .ytc-home-input {
            flex: 1;
            min-width: 0;
            height: 100%;
            padding: 0 8px 0 22px;
            border: none;
            outline: none;
            background: transparent;
            color: var(--yt-sys-color-baseline--text-primary, var(--yt-spec-text-primary, #f1f1f1));
            font-size: 16px;
            font-family: inherit;
        }

        .ytc-home-input::placeholder {
            color: var(--yt-spec-text-secondary, #8e8e8e);
        }

        .ytc-home-clear {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 34px;
            height: 34px;
            margin-right: 2px;
            padding: 0;
            border: none;
            border-radius: 50%;
            background: transparent;
            color: var(--yt-spec-text-secondary, #aaa);
            fill: currentColor;
            cursor: pointer;
            transition: background 0.15s ease, color 0.15s ease;
        }

        .ytc-home-clear[hidden] {
            display: none;
        }

        .ytc-home-clear:hover {
            background: var(--yt-spec-10-percent-layer, rgba(128, 128, 128, 0.18));
            color: var(--yt-sys-color-baseline--text-primary, var(--yt-spec-text-primary, #f1f1f1));
        }

        .ytc-home-submit {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 58px;
            height: 100%;
            padding: 0 4px 0 0;
            border: none;
            border-left: 1px solid var(--yt-spec-10-percent-layer, rgba(128, 128, 128, 0.2));
            background: var(--yt-spec-badge-chip-background, rgba(128, 128, 128, 0.12));
            color: var(--yt-sys-color-baseline--text-primary, var(--yt-spec-text-primary, #f1f1f1));
            fill: currentColor;
            cursor: pointer;
            transition: background 0.15s ease;
        }

        .ytc-home-submit:hover {
            background: var(--yt-spec-10-percent-layer, rgba(128, 128, 128, 0.24));
        }

        .ytc-home-suggestions {
            display: block;
            box-sizing: border-box;
            position: absolute;
            top: calc(100% + 8px);
            left: 0;
            right: 0;
            z-index: 20;
            padding: 8px 0;
            border-radius: 16px;
            border: 1px solid var(--yt-spec-10-percent-layer, rgba(128, 128, 128, 0.25));
            background: var(--yt-spec-menu-background, #212121);
            box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
            max-height: min(380px, 42vh);
            overflow-y: auto;
            overscroll-behavior: contain;
        }

        html:not([dark]) .ytc-home-suggestions {
            background: #ffffff;
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.14);
        }

        .ytc-home-suggestions[hidden] {
            display: none !important;
        }

        .ytc-home-suggestion {
            display: flex;
            align-items: center;
            gap: 14px;
            padding: 8px 18px;
            color: var(--yt-sys-color-baseline--text-primary, var(--yt-spec-text-primary, #f1f1f1));
            font-size: 15px;
            line-height: 1.35;
            cursor: pointer;
            user-select: none;
        }

        .ytc-home-suggestion:hover,
        .ytc-home-suggestion[aria-selected="true"] {
            background: var(--yt-spec-10-percent-layer, rgba(128, 128, 128, 0.16));
        }

        .ytc-home-suggestion-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 18px;
            height: 18px;
            flex-shrink: 0;
            color: var(--yt-spec-text-secondary, #aaa);
            fill: currentColor;
        }

        .ytc-home-suggestion-text {
            flex: 1;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .ytc-home-suggestion-bold {
            font-weight: 600;
        }

        .ytc-home-links {
            display: none;
            flex-wrap: wrap;
            justify-content: center;
            gap: 10px;
        }

        html[quick-links] .ytc-home-links {
            display: flex;
        }

        .ytc-home-chip {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 8px 14px;
            border-radius: 999px;
            border: 1px solid var(--yt-spec-10-percent-layer, rgba(128, 128, 128, 0.2));
            background: var(--yt-spec-badge-chip-background, rgba(128, 128, 128, 0.1));
            color: var(--yt-sys-color-baseline--text-primary, var(--yt-spec-text-primary, #f1f1f1));
            fill: currentColor;
            font-size: 13px;
            font-weight: 500;
            text-decoration: none;
            transition: background 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
        }

        .ytc-home-chip:hover {
            background: var(--yt-spec-10-percent-layer, rgba(128, 128, 128, 0.22));
            border-color: var(--yt-spec-20-percent-layer, rgba(128, 128, 128, 0.35));
            transform: translateY(-1px);
        }

        .ytc-home-hint {
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            padding: 7px 14px;
            border: 1px solid transparent;
            border-radius: 999px;
            background: transparent;
            color: var(--yt-spec-text-secondary, #8e8e8e);
            font-size: 12px;
            font-family: inherit;
            cursor: pointer;
            opacity: 0.72;
            white-space: nowrap;
            transition: opacity 0.15s ease, background 0.15s ease, border-color 0.15s ease;
        }

        .ytc-home-hint:hover {
            opacity: 1;
            background: var(--yt-spec-badge-chip-background, rgba(128, 128, 128, 0.12));
            border-color: var(--yt-spec-10-percent-layer, rgba(128, 128, 128, 0.2));
        }

        /* Hide Shorts */
        html[hide-shorts] ytd-reel-shelf-renderer,
        html[hide-shorts] ytd-rich-shelf-renderer[is-shorts],
        html[hide-shorts] ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts], yt-reel-shelf-renderer),
        html[hide-shorts] grid-shelf-view-model:has(a[href^="/shorts/"]),
        html[hide-shorts] ytd-rich-item-renderer:has(a[href^="/shorts/"]),
        html[hide-shorts] ytd-video-renderer:has(a[href^="/shorts/"]),
        html[hide-shorts] ytd-grid-video-renderer:has(a[href^="/shorts/"]),
        html[hide-shorts] ytd-compact-video-renderer:has(a[href^="/shorts/"]),
        html[hide-shorts] yt-lockup-view-model:has(a[href^="/shorts/"]),
        html[hide-shorts] ytd-guide-entry-renderer:has(a[href^="/shorts"], a[title="Shorts"]),
        html[hide-shorts] ytd-mini-guide-entry-renderer:has(a[href^="/shorts"], a[aria-label="Shorts"]),
        html[hide-shorts] ytd-mini-guide-entry-renderer[aria-label="Shorts"],
        html[hide-shorts] yt-tab-shape:has([title="Shorts"]),
        html[hide-shorts] yt-chip-cloud-chip-renderer:has([title="Shorts"]) {
            display: none !important;
        }

        /* Hide Recommended Videos (keeps playlists, live chat, and expanded panels) */
        html[hide-related] #related,
        html[hide-related] ytd-watch-grid #bottom-grid,
        html[hide-related] #movie_player .ytp-fullscreen-grid,
        html[hide-related] #movie_player .ytp-fullscreen-grid-stills-container,
        html[hide-related] #movie_player .ytp-fullscreen-grid-hover-overlay,
        html[hide-related] #movie_player .ytp-fullscreen-grid-expand-button,
        html[hide-related] #movie_player .ytp-endscreen-content,
        html[hide-related] #movie_player .ytp-modern-endscreen-content,
        html[hide-related] #movie_player .videowall-endscreen,
        html[hide-related] ytd-watch-flexy #secondary:not(:has(
            ytd-playlist-panel-renderer:not([hidden]),
            ytd-live-chat-frame:not([collapsed]):not([hidden]),
            #panels ytd-engagement-panel-section-list-renderer[visibility="ENGAGEMENT_PANEL_VISIBILITY_EXPANDED"]
        )) {
            display: none !important;
        }

        /* Hide Comments */
        html[hide-comments] #comments,
        html[hide-comments] ytd-comments,
        html[hide-comments] #comment-teaser {
            display: none !important;
        }

        /* Hide Sidebar */
        html[hide-sidebar] ytd-app {
            --ytd-persistent-guide-width: 0px !important;
            --ytd-mini-guide-width: 0px !important;
        }

        html[hide-sidebar] #guide,
        html[hide-sidebar] tp-yt-app-drawer,
        html[hide-sidebar] ytd-mini-guide-renderer,
        html[hide-sidebar] #guide-button {
            display: none !important;
        }

        html[hide-sidebar] ytd-page-manager.ytd-app {
            margin-left: 0 !important;
        }

        html[hide-sidebar] ytd-browse[role="main"] ytd-playlist-header-renderer:not([hidden]),
        html[hide-sidebar] ytd-browse[role="main"] yt-page-header-renderer:not([hidden]),
        html[hide-sidebar] ytd-browse[role="main"] ytd-tabbed-page-header:not([hidden]) {
            left: 0 !important;
        }

        /* Hide Top Bar Buttons */
        html[hide-top-bar] #voice-search-button,
        html[hide-top-bar] .ytSearchboxComponentVoiceSearchWrapper,
        html[hide-top-bar] .ytd-masthead #end > ytd-button-renderer,
        html[hide-top-bar] .ytd-masthead #end #buttons,
        html[hide-top-bar] #country-code {
            display: none !important;
        }

        /* Hide AI & Promos (preserves creator chapters) */
        html[hide-clutter] yt-ask-button-view-model,
        html[hide-clutter] .flexible-item-buttons:has(yt-ask-button-view-model),
        html[hide-clutter] yt-button-view-model:has([aria-label*="Ask"]),
        html[hide-clutter] ytd-button-renderer:has([aria-label*="Ask"]),
        html[hide-clutter] ytd-expandable-metadata-renderer[has-video-summary],
        html[hide-clutter] .ytSearchboxComponentAiSuggestionsContainer,
        html[hide-clutter] ytd-merch-shelf-renderer,
        html[hide-clutter] ytd-ticket-shelf-renderer,
        html[hide-clutter] ytd-statement-banner-renderer,
        html[hide-clutter] ytd-banner-promo-renderer,
        html[hide-clutter] yt-mealbar-promo-renderer,
        html[hide-clutter] tp-yt-paper-dialog:has(yt-mealbar-promo-renderer) {
            display: none !important;
        }

        @media (max-width: 600px) {
            .ytc-home-logo {
                width: 150px;
            }

            .ytc-home-form {
                height: 44px;
            }

            .ytc-home-submit {
                width: 48px;
            }

            .ytc-home-chip {
                padding: 7px 12px;
                font-size: 12px;
            }
        }
    `;

    for (const key in attr) {
        style.textContent = style.textContent.replace(
            new RegExp(`\\[${attr[key]}\\]`, "g"),
            `[${attrName}~="${attr[key]}"]`
        );
    }

    style.textContent = applyCustomClasses(style.textContent);

    const attrState = {};
    const attrStateKeys = Object.values(attr);

    /**
     * @param {string} key
     * @param {boolean} state
     */
    function setAttrValue(key, state) {
        if (attrState[key] !== state) {
            attrState[key] = state;
            const values = attrStateKeys.filter((k) => attrState[k]);
            html.setAttribute(attrName, values.join(" "));
        }
    }

    /**
     * @param {boolean} state
     */
    function setHomeState(state) {
        isHome = state;
        if (!state) hideSuggestions();
        setAttrValue(attr.is_home, isHome);
    }

    function applyStyles() {
        setHomeState(location.pathname === "/");
        setAttrValue(attr.minimal_home, options.minimal_homepage.value);
        setAttrValue(
            attr.quick_links,
            options.minimal_homepage.value &&
                options.minimal_homepage.sub.quick_links.value
        );
        setAttrValue(attr.hide_shorts, options.hide_shorts.value);
        setAttrValue(attr.hide_related, options.hide_related.value);
        setAttrValue(attr.hide_comments, options.hide_comments.value);
        setAttrValue(attr.hide_sidebar, options.hide_sidebar.value);
        setAttrValue(attr.hide_top_bar, options.hide_top_bar_buttons.value);
        setAttrValue(attr.hide_clutter, options.hide_clutter.value);
    }

    /** @type {Record<string, HTMLDivElement>} */
    const itemElements = {};
    /** @type {Record<string, HTMLElement[]>} */
    const subItems = {};

    const panel = createDiv(" ytc-menu ytp-panel-menu");
    const menu = createDiv(" ytc-popup-container", [panel]);

    /**
     * @param {string} name
     * @param {boolean} checked
     */
    function toggleSub(name, checked) {
        for (const item of subItems[name] || []) {
            item.style.display = checked ? "" : "none";
        }
    }

    /**
     * @param {boolean} [nextState]
     */
    function togglePopupState(nextState) {
        const show = nextState === undefined ? !popup : nextState;
        if (show === popup) return;
        popup = show;
        if (popup) body.append(menu);
        else menu.remove();
    }

    (function initPopup() {
        /**
         * @param {Option} option
         * @returns {HTMLDivElement}
         */
        function createItem(option) {
            const isSub = option.key.includes("sub_");
            const icon = isSub ? [] : [option.icon];
            const label = isSub
                ? [createDiv("icon", [option.icon]), option.label]
                : [option.label];
            const item = createDiv("", [
                createDiv("icon", icon),
                createDiv("label", label),
                createDiv("content", [createDiv("toggle-checkbox")]),
            ]);

            item.setAttribute("aria-checked", String(option.value));
            item.addEventListener("click", () => {
                const checked = saveOption(option, !option.value);
                item.setAttribute("aria-checked", String(checked));
                if (!isSub) toggleSub(option.key, checked);
                option.onUpdate?.();
            });

            itemElements[option.key] = item;
            return panel.appendChild(item);
        }

        for (const name in options) {
            const option = options[name];
            createItem(option);
            subItems[name] = [];

            for (const subName in option.sub) {
                subItems[name].push(createItem(option.sub[subName]));
            }

            toggleSub(name, option.value);
        }

        window.addEventListener("click", (ev) => {
            if (popup && !panel.contains(ev.target)) togglePopupState(false);
        });
    })();

    function createHomeContainer() {
        const wordmarkPaths = [
            "M34.602 13.004 31.395 1.418h2.798l1.124 5.252q.43 1.94.633 3.31h.082q.142-.981.633-3.291l1.164-5.27h2.799L37.38 13.003v5.557H34.6v-5.557z",
            "M41.47 18.194q-.847-.572-1.207-1.778-.356-1.206-.357-3.208V11.39q0-2.023.409-3.248.41-1.225 1.277-1.787.868-.562 2.279-.563 1.389 0 2.227.572t1.225 1.787q.39 1.218.389 3.239v1.818q-.001 2.004-.38 3.217-.376 1.217-1.224 1.778t-2.298.562q-1.495.002-2.34-.571m3.165-1.962q.235-.612.236-2.001v-3.902q0-1.349-.236-1.97-.235-.625-.828-.624-.572 0-.806.623-.236.625-.235 1.971v3.902q0 1.39.225 2.001.224.614.816.614.593 0 .828-.614m12.18 2.331H54.61l-.244-1.533h-.061q-.899 1.736-2.698 1.736-1.246 0-1.839-.816-.593-.819-.593-2.554V6.038h2.82v9.193q0 .839.184 1.195t.613.357q.367 0 .706-.226.337-.225.5-.571v-9.95h2.818z",
            "M64.476 3.688h-2.8v14.875h-2.758V3.688H56.12V1.42h8.356z",
            "M71.277 18.563H69.07l-.245-1.533h-.06q-.9 1.736-2.699 1.736-1.245 0-1.839-.816-.592-.819-.592-2.554V6.038h2.82v9.193q0 .839.183 1.195t.614.357q.367 0 .705-.226c.226-.15.39-.34.501-.571v-9.95h2.818zm9.332-10.524q-.257-1.185-.828-1.717-.57-.532-1.573-.532-.777 0-1.451.44-.675.44-1.042 1.155h-.021v-6.6h-2.717v17.776h2.329l.287-1.186h.06c.22.424.546.755.981 1.002q.654.367 1.451.367 1.43 0 2.105-1.317.675-1.318.675-4.118v-1.982q-.001-2.102-.256-3.288m-2.585 5.11q0 1.37-.113 2.145-.112.778-.378 1.103a.87.87 0 0 1-.715.327q-.349 0-.645-.165a1.23 1.23 0 0 1-.48-.489V8.96q.143-.51.492-.837c.23-.218.485-.327.755-.327a.76.76 0 0 1 .663.337q.236.338.327 1.133.092.797.092 2.268v1.615zm6.842.722q0 1.206.07 1.809.07.602.297.88.224.274.693.274.633 0 .868-.491.237-.492.257-1.634l2.431.143q.021.163.022.45-.001 1.735-.95 2.593-.95.858-2.686.859-2.085 0-2.921-1.308-.839-1.309-.838-4.045v-2.187q0-2.82.868-4.118t2.973-1.299q1.45 0 2.227.532.776.531 1.094 1.656.317 1.125.317 3.106v2.145h-4.722zm.357-5.903q-.213.265-.287.868-.07.602-.07 1.83v.898h2.062v-.898q0-1.207-.082-1.83-.081-.623-.296-.88-.216-.255-.664-.256-.45.003-.663.268",
        ];

        const logoSvg = createNS(
            "svg",
            {
                viewBox: "0 0 90 20",
                width: "100%",
                style: "display:block;pointer-events:none",
            },
            [
                createNS("g", {}, [
                    createNS("path", {
                        d: "M27.973 3.123A3.58 3.58 0 0 0 25.447.597C23.22 0 14.285 0 14.285 0S5.35 0 3.123.597A3.58 3.58 0 0 0 .597 3.123C0 5.35 0 10 0 10s0 4.65.597 6.877a3.58 3.58 0 0 0 2.526 2.526C5.35 20 14.285 20 14.285 20s8.935 0 11.162-.597a3.58 3.58 0 0 0 2.526-2.526C28.57 14.65 28.57 10 28.57 10s-.002-4.65-.597-6.877",
                        fill: "#ff0033",
                    }),
                    createNS("path", {
                        d: "M11.425 14.285 18.848 10l-7.423-4.285z",
                        fill: "#fff",
                    }),
                ]),
                createNS(
                    "g",
                    { fill: "currentColor" },
                    wordmarkPaths.map((d) => createNS("path", { d }))
                ),
            ]
        );

        const homeInput = createEl("input", {
            class: "ytc-home-input",
            type: "text",
            name: "search_query",
            placeholder: "Search YouTube",
            autocomplete: "off",
            spellcheck: "false",
        });

        const clearBtn = createEl(
            "button",
            {
                class: "ytc-home-clear",
                type: "button",
                "aria-label": "Clear search",
                hidden: true,
            },
            [
                createNS("svg", { viewBox: "0 0 24 24", width: "18", height: "18" }, [
                    createNS("path", {
                        d: "M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z",
                    }),
                ]),
            ]
        );

        const submitBtn = createEl(
            "button",
            {
                class: "ytc-home-submit",
                type: "submit",
                "aria-label": "Search",
            },
            [
                createNS("svg", { viewBox: "0 0 24 24", width: "20", height: "20" }, [
                    createNS("path", {
                        d: "m20.87 20.17-5.59-5.59A6.96 6.96 0 0 0 17 10c0-3.87-3.13-7-7-7s-7 3.13-7 7a6.995 6.995 0 0 0 11.58 5.29l5.59 5.59zM10 16c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6",
                    }),
                ]),
            ]
        );

        const form = createEl(
            "form",
            { class: "ytc-home-form", role: "search" },
            [homeInput, clearBtn, submitBtn]
        );

        const suggestionsBox = createEl("div", {
            class: "ytc-home-suggestions",
            role: "listbox",
            hidden: true,
        });

        const searchWrap = createDiv(" ytc-home-search", [
            form,
            suggestionsBox,
        ]);

        const logoLink = createEl(
            "a",
            {
                class: "ytc-home-logo",
                href: "/",
                "aria-label": "YouTube",
            },
            [logoSvg]
        );

        const searchIconPath =
            "m20.87 20.17-5.59-5.59A6.96 6.96 0 0 0 17 10c0-3.87-3.13-7-7-7s-7 3.13-7 7a6.995 6.995 0 0 0 11.58 5.29l5.59 5.59zM10 16c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6";
        const historyIconPath =
            "M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6a7 7 0 1 1 2.05 4.95l-1.42 1.42A9 9 0 1 0 13 3zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z";

        let typedQuery = "";
        let activeIndex = -1;
        let inputFocused = false;
        /** @type {Array<{ text: string, isHistory: boolean, el: HTMLElement }>} */
        let suggestionItems = [];
        let debounceTimer = 0;
        /** @type {(() => void) | null} */
        let abortActiveRequest = null;
        let requestSeq = 0;

        hideSuggestions = () => {
            clearTimeout(debounceTimer);
            debounceTimer = 0;
            if (abortActiveRequest) {
                abortActiveRequest();
                abortActiveRequest = null;
            }
            requestSeq++;
            activeIndex = -1;
            suggestionItems = [];
            suggestionsBox.textContent = "";
            suggestionsBox.setAttribute("hidden", "");
        };

        function isSuggestionsOpen() {
            return (
                !suggestionsBox.hasAttribute("hidden") &&
                suggestionItems.length > 0
            );
        }

        function closeSuggestionsOnEscape() {
            if (!isSuggestionsOpen()) return false;
            homeInput.value = typedQuery;
            clearBtn.toggleAttribute("hidden", homeInput.value.length === 0);
            hideSuggestions();
            return true;
        }

        function runSearch(rawQuery) {
            const value = rawQuery.trim();
            if (!value) {
                homeInput.focus();
                return;
            }

            const ytForm = document.querySelector(
                "yt-searchbox form, ytd-searchbox form, form[action*='results']"
            );
            const ytInput = ytForm?.querySelector(
                "input[name='search_query'], input"
            );
            const ytBtn = ytForm?.querySelector(
                "button.ytSearchboxComponentSearchButton, #search-icon-legacy, button[type='submit']"
            );

            hideSuggestions();
            homeInput.blur();

            if (ytInput) {
                ytInput.value = value;
                ytInput.dispatchEvent(new Event("input", { bubbles: true }));
                if (ytBtn) ytBtn.click();
                else if (typeof ytForm.requestSubmit === "function") {
                    ytForm.requestSubmit();
                } else {
                    location.href =
                        "/results?search_query=" + encodeURIComponent(value);
                }
            } else {
                location.href =
                    "/results?search_query=" + encodeURIComponent(value);
            }
        }

        /**
         * @param {string} query
         * @param {Array<{ text: string, isHistory: boolean }>} entries
         */
        function renderSuggestions(query, entries) {
            suggestionsBox.textContent = "";
            activeIndex = -1;
            suggestionItems = [];

            if (!entries.length) {
                suggestionsBox.setAttribute("hidden", "");
                return;
            }

            const qLower = query.toLowerCase();

            for (const entry of entries) {
                const icon = createNS(
                    "svg",
                    { viewBox: "0 0 24 24", width: "18", height: "18" },
                    [
                        createNS("path", {
                            d: entry.isHistory
                                ? historyIconPath
                                : searchIconPath,
                        }),
                    ]
                );
                const iconWrap = createDiv(" ytc-home-suggestion-icon", [icon]);

                const textChildren =
                    entry.text.toLowerCase().startsWith(qLower) &&
                    entry.text.length > query.length
                        ? [
                              document.createTextNode(
                                  entry.text.slice(0, query.length)
                              ),
                              createEl(
                                  "span",
                                  { class: "ytc-home-suggestion-bold" },
                                  [
                                      document.createTextNode(
                                          entry.text.slice(query.length)
                                      ),
                                  ]
                              ),
                          ]
                        : [document.createTextNode(entry.text)];

                const textWrap = createEl(
                    "span",
                    { class: "ytc-home-suggestion-text" },
                    textChildren
                );

                const row = createEl(
                    "div",
                    {
                        class: "ytc-home-suggestion",
                        role: "option",
                        "aria-selected": "false",
                    },
                    [iconWrap, textWrap]
                );

                row.addEventListener("click", () => {
                    homeInput.value = entry.text;
                    typedQuery = entry.text;
                    clearBtn.toggleAttribute(
                        "hidden",
                        homeInput.value.length === 0
                    );
                    runSearch(entry.text);
                });

                suggestionItems.push({
                    text: entry.text,
                    isHistory: entry.isHistory,
                    el: row,
                });
                suggestionsBox.appendChild(row);
            }

            suggestionsBox.removeAttribute("hidden");
        }

        /**
         * @param {string} raw
         * @returns {any[] | null}
         */
        function parseSuggestPayload(raw) {
            let str = String(raw || "")
                .trim()
                .replace(/^\)\]\}'\s*/, "");
            if (!str.startsWith("[")) {
                const start = str.indexOf("(");
                const end = str.lastIndexOf(")");
                if (start !== -1 && end > start) {
                    str = str.slice(start + 1, end);
                }
            }
            const parsed = JSON.parse(str);
            return Array.isArray(parsed?.[1]) ? parsed[1] : null;
        }

        /**
         * @param {string} url
         * @returns {Promise<string>}
         */
        function requestText(url) {
            const gmXhr =
                (typeof GM !== "undefined" &&
                    typeof GM.xmlHttpRequest === "function" &&
                    GM.xmlHttpRequest.bind(GM)) ||
                (typeof GM_xmlhttpRequest === "function" && GM_xmlhttpRequest);

            return new Promise((resolve, reject) => {
                if (gmXhr) {
                    const req = gmXhr({
                        method: "GET",
                        url,
                        onload(res) {
                            if (res.status >= 200 && res.status < 300) {
                                resolve(res.responseText || "");
                            } else {
                                reject(new Error("HTTP " + res.status));
                            }
                        },
                        onerror() {
                            reject(new Error("Network error"));
                        },
                        onabort() {
                            reject(new Error("Aborted"));
                        },
                    });
                    abortActiveRequest = () => req?.abort?.();
                    return;
                }

                const xhr = new XMLHttpRequest();
                xhr.open("GET", url, true);
                xhr.addEventListener("load", () => {
                    if (xhr.status >= 200 && xhr.status < 300) {
                        resolve(xhr.responseText || "");
                    } else {
                        reject(new Error("HTTP " + xhr.status));
                    }
                });
                xhr.addEventListener("error", () =>
                    reject(new Error("Network error"))
                );
                xhr.addEventListener("abort", () =>
                    reject(new Error("Aborted"))
                );
                abortActiveRequest = () => xhr.abort();
                xhr.send();
            });
        }

        /**
         * @param {string} query
         */
        async function fetchSuggestions(query) {
            const seq = ++requestSeq;
            if (abortActiveRequest) {
                abortActiveRequest();
                abortActiveRequest = null;
            }

            const hl = encodeURIComponent(
                html.lang || navigator.language || "en"
            );
            const params = `client=youtube&gs_ri=youtube&ds=yt&ie=utf-8&oe=utf-8&hl=${hl}&cp=${query.length}&q=${encodeURIComponent(
                query
            )}`;
            const urls = [
                `${location.origin}/complete/search?xhr=t&${params}`,
                `https://suggestqueries-clients6.youtube.com/complete/search?xhr=t&${params}`,
            ];

            let rawList = null;
            for (const url of urls) {
                if (seq !== requestSeq) return;
                try {
                    const raw = await requestText(url);
                    rawList = parseSuggestPayload(raw);
                    if (rawList) break;
                } catch {}
            }
            abortActiveRequest = null;

            if (
                !rawList ||
                seq !== requestSeq ||
                !isHome ||
                !options.minimal_homepage.value ||
                !options.minimal_homepage.sub.search_suggestions.value ||
                !(inputFocused || document.activeElement === homeInput) ||
                !homeInput.value.trim()
            ) {
                return;
            }

            const seen = new Set();
            const entries = [];

            for (const item of rawList) {
                const text =
                    typeof item?.[0] === "string" ? item[0].trim() : "";
                if (!text || seen.has(text)) continue;
                seen.add(text);
                const isHistory =
                    Array.isArray(item?.[2]) && item[2].includes(33);
                entries.push({ text, isHistory });
                if (entries.length >= 10) break;
            }

            renderSuggestions(query, entries);
        }

        function scheduleSuggestions() {
            clearTimeout(debounceTimer);
            const query = homeInput.value.trim();
            if (
                !query ||
                !options.minimal_homepage.value ||
                !options.minimal_homepage.sub.search_suggestions.value
            ) {
                hideSuggestions();
                return;
            }
            debounceTimer = setTimeout(() => fetchSuggestions(query), 100);
        }

        logoLink.addEventListener("click", (ev) => {
            if (isHome) {
                ev.preventDefault();
                homeInput.focus();
            }
        });

        suggestionsBox.addEventListener("mousedown", (ev) => {
            ev.preventDefault();
        });

        homeInput.addEventListener("input", () => {
            inputFocused = true;
            typedQuery = homeInput.value;
            clearBtn.toggleAttribute("hidden", homeInput.value.length === 0);
            scheduleSuggestions();
        });

        homeInput.addEventListener("focus", () => {
            inputFocused = true;
            if (homeInput.value.trim()) scheduleSuggestions();
        });

        homeInput.addEventListener("blur", () => {
            inputFocused = false;
            hideSuggestions();
        });

        homeInput.addEventListener("keydown", (ev) => {
            if (
                ev.isComposing ||
                (ev.key !== "ArrowDown" && ev.key !== "ArrowUp") ||
                !isSuggestionsOpen()
            ) {
                return;
            }

            ev.preventDefault();
            const len = suggestionItems.length;
            if (ev.key === "ArrowDown") {
                activeIndex = activeIndex + 1 >= len ? -1 : activeIndex + 1;
            } else {
                activeIndex = activeIndex <= -1 ? len - 1 : activeIndex - 1;
            }

            suggestionItems.forEach((item, i) => {
                item.el.setAttribute("aria-selected", String(i === activeIndex));
            });

            if (activeIndex >= 0) {
                const activeEl = suggestionItems[activeIndex].el;
                const elTop = activeEl.offsetTop || 0;
                const elBottom = elTop + (activeEl.offsetHeight || 0);
                if (elTop < suggestionsBox.scrollTop) {
                    suggestionsBox.scrollTop = elTop;
                } else if (
                    suggestionsBox.clientHeight &&
                    elBottom >
                        suggestionsBox.scrollTop + suggestionsBox.clientHeight
                ) {
                    suggestionsBox.scrollTop =
                        elBottom - suggestionsBox.clientHeight;
                }
                homeInput.value = suggestionItems[activeIndex].text;
            } else {
                homeInput.value = typedQuery;
            }
            clearBtn.toggleAttribute("hidden", homeInput.value.length === 0);
        });

        clearBtn.addEventListener("click", () => {
            homeInput.value = "";
            typedQuery = "";
            clearBtn.setAttribute("hidden", "");
            hideSuggestions();
            homeInput.focus();
        });

        form.addEventListener("submit", (ev) => {
            ev.preventDefault();
            runSearch(homeInput.value);
        });

        const linksRow = createDiv(
            " ytc-home-links",
            quickLinks.map((link) => {
                const icon = createNS(
                    "svg",
                    { viewBox: "0 0 24 24", width: "16", height: "16" },
                    [createNS("path", { d: link.path })]
                );
                const label = createEl("span", {}, [
                    document.createTextNode(link.label),
                ]);
                const anchor = createEl(
                    "a",
                    { class: "ytc-home-chip", href: link.href },
                    [icon, label]
                );
                anchor.addEventListener("click", (ev) => {
                    const isPlainClick =
                        ev.button === 0 &&
                        !ev.ctrlKey &&
                        !ev.metaKey &&
                        !ev.shiftKey &&
                        !ev.altKey;
                    if (!isPlainClick) return;
                    const nativeLink = document.querySelector(
                        `ytd-app a[href="${link.href}"]`
                    );
                    if (nativeLink) {
                        ev.preventDefault();
                        nativeLink.click();
                    }
                });
                return anchor;
            })
        );

        const hintBtn = createEl(
            "button",
            { class: "ytc-home-hint", type: "button" },
            [document.createTextNode("Press B for options  ·  / to search")]
        );
        hintBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            togglePopupState(true);
        });

        const inner = createDiv(" ytc-home-inner", [
            logoLink,
            searchWrap,
            linksRow,
        ]);
        const container = createDiv(" ytc-home", [inner, hintBtn]);

        return { container, homeInput, closeSuggestionsOnEscape };
    }

    const {
        container: homeContainer,
        homeInput,
        closeSuggestionsOnEscape,
    } = createHomeContainer();
    body.append(homeContainer);
    applyStyles();

    function onKeyDown(/** @type {KeyboardEvent} */ ev) {
        const hasModifiers =
            ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey;
        const isPressB =
            ev.code === "KeyB" ||
            (typeof ev.key === "string" && ev.key.toLowerCase() === "b");

        if (popup && ev.code === "Escape") {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            document.activeElement?.blur?.();
            togglePopupState(false);
            return;
        }

        if (isPressB && !hasModifiers && !isActiveEditable(ev)) {
            ev.preventDefault();
            document.activeElement?.blur?.();
            togglePopupState();
            return;
        }

        if (isHome && options.minimal_homepage.value && !popup) {
            if (!hasModifiers && ev.key === "/" && !isActiveEditable(ev)) {
                ev.preventDefault();
                ev.stopImmediatePropagation();
                homeInput.focus();
                homeInput.select();
            } else if (
                ev.code === "Escape" &&
                document.activeElement === homeInput
            ) {
                ev.preventDefault();
                if (!closeSuggestionsOnEscape()) homeInput.blur();
            }
        }
    }

    function onNavigateStart(/** @type {CustomEvent} */ ev) {
        const url = ev.detail?.url;
        const endpoint = ev.detail?.endpoint;

        if (
            (typeof url === "string" &&
                new URL(url, location.origin).pathname === "/") ||
            endpoint?.browseEndpoint?.browseId === "FEwhat_to_watch"
        ) {
            setHomeState(true);
        }
    }

    async function reloadOptionValues() {
        for (const name in options) {
            const option = options[name];
            option.value = await readOptionValue(option, name);
            itemElements[option.key].setAttribute(
                "aria-checked",
                String(option.value)
            );
            for (const subName in option.sub) {
                const subOption = option.sub[subName];
                subOption.value = await readOptionValue(
                    subOption,
                    name,
                    subName
                );
                itemElements[subOption.key].setAttribute(
                    "aria-checked",
                    String(subOption.value)
                );
            }
            toggleSub(name, option.value);
        }
        if (
            !options.minimal_homepage.value ||
            !options.minimal_homepage.sub.search_suggestions.value
        ) {
            hideSuggestions();
        }
        applyStyles();
    }

    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("yt-navigate-start", onNavigateStart);
    window.addEventListener("yt-navigate-finish", applyStyles);
    window.addEventListener("yt-page-data-updated", applyStyles);
    window.addEventListener("popstate", applyStyles);
    window.addEventListener("focus", reloadOptionValues);
})();
