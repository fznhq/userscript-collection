// ==UserScript==
// @name               Redirect YouTube Shorts
// @name:en            Redirect YouTube Shorts
// @name:id            Redirect YouTube Shorts
// @name:zh-CN         Redirect YouTube Shorts
// @name:zh-TW         Redirect YouTube Shorts
// @name:ja            Redirect YouTube Shorts
// @name:ko            Redirect YouTube Shorts
// @name:fr            Redirect YouTube Shorts
// @name:es            Redirect YouTube Shorts
// @name:de            Redirect YouTube Shorts
// @name:ru            Redirect YouTube Shorts
// @description        Seamlessly redirect YouTube Shorts to the regular video player without reloading the page
// @description:en     Seamlessly redirect YouTube Shorts to the regular video player without reloading the page
// @description:id     Langsung alihkan YouTube Shorts ke pemutar video biasa tanpa perlu memuat ulang halaman
// @description:zh-CN  无需刷新页面，直接将 YouTube Shorts 切换到普通视频播放器
// @description:zh-TW  不用重新整理頁面，直接將 YouTube Shorts 切換至一般影片播放器
// @description:ja     ページを再読み込みせずに、YouTube ショートを通常の動画プレーヤーに切り替えます
// @description:ko     페이지를 새로고침하지 않고 YouTube 쇼츠를 일반 동영상 플레이어로 바로 전환합니다
// @description:fr     Ouvre automatiquement les Shorts YouTube dans le lecteur vidéo classique, sans recharger la page
// @description:es     Abre automáticamente los Shorts de YouTube en el reproductor de vídeo habitual sin recargar la página
// @description:de     Öffnet YouTube Shorts direkt im normalen Videoplayer, ohne die Seite neu zu laden
// @description:ru     Открывает YouTube Shorts в обычном видеоплеере без перезагрузки страницы
// @version            4.01
// @run-at             document-start
// @inject-into        page
// @match              https://www.youtube.com/*
// @match              https://m.youtube.com/*
// @exclude            https://*.youtube.com/live_chat*
// @exclude            https://*.youtube.com/embed*
// @exclude            https://*.youtube.com/tv*
// @icon               https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @updateURL          https://github.com/fznhq/userscript-collection/raw/main/Redirect_Youtube_Shorts.user.js
// @downloadURL        https://github.com/fznhq/userscript-collection/raw/main/Redirect_Youtube_Shorts.user.js
// @author             Fznhq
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

(function () {
    "use strict";

    const mobile = location.host === "m.youtube.com";
    const shortsPath = /^\/shorts\/([\w-]+)/;

    function redirectShorts() {
        const videoId = location.pathname.match(shortsPath)?.[1];
        if (!videoId) return;

        const url = "/watch?v=" + videoId;
        const webCommandMetadata = {
            url,
            webPageType: "WEB_PAGE_TYPE_WATCH",
            rootVe: 3832,
        };
        const endpoint = {
            commandMetadata: { webCommandMetadata },
            watchEndpoint: { videoId },
        };

        const state = { endpoint, entryTime: performance.now() };
        history.replaceState(state, "", url);
        document.querySelector("#shorts-player video")?.pause();
        window.dispatchEvent(new PopStateEvent("popstate", { state }));
    }

    // Read the pathname after YouTube updates it.
    function onNavigate() {
        queueMicrotask(redirectShorts);
    }

    // YouTube can resume the previous Shorts player after an in-page navigation.
    window.addEventListener("play", event => {
        const video = event.target;
        if (
            video instanceof HTMLVideoElement &&
            !shortsPath.test(location.pathname) &&
            video.closest("#shorts-player")
        ) {
            video.pause();
        }
    }, true);

    onNavigate();

    if (mobile) {
        window.addEventListener("state-navigatestart", onNavigate, true);
        window.addEventListener("state-navigateend", onNavigate, {
            capture: true,
            once: true,
        });
    } else {
        window.addEventListener("yt-navigate-start", onNavigate, true);
        window.addEventListener("yt-navigate-finish", onNavigate, true);
    }
})();
