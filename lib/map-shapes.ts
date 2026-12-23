/* Traced from the YourPlace Figma neighbourhood map. Coordinates share one frame: 84 170 904 660. */
/** `at` is the roomiest point inside the region, found by measuring, so its number never touches an edge. */
export interface Shape { points: string; at: [number, number] }
export const FRAME = { x: 84, y: 170, w: 904, h: 660 };

export const victoriaShapes: Record<string, Shape> = {
  langford: { points: "153,452 278,457 365,538 380,562 402,577 420,652 366,740 326,774 146,763 116,545 161,535", at: [264, 640] },
  "view-royal": { points: "401,416 500,384 507,420 517,465 550,519 532,544 481,537 441,595 402,575 378,560 363,535", at: [451, 480] },
  "royal-oak-cordova-bay": { points: "584,216 667,216 680,335 678,365 671,425 690,510 668,496 552,519 519,462 501,365 509,327 594,330", at: [593, 412] },
  "gordon-head": { points: "682,361 757,382 835,363 955,566 948,591 890,597 728,533 690,512 673,425", at: [785, 461] },
  "uptown-swan-lake": { points: "555,521 668,498 727,535 686,628 640,637 612,566", at: [663, 554] },
  "gorge-tillicum": { points: "551,523 610,566 637,634 608,622 594,632 541,599 487,580 478,566 490,543 533,546", at: [558, 571] },
  "esquimalt-vic-west": { points: "480,540 476,570 487,583 541,602 597,634 628,672 629,700 580,693 540,733 520,733 437,681 434,662 463,655 441,622 441,597", at: [518, 660] },
  "james-bay-downtown": { points: "600,632 608,624 637,637 684,630 667,776 627,782 578,762 567,741 580,697 625,705 632,680", at: [627, 736] },
  "oak-bay-fairfield": { points: "730,537 875,602 860,768 752,783 725,774 687,796 668,778 688,628", at: [776, 673] },
};

/* A first sketch of Kelowna around Okanagan Lake, for orientation. Not a statement of where lessons are offered. */
export const kelownaShapes: Record<string, Shape> = {
  west: { points: "116,420 250,372 330,440 372,520 350,600 300,690 240,796 108,760", at: [235, 580] },
  glenmore: { points: "480,250 590,226 640,330 650,430 560,450 480,420 450,330", at: [552, 350] },
  downtown: { points: "455,425 478,422 560,453 565,540 470,545 420,490", at: [496, 500] },
  rutland: { points: "644,330 760,312 802,420 782,544 660,540 653,430", at: [722, 436] },
  black: { points: "764,312 930,362 954,520 870,604 786,544 806,420", at: [874, 456] },
  mission: { points: "470,547 567,543 602,640 540,700 440,690 425,610", at: [512, 616] },
  southeast: { points: "569,543 784,546 802,660 700,792 500,802 440,694 542,704 604,640", at: [676, 678] },
};
