import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const fontFamily = "Oswald";

/**
 * Oswald — узкий гротеск с кириллицей, привычный для тиктоковских подписей.
 * Файл лежит в `public/fonts/`, а не тянется из сети: рендер не зависит от
 * интернета и не падает на прокси. Лицензия OFL — рядом в Oswald-OFL.txt.
 *
 * loadFont сам придерживает рендер, пока шрифт не загрузится.
 */
loadFont({
  family: fontFamily,
  url: staticFile("fonts/Oswald.ttf"),
  // переменный шрифт: одна начертанием покрывает весь диапазон
  weight: "200 700",
  format: "truetype",
});
