import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

export const fontFamily = "Oswald";

/**
 * Oswald — узкий гротеск с кириллицей, привычный для тиктоковских подписей.
 * Файл лежит в `public/fonts/`, а не тянется из сети: рендер не зависит от
 * интернета и не падает на прокси. Лицензия OFL — рядом в Oswald-OFL.txt.
 *
 * Загружаем вручную, а не через @remotion/fonts, чтобы задать свой таймаут:
 * на тяжёлых кадрах (переходы со смазом) рендер-поток занят надолго, и
 * дефолтных 28 секунд шрифту не хватает — рендер падал в середине ролика.
 */
const handle = delayRender("Загрузка шрифта Oswald", {
  timeoutInMilliseconds: 120_000,
  retries: 2,
});

const font = new FontFace(
  fontFamily,
  `url('${staticFile("fonts/Oswald.ttf")}') format('truetype')`,
  // переменный шрифт: одно начертание покрывает весь диапазон
  { weight: "200 700" },
);

font
  .load()
  .then(() => {
    document.fonts.add(font);
    continueRender(handle);
  })
  .catch((err) => cancelRender(err));
