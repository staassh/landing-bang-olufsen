# Лабораторна робота №10 — адаптивний лендінг Bang & Olufsen

**Варіант 1: B&O — BEM + SMACSS.** Сторінка зверстана за макетом (сторінка `v2 B&O`) у трьох ширинах — 320, 744 і 1260 px — і коректно тягнеться від 320 до 1920 px і більше. JavaScript не використовується: єдиний модуль `src/main.js` лише імпортує SCSS, щоб Vite зібрав і підключив CSS (у `dist` це порожній бандл без коду — так дозволяє методичка).

- Макет: [Figma — BOSE New Version, сторінка v2 B&O](https://www.figma.com/design/xIVUXiPZ3hdpEFiIC0qbTL/BOSE-New-Version?node-id=6817-211)
- Демо: <https://staassh.github.io/landing-bang-olufsen/>

## Стек

Vite + Vituum + Pug, Dart Sass (SCSS), PostCSS (Autoprefixer + `.browserslistrc`), Sharp, Prettier (+ `@prettier/plugin-pug`), Stylelint (`stylelint-config-standard-scss`), Husky + lint-staged, GitHub Actions → GitHub Pages. Усі інструменти встановлені як `devDependencies`.

## Команди

| Команда           | Що робить                                                                      |
| ----------------- | ------------------------------------------------------------------------------ |
| `npm install`     | встановлює залежності (і pre-commit хук Husky)                                 |
| `npm run dev`     | dev-сервер Vite з гарячим перезавантаженням                                    |
| `npm run build`   | продакшн-збірка в `dist/` (мініфікований CSS; бандл Vite лише підключає стилі) |
| `npm run preview` | локальний перегляд зібраного `dist/`                                           |
| `npm run images`  | Sharp: `src/assets/images/raw` → AVIF + WebP + JPEG кількох ширин              |
| `npm run lint`    | Stylelint для `src/**/*.scss` + `prettier --check .`                           |
| `npm run format`  | Prettier `--write` для всього проєкту                                          |

Pre-commit хук запускає `lint-staged`: Stylelint `--fix` і Prettier для змінених файлів, тож коміт із помилками лінтера блокується.

## Структура проєкту

```
src/
├── main.js                  # точка входу Vite: лише import './styles/main.scss'
├── pages/index.pug          # сторінка: extends layout + include секцій
├── layouts/default.pug      # html, head, header, menu, main, footer
├── includes/                # head (meta, preload шрифту, стилі), вектор логотипа
├── components/              # header, menu, hero, recommended, categories, timeless, footer
├── mixins/                  # picture (AVIF/WebP/JPEG + art direction), icon/logo, ui-блоки
├── data/                    # масиви об'єктів: товари, категорії, навігація, контакти, зображення
├── assets/images/raw/       # майстер-кадри з Figma (вже обрізані під кожен брейкпоінт)
└── styles/                  # SMACSS (див. нижче)
public/
├── assets/fonts/            # Manrope (variable 400–700) і Inter 700 — WOFF2, латиниця
├── assets/images/           # результат npm run images
└── favicon.svg
scripts/                     # optimize-images.js + images.config.js (ширини)
```

## Декомпозиція сторінки на BEM-блоки

```
header (l-header)            logo · phone (__number, __icon) · burger
menu (#menu, :target)        logo · menu__close · nav (__list, __item, __link) · menu__link
hero                         __image (picture) · __content · __title (h1)
recommended (l-section)      section-title · ul.l-grid > li.product-card.recommended__item × 3
categories (l-section)       section-title · category × 3 (мікс categories__item) · button
  category                   __media (l-grid) · __item · __image · __title
timeless (l-section)         __image · __body · section-title · __text
contacts (l-footer)          section-title · contact-form (field × 3, button) · contact-list
```

Однакові за виглядом елементи — один блок: логотип у шапці й меню — блок `logo`; усі заголовки секцій — `section-title`; обидві кнопки — `button`; три поля форми — `field` (модифікатор `field__control--textarea`); іконки — блок `icon` (`icon--phone`, `icon--burger`, `icon--close`).

Блоки не задають собі зовнішніх відступів і положення — це робить батьківський блок через мікс: `product-card recommended__item` (картка — це `li` списку), `category categories__item`, `button categories__button`, `button contact-form__submit`, `section-title contacts__title`. Відстані між секціями — через layout-клас `l-section` / `l-footer`.

## Архітектура стилів (BEM + SMACSS)

```
src/styles/
├── abstracts/   # _tokens, _functions (rem, c, grid), _mixins (mq, text-style, responsive…) — CSS не генерують
├── theme/       # :root custom properties з токенів (кольори, параметри сітки по брейкпоінтах)
├── base/        # @font-face, reset, html/body/a/:focus-visible — лише селектори елементів, жодного класу
├── layout/      # l-container, l-grid (+ l-grid--debug), l-header, l-section (+ --loose), l-footer
├── modules/     # BEM-блоки, один блок = один partial (header, menu, nav, product-card, category, field…)
├── state/       # глобальні стани: відкрите меню (.menu:target)
└── main.scss
```

**Порядок каскаду** в `main.scss`: `theme → base → layout → modules → state`. Спочатку змінні й найзагальніші правила для елементів, далі каркас сторінки, потім конкретні блоки, і наприкінці стани, які мають перекрити вигляд модулів за рівної специфічності. `abstracts` не генерують CSS і підключаються через `@use` у кожному partial, якому вони потрібні.

**Іменування:** `block`, `block__element`, `block--modifier`, `block__element--modifier`; layout-класи з префіксом `l-`; стани — `is-`/`has-` (у цьому проєкті стан меню реалізований через `:target`, тому окремий клас не знадобився). Модульні стани описані в самих модулях (`:hover`, `:active`, `:focus-visible`, `:user-invalid`).

**Правила (перевіряє Stylelint):** `selector-class-pattern` під BEM із префіксами `l-|is-|has-`, `selector-max-id: 0`, жодних тегових селекторів усередині блоків (`selector-max-type`), вкладеність ≤ 3, без `!important`; у `base/` заборонені класи. Медіазапити — лише через міксин `mq()`, mobile first.

## Дизайн-токени (з Figma)

| Група           | Значення                                                                                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Кольори         | ink `#1B2129`, pressed `#010810`, accent `#F98921`, surface `#F9F9F9`, cream `#FCFAEF`, text `#191919`, muted `#9393A3`, placeholder `#7E7E83`, border `#DBDBDB` |
| Шрифти          | Manrope 400/700; Inter 700 — лише номер телефону при hover у шапці                                                                                               |
| Заголовки       | hero 36/48/56, h2 32/40/48 (line-height = розмір), h3 18/25 → 24/33                                                                                              |
| Текст           | 16/22, letter-spacing 0.15px; підписи 14px; меню 22/22; телефон і CTA у меню 16/22, letter-spacing 2px                                                           |
| Радіуси         | фото 4px, кнопки й поля 8px                                                                                                                                      |
| Розміри         | шапка 72/96, hero 568/993/720, кнопка 56, поле 48 (textarea 148)                                                                                                 |
| Відступи секцій | 64 (96) / 120 / 120; заголовок → контент 48 / 56                                                                                                                 |
| Брейкпоінти     | `md` 744px, `lg` 1260px (ширини фреймів макета)                                                                                                                  |

Токени — SCSS-змінні та map-и в `abstracts/_tokens.scss`. Кольори й параметри сітки також генеруються в CSS custom properties (`theme/`), тож модулі беруть кольори як `c('accent')` → `var(--color-accent)`.

## Модульна сітка

| Ширина   | Колонки | Колонка | Gutter | Поля |
| -------- | ------- | ------- | ------ | ---- |
| 320–743  | 2       | 130     | 20     | 20   |
| 744–1259 | 6       | 80      | 24     | 72   |
| 1260+    | 12      | 63      | 24     | 120  |

- `.l-container` — поля сітки як `padding-inline`, контент обмежений `max-width: 1020px` і центрується ширше за 1260 px.
- `.l-grid` — `display: grid; grid-template-columns: repeat(var(--grid-columns), minmax(0, 1fr)); column-gap: var(--grid-gutter)`; значення змінюються в `theme/` через `mq()`.
- Елементи стоять по колонках: картки Recommended — `1 / -1` → `span 4` (3 × 4 з 12); фото категорій — `span 1 / 3 / 6`; текст Timeless — `4 / span 3` на 744 і `8 / span 5` на 1260; список контактів — `8 / span 5`.
- `.l-grid--debug` підсвічує колонки через `repeating-linear-gradient` для звірки з фреймами Grid.
- Hero і банер Timeless — на всю ширину viewport, поза сіткою.

## Зображення, шрифти, іконки

- **Фото** експортовані з Figma в оригінальному розмірі (до 2880 px). Для кожного брейкпоінта вирізаний той кадр, який видно у фреймі (art direction через `<source media>`): hero, товари, категорії й банер Timeless мають окремі кадри для мобільного і для 744/1260. `npm run images` робить з них AVIF + WebP + JPEG кількох ширин. В `<img>` є `srcset`/`sizes`, `width`/`height`; hero має `fetchpriority="high"` без lazy, решта зображень — `loading="lazy"`.
- **Кадрування** — `object-fit: cover` + `object-position` (Image logic: мобільний/планшет — FILL HEIGHT, десктоп — FILL WIDTH з центруванням по вертикалі).
- **Шрифти** — локальні WOFF2, лише латиниця й потрібні накреслення: Manrope variable 400–700 (22 КБ, `preload`), Inter 700 тільки з цифрами (6 КБ); `font-display: swap`.
- **Логотип і іконки** — інлайн SVG із фрейму Icons & Logo (координати зведені до сітки 24 × 24 й округлені до 0.01, без службових атрибутів Figma), колір через `currentColor`, у посилань-іконок — `aria-label`. Логотип у Figma — растрове зображення, тому його контур векторизовано у SVG-path (візуально збігається з оригіналом). Бургер при hover — стан тієї ж іконки (смужки 13/18/9 px через `transform: scaleX`), а не окремий файл. Favicon — монограма B&O з того ж зображення логотипа.

## Меню без JavaScript

Бургер — посилання `href="#menu"`: оверлей показується, поки він є `:target` (`state/_menu-open.scss`). Хрестик веде на `#close-menu`, а кожен пункт меню — на свою секцію, тож після переходу меню закривається само, без JS. З клавіатури: Tab до бургера → Enter → Tab одразу всередину меню. Фокус видно на всіх інтерактивних елементах (`:focus-visible`, акцентний колір). Іконки-посилання мають доступну назву через `aria-label`.

Обмеження такого підходу: меню не закривається клавішею Esc, фокус не «замикається» всередині оверлея, а відкриття меню змінює адресу (`#menu`) і повертає сторінку вгору. Варіант із чекбоксом я відкинув, бо після кліку на пункт меню оверлей лишався відкритим поверх секції.

## Стани з макета

- Телефон у шапці: при hover/focus з'являється номер (Inter 12, letter-spacing 2px) — з 744 px; на 320 номер перекрив би логотип, а фрейм Header Hovers є лише для десктопу.
- Бургер: hover — укорочені смужки. Пункти меню: hover — підкреслення 1px.
- Кнопка: default `#F98921` / hover `#1B2129` / pressed (`:active`) `#010810`, `:focus-visible`.
- Поля: default / hover (рамка `#DBDBDB`) / focus (рамка 2px `#F98921`) / заповнене (`:not(:placeholder-shown)`) / `:user-invalid`.
- Форма: візуально приховані `label`, правильні `type`, `name`, `autocomplete`, `required`; телефони й email — посилання `tel:` / `mailto:`.

## Відповідність макету (pixel perfect)

Звірка — накладання знімка сторінки на знімок фрейму (50 %) у ширинах 320, 744, 1260. Додатково я заміряв положення й розміри 95 контрольних елементів (заголовки, фото, картки, кнопки, поля, текстові блоки) відносно координат із макета:

- **1260:** 34 з 34 у межах 5 px (32 — у межах 2 px, решта — 2,5 px);
- **744:** 30 з 30 у межах 5 px (29 — у межах 2 px);
- **320:** 31 з 31 у межах 5 px (30 — у межах 2 px).

Між брейкпоінтами (перевірено 320–2560 px) горизонтального скролу немає.

| 320                                                         | 744                                                         | 1260                                                          |
| ----------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------- |
| ![PerfectPixel 320](docs/screenshots/pixel-perfect-320.jpg) | ![PerfectPixel 744](docs/screenshots/pixel-perfect-744.jpg) | ![PerfectPixel 1260](docs/screenshots/pixel-perfect-1260.jpg) |

### Розбіжності макета і як я їх розв'язав

1. **744, перша картка Recommended:** ціна стоїть на 34 px нижче опису, хоча в інших картках (і в усіх ширинах) — на 12 px. Без цього вся сторінка нижче на 744 зсувалася б на 22 px, тому відступ відтворено BEM-модифікатором `product-card--spaced` (задається в даних товару, діє лише в діапазоні 744–1259 px).
2. **Сітка 744:** у фреймі Info написано «gutter 64px», але сама сітка й усі блоки побудовані з gutter 24px (6 × 80 + 5 × 24 = 600) — використано 24px.
3. **Email:** у фреймі 320 — `hello@bang&olufsen.com`, у 744/1260 — `hello@nothing.com` (залишок із варіанта Nothing). Використано адресу B&O.
4. **Описи карток на 1260** мають текстовий блок 280px (як на мобільному), а не 324px — відтворено через `max-width` на десктопі, щоб перенос рядків збігався.
5. **Галерея категорій:** у макеті B&O фото стоять 6 + 6 колонок (а не 8 + 4, як у прикладі з методички), верстка відповідає макету.
6. **Hero на 1260:** у Figma фото розтягнуте непропорційно (1375 × 720 при пропорції 16:9); у верстці воно без спотворень — `object-fit: cover`.

## Якість

- Stylelint — 0 помилок, `prettier --check` — без зауважень.
- [W3C Nu HTML Checker](https://validator.w3.org/nu/?doc=https%3A%2F%2Fstaassh.github.io%2Flanding-bang-olufsen%2F) — «No errors or warnings to show». Pug працює в режимі `doctype: 'html'` (задано у `vite.config.js`), тому порожні елементи виводяться без `/>`, а булеві атрибути без значення.
- PageSpeed Insights:

| Режим   | Performance | Accessibility | Best Practices | SEO |
| ------- | ----------- | ------------- | -------------- | --- |
| Mobile  | 100         | 96            | 100            | 100 |
| Desktop | 100         | 96            | 100            | 100 |

Accessibility 96 — через контраст кольорів, узятих точно з макета: білий текст на `#F98921` у кнопках і сірий `#9393A3` у допоміжному тексті. Кольори не змінено, щоб не відходити від дизайну.

![W3C Validator](docs/screenshots/w3c.png)
![PageSpeed Insights — Mobile](docs/screenshots/pagespeed-mobile.png)
![PageSpeed Insights — Desktop](docs/screenshots/pagespeed-desktop.png)

## Публікація

GitHub Actions (`.github/workflows/deploy.yml`): `npm install` → `npm run images` → `npm run build` → GitHub Pages. У `vite.config.js` для збірки задано відносний `base: './'`: усі шляхи в `dist` відносні, тож той самий білд працює і на GitHub Pages (`/landing-bang-olufsen/`), і в `npm run preview`, і в локальному статичному сервері. `npm install` замість `npm ci` — щоб на Ubuntu коректно ставилися бінарники Sharp.

Відповіді на контрольні запитання — у [CONTROL_QUESTIONS.md](CONTROL_QUESTIONS.md).
