/* ═══════════════════════════════════════════════════════════════
   NAVLIFE · ICONS · v1.0
   Единая система иконок (Lucide, ISC) — встроена оффлайн, без CDN.

   В исходниках вместо эмодзи пишем шорткод  :flame:
   • Любой текст, попавший в DOM (innerHTML / textContent / toast),
     автоматически превращается в SVG-иконку (MutationObserver).
   • Старые данные пользователя с эмодзи (localStorage) тоже
     отображаются иконками — миграция данных не нужна.
   • Для canvas (отчёты) — NLIcons.draw() / NLIcons.rich().
   • Для нового кода — IC('flame') вернёт готовый <svg>-строкой.
   ═══════════════════════════════════════════════════════════════ */
(function(){
'use strict';

/* ── Path-данные (viewBox 24×24, stroke-иконки) ── */
const P = {"alarm-clock":"M4 13a8 8 0 1 0 16 0a8 8 0 1 0 -16 0zM12 9v4l2 2M5 3 2 6M22 6l-3 -3M6.38 18.7 4 21M17.64 18.67 20 21","anchor":"M12 22V8M5 12H2a10 10 0 0 0 20 0h-3M9 5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z","apple":"M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06ZM10 2c1 .5 2 2 2 5","arrow-down":"M12 5v14M19 12l-7 7 -7 -7","arrow-left":"M12 19l-7 -7 7 -7M19 12H5","arrow-left-right":"M8 3 4 7l4 4M4 7h16M16 21l4 -4 -4 -4M20 17H4","arrow-right":"M5 12h14M12 5l7 7 -7 7","arrow-up":"M5 12l7 -7 7 7M12 19V5","arrow-up-down":"M21 16l-4 4 -4 -4M17 20V4M3 8l4 -4 4 4M7 4v16","award":"M15.477 12.89l1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526M6 8a6 6 0 1 0 12 0a6 6 0 1 0 -12 0z","bed-double":"M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M12 4v6M2 18h20","beef":"M10 8.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0zM12.5 2a6.5 6.5 0 0 0-6.22 4.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3A6.5 6.5 0 0 0 12.5 2ZM18.5 6l2.19 4.5a6.48 6.48 0 0 1 .31 2 6.49 6.49 0 0 1-2.6 5.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5","bell":"M10.268 21a2 2 0 0 0 3.464 0M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326","bell-ring":"M10.268 21a2 2 0 0 0 3.464 0M22 8c0-2.3-.8-4.3-2-6M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326M4 2C2.8 3.7 2 5.7 2 8","bike":"M15 17.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0zM2 17.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0zM14 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0zM12 17.5V14l-3-3 4-3 2 3h2","bird":"M16 7h.01M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20M20 7l2 .5 -2 .5M10 18v3M14 17.75V21M7 18a6 6 0 0 0 3.84-10.61","book-open":"M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z","bot":"M12 8V4H8M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2zM2 14h2M20 14h2M15 13v2M9 13v2","brain":"M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18ZM12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18ZM15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4M17.599 6.5a3 3 0 0 0 .399-1.375M6.003 5.125A3 3 0 0 0 6.401 6.5M3.477 10.896a4 4 0 0 1 .585-.396M19.938 10.5a4 4 0 0 1 .585.396M6 18a4 4 0 0 1-1.967-.516M19.967 17.484A4 4 0 0 1 18 18","briefcase":"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2z","brush":"M9.06 11.9l8.07 -8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z","calculator":"M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-16a2 2 0 0 1 2 -2zM8 6L16 6M16 14L16 18M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01","calendar":"M8 2v4M16 2v4M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2zM3 10h18","calendar-days":"M8 2v4M16 2v4M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2zM3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01","calendar-plus":"M8 2v4M16 2v4M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8M3 10h18M16 19h6M19 16v6","camera":"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3zM9 13a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z","candy":"M9.5 7.5l-2 2a4.95 4.95 0 1 0 7 7l2-2a4.95 4.95 0 1 0-7-7ZM14 6.5v10M10 7.5v10M16 7l1 -5 1.37 .68A3 3 0 0 0 19.7 3H21v1.3c0 .46.1.92.32 1.33L22 7l-5 1M8 17l-1 5 -1.37 -.68A3 3 0 0 0 4.3 21H3v-1.3a3 3 0 0 0-.32-1.33L2 17l5-1","cat":"M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5ZM8 14v.5M16 14v.5M11.25 16.25h1.5L12 17l-.75-.75Z","chart-column":"M3 3v16a2 2 0 0 0 2 2h16M18 17V9M13 17V5M8 17v-3","check":"M20 6 9 17l-5-5","cherry":"M2 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3ZM12 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3ZM7 14c3.22-2.91 4.29-8.75 5-12 1.66 2.38 4.94 9 5 12M22 9c-4.29 0-7.14-2.33-10-7 5.71 0 10 4.67 10 7Z","chevron-down":"M6 9l6 6 6 -6","chevron-left":"M15 18l-6 -6 6 -6","chevron-up":"M18 15l-6 -6 -6 6","cigarette-off":"M12 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h13M18 8c0-2.5-2-2.5-2-5M2 2l20 20M21 12a1 1 0 0 1 1 1v2a1 1 0 0 1-.5.866M22 8c0-2.5-2-2.5-2-5M7 12v4","circle":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z","circle-check":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0zM9 12l2 2 4 -4","circle-x":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0zM15 9l-6 6M9 9l6 6","clipboard-list":"M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-6a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M12 11h4M12 16h4M8 11h.01M8 16h.01","clock":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0zM12 6L12 12L16 14","cloud-sun":"M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M15.947 12.65a4 4 0 0 0-5.925-4.128M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z","clover":"M16.17 7.83 2 22M4.02 12a2.827 2.827 0 1 1 3.81-4.17A2.827 2.827 0 1 1 12 4.02a2.827 2.827 0 1 1 4.17 3.81A2.827 2.827 0 1 1 19.98 12a2.827 2.827 0 1 1-3.81 4.17A2.827 2.827 0 1 1 12 19.98a2.827 2.827 0 1 1-4.17-3.81A1 1 0 1 1 4 12M7.83 7.83l8.34 8.34","coffee":"M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1M6 2v2","compass":"M16.24 7.76l-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265zM2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z","diamond":"M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41l-7.59-7.59a2.41 2.41 0 0 0-3.41 0Z","dices":"M4 10h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2zM17.92 14l3.5 -3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6M6 18h.01M10 14h.01M15 6h.01M18 9h.01","divide":"M11 6a1 1 0 1 0 2 0a1 1 0 1 0 -2 0zM5 12L19 12M11 18a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z","dog":"M11.25 16.25h1.5L12 17zM16 14v.5M4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.702 11.702 0 0 0-.493-3.309M8 14v.5M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.497 7.497 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5","dot":"M12 8.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7z","download":"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10L12 15L17 10M12 15L12 3","droplet":"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z","drumstick":"M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23M8.29 12.71l-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59","dumbbell":"M14.4 14.4 9.6 9.6M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829zM21.5 21.5l-1.4 -1.4M3.9 3.9 2.5 2.5M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z","feather":"M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.172a6 6 0 0 0-8.49-8.49L5.586 9.914A2 2 0 0 0 5 11.328V18a1 1 0 0 0 1 1zM16 8 2 22M17.5 15H9","file-text":"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8","fish":"M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6ZM18 12v.5M16 17.93a9.77 9.77 0 0 1 0-11.86M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4M16.01 17.93l-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98","flag":"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22L4 15","flame":"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z","flower":"M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0zM12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5M12 7.5V9M7.5 12H9M16.5 12H15M12 16.5V15M8 8l1.88 1.88M14.12 9.88 16 8M8 16l1.88 -1.88M14.12 14.12 16 16","flower-2":"M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1M10 8a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM12 10v12M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5ZM12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z","footprints":"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0ZM20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0ZM16 17h4M4 13h4","frown":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0zM16 16s-1.5-2-4-2-4 2-4 2M9 9L9.01 9M15 9L15.01 9","gem":"M6 3h12l4 6-10 13L2 9ZM11 3 8 9l4 13 4-13-3-6M2 9h20","gift":"M4 8h16a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1zM12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5","graduation-cap":"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0zM22 10v6M6 12.5V16a6 3 0 0 0 12 0v-3.5","grid-3x3":"M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2zM3 9h18M3 15h18M9 3v18M15 3v18","hand":"M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15","hand-heart":"M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16M7 20l1.6 -1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9M2 15l6 6M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z","hash":"M4 9L20 9M4 15L20 15M10 3L8 21M16 3L14 21","heart":"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z","heart-pulse":"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7ZM3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27","house":"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z","image":"M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2zM7 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM21 15l-3.086 -3.086a2 2 0 0 0-2.828 0L6 21","infinity":"M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z","key-round":"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4zM16 7.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0z","languages":"M5 8l6 6M4 14l6 -6 2 -3M2 5h12M7 2h1M22 22l-5 -10 -5 10M14 18h6","laugh":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0zM18 13a6 6 0 0 1-6 5 6 6 0 0 1-6-5h12ZM9 9L9.01 9M15 9L15.01 9","layers":"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83zM2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17","leaf":"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10ZM2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12","leafy-green":"M2 22c1.25-.987 2.27-1.975 3.9-2.2a5.56 5.56 0 0 1 3.8 1.5 4 4 0 0 0 6.187-2.353 3.5 3.5 0 0 0 3.69-5.116A3.5 3.5 0 0 0 20.95 8 3.5 3.5 0 1 0 16 3.05a3.5 3.5 0 0 0-5.831 1.373 3.5 3.5 0 0 0-5.116 3.69 4 4 0 0 0-2.348 6.155C3.499 15.42 4.409 16.712 4.2 18.1 3.926 19.743 3.014 20.732 2 22M2 22 17 7","library":"M16 6l4 14M12 6v14M8 8v12M4 4v16","lightbulb":"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4","link":"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71","link-2":"M9 17H7A5 5 0 0 1 7 7h2M15 7h2a5 5 0 1 1 0 10h-2M8 12L16 12","lock":"M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-7a2 2 0 0 1 2 -2zM7 11V7a5 5 0 0 1 10 0v4","medal":"M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15M11 12 5.12 2.2M13 12l5.88 -9.8M8 7h8M7 17a5 5 0 1 0 10 0a5 5 0 1 0 -10 0zM12 18v-2h-.5","meh":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0zM8 15L16 15M9 9L9.01 9M15 9L15.01 9","milk":"M8 2h8M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2M7 15a6.472 6.472 0 0 1 5 0 6.47 6.47 0 0 0 5 0","minus":"M5 12h14","moon":"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z","moon-star":"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9M20 3v4M22 5h-4","mountain":"M8 3l4 8 5 -5 5 15H2L8 3z","music":"M9 18V5l12-2v13M3 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0zM15 16a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z","notebook-pen":"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4M2 6h4M2 10h4M2 14h4M2 18h4M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z","nut":"M12 4V2M5 10v4a7.004 7.004 0 0 0 5.277 6.787c.412.104.802.292 1.102.592L12 22l.621-.621c.3-.3.69-.488 1.102-.592A7.003 7.003 0 0 0 19 14v-4M12 4C8 4 4.5 6 4 8c-.243.97-.919 1.952-2 3 1.31-.082 1.972-.29 3-1 .54.92.982 1.356 2 2 1.452-.647 1.954-1.098 2.5-2 .595.995 1.151 1.427 2.5 2 1.31-.621 1.862-1.058 2.5-2 .629.977 1.162 1.423 2.5 2 1.209-.548 1.68-.967 2-2 1.032.916 1.683 1.157 3 1-1.297-1.036-1.758-2.03-2-3-.5-2-4-4-8-4Z","orbit":"M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0zM17 5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM3 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM10.4 21.9a10 10 0 0 0 9.941-15.416M13.5 2.1a10 10 0 0 0-9.841 15.416","package":"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73zM12 22V12M3.3 7l7.703 4.734a2 2 0 0 0 1.994 0L20.7 7M7.5 4.27l9 5.15","palette":"M13 6.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0zM17 10.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0zM8 7.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0zM6 12.5a0.5 0.5 0 1 0 1 0a0.5 0.5 0 1 0 -1 0zM12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z","party-popper":"M5.8 11.3 2 22l10.7-3.79M4 3h.01M22 8h.01M15 2h.01M22 20h.01M22 2l-2.24 .75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10M22 13l-.82 -.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17M11 2l.33 .82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z","pause":"M15 4h2a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-14a1 1 0 0 1 1 -1zM7 4h2a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-14a1 1 0 0 1 1 -1z","paw-print":"M9 4a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM16 8a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM18 16a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z","pen-line":"M12 20h9M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z","pencil":"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4","percent":"M19 5L5 19M4 6.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0zM15 17.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0z","person-standing":"M11 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0zM9 20l3 -6 3 6M6 8l6 2 6 -2M12 10v4","pill":"M10.5 20.5l10 -10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7ZM8.5 8.5l7 7","plane":"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z","play":"M6 3L20 12L6 21L6 3z","plus":"M5 12h14M12 5v14","puzzle":"M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z","radar":"M19.07 4.93A10 10 0 0 0 6.99 3.34M4 6h.01M2.29 9.62A10 10 0 1 0 21.31 8.35M16.24 7.76A6 6 0 1 0 8.23 16.67M12 18h.01M17.99 11.66A6 6 0 0 1 15.77 16.67M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0zM13.41 10.59l5.66 -5.66","rainbow":"M22 17a10 10 0 0 0-20 0M6 17a6 6 0 0 1 12 0M10 17a2 2 0 0 1 4 0","refresh-cw":"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5","rocket":"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3 -3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2zM9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5","rotate-ccw":"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5","salad":"M7 21h10M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9ZM11.38 12a2.4 2.4 0 0 1-.4-4.77 2.4 2.4 0 0 1 3.2-2.77 2.4 2.4 0 0 1 3.47-.63 2.4 2.4 0 0 1 3.37 3.37 2.4 2.4 0 0 1-1.1 3.7 2.51 2.51 0 0 1 .03 1.1M13 12l4 -4M10.9 7.25A3.99 3.99 0 0 0 4 10c0 .73.2 1.41.54 2","sandwich":"M2.37 11.223l8.372 -6.777a2 2 0 0 1 2.516 0l8.371 6.777M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9M6.67 15l6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2M3 11h18a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-18a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1z","save":"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7","scale":"M16 16l3 -8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1ZM2 16l3 -8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1ZM7 21h10M12 3v18M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2","search":"M3 11a8 8 0 1 0 16 0a8 8 0 1 0 -16 0zM21 21l-4.3 -4.3","settings":"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2zM9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z","share-2":"M15 5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0zM3 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0zM15 19a3 3 0 1 0 6 0a3 3 0 1 0 -6 0zM8.59 13.51L15.42 17.49M15.41 6.51L8.59 10.49","shower-head":"M4 4l2.5 2.5M13.5 6.5a4.95 4.95 0 0 0-7 7M15 5 5 15M14 17v.01M10 16v.01M13 13v.01M16 10v.01M11 20v.01M17 14v.01M20 11v.01","shuffle":"M18 14l4 4 -4 4M18 2l4 4 -4 4M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22M2 6h1.972a4 4 0 0 1 3.6 2.2M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45","skull":"M12.5 17l-.5 -1 -.5 1h1zM15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1zM14 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0zM8 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z","sliders-horizontal":"M21 4L14 4M10 4L3 4M21 12L12 12M8 12L3 12M21 20L16 20M12 20L3 20M14 2L14 6M8 10L8 14M16 18L16 22","smartphone":"M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-16a2 2 0 0 1 2 -2zM12 18h.01","smile":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0zM8 14s1.5 2 4 2 4-2 4-2M9 9L9.01 9M15 9L15.01 9","smile-plus":"M22 11v1a10 10 0 1 1-9-10M8 14s1.5 2 4 2 4-2 4-2M9 9L9.01 9M15 9L15.01 9M16 5h6M19 2v6","snowflake":"M2 12L22 12M12 2L12 22M20 16l-4 -4 4 -4M4 8l4 4 -4 4M16 4l-4 4 -4 -4M8 20l4 -4 4 4","soup":"M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9ZM7 21h10M19.5 12 22 6M16.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.73 1.62M11.25 3c.27.1.8.53.74 1.36-.05.83-.93 1.2-.98 2.02-.06.78.33 1.24.72 1.62M6.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.74 1.62","sparkles":"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0zM20 3v4M22 5h-4M4 17v2M5 18H3","sprout":"M7 20h10M10 20c5.5-2.5.8-6.4 3-10M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8zM14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z","square":"M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z","star":"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z","sun":"M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0zM12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41","sunrise":"M12 2v8M4.93 10.93l1.41 1.41M2 18h2M20 18h2M19.07 10.93l-1.41 1.41M22 22H2M8 6l4 -4 4 4M16 18a4 4 0 0 0-8 0","target":"M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0zM6 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0zM10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0z","timer":"M10 2L14 2M12 14L15 11M4 14a8 8 0 1 0 16 0a8 8 0 1 0 -16 0z","traffic-cone":"M9.3 6.2a4.55 4.55 0 0 0 5.4 0M7.9 10.7c.9.8 2.4 1.3 4.1 1.3s3.2-.5 4.1-1.3M13.9 3.5a1.93 1.93 0 0 0-3.8-.1l-3 10c-.1.2-.1.4-.1.6 0 1.7 2.2 3 5 3s5-1.3 5-3c0-.2 0-.4-.1-.5ZM7.5 12.2l-4.7 2.7c-.5.3-.8.7-.8 1.1s.3.8.8 1.1l7.6 4.5c.9.5 2.1.5 3 0l7.6-4.5c.7-.3 1-.7 1-1.1s-.3-.8-.8-1.1l-4.7-2.8","trash-2":"M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11L10 17M14 11L14 17","tree-deciduous":"M8 19a4 4 0 0 1-2.24-7.32A3.5 3.5 0 0 1 9 6.03V6a3 3 0 1 1 6 0v.04a3.5 3.5 0 0 1 3.24 5.65A4 4 0 0 1 16 19ZM12 19v3","tree-pine":"M17 14l3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17ZM12 22v-3","trending-down":"M22 17L13.5 8.5L8.5 13.5L2 7M16 17L22 17L22 11","trending-up":"M22 7L13.5 15.5L8.5 10.5L2 17M16 7L22 7L22 13","triangle":"M13.73 4a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z","triangle-alert":"M21.73 18l-8 -14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01","trophy":"M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z","type":"M4 7L4 4L20 4L20 7M9 20L15 20M12 4L12 20","undo-2":"M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11","upload":"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8L12 3L7 8M12 3L12 15","user":"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M8 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z","utensils":"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7","wallet":"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4","waves":"M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1","wheat":"M2 22 16 8M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94ZM7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94ZM11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94ZM20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4ZM11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0ZM15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0ZM19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z","wind":"M12.8 19.6A2 2 0 1 0 14 16H2M17.5 8a2.5 2.5 0 1 1 2 4H2M9.8 4.4A2 2 0 1 1 11 8H2","x":"M18 6 6 18M6 6l12 12","zap":"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"};

/* Иконки, которые выглядят лучше с заливкой */
const FILL = { dot:1, star:1, play:1 };

/* ── Эмодзи → иконка (для данных, сохранённых раньше) ── */
const LEGACY = {"✏":"pencil","✍":"pen-line","🔄":"refresh-cw","⏸":"pause","➕":"plus","➗":"divide","✅":"circle-check","❌":"circle-x","⚠":"triangle-alert","🏠":"house","📅":"calendar","🗓":"calendar-days","🥗":"salad","🧠":"brain","📊":"chart-column","👤":"user","💧":"droplet","🎯":"target","🔥":"flame","📋":"clipboard-list","🏆":"trophy","🏅":"medal","⭐":"star","🌟":"star","✨":"sparkles","🎉":"party-popper","🚀":"rocket","💡":"lightbulb","⚡":"zap","💯":"percent","💎":"gem","😴":"bed-double","💤":"moon-star","🌙":"moon","🌌":"moon-star","🌅":"sunrise","☀":"sun","🌤":"cloud-sun","😞":"frown","😐":"meh","🙂":"smile","😄":"laugh","🤩":"smile-plus","🙏":"hand-heart","👋":"hand","🧘":"flower-2","🌬":"wind","💨":"wind","💗":"heart-pulse","❤":"heart","💪":"dumbbell","🏋":"dumbbell","🏃":"footprints","🚶":"person-standing","💊":"pill","🦷":"smile","🚿":"shower-head","🧹":"brush","📵":"smartphone","🚭":"cigarette-off","⚖":"scale","🧮":"calculator","⏱":"timer","⏰":"alarm-clock","🌱":"sprout","🌿":"leaf","🌳":"tree-deciduous","🌾":"wheat","❄":"snowflake","🍀":"clover","🌊":"waves","🪐":"orbit","🌸":"flower","🌺":"cherry","🌈":"rainbow","🦋":"feather","🍎":"apple","🥦":"leafy-green","🥜":"nut","🍗":"drumstick","🥛":"milk","🍫":"candy","☕":"coffee","🍯":"soup","🥩":"beef","🍔":"sandwich","🍽":"utensils","📖":"book-open","📚":"library","📓":"notebook-pen","📝":"notebook-pen","📦":"package","💼":"briefcase","💰":"wallet","🔗":"link","⛓":"link-2","🧭":"compass","🤖":"bot","🎨":"palette","🎵":"music","🧩":"puzzle","🔢":"hash","🎚":"sliders-horizontal","🎛":"sliders-horizontal","🔀":"shuffle","♾":"infinity","💀":"skull","🃏":"layers","🎲":"dices","🗝":"key-round","⚓":"anchor","🚦":"traffic-cone","🔤":"type","🔲":"grid-3x3","⬜":"square","🔷":"diamond","🔺":"triangle","🔍":"search","🕸":"radar","⚙":"settings","💾":"save","📤":"upload","📥":"download","🗑":"trash-2","📷":"camera","🖼":"image","📄":"file-text","🇬🇧":"languages","🦉":"bird","🐺":"dog","🦊":"cat","🐙":"fish","🦁":"paw-print","🐬":"fish"};

/* ── Наборы для выбора иконки пользователем ── */
const SETS = {
  habit:    ['droplet','cigarette-off','book-open','flower-2','pen-line','footprints','salad','dumbbell','person-standing','target','sun','moon','brain','pill','smile','notebook-pen','palette','music','leaf','hand-heart','moon-star','shower-head','apple','smartphone','brush'],
  goal:     ['target','trophy','dumbbell','briefcase','wallet','library','heart','sprout','palette','languages','house','book-open','music','bike','mountain','graduation-cap','plane','camera','calendar','rocket'],
  template: ['briefcase','leaf','house','clipboard-list','sun','moon','dumbbell','plane','book-open','utensils','coffee','heart','rocket','calendar','brain','sparkles'],
  avatar:   ['brain','rocket','bird','dog','cat','fish','paw-print','star','zap','target','puzzle','gem']
};

/* ── Доступность: русские подписи для кнопок, где есть только иконка ── */
const LABELS = {
  'check':'Готово','circle-check':'Выполнено','x':'Закрыть','circle-x':'Отмена','pencil':'Изменить','pen-line':'Изменить',
  'trash-2':'Удалить','plus':'Добавить','arrow-left':'Назад','arrow-right':'Далее','arrow-up':'Выше','arrow-down':'Ниже',
  'arrow-up-down':'Переместить','rotate-ccw':'Сбросить','undo-2':'Отменить','refresh-cw':'Обновить','play':'Запустить','pause':'Пауза',
  'lightbulb':'Подсказка','settings':'Настройки','droplet':'Вода','trophy':'Достижения','star':'Избранное','calendar':'Календарь',
  'calendar-days':'Календарь','search':'Поиск','camera':'Фото','upload':'Загрузить','download':'Скачать','save':'Сохранить','link':'Ссылка',
  'timer':'Таймер','alarm-clock':'Напоминание','snowflake':'Заморозка','tree-deciduous':'Сад','user':'Профиль','house':'Главная',
  'brain':'Тренировка мозга','heart':'Любимое','moon':'Ночь','sun':'День','hand':'Привет','target':'Цель','sparkles':'Подобрать',
  'chart-column':'Статистика','salad':'Питание','sprout':'Дерево','lock':'Закрыто','minus':'Уменьшить','bell':'Напоминание','bell-ring':'Напоминание',
  'share-2':'Поделиться','gift':'Награда','award':'Награда','chevron-down':'Развернуть','chevron-up':'Свернуть','trending-up':'Рост','clock':'Время','flag':'Флаг','tree-pine':'Ёлка','calendar-plus':'Добавить в календарь'
};
const ICON_LABEL = n => LABELS[n] || n.replace(/-/g, ' ');

const NS = 'http://www.w3.org/2000/svg';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* ── Регулярка токенов: :name:  |  эмодзи из словаря ── */
const names = Object.keys(P).sort((a, b) => b.length - a.length).map(reEsc).join('|');
const legacyKeys = Object.keys(LEGACY).sort((a, b) => b.length - a.length).map(reEsc).join('|');
const TOKEN_SRC = ':(' + names + '):|(' + legacyKeys + ')[\\uFE0F\\uFE0E]?';
const EMOJI_TEST = /[\u2190-\u21FF\u2300-\u23FF\u2600-\u27BF\u2B00-\u2BFF\u{1F000}-\u{1FAFF}]/u;
const mayHave = t => t.indexOf(':') > -1 || EMOJI_TEST.test(t);

/* Разбор строки на части: [{t:'текст'} | {i:'имя'}] */
function split(text){
  const re = new RegExp(TOKEN_SRC, 'g');
  const out = []; let last = 0, m;
  text = String(text == null ? '' : text);
  while ((m = re.exec(text))){
    const n = m[1] || LEGACY[m[2]];
    if (!n || !P[n]) continue;
    if (m.index > last) out.push({ t: text.slice(last, m.index) });
    out.push({ i: n });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ t: text.slice(last) });
  return out;
}

/* Убрать иконки из строки (для уведомлений, .ics, confirm, атрибутов) */
function strip(text){
  return String(text == null ? '' : text)
    .replace(new RegExp(TOKEN_SRC, 'g'), (all, a, b) => (a || LEGACY[b]) ? '' : all)
    .replace(/[ \t]{2,}/g, ' ').trim();
}

/* Любое значение (шорткод / эмодзи / имя) → ':name:' | исходная строка */
function token(v){
  if (v == null || v === '') return '';
  const s = String(v).trim();
  let m = s.match(/^:([a-z0-9-]+):$/);
  if (m && P[m[1]]) return s;
  const key = s.replace(/[\uFE0F\uFE0E]/g, '');
  if (LEGACY[key]) return ':' + LEGACY[key] + ':';
  if (P[s]) return ':' + s + ':';
  return s;
}
/* Любое значение → имя иконки или null */
function nameOf(v){
  const t = token(v), m = /^:([a-z0-9-]+):$/.exec(t);
  return m && P[m[1]] ? m[1] : null;
}

/* ── Генерация SVG ── */
const cls = (n, extra) => 'ic ic-' + n + (FILL[n] ? ' ic-fill' : '') + (extra ? ' ' + extra : '');

function html(name, extra){
  const n = nameOf(name); if (!n) return '';
  return '<svg class="' + cls(n, extra) + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + P[n] + '"/></svg>';
}
function el(name, extra){
  const n = nameOf(name); if (!n) return null;
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('class', cls(n, extra));
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('focusable', 'false');
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', P[n]);
  s.appendChild(p);
  return s;
}

/* ── Гидратация DOM ── */
const SKIP = { SCRIPT:1, STYLE:1, TEXTAREA:1, TITLE:1, NOSCRIPT:1 };
const ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];

function sizeClass(parent){
  /* Крупные иконки рисуем тоньше — выглядят дороже */
  const fs = parent && parent.style && parseFloat(parent.style.fontSize);
  return fs >= 30 ? 'ic-lg' : '';
}

function processText(tn){
  const parent = tn.parentNode;
  if (!parent) return;
  const txt = tn.nodeValue;
  if (!txt || !mayHave(txt)) return;
  const tag = parent.nodeName;
  if (SKIP[tag]) return;
  if (tag === 'OPTION'){ tn.nodeValue = strip(txt); return; }   // в <option> SVG невозможен

  const parts = split(txt);
  if (!parts.some(p => p.i)) return;
  const extra = sizeClass(parent);
  const frag = document.createDocumentFragment();
  parts.forEach(p => frag.appendChild(p.i ? el(p.i, extra) : document.createTextNode(p.t)));
  parent.replaceChild(frag, tn);
}

function cleanAttrs(root){
  const list = root.querySelectorAll ? root.querySelectorAll('[title],[aria-label],[placeholder],[alt]') : [];
  const fix = e => ATTRS.forEach(a => {
    const v = e.getAttribute(a);
    if (v && mayHave(v)){ const s = strip(v); if (s !== v) e.setAttribute(a, s); }
  });
  if (root.nodeType === 1) fix(root);
  list.forEach(fix);
}

/* Кнопки без текста получают aria-label (по title или по иконке); модалки — role="dialog" */
function labelControls(root){
  const fix = b => {
    if (b.getAttribute('aria-label')) return;
    if ((b.textContent || '').replace(/\s+/g, '').length) return;           // у кнопки есть видимый текст
    const t = b.getAttribute('title');
    if (t){ b.setAttribute('aria-label', t); return; }
    const sv = b.querySelector('svg.ic');
    const m = sv && /(?:^|\s)ic-([a-z0-9-]+)/.exec(sv.getAttribute('class') || '');
    if (m && LABELS[m[1]]) b.setAttribute('aria-label', LABELS[m[1]]);
  };
  if (root.nodeType === 1 && /^(BUTTON|A)$/.test(root.nodeName)) fix(root);
  if (root.querySelectorAll){
    root.querySelectorAll('button:not([aria-label]),a:not([aria-label]),[role="button"]:not([aria-label])').forEach(fix);
    root.querySelectorAll('.modal:not([role])').forEach(m => { m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); });
  }
  if (root.nodeType === 1 && root.classList && root.classList.contains('modal') && !root.getAttribute('role')){
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
  }
}

function hydrate(root){
  root = root || document.body;
  if (!root) return;
  if (root.nodeType === 3){ processText(root); return; }
  if (root.nodeType !== 1) return;
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const list = []; let n;
  while ((n = tw.nextNode())) list.push(n);
  list.forEach(processText);
  cleanAttrs(root);
  labelControls(root);
}

let mo = null;
function start(){
  if (mo || !document.body) return;
  hydrate(document.body);
  mo = new MutationObserver(recs => {
    for (const r of recs){
      if (r.type === 'characterData'){ if (r.target.isConnected) processText(r.target); }
      else r.addedNodes.forEach(nd => { if (nd.isConnected) hydrate(nd); });
    }
    mo.takeRecords();                      // свои же изменения не обрабатываем повторно
  });
  mo.observe(document.body, { childList:true, subtree:true, characterData:true });
}

/* ── Canvas (отчёты) ── */
const pathCache = {};
function draw(ctx, name, x, y, size, color, lw){
  const n = nameOf(name);
  if (!n){                                    // неизвестное значение — рисуем как обычный текст
    if (name){
      ctx.save(); ctx.font = Math.round(size * 0.9) + 'px -apple-system, sans-serif';
      ctx.fillStyle = color || '#1B211D'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(String(name), x, y + size * 0.82); ctx.restore();
    }
    return;
  }
  if (typeof Path2D === 'undefined') return;
  const p = pathCache[n] || (pathCache[n] = new Path2D(P[n]));
  ctx.save();
  ctx.translate(x, y);
  const k = size / 24; ctx.scale(k, k);
  ctx.strokeStyle = color || '#1B211D';
  ctx.fillStyle = color || '#1B211D';
  ctx.lineWidth = lw || 1.8;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (FILL[n]) ctx.fill(p);
  ctx.stroke(p);
  ctx.restore();
}
/* Текст с иконками в строке. Возвращает ширину. opt: {size, color, align, gap} */
function rich(ctx, text, x, y, opt){
  opt = opt || {};
  const fs = parseFloat((ctx.font.match(/(\d+(?:\.\d+)?)px/) || [])[1]) || 14;
  const size = opt.size || Math.round(fs * 1.05);
  const gap = opt.gap != null ? opt.gap : Math.round(fs * 0.3);
  const color = opt.color || ctx.fillStyle;
  const align = opt.align || ctx.textAlign || 'left';
  const parts = split(text);
  let w = 0;
  parts.forEach(p => { w += p.i ? size + gap : ctx.measureText(p.t).width; });
  let cx = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
  const prevAlign = ctx.textAlign; ctx.textAlign = 'left';
  parts.forEach(p => {
    if (p.i){ draw(ctx, p.i, cx, y - size * 0.82, size, color, opt.lw); cx += size + gap; }
    else { ctx.fillText(p.t, cx, y); cx += ctx.measureText(p.t).width; }
  });
  ctx.textAlign = prevAlign;
  return w;
}

/* ── Пикер иконки (замена текстового поля «Эмодзи») ── */
function picker(o){
  const set = (o.icons || SETS[o.set || 'goal'] || SETS.goal);
  const cur = nameOf(o.value);
  const val = token(o.value) || ':' + set[0] + ':';
  return '<div class="ic-picker" data-ic-picker style="--cols:' + (o.cols || 5) + '">'
    + '<input type="hidden" id="' + esc(o.id) + '" value="' + esc(val) + '">'
    + set.map(n => '<button type="button" class="ic-pick' + (n === cur ? ' on' : '') + '" data-ic=":' + n + ':" aria-label="' + ICON_LABEL(n) + '">' + html(n) + '</button>').join('')
    + '</div>';
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.ic-pick');
  if (!b) return;
  const box = b.closest('[data-ic-picker]'); if (!box) return;
  box.querySelectorAll('.ic-pick').forEach(x => x.classList.toggle('on', x === b));
  const inp = box.querySelector('input[type="hidden"]');
  if (inp){ inp.value = b.dataset.ic; inp.dispatchEvent(new Event('change', { bubbles:true })); }
});

/* ── Публичный API ── */
window.NLIcons = { html, el, hydrate, strip, token, nameOf, split, draw, rich, picker, sets: SETS,
                   has: n => !!P[n], list: () => Object.keys(P) };
window.IC = html;

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
})();
