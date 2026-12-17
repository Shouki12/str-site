// このファイルにデータを足すと、一覧と詳細に自動で反映されます。
export interface Move {
  name: string;
  image: string;
}

export interface Countermeasure {
  description: string;
  video: string;
}

export interface Character {
  id: string;
  nameJa: string;
  nameEn: string;
  reading: string; // ひらがなで入力します。
  image: string;
  moves: Move[];
  countermeasures: Countermeasure[];
}

export const characters: Character[] = [
  {
    id: "ryu", nameJa: "リュウ", nameEn: "Ryu", reading: "りゅう",
    image: "images/ryu.png",
    moves: [{ name: "ここに記入", image: "images/ryu-move.png" }],
    countermeasures: [{ description: "ここに記入", video: "videos/ryu.mp4" }],
  },
  {
    id: "ken", nameJa: "ケン", nameEn: "Ken", reading: "けん",
    image: "images/ken.png",
    moves: [{ name: "ここに記入", image: "images/ken-move.png" }],
    countermeasures: [{ description: "ここに記入", video: "videos/ken.mp4" }],
  },
  {
    id: "chun-li", nameJa: "春麗", nameEn: "Chun-Li", reading: "ちゅんりー",
    image: "images/chun-li.png",
    moves: [{ name: "ここに記入", image: "images/chun-li-move.png" }],
    countermeasures: [{ description: "ここに記入", video: "videos/chun-li.mp4" }],
  },
];
