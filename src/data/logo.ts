// RN Creative mark, shared by the logo and the Brand & Graphic Design card.
// Drawn in a 61 61 307 306 box. `shade` marks the darker diagonal.
export const mark: { d: string; shade?: boolean }[] = [
  { d: "M61 122.029L106.139 80.9993L366.092 366.986L284 366.986L61 122.029Z", shade: true },
  { d: "M61 122L61 61L274 61L274 122L61 122Z" },
  { d: "M61 245L61 184L277 184L277 245L61 245Z" },
  { d: "M276.513 61C326.992 61 367.914 102.207 367.914 153.038C367.914 203.869 326.992 245.076 276.513 245.076C236.822 245.076 203.042 219.599 190.415 184H276C293.121 184 307 170.121 307 153C307 135.879 293.121 122 276 122H190.441C203.089 86.4405 236.85 61.0001 276.513 61Z" },
  { d: "M254.104 367H172.006L61 245V183.998H87.7607L254.104 367Z" },
];

export const tone = (shade?: boolean) => (shade ? "text-[#010101] dark:text-[#879603]" : "text-[#010101] dark:text-primary");
