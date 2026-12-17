import { characters, type Character } from "./characters.js";

// 必ず存在するHTML要素を取得します。
function element<T extends HTMLElement>(selector: string): T {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`要素が見つかりません: ${selector}`);
  return found;
}
const search = element<HTMLInputElement>("#search");
const list = element<HTMLDivElement>("#character-list");
const count = element<HTMLParagraphElement>("#count");
const empty = element<HTMLParagraphElement>("#empty-message");
const listView = element<HTMLElement>("#list-view");
const detailView = element<HTMLElement>("#detail-view");

// 全角・半角と英字の大小を揃え、カタカナをひらがなに変換します。
function normalize(value: string): string {
  return value.normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g,
    (char) => String.fromCharCode(char.charCodeAt(0) - 0x60));
}

// 文字列をHTMLとして解釈させずに要素を作ります。
function make<K extends keyof HTMLElementTagNameMap>(tag: K, text = "", className = ""): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function makeImage(src: string, alt: string, className: string): HTMLImageElement {
  const image = document.createElement("img");
  image.src = src;
  image.alt = alt;
  image.className = className;
  // 仮の画像がない間は共通のプレースホルダーを表示します。
  image.addEventListener("error", () => {
    image.src = "images/placeholder.svg";
    image.alt = `${alt}（画像準備中）`;
  }, { once: true });
  return image;
}

function renderList(): void {
  const query = normalize(search.value.trim());
  const sort = document.querySelector<HTMLInputElement>('input[name="sort"]:checked')?.value;
  const filtered = characters.filter((character) =>
    [character.nameJa, character.nameEn, character.reading].some((value) => normalize(value).includes(query))
  );
  // filterの結果は新しい配列なので、元のデータの順序は変わりません。
  filtered.sort((a, b) => sort === "english"
    ? a.nameEn.localeCompare(b.nameEn, "en")
    : a.reading.localeCompare(b.reading, "ja"));
  list.replaceChildren();
  filtered.forEach((character, index) => {
    const button = make("button", "", "character-card");
    button.type = "button";
    button.setAttribute("aria-label", `${character.nameJa}の対策を見る`);
    const imageArea = make("div", "", "card-image");
    imageArea.append(make("span", String(index + 1).padStart(2, "0"), "card-number"));
    imageArea.append(makeImage(character.image, character.nameJa, "portrait"));
    imageArea.append(make("span", "VIEW PROFILE ↗", "card-action"));
    const info = make("div", "", "card-info");
    const names = make("div");
    names.append(make("span", character.nameEn.toUpperCase(), "english-name"));
    names.append(make("h3", character.nameJa));
    info.append(names, make("span", "↗", "arrow"));
    button.append(imageArea, info);
    button.addEventListener("click", () => showDetail(character));
    list.append(button);
  });
  count.textContent = `${filtered.length} CHARACTERS`;
  empty.hidden = filtered.length !== 0;
}

function showDetail(character: Character): void {
  detailView.replaceChildren();
  const back = make("button", "← 一覧に戻る", "back-button");
  back.type = "button";
  back.addEventListener("click", () => {
    detailView.hidden = true;
    listView.hidden = false;
    // 戻ったことをキーボードや読み上げ利用者に伝えます。
    search.focus();
  });
  const hero = make("div", "", "detail-hero");
  const heading = make("div");
  heading.append(make("p", "CHARACTER GUIDE / " + character.nameEn.toUpperCase(), "eyebrow"));
  const title = make("h1", character.nameJa);
  title.id = "detail-title";
  heading.append(title, make("p", character.nameEn.toUpperCase(), "detail-english"));
  hero.append(heading, makeImage(character.image, character.nameJa, "detail-image"));
  const moves = make("section", "", "detail-section");
  moves.append(make("p", "01 / MOVE RANGE", "eyebrow"), make("h2", "主な技の距離（リーチ）"));
  const moveGrid = make("div", "", "detail-grid");
  character.moves.forEach((move) => {
    const card = make("article", "", "detail-card");
    card.append(makeImage(move.image, `${move.name}の画像`, "move-image"), make("h3", move.name));
    moveGrid.append(card);
  });
  moves.append(moveGrid);
  const counters = make("section", "", "detail-section");
  counters.append(make("p", "02 / COUNTERMEASURES", "eyebrow"), make("h2", "主な対策"));
  const counterGrid = make("div", "", "detail-grid");
  character.countermeasures.forEach((counter) => {
    const card = make("article", "", "detail-card");
    const video = document.createElement("video");
    video.controls = true;
    video.preload = "none";
    video.src = counter.video;
    video.setAttribute("aria-label", `${character.nameJa}の対策動画`);
    card.append(video, make("p", counter.description));
    counterGrid.append(card);
  });
  counters.append(counterGrid);
  detailView.append(back, hero, moves, counters);
  listView.hidden = true;
  detailView.hidden = false;
  title.tabIndex = -1;
  title.focus();
}

// 入力やラジオボタンの変更のたびに、絞り込みと並び替えをやり直します。
search.addEventListener("input", renderList);
document.querySelectorAll<HTMLInputElement>('input[name="sort"]').forEach((radio) =>
  radio.addEventListener("change", renderList)
);
renderList();
