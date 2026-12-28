/* Mintvale CC0 Pixel Art Sprite & Tileset Atlas (Ninja Adventure CC0 Pack + Lighting/VFX)
 * Loads curated 16x16 pixel-art tilesets, multi-tile buildings/biomes, and 4-direction x 4-frame RPG characters.
 */
(function () {
  const T = 16;

  const IMAGE_MANIFEST = {
    // Tilesets
    floor: 'assets/na/tiles/floor.png',
    floorDetail: 'assets/na/tiles/floor_detail.png',
    nature: 'assets/na/tiles/nature.png',
    house: 'assets/na/tiles/house.png',
    element: 'assets/na/tiles/element.png',
    water: 'assets/na/tiles/water.png',
    interior: 'assets/na/tiles/interior.png',
    interiorFloor: 'assets/na/tiles/interior_floor.png',
    wallSimple: 'assets/na/tiles/wall_simple.png',
    relief: 'assets/na/tiles/relief.png',
    reliefDetail: 'assets/na/tiles/relief_detail.png',
    // Characters (64x64: 4 cols [down, up, left, right] x 4 rows [walk frames])
    Boy: 'assets/na/chars/Boy.png',
    Hunter: 'assets/na/chars/Hunter.png',
    Knight: 'assets/na/chars/Knight.png',
    KnightGold: 'assets/na/chars/KnightGold.png',
    SorcererOrange: 'assets/na/chars/SorcererOrange.png',
    SorcererBlack: 'assets/na/chars/SorcererBlack.png',
    Noble: 'assets/na/chars/Noble.png',
    Inspector: 'assets/na/chars/Inspector.png',
    Villager: 'assets/na/chars/Villager.png',
    Villager2: 'assets/na/chars/Villager2.png',
    Villager3: 'assets/na/chars/Villager3.png',
    Villager4: 'assets/na/chars/Villager4.png',
    OldMan: 'assets/na/chars/OldMan.png',
    OldMan2: 'assets/na/chars/OldMan2.png',
    Woman: 'assets/na/chars/Woman.png',
    Princess: 'assets/na/chars/Princess.png',
    // Animals & Slimes
    slime: 'assets/na/animals/slime.png',
    cat: 'assets/na/animals/cat.png',
    dog: 'assets/na/animals/dog.png',
    frog: 'assets/na/animals/frog.png',
    // Matching CC0 Pixel-Art Collectible & Equipped Item Sprites
    item_swift: 'assets/na/items/swift.png',
    item_hammer: 'assets/na/items/hammer.png',
    item_hammer_hand: 'assets/na/items/hammer_hand.png',
    item_lantern: 'assets/na/items/lantern.png',
    item_tome: 'assets/na/items/tome.png',
    item_tome_hand: 'assets/na/items/tome_hand.png',
    item_lute: 'assets/na/items/lute.png',
    item_lute_hand: 'assets/na/items/lute_hand.png',
    item_rod: 'assets/na/items/rod.png',
    item_fish: 'assets/na/items/fish.png',
    item_letter: 'assets/na/items/letter.png',
    item_coin: 'assets/na/items/coin.png',
    slimeBoss: 'assets/na/animals/slime_boss.png'
  };

  const imgs = {};
  let loadedCount = 0;
  const totalCount = Object.keys(IMAGE_MANIFEST).length;

  for (const [k, src] of Object.entries(IMAGE_MANIFEST)) {
    const im = new Image();
    im.onload = () => { loadedCount++; };
    im.onerror = () => { loadedCount++; };
    im.src = src;
    imgs[k] = im;
  }

  // Ground Tile Coordinates: [sheetKey, col, row]
  const TILES = {
    grass0: ['floor', 0, 12],
    grass1: ['floor', 1, 12],
    grass2: ['floor', 2, 12],
    grass3: ['floor', 3, 12],
    darkGrass0: ['floor', 11, 12],
    darkGrass1: ['floor', 12, 12],
    darkGrass2: ['floor', 13, 12],
    snow0: ['floor', 1, 15],
    snow1: ['floor', 2, 19],
    snow2: ['floor', 3, 19],
    dirt0: ['floor', 1, 8],
    dirt1: ['floor', 5, 8],
    dirt2: ['floor', 9, 9],
    forgeDirt: ['floor', 12, 15],
    forgeStone: ['floor', 16, 15],
    sand0: ['floor', 1, 1],
    sand1: ['floor', 5, 1],
    cobble0: ['interiorFloor', 1, 13],
    cobble1: ['interiorFloor', 5, 13],
    cobbleDark: ['interiorFloor', 12, 13],
    water0: ['water', 1, 1],
    water1: ['water', 11, 0],
    waterLily: ['water', 11, 3],
    waterFish: ['water', 11, 4],
    arcaneWater: ['water', 14, 7],
    pierH: ['water', 1, 13],
    pierV: ['water', 0, 12],
    garden: ['floor', 12, 8],
    // Full 4-Sided Cliff Walls & Walkable Staircases (Implied Verticality!)
    cliffGrayTL: ['relief', 1, 0],
    cliffGrayT: ['relief', 2, 0],
    cliffGrayTR: ['relief', 3, 0],
    cliffGrayLeft: ['relief', 1, 1],
    cliffGrayRight: ['relief', 3, 1],
    cliffGrayL: ['relief', 1, 2],
    cliffGrayM: ['relief', 2, 2],
    cliffGrayR: ['relief', 3, 2],
    cliffWarmTL: ['relief', 1, 5],
    cliffWarmT: ['relief', 2, 5],
    cliffWarmTR: ['relief', 3, 5],
    cliffWarmLeft: ['relief', 1, 6],
    cliffWarmRight: ['relief', 3, 6],
    cliffWarmL: ['relief', 1, 7],
    cliffWarmM: ['relief', 2, 7],
    cliffWarmR: ['relief', 3, 7],
    stairsStone: ['reliefDetail', 5, 0],
    stairsWarm: ['reliefDetail', 5, 3],
    // Interior Floors & Walls
    intWood: ['interiorFloor', 1, 7],
    intCream: ['interiorFloor', 1, 1],
    intStone: ['interiorFloor', 12, 7],
    intDarkStone: ['interiorFloor', 12, 13],
    intGold: ['interiorFloor', 12, 1],
    wallWarmTop: ['interior', 4, 0],
    wallWarmBot: ['interiorFloor', 1, 1],
    wallOrangeTop: ['interior', 12, 0],
    wallOrangeBot: ['interiorFloor', 12, 1],
    wallStoneTop: ['interior', 4, 10],
    wallStoneBot: ['interiorFloor', 12, 7],
    wallGreenTop: ['interior', 12, 10],
    wallGreenBot: ['interiorFloor', 12, 7]
  };

  // Floor Detail Overlays (drawn on top of ground tile): [sheetKey, col, row]
  const DETAILS = {
    daisy: ['floorDetail', 2, 0],
    petals: ['floorDetail', 3, 0],
    redFlowers: ['floorDetail', 5, 2],
    tuft1: ['floorDetail', 0, 2],
    tuft2: ['floorDetail', 1, 2],
    tuft3: ['floorDetail', 3, 2],
    clover: ['floorDetail', 6, 2],
    pebbles: ['floorDetail', 9, 0],
    darkPebbles: ['floorDetail', 0, 1],
    campWood: ['floorDetail', 0, 0],
    shell: ['floorDetail', 12, 0],
    lily: ['water', 11, 3],
    mossStep: ['reliefDetail', 0, 1],
    warmStep: ['reliefDetail', 0, 4],
    cliffPebbles: ['reliefDetail', 0, 0],
    warmPebbles: ['reliefDetail', 0, 3]
  };

  // Multi-Tile Props & Buildings: [sheetKey, col, row, wTiles, hTiles]
  const PROPS = {
    // 5 Distinct Village Buildings
    houseAbout: ['house', 0, 0, 4, 3],
    houseEducation: ['house', 19, 0, 4, 3],
    houseProjects: ['house', 23, 0, 3, 3],
    houseExperience: ['house', 12, 0, 4, 3],
    houseContact: ['house', 26, 0, 3, 3],
    // Lush Trees & Foliage (Normal, Autumn, Pine, Magical Blossom!)
    treeOak: ['nature', 3, 18, 3, 3],
    treeCluster: ['nature', 4, 2, 4, 3],
    treePine: ['nature', 0, 2, 4, 3],
    treePineSingle: ['nature', 2, 0, 2, 2],
    treeBlossom: ['nature', 0, 18, 3, 3],
    treeBlossomCluster: ['nature', 12, 2, 4, 3],
    treeBlossomSingle: ['nature', 14, 0, 2, 2],
    treeAutumn: ['nature', 9, 18, 3, 3],
    treeSnow: ['nature', 6, 18, 3, 3],
    treeSnowPine: ['nature', 8, 0, 2, 2],
    treeSnowCluster: ['nature', 8, 2, 4, 3],
    bush: ['nature', 0, 10, 1, 1],
    bushRound: ['nature', 1, 10, 1, 1],
    fern: ['nature', 4, 11, 1, 1],
    sunflower: ['nature', 0, 11, 1, 1],
    flowerRed: ['nature', 3, 11, 1, 1],
    flowerWhite: ['nature', 6, 11, 1, 1],
    stump: ['nature', 4, 8, 1, 1],
    fallenLog: ['nature', 5, 8, 1, 1],
    rockWarm: ['nature', 15, 10, 2, 2],
    rockGray: ['nature', 15, 14, 2, 2],
    // Enchanted Academy Crystals & Runes
    crystalOrange: ['nature', 0, 14, 1, 1],
    crystalBlue: ['nature', 1, 14, 1, 1],
    crystalPurple: ['nature', 2, 14, 1, 1],
    crystalGreen: ['nature', 3, 14, 1, 1],
    crystalBoulderBlue: ['nature', 6, 16, 2, 2],
    crystalBoulderOrange: ['nature', 8, 16, 2, 2],
    crystalCluster: ['nature', 4, 14, 1, 1],
    runePillar: ['element', 5, 2, 1, 1],
    stoneMonolith: ['element', 4, 2, 1, 1],
    // Blacksmith Forge & Workshop Yard
    forgeKiln: ['house', 31, 13, 2, 2],
    stoneOven: ['house', 29, 11, 2, 2],
    weaponRack1: ['house', 14, 11, 2, 1],
    weaponRack2: ['house', 14, 13, 2, 1],
    workTable: ['house', 29, 8, 2, 2],
    cauldron: ['house', 31, 10, 2, 1],
    oreCrates: ['house', 19, 14, 2, 2],
    stackedWood: ['house', 31, 16, 2, 2],
    mineCave: ['reliefDetail', 0, 7, 3, 3],
    warmCave: ['reliefDetail', 3, 7, 3, 3],
    barrels: ['element', 0, 0, 2, 1],
    bucketWater: ['element', 5, 0, 1, 1],
    supplyCart: ['element', 0, 3, 2, 2],
    supplyCartFull: ['element', 2, 3, 2, 2],
    cratesSmall: ['element', 4, 4, 2, 1],
    // Guild Hall, Town Square & Harbor
    well: ['element', 7, 1, 1, 2],
    stoneWell: ['element', 6, 1, 1, 1],
    signpost: ['element', 0, 2, 1, 1],
    noticeBoard: ['element', 1, 2, 1, 1],
    bannerRed: ['house', 23, 20, 1, 2],
    bannerGreen: ['house', 25, 20, 1, 2],
    bannerPurple: ['house', 27, 20, 1, 2],
    bannerGold: ['house', 28, 20, 1, 2],
    statueKnight: ['house', 5, 17, 2, 2],
    statueFrog: ['house', 3, 17, 2, 2],
    stoneArch: ['house', 29, 20, 3, 3],
    marketStall: ['house', 16, 16, 3, 2],
    fenceH: ['house', 10, 4, 2, 2],
    boat: ['water', 26, 0, 2, 1],
    // Interior Furniture
    bookshelfWide: ['element', 8, 7, 2, 2],
    bookshelfTall: ['element', 3, 7, 1, 2],
    pottedPlant: ['element', 0, 7, 1, 2],
    chest: ['element', 6, 0, 1, 1],
    chestOpen: ['element', 7, 0, 1, 1],
    dresser: ['element', 6, 7, 2, 2],
    tableLong: ['element', 11, 1, 4, 1],
    barCounter: ['element', 2, 10, 3, 1],
    stool: ['element', 5, 7, 1, 1],
    curtain: ['element', 9, 9, 3, 1],
    hearth: ['element', 12, 0, 1, 1],
    rugStraw: ['element', 13, 4, 3, 3],
    deskLamp: ['element', 8, 1, 1, 1],
    vase: ['element', 0, 10, 1, 1]
  };

  // Cloak key -> CC0 RPG Hero Character Sprite (zero ninjas!)
  const CLOAK_TO_HERO = {
    fern: 'Boy',
    cobalt: 'Knight',
    iris: 'SorcererOrange',
    clay: 'Hunter',
    ochre: 'Noble',
    charcoal: 'Inspector'
  };

  const DIR_COL = { down: 0, up: 1, left: 2, right: 3 };

  function isReady() {
    return loadedCount >= totalCount - 2;
  }

  // 9-Slice Organic Autotile Helper (eliminates harsh square terrain blocks!)
  // Uses a 3x3 block [baseCol..baseCol+2, baseRow..baseRow+2] on a tileset sheet.
  const AUTO_SETS = {
    dirt: ['floor', 0, 7],        // Warm dirt edged with lush grass
    darkDirt: ['floor', 11, 7],   // Dirt edged with deep forest grass
    sand: ['floor', 0, 0],        // Warm golden sand with organic edges
    forge: ['floor', 11, 14],     // Dark forge earth with stone-dirt rim
    cobble: ['interiorFloor', 0, 12], // Framed cobblestone plaza
    water: ['water', 0, 0],       // Sandy-shore ocean water
    arcane: ['water', 13, 6]      // Mystical purple arcane pond with curved rim
  };

  function drawAutoTile(g, setKey, nSame, sSame, wSame, eSame, dx, dy, ts) {
    const set = AUTO_SETS[setKey];
    if (!set) return;
    const im = imgs[set[0]];
    if (!im || !im.complete || !im.naturalWidth) return;
    const ox = !wSame ? 0 : (!eSame ? 2 : 1);
    const oy = !nSame ? 0 : (!sSame ? 2 : 1);
    g.drawImage(im, (set[1] + ox) * T, (set[2] + oy) * T, T, T, dx, dy, ts + 0.5, ts + 0.5);
  }

  function drawTile(g, key, dx, dy, ts) {
    const spec = TILES[key] || TILES.grass0;
    const im = imgs[spec[0]];
    if (!im || !im.complete || !im.naturalWidth) return;
    g.drawImage(im, spec[1] * T, spec[2] * T, T, T, dx, dy, ts + 0.5, ts + 0.5);
  }

  function drawDetail(g, key, dx, dy, ts) {
    const spec = DETAILS[key];
    if (!spec) return;
    const im = imgs[spec[0]];
    if (!im || !im.complete || !im.naturalWidth) return;
    g.drawImage(im, spec[1] * T, spec[2] * T, T, T, dx, dy, ts, ts);
  }

  function drawProp(g, key, dx, dy, wPx, hPx, tick = 0) {
    // Custom animated procedural accents for fountain, campfire, lamppost, candle table, and glowing painting/orrery
    if (key === 'stoneGolem') {
      // Towering pixel Stone Golem Guard with glowing moss & amber rune eyes!
      const cx = dx + wPx / 2, bot = dy + hPx;
      const breath = Math.sin(tick * 0.08) * 2;
      g.fillStyle = 'rgba(12, 18, 16, 0.42)';
      g.beginPath(); g.ellipse(cx, bot - 4, wPx * 0.44, hPx * 0.14, 0, 0, Math.PI * 2); g.fill();
      // Legs
      g.fillStyle = '#3a3e40';
      g.fillRect(dx + wPx * 0.2, bot - hPx * 0.28, wPx * 0.22, hPx * 0.24);
      g.fillRect(dx + wPx * 0.58, bot - hPx * 0.28, wPx * 0.22, hPx * 0.24);
      // Massive rocky torso
      g.fillStyle = '#25292b';
      g.fillRect(dx + wPx * 0.12, dy + hPx * 0.24 + breath, wPx * 0.76, hPx * 0.54);
      g.fillStyle = '#5c6366';
      g.fillRect(dx + wPx * 0.16, dy + hPx * 0.28 + breath, wPx * 0.68, hPx * 0.46);
      g.fillStyle = '#788084';
      g.fillRect(dx + wPx * 0.2, dy + hPx * 0.3 + breath, wPx * 0.6, hPx * 0.18);
      // Heavy stone fists
      g.fillStyle = '#25292b';
      g.fillRect(dx + 2, dy + hPx * 0.44 + breath, wPx * 0.18, hPx * 0.34);
      g.fillRect(dx + wPx * 0.8, dy + hPx * 0.44 + breath, wPx * 0.18, hPx * 0.34);
      g.fillStyle = '#6c7478';
      g.fillRect(dx + 5, dy + hPx * 0.48 + breath, wPx * 0.12, hPx * 0.26);
      g.fillRect(dx + wPx * 0.83, dy + hPx * 0.48 + breath, wPx * 0.12, hPx * 0.26);
      // Head & mossy crown
      g.fillStyle = '#25292b';
      g.fillRect(dx + wPx * 0.28, dy + hPx * 0.08 + breath, wPx * 0.44, hPx * 0.24);
      g.fillStyle = '#6d7579';
      g.fillRect(dx + wPx * 0.32, dy + hPx * 0.11 + breath, wPx * 0.36, hPx * 0.18);
      g.fillStyle = '#4e8a4a';
      g.fillRect(dx + wPx * 0.32, dy + hPx * 0.09 + breath, wPx * 0.26, hPx * 0.07);
      // Glowing amber rune eyes & chest core
      const glow = 0.75 + Math.sin(tick * 0.16) * 0.25;
      g.fillStyle = `rgba(255, 196, 66, ${glow})`;
      g.fillRect(dx + wPx * 0.38, dy + hPx * 0.18 + breath, 7, 5);
      g.fillRect(dx + wPx * 0.56, dy + hPx * 0.18 + breath, 7, 5);
      g.fillStyle = `rgba(130, 210, 255, ${glow * 0.9})`;
      g.fillRect(cx - 5, dy + hPx * 0.45 + breath, 10, 12);
      return;
    }
    if (key === 'waterfall') {
      // Tall animated cascading moonlit crystal waterfall!
      g.fillStyle = '#1b2c4a';
      g.fillRect(dx, dy, wPx, hPx);
      // Rocky framing sides
      g.fillStyle = '#2d3b54';
      g.fillRect(dx, dy, wPx * 0.14, hPx);
      g.fillRect(dx + wPx * 0.86, dy, wPx * 0.14, hPx);
      // Main luminous blue-violet waterfall cascade
      const grad = g.createLinearGradient(dx, dy, dx, dy + hPx);
      grad.addColorStop(0, '#72c8ff');
      grad.addColorStop(0.5, '#5998f0');
      grad.addColorStop(1, '#8c7aff');
      g.fillStyle = grad;
      g.fillRect(dx + wPx * 0.14, dy, wPx * 0.72, hPx);
      // Animated falling white/cyan foam streaks
      const off = (tick * 3) % 28;
      g.fillStyle = 'rgba(220, 248, 255, 0.72)';
      for (let i = 0; i < 6; i++) {
        const sx = dx + wPx * (0.2 + i * 0.11);
        for (let y0 = -28 + (i % 2) * 14; y0 < hPx; y0 += 28) {
          const sy = dy + y0 + off;
          if (sy >= dy && sy < dy + hPx - 10) g.fillRect(sx, sy, 5, 14);
        }
      }
      // Misty glowing splash pool at base
      const pulse = Math.sin(tick * 0.16) * 4;
      g.fillStyle = 'rgba(195, 240, 255, 0.75)';
      g.beginPath(); g.ellipse(dx + wPx * 0.5, dy + hPx - 6, wPx * 0.44 + pulse, 12, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(240, 252, 255, 0.9)';
      g.beginPath(); g.ellipse(dx + wPx * 0.5, dy + hPx - 8, wPx * 0.3, 6, 0, 0, Math.PI * 2); g.fill();
      return;
    }
    if (key === 'moonFlower') {
      // Glowing purple/cyan luminous sanctuary blossom!
      const cx = dx + wPx / 2, cy = dy + hPx / 2;
      const gPulse = 0.38 + Math.sin(tick * 0.09 + dx) * 0.16;
      g.fillStyle = `rgba(170, 130, 255, ${gPulse})`;
      g.beginPath(); g.arc(cx, cy, wPx * 0.48, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#4c8c7a'; g.fillRect(cx - 2, cy + 2, 4, 10);
      g.fillStyle = '#c89cff';
      g.fillRect(cx - 6, cy - 6, 12, 10);
      g.fillStyle = '#8ef0ff';
      g.fillRect(cx - 3, cy - 3, 6, 4);
      return;
    }
    if (key === 'crackRock') {
      // Cracked ore boulder smashable by Forge Hammer!
      const im = imgs.nature;
      if (im && im.complete) g.drawImage(im, 6 * T, 14 * T, T, T, dx, dy, wPx, hPx);
      g.strokeStyle = '#ffcf5c'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(dx + wPx * 0.3, dy + hPx * 0.35); g.lineTo(dx + wPx * 0.55, dy + hPx * 0.55); g.lineTo(dx + wPx * 0.42, dy + hPx * 0.72); g.stroke();
      return;
    }
    if (key === 'brazierUnlit' || key === 'brazierLit') {
      const cx = dx + wPx / 2, bot = dy + hPx;
      g.fillStyle = 'rgba(18,24,20,0.32)';
      g.beginPath(); g.ellipse(cx, bot - 3, wPx * 0.38, hPx * 0.12, 0, 0, Math.PI * 2); g.fill();
      // Stone pedestal bowl
      g.fillStyle = '#3c3e3b'; g.fillRect(cx - 12, dy + hPx * 0.48, 24, hPx * 0.44);
      g.fillStyle = '#6c706a'; g.fillRect(cx - 10, dy + hPx * 0.50, 20, hPx * 0.36);
      g.fillStyle = '#2a2c29'; g.fillRect(cx - 15, dy + hPx * 0.36, 30, hPx * 0.18);
      g.fillStyle = '#565a55'; g.fillRect(cx - 13, dy + hPx * 0.38, 26, hPx * 0.12);
      if (key === 'brazierLit') {
        const flick = Math.sin(tick * 0.24) * 3;
        g.fillStyle = 'rgba(255, 175, 65, 0.28)';
        g.beginPath(); g.arc(cx, dy + hPx * 0.32, wPx * 0.55, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#e85826'; g.beginPath(); g.arc(cx, dy + hPx * 0.34, 9, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffbe42'; g.beginPath(); g.arc(cx + flick * 0.3, dy + hPx * 0.26, 6, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff5b8'; g.beginPath(); g.arc(cx, dy + hPx * 0.25, 3, 0, Math.PI * 2); g.fill();
      }
      return;
    }
    if (key === 'boatBroken') {
      // Clearly damaged rowboat: tilted hull, dark cracked hole & floating splintered planks!
      const im = imgs.water;
      g.save();
      g.translate(dx + wPx / 2, dy + hPx / 2);
      g.rotate(-0.14);
      if (im && im.complete) g.drawImage(im, 26 * T, 0, 2 * T, T, -wPx / 2, -hPx / 2, wPx, hPx);
      // Dark jagged breach hole in the hull
      g.fillStyle = '#1b2b36';
      g.fillRect(-10, -4, 18, 12);
      g.fillStyle = '#5c3b22';
      g.fillRect(-12, -6, 6, 4);
      g.fillRect(6, 4, 8, 4);
      g.restore();
      // Floating broken plank debris in the water
      const drift = Math.sin(tick * 0.07) * 3;
      g.fillStyle = '#8c5a32';
      g.fillRect(dx - 8 + drift, dy + hPx * 0.7, 14, 5);
      g.fillRect(dx + wPx - 6 - drift, dy + hPx * 0.85, 12, 4);
      return;
    }
    if (key === 'boatRepaired') {
      const im = imgs.water;
      const bob = Math.sin(tick * 0.08) * 3;
      // Water ripple wake
      g.strokeStyle = 'rgba(220, 250, 255, 0.55)'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(dx + wPx / 2, dy + hPx * 0.78 + bob, wPx * 0.52, hPx * 0.22, 0, 0, Math.PI * 2); g.stroke();
      if (im && im.complete) g.drawImage(im, 26 * T, 0, 2 * T, T, dx, dy + bob, wPx, hPx);
      // Repaired wooden mast + warm cream sail + bow lantern!
      const mx = dx + wPx * 0.48;
      g.fillStyle = '#5c3b22'; g.fillRect(mx - 2, dy - hPx * 0.85 + bob, 4, hPx * 1.15);
      g.fillStyle = '#fbf3dc';
      g.beginPath(); g.moveTo(mx + 2, dy - hPx * 0.8 + bob); g.lineTo(mx + wPx * 0.36, dy - hPx * 0.22 + bob); g.lineTo(mx + 2, dy - hPx * 0.05 + bob); g.closePath(); g.fill();
      g.strokeStyle = '#c9a265'; g.lineWidth = 1.5; g.stroke();
      g.fillStyle = '#ffe28a'; g.fillRect(dx + wPx * 0.14, dy + hPx * 0.25 + bob, 6, 6);
      return;
    }
    if (key === 'lampPost') {
      const cx = dx + wPx / 2, bot = dy + hPx;
      g.fillStyle = 'rgba(18,28,22,0.32)';
      g.beginPath(); g.ellipse(cx, bot - 2, wPx * 0.35, hPx * 0.08, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2d3436';
      g.fillRect(cx - 4, dy + hPx * 0.25, 8, hPx * 0.72);
      g.fillRect(cx - 10, bot - 8, 20, 6);
      g.fillStyle = '#3d4649';
      g.fillRect(cx - 11, dy + hPx * 0.08, 22, hPx * 0.22);
      const glow = 0.85 + Math.sin(tick * 0.1) * 0.15;
      g.fillStyle = `rgba(255, 226, 130, ${glow})`;
      g.fillRect(cx - 7, dy + hPx * 0.12, 14, hPx * 0.14);
      return;
    }
    if (key === 'campfire' || key === 'campfireRoaring') {
      const roaring = key === 'campfireRoaring';
      const cx = dx + wPx / 2, cy = dy + hPx * 0.62;
      g.fillStyle = roaring ? 'rgba(255, 175, 65, 0.36)' : 'rgba(255, 165, 60, 0.22)';
      g.beginPath(); g.arc(cx, cy, wPx * (roaring ? 0.78 : 0.52), 0, Math.PI * 2); g.fill();
      drawDetail(g, 'campWood', dx + wPx * 0.12, dy + hPx * 0.25, wPx * 0.76);
      const flick = Math.sin(tick * 0.24) * (roaring ? 6 : 4);
      const scaleF = roaring ? 1.45 : 1;
      g.fillStyle = '#e85d2a';
      g.beginPath(); g.arc(cx, cy - 8 * scaleF, wPx * 0.22 * scaleF, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffae34';
      g.beginPath(); g.arc(cx + flick * 0.35, cy - 13 * scaleF, wPx * 0.16 * scaleF, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff0a6';
      g.beginPath(); g.arc(cx - flick * 0.2, cy - 14 * scaleF, wPx * 0.09 * scaleF, 0, Math.PI * 2); g.fill();
      if (roaring) {
        // Extra dancing tongue of flame on top of roaring bonfire!
        g.fillStyle = '#ffd24c';
        g.beginPath(); g.arc(cx + flick * 0.5, cy - 26, wPx * 0.11, 0, Math.PI * 2); g.fill();
      }
      return;
    }
    if (key === 'fountain') {
      // Draw the CC0 stone well base + animated shimmering water jet on top!
      const im = imgs.element;
      if (im && im.complete) g.drawImage(im, 6 * T, 1 * T, T, T, dx, dy + hPx * 0.18, wPx, hPx * 0.82);
      const cx = dx + wPx / 2, cy = dy + hPx * 0.48;
      g.fillStyle = '#6ad4e8';
      g.beginPath(); g.ellipse(cx, cy, wPx * 0.32, hPx * 0.18, 0, 0, Math.PI * 2); g.fill();
      const jet = Math.sin(tick * 0.16) * 5;
      g.fillStyle = '#c8f5ff';
      g.fillRect(cx - 4, dy + hPx * 0.12 - jet * 0.4, 8, hPx * 0.36 + jet * 0.4);
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(cx, dy + hPx * 0.1 - jet * 0.5, 6, 0, Math.PI * 2); g.fill();
      return;
    }
    if (key === 'tableCandle') {
      // Cozy tavern table with glowing animated candle
      const im = imgs.element;
      if (im && im.complete) g.drawImage(im, 2 * T, 10 * T, 3 * T, T, dx, dy + hPx * 0.2, wPx, hPx * 0.78);
      const cx = dx + wPx * 0.48, cy = dy + hPx * 0.36;
      g.fillStyle = '#f5ecd4'; g.fillRect(cx - 3, cy - 8, 6, 10);
      g.fillStyle = '#ffb833'; g.fillRect(cx - 3, cy - 14 + (Math.floor(tick / 12) % 2), 6, 6);
      g.fillStyle = '#fff8c4'; g.fillRect(cx - 1.5, cy - 12, 3, 4);
      return;
    }
    if (key === 'painting') {
      g.fillStyle = '#5c3c22'; g.fillRect(dx, dy, wPx, hPx);
      g.fillStyle = '#c89b4b'; g.fillRect(dx + 4, dy + 4, wPx - 8, hPx - 8);
      g.fillStyle = '#6ec2d8'; g.fillRect(dx + 8, dy + 8, wPx - 16, hPx * 0.48);
      g.fillStyle = '#5da652'; g.fillRect(dx + 8, dy + hPx * 0.54, wPx - 16, hPx * 0.34);
      g.fillStyle = '#ffe680'; g.beginPath(); g.arc(dx + wPx * 0.7, dy + hPx * 0.3, 6, 0, Math.PI * 2); g.fill();
      return;
    }
    if (key === 'orrery') {
      const cx = dx + wPx / 2, cy = dy + hPx * 0.55;
      g.fillStyle = '#3b2b54'; g.beginPath(); g.ellipse(cx, dy + hPx * 0.85, wPx * 0.38, hPx * 0.14, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#e0b85c'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(cx, cy, wPx * 0.4, hPx * 0.22, tick * 0.02, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.ellipse(cx, cy, wPx * 0.26, hPx * 0.36, -tick * 0.015, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#ffe68a'; g.beginPath(); g.arc(cx, cy, 8, 0, Math.PI * 2); g.fill();
      return;
    }

    const spec = PROPS[key];
    if (!spec) return;
    const im = imgs[spec[0]];
    if (!im || !im.complete || !im.naturalWidth) return;

    // Grounded soft shadow beneath buildings, trees, and large props
    if (key.startsWith('house') || key.startsWith('tree') || key === 'forgeKiln' || key === 'stoneArch') {
      g.fillStyle = 'rgba(18, 30, 22, 0.26)';
      g.beginPath();
      g.ellipse(dx + wPx * 0.5, dy + hPx * 0.94, wPx * 0.44, hPx * 0.12, 0, 0, Math.PI * 2);
      g.fill();
    }

    g.drawImage(im, spec[1] * T, spec[2] * T, spec[3] * T, spec[4] * T, dx, dy, wPx, hPx);
  }

  function drawChar(g, sheetName, dir, frame, cx, footY, sizePx, seated = false) {
    const im = imgs[sheetName] || imgs.Boy;
    if (!im || !im.complete || !im.naturalWidth) return;
    const col = DIR_COL[dir] ?? 0;
    const row = seated ? 0 : (frame % 4);
    // Grounded drop shadow
    if (!seated) {
      g.fillStyle = 'rgba(15, 26, 20, 0.36)';
      g.beginPath();
      g.ellipse(cx, footY - 2, sizePx * 0.34, sizePx * 0.13, 0, 0, Math.PI * 2);
      g.fill();
    }
    const drawH = seated ? sizePx * 0.88 : sizePx;
    g.drawImage(im, col * T, row * T, T, seated ? 13 : T, cx - sizePx / 2, footY - drawH, sizePx, drawH);
  }

  // Pure 16x16 Pixel-Art Hanging Shop Emblem integrated into each building facade (ZERO pasted textboxes!)
  function drawShopEmblem(g, kind, cx, cy, tick = 0) {
    const x = Math.round(cx - 14), y = Math.round(cy - 14);
    // Wooden hanging plaque with pixel rivets
    g.fillStyle = 'rgba(18, 10, 6, 0.35)';
    g.fillRect(x + 2, y + 3, 28, 28);
    g.fillStyle = '#2b190f';
    g.fillRect(x, y, 28, 28);
    g.fillStyle = '#7c5332';
    g.fillRect(x + 2, y + 2, 24, 24);
    g.fillStyle = '#f5e7c4';
    g.fillRect(x + 4, y + 4, 20, 20);
    // Top iron hanger bar
    g.fillStyle = '#2b190f';
    g.fillRect(x + 4, y - 3, 4, 3);
    g.fillRect(x + 20, y - 3, 4, 3);

    if (kind === 'about') {
      // Cozy steaming tavern mug pixel art
      g.fillStyle = '#8c5328'; g.fillRect(x + 8, y + 10, 10, 11);
      g.fillStyle = '#c4834b'; g.fillRect(x + 9, y + 11, 7, 9);
      g.fillStyle = '#8c5328'; g.fillRect(x + 18, y + 12, 3, 6);
      g.fillStyle = '#fff9e6'; g.fillRect(x + 8, y + 8, 10, 3);
      const st = Math.floor(tick / 20) % 2;
      g.fillStyle = '#d4cbb8'; g.fillRect(x + 11 + st, y + 5, 2, 2);
    } else if (kind === 'education' && imgs.item_tome?.complete) {
      g.drawImage(imgs.item_tome, x + 5, y + 5, 18, 18);
    } else if (kind === 'projects' && imgs.item_hammer?.complete) {
      g.drawImage(imgs.item_hammer, x + 5, y + 5, 18, 18);
    } else if (kind === 'experience') {
      // Golden Guild Shield pixel crest
      g.fillStyle = '#8a5a14'; g.fillRect(x + 7, y + 6, 14, 13);
      g.fillRect(x + 9, y + 19, 10, 2); g.fillRect(x + 11, y + 21, 6, 2);
      g.fillStyle = '#f2c94c'; g.fillRect(x + 9, y + 8, 10, 10);
      g.fillStyle = '#b83b2a'; g.fillRect(x + 13, y + 8, 2, 10); g.fillRect(x + 9, y + 12, 10, 2);
    } else if (kind === 'contact' && imgs.item_letter?.complete) {
      g.drawImage(imgs.item_letter, x + 5, y + 5, 18, 18);
    }
  }

  function drawHero(g, cloakKey, dir, frame, cx, footY, sizePx, equippedId = null, tick = 0, swingTimer = 0, sailing = false, skinOverride = null, flying = false) {
    const sheet = skinOverride || CLOAK_TO_HERO[cloakKey] || 'Boy';
    if (sailing) {
      // Sailing inside the repaired rowboat with water wake!
      const bob = Math.sin(tick * 0.1) * 3;
      drawProp(g, 'boatRepaired', cx - sizePx * 0.9, footY - sizePx * 0.65 + bob, sizePx * 1.8, sizePx * 0.85, tick);
      drawChar(g, sheet, dir, 0, cx, footY - sizePx * 0.25 + bob, sizePx * 0.88, true);
      if (imgs.item_rod?.complete) g.drawImage(imgs.item_rod, cx + sizePx * 0.28, footY - sizePx * 0.95 + bob, 24, 24);
      return;
    }
    const hoverY = flying ? -18 + Math.sin(tick * 0.16) * 6 : 0;
    if (flying) {
      drawCelestialWings(g, cx, footY, sizePx, tick, hoverY, false);
    }
    if (equippedId === 'boots' && !flying) {
      const pulse = 0.7 + Math.sin(tick * 0.2) * 0.25;
      g.strokeStyle = `rgba(255, 224, 102, ${pulse})`;
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(cx, footY - 3, sizePx * 0.44, sizePx * 0.17, 0, 0, Math.PI * 2);
      g.stroke();
    }
    drawChar(g, sheet, dir, frame, cx, footY + hoverY, sizePx, false);

    if (!equippedId) return;
    const bob = Math.sin(tick * 0.14) * 3;
    const side = dir === 'left' ? -1 : 1;
    if (equippedId === 'hammer') {
      const im = imgs.item_hammer_hand || imgs.item_hammer;
      if (im && im.complete) {
        g.save();
        g.translate(cx + side * sizePx * 0.28, footY - sizePx * 0.46 + bob);
        if (swingTimer > 0) g.rotate(side * Math.sin((swingTimer / 14) * Math.PI) * 1.45);
        g.drawImage(im, -14, -18, 28, 28);
        g.restore();
      }
    } else if (equippedId === 'lantern') {
      const im = imgs.item_lantern;
      const lx = cx + side * sizePx * 0.34, ly = footY - sizePx * 0.56 + bob;
      const grad = g.createRadialGradient(lx, ly, 2, lx, ly, sizePx * 0.78);
      grad.addColorStop(0, 'rgba(255, 210, 96, 0.55)');
      grad.addColorStop(1, 'rgba(255, 165, 50, 0)');
      g.fillStyle = grad;
      g.beginPath(); g.arc(lx, ly, sizePx * 0.78, 0, Math.PI * 2); g.fill();
      if (im && im.complete) g.drawImage(im, lx - 12, ly - 12, 24, 24);
    } else if (equippedId === 'tome') {
      const im = imgs.item_tome_hand || imgs.item_tome;
      const angle = tick * 0.06;
      const tx = cx + Math.cos(angle) * sizePx * 0.46;
      const ty = footY - sizePx * 0.62 + Math.sin(angle) * 6;
      g.fillStyle = 'rgba(130, 232, 255, 0.35)';
      g.beginPath(); g.arc(tx, ty, 15, 0, Math.PI * 2); g.fill();
      if (im && im.complete) g.drawImage(im, tx - 12, ty - 12, 24, 24);
    } else if (equippedId === 'lute') {
      const im = imgs.item_lute_hand || imgs.item_lute;
      if (im && im.complete) g.drawImage(im, cx + side * sizePx * 0.28 - 13, footY - sizePx * 0.66 + bob, 26, 26);
    } else if (equippedId === 'boots') {
      const im = imgs.item_swift;
      if (im && im.complete) g.drawImage(im, cx - side * sizePx * 0.34 - 10, footY - sizePx * 0.92 + bob, 20, 20);
    }
  }

  function drawAnimal(g, name, dir, frame, cx, footY, sizePx) {
    const im = imgs[name];
    if (!im || !im.complete || !im.naturalWidth) return;
    g.fillStyle = 'rgba(15, 26, 20, 0.28)';
    g.beginPath();
    g.ellipse(cx, footY - 2, sizePx * 0.32, sizePx * 0.12, 0, 0, Math.PI * 2);
    g.fill();
    if (name === 'slime') {
      const col = DIR_COL[dir] ?? 0;
      g.drawImage(im, col * T, (frame % 4) * T, T, T, cx - sizePx / 2, footY - sizePx, sizePx, sizePx);
    } else {
      const f = frame % 2;
      g.drawImage(im, f * T, 0, T, T, cx - sizePx / 2, footY - sizePx, sizePx, sizePx);
    }
  }

  // MASSIVE Animated Flying Mintvale Dragon Pet (bigger than the Stone Golem!)
  function drawDragon(g, cx, cy, facingLeft, tick = 0, breathingFire = false) {
    const flap = Math.sin(tick * 0.22);
    const hover = Math.sin(tick * 0.11) * 7;
    const tailWag = Math.sin(tick * 0.16) * 5;
    g.save();
    g.translate(cx, cy + hover);
    // Wide soft ground shadow below the soaring dragon
    g.fillStyle = 'rgba(10, 16, 14, 0.30)';
    g.beginPath(); g.ellipse(0, 68 - hover, 54, 16, 0, 0, Math.PI * 2); g.fill();
    if (facingLeft) g.scale(-1, 1);

    // Majestic golden-emerald aura
    g.fillStyle = 'rgba(255, 206, 96, 0.18)';
    g.beginPath(); g.arc(0, 0, 68, 0, Math.PI * 2); g.fill();

    // Back huge wing
    g.fillStyle = '#1b422e';
    g.beginPath();
    g.moveTo(-8, -6);
    g.lineTo(-64, -56 + flap * 32);
    g.lineTo(-42, -12 + flap * 14);
    g.lineTo(-20, 8);
    g.closePath(); g.fill();
    g.strokeStyle = '#10261b'; g.lineWidth = 2.5; g.stroke();

    // Long whipping segmented tail with golden spade tip
    g.fillStyle = '#255c3f';
    g.fillRect(-74, 4 + tailWag, 28, 12);
    g.fillRect(-50, 0 + tailWag * 0.5, 26, 16);
    g.fillStyle = '#f2cf78';
    g.beginPath();
    g.moveTo(-74, 10 + tailWag); g.lineTo(-90, 2 + tailWag); g.lineTo(-84, 10 + tailWag); g.lineTo(-90, 18 + tailWag);
    g.closePath(); g.fill();

    // Muscular serpentine body + golden belly plates
    g.fillStyle = '#142e20';
    g.fillRect(-30, -14, 62, 30);
    g.fillStyle = '#2e734e';
    g.fillRect(-26, -10, 54, 22);
    g.fillStyle = '#f2cf78';
    for (let sx = -20; sx <= 16; sx += 12) g.fillRect(sx, 6, 9, 8);
    // Dorsal ridge spikes
    g.fillStyle = '#ffe28a';
    for (let sx = -22; sx <= 14; sx += 12) g.fillRect(sx, -16, 6, 6);

    // Proud neck & horned dragon head
    g.fillStyle = '#142e20';
    g.fillRect(24, -28, 36, 28);
    g.fillStyle = '#388a5e';
    g.fillRect(28, -24, 28, 20);
    g.fillStyle = '#2a6646';
    g.fillRect(46, -14, 14, 10); // snout
    // Swept golden horns
    g.fillStyle = '#ffe28a';
    g.fillRect(26, -38, 7, 12);
    g.fillRect(36, -34, 6, 10);
    // Fierce glowing amber eye
    g.fillStyle = '#fff5b8';
    g.fillRect(44, -20, 7, 6);
    g.fillStyle = '#1c1208';
    g.fillRect(48, -19, 3, 4);

    // Front huge flapping wing with golden wing-claw
    g.fillStyle = '#3b9664';
    g.beginPath();
    g.moveTo(-2, -6);
    g.lineTo(-52, -66 + flap * 38);
    g.lineTo(-16, -38 + flap * 20);
    g.lineTo(14, -12);
    g.closePath(); g.fill();
    g.strokeStyle = '#142e20'; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = '#ffe28a';
    g.fillRect(-54, -68 + flap * 38, 7, 7);

    // Massive blazing fire-breath torrent when scorching the Stone Golem!
    if (breathingFire) {
      g.fillStyle = 'rgba(255, 92, 24, 0.88)';
      g.beginPath(); g.moveTo(60, -10); g.lineTo(170, -44); g.lineTo(170, 28); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255, 224, 96, 0.92)';
      g.beginPath(); g.moveTo(60, -10); g.lineTo(140, -26); g.lineTo(140, 10); g.closePath(); g.fill();
    }
    g.restore();
  }

  // Large, layered, feathered Golden Celestial Wings (+ Radiant Aura for Hero & Epic Summit Rutherford!)
  function drawCelestialWings(g, cx, footY, sizePx, tick, hoverY, epic = false) {
    const flap = Math.sin(tick * 0.2);
    const tipLag = Math.sin(tick * 0.2 - 0.55);
    const scaleW = epic ? 1.28 : 1.12;
    const wy = footY - sizePx * 0.56 + hoverY;

    // Ground shadow far below the hovering flyer
    g.fillStyle = epic ? 'rgba(20, 28, 44, 0.34)' : 'rgba(15, 22, 28, 0.26)';
    g.beginPath(); g.ellipse(cx, footY - 2, sizePx * (epic ? 0.54 : 0.42), sizePx * 0.16, 0, 0, Math.PI * 2); g.fill();

    // Radiant golden-celestial aura behind the flyer
    const auraR = sizePx * (epic ? 1.32 : 0.95) + Math.sin(tick * 0.12) * 5;
    const grad = g.createRadialGradient(cx, wy, 4, cx, wy, auraR);
    grad.addColorStop(0, epic ? 'rgba(255, 246, 190, 0.62)' : 'rgba(255, 232, 130, 0.42)');
    grad.addColorStop(0.55, epic ? 'rgba(130, 215, 255, 0.28)' : 'rgba(255, 196, 72, 0.16)');
    grad.addColorStop(1, 'rgba(255, 210, 90, 0)');
    g.fillStyle = grad;
    g.beginPath(); g.arc(cx, wy, auraR, 0, Math.PI * 2); g.fill();

    // Draw mirrored Left (-1) & Right (+1) layered feathered wings
    for (const side of [-1, 1]) {
      g.save();
      g.translate(cx + side * 6, wy);
      g.scale(side * scaleW, scaleW);
      g.rotate((-0.14 + flap * 0.22));

      // Back lower pinion feathers (deep gold)
      g.fillStyle = '#d6972a';
      g.strokeStyle = '#3b220a';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(0, 6);
      g.lineTo(44, 18 + tipLag * 8);
      g.lineTo(36, 30 + tipLag * 7);
      g.lineTo(26, 24 + tipLag * 5);
      g.lineTo(22, 34 + tipLag * 4);
      g.lineTo(12, 24);
      g.lineTo(0, 18);
      g.closePath();
      g.fill(); g.stroke();

      // Main sweeping primary wing silhouette (radiant gold)
      g.fillStyle = '#f8cb54';
      g.beginPath();
      g.moveTo(0, -4);
      g.quadraticCurveTo(28, -36 + flap * 6, 72, -32 + tipLag * 14);
      g.lineTo(62, -16 + tipLag * 11);
      g.lineTo(74, -10 + tipLag * 12);
      g.lineTo(54, 0 + tipLag * 9);
      g.lineTo(62, 10 + tipLag * 9);
      g.lineTo(38, 12 + tipLag * 6);
      g.lineTo(44, 20 + tipLag * 6);
      g.lineTo(14, 14);
      g.lineTo(0, 10);
      g.closePath();
      g.fill(); g.stroke();

      // Bright inner white-gold feather coverts
      g.fillStyle = '#fff9df';
      g.beginPath();
      g.moveTo(4, -2);
      g.quadraticCurveTo(24, -24 + flap * 4, 54, -22 + tipLag * 10);
      g.lineTo(42, -10 + tipLag * 8);
      g.lineTo(50, -4 + tipLag * 8);
      g.lineTo(30, 2 + tipLag * 5);
      g.lineTo(8, 6);
      g.closePath();
      g.fill();

      // Glowing feather veins
      g.strokeStyle = 'rgba(186, 118, 22, 0.55)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(8, 0); g.lineTo(56, -20 + tipLag * 10);
      g.moveTo(10, 4); g.lineTo(48, -2 + tipLag * 8);
      g.moveTo(8, 8); g.lineTo(36, 10 + tipLag * 6);
      g.stroke();

      g.restore();
    }

    // Orbiting celestial sparkles when epic
    if (epic) {
      for (let i = 0; i < 6; i++) {
        const a = tick * 0.045 + (i / 6) * Math.PI * 2;
        const sx = cx + Math.cos(a) * (sizePx * 0.85);
        const sy = wy + Math.sin(a) * (sizePx * 0.42);
        g.fillStyle = i % 2 === 0 ? '#fff9d2' : '#9eeeff';
        g.fillRect(sx - 2, sy - 2, 4, 4);
      }
    }
  }

  // EPIC FLYING SUMMIT RUTHERFORD (Gleaming Golden Armor, Flowing Spiky Hair, Radiant Halo & Huge Celestial Wings!)
  function drawSummitRutherford(g, cx, footY, sizePx, tick = 0) {
    const hoverY = -20 + Math.sin(tick * 0.13) * 6;
    // Ascending celestial light beam behind him
    const beamGrad = g.createLinearGradient(cx, footY - sizePx * 2.2, cx, footY);
    beamGrad.addColorStop(0, 'rgba(160, 232, 255, 0)');
    beamGrad.addColorStop(0.5, 'rgba(255, 234, 148, 0.24)');
    beamGrad.addColorStop(1, 'rgba(255, 224, 110, 0.04)');
    g.fillStyle = beamGrad;
    g.fillRect(cx - sizePx * 0.72, footY - sizePx * 2.1, sizePx * 1.44, sizePx * 2.1);

    // Huge sweeping Celestial Wings + Aura
    drawCelestialWings(g, cx, footY, sizePx * 1.06, tick, hoverY, true);

    // Gleaming KnightGold Armored Body (slightly taller & heroic)
    drawChar(g, 'KnightGold', 'down', 0, cx, footY + hoverY, sizePx * 1.08, false);

    // Epic Flowing Spiky Golden-White Anime Hair Crown + Floating Radiant Halo above head!
    const hy = footY - sizePx * 1.06 + hoverY;
    // Floating glowing halo ring
    g.strokeStyle = '#fff5b0';
    g.lineWidth = 2.6;
    g.beginPath(); g.ellipse(cx, hy - 14, sizePx * 0.34, sizePx * 0.11, 0, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(130, 224, 255, 0.65)';
    g.lineWidth = 1.4;
    g.beginPath(); g.ellipse(cx, hy - 14, sizePx * 0.42, sizePx * 0.14, 0, 0, Math.PI * 2); g.stroke();

    // Cool swept spiky hair crest over the helmet brow
    const hairWave = Math.sin(tick * 0.18) * 1.5;
    g.fillStyle = '#2a1d12';
    g.beginPath();
    g.moveTo(cx - 18, hy + 6);
    g.lineTo(cx - 22, hy - 6 + hairWave);
    g.lineTo(cx - 10, hy - 3);
    g.lineTo(cx - 6, hy - 13 - hairWave);
    g.lineTo(cx + 2, hy - 5);
    g.lineTo(cx + 10, hy - 12 + hairWave);
    g.lineTo(cx + 14, hy - 3);
    g.lineTo(cx + 22, hy - 5 - hairWave);
    g.lineTo(cx + 18, hy + 6);
    g.closePath();
    g.fill();
    g.fillStyle = '#ffe588';
    g.beginPath();
    g.moveTo(cx - 15, hy + 4);
    g.lineTo(cx - 18, hy - 4 + hairWave);
    g.lineTo(cx - 8, hy - 1);
    g.lineTo(cx - 5, hy - 10 - hairWave);
    g.lineTo(cx + 2, hy - 3);
    g.lineTo(cx + 9, hy - 9 + hairWave);
    g.lineTo(cx + 13, hy - 1);
    g.lineTo(cx + 19, hy - 3 - hairWave);
    g.lineTo(cx + 15, hy + 4);
    g.closePath();
    g.fill();
  }

  window.PixelAtlas = { T, isReady, drawTile, drawAutoTile, drawDetail, drawProp, drawShopEmblem, drawChar, drawHero, drawAnimal, drawDragon, drawCelestialWings, drawSummitRutherford };
})();
