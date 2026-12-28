/* Mintvale 2D Tilemap RPG Engine (CC0 Ninja Adventure Pixel Art + Multi-Biome Follow-Camera + Y-Sorting)
 * - Expanded 48x30 Overworld with 5 vibrant biome districts + 5 playable 16x10 Interiors
 * - Dedicated top UI overlay pass so NPC dialogues & prompts NEVER hide behind buildings
 * - Generous doorway proximity triggers with priority over nearby NPCs + floating [E] badges
 * - 5 room-connected mini-challenges & 5 usable hotbar items + Campfire Night radial lighting
 */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const T = 16;

  // =========================================================================
  // COLLECTIBLE CC0 PIXEL ITEMS & 100% VERIFIED PORTFOLIO MINI-CHALLENGES
  // =========================================================================
  const ITEMS = [
    { id: 'boots', img: 'assets/na/items/swift.png', name: 'Swift Boots', short: 'Boots', key: '1', room: 'about', desc: '+45% walk speed & golden wind-rings. Press Space to Wind-Dash!' },
    { id: 'hammer', img: 'assets/na/items/hammer.png', name: 'Forge Hammer', short: 'Hammer', key: '2', room: 'projects', desc: 'Swing (Space) to smash cracked ore boulders & repair the Harbor Rowboat!' },
    { id: 'lantern', img: 'assets/na/items/lantern.png', name: 'Guild Torch', short: 'Torch', key: '3', room: 'experience', desc: 'Unlocks Post Office, lights the Night, & ignites stone braziers (Space)!' },
    { id: 'tome', img: 'assets/na/items/tome.png', name: 'Starlight Tome', short: 'Tome', key: '4', room: 'education', desc: 'Orbits in blue runes. Cast (Space) to reveal hidden secret chests!' },
    { id: 'lute', img: 'assets/na/items/lute.png', name: 'Melody Wand', short: 'Wand', key: '5', room: 'activities', desc: 'Play a cozy chiptune (Space) to charm village animals into a parade!' }
  ];

  function pickRandom(arr, count = 3) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(count, copy.length));
  }

  function shuffleOptions(list, correctIdx) {
    const tagged = list.map((text, idx) => ({ text, ok: idx === correctIdx }));
    const shuffled = pickRandom(tagged, tagged.length);
    return { items: shuffled.map(x => x.text), idx: shuffled.findIndex(x => x.ok) };
  }

  const CHALLENGES = {
    about: {
      title: 'The Regular’s Bet',
      npc: 'Tipsy Regular',
      char: 'OldMan2',
      room: 'The Cottage Tavern',
      reward: 'boots',
      intro: '“Hic—think you know the innkeeper? Answer 3 quick questions from the Cottage Tavern and my Swift Boots are yours!”',
      steps: [
        { q: 'Before studying Computer Science at UBC, what degree did Ruther complete?', hint: 'Check the Framed Portrait & Hearth stories!', choices: ['Civil Engineering', 'Mechanical Engineering', 'Electrical Engineering'], answer: 1 },
        { q: 'Before moving into software, which company’s supply chain leadership program did he spend 3 years in?', hint: 'Check the Framed Portrait intro!', choices: ['Unilever', 'Procurify', 'Trulioo'], answer: 0 },
        { q: 'Which game genre inspired Mintvale’s village layout?', hint: 'Inspect the Hearth & Interests!', choices: ['Racing simulators', 'MMORPGs (Guild Wars 2, FFXIV, Ragnarok & MapleStory)', 'Turn-based card games'], answer: 1 },
        { q: 'Which sports does Ruther enjoy socially away from work?', hint: 'Check Interests in the Campfire Glade!', choices: ['Golf, badminton, tennis & table tennis', 'Ice hockey & curling', 'Surfing & kayaking'], answer: 0 },
        { q: 'Which personal workout-tracking project connects to Ruther’s interest in working out?', hint: 'Check Outside Internships in the Hearth!', choices: ['FoodRadar', 'Rep-Pilot', 'OneKare'], answer: 1 },
        { q: 'Which observability tools are listed in Ruther’s Cottage Skills bookshelf?', hint: 'Inspect the Skills Bookshelf!', choices: ['Grafana, Kibana, Loki & NLog', 'Splunk, Datadog & Nagios', 'New Relic & AppDynamics'], answer: 0 },
        { q: 'Which city is Ruther based in while studying CS at UBC & interning at Trulioo?', hint: 'Check the Cottage Portrait & Experience!', choices: ['Vancouver, BC', 'Toronto, ON', 'Montreal, QC'], answer: 0 },
        { q: 'Which databases & cloud tools are part of Ruther’s backend toolkit?', hint: 'Inspect the Skills Bookshelf!', choices: ['PostgreSQL, MongoDB, DynamoDB & AWS (ECS, S3, SQS, Kinesis)', 'Oracle DB, IBM Db2 & Azure Synapse', 'Cassandra, Neo4j & DigitalOcean'], answer: 0 }
      ]
    },
    projects: {
      title: 'Assemble the Blueprint',
      npc: 'The Maker',
      char: 'Inspector',
      room: 'The Workshop',
      reward: 'hammer'
    },
    experience: {
      title: 'Production Hydra Battle',
      npc: 'The Steward',
      char: 'KnightGold',
      room: 'The Guild Hall',
      reward: 'lantern'
    },
    education: {
      title: 'Align the Celestial Orrery',
      npc: 'The Scholar',
      char: 'SorcererOrange',
      room: 'The Academy',
      reward: 'tome'
    },
    activities: {
      title: 'Rally the Party',
      npc: 'The Wanderer',
      char: 'Hunter',
      room: 'The Campfire',
      reward: 'lute'
    }
  };

  // =========================================================================
  // EXPANDED 48x30 MULTI-BIOME OVERWORLD + 5 PLAYABLE 16x10 INTERIORS
  // =========================================================================
  const OW_SY = 9; // 9 snowy mountaintop summit rows prepended above the northern village

  function buildOverworld() {
    const cols = 48, rows = 36;
    const grid = Array.from({ length: rows }, (_, y) =>
      Array.from({ length: cols }, (_, x) => {
        // SE Harbor Ocean & Sandy Beach
        if (x >= 37 && y >= 22 && y <= 31) {
          if (x === 40 && y === 25) return 'waterLily';
          if (x === 43 && y === 27) return 'waterFish';
          return 'auto:water';
        }
        if (x >= 35 && y >= 20 && y <= 32) return 'auto:sand';

        // NE Enchanted Academy Arcane Pond (x: 40..44, y: 7..10)
        if (x >= 40 && x <= 44 && y >= 7 && y <= 10) return 'auto:arcane';

        // === FULL 4-SIDED ENCLOSED ELEVATED CLIFF PLATFORMS & WALKABLE STAIRS ===
        // NW Cottage Hill Platform (x: 5..18, y: 2..9) — enclosed on all 4 sides, wooden stairs at x = 11..12, y = 9
        if (x >= 5 && x <= 18 && y >= 2 && y <= 9) {
          if (y === 9) {
            if (x === 11 || x === 12) return 'stairsWarm';
            if (x === 5) return 'cliffWarmL';
            if (x === 18) return 'cliffWarmR';
            return 'cliffWarmM';
          }
          if (y === 2) {
            if (x === 5) return 'cliffWarmTL';
            if (x === 18) return 'cliffWarmTR';
            return 'cliffWarmT';
          }
          if (x === 5) return 'cliffWarmLeft';
          if (x === 18) return 'cliffWarmRight';
        }
        // NE Enchanted Academy Plateau (x: 28..45, y: 2..11) — enclosed on all 4 sides, stone stairs at x = 32..33, y = 11
        if (x >= 28 && x <= 45 && y >= 2 && y <= 11) {
          if (y === 11) {
            if (x === 32 || x === 33) return 'stairsStone';
            if (x === 28) return 'cliffGrayL';
            if (x === 45) return 'cliffGrayR';
            return 'cliffGrayM';
          }
          if (y === 2) {
            if (x === 28) return 'cliffGrayTL';
            if (x === 45) return 'cliffGrayTR';
            return 'cliffGrayT';
          }
          if (x === 28) return 'cliffGrayLeft';
          if (x === 45) return 'cliffGrayRight';
        }

        // Central Cobblestone Town Square (x: 20..27, y: 12..17)
        if (x >= 20 && x <= 27 && y >= 12 && y <= 17) return 'auto:cobble';

        // SW Blacksmith Forge Yard Slate Ground (x: 6..17, y: 19..25)
        if (x >= 6 && x <= 17 && y >= 19 && y <= 25) return 'auto:forge';

        // SE Guild Hall Courtyard Cobble (x: 29..36, y: 16..19)
        if (x >= 29 && x <= 36 && y >= 16 && y <= 19) return 'auto:cobble';

        // Main Organic Dirt Roads connecting all 5 biome districts + Southern Campfire Glade + East Sanctuary Gate!
        if ((x === 23 || x === 24) && y >= 4 && y <= 31) return 'auto:dirt';
        if ((y === 14 || y === 15) && x >= 7 && x <= 47) return 'auto:dirt';
        // Dedicated Southern Campfire Glade warm dirt clearing (x: 20..27, y: 29..32)
        if (x >= 20 && x <= 27 && y >= 29 && y <= 32) return 'auto:dirt';
        // Branch paths to Cottage Hill stairs (NW), Academy stairs (NE), Workshop (SW), Guild/Post (SE)
        if ((y === 10 || y === 11) && x >= 11 && x <= 24) return 'auto:dirt';
        if ((x === 11 || x === 12) && y >= 8 && y <= 22) return 'auto:dirt';
        if ((x === 32 || x === 33) && y >= 8 && y <= 24) return y < 11 ? 'auto:darkDirt' : 'auto:dirt';
        if (y === 24 && x >= 23 && x <= 36) return 'auto:dirt';

        // NW Herb Garden Plots beside the Cottage
        if (x >= 6 && x <= 8 && y >= 6 && y <= 7) return 'garden';

        // Biome Grass Shades: rich forest grass on elevated Academy Plateau, Campfire Woodland Glade & outer woods
        if (x >= 28 && y <= 10) return ['darkGrass0', 'darkGrass1', 'darkGrass2'][(x * 5 + y * 11) % 3];
        if (y >= 27 && x >= 14 && x <= 34) return ['darkGrass0', 'darkGrass1', 'darkGrass2'][(x * 7 + y * 5) % 3];
        if (x <= 3 || x >= 45 || y <= 2 || y >= 33) return (x + y) % 2 === 0 ? 'darkGrass1' : 'darkGrass2';
        return ['grass0', 'grass1', 'grass2', 'grass3'][(x * 7 + y * 13) % 4];
      })
    );

    // Wooden Harbor Pier extending over SE water
    for (let x = 37; x <= 43; x++) { grid[24][x] = 'pierH'; grid[25][x] = 'pierH'; }

    // Rich Ground Detail Layer (abundant wildflowers, grass tufts, stepping stones, clover, pebbles, shells)
    const details = [];
    for (let y = 2; y < rows - 1; y++) {
      for (let x = 2; x < cols - 1; x++) {
        const g = grid[y][x];
        const h = (x * 37 + y * 23 + x * y * 7) % 101;
        if (g.startsWith('grass') || g.startsWith('darkGrass')) {
          if (h < 6) details.push([x, y, 'daisy']);
          else if (h < 12) details.push([x, y, 'redFlowers']);
          else if (h < 17) details.push([x, y, 'petals']);
          else if (h < 25) details.push([x, y, 'tuft1']);
          else if (h < 33) details.push([x, y, 'tuft2']);
          else if (h < 40) details.push([x, y, 'tuft3']);
          else if (h < 47) details.push([x, y, 'clover']);
          else if (h === 51 || h === 77) details.push([x, y, 'mossStep']);
          else if (h === 63 || h === 89) details.push([x, y, 'warmPebbles']);
        } else if (g === 'auto:dirt' || g === 'auto:darkDirt') {
          if (h < 9) details.push([x, y, 'pebbles']);
          else if (h === 19 || h === 43) details.push([x, y, 'warmStep']);
        } else if (g === 'auto:sand') {
          if (h < 10) details.push([x, y, 'shell']);
          else if (h === 29) details.push([x, y, 'warmPebbles']);
        } else if (g === 'auto:forge') {
          if (h < 12) details.push([x, y, 'darkPebbles']);
          else if (h === 31) details.push([x, y, 'cliffPebbles']);
        }
      }
    }

    const objects = [
      // === 5 DISTINCT VILLAGE BUILDINGS (Pure Pixel Shop Emblems integrated into building art!) ===
      { prop: 'houseAbout', x: 10, y: 4.5, w: 5, h: 3.75, solid: [10.3, 5.4, 14.7, 7.9], door: { key: 'about', label: 'Enter The Cottage (About)', x: 12.5, y: 8.3, target: 'about' }, emblem: 'about' },
      { prop: 'houseEducation', x: 31, y: 4.5, w: 5, h: 3.75, solid: [31.3, 5.4, 35.7, 7.9], door: { key: 'education', label: 'Enter The Academy (Education)', x: 33.5, y: 8.3, target: 'education' }, emblem: 'education' },
      { prop: 'houseProjects', x: 10, y: 18.2, w: 4.5, h: 4, solid: [10.3, 19.2, 14.2, 21.8], door: { key: 'projects', label: 'Enter The Workshop (Projects)', x: 12.2, y: 22.3, target: 'projects' }, emblem: 'projects' },
      { prop: 'houseExperience', x: 30, y: 12.6, w: 5, h: 3.75, solid: [30.3, 13.5, 34.7, 16.0], door: { key: 'experience', label: 'Enter The Guild Hall (Experience)', x: 32.5, y: 16.4, target: 'experience' }, emblem: 'experience' },
      { prop: 'houseContact', x: 28, y: 20.4, w: 4.5, h: 4, solid: [28.3, 21.4, 32.2, 24.0], door: { key: 'contact', label: 'Enter The Post Office (Contact)', x: 30.2, y: 24.5, target: 'contact' }, emblem: 'contact' },

      // === CENTRAL TOWN SQUARE ===
      { prop: 'fountain', x: 23, y: 13.4, w: 2, h: 2, solid: [23.1, 13.9, 24.9, 15.1], interactive: { label: 'Toss coin in Fountain', run: () => tossCoin() } },
      { prop: 'lampPost', x: 20.2, y: 12.0, w: 1, h: 1.7, light: true, solid: [20.4, 13.1, 20.9, 13.6] },
      { prop: 'lampPost', x: 26.8, y: 12.0, w: 1, h: 1.7, light: true, solid: [27.0, 13.1, 27.5, 13.6] },
      { prop: 'lampPost', x: 20.2, y: 15.8, w: 1, h: 1.7, light: true, solid: [20.4, 16.9, 20.9, 17.4] },
      { prop: 'lampPost', x: 26.8, y: 15.8, w: 1, h: 1.7, light: true, solid: [27.0, 16.9, 27.5, 17.4] },
      { prop: 'marketStall', x: 17.2, y: 11.4, w: 2.6, h: 1.8, solid: [17.3, 12.1, 19.7, 13.0], radius: 3.0, interactive: { label: 'Visit Village Outfitter Shop', run: () => openShop() } },
      { prop: 'signpost', x: 21.8, y: 16.5, w: 1, h: 1, solid: [22.0, 16.9, 22.6, 17.3], interactive: { label: 'Read Village Signpost', run: () => callbacks.onToast('🪧 NW: Cottage · NE: Academy · SW: Forge Workshop · SE: Guild Hall & Harbor · South: Campfire Glade') } },
      { prop: 'noticeBoard', x: 25.4, y: 16.4, w: 1, h: 1, solid: [25.6, 16.8, 26.2, 17.2] },

      // === BIOME 1 (NW): COZY COTTAGE & HERB GARDEN ===
      { prop: 'sunflower', x: 9.2, y: 7.4, w: 1, h: 1 },
      { prop: 'sunflower', x: 15.1, y: 7.4, w: 1, h: 1 },
      { prop: 'flowerRed', x: 5.5, y: 9.2, w: 1, h: 1 },
      { prop: 'flowerWhite', x: 7.5, y: 9.3, w: 1, h: 1 },
      { prop: 'supplyCartFull', x: 15.8, y: 6.2, w: 2, h: 2, solid: [16.0, 6.8, 17.6, 7.9] },
      { prop: 'well', x: 17.5, y: 3.4, w: 1.2, h: 2.2, solid: [17.6, 4.4, 18.6, 5.4] },
      { prop: 'treeOak', x: 2.5, y: 1.5, w: 3.6, h: 2.8, solid: [3.4, 3.2, 5.2, 4.1] },
      { prop: 'treeAutumn', x: 6.5, y: 1.2, w: 3.6, h: 2.8, solid: [7.4, 2.9, 9.2, 3.8] },
      { prop: 'treeCluster', x: 1.5, y: 10.2, w: 3.8, h: 3, solid: [2.2, 11.8, 4.6, 12.9] },
      { prop: 'treeOak', x: 6.5, y: 11.6, w: 3.4, h: 2.6, solid: [7.3, 13.1, 9.1, 14.0] },
      { prop: 'treeOak', x: 19.2, y: 2.0, w: 3.6, h: 2.8, solid: [20.0, 3.7, 21.8, 4.6] },

      // === BIOME 5 (SOUTH): DEDICATED CAMPFIRE WOODLAND GLADE (Spacious clearing + 4 inspectable team props!) ===
      { id: 'village-campfire', prop: 'campfire', x: 23.1, y: 29.6, w: 1.8, h: 1.8, light: true, solid: [23.3, 30.1, 24.7, 31.2], interact: { label: 'Campfire', kind: 'campfire' }, challenge: 'activities' },
      { prop: 'bannerGreen', x: 19.4, y: 28.4, w: 1.1, h: 2, solid: [19.6, 29.6, 20.3, 30.2], interact: { label: 'Team', kind: 'collection-entry', collection: 'activities', index: 0 } },
      { prop: 'bannerPurple', x: 27.6, y: 28.4, w: 1.1, h: 2, solid: [27.8, 29.6, 28.5, 30.2], interact: { label: 'Team', kind: 'collection-entry', collection: 'activities', index: 1 } },
      { prop: 'supplyCart', x: 18.8, y: 31.4, w: 2, h: 2, solid: [19.0, 32.1, 20.6, 33.2], interact: { label: 'Team', kind: 'collection-entry', collection: 'activities', index: 2 } },
      { prop: 'cratesSmall', x: 27.2, y: 31.8, w: 1.8, h: 1.1, solid: [27.3, 32.2, 28.9, 32.8], interact: { label: 'Interests', kind: 'collection-entry', collection: 'activities', index: 4 } },
      { prop: 'stump', x: 21.6, y: 30.3, w: 1, h: 1, solid: [21.7, 30.6, 22.4, 31.1] },
      { prop: 'stump', x: 25.4, y: 30.3, w: 1, h: 1, solid: [25.5, 30.6, 26.2, 31.1] },
      { prop: 'fallenLog', x: 23.4, y: 32.1, w: 1.3, h: 1, solid: [23.5, 32.4, 24.5, 32.9] },
      { prop: 'treePine', x: 14.8, y: 27.6, w: 3.6, h: 2.8, solid: [15.6, 29.2, 17.6, 30.1] },
      { prop: 'treeAutumn', x: 15.0, y: 31.6, w: 3.6, h: 2.8, solid: [15.8, 33.2, 17.8, 34.1] },
      { prop: 'treePine', x: 29.6, y: 27.8, w: 3.6, h: 2.8, solid: [30.4, 29.4, 32.4, 30.3] },
      { prop: 'treeAutumn', x: 29.4, y: 31.8, w: 3.6, h: 2.8, solid: [30.2, 33.4, 32.2, 34.3] },
      { prop: 'treeCluster', x: 22.0, y: 33.2, w: 3.8, h: 2.8, solid: [22.8, 34.8, 25.0, 35.6] },

      // === BIOME 2 (NE): ENCHANTED ACADEMY GROVE (Blossom Trees, Crystals & Runes!) ===
      { prop: 'treeBlossom', x: 26.8, y: 1.8, w: 3.8, h: 3, solid: [27.7, 3.6, 29.6, 4.5] },
      { prop: 'treeBlossomCluster', x: 36.2, y: 1.8, w: 4, h: 3.2, solid: [37.0, 3.7, 39.4, 4.7] },
      { prop: 'treeBlossom', x: 41.2, y: 2.5, w: 3.8, h: 3, solid: [42.1, 4.3, 44.0, 5.2] },
      { prop: 'treeBlossomSingle', x: 37.5, y: 6.8, w: 2.2, h: 2.2, solid: [38.0, 8.1, 39.2, 8.8] },
      { prop: 'crystalPurple', x: 29.5, y: 7.5, w: 1.1, h: 1.1, light: true, solid: [29.7, 7.9, 30.4, 8.4] },
      { prop: 'crystalBlue', x: 36.6, y: 7.6, w: 1.1, h: 1.1, light: true, solid: [36.8, 8.0, 37.5, 8.5] },
      { prop: 'crystalGreen', x: 39.1, y: 10.6, w: 1.1, h: 1.1, light: true, solid: [39.3, 11.0, 40.0, 11.5] },
      { prop: 'crystalOrange', x: 44.5, y: 10.4, w: 1.1, h: 1.1, light: true },
      { prop: 'crystalBoulderBlue', x: 39.0, y: 5.2, w: 2, h: 2, solid: [39.3, 5.9, 40.7, 6.9] },
      { prop: 'crystalBoulderOrange', x: 44.2, y: 7.6, w: 2, h: 2, solid: [44.5, 8.3, 45.9, 9.3] },
      { prop: 'runePillar', x: 30.4, y: 9.8, w: 1, h: 1.2, solid: [30.6, 10.3, 31.2, 10.9] },
      { prop: 'stoneMonolith', x: 35.8, y: 9.8, w: 1, h: 1.2, solid: [36.0, 10.3, 36.6, 10.9] },

      // === BIOME 3 (SW): BLACKSMITH'S FORGE & WORKSHOP YARD ===
      { prop: 'mineCave', x: 3.0, y: 17.6, w: 3, h: 3, solid: [3.2, 18.6, 5.8, 20.4], interactive: { label: 'Peer into Iron Mine', run: () => callbacks.onToast('⛏️ Warm drafts rise from the iron mine feeding The Maker’s forge!') } },
      { prop: 'forgeKiln', x: 6.4, y: 19.2, w: 2.4, h: 2.4, light: true, solid: [6.7, 20.1, 8.5, 21.4] },
      { prop: 'stoneOven', x: 15.2, y: 19.0, w: 2.2, h: 2.2, light: true, solid: [15.4, 19.8, 17.2, 21.0] },
      { prop: 'weaponRack1', x: 6.6, y: 22.8, w: 2, h: 1.2, solid: [6.7, 23.2, 8.5, 23.9] },
      { prop: 'weaponRack2', x: 6.6, y: 24.4, w: 2, h: 1.2, solid: [6.7, 24.8, 8.5, 25.5] },
      { prop: 'workTable', x: 15.0, y: 22.2, w: 2.2, h: 2, solid: [15.2, 22.9, 17.0, 24.0] },
      { prop: 'cauldron', x: 8.8, y: 21.0, w: 1.6, h: 1, solid: [8.9, 21.3, 10.2, 21.9] },
      { prop: 'oreCrates', x: 15.4, y: 24.4, w: 2, h: 1.8, solid: [15.5, 25.0, 17.3, 26.0] },
      { prop: 'stackedWood', x: 18.2, y: 20.6, w: 1.8, h: 1.8, solid: [18.3, 21.2, 19.8, 22.2] },
      { prop: 'supplyCart', x: 18.0, y: 23.8, w: 2, h: 2, solid: [18.2, 24.5, 19.8, 25.6] },
      { prop: 'rockGray', x: 3.4, y: 19.0, w: 2.2, h: 2.2, solid: [3.6, 19.8, 5.4, 21.0] },
      { prop: 'treePine', x: 2.0, y: 23.8, w: 3.6, h: 2.8, solid: [2.8, 25.5, 4.8, 26.4] },
      { prop: 'treePine', x: 7.4, y: 26.4, w: 3.6, h: 2.8, solid: [8.2, 28.0, 10.2, 28.9] },

      // === BIOME 4 (SE): GUILD HALL COURTYARD & HARBOR PIER ===
      { prop: 'bannerRed', x: 29.0, y: 14.5, w: 1, h: 2, solid: [29.2, 15.8, 29.8, 16.4] },
      { prop: 'bannerGold', x: 35.1, y: 14.5, w: 1, h: 2, solid: [35.3, 15.8, 35.9, 16.4] },
      { prop: 'statueKnight', x: 28.8, y: 17.5, w: 1.8, h: 1.8, solid: [29.0, 18.3, 30.4, 19.2] },
      { prop: 'statueKnight', x: 34.8, y: 17.5, w: 1.8, h: 1.8, solid: [35.0, 18.3, 36.4, 19.2] },
      { prop: 'stoneArch', x: 36.8, y: 12.6, w: 2.8, h: 2.8, solid: [37.0, 14.5, 37.6, 15.3] },
      { prop: 'treeAutumn', x: 40.4, y: 12.6, w: 3.6, h: 2.8, solid: [41.2, 14.3, 43.2, 15.2] },
      { prop: 'treeOak', x: 39.5, y: 16.6, w: 3.6, h: 2.8, solid: [40.3, 18.3, 42.3, 19.2] },
      { prop: 'barrels', x: 35.6, y: 22.8, w: 1.8, h: 1, solid: [35.7, 23.1, 37.2, 23.7] },
      { id: 'harbor-boat', prop: 'boatBroken', x: 41.8, y: 22.9, w: 2.2, h: 1.2, radius: 3.6, interactive: { label: 'Repair Rowboat (Needs Hammer)', run: () => interactBoat() } },
      { prop: 'lampPost', x: 35.8, y: 24.4, w: 1, h: 1.7, light: true, solid: [36.0, 25.5, 36.5, 26.0] },
      { prop: 'treePine', x: 18.8, y: 25.0, w: 3.2, h: 2.4, solid: [19.5, 26.4, 21.2, 27.2] },

      // === PIER ROCK BLOCKADE (Must smash with Forge Hammer to reach the Harbor Pier & Rowboat!) ===
      { id: 'rock-p1', crackRock: true, prop: 'crackRock', x: 36.0, y: 23.8, w: 1.2, h: 1.2, solid: [36.0, 23.9, 37.2, 24.9] },
      { id: 'rock-p2', crackRock: true, prop: 'crackRock', x: 36.0, y: 24.9, w: 1.2, h: 1.2, solid: [36.0, 25.0, 37.2, 26.0] },
      { id: 'rock-p3', crackRock: true, prop: 'crackRock', x: 37.1, y: 24.1, w: 1.2, h: 1.2, solid: [37.1, 24.2, 38.3, 25.2] },
      { id: 'rock-1', crackRock: true, prop: 'crackRock', x: 13.6, y: 24.2, w: 1.2, h: 1.2, solid: [13.7, 24.5, 14.7, 25.2] },
      { id: 'rock-2', crackRock: true, prop: 'crackRock', x: 8.6, y: 25.0, w: 1.2, h: 1.2, solid: [8.7, 25.3, 9.7, 26.0] },

      // === NORTHERN 4-BRAZIER DRAGON RITUAL (Between Cottage Hill & Academy — light all 4 to summon the Dragon!) ===
      { id: 'braz-1', brazier: true, prop: 'brazierUnlit', x: 20.6, y: 4.4, w: 1.1, h: 1.2, light: false, solid: [20.7, 4.8, 21.5, 5.4] },
      { id: 'braz-2', brazier: true, prop: 'brazierUnlit', x: 25.6, y: 4.4, w: 1.1, h: 1.2, light: false, solid: [25.7, 4.8, 26.5, 5.4] },
      { id: 'braz-3', brazier: true, prop: 'brazierUnlit', x: 20.6, y: 7.8, w: 1.1, h: 1.2, light: false, solid: [20.7, 8.2, 21.5, 8.8] },
      { id: 'braz-4', brazier: true, prop: 'brazierUnlit', x: 25.6, y: 7.8, w: 1.1, h: 1.2, light: false, solid: [25.7, 8.2, 26.5, 8.8] },

      // === EAST ROAD GIANT STONE GOLEM GUARD & SECRET MOONLIT SANCTUARY PORTAL ===
      { id: 'east-golem', prop: 'stoneGolem', x: 44.2, y: 13.4, w: 2.3, h: 2.4, solid: [44.2, 13.8, 46.6, 16.0], radius: 3.2, interactive: { label: 'Confront Stone Golem', run: () => confrontGolem() } },
      { id: 'east-gate', prop: 'runePillar', x: 46.6, y: 13.4, w: 1, h: 1.2, light: true, radius: 2.6, interactive: { label: 'Enter Moonlit Sanctuary →', run: () => enterSanctuary() } },

      { id: 'sec-1', secret: true, revealed: false, prop: 'chest', x: 38.6, y: 4.0, w: 1.1, h: 1.1, note: '✨ Secret Scroll #1: “Mintvale was inspired by spending hundreds of hours in Ragnarok Online, MapleStory, GW2, and FFXIV!”' },
      { id: 'sec-2', secret: true, revealed: false, prop: 'chest', x: 16.4, y: 4.0, w: 1.1, h: 1.1, note: '✨ Secret Scroll #2: “Fun fact: before writing a single line of production backend code, Ruther graduated Valedictorian in Mechanical Engineering!”' },
      { id: 'sec-3', secret: true, revealed: false, prop: 'chest', x: 35.6, y: 26.8, w: 1.1, h: 1.1, note: '✨ Secret Scroll #3: “Rep-Pilot’s progression engine is 100% deterministic & versioned—every weight recommendation stores its exact reason code!”' },

      // === RICH FIELD VARIETY & SCATTERED LANDMARKS ACROSS ALL MEADOWS ===
      { prop: 'bush', x: 18.5, y: 10.6, w: 1, h: 1 },
      { prop: 'bushRound', x: 19.4, y: 10.7, w: 1, h: 1 },
      { prop: 'fern', x: 16.4, y: 13.0, w: 1, h: 1 },
      { prop: 'sunflower', x: 19.2, y: 16.4, w: 1, h: 1 },
      { prop: 'flowerRed', x: 20.4, y: 18.4, w: 1, h: 1 },
      { prop: 'flowerWhite', x: 26.2, y: 18.2, w: 1, h: 1 },
      { prop: 'bush', x: 27.6, y: 11.4, w: 1, h: 1 },
      { prop: 'fern', x: 29.0, y: 8.6, w: 1, h: 1 },
      { prop: 'statueFrog', x: 38.6, y: 7.4, w: 1.5, h: 1.5, solid: [38.8, 8.0, 39.9, 8.7], interactive: { label: 'Admire Mossy Frog Statue', run: () => callbacks.onToast('🐸 Ribbit! Legend says petting the Academy frog brings zero runtime bugs.') } },
      { prop: 'crystalCluster', x: 34.4, y: 9.6, w: 1, h: 1 },
      { prop: 'bushRound', x: 14.4, y: 16.2, w: 1, h: 1 },
      { prop: 'stump', x: 16.0, y: 16.6, w: 1, h: 1 },
      { prop: 'cratesSmall', x: 25.4, y: 21.8, w: 1.8, h: 1 },
      { prop: 'rockWarm', x: 17.2, y: 16.2, w: 1.8, h: 1.8, solid: [17.4, 16.9, 18.8, 17.8] },
      { prop: 'bush', x: 22.0, y: 6.4, w: 1, h: 1 },
      { prop: 'flowerRed', x: 22.2, y: 21.4, w: 1, h: 1 },
      { prop: 'sunflower', x: 26.6, y: 22.6, w: 1, h: 1 },
      { prop: 'fenceH', x: 19.8, y: 18.6, w: 2, h: 1.4, solid: [19.9, 19.2, 21.7, 19.8] },
      { prop: 'fenceH', x: 25.2, y: 18.6, w: 2, h: 1.4, solid: [25.3, 19.2, 27.1, 19.8] },
      { prop: 'treeOak', x: 12.2, y: 12.2, w: 3.2, h: 2.6, solid: [13.0, 13.8, 14.6, 14.6] },
      { prop: 'treeAutumn', x: 25.8, y: 25.0, w: 3.2, h: 2.4, solid: [26.5, 26.4, 28.2, 27.2] }
    ];

    // Living Patrolling & Working RPG NPCs (Bounded strictly inside their valid plateaus!)
    const npcs = [
      { id: 'ruther-garden', sheet: 'Villager4', name: 'charrmint', x: 7.4, y: 8.2, dir: 'up', job: 'watering', bark: '“Tending the garden! Step inside the Cottage!”', waypoints: [[7.4, 8.2], [6.6, 8.2], [8.6, 8.2]], inspect: { kind: 'dialogue', title: 'charrmint', role: 'Cottage Gardener', sprite: 'npc-about', lines: [
        'Welcome to Mintvale! Walk up to any house doorway and press E (or click it) to step inside.',
        'Each building has its own room challenge and collectible gear for your hotbar!'
      ] } },
      { id: 'academy-scholar', sheet: 'SorcererOrange', name: 'The Scholar', x: 37.2, y: 9.6, dir: 'left', job: 'studying', bark: '“The Academy crystals hum with UBC CS lore!”', waypoints: [[37.2, 9.6], [38.3, 9.6], [37.4, 8.9]], inspect: { kind: 'dialogue', title: 'The Scholar', role: 'Academy Keeper', sprite: 'npc-education', lines: [
        'Welcome to the Enchanted Academy Grove! Step inside the teal hall to align the Celestial Orrery and win the Starlight Tome.'
      ] } },
      { id: 'forge-maker', sheet: 'Inspector', name: 'The Maker', x: 8.8, y: 22.8, dir: 'left', job: 'forging', bark: '“Sparks flying! Come see the blueprints inside!”', waypoints: [[8.8, 22.8], [9.4, 23.8], [8.8, 22.8]], inspect: { kind: 'dialogue', title: 'The Maker', role: 'Master Blacksmith', sprite: 'npc-projects', lines: [
        'Every workbench inside the Workshop holds one of Ruther’s shipped projects. Step inside and help assemble the blueprint for a Forge Hammer!'
      ] } },
      { id: 'guild-steward', sheet: 'KnightGold', name: 'The Steward', x: 32.6, y: 17.5, dir: 'down', job: 'patrol', bark: '“Guild Hall boss battle awaits inside!”', waypoints: [[31.8, 17.5], [33.6, 17.5], [32.6, 18.6]], inspect: { kind: 'dialogue', title: 'The Steward', role: 'Guild Quartermaster', sprite: 'npc-experience', lines: [
        'Trulioo, Procurify, UBC Research, and Unilever trophies line the Guild Hall. Defeat the Production Hydra inside to win the Guild Flame!'
      ] } },
      { id: 'post-keeper', sheet: 'Woman', name: 'The Postkeeper', x: 33.4, y: 24.4, dir: 'down', job: 'patrol', bark: '“Bring the Guild Lantern to open the Post Office!”', waypoints: [[33.4, 24.4], [34.4, 25.0]], inspect: { kind: 'dialogue', title: 'The Postkeeper', role: 'Courier Master', sprite: 'npc-contact', lines: [
        'Once you earn the Guild Lantern at the Guild Hall, the Post Office doors swing right open!'
      ] } },
      { id: 'town-outfitter', sheet: 'Villager2', name: 'The Outfitter', x: 18.5, y: 13.5, dir: 'down', bark: '“Got spare Gold? Browse my Outfitter Stall!”', run: () => openShop() },
      { id: 'north-elder', sheet: 'OldMan', name: 'Village Elder', x: 23.5, y: 6.4, dir: 'down', bark: '“Those four braziers… light them all if you want to cross east.”', inspect: { kind: 'dialogue', title: 'Village Elder', role: 'Keeper of Legends', char: 'OldMan', lines: [
        'Trying to get past that stubborn Stone Golem on the east road? You should light those four braziers with the Guild Flame if you want to cross…',
        'Old tales say when all four braziers burn together, the Mintvale Dragon descends to fly at your side!'
      ] } },
      { id: 'camp-wanderer', sheet: 'Hunter', name: 'The Wanderer ★', x: 24.0, y: 31.8, dir: 'up', job: 'stoking', challenge: 'activities', bark: '“Inspect the 4 camp logs around the fire, then Rally the Party!”' }
    ];

    const smokes = [
      { x: 7.6, y: 19.3, col: '#ffae42' },  // Forge kiln embers
      { x: 16.3, y: 19.1, col: '#ffae42' }, // Stone smelter
      { x: 24.0, y: 29.8, col: '#ffb84d' }  // Campfire Glade sparks
    ];

    const waterRects = [[37, 22, 48, 30], [40, 7, 45, 11]];
    const pierRect = [37, 24, 44, 26];
    const cliffWalls = [
      // NW Cottage Hill — ALL 4 SIDES enclosed (only wooden stairs at x = 11..12, y = 9 open!)
      [5.0, 9.0, 10.9, 9.95], [13.1, 9.0, 19.0, 9.95], // South front wall
      [5.0, 2.0, 19.0, 2.95],                          // North back rim
      [5.0, 2.0, 5.95, 9.95], [18.05, 2.0, 19.0, 9.95],// West & East cliff edges
      // NE Enchanted Academy Plateau — ALL 4 SIDES enclosed (only stone stairs at x = 32..33, y = 11 open!)
      [28.0, 11.0, 31.9, 11.95], [34.1, 11.0, 46.0, 11.95], // South front wall
      [28.0, 2.0, 46.0, 2.95],                              // North back rim
      [28.0, 2.0, 28.95, 11.95], [45.05, 2.0, 46.0, 11.95]  // West & East cliff edges
    ];

    // === PREPEND UNREACHABLE SNOWY MOUNTAINTOP SUMMIT (OW_SY = 9 rows, ZERO STAIRS — FLYING ONLY!) ===
    const SY = OW_SY;
    const summitGrid = Array.from({ length: SY }, (_, y) =>
      Array.from({ length: cols }, (_, x) => {
        if (x >= 15 && x <= 32 && y >= 1 && y <= 7) {
          if (y === 7) return x === 15 ? 'cliffGrayL' : x === 32 ? 'cliffGrayR' : 'cliffGrayM';
          if (y === 1) return x === 15 ? 'cliffGrayTL' : x === 32 ? 'cliffGrayTR' : 'cliffGrayT';
          if (x === 15) return 'cliffGrayLeft';
          if (x === 32) return 'cliffGrayRight';
          return ['snow0', 'snow1', 'snow2'][(x * 7 + y * 13) % 3];
        }
        if (y <= 6) return ['snow0', 'snow1', 'snow2'][(x * 5 + y * 11) % 3];
        return (x + y) % 2 === 0 ? 'darkGrass1' : 'darkGrass2';
      })
    );
    grid.unshift(...summitGrid);
    for (const d of details) d[1] += SY;
    for (const o of objects) {
      o.y += SY;
      if (o.solid) { o.solid[1] += SY; o.solid[3] += SY; }
      if (o.door) o.door.y += SY;
    }
    for (const n of npcs) {
      n.y += SY;
      if (n.waypoints) n.waypoints = n.waypoints.map(([wx, wy]) => [wx, wy + SY]);
    }
    for (const sm of smokes) sm.y += SY;
    for (const wr of waterRects) { wr[1] += SY; wr[3] += SY; }
    pierRect[1] += SY; pierRect[3] += SY;
    for (const cw of cliffWalls) { cw[1] += SY; cw[3] += SY; }

    // Sheer 4-sided Snowy Mountaintop Cliffs (ZERO stairs — only Celestial Wings can soar over!)
    cliffWalls.push(
      [15.0, 7.0, 33.0, 7.95], [15.0, 1.0, 33.0, 1.95],
      [15.0, 1.0, 15.95, 7.95], [32.05, 1.0, 33.0, 7.95]
    );
    // Snowy Mountaintop Props, Snow Pines, Ice Crystals & Roaring Summit Hearth
    objects.push(
      { prop: 'treeSnowCluster', x: 16.2, y: 1.4, w: 3.6, h: 2.8, solid: [16.9, 3.0, 19.2, 3.9] },
      { prop: 'treeSnowCluster', x: 28.2, y: 1.4, w: 3.6, h: 2.8, solid: [28.9, 3.0, 31.2, 3.9] },
      { prop: 'treeSnowPine', x: 16.4, y: 4.3, w: 2.8, h: 2.4, solid: [17.0, 5.7, 18.6, 6.5] },
      { prop: 'treeSnowPine', x: 28.8, y: 4.3, w: 2.8, h: 2.4, solid: [29.4, 5.7, 31.0, 6.5] },
      { prop: 'treeSnowPine', x: 5.0, y: 1.4, w: 3.2, h: 2.6, solid: [5.8, 3.0, 7.6, 3.8] },
      { prop: 'treeSnowCluster', x: 10.2, y: 2.0, w: 3.6, h: 2.8, solid: [11.0, 3.6, 13.2, 4.4] },
      { prop: 'treeSnowCluster', x: 35.0, y: 1.8, w: 3.6, h: 2.8, solid: [35.8, 3.4, 38.0, 4.2] },
      { prop: 'treeSnowPine', x: 40.6, y: 2.2, w: 3.2, h: 2.6, solid: [41.4, 3.8, 43.2, 4.6] },
      { prop: 'crystalBlue', x: 20.6, y: 2.8, w: 1.2, h: 1.2, light: true, lightRadius: 3.2 },
      { prop: 'crystalPurple', x: 26.2, y: 2.8, w: 1.2, h: 1.2, light: true, lightRadius: 3.2 },
      { prop: 'crystalBlue', x: 20.4, y: 5.5, w: 1.1, h: 1.1, light: true, lightRadius: 2.8 },
      { prop: 'crystalPurple', x: 26.5, y: 5.5, w: 1.1, h: 1.1, light: true, lightRadius: 2.8 },
      { prop: 'campfireRoaring', x: 23.1, y: 5.1, w: 1.8, h: 1.6, light: true, lightRadius: 4.8, solid: [23.3, 5.5, 24.7, 6.4] }
    );
    smokes.push({ x: 24.0, y: 5.2, col: '#ffe28a' });
    npcs.push({
      id: 'summit-rutherford', sheet: 'KnightGold', epicFlight: true, name: 'Rutherford · Summit ★', x: 24.0, y: 4.1, dir: 'down',
      bark: '“You flew all the way to Mintvale Peak?! Come talk to me!”',
      inspect: {
        kind: 'dialogue',
        title: 'Thank You, Master of Mintvale!',
        role: 'Rutherford · Ascended Summit Keeper',
        char: 'KnightGold',
        lines: [
          'Whoa — you actually unlocked the Celestial Wings and soared all the way up to the Snowy Summit! Honestly, I’m stoked you explored this far.',
          'Thank you so much for spending time in Mintvale, playing the mini-games, fishing by the waterfall, and checking out my engineering work.',
          'If you’d ever like to chat about backend systems, internships, full-time roles, or MMORPGs, my Post Office inbox (and LinkedIn) is always open. Cheers! — Ruther'
        ]
      }
    });

    return {
      id: 'overworld', name: 'Mintvale Village', cols, rows: rows + SY, grid, details, objects, npcs, smokes,
      spawn: [24, 16.4 + SY],
      waterRects, pierRect, cliffWalls
    };
  }

  function buildInterior(id, name, floorTile, wallTop, wallBot, returnPos, objects, npcs) {
    const cols = 16, rows = 10;
    const grid = Array.from({ length: rows }, (_, y) =>
      Array.from({ length: cols }, (_, x) => {
        if (y === 0) return wallTop;
        if (y === 1) return wallBot;
        return floorTile;
      })
    );
    return { id, name, cols, rows, grid, details: [], objects, npcs, spawn: [7.8, 7.6], exit: [7.8, 9.2], returnPos };
  }

  function buildSanctuary() {
    const cols = 26, rows = 18;
    const grid = Array.from({ length: rows }, (_, y) =>
      Array.from({ length: cols }, (_, x) => {
        // Shimmering Central Moonlit Lake (x: 7..18, y: 5..12)
        if (x >= 7 && x <= 18 && y >= 5 && y <= 12) return 'auto:arcane';
        // West entrance dirt trail + path down to the wooden fishing dock
        if ((y === 9 || y === 10) && x <= 6) return 'auto:darkDirt';
        if ((x === 5 || x === 6) && y >= 9 && y <= 14) return 'auto:darkDirt';
        if (y === 14 && x >= 5 && x <= 14) return 'auto:darkDirt';
        return ['darkGrass0', 'darkGrass1', 'darkGrass2'][(x * 5 + y * 13) % 3];
      })
    );
    // Wooden Moonlit Lake Fishing Dock (x: 12..13, y: 11..13)
    for (let y = 11; y <= 13; y++) { grid[y][12] = 'pierH'; grid[y][13] = 'pierH'; }

    const details = [];
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const g = grid[y][x];
        const h = (x * 41 + y * 19 + x * y * 3) % 47;
        if (g.startsWith('darkGrass')) {
          if (h < 10) details.push([x, y, 'daisy']);
          else if (h < 18) details.push([x, y, 'redFlowers']);
          else if (h < 26) details.push([x, y, 'petals']);
          else if (h < 33) details.push([x, y, 'tuft2']);
          else if (h < 38) details.push([x, y, 'clover']);
        } else if (g === 'auto:darkDirt' && h < 8) {
          details.push([x, y, 'mossStep']);
        }
      }
    }

    const objects = [
      // Tall Animated Cascading Crystal Waterfall pouring into the central Moonlit Lake!
      { prop: 'waterfall', x: 11.0, y: 0.8, w: 4.0, h: 4.6, light: true, lightRadius: 5.8, solid: [11.0, 1.0, 15.0, 5.2] },
      // Dense Enchanted Blossom & Twilight Forest Ring
      { prop: 'treeBlossomCluster', x: 1.2, y: 1.0, w: 4, h: 3.2, solid: [1.9, 2.8, 4.5, 3.9] },
      { prop: 'treeBlossom', x: 5.8, y: 0.8, w: 3.6, h: 2.8, solid: [6.6, 2.5, 8.6, 3.4] },
      { prop: 'treeBlossom', x: 16.2, y: 0.8, w: 3.6, h: 2.8, solid: [17.0, 2.5, 19.0, 3.4] },
      { prop: 'treeBlossomCluster', x: 20.4, y: 1.2, w: 4, h: 3.2, solid: [21.1, 3.0, 23.7, 4.1] },
      { prop: 'treePine', x: 0.8, y: 5.0, w: 3.4, h: 2.6, solid: [1.5, 6.6, 3.4, 7.4] },
      { prop: 'treeBlossom', x: 20.8, y: 5.8, w: 3.6, h: 2.8, solid: [21.6, 7.5, 23.6, 8.4] },
      { prop: 'treePine', x: 21.4, y: 9.6, w: 3.6, h: 2.8, solid: [22.2, 11.3, 24.2, 12.2] },
      { prop: 'treeBlossom', x: 20.2, y: 13.0, w: 3.6, h: 2.8, solid: [21.0, 14.7, 23.0, 15.6] },
      { prop: 'treePine', x: 1.0, y: 12.2, w: 3.6, h: 2.8, solid: [1.8, 13.9, 3.8, 14.8] },
      { prop: 'treeBlossom', x: 5.2, y: 14.6, w: 3.4, h: 2.6, solid: [6.0, 16.2, 7.8, 17.0] },
      { prop: 'treeBlossomCluster', x: 15.6, y: 14.4, w: 4, h: 3, solid: [16.4, 16.0, 18.8, 17.0] },
      // Abundant Glowing Purple, Blue, Green & Orange Crystal Spires + Boulders
      { prop: 'crystalPurple', x: 9.4, y: 3.6, w: 1.2, h: 1.2, light: true, lightRadius: 3.4 },
      { prop: 'crystalBlue', x: 15.4, y: 3.6, w: 1.2, h: 1.2, light: true, lightRadius: 3.4 },
      { prop: 'crystalBlue', x: 5.4, y: 6.2, w: 1.2, h: 1.2, light: true, lightRadius: 3.4 },
      { prop: 'crystalPurple', x: 5.2, y: 11.0, w: 1.2, h: 1.2, light: true, lightRadius: 3.2 },
      { prop: 'crystalPurple', x: 19.2, y: 6.6, w: 1.2, h: 1.2, light: true, lightRadius: 3.4 },
      { prop: 'crystalBlue', x: 19.4, y: 9.6, w: 1.2, h: 1.2, light: true, lightRadius: 3.4 },
      { prop: 'crystalGreen', x: 19.0, y: 12.2, w: 1.2, h: 1.2, light: true, lightRadius: 3.2 },
      { prop: 'crystalCluster', x: 8.6, y: 13.4, w: 1.1, h: 1.1, light: true, lightRadius: 2.6 },
      { prop: 'crystalCluster', x: 16.4, y: 13.2, w: 1.1, h: 1.1, light: true, lightRadius: 2.6 },
      { prop: 'crystalBoulderBlue', x: 3.2, y: 4.8, w: 2, h: 2, solid: [3.4, 5.5, 5.0, 6.5] },
      { prop: 'crystalBoulderOrange', x: 19.4, y: 4.4, w: 2, h: 2, solid: [19.6, 5.1, 21.2, 6.1] },
      { prop: 'statueFrog', x: 14.6, y: 12.2, w: 1.4, h: 1.4, solid: [14.8, 12.7, 15.8, 13.4] },
      // Rich Carpet of Shining Luminous Moonlit Flowers & Ferns!
      { prop: 'moonFlower', x: 3.2, y: 8.2, w: 1, h: 1, light: true, lightRadius: 2.2 },
      { prop: 'moonFlower', x: 4.4, y: 10.8, w: 1, h: 1, light: true, lightRadius: 2.2 },
      { prop: 'moonFlower', x: 6.8, y: 4.6, w: 1, h: 1, light: true, lightRadius: 2.2 },
      { prop: 'moonFlower', x: 18.2, y: 4.6, w: 1, h: 1, light: true, lightRadius: 2.2 },
      { prop: 'moonFlower', x: 7.2, y: 13.2, w: 1, h: 1, light: true, lightRadius: 2.2 },
      { prop: 'moonFlower', x: 9.6, y: 14.8, w: 1, h: 1, light: true, lightRadius: 2.2 },
      { prop: 'moonFlower', x: 10.6, y: 15.8, w: 1, h: 1, light: true, lightRadius: 2.2 },
      { prop: 'moonFlower', x: 13.8, y: 15.4, w: 1, h: 1, light: true, lightRadius: 2.2 },
      { prop: 'moonFlower', x: 15.2, y: 13.6, w: 1, h: 1, light: true, lightRadius: 2.2 },
      { prop: 'moonFlower', x: 18.2, y: 13.8, w: 1, h: 1, light: true, lightRadius: 2.2 },
      { prop: 'moonFlower', x: 19.6, y: 8.4, w: 1, h: 1, light: true, lightRadius: 2.2 },
      { prop: 'moonFlower', x: 20.0, y: 11.0, w: 1, h: 1, light: true, lightRadius: 2.2 },
      { prop: 'moonFlower', x: 5.8, y: 12.2, w: 1, h: 1, light: true, lightRadius: 2.2 },
      { prop: 'moonFlower', x: 3.6, y: 15.2, w: 1, h: 1, light: true, lightRadius: 2.2 },
      { prop: 'fern', x: 4.2, y: 7.4, w: 1, h: 1 },
      { prop: 'fern', x: 8.0, y: 15.2, w: 1, h: 1 },
      { prop: 'fern', x: 17.2, y: 14.0, w: 1, h: 1 },
      { prop: 'bush', x: 2.4, y: 11.2, w: 1, h: 1 },
      { prop: 'bushRound', x: 19.6, y: 14.6, w: 1, h: 1 },
      // Fishing Dock Interactive Trigger
      { id: 'sanctuary-dock', prop: 'signpost', x: 10.9, y: 13.1, w: 1, h: 1, radius: 3.2, interactive: { label: 'Cast Line in Moonlit Lake (Space)', run: () => castFishing() } }
    ];

    return {
      id: 'sanctuary', name: 'Moonlit Crystal Sanctuary', cols, rows, grid, details, objects, npcs: [],
      spawn: [2.4, 9.5],
      exitWest: [1.2, 9.5],
      returnPos: [44.2, 14.8 + OW_SY],
      waterRects: [[7, 5, 19, 13]],
      pierRect: [12, 11, 14, 14],
      isMoonlit: true
    };
  }

  const SCENES = {
    overworld: buildOverworld(),
    sanctuary: buildSanctuary(),
    about: buildInterior('about', 'The Cottage Tavern', 'intWood', 'wallWarmTop', 'wallWarmBot', [12.5, 8.8 + OW_SY], [
      { prop: 'rugStraw', x: 6.5, y: 7.4, w: 2.6, h: 2.2 },
      { prop: 'hearth', x: 2.2, y: 1.2, w: 1.6, h: 1.6, light: true, solid: [2.2, 1.8, 3.8, 2.7], interact: { label: 'Journey', kind: 'about-story' } },
      { prop: 'painting', x: 7.0, y: 0.45, w: 1.8, h: 1.35, interact: { label: 'Intro', kind: 'about-intro' } },
      { prop: 'curtain', x: 11.0, y: 0.5, w: 2.6, h: 1.1 },
      { prop: 'barCounter', x: 10.6, y: 2.7, w: 3.8, h: 1.2, solid: [10.6, 2.9, 14.4, 3.8] },
      { prop: 'bookshelfWide', x: 1.4, y: 4.2, w: 2.2, h: 2, solid: [1.5, 4.9, 3.5, 6.1], interact: { label: 'Skills', kind: 'collection-entry', collection: 'about', index: 1 } },
      { prop: 'pottedPlant', x: 4.6, y: 1.3, w: 1, h: 1.6, solid: [4.7, 2.1, 5.5, 2.8] },
      { prop: 'tableCandle', x: 10.0, y: 6.0, w: 2.8, h: 1.4, light: true, solid: [10.1, 6.3, 12.7, 7.2] },
      { prop: 'stool', x: 13.0, y: 6.3, w: 1, h: 1, solid: [13.1, 6.5, 13.9, 7.1] }
    ], [
      { id: 't-host', sheet: 'Villager4', name: 'charrmint', x: 12.5, y: 2.7, dir: 'down', bark: '“Inspect the portrait & hearth, then bet the regular!”', inspect: { kind: 'dialogue', title: 'charrmint', role: 'Cottage Innkeeper', sprite: 'npc-about', lines: [
        'Welcome to the Cottage Tavern! Inspect the Framed Portrait, Hearth, and Bookshelf—then challenge the Tipsy Regular sitting at the table to win Swift Boots!',
        'Or click “Quick Read All” in the top-right anytime for the full About Me sheet.'
      ] } },
      { id: 't-patron', sheet: 'OldMan2', name: 'Tipsy Regular ★', x: 10.9, y: 6.25, dir: 'down', seated: true, challenge: 'about', bark: '“★ Bet you my Swift Boots on a 3-question quiz!”' }
    ]),
    projects: buildInterior('projects', 'The Workshop', 'intStone', 'wallStoneTop', 'wallStoneBot', [12.2, 22.8 + OW_SY], [
      { prop: 'hearth', x: 7.2, y: 1.2, w: 1.6, h: 1.6, light: true, solid: [7.2, 1.8, 8.8, 2.7] },
      { prop: 'weaponRack1', x: 3.4, y: 1.2, w: 2, h: 1.2, solid: [3.5, 1.6, 5.3, 2.3] },
      { prop: 'weaponRack2', x: 10.6, y: 1.2, w: 2, h: 1.2, solid: [10.7, 1.6, 12.5, 2.3] },
      { prop: 'workTable', x: 1.8, y: 3.2, w: 2.2, h: 1.8, solid: [1.9, 3.8, 3.9, 4.9], interact: { label: 'Project', kind: 'collection-entry', collection: 'projects', index: 0 } },
      { prop: 'workTable', x: 1.8, y: 6.2, w: 2.2, h: 1.8, solid: [1.9, 6.8, 3.9, 7.9], interact: { label: 'Project', kind: 'collection-entry', collection: 'projects', index: 1 } },
      { prop: 'workTable', x: 12.0, y: 3.2, w: 2.2, h: 1.8, solid: [12.1, 3.8, 14.1, 4.9], interact: { label: 'Project', kind: 'collection-entry', collection: 'projects', index: 2 } },
      { prop: 'workTable', x: 12.0, y: 6.2, w: 2.2, h: 1.8, solid: [12.1, 6.8, 14.1, 7.9], interact: { label: 'Project', kind: 'collection-entry', collection: 'projects', index: 3 } }
    ], [
      { id: 'w-maker', sheet: 'Inspector', name: 'The Maker ★', x: 8.0, y: 4.1, dir: 'down', job: 'forging', challenge: 'projects', bark: '“★ Inspect the 4 benches, then Assemble the Blueprint!”' }
    ]),
    experience: buildInterior('experience', 'The Guild Hall', 'intGold', 'wallOrangeTop', 'wallOrangeBot', [32.5, 16.9 + OW_SY], [
      { prop: 'bannerRed', x: 3.0, y: 0.6, w: 1, h: 1.8 },
      { prop: 'bannerGold', x: 12.0, y: 0.6, w: 1, h: 1.8 },
      { prop: 'tableLong', x: 6.0, y: 2.3, w: 4, h: 1.2, solid: [6.0, 2.5, 10.0, 3.4] },
      { prop: 'chest', x: 2.2, y: 3.6, w: 1.4, h: 1.4, solid: [2.3, 4.0, 3.5, 4.9], interact: { label: 'Experience', kind: 'collection-entry', collection: 'experience', index: 0 } },
      { prop: 'chest', x: 12.2, y: 3.6, w: 1.4, h: 1.4, solid: [12.3, 4.0, 13.5, 4.9], interact: { label: 'Experience', kind: 'collection-entry', collection: 'experience', index: 1 } },
      { prop: 'chest', x: 2.2, y: 6.4, w: 1.4, h: 1.4, solid: [2.3, 6.8, 3.5, 7.7], interact: { label: 'Experience', kind: 'collection-entry', collection: 'experience', index: 2 } },
      { prop: 'chest', x: 12.2, y: 6.4, w: 1.4, h: 1.4, solid: [12.3, 6.8, 13.5, 7.7], interact: { label: 'Experience', kind: 'collection-entry', collection: 'experience', index: 3 } }
    ], [
      { id: 'g-steward', sheet: 'KnightGold', name: 'The Steward ★', x: 8.0, y: 2.3, dir: 'down', challenge: 'experience', bark: '“★ Triage 3 guild dispatches for the Guild Lantern!”' }
    ]),
    education: buildInterior('education', 'The Academy', 'intCream', 'wallGreenTop', 'wallGreenBot', [33.5, 8.8 + OW_SY], [
      { prop: 'bookshelfWide', x: 1.5, y: 1.2, w: 2.2, h: 2, solid: [1.6, 1.9, 3.6, 3.1], interact: { label: 'UBC Courses', kind: 'edu-courses' } },
      { prop: 'bookshelfWide', x: 12.2, y: 1.2, w: 2.2, h: 2, solid: [12.3, 1.9, 14.3, 3.1], interact: { label: 'Education', kind: 'collection-entry', collection: 'education', index: 1 } },
      { prop: 'orrery', x: 6.8, y: 3.2, w: 2.4, h: 2.2, light: true, solid: [7.0, 4.1, 9.0, 5.2], challenge: 'education', interact: { label: 'Celestial Orrery ★', kind: 'challenge' } },
      { prop: 'tableLong', x: 2.0, y: 6.3, w: 3.4, h: 1.2, solid: [2.1, 6.5, 5.3, 7.4], interact: { label: 'UBC BCS', kind: 'edu-ubc' } },
      { prop: 'crystalPurple', x: 13.0, y: 6.2, w: 1.2, h: 1.2, light: true, solid: [13.1, 6.6, 14.0, 7.2] },
      { prop: 'crystalBlue', x: 11.4, y: 6.4, w: 1.2, h: 1.2, light: true, solid: [11.5, 6.8, 12.4, 7.4] }
    ], [
      { id: 'a-scholar', sheet: 'SorcererOrange', name: 'The Scholar ★', x: 10.2, y: 4.5, dir: 'left', job: 'studying', challenge: 'education', bark: '“★ Align the Orrery to earn the Starlight Tome!”' }
    ]),
    contact: buildInterior('contact', 'The Post Office', 'intWood', 'wallWarmTop', 'wallWarmBot', [30.2, 25.0 + OW_SY], [
      { prop: 'barCounter', x: 5.8, y: 2.7, w: 4.4, h: 1.2, solid: [5.8, 2.9, 10.2, 3.8] },
      { prop: 'dresser', x: 2.2, y: 4.6, w: 2, h: 2, solid: [2.3, 5.3, 4.1, 6.4], interact: { label: 'Email & LinkedIn', kind: 'contact-direct' } },
      { prop: 'pottedPlant', x: 12.2, y: 2.0, w: 1.1, h: 1.8, solid: [12.3, 2.9, 13.1, 3.6] },
      { prop: 'chestOpen', x: 11.8, y: 5.2, w: 1.5, h: 1.5, solid: [11.9, 5.6, 13.2, 6.5], interact: { label: 'GitHub', kind: 'contact-github' } }
    ], [
      { id: 'p-keeper', sheet: 'Woman', name: 'The Postkeeper', x: 8.0, y: 2.6, dir: 'down', bark: '“You made it! Let’s send a letter to Rutherford!”', inspect: { kind: 'dialogue', title: 'The Postkeeper', role: 'Courier Master', sprite: 'npc-contact', lines: [
        'Inspect the mail desk or click “Quick Read All” in the top-right to grab Rutherford’s email, LinkedIn, and GitHub!'
      ] } }
    ])
  };

  // =========================================================================
  // ENGINE STATE
  // =========================================================================
  let sceneId = 'overworld';
  let px = 24, py = 16.4, vx = 0, vy = 0, dir = 'down', walkTick = 0;
  let camX = 0, camY = 0, scale = 4;
  let petX = 22.8, petY = 16.5;
  let target = null, nearAction = null, nearPrompt = null, raf = 0, tick = 0, transitionLock = false;
  let activeNpcs = [], critters = [], particles = [];
  let dialogueIndex = 0, coins = 0, cheerTimer = 0, revealTimer = 0;
  let swingTimer = 0, dashTimer = 0, paradeTimer = 0;
  let boatRepaired = false, sailing = false;
  let dragonUnlocked = false, golemDefeated = false, dragonBreathTimer = 0;
  let dragonX = 23, dragonY = 14;
  let fishState = null; // null | { phase: 'cast'|'bite', timer, bx, by }
  let goldCount = 0, fishCaught = 0;
  const caughtMap = new Map();
  const trophySet = new Set();
  const shopOwned = new Set();
  let skinOverride = null, wingsEquipped = false;

  const SHOP_ITEMS = [
    { id: 'fireworks', cost: 100, img: 'assets/na/items/lantern.png', name: 'Festival Fireworks', desc: 'Launch a colorful burst of pixel fireworks across Mintvale!' },
    { id: 'luckyRod', cost: 300, img: 'assets/na/items/rod.png', name: 'Lucky Fishing Rod', desc: '2× faster fishing bites & unlocks ★ Gold-Star Trophy catches (2× Gold)!' },
    { id: 'skinGold', cost: 600, img: 'assets/na/items/coin.png', name: 'Golden Knight Armor', skin: 'KnightGold', desc: 'Unlock & wear the gleaming Golden Knight RPG sprite.' },
    { id: 'skinMage', cost: 600, img: 'assets/na/items/tome.png', name: 'Archmage Robes', skin: 'SorcererBlack', desc: 'Unlock & wear the midnight Archmage RPG sprite.' },
    { id: 'celestialWings', cost: 2400, img: 'assets/na/items/wings.png', name: 'Celestial Wings', mystery: true, wings: true, desc: 'Soar over cliffs, water & walls (+80% flight speed) to reach the Snowy Mountaintop Summit!' }
  ];

  function launchFireworks() {
    const colors = ['#ffe28a', '#ff7b89', '#7ef2ff', '#a8ff8c', '#d59cff'];
    for (let b = 0; b < 3; b++) {
      const bx = px + (b - 1) * 2.2, by = py - 2.2 - (b % 2) * 0.8;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        spawnParticle(bx, by, Math.cos(a) * 0.11, Math.sin(a) * 0.11, colors[(i + b) % colors.length], 6, 48);
      }
    }
    playChime();
    callbacks.onToast('🎆 Boom! Festival fireworks light up Mintvale!');
  }

  function openShop() {
    const modal = $('#rpg-inspect'), body = $('#rpg-inspect-body');
    const c = window.ContentRenderer;
    if (!modal || !body) return;
    let shopAlert = null; // { title, body, icon }
    function draw() {
      body.innerHTML = `<div class="challenge-card shop-card">
        <div class="challenge-top">
          <span class="eyebrow">Town Square · Village Outfitter</span>
          <span class="challenge-step-pill"><img class="inline-pixel-icon" src="assets/na/items/coin.png" alt=""> ${goldCount}g</span>
        </div>
        <h2>Village Outfitter Shop</h2>
        <p class="comp-intro">Spend Gold earned from mini-games, smashing ore boulders, and fishing!</p>
        <div class="shop-grid">${SHOP_ITEMS.map(it => {
          const owned = shopOwned.has(it.id);
          const hiddenMystery = Boolean(it.mystery && !owned);
          const activeSkin = it.skin && skinOverride === it.skin;
          const activeWings = it.wings && wingsEquipped;
          const btnText = !owned ? `Buy · ${it.cost}g` : it.wings ? (activeWings ? 'Flying ✦' : 'Equip Wings') : it.skin ? (activeSkin ? 'Wearing ✓' : 'Equip Skin') : it.id === 'fireworks' ? 'Launch 🎆' : 'Owned ✓';
          const title = hiddenMystery ? '???' : it.name;
          const desc = hiddenMystery ? 'A shrouded relic of legend… Rumored to reach the unreachable northern peak.' : it.desc;
          return `<div class="shop-row${owned ? ' owned' : ''}${hiddenMystery ? ' mystery-row' : ''}">
            <img class="comp-icon${hiddenMystery ? ' mystery-sil' : ''}" src="${it.img}" alt="${c.escape(title)}">
            <div class="comp-meta"><strong>${c.escape(title)}</strong><small>${c.escape(desc)}</small></div>
            <button type="button" class="shop-buy-btn${(activeSkin || activeWings) ? ' active' : ''}" data-shop="${it.id}">${btnText}</button>
          </div>`;
        }).join('')}</div>
      </div>${shopAlert ? `<div class="shop-alert-backdrop" id="shop-alert-backdrop" role="alertdialog" aria-modal="true" aria-labelledby="shop-alert-title">
        <div class="shop-alert-box">
          <img class="shop-alert-icon" src="${shopAlert.icon}" alt="">
          <h3 id="shop-alert-title">${c.escape(shopAlert.title)}</h3>
          <p>${c.escape(shopAlert.body)}</p>
          <button type="button" class="shop-buy-btn active" id="shop-alert-ok">Got it</button>
        </div>
      </div>` : ''}`;
      body.querySelectorAll('[data-shop]').forEach(btn => btn.addEventListener('click', () => {
        const it = SHOP_ITEMS.find(x => x.id === btn.dataset.shop);
        if (!it) return;
        if (!shopOwned.has(it.id)) {
          if (goldCount < it.cost) {
            shopAlert = {
              icon: 'assets/na/items/coin.png',
              title: 'Not Enough Gold',
              body: `You need ${it.cost}g (you currently have ${goldCount}g). Complete room mini-games, smash ore rocks, or go fishing to earn more Gold!`
            };
            draw();
            return;
          }
          goldCount -= it.cost;
          shopOwned.add(it.id);
          updateStatsHud();
          if (it.skin) skinOverride = it.skin;
          if (it.wings) { wingsEquipped = true; playChime(); }
          if (it.id === 'fireworks') { closeInspect(); launchFireworks(); return; }
          shopAlert = {
            icon: it.img,
            title: it.wings ? 'Celestial Wings Unlocked!' : `Purchased ${it.name}!`,
            body: it.wings
              ? 'You can now soar over cliffs, water & walls — fly straight north to reach the Snowy Mountaintop Summit!'
              : `${it.name} is now yours and ready to use.`
          };
        } else {
          if (it.wings) {
            wingsEquipped = !wingsEquipped;
            shopAlert = { icon: it.img, title: wingsEquipped ? 'Wings Equipped' : 'Wings Folded', body: wingsEquipped ? 'Soar freely over cliffs, water, and buildings!' : 'You have landed back on foot.' };
          } else if (it.skin) {
            skinOverride = skinOverride === it.skin ? null : it.skin;
            shopAlert = { icon: it.img, title: skinOverride ? `Wearing ${it.name}` : 'Starter Avatar', body: skinOverride ? `Your RPG character is now wearing ${it.name}!` : 'Switched back to your starter avatar.' };
          } else if (it.id === 'fireworks') {
            closeInspect(); launchFireworks(); return;
          }
        }
        draw();
      }));
      $('#shop-alert-ok')?.addEventListener('click', () => { shopAlert = null; draw(); });
      $('#shop-alert-backdrop')?.addEventListener('click', e => { if (e.target.id === 'shop-alert-backdrop') { shopAlert = null; draw(); } });
    }
    draw();
    if (!modal.open) modal.showModal();
  }

  const CATCH_CATALOG = [
    // 4 Mintvale Harbor Catches
    { id: 'koi', zone: 'harbor', rarity: 'Rare', img: 'assets/na/items/fish.png', title: 'Golden Koi', kicker: 'HARBOR CATCH · RARE FISH', desc: 'A shimmering golden koi leaped right onto the deck!', gold: 15 },
    { id: 'note', zone: 'harbor', rarity: 'Uncommon', img: 'assets/na/items/letter.png', title: 'Bottled Code Note', kicker: 'HARBOR CATCH · MESSAGE IN A BOTTLE', desc: 'A waterproof scroll reads: “Always index your foreign keys and batch your N+1 queries!”', gold: 10 },
    { id: 'doubloon', zone: 'harbor', rarity: 'Rare', img: 'assets/na/items/coin.png', title: 'Sunken Guild Doubloon', kicker: 'HARBOR CATCH · HARBOR TREASURE', desc: 'An ancient Mintvale gold coin glinting on the harbor floor!', gold: 25 },
    { id: 'scroll', zone: 'harbor', rarity: 'Uncommon', img: 'assets/na/items/swift.png', title: 'Weathered Sea Scroll', kicker: 'HARBOR CATCH · CURIOSITY', desc: 'A salt-sprayed parchment sketched with an old MMORPG dungeon map!', gold: 10 },
    // 4 Exclusive Moonlit Sanctuary Catches!
    { id: 'moonkoi', zone: 'sanctuary', rarity: 'Rare', img: 'assets/na/items/fish.png', title: 'Moonlight Koi', kicker: 'SANCTUARY CATCH · LUMINOUS FISH', desc: 'Its indigo scales glow softly with reflected starlight from the waterfall!', gold: 30 },
    { id: 'axolotl', zone: 'sanctuary', rarity: 'Epic', img: 'assets/na/animals/frog.png', title: 'Crystal Axolotl', kicker: 'SANCTUARY CATCH · EPIC CRITTERS', desc: 'A tiny translucent purple axolotl smiled at you and gifted a crystal shard!', gold: 45 },
    { id: 'sturgeon', zone: 'sanctuary', rarity: 'Epic', img: 'assets/na/items/fish.png', title: 'Starlight Sturgeon', kicker: 'SANCTUARY CATCH · EPIC FISH', desc: 'A majestic silver-blue sturgeon said to swim beneath the crystal falls for centuries!', gold: 60 },
    { id: 'scale', zone: 'sanctuary', rarity: 'Legendary', img: 'assets/na/items/lantern.png', title: 'Ancient Dragon Scale', kicker: 'SANCTUARY CATCH · LEGENDARY RELIC', desc: 'A warm, iridescent emerald-gold scale shed by the guardian of Mintvale!', gold: 100 }
  ];

  function updateStatsHud() {
    const gv = $('#hud-gold-val');
    if (gv) gv.textContent = `${goldCount}g`;
    const cc = $('#hud-catch-count');
    if (cc) cc.textContent = `${caughtMap.size} / ${CATCH_CATALOG.length}`;
  }

  function addGold(amt, applyEngineerBonus = false) {
    const cls = callbacks.getClass ? callbacks.getClass() : 'explorer';
    const mult = (applyEngineerBonus && cls === 'engineer') ? 2 : 1;
    goldCount += amt * mult;
    updateStatsHud();
    return amt * mult;
  }

  function openCompendium() {
    const modal = $('#rpg-inspect'), body = $('#rpg-inspect-body');
    const c = window.ContentRenderer;
    if (!modal || !body) return;
    body.innerHTML = `<div class="challenge-card compendium-card">
      <div class="challenge-top">
        <span class="eyebrow">Mintvale Angler’s Compendium · <img class="inline-pixel-icon" src="assets/na/items/coin.png" alt=""> ${goldCount}g Earned</span>
        <span class="challenge-step-pill">${caughtMap.size} / ${CATCH_CATALOG.length} Found</span>
      </div>
      <h2>Catches &amp; Treasures</h2>
      <div class="village-records" aria-label="Village Session Records">
        <div><strong>${fishCaught}</strong><span>Total Catches</span></div>
        <div><strong>${trophySet.size}</strong><span>★ Trophies</span></div>
        <div><strong>${goldCount}g</strong><span>Gold Purse</span></div>
        <div><strong>${shopOwned.has('celestialWings') ? 'Summit ✦' : `${inventory.size}/5`}</strong><span>${shopOwned.has('celestialWings') ? 'Wings Owned' : 'Relics'}</span></div>
      </div>
      <p class="comp-intro">Fish from the repaired Harbor Rowboat or discover the secret Moonlit Crystal Sanctuary to complete your collection!</p>
      <div class="comp-grid">${CATCH_CATALOG.map(it => {
        const cnt = caughtMap.get(it.id) || 0;
        const found = cnt > 0;
        return `<div class="comp-slot${found ? ' found' : ' hidden-catch'}">
          <img class="comp-icon" src="${it.img}" alt="${found ? c.escape(it.title) : 'Unknown'}">
          <div class="comp-meta">
            <strong>${found ? `${trophySet.has(it.id) ? '★ ' : ''}${c.escape(it.title)}` : '???'}</strong>
            <small>${it.zone === 'sanctuary' ? '🌙 Moonlit Sanctuary' : '⛵ Mintvale Harbor'} · ${it.rarity}</small>
            <span>${found ? `Caught ×${cnt}${trophySet.has(it.id) ? ' · ★ Trophy' : ''} · +${it.gold}g` : 'Not yet discovered'}</span>
          </div>
        </div>`;
      }).join('')}</div>
    </div>`;
    if (!modal.open) modal.showModal();
  }
  const keys = new Set();
  const inventory = new Set();
  let equippedItem = null;
  let dpadDir = null;
  const isMobileMode = () => window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;
  let callbacks = { onVisit: () => {}, onToast: () => {}, onQuickRead: () => {}, isContactOpen: () => false, getCloak: () => 'fern', getHat: () => 'none', getAddon: () => 'slime', getClass: () => 'explorer' };

  function playChime() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'triangle'; osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.06, ctx.currentTime + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.25);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.08); osc.stop(ctx.currentTime + i * 0.08 + 0.26);
      });
    } catch {}
  }

  // =========================================================================
  // HOTBAR (MATCHING CC0 PIXEL ITEMS + HOVER TOOLTIPS) & DISTINCT ITEM ACTIONS
  // =========================================================================
  function renderHotbar() {
    const bar = $('#rpg-hotbar');
    if (!bar) return;
    bar.innerHTML = ITEMS.map(it => {
      const owned = inventory.has(it.id);
      const active = equippedItem === it.id;
      const tipTitle = owned ? `${it.name} ${active ? '· EQUIPPED' : '· Click to Equip'}` : `Locked · ${SCENES[it.room]?.name || 'The Campfire'}`;
      const tipDesc = owned ? it.desc : `Complete the mini-game at ${SCENES[it.room]?.name || 'the Campfire'} to unlock!`;
      return `<button type="button" class="hotbar-slot${owned ? ' owned' : ' locked'}${active ? ' active' : ''}" data-item="${it.id}">
        <span class="hotbar-tooltip" role="tooltip"><strong>${tipTitle}</strong><span>${tipDesc}</span><em>Key [${it.key}] ${owned ? (active ? 'to unequip · [Space] to use' : 'to equip') : '· Locked'}</em></span>
        <kbd>${it.key}</kbd><img class="slot-pixel-icon" src="${it.img}" alt="${it.name}"><small>${owned ? (active ? 'ON' : it.short) : '???'}</small>
      </button>`;
    }).join('');
    bar.querySelectorAll('.hotbar-slot').forEach(btn => btn.addEventListener('click', () => {
      toggleEquip(btn.dataset.item);
    }));
    const prog = $('#hud-progress');
    if (prog) prog.textContent = `${inventory.size} / 5 Items`;
    // Sync Mobile Equipped Item Circle Button & Expandable 5-Item Tray!
    const useIcon = $('#touch-use-icon'), useBtn = $('#touch-use'), tray = $('#touch-item-tray');
    const eq = ITEMS.find(x => x.id === equippedItem);
    if (useIcon && useBtn) {
      if (eq) {
        useIcon.innerHTML = `<img class="touch-pixel-icon" src="${eq.img}" alt="${eq.name}">`;
        useBtn.classList.add('has-item');
      } else {
        useIcon.innerHTML = '⚡';
        useBtn.classList.remove('has-item');
      }
    }
    if (tray) {
      tray.innerHTML = ITEMS.map(it => {
        const owned = inventory.has(it.id), active = equippedItem === it.id;
        return `<button type="button" class="tray-slot${owned ? ' owned' : ' locked'}${active ? ' active' : ''}" data-tray-item="${it.id}" aria-label="${owned ? it.name : 'Locked item'}">
          <img class="touch-pixel-icon" src="${it.img}" alt="${it.name}">
          <span>${owned ? it.short : '???'}</span>
        </button>`;
      }).join('');
      tray.querySelectorAll('[data-tray-item]').forEach(btn => btn.addEventListener('click', () => {
        toggleEquip(btn.dataset.trayItem);
        tray.hidden = true;
        $('#touch-tray-toggle')?.setAttribute('aria-expanded', 'false');
      }));
    }
    updateMinimapDots();
  }

  function toggleEquip(id) {
    const it = ITEMS.find(x => x.id === id);
    if (!it) return;
    if (!inventory.has(id)) {
      callbacks.onToast(`🔒 Earn ${it.name} by completing the mini-game at ${SCENES[it.room]?.name || 'the Campfire'}!`);
      return;
    }
    if (equippedItem === id) {
      equippedItem = null;
      renderHotbar();
      callbacks.onToast(`Unequipped ${it.name}.`);
    } else {
      equippedItem = id;
      renderHotbar();
      callbacks.onToast(`Equipped ${it.name}! Press Space to use its ability.`);
    }
  }

  function spawnParticle(x, y, pvx, pvy, col, size, life, text = null) {
    particles.push({ x, y, vx: pvx, vy: pvy, col, size, life, max: life, text });
  }

  function castFishing() {
    const inSanctuary = sceneId === 'sanctuary';
    if (!sailing && !inSanctuary) return;
    const cls = callbacks.getClass ? callbacks.getClass() : 'explorer';
    if (!fishState) {
      const dx = inSanctuary ? 0 : (dir === 'left' ? -1.4 : dir === 'right' ? 1.4 : 0);
      const dy = inSanctuary ? -2.2 : (dir === 'up' ? -1.2 : dir === 'down' ? 1.2 : 0.6);
      let waitFrames = 60 + Math.floor(Math.random() * 70);
      if (shopOwned.has('luckyRod')) waitFrames = Math.round(waitFrames * 0.5);
      if (cls === 'explorer') waitFrames = Math.round(waitFrames * 0.72);
      fishState = { phase: 'cast', timer: Math.max(22, waitFrames), bx: px + dx, by: py + dy };
      callbacks.onToast(inSanctuary ? '🎣 Cast into the Moonlit Lake! Wait for the “! BITE !” splash, then press Space!' : '🎣 Cast your line! Wait for the bobber to dip, then press Space!');
      return;
    }
    if (fishState.phase === 'bite') {
      fishCaught++;
      const pool = CATCH_CATALOG.filter(c => c.zone === (inSanctuary ? 'sanctuary' : 'harbor'));
      const uncaught = pool.filter(c => !caughtMap.has(c.id));
      const pickPool = uncaught.length ? uncaught : pool;
      const base = pickPool[Math.floor(Math.random() * pickPool.length)];
      const isTrophy = shopOwned.has('luckyRod') && Math.random() < 0.6;
      const item = isTrophy ? { ...base, title: `★ Trophy ${base.title}`, gold: base.gold * 2, kicker: `${base.kicker} · LUCKY ROD TROPHY!` } : base;
      caughtMap.set(base.id, (caughtMap.get(base.id) || 0) + 1);
      if (isTrophy) trophySet.add(base.id);
      addGold(item.gold);
      for (let i = 0; i < 10; i++) spawnParticle(fishState.bx, fishState.by, (Math.random() - 0.5) * 0.1, -0.09, isTrophy ? '#ffe28a' : (inSanctuary ? '#c89cff' : '#9cf0ff'), 5, 34);
      fishState = null;
      showCatchModal(item);
    } else {
      fishState = null;
      callbacks.onToast('Reeled in too early! Wait for the “! BITE !” splash.');
    }
  }

  function showCatchModal(item) {
    const modal = $('#rpg-inspect'), body = $('#rpg-inspect-body');
    const c = window.ContentRenderer;
    if (!modal || !body) return;
    body.innerHTML = `<div class="challenge-win">
      <div class="win-icon"><img class="win-pixel-icon" src="${item.img}" alt="${c.escape(item.title)}"></div>
      <span class="eyebrow">${c.escape(item.kicker)} · +${item.gold}g · ${caughtMap.size}/${CATCH_CATALOG.length} COMPENDIUM</span>
      <h2>${c.escape(item.title)}!</h2>
      <p>${c.escape(item.desc)}</p>
      <div class="catch-actions">
        <button type="button" class="primary" id="catch-done-btn">Keep Fishing →</button>
        <button type="button" class="secondary" id="catch-comp-btn">View Compendium (${caughtMap.size}/${CATCH_CATALOG.length})</button>
      </div>
    </div>`;
    $('#catch-done-btn')?.addEventListener('click', () => closeInspect());
    $('#catch-comp-btn')?.addEventListener('click', () => openCompendium());
    if (!modal.open) modal.showModal();
  }

  function confrontGolem() {
    if (golemDefeated) return;
    if (!dragonUnlocked) {
      showInspect({
        kind: 'dialogue',
        title: 'Ancient Stone Golem',
        role: 'Guardian of the East Gate',
        char: 'golem',
        lines: [
          '“NONE SHALL PASS! The Moonlit Crystal Sanctuary beyond is sealed!”',
          '(You think to yourself: “He’s way too massive to push past… We might need some fiery help to cross. Maybe someone near the northern meadow knows a way.”)'
        ]
      });
      return;
    }
    // Dragon breathes fire & burns the Stone Golem!
    dragonBreathTimer = 65;
    callbacks.onToast('🐉 Your Dragon swoops forward and unleashes a torrent of golden fire!');
    const gObj = SCENES.overworld.objects.find(o => o.id === 'east-golem');
    if (gObj) {
      for (let i = 0; i < 28; i++) {
        spawnParticle(gObj.x + 1.1 + (Math.random() - 0.5) * 1.4, gObj.y + 1.2 + (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 0.14, -0.06 - Math.random() * 0.08, i % 2 ? '#ff6d24' : '#ffe28a', 7, 52);
      }
      setTimeout(() => {
        const idx = SCENES.overworld.objects.findIndex(o => o.id === 'east-golem');
        if (idx >= 0) SCENES.overworld.objects.splice(idx, 1);
        golemDefeated = true;
        callbacks.onToast('🔥 The Stone Golem crumbled to embers! Walk east to enter the Moonlit Crystal Sanctuary!');
      }, 650);
    }
  }

  function enterSanctuary() {
    if (!golemDefeated) { confrontGolem(); return; }
    enterScene('sanctuary');
  }

  function useItem(id = equippedItem) {
    if (sailing || (sceneId === 'sanctuary' && px >= 10.8 && px <= 14.8 && py >= 10.2 && py <= 14.4)) { castFishing(); return; }
    if (!id || !inventory.has(id)) {
      callbacks.onToast('Equip a collected item (keys 1–5) first, then press Space!');
      return;
    }
    const sc = SCENES[sceneId];
    if (id === 'boots') {
      dashTimer = 14;
      for (let i = 0; i < 8; i++) spawnParticle(px, py - 0.2, (Math.random() - 0.5) * 0.08, -0.04, '#ffe28a', 6, 26);
      callbacks.onToast('⚡ Wind-Dash!');
    } else if (id === 'hammer') {
      swingTimer = 14;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        spawnParticle(px, py - 0.4, Math.cos(a) * 0.08, Math.sin(a) * 0.08 - 0.03, '#ffb74d', 5, 24);
      }
      // 1) Smash nearby cracked ore rocks! (Engineers have wide shockwave & 2x Gold!)
      const cls = callbacks.getClass ? callbacks.getClass() : 'explorer';
      const smashRad = cls === 'engineer' ? 3.4 : 2.4;
      let hit = false, smashed = 0;
      for (let i = sc.objects.length - 1; i >= 0; i--) {
        const o = sc.objects[i];
        if (o.crackRock && Math.hypot(px - (o.x + o.w / 2), py - (o.y + o.h / 2)) < smashRad) {
          sc.objects.splice(i, 1);
          const gained = addGold(10, true);
          hit = true; smashed++;
          for (let j = 0; j < 12; j++) spawnParticle(o.x + 0.6, o.y + 0.6, (Math.random() - 0.5) * 0.14, -0.08 - Math.random() * 0.06, j % 2 ? '#ffe28a' : '#8c887d', 6, 36);
          spawnParticle(o.x + 0.6, o.y, 0, -0.04, '#ffe28a', 13, 45, `+${gained}g ✦`);
          if (cls !== 'engineer') break; // Engineers can cleave multiple nearby boulders in one swing!
        }
      }
      if (smashed > 0) callbacks.onToast(`💥 Smashed ${smashed} ore boulder${smashed > 1 ? 's' : ''}! (Total: ${goldCount}g)`);
      // 2) Repair the Harbor Rowboat if near the pier!
      const boatObj = sc.objects.find(o => o.id === 'harbor-boat');
      if (!hit && boatObj && !boatRepaired && Math.hypot(px - (boatObj.x + 1), py - (boatObj.y + 0.6)) < 3.4) {
        repairBoat(boatObj);
        hit = true;
      }
      if (!hit) callbacks.onToast('🔨 CLANG! Swing near cracked ore rocks or the Harbor Rowboat to smash/repair!');
    } else if (id === 'lantern') {
      let litAny = false;
      for (const o of sc.objects) {
        if (o.brazier && o.prop === 'brazierUnlit' && Math.hypot(px - (o.x + 0.5), py - (o.y + 0.6)) < 2.8) {
          o.prop = 'brazierLit'; o.light = true; litAny = true;
          for (let j = 0; j < 10; j++) spawnParticle(o.x + 0.55, o.y + 0.3, (Math.random() - 0.5) * 0.06, -0.08, '#ffae42', 6, 36);
          const litCount = sc.objects.filter(b => b.brazier && b.prop === 'brazierLit').length;
          if (litCount >= 4 && !dragonUnlocked) {
            dragonUnlocked = true;
            dragonX = px - 1.4; dragonY = py - 1.2;
            for (let k = 0; k < 24; k++) spawnParticle(px + (Math.random() - 0.5) * 3, py - 1 + (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 0.12, -0.08, '#ffe28a', 7, 50);
            callbacks.onToast('🐉 ALL 4 BRAZIERS LIT! The Mintvale Dragon has awakened to fly by your side! Head to the East Gate!');
          } else {
            callbacks.onToast(`🔥 Ignited a northern brazier! (${litCount} / 4 lit)`);
          }
          break;
        }
      }
      if (!litAny) callbacks.onToast('🔥 Guild Flame glows bright! Walk up to the 4 northern stone braziers and press Space to ignite them.');
    } else if (id === 'tome') {
      revealTimer = 180;
      let found = 0;
      for (const o of sc.objects) {
        if (o.secret && !o.revealed) {
          o.revealed = true;
          o.interact = { label: 'Open Hidden Scroll', kind: 'secret-note', note: o.note };
          found++;
          for (let j = 0; j < 10; j++) spawnParticle(o.x + 0.5, o.y + 0.5, (Math.random() - 0.5) * 0.08, -0.06, '#a8e6ff', 6, 48);
        }
      }
      for (let i = 0; i < 12; i++) spawnParticle(px + (Math.random() - 0.5) * 2.4, py - 0.5, 0, -0.04, '#b7f0ff', 14, 48, '✧');
      callbacks.onToast(found > 0 ? `📖 Starlight Tome revealed ${found} hidden rune-chests across Mintvale!` : '📖 Arcane pulse cast! Check the hidden rune-chests around the Academy, Cottage Woods & Beach.');
    } else if (id === 'lute') {
      playChime();
      paradeTimer = 420;
      cheerTimer = 100;
      for (const n of ['♪', '♫', '♥', '♪']) spawnParticle(px + (Math.random() - 0.5) * 1.4, py - 0.9, (Math.random() - 0.5) * 0.03, -0.04, '#ffb7d5', 16, 55, n);
      callbacks.onToast('🎵 Cozy melody played! Nearby village animals are now following you in a parade!');
    }
  }

  function repairBoat(boatObj) {
    boatRepaired = true;
    boatObj.prop = 'boatRepaired';
    boatObj.light = true;
    boatObj.interactive.label = 'Board & Sail Rowboat';
    for (let i = 0; i < 14; i++) spawnParticle(boatObj.x + 1, boatObj.y + 0.6, (Math.random() - 0.5) * 0.14, -0.09, i % 2 ? '#ffe28a' : '#86e0ff', 6, 42);
    callbacks.onToast('⛵ Rowboat repaired & outfitted with a sail! Press E to board, sail the harbor, and press Space to fish!');
  }

  function interactBoat() {
    const boatObj = SCENES.overworld.objects.find(o => o.id === 'harbor-boat');
    if (sailing) {
      sailing = false; fishState = null;
      px = 42.5; py = 24.8 + OW_SY; dir = 'left';
      callbacks.onToast('⚓ Docked back at the Harbor Pier!');
      return;
    }
    if (!boatRepaired) {
      if (inventory.has('hammer')) {
        repairBoat(boatObj);
      } else {
        callbacks.onToast('⛵ This rowboat has a cracked hull! Earn the Forge Hammer at The Workshop to repair & sail it.');
      }
      return;
    }
    sailing = true; target = null;
    px = 43.4; py = 26.2 + OW_SY; dir = 'down';
    callbacks.onToast('⛵ Sailing Mintvale Harbor! Steer with WASD · Press Space to fish · Press E near the pier to dock.');
  }

  // =========================================================================
  // 5 DISTINCT ROOM MINI-GAMES (Trivia, Wiring Board, Turn-Based Boss Battle, Orrery Dial, Campfire Rally)
  // =========================================================================
  function awardItem(id) {
    const it = ITEMS.find(x => x.id === id);
    if (!it) return;
    const isNew = !inventory.has(id);
    inventory.add(id);
    equippedItem = id;
    if (id === 'lute') {
      const cf = SCENES.overworld.objects.find(o => o.id === 'village-campfire');
      if (cf) { cf.prop = 'campfireRoaring'; cf.lightRadius = 5.0; }
    }
    if (id === 'hammer') {
      const boatObj = SCENES.overworld.objects.find(o => o.id === 'harbor-boat');
      if (boatObj && !boatRepaired) boatObj.interactive.label = 'Repair Rowboat (Forge Hammer)';
    }
    renderHotbar();
    callbacks.onVisit(it.room);
    if (isNew) callbacks.onToast(`🎉 Earned ${it.name}! ${it.desc}`);
  }

  function showWinModal(roomKey) {
    const ch = CHALLENGES[roomKey];
    const rewardItem = ITEMS.find(i => i.id === ch.reward);
    const modal = $('#rpg-inspect'), body = $('#rpg-inspect-body');
    const c = window.ContentRenderer;
    const isNew = !inventory.has(ch.reward);
    const baseGold = roomKey === 'about' ? 100 : 50;
    const prizeGold = isNew ? addGold(baseGold, true) : 0;
    awardItem(ch.reward);
    body.innerHTML = `<div class="challenge-win">
      <div class="win-icon"><img class="win-pixel-icon" src="${rewardItem.img}" alt="${c.escape(rewardItem.name)}"></div>
      <span class="eyebrow">CHALLENGE COMPLETE · ${c.escape(ch.room)}${isNew ? ` · +${prizeGold}g` : ''}</span>
      <h2>${c.escape(rewardItem.name)} Acquired!</h2>
      <p>${c.escape(rewardItem.desc)}</p>
      <button type="button" class="primary" id="challenge-done-btn">Equip &amp; Keep Exploring →</button>
    </div>`;
    $('#challenge-done-btn')?.addEventListener('click', () => { closeInspect(); });
    if (!modal.open) modal.showModal();
  }

  function openChallenge(roomKey, stepIdx = 0, feedback = '', rolledSteps = null) {
    const modal = $('#rpg-inspect'), body = $('#rpg-inspect-body');
    if (!modal || !body) return;
    const ch = CHALLENGES[roomKey];
    if (!ch) return;
    const rewardItem = ITEMS.find(i => i.id === ch.reward);
    if (inventory.has(ch.reward) && stepIdx === 0 && !rolledSteps) {
      showInspect({
        kind: 'dialogue',
        title: ch.npc,
        role: `${ch.room} · Completed ✓`,
        char: ch.char || 'Villager4',
        lines: [
          `You already beat ${ch.title} and claimed the ${rewardItem?.name || 'reward'}!`,
          `Feel free to inspect the items around ${ch.room} or explore the rest of Mintvale.`
        ]
      });
      return;
    }
    if (roomKey === 'projects') { openWiringGame(); return; }
    if (roomKey === 'experience') { openBossBattle(); return; }
    if (roomKey === 'education') { openOrreryDial(); return; }
    if (roomKey === 'activities') { openCampfireBuilder(); return; }

    // 1. COTTAGE TAVERN: Visual Emerald-Felt Tavern Card Wager Table (3 random hands from 8 factual questions, shuffled choices)!
    const c = window.ContentRenderer;
    const steps = rolledSteps || pickRandom(ch.steps, 3).map(st => {
      const s = shuffleOptions(st.choices, st.answer);
      return { ...st, choices: s.items, answer: s.idx };
    });
    if (stepIdx >= steps.length) { showWinModal(roomKey); return; }
    const step = steps[stepIdx];
    const suits = ['♠', '♦', '♣'];
    const pots = ['30g', '60g', '100g + Swift Boots'];
    body.innerHTML = `<div class="challenge-card mg-tavern">
      <div class="challenge-top">
        <span class="eyebrow">${c.escape(ch.room)} · Card Wager · Reward: <img class="inline-pixel-icon" src="${rewardItem.img}" alt=""> ${c.escape(rewardItem.name)}</span>
        <span class="challenge-step-pill">Hand ${stepIdx + 1} / ${steps.length}</span>
      </div>
      <div class="tavern-table">
        <div class="tavern-pot">
          <div class="pot-coins"><img class="inline-pixel-icon" src="assets/na/items/coin.png" alt=""> <strong>POT: ${pots[stepIdx]}</strong></div>
          <span class="pot-dealer">Dealer: Tipsy Regular</span>
        </div>
        <p class="mg-instruction">Pick the winning card to take the pot!</p>
        <p class="tavern-prompt">${c.escape(step.q)}</p>
        <div class="tavern-cards">
          ${step.choices.map((choice, idx) => `
            <button type="button" class="play-card" data-ans="${idx}">
              <span class="card-corner top">${suits[idx]}</span>
              <span class="card-text">${c.escape(choice)}</span>
              <span class="card-corner bot">${suits[idx]}</span>
            </button>`).join('')}
        </div>
        ${feedback ? `<p class="tavern-bet-msg">${c.escape(feedback)}</p>` : ''}
      </div>
      <div class="challenge-foot"><button type="button" class="text-button" id="challenge-peek">Need a hint? Quick Read ${c.escape(ch.room)} ↗</button></div>
    </div>`;
    body.querySelectorAll('.play-card').forEach(btn => btn.addEventListener('click', () => {
      btn.blur();
      if (Number(btn.dataset.ans) === step.answer) openChallenge(roomKey, stepIdx + 1, '', steps);
      else openChallenge(roomKey, stepIdx, `Bust! Hint: ${step.hint}`, steps);
    }));
    $('#challenge-peek')?.addEventListener('click', () => { closeInspect(); openOverlay(roomKey); });
    if (!modal.open) modal.showModal();
  }

  // 2. WORKSHOP: Dark Cast-Iron Blacksmith Forge & Blueprint Anvil Board (3 random blueprints from 6 factual stacks)!
  function openWiringGame() {
    const modal = $('#rpg-inspect'), body = $('#rpg-inspect-body');
    const pool = [
      { id: 'reppilot', proj: 'Rep-Pilot', sub: 'Deterministic workout progression', stack: 'Next.js · TypeScript · PostgreSQL · Supabase' },
      { id: 'onekare', proj: 'OneKare', sub: 'Daycare applications & form automation', stack: 'Ruby on Rails · Hotwire · Playwright · Databricks' },
      { id: 'foodradar', proj: 'FoodRadar', sub: 'Fridge inventory & webcam scanning', stack: 'Express · MongoDB · Google Cloud Vision' },
      { id: 'jobtracker', proj: 'JobTrackerApp', sub: 'CPSC 210 desktop job tracker', stack: 'Java · Swing · JSON Persistence · JUnit' },
      { id: 'reppilot-ai', proj: 'Rep-Pilot (AI & Tests)', sub: 'Coaching explanations & engine tests', stack: 'OpenAI API · Vitest · PostgreSQL RLS' },
      { id: 'foodradar-auth', proj: 'FoodRadar (Auth & UI)', sub: 'REST APIs & inventory UI', stack: 'React · Chakra UI · Zustand · JWT & OAuth' }
    ];
    const pairs = pickRandom(pool, 3);
    const rightOrder = pickRandom(pairs, 3);
    let selectedLeft = null, matched = new Set(), msg = '';
    function draw() {
      const heatPct = Math.round((matched.size / 3) * 100);
      body.innerHTML = `<div class="challenge-card mg-forge">
        <div class="challenge-top"><span class="eyebrow">The Workshop · Blacksmith Anvil · Reward: <img class="inline-pixel-icon" src="assets/na/items/hammer.png" alt=""> Forge Hammer</span><span class="challenge-step-pill">${matched.size} / 3 Forged</span></div>
        <div class="forge-bench">
          <div class="forge-heat-row">
            <span>🔥 FORGE HEAT</span>
            <div class="forge-heat-bar"><i style="width:${Math.max(12, heatPct)}%"></i></div>
            <strong>${heatPct}%</strong>
          </div>
          <p class="mg-instruction">Select a brass blueprint on the left, then click its matching steel stack on the right to weld them.</p>
          <div class="wiring-board forge-grid">
            <div class="wiring-col">
              <span class="forge-col-head">BRASS BLUEPRINTS</span>
              ${pairs.map(p => `<button type="button" class="forge-plate${matched.has(p.id) ? ' forged' : ''}${selectedLeft === p.id ? ' hot' : ''}" data-left="${p.id}" ${matched.has(p.id) ? 'disabled' : ''}><strong>${p.proj}</strong><small>${p.sub}</small></button>`).join('')}
            </div>
            <div class="wiring-col">
              <span class="forge-col-head">STEEL INGOT STACKS</span>
              ${rightOrder.map(p => `<button type="button" class="forge-ingot${matched.has(p.id) ? ' forged' : ''}" data-right="${p.id}" ${matched.has(p.id) ? 'disabled' : ''}><strong>${p.stack}</strong><small>${matched.has(p.id) ? '⚒ Tempered & Welded' : 'Click to strike & weld'}</small></button>`).join('')}
            </div>
          </div>
          ${msg ? `<p class="forge-status">${msg}</p>` : ''}
        </div>
        <div class="challenge-foot"><button type="button" class="text-button" id="challenge-peek">Inspect Workshop Projects ↗</button></div>
      </div>`;
      body.querySelectorAll('[data-left]').forEach(b => b.addEventListener('click', () => { selectedLeft = b.dataset.left; draw(); }));
      body.querySelectorAll('[data-right]').forEach(b => b.addEventListener('click', () => {
        if (!selectedLeft) { msg = 'Pick a brass blueprint plate on the left first!'; draw(); return; }
        if (selectedLeft === b.dataset.right) {
          matched.add(selectedLeft); selectedLeft = null;
          msg = matched.size === 3 ? '⚒ All ingots tempered!' : '💥 CLANG! Alloy welded — forge the next blueprint!';
          if (matched.size >= 3) { showWinModal('projects'); return; }
        } else {
          msg = '💨 Wrong alloy! Sparks scatter—check the workbenches or Quick Read Projects.';
          selectedLeft = null;
        }
        draw();
      }));
      $('#challenge-peek')?.addEventListener('click', () => { closeInspect(); openOverlay('projects'); });
    }
    draw();
    if (!modal.open) modal.showModal();
  }

  // 3. GUILD HALL: Turn-Based RPG Monster Battle ("The Production Hydra", 3 random waves from 6 real wins)!
  function openBossBattle() {
    const modal = $('#rpg-inspect'), body = $('#rpg-inspect-body');
    const wavePool = [
      { bug: 'A C# encryption service is spiking peak memory & slowing down decryption!', opts: ['Preallocate a single buffer (Trulioo: −80.4% mem, −49.2% time)', 'Add more nested streams', 'Disable encryption entirely'], ans: 0, crit: 'Trulioo Buffer Strike! −40 CRIT!' },
      { bug: 'The export endpoint is firing 3,200+ N+1 SQL queries per request!', opts: ['Restart the server every hour', 'Batch data retrieval & eliminate N+1 queries (Procurify: −99% queries)', 'Cache everything in localStorage'], ans: 1, crit: 'Procurify Batch Slash! −40 CRIT!' },
      { bug: 'Local AWS analytics integration setup takes 45 minutes per developer!', opts: ['Skip integration testing', 'Add Floci-based AWS emulation for SQS & Kinesis (Trulioo: 45m → 10m)', 'Deploy directly to production'], ans: 1, crit: 'Floci Emulation Strike! −40 CRIT!' },
      { bug: 'The audit-log version-history pipeline is eating 1.55 GB of peak memory!', opts: ['Restructure around ID-based batching (Procurify: −84% peak memory)', 'Turn off audit logs', 'Increase RAM infinitely'], ans: 0, crit: 'Audit Batch Cleave! −40 CRIT!' },
      { bug: 'A race condition is corrupting concurrent integration-status updates!', opts: ['Add random sleep timers', 'Ignore duplicate webhooks', 'Add row-level locking with PonyORM get_for_update() (Procurify)'], ans: 2, crit: 'Row-Lock Counter! −40 CRIT!' },
      { bug: 'Supply-chain service level is stuck at 78% with manual reporting bottlenecks!', opts: ['Ignore customer alerts', 'Send more spreadsheets', 'Build Project Snowden + Python/Power BI automation (Unilever: 78% → 90%)'], ans: 2, crit: 'Unilever Analytics Finisher! −40 CRIT!' }
    ];
    const waves = pickRandom(wavePool, 3).map(w => {
      const s = shuffleOptions(w.opts, w.ans);
      return { ...w, opts: s.items, ans: s.idx };
    });
    let wave = 0, heroHp = 100, bossHp = 120, log = 'A wild Production Hydra blocks the Guild Hall! Choose the right real fix to strike!';
    function draw() {
      const w = waves[wave];
      body.innerHTML = `<div class="challenge-card battle-screen">
        <div class="challenge-top"><span class="eyebrow">The Guild Hall · Turn-Based Battle · Reward: <img class="inline-pixel-icon" src="assets/na/items/lantern.png" alt=""> Guild Torch</span><span class="challenge-step-pill">Turn ${wave + 1} / 3</span></div>
        <div class="battle-arena">
          <div class="battle-unit"><span class="battle-sprite hero-icon"></span><strong>You</strong><div class="hp-bar"><i style="width:${heroHp}%"></i></div><small>HP ${heroHp}/100</small></div>
          <div class="battle-vs">VS</div>
          <div class="battle-unit boss"><span class="battle-sprite boss-icon"></span><strong>Production Hydra</strong><div class="hp-bar boss-hp"><i style="width:${(bossHp / 120) * 100}%"></i></div><small>HP ${bossHp}/120</small></div>
        </div>
        <p class="mg-instruction battle-inst">Choose the real engineering fix from Ruther’s experience to strike the Production Hydra!</p>
        <p class="challenge-q">${w.bug}</p>
        <div class="challenge-choices">${w.opts.map((o, idx) => `<button type="button" class="challenge-choice" data-move="${idx}">⚔️ ${o}</button>`).join('')}</div>
        <p class="battle-log">${log}</p>
        <div class="challenge-foot"><button type="button" class="text-button" id="challenge-peek">Check Guild Hall Experience ↗</button></div>
      </div>`;
      body.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => {
        b.blur();
        const cls = callbacks.getClass ? callbacks.getClass() : 'explorer';
        const dmg = cls === 'engineer' ? 55 : 40;
        if (Number(b.dataset.move) === w.ans) {
          bossHp = Math.max(0, bossHp - dmg);
          log = `💥 ${w.crit.replace('−40', `−${dmg}`)}${cls === 'engineer' ? ' (Engineer Bonus!)' : ''}`;
          wave++;
          if (bossHp <= 0 || wave >= waves.length) { showWinModal('experience'); return; }
        } else {
          heroHp = Math.max(20, heroHp - 20);
          log = '💢 The Production Hydra counterattacks for −20 HP! Pick the real fix from Ruther’s experience.';
        }
        draw();
      }));
      $('#challenge-peek')?.addEventListener('click', () => { closeInspect(); openOverlay('experience'); });
    }
    draw();
    if (!modal.open) modal.showModal();
  }

  // 4. ACADEMY: REAL Rotating Concentric Celestial Orrery Wheel (3 random factual rings from 6)!
  function openOrreryDial() {
    const modal = $('#rpg-inspect'), body = $('#rpg-inspect-body');
    const isDev = (callbacks.getClass ? callbacks.getClass() : 'explorer') === 'developer';
    const ringPool = [
      { label: 'UBC Degree', opts: ['B.A. in Economics', 'Bachelor of Computer Science (3.8 GPA)', 'B.Eng. in Civil Engineering'], ans: 1 },
      { label: 'Prior Alma Mater', opts: ['Simon Fraser University', 'University of Toronto', 'UP Diliman (Magna Cum Laude)'], ans: 2 },
      { label: 'Core Coursework', opts: ['Systems, Hardware & OS, Algorithms & Networking', 'Organic Chemistry & Genetics', 'Film Production & Typography'], ans: 0 },
      { label: 'UBC Research Work', opts: ['3D Game Physics Engine', 'Python 5d & 60d CNN market charts (~25% faster)', 'Compiler Fuzzing Suite'], ans: 1 },
      { label: 'UP Diliman Honor', opts: ['ME Class Valedictorian', 'Varsity Swim Captain', 'Architecture Dean’s Medal'], ans: 0 },
      { label: 'Replicated Paper', opts: ['Attention Is All You Need', 'MapReduce Simplified', '(Re-)Imag(in)ing Price Trends'], ans: 2 }
    ];
    const picked = pickRandom(ringPool, 3);
    const radii = [94, 66, 38];
    const cols = ['#e0b85c', '#9ad8f0', '#d8a6ff'];
    const names = ['Outer Ring', 'Middle Ring', 'Inner Ring'];
    const rings = picked.map((r, i) => {
      const s = shuffleOptions(r.opts, r.ans);
      return {
        ...r,
        opts: s.items,
        ans: s.idx,
        label: `${names[i]} · ${r.label}`,
        cur: (i === 0 && isDev) ? s.idx : ((s.idx + 1 + (i % 2)) % s.items.length),
        r: radii[i],
        col: cols[i]
      };
    });
    let msg = isDev ? '💡 Developer Perk: Outer Ring pre-aligned!' : '';
    function draw() {
      const aligned = rings.filter(r => r.cur === r.ans).length;
      const svgRings = rings.map((r, i) => {
        // Rotate so that when r.cur === r.ans, the star node sits cleanly at 0 deg (12 o'clock)!
        const deg = ((r.cur - r.ans + 3) % 3) * 120;
        const ok = r.cur === r.ans;
        return `<g class="orr-ring-g${ok ? ' synced' : ''}" data-click-ring="${i}" style="transform:rotate(${deg}deg)">
          <circle cx="110" cy="110" r="${r.r}" fill="none" stroke="${ok ? '#ffe28a' : r.col}" stroke-width="${ok ? 5 : 3.5}" stroke-dasharray="${ok ? 'none' : '10 5'}" opacity="${ok ? 1 : 0.78}"/>
          <circle cx="110" cy="${110 - r.r}" r="8" fill="${ok ? '#ffe28a' : '#2c3d59'}" stroke="${ok ? '#fff8d4' : r.col}" stroke-width="2.5"/>
          <circle cx="110" cy="${110 - r.r}" r="3" fill="${ok ? '#fff' : r.col}"/>
          <circle cx="${110 + r.r * 0.866}" cy="${110 + r.r * 0.5}" r="4" fill="${r.col}" opacity="0.45"/>
          <circle cx="${110 - r.r * 0.866}" cy="${110 + r.r * 0.5}" r="4" fill="${r.col}" opacity="0.45"/>
        </g>`;
      }).join('');

      body.innerHTML = `<div class="challenge-card mg-orrery">
        <div class="challenge-top"><span class="eyebrow">The Academy · Celestial Orrery · Reward: <img class="inline-pixel-icon" src="assets/na/items/tome.png" alt=""> Starlight Tome</span><span class="challenge-step-pill">${aligned} / 3 Aligned</span></div>
        <div class="orrery-stage">
          <div class="orrery-wheel-wrap">
            <svg class="orrery-svg" viewBox="0 0 220 220" width="210" height="210" aria-label="Rotating Celestial Orrery Wheel">
              <circle cx="110" cy="110" r="106" fill="#131c2e" stroke="#c89d4c" stroke-width="3"/>
              <line x1="110" y1="4" x2="110" y2="110" stroke="#ffe28a" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.45"/>
              <polygon points="110,13 104,3 116,3" fill="#ffe28a"/>
              ${svgRings}
              <circle cx="110" cy="110" r="14" fill="#ffe28a" stroke="#b88424" stroke-width="2.5"/>
              <text x="110" y="114" text-anchor="middle" font-size="12" fill="#4a310a">✦</text>
            </svg>
          </div>
          <div class="orrery-controls">
            <p class="mg-instruction">Click any brass ring (or ↺ / ↻) to align all 3 star nodes to the golden 12 o’clock pointer.</p>
            ${rings.map((r, i) => `
              <div class="orrery-row${r.cur === r.ans ? ' synced' : ''}">
                <span class="orrery-label" style="color:${r.cur === r.ans ? '#ffe28a' : r.col}">${r.label}</span>
                <div class="orrery-dial">
                  <button type="button" class="dial-btn" data-rot="${i}" data-dir="-1" aria-label="Rotate counterclockwise">↺</button>
                  <strong class="dial-val">${r.opts[r.cur]}</strong>
                  <button type="button" class="dial-btn" data-rot="${i}" data-dir="1" aria-label="Rotate clockwise">↻</button>
                </div>
              </div>`).join('')}
            <button type="button" class="primary orrery-lock" id="orrery-lock">✦ Lock Constellation (${aligned}/3)</button>
            <p class="orrery-msg">${msg || '&nbsp;'}</p>
          </div>
        </div>
        <div class="challenge-foot"><button type="button" class="text-button" id="challenge-peek">Read Academy Education ↗</button></div>
      </div>`;
      body.querySelectorAll('.dial-btn').forEach(b => b.addEventListener('click', () => {
        const i = Number(b.dataset.rot), d = Number(b.dataset.dir);
        rings[i].cur = (rings[i].cur + d + rings[i].opts.length) % rings[i].opts.length;
        draw();
      }));
      body.querySelectorAll('[data-click-ring]').forEach(el => el.addEventListener('click', () => {
        const i = Number(el.dataset.clickRing);
        rings[i].cur = (rings[i].cur + 1) % rings[i].opts.length;
        draw();
      }));
      $('#orrery-lock')?.addEventListener('click', () => {
        if (rings.every(r => r.cur === r.ans)) { showWinModal('education'); return; }
        msg = '✨ Rotate every ring until all 3 star nodes lock onto the golden 12 o’clock pointer!';
        draw();
      });
      $('#challenge-peek')?.addEventListener('click', () => { closeInspect(); openOverlay('education'); });
    }
    draw();
    if (!modal.open) modal.showModal();
  }

  // 5. CAMPFIRE: Starry Night Campfire Hearth Clearing (3 random logs from 6 factual UBC team clues)!
  function openCampfireBuilder() {
    const modal = $('#rpg-inspect'), body = $('#rpg-inspect-body');
    const logPool = [
      { id: 'moss', desc: 'Open-source EEG & EMG brain-computer interface platform (Rust, Tokio, Next.js, React Flow)' },
      { id: 'canoe', desc: 'In-house C++ 3D hull-design application built with Qt6 and OpenCascade' },
      { id: 'launch', desc: 'Distributed connectivity-monitoring platform with Raspberry Pi probes & Python server' },
      { id: 'bcssa', desc: 'Coordinates career-development events, speaker outreach & logistics for BCS students' },
      { id: 'moss', desc: 'Restored Apple Silicon / ARM Linux Docker builds across two Rust services' },
      { id: 'canoe', desc: 'Converted 2D Qt mouse drags into camera-relative 3D OpenCascade control-point edits' }
    ];
    const teams = [
      { id: 'moss', team: 'MOSS (UBC BEST)' },
      { id: 'canoe', team: 'UBC Concrete Canoe' },
      { id: 'launch', team: 'UBC Launchpad' },
      { id: 'bcssa', team: 'UBC BCSSA' }
    ];
    const logs = pickRandom(logPool, 3);
    let idx = 0, msg = '';
    function draw() {
      const cur = logs[idx];
      const flameScale = (0.72 + idx * 0.28).toFixed(2);
      body.innerHTML = `<div class="challenge-card mg-campfire">
        <div class="challenge-top"><span class="eyebrow">The Campfire · Starry Hearth · Reward: <img class="inline-pixel-icon" src="assets/na/items/lute.png" alt=""> Melody Wand</span><span class="challenge-step-pill">Blaze ${idx} / 3</span></div>
        <div class="camp-hearth-scene">
          <div class="camp-fire-pit" style="--fscale:${flameScale}">
            <span class="camp-glow"></span>
            <svg class="camp-svg-fire" viewBox="0 0 80 76" width="84" height="80" aria-hidden="true">
              <ellipse cx="40" cy="66" rx="28" ry="7" fill="rgba(12,8,6,0.45)"/>
              <rect x="18" y="58" width="44" height="9" rx="4" fill="#6b4226" stroke="#2a160b" stroke-width="2"/>
              <rect x="24" y="53" width="32" height="8" rx="3" fill="#82512f" stroke="#2a160b" stroke-width="2"/>
              <g class="camp-flame-rig">
                <path class="fl-outer" d="M40 12 C56 26 62 42 54 56 C48 62 32 62 26 56 C18 42 24 26 40 12 Z" fill="#e85826"/>
                <path class="fl-mid" d="M40 22 C50 32 54 44 48 54 C44 58 36 58 32 54 C26 44 30 32 40 22 Z" fill="#ffae34"/>
                <path class="fl-core" d="M40 34 C45 40 47 47 43 53 C41 55 39 55 37 53 C33 47 35 40 40 34 Z" fill="#fff2a6"/>
              </g>
              <circle class="camp-sp sp1" cx="30" cy="36" r="2.2" fill="#ffe28a"/>
              <circle class="camp-sp sp2" cx="50" cy="32" r="2" fill="#ffb84d"/>
              <circle class="camp-sp sp3" cx="40" cy="22" r="1.8" fill="#fff2a6"/>
            </svg>
          </div>
          <p class="mg-instruction">Toss the matching UBC engineering team log into the hearth to build a roaring campfire!</p>
          <p class="camp-log-clue"><strong>Log ${idx + 1}:</strong> ${cur.desc}</p>
          <div class="camp-crests">${teams.map(l => `<button type="button" class="camp-log-btn" data-team="${l.id}"><span>🪵</span><strong>${l.team}</strong></button>`).join('')}</div>
          <p class="camp-msg">${msg || '&nbsp;'}</p>
        </div>
        <div class="challenge-foot"><button type="button" class="text-button" id="challenge-peek">Read Teams & Interests ↗</button></div>
      </div>`;
      body.querySelectorAll('[data-team]').forEach(b => b.addEventListener('click', () => {
        b.blur();
        if (b.dataset.team === cur.id) {
          idx++;
          msg = '';
          if (idx >= logs.length) { showWinModal('activities'); return; }
        } else {
          msg = 'That log belongs to a different UBC team — try again.';
        }
        draw();
        if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
      }));
      $('#challenge-peek')?.addEventListener('click', () => { closeInspect(); openOverlay('activities'); });
    }
    draw();
    if (!modal.open) modal.showModal();
  }

  const SPRITE_TO_CHAR = {
    'npc-about': 'Villager4',
    'npc-education': 'SorcererOrange',
    'npc-projects': 'Inspector',
    'npc-experience': 'KnightGold',
    'npc-contact': 'Woman',
    'npc-activities': 'Hunter'
  };

  function renderPortraitHtml(spec) {
    const ch = spec.char || SPRITE_TO_CHAR[spec.sprite] || 'Villager4';
    if (ch === 'golem') {
      return `<div class="npc-portrait cc0-portrait golem-portrait" aria-hidden="true"><span>🗿</span></div>`;
    }
    return `<div class="npc-portrait cc0-portrait" aria-hidden="true"><span class="cc0-char-head" style="background-image:url('assets/na/chars/${ch}.png')"></span></div>`;
  }

  const LORE_META = {
    about:      { cls: 'lore-cottage',  img: 'assets/na/items/swift.png',  label: 'THE COTTAGE' },
    projects:   { cls: 'lore-workshop', img: 'assets/na/items/hammer.png', label: 'THE WORKSHOP · BLUEPRINT' },
    experience: { cls: 'lore-guild',    img: 'assets/na/items/lantern.png',label: 'THE GUILD HALL · LEDGER' },
    education:  { cls: 'lore-academy',  img: 'assets/na/items/tome.png',   label: 'THE ACADEMY · FOLIO' },
    activities: { cls: 'lore-campfire', img: 'assets/na/items/lute.png',   label: 'THE CAMPFIRE · FIELD NOTE' },
    contact:    { cls: 'lore-post',     img: 'assets/na/items/letter.png', label: 'THE POST OFFICE · COURIER' }
  };

  function renderLoreSheet(themeKey, { kicker, title, subtitle, period, summary, metrics, tags, sections, links }) {
    const c = window.ContentRenderer;
    const m = LORE_META[themeKey] || LORE_META.about;
    const subParts = [subtitle, period].filter(Boolean).map(s => c.escape(s)).join(' · ');
    const metricsHtml = (metrics && metrics.length)
      ? `<div class="lore-metrics">${metrics.map(x => `<div class="lore-stat"><strong>${c.escape(x.value)}</strong><span>${c.escape(x.label)}</span></div>`).join('')}</div>`
      : '';
    const tagsHtml = (tags && tags.length)
      ? `<div class="lore-tags">${tags.map(t => `<span class="lore-tag">${c.escape(t)}</span>`).join('')}</div>`
      : '';
    const secHtml = (sections && sections.length)
      ? `<div class="lore-sections">${sections.map(s => `<section class="lore-sec"><h3>${c.escape(s.title)}</h3><div class="lore-sec-body">${c.markdown(s.body)}</div></section>`).join('')}</div>`
      : '';
    const linksHtml = (links && links.length)
      ? `<div class="lore-links">${links.map(l => `<a class="lore-btn" href="${c.escape(l.url)}" ${/^https?:/i.test(l.url) ? 'target="_blank" rel="noopener noreferrer"' : ''}>${c.escape(l.label)} ↗</a>`).join('')}</div>`
      : '';
    return `<article class="lore-sheet ${m.cls}">
      <header class="lore-head">
        <span class="lore-crest"><img src="${m.img}" alt=""></span>
        <div class="lore-head-txt">
          <span class="lore-kicker">${c.escape(kicker || m.label)}</span>
          <h2>${c.escape(title)}</h2>
          ${subParts ? `<p class="lore-sub">${subParts}</p>` : ''}
        </div>
      </header>
      ${metricsHtml}
      ${summary ? `<p class="lore-summary">${c.escape(summary)}</p>` : ''}
      ${tagsHtml}
      ${secHtml}
      ${linksHtml}
    </article>`;
  }

  function showInspect(spec, lineIdx = 0) {
    const modal = $('#rpg-inspect'), body = $('#rpg-inspect-body');
    if (!modal || !body || !spec) return;
    const c = window.ContentRenderer, data = window.MINTVALE_CONTENT;
    if (spec.kind === 'dialogue') {
      const idx = Math.max(0, Math.min(lineIdx, spec.lines.length - 1));
      const line = spec.lines[idx];
      const isLast = idx >= spec.lines.length - 1;
      const btnHtml = isLast
        ? '<button type="button" class="secondary" id="inspect-close-btn">Close</button>'
        : '<button type="button" class="secondary" id="inspect-more-btn">Continue →</button>';
      body.innerHTML = `<div class="inspect-dialogue">${renderPortraitHtml(spec)}<div><span class="eyebrow">${c.escape(spec.role)}</span><h2>${c.escape(spec.title)}</h2><p class="inspect-line">${c.escape(line)}</p>${btnHtml}</div></div>`;
      $('#inspect-more-btn')?.addEventListener('click', () => showInspect(spec, idx + 1));
      $('#inspect-close-btn')?.addEventListener('click', () => closeInspect());
    } else if (spec.kind === 'edu-ubc') {
      const ubc = (data.collections.education || [])[0];
      if (!ubc) return;
      body.innerHTML = renderLoreSheet('education', { kicker: 'THE ACADEMY · STUDY DESK', title: ubc.title, subtitle: ubc.subtitle, period: ubc.period, summary: ubc.summary });
    } else if (spec.kind === 'edu-courses') {
      const ubc = (data.collections.education || [])[0];
      const sec = ubc?.sections?.[0];
      if (!sec) return;
      body.innerHTML = renderLoreSheet('education', { kicker: 'THE ACADEMY · UBC COURSEWORK', title: sec.title, subtitle: ubc.title, sections: [{ title: 'Relevant Courses', body: sec.body }] });
    } else if (spec.kind === 'about-intro') {
      const intro = (data.collections.about || [])[0];
      if (!intro) return;
      body.innerHTML = renderLoreSheet('about', { kicker: 'THE COTTAGE · FRAMED PORTRAIT', title: intro.title, subtitle: intro.subtitle, summary: intro.summary });
    } else if (spec.kind === 'about-story') {
      const secs = (data.collections.about || [])[0]?.sections || [];
      body.innerHTML = renderLoreSheet('about', { kicker: 'THE COTTAGE · HEARTH JOURNAL', title: 'My Journey Into Tech', sections: secs });
    } else if (spec.kind === 'contact-direct') {
      const contact = (data.collections.contact || [])[0];
      const links = (contact?.links || []).filter(l => /email|linkedin/i.test(l.label));
      body.innerHTML = renderLoreSheet('contact', {
        kicker: 'THE POST OFFICE · MAIL DESK',
        title: 'Say Hello Directly',
        subtitle: 'Vancouver, BC · Always happy to chat',
        summary: 'Reach out by email or connect on LinkedIn to chat about software engineering roles, backend systems, or anything you spotted in Mintvale.',
        links
      });
    } else if (spec.kind === 'contact-github') {
      const contact = (data.collections.contact || [])[0];
      const links = (contact?.links || []).filter(l => /github/i.test(l.label));
      body.innerHTML = renderLoreSheet('contact', {
        kicker: 'THE POST OFFICE · PARCEL CHEST',
        title: 'Explore the Codebase',
        subtitle: 'github.com/charrmint',
        summary: 'Browse source code, commit history, and engineering write-ups for Rep-Pilot, OneKare, FoodRadar, JobTrackerApp, and Mintvale itself.',
        links
      });
    } else if (spec.kind === 'secret-note') {
      callbacks.onToast(spec.note);
      return;
    } else if (spec.kind === 'collection-entry') {
      const item = (data.collections[spec.collection] || [])[spec.index];
      if (!item) return;
      body.innerHTML = renderLoreSheet(spec.collection, {
        kicker: `${LORE_META[spec.collection]?.label || 'INSPECT'}`,
        title: item.title,
        subtitle: item.subtitle,
        period: item.period,
        summary: item.summary,
        metrics: item.metrics,
        tags: item.tags,
        sections: item.sections,
        links: item.links
      });
    }
    if (!modal.open) modal.showModal();
  }
  function closeInspect() { const m = $('#rpg-inspect'); if (m && m.open) m.close(); }
  function openOverlay(key) { if (callbacks.onQuickRead) callbacks.onQuickRead(key); }
  function tryContact() {
    if (inventory.has('lantern') || callbacks.isContactOpen()) enterScene('contact');
    else callbacks.onToast('🔒 Complete the Guild Hall challenge to earn the 🏮 Guild Lantern and unlock The Post Office!');
  }

  // =========================================================================
  // COLLISION & SCENE LOADING
  // =========================================================================
  function collides(nx, ny, sc) {
    if (nx < 0.7 || nx > sc.cols - 0.7 || ny < (sc.id === 'overworld' ? 1.5 : 2.1) || ny > sc.rows - 0.5) return true;
    if (sc.waterRects) {
      const onPier = sc.pierRect && nx >= sc.pierRect[0] - 0.2 && nx <= sc.pierRect[2] && ny >= sc.pierRect[1] - 0.2 && ny <= sc.pierRect[3] + 0.1;
      if (!onPier) {
        for (const [wx1, wy1, wx2, wy2] of sc.waterRects) {
          if (nx > wx1 - 0.15 && nx < wx2 + 0.15 && ny > wy1 - 0.15 && ny < wy2 + 0.15) return true;
        }
      }
    }
    if (sc.cliffWalls) {
      for (const [cx1, cy1, cx2, cy2] of sc.cliffWalls) {
        if (nx > cx1 && nx < cx2 && ny > cy1 && ny < cy2) return true;
      }
    }
    for (const o of sc.objects) {
      if (!o.solid) continue;
      const [x1, y1, x2, y2] = o.solid;
      if (nx > x1 - 0.28 && nx < x2 + 0.28 && ny > y1 - 0.18 && ny < y2 + 0.18) return true;
    }
    return false;
  }

  function clearInputs() {
    keys.clear();
    dpadDir = null;
    document.querySelectorAll('#mobile-dpad .dpad-btn.pressed').forEach(b => b.classList.remove('pressed'));
  }

  function loadScene(id, customSpawn = null) {
    clearInputs();
    sceneId = id;
    const sc = SCENES[id];
    const sp = customSpawn || sc.spawn;
    px = sp[0]; py = sp[1]; vx = 0; vy = 0; target = null; dir = id === 'overworld' ? 'down' : 'up';
    petX = px - 1.1; petY = py + 0.2;
    particles = [];
    activeNpcs = sc.npcs.map((n, i) => ({ ...n, x: n.x, y: n.y, wpIdx: 0, wait: 40 + i * 25, walkTick: 0 }));
    critters = id === 'overworld' ? [
      { kind: 'slime', x: 14.5, y: 12.2 + OW_SY, hx: 14.5, hy: 12.2 + OW_SY, vx: 0, vy: 0, dir: 'down', t: 0.4, hop: 0 },
      { kind: 'slime', x: 28.4, y: 8.6 + OW_SY, hx: 28.4, hy: 8.6 + OW_SY, vx: 0, vy: 0, dir: 'left', t: 2.1, hop: 0 },
      { kind: 'slime', x: 13.8, y: 25.0 + OW_SY, hx: 13.8, hy: 25.0 + OW_SY, vx: 0, vy: 0, dir: 'right', t: 3.8, hop: 0 },
      { kind: 'cat', x: 22.0, y: 13.8 + OW_SY, hx: 22.0, hy: 13.8 + OW_SY, vx: 0, vy: 0, dir: 'down', t: 1.2, hop: 0 },
      { kind: 'dog', x: 25.8, y: 15.2 + OW_SY, hx: 25.8, hy: 15.2 + OW_SY, vx: 0, vy: 0, dir: 'left', t: 2.8, hop: 0 },
      { kind: 'frog', x: 39.2, y: 9.2 + OW_SY, hx: 39.2, hy: 9.2 + OW_SY, vx: 0, vy: 0, dir: 'down', t: 4.5, hop: 0 }
    ] : [];
    $('#world')?.setAttribute('data-scene', id);
    const hudTitle = $('.hud-title strong'); if (hudTitle) hudTitle.textContent = sc.name;
    const exitBtn = $('#hud-exit-interior'), readAll = $('#hud-read-all'), mm = $('#world-minimap');
    if (exitBtn) exitBtn.hidden = id === 'overworld';
    if (mm) mm.hidden = id !== 'overworld';
    if (readAll) { readAll.hidden = id === 'overworld' || id === 'sanctuary'; readAll.onclick = () => openOverlay(id); }
    dragonX = px - 1.2; dragonY = py - 1.0;
    // Snap camera immediately to player spawn on scene change so interiors/overworld never pan from old coords!
    const canvas = $('#rpg-canvas');
    if (canvas && canvas.parentElement) {
      const r = canvas.parentElement.getBoundingClientRect();
      const vw = Math.max(320, Math.floor(r.width)), vh = Math.max(240, Math.floor(r.height));
      const outdoor = id === 'overworld' || id === 'sanctuary';
      const scScale = outdoor
        ? (vw <= 760 ? 3 : 4)
        : Math.max(2.5, Math.min(4.2, Math.min((vw - 40) / (sc.cols * T), (vh - 110) / (sc.rows * T))));
      const ts = Math.round(T * scScale);
      const ww = sc.cols * ts, wh = sc.rows * ts;
      camX = ww > vw ? Math.max(0, Math.min(ww - vw, px * ts - vw / 2)) : (ww - vw) / 2;
      camY = wh > vh ? Math.max(0, Math.min(wh - vh, py * ts - vh / 2)) : (wh - vh) / 2;
    }
    renderHotbar();
    updateStatsHud();
  }

  function updateMinimapDots() {
    const box = $('#minimap-dots');
    if (!box) return;
    const ow = SCENES.overworld;
    box.innerHTML = ow.objects.filter(o => o.door).map(o => {
      const done = inventory.has(ITEMS.find(i => i.room === o.door.key)?.id);
      return `<span class="mm-dot${done ? ' done' : ''}" style="left:${(o.door.x / ow.cols) * 100}%;top:${(o.door.y / ow.rows) * 100}%"></span>`;
    }).join('');
  }

  function enterScene(id, customSpawn = null) {
    if (transitionLock) return;
    if (id === 'contact' && !inventory.has('lantern') && !callbacks.isContactOpen()) { tryContact(); return; }
    clearInputs();
    transitionLock = true;
    const fade = $('#scene-fade');
    fade?.classList.add('active');
    setTimeout(() => {
      loadScene(id, customSpawn);
      if (id !== 'overworld') callbacks.onVisit(id);
      setTimeout(() => { fade?.classList.remove('active'); transitionLock = false; }, 160);
    }, 190);
  }
  function exitInterior() {
    if (sceneId === 'overworld') return;
    enterScene('overworld', SCENES[sceneId]?.returnPos || [24, 16.4 + OW_SY]);
  }

  function tossCoin() {
    coins++;
    const lines = [
      '✨ Plink! “A clean schema beats a clever hack.”',
      '✨ Plink! “Ship small, measure impact, iterate.”',
      '✨ Plink! “Great teams make tough systems fun.”',
      '✨ Plink! “Don’t forget to grab Swift Boots at the Cottage Tavern!”'
    ];
    for (let i = 0; i < 8; i++) spawnParticle(24, 14.1 + OW_SY, (Math.random() - 0.5) * 0.1, -0.08 - Math.random() * 0.05, '#ffe28a', 5, 36);
    callbacks.onToast(lines[(coins - 1) % lines.length]);
  }
  function inspectBoat() {
    if (inventory.size >= 5) callbacks.onToast('⛵ All 5 Mintvale items collected! You’re a true Guild Master — thanks for exploring!');
    else callbacks.onToast(`⛵ A moored rowboat bobs by the harbor pier. (${inventory.size}/5 Mintvale items collected)`);
  }

  // =========================================================================
  // RENDERING (CC0 Pixel-Art Tilemap + Y-Sorted Entities + Top UI Overlay Pass!)
  // =========================================================================
  function drawFrame() {
    const canvas = $('#rpg-canvas');
    const atlas = window.PixelAtlas;
    if (!canvas || !atlas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const vw = Math.max(320, Math.floor(rect.width)), vh = Math.max(240, Math.floor(rect.height));
    if (canvas.width !== Math.floor(vw * dpr) || canvas.height !== Math.floor(vh * dpr)) {
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
    }
    const g = canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingEnabled = false;

    const sc = SCENES[sceneId];
    const outdoor = sceneId === 'overworld' || sceneId === 'sanctuary';
    scale = outdoor
      ? (vw <= 760 ? 3 : 4)
      : Math.max(2.5, Math.min(4.2, Math.min((vw - 40) / (sc.cols * T), (vh - 110) / (sc.rows * T))));

    const ts = Math.round(T * scale);
    const worldW = sc.cols * ts, worldH = sc.rows * ts;

    // Smooth Follow-Camera whenever the world OR interior exceeds the viewport (fixes mobile off-screen interiors!)
    if (worldW > vw) {
      const tx = Math.max(0, Math.min(worldW - vw, px * ts - vw / 2));
      camX += (tx - camX) * 0.16;
    } else {
      camX = (worldW - vw) / 2;
    }
    if (worldH > vh) {
      const ty = Math.max(0, Math.min(worldH - vh, py * ts - vh / 2));
      camY += (ty - camY) * 0.16;
    } else {
      camY = (worldH - vh) / 2;
    }

    g.fillStyle = sceneId === 'overworld' ? '#1e3626' : '#181c1a';
    g.fillRect(0, 0, vw, vh);

    if (!atlas.isReady()) {
      g.fillStyle = '#e8e0c5'; g.font = '600 14px "JetBrains Mono", monospace'; g.textAlign = 'center';
      g.fillText('Loading Mintvale Pixel World…', vw / 2, vh / 2);
      return;
    }

    g.save();
    g.translate(-Math.round(camX), -Math.round(camY));

    // LAYER 1: Ground Tilemap with 9-Slice Organic Autotiling (eliminates harsh color blocks!)
    const minX = Math.max(0, Math.floor(camX / ts) - 1);
    const maxX = Math.min(sc.cols - 1, Math.ceil((camX + vw) / ts) + 1);
    const minY = Math.max(0, Math.floor(camY / ts) - 1);
    const maxY = Math.min(sc.rows - 1, Math.ceil((camY + vh) / ts) + 1);
    const isGroup = (gx, gy, grp) => {
      if (gx < 0 || gy < 0 || gx >= sc.cols || gy >= sc.rows) return true;
      const cell = sc.grid[gy][gx];
      if (grp === 'water') return cell === 'auto:water' || cell === 'waterLily' || cell === 'waterFish' || cell === 'pierH';
      if (grp === 'dirt' || grp === 'darkDirt') return cell === 'auto:dirt' || cell === 'auto:darkDirt' || cell === 'stairsWarm' || cell === 'stairsStone';
      return cell === `auto:${grp}`;
    };
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const cell = sc.grid[y][x];
        if (cell.startsWith('auto:')) {
          const grp = cell.slice(5);
          // Paint underlying grass/sand first so curved corners blend seamlessly
          if (grp === 'dirt' || grp === 'sand' || grp === 'forge' || grp === 'cobble') {
            atlas.drawTile(g, (x >= 28 && y <= 10 + OW_SY) ? 'darkGrass0' : 'grass0', x * ts, y * ts, ts);
          } else if (grp === 'darkDirt' || grp === 'arcane') {
            atlas.drawTile(g, 'darkGrass0', x * ts, y * ts, ts);
          } else if (grp === 'water') {
            atlas.drawTile(g, 'sand0', x * ts, y * ts, ts);
          }
          atlas.drawAutoTile(
            g, grp,
            isGroup(x, y - 1, grp), isGroup(x, y + 1, grp),
            isGroup(x - 1, y, grp), isGroup(x + 1, y, grp),
            x * ts, y * ts, ts
          );
        } else {
          if (cell.startsWith('cliff') || cell.startsWith('stairs')) {
            atlas.drawTile(g, y < OW_SY ? 'snow0' : 'grass0', x * ts, y * ts, ts);
          }
          atlas.drawTile(g, cell, x * ts, y * ts, ts);
        }
      }
    }
    // Ground Details (Flowers, grass tufts, seashells, stepping stones)
    for (const [dx, dy, dKey] of sc.details) {
      if (dx >= minX && dx <= maxX && dy >= minY && dy <= maxY) {
        atlas.drawDetail(g, dKey, dx * ts, dy * ts, ts);
      }
    }

    // LAYER 2: Y-Sorted Renderables + Separate Top UI Overlay Queue (NEVER hides behind houses!)
    const drawList = [];
    const uiOverlay = [];

    for (const o of sc.objects) {
      if (o.secret && !o.revealed) continue;
      if (o.id === 'harbor-boat' && sailing) continue;
      const footY = (o.y + o.h) * ts;
      const sortY = (o.prop === 'painting' || o.prop === 'curtain' || o.prop === 'rugStraw') ? 1 : footY;
      drawList.push({
        y: sortY,
        draw: () => {
          atlas.drawProp(g, o.prop, o.x * ts, o.y * ts, o.w * ts, o.h * ts, tick);
        }
      });

      // Queue doorway prompts ([E] Enter ... on desktop, ✦ Enter on mobile) and interactable beacons on TOP UI layer
      if (o.door) {
        const nearDoor = Math.hypot(px - o.door.x, py - o.door.y) < 2.8;
        if (nearDoor) {
          const bounce = Math.sin(tick * 0.14) * 4;
          const doorPrompt = isMobileMode() ? '✦ Enter' : `[E] ${o.door.label}`;
          uiOverlay.push(() => drawRpgBox(g, o.door.x * ts, (o.door.y - 1.15) * ts + bounce, doorPrompt, 'prompt', true));
        }
      } else if (o.tag) {
        uiOverlay.push(() => drawRpgBox(g, (o.x + o.w / 2) * ts, (o.y + o.h + 0.28) * ts, o.tag, 'sign'));
      }

      if (o.interact || o.challenge) {
        const bx = (o.x + o.w / 2) * ts, by = (o.y + 0.12) * ts + Math.sin(tick * 0.08) * 3;
        const lbl = resolveInteractLabel(o.interact);
        uiOverlay.push(() => drawBeacon(g, bx, by, lbl, Boolean(o.challenge)));
      }
    }

    // Roaming CC0 Slimes, Cat, Dog & Frog
    for (const cr of critters) {
      const f = Math.floor(tick / 14) % 4;
      const hopY = cr.hop > 0 ? -Math.sin((cr.hop / 20) * Math.PI) * 14 : 0;
      drawList.push({
        y: cr.y * ts,
        draw: () => atlas.drawAnimal(g, cr.kind, cr.dir, f, cr.x * ts, cr.y * ts + hopY, ts * 0.92)
      });
    }

    // Animated Working & Patrolling CC0 RPG NPCs
    for (const n of activeNpcs) {
      const near = Math.hypot(px - n.x, py - n.y) < 3.4;
      const cheerY = cheerTimer > 0 ? -Math.abs(Math.sin(tick * 0.25)) * 10 : 0;
      drawList.push({
        y: n.epicFlight ? (n.y + 1.5) * ts : n.y * ts,
        draw: () => {
          if (n.epicFlight && atlas.drawSummitRutherford) {
            atlas.drawSummitRutherford(g, n.x * ts, n.y * ts + cheerY, ts * 1.24, tick);
            return;
          }
          const walking = n.moving;
          const workAnim = (n.job === 'forging' || n.job === 'watering') && Math.floor(tick / 18) % 2 === 1;
          const frame = walking ? Math.floor(n.walkTick) % 4 : (workAnim ? 1 : 0);
          atlas.drawChar(g, n.sheet, n.dir || 'down', frame, n.x * ts, n.y * ts + cheerY, ts * 1.18, Boolean(n.seated));
        }
      });
      // Queue NPC nameplates & speech bubbles on TOP UI layer so they NEVER go behind a house!
      uiOverlay.push(() => {
        const doneCh = n.challenge && inventory.has(CHALLENGES[n.challenge]?.reward);
        const label = doneCh ? n.name.replace('★', '✓') : n.name;
        const nameY = n.seated ? (n.y - 1.32) * ts : (n.y + 0.26) * ts;
        drawRpgBox(g, n.x * ts, nameY, label, (n.challenge && !doneCh) || n.epicFlight ? 'gold' : 'wood');
        if (near && n.bark) {
          drawRpgBox(g, n.x * ts, (n.y - (n.seated ? 1.84 : (n.epicFlight ? 2.15 : 1.52))) * ts, n.bark, 'speech', true);
        }
      });
    }

    // Trailing Starting Ground Pet (Slime, Cat, Dog, or Frog from Traveler Creator!)
    const petKind = callbacks.getAddon();
    if (['slime', 'cat', 'dog', 'frog'].includes(petKind) && !sailing) {
      const f = Math.floor(tick / 14) % 4;
      drawList.push({
        y: petY * ts,
        draw: () => atlas.drawAnimal(g, petKind, dir, f, petX * ts, petY * ts, ts * 0.85)
      });
    }

    // 4-Direction x 4-Frame Animated CC0 RPG Hero (+ Live Visual Upgrade, Shop Skin, Celestial Wings Flight & Boat Sailing!)
    const moving = Math.hypot(vx, vy) > 0.012;
    const hFrame = moving ? Math.floor(walkTick) % 4 : 0;
    const isFlying = wingsEquipped && !sailing;
    drawList.push({
      y: isFlying ? (py + 2) * ts : py * ts,
      draw: () => atlas.drawHero(g, callbacks.getCloak(), dir, hFrame, px * ts, py * ts, ts * 1.2, equippedItem, tick, swingTimer, sailing, skinOverride, isFlying)
    });

    // Fishing Line & Bobber when casting from the rowboat OR Moonlit Sanctuary Dock!
    if ((sailing || sceneId === 'sanctuary') && fishState) {
      uiOverlay.push(() => {
        const bx = fishState.bx * ts, by = fishState.by * ts + (fishState.phase === 'bite' ? Math.sin(tick * 0.6) * 5 : Math.sin(tick * 0.1) * 2);
        g.strokeStyle = 'rgba(255, 255, 255, 0.85)'; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(px * ts + 22, py * ts - 46); g.lineTo(bx, by); g.stroke();
        g.fillStyle = fishState.phase === 'bite' ? '#ff5252' : '#fff';
        g.beginPath(); g.arc(bx, by, 5, 0, Math.PI * 2); g.fill();
        if (fishState.phase === 'bite') drawRpgBox(g, bx, by - 24, '! BITE ! [Space]', 'gold');
      });
    }

    // Animated Flying Mintvale Dragon Pet (orbits & trails Hero once all 4 northern braziers are lit!)
    if (dragonUnlocked) {
      uiOverlay.push(() => {
        atlas.drawDragon(g, dragonX * ts, dragonY * ts, dir === 'left' && dragonBreathTimer <= 0, tick, dragonBreathTimer > 0);
      });
    }

    // Sanctuary West Exit Label
    if (sc.exitWest) uiOverlay.push(() => drawRpgBox(g, sc.exitWest[0] * ts + 46, sc.exitWest[1] * ts, '← Mintvale Village', 'prompt'));

    // In-world bouncing prompt above nearby NPCs / props / boat / dock ([E] on desktop, ✦ on mobile!)
    if (nearPrompt) {
      const bounce = Math.sin(tick * 0.14) * 4;
      const pText = isMobileMode() ? nearPrompt.mobileText : nearPrompt.text;
      uiOverlay.push(() => drawRpgBox(g, nearPrompt.x * ts, nearPrompt.y * ts + bounce, pText, 'prompt', true));
    }

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.draw();

    // Interior Exit Rug Label
    if (sc.exit) uiOverlay.push(() => drawRpgBox(g, sc.exit[0] * ts, (sc.exit[1] - 0.1) * ts, '↓ Exit to Village', 'prompt'));

    // LAYER 3: Live Biome Particles (Blossom petals, magic sparkles, forge embers, dust, music notes!)
    for (const p of particles) {
      const alpha = Math.max(0, p.life / p.max);
      g.globalAlpha = alpha;
      if (p.text) {
        g.fillStyle = p.col; g.font = `bold ${p.size}px sans-serif`; g.textAlign = 'center';
        g.fillText(p.text, p.x * ts, p.y * ts);
      } else {
        g.fillStyle = p.col;
        g.fillRect(p.x * ts, p.y * ts, p.size, p.size);
      }
    }
    g.globalAlpha = 1;

    // LAYER 4: Theme Lighting Overlay (Moonlit Crystal Sanctuary Twilight OR Sunset/Night radial light cutouts!)
    const theme = document.documentElement.dataset.theme || 'morning';
    if (sc.isMoonlit) {
      g.fillStyle = 'rgba(18, 16, 48, 0.44)';
      g.fillRect(minX * ts, minY * ts, (maxX - minX + 2) * ts, (maxY - minY + 2) * ts);
      g.save();
      g.globalCompositeOperation = 'lighter';
      const lights = sc.objects.filter(o => o.light).map(o => [(o.x + o.w / 2) * ts, (o.y + o.h / 2) * ts, ts * (o.lightRadius || 3.2)]);
      lights.push([px * ts, (py - 0.5) * ts, ts * 3.4]);
      for (const [lx, ly, rad] of lights) {
        const grad = g.createRadialGradient(lx, ly, 4, lx, ly, rad);
        grad.addColorStop(0, 'rgba(150, 195, 255, 0.42)');
        grad.addColorStop(0.5, 'rgba(176, 120, 255, 0.18)');
        grad.addColorStop(1, 'rgba(120, 80, 220, 0)');
        g.fillStyle = grad;
        g.beginPath(); g.arc(lx, ly, rad, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    } else if (theme === 'sunset') {
      g.fillStyle = 'rgba(218, 120, 56, 0.16)';
      g.fillRect(minX * ts, minY * ts, (maxX - minX + 2) * ts, (maxY - minY + 2) * ts);
    } else if (theme === 'night') {
      g.fillStyle = 'rgba(10, 18, 28, 0.50)';
      g.fillRect(minX * ts, minY * ts, (maxX - minX + 2) * ts, (maxY - minY + 2) * ts);
      g.save();
      g.globalCompositeOperation = 'lighter';
      const lights = sc.objects.filter(o => o.light).map(o => [(o.x + o.w / 2) * ts, (o.y + o.h / 2) * ts, ts * (o.lightRadius || 3.1)]);
      const devLightBonus = (callbacks.getClass && callbacks.getClass() === 'developer') ? 1.2 : 0;
      if (equippedItem === 'lantern') lights.push([px * ts, (py - 0.5) * ts, ts * (4.2 + devLightBonus)]);
      else if (inventory.has('lantern') || callbacks.getAddon() === 'lantern') lights.push([px * ts, (py - 0.5) * ts, ts * (2.8 + devLightBonus)]);
      for (const [lx, ly, rad] of lights) {
        const grad = g.createRadialGradient(lx, ly, 4, lx, ly, rad);
        grad.addColorStop(0, 'rgba(255, 212, 112, 0.44)');
        grad.addColorStop(0.55, 'rgba(255, 166, 66, 0.14)');
        grad.addColorStop(1, 'rgba(255, 166, 66, 0)');
        g.fillStyle = grad;
        g.beginPath(); g.arc(lx, ly, rad, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }

    // LAYER 5: TOP UI OVERLAY PASS (Speech bubbles, Nameplates, Door [E] Prompts — ALWAYS crisp & on top!)
    for (const drawUi of uiOverlay) drawUi();

    g.restore();

    // Update Minimap player dot
    const mmP = $('#minimap-player');
    if (mmP && sceneId === 'overworld') {
      mmP.style.left = (px / sc.cols) * 100 + '%';
      mmP.style.top = (py / sc.rows) * 100 + '%';
    }
  }

  // Integrated Wooden Pixel Signboard nailed onto a building's roof/eave
  function drawBuildingSign(g, cx, cy, text) {
    g.font = '700 10px "JetBrains Mono", monospace';
    const w = Math.ceil(g.measureText(text).width + 20), h = 18;
    const x = Math.round(cx - w / 2), y = Math.round(cy - h / 2);
    g.fillStyle = 'rgba(20, 12, 8, 0.35)';
    g.fillRect(x + 1, y + 2, w, h);
    g.fillStyle = '#2a1a10';
    g.fillRect(x, y, w, h);
    g.fillStyle = '#7c5332';
    g.fillRect(x + 2, y + 2, w - 4, h - 4);
    g.fillStyle = '#5c3b22';
    g.fillRect(x + 2, y + h - 4, w - 4, 2);
    // Brass nail pegs on left & right
    g.fillStyle = '#f2cf78';
    g.fillRect(x + 4, y + Math.floor(h / 2) - 1, 2, 2);
    g.fillRect(x + w - 6, y + Math.floor(h / 2) - 1, 2, 2);
    g.fillStyle = '#fff5d6';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, Math.round(cx), Math.round(cy + 0.5));
  }

  // Authentic 16-Bit RPG Pixel-Bevel Boxes — Crisp, Auto-Wrapping & Viewport-Clamped on Mobile!
  function drawRpgBox(g, cx, cy, text, style = 'sign', hasPointer = false) {
    const mobile = isMobileMode();
    const palettes = {
      speech: { bg: '#fbf3dc', inner: '#e0c48b', border: '#2e1e14', fg: '#24150c', font: mobile ? '700 11.5px "JetBrains Mono", monospace' : '700 13.5px "JetBrains Mono", monospace', h: mobile ? 26 : 32, pad: mobile ? 18 : 24, lh: 15 },
      sign:   { bg: '#f6ebd0', inner: '#c8a66a', border: '#3a2618', fg: '#26170d', font: mobile ? '700 10.5px "JetBrains Mono", monospace' : '700 12px "JetBrains Mono", monospace', h: mobile ? 22 : 26, pad: mobile ? 16 : 20, lh: 14 },
      wood:   { bg: '#3b271a', inner: '#6e4c32', border: '#1d120b', fg: '#fff5dc', font: mobile ? '700 10.5px "JetBrains Mono", monospace' : '700 12px "JetBrains Mono", monospace', h: mobile ? 22 : 25, pad: mobile ? 14 : 20, lh: 14 },
      gold:   { bg: '#5e3a12', inner: '#d9a441', border: '#241407', fg: '#fff6d6', font: mobile ? '700 10.5px "JetBrains Mono", monospace' : '700 12px "JetBrains Mono", monospace', h: mobile ? 22 : 26, pad: mobile ? 14 : 20, lh: 14 },
      prompt: { bg: '#274632', inner: '#e0b85c', border: '#15251a', fg: '#fff7d8', font: mobile ? '700 11.5px "JetBrains Mono", monospace' : '700 13px "JetBrains Mono", monospace', h: mobile ? 26 : 30, pad: mobile ? 18 : 24, lh: 15 }
    };
    const p = palettes[style] || palettes.sign;
    g.font = p.font;
    const vw = ($('#rpg-canvas')?.clientWidth) || 375;
    const maxW = Math.max(150, vw - 24);
    let lines = [text];
    if (g.measureText(text).width + p.pad > maxW && text.includes(' ')) {
      const words = text.split(' ');
      lines = [];
      let cur = '';
      for (const word of words) {
        const test = cur ? `${cur} ${word}` : word;
        if (cur && g.measureText(test).width + p.pad > maxW) { lines.push(cur); cur = word; }
        else cur = test;
      }
      if (cur) lines.push(cur);
    }
    const maxLineW = Math.max(...lines.map(l => g.measureText(l).width));
    const w = Math.min(maxW, Math.ceil(maxLineW + p.pad));
    const h = lines.length > 1 ? Math.ceil(lines.length * p.lh + 14) : p.h;
    const rawX = Math.round(cx - w / 2);
    const minClampX = Math.round(camX + 10);
    const maxClampX = Math.round(camX + vw - w - 10);
    const onScreen = cx >= camX - 24 && cx <= camX + vw + 24;
    const x = (onScreen && maxClampX >= minClampX) ? Math.max(minClampX, Math.min(maxClampX, rawX)) : rawX;
    const y = Math.round(cy - h / 2);

    // Drop shadow
    g.fillStyle = 'rgba(18, 12, 8, 0.34)';
    g.fillRect(x + 2, y + 3, w, h);
    // Stepped 16-bit pixel outer border (notched corners)
    g.fillStyle = p.border;
    g.fillRect(x + 2, y, w - 4, h);
    g.fillRect(x, y + 2, w, h - 4);
    // Inner bevel frame
    g.fillStyle = p.inner;
    g.fillRect(x + 2, y + 2, w - 4, h - 4);
    // Core parchment / wood fill
    g.fillStyle = p.bg;
    g.fillRect(x + 4, y + 4, w - 8, h - 8);
    // Corner pixel rivets on speech & prompt boxes
    if (style === 'speech' || style === 'prompt' || style === 'gold') {
      g.fillStyle = p.inner;
      g.fillRect(x + 4, y + 4, 2, 2);
      g.fillRect(x + w - 6, y + 4, 2, 2);
      g.fillRect(x + 4, y + h - 6, 2, 2);
      g.fillRect(x + w - 6, y + h - 6, 2, 2);
    }
    // Classic pixel speech pointer triangle
    if (hasPointer) {
      const px0 = Math.max(x + 12, Math.min(x + w - 12, Math.round(cx)));
      g.fillStyle = p.border;
      g.fillRect(px0 - 5, y + h - 1, 10, 3);
      g.fillRect(px0 - 3, y + h + 2, 6, 2);
      g.fillRect(px0 - 1, y + h + 4, 2, 2);
      g.fillStyle = p.bg;
      g.fillRect(px0 - 3, y + h - 2, 6, 3);
      g.fillRect(px0 - 1, y + h + 1, 2, 2);
    }
    g.fillStyle = p.fg;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const tx = Math.round(x + w / 2);
    if (lines.length === 1) {
      g.fillText(lines[0], tx, Math.round(y + h / 2 + 0.5));
    } else {
      const startY = y + h / 2 - ((lines.length - 1) * p.lh) / 2;
      lines.forEach((ln, idx) => g.fillText(ln, tx, Math.round(startY + idx * p.lh)));
    }
  }

  function resolveInteractLabel(interact) {
    if (!interact) return 'Inspect';
    if (interact.kind === 'collection-entry') {
      const entry = window.MINTVALE_CONTENT?.collections?.[interact.collection]?.[interact.index];
      if (entry?.title) {
        if (entry.title === 'University of British Columbia') return interact.collection === 'experience' ? 'UBC Research' : 'UBC';
        if (entry.title === 'University of the Philippines Diliman') return 'UP Diliman';
        if (entry.title === 'UBC Biomedical Engineering Student Team') return 'MOSS (UBC BEST)';
        return entry.title;
      }
    }
    return interact.label || 'Inspect';
  }

  function drawBeacon(g, cx, cy, label, isChallenge) {
    const pulse = (Math.sin(tick * 0.1) + 1) * 0.5;
    const rad = 11 + pulse * 4 + (revealTimer > 0 ? 5 : 0);
    g.fillStyle = isChallenge ? 'rgba(255, 214, 102, 0.36)' : 'rgba(255, 232, 148, 0.28)';
    g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();
    g.fillStyle = isChallenge ? '#ffdf78' : '#fff0b3';
    g.strokeStyle = '#3a2618'; g.lineWidth = 2;
    g.beginPath(); g.arc(cx, cy, 8, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#3a2618'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(isChallenge ? '★' : '✦', cx, cy + 0.5);
    drawRpgBox(g, cx, cy - 20, label, isChallenge ? 'gold' : 'sign');
  }

  // =========================================================================
  // GAME LOOP (Movement, Biome Ambient VFX, Critters, Priority Doorway Prompts)
  // =========================================================================
  function step() {
    tick++;
    if (cheerTimer > 0) cheerTimer--;
    if (revealTimer > 0) revealTimer--;
    if (swingTimer > 0) swingTimer--;
    if (dashTimer > 0) dashTimer--;
    if (paradeTimer > 0) paradeTimer--;
    if (dragonBreathTimer > 0) dragonBreathTimer--;
    if (fishState) {
      fishState.timer--;
      if (fishState.phase === 'cast' && fishState.timer <= 0) {
        fishState.phase = 'bite'; fishState.timer = 95;
        spawnParticle(fishState.bx, fishState.by, 0, -0.05, '#ffe28a', 14, 40, '!');
      } else if (fishState.phase === 'bite' && fishState.timer <= 0) {
        fishState = null;
        callbacks.onToast('The fish got away! Press Space to cast again.');
      }
    }

    const worldEl = $('#world');
    if (worldEl && !worldEl.hidden) {
      const sc = SCENES[sceneId];
      const modalOpen = Boolean($('dialog[open]')) || !$('#journal')?.hidden;
      let ax = 0, ay = 0;

      if (!modalOpen && !transitionLock) {
        if (keys.has('KeyW') || keys.has('ArrowUp') || dpadDir === 'up') ay -= 1;
        if (keys.has('KeyS') || keys.has('ArrowDown') || dpadDir === 'down') ay += 1;
        if (keys.has('KeyA') || keys.has('ArrowLeft') || dpadDir === 'left') ax -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight') || dpadDir === 'right') ax += 1;
        // Wind-Dash automatically lunges forward in facing direction even if thumb briefly left D-Pad!
        if (dashTimer > 0 && ax === 0 && ay === 0) {
          if (dir === 'up') ay = -1;
          else if (dir === 'down') ay = 1;
          else if (dir === 'left') ax = -1;
          else if (dir === 'right') ax = 1;
        }
        if (ax || ay) target = null;
        else if (target) {
          const dx = target.x - px, dy = target.y - py, dist = Math.hypot(dx, dy);
          if (dist < 0.25) {
            const cb = target.onArrive; target = null;
            if (cb) cb();
          } else { ax = dx / dist; ay = dy / dist; }
        }
      }

      const cls = callbacks.getClass ? callbacks.getClass() : 'explorer';
      const baseSpeed = (equippedItem === 'boots' ? 0.15 : 0.105) * (cls === 'explorer' ? 1.2 : 1) * (sceneId === 'overworld' ? 1 : 0.92);
      const isFlying = wingsEquipped && !sailing;
      const speed = dashTimer > 0 ? baseSpeed * 1.9 : (isFlying ? baseSpeed * 1.8 : (sailing ? 0.12 : baseSpeed));
      const len = Math.hypot(ax, ay);
      if (len > 0) {
        vx = (ax / len) * speed; vy = (ay / len) * speed;
        if (Math.abs(vx) > Math.abs(vy)) dir = vx < 0 ? 'left' : 'right';
        else dir = vy < 0 ? 'up' : 'down';
        walkTick += equippedItem === 'boots' || isFlying ? 0.22 : 0.16;

        const nx = px + vx, ny = py + vy;
        if (sailing) {
          // Boat stays smoothly inside the SE harbor water!
          if (nx > 37.6 && nx < 47.2) px = nx;
          if (ny > 22.8 + OW_SY && ny < 29.2 + OW_SY) py = ny;
          if (tick % 8 === 0) spawnParticle(px, py + 0.15, 0, 0.01, 'rgba(220,250,255,0.75)', 6, 22);
        } else if (isFlying) {
          // Celestial Wings soar freely over cliffs, water, buildings & up to the Snowy Summit!
          px = Math.max(0.8, Math.min(sc.cols - 0.8, nx));
          py = Math.max(1.4, Math.min(sc.rows - 0.6, ny));
          if (tick % 6 === 0) spawnParticle(px + (Math.random() - 0.5) * 0.4, py - 0.25, 0, 0.02, '#ffe88c', 5, 28);
        } else {
          if (!collides(nx, py, sc)) px = nx;
          if (!collides(px, ny, sc)) py = ny;
          if (tick % 10 === 0) {
            const hasBoots = equippedItem === 'boots';
            spawnParticle(px + (Math.random() - 0.5) * 0.25, py - 0.05, 0, -0.02, hasBoots ? '#ffe28a' : 'rgba(225,214,180,0.75)', hasBoots ? 6 : 5, 22);
          }
        }

        if (sc.exit && Math.hypot(px - sc.exit[0], py - sc.exit[1]) < 0.75 && ay > 0) exitInterior();
        if (sc.exitWest && px < 1.35 && Math.abs(py - sc.exitWest[1]) < 1.8 && ax < 0) exitInterior();
        if (sceneId === 'overworld' && golemDefeated && px > 46.2 && py >= 13.0 + OW_SY && py <= 16.5 + OW_SY && ax > 0) enterScene('sanctuary');
      } else { vx = 0; vy = 0; }

      // Pet & Flying Dragon follow
      const pdx = px - 0.9 - petX, pdy = py + 0.15 - petY;
      if (Math.hypot(pdx, pdy) > 0.7) { petX += pdx * 0.08; petY += pdy * 0.08; }
      if (dragonUnlocked) {
        const dtx = dragonBreathTimer > 0 ? px + 1.4 : px + Math.cos(tick * 0.03) * 1.45;
        const dty = dragonBreathTimer > 0 ? py - 0.8 : py - 1.15 + Math.sin(tick * 0.03) * 0.6;
        dragonX += (dtx - dragonX) * 0.09;
        dragonY += (dty - dragonY) * 0.09;
        if (tick % 16 === 0) spawnParticle(dragonX, dragonY + 0.2, 0, -0.02, '#ffe28a', 4, 24);
      }

      // Update Patrolling & Working NPCs (Bounded strictly by ledges, walls & buildings — NEVER runs in place!)
      for (const n of activeNpcs) {
        n.moving = false;
        if (n.waypoints && n.waypoints.length > 1) {
          if (n.wait > 0) { n.wait--; }
          else {
            const wp = n.waypoints[n.wpIdx];
            const dx = wp[0] - n.x, dy = wp[1] - n.y, d = Math.hypot(dx, dy);
            if (d < 0.14) {
              n.wpIdx = (n.wpIdx + 1) % n.waypoints.length;
              n.wait = 70 + Math.floor(Math.random() * 60);
              n.stuck = 0;
            } else {
              const oldX = n.x, oldY = n.y;
              const stepX = (dx / d) * 0.032, stepY = (dy / d) * 0.032;
              if (!collides(n.x + stepX, n.y, sc)) n.x += stepX;
              if (!collides(n.x, n.y + stepY, sc)) n.y += stepY;
              const movedDist = Math.hypot(n.x - oldX, n.y - oldY);
              if (movedDist > 0.015) {
                n.moving = true; n.walkTick += 0.12; n.stuck = 0;
                n.dir = Math.abs(n.x - oldX) > Math.abs(n.y - oldY) ? (n.x < oldX ? 'left' : 'right') : (n.y < oldY ? 'up' : 'down');
              } else {
                n.stuck = (n.stuck || 0) + 1;
                if (n.stuck >= 4) {
                  n.wpIdx = (n.wpIdx + 1) % n.waypoints.length;
                  n.wait = 50;
                  n.stuck = 0;
                }
              }
            }
          }
        }
        // Working NPC particles
        if (tick % 24 === 0 && n.job === 'forging') spawnParticle(n.x - 0.35, n.y - 0.5, -0.04, -0.06, '#ffae42', 5, 26);
        if (tick % 30 === 0 && n.job === 'watering') spawnParticle(n.x, n.y - 0.25, (Math.random() - 0.5) * 0.03, 0.04, '#6ad4e8', 5, 22);
        if (tick % 38 === 0 && n.job === 'studying') spawnParticle(n.x, n.y - 1.0, 0, -0.03, '#d7a6ff', 12, 34, '✧');
        if (tick % 28 === 0 && n.job === 'stoking') spawnParticle(n.x, n.y - 0.8, (Math.random() - 0.5) * 0.02, -0.04, '#ffaa44', 5, 30);
      }

      // Rich Biome Ambient Particles (Blossom petals, magic sparkles, forge embers!)
      if (sceneId === 'overworld') {
        if (tick % 18 === 0 && sc.smokes) {
          for (const sm of sc.smokes) spawnParticle(sm.x + (Math.random() - 0.5) * 0.3, sm.y, 0.012, -0.035, sm.col || 'rgba(255,253,245,0.65)', 6, 48);
        }
        // Snowy Mountaintop gentle falling snowflakes!
        if (tick % 5 === 0) {
          spawnParticle(12 + Math.random() * 26, Math.random() * (OW_SY - 1), -0.008 + Math.random() * 0.016, 0.024, '#ffffff', 4, 72);
        }
        // Enchanted Academy drifting cherry petals & arcane sparkles
        if (tick % 14 === 0) {
          spawnParticle(28 + Math.random() * 17, 2 + OW_SY + Math.random() * 10, -0.015, 0.018, Math.random() < 0.6 ? '#ffb7d5' : '#a8e6ff', 5, 80);
        }
        // Blacksmith Forge drifting embers
        if (tick % 20 === 0) {
          spawnParticle(6 + Math.random() * 11, 19 + OW_SY + Math.random() * 6, 0.01, -0.025, '#ff9838', 4, 52);
        }
      } else if (sceneId === 'sanctuary') {
        // Moonlit Crystal Sanctuary lush fireflies, moonlight sparkles & waterfall mist!
        if (tick % 3 === 0) {
          spawnParticle(1 + Math.random() * 24, 1 + Math.random() * 16, (Math.random() - 0.5) * 0.018, -0.016, Math.random() < 0.45 ? '#9ee8ff' : (Math.random() < 0.7 ? '#d5a6ff' : '#ffe699'), 5, 85);
        }
        if (tick % 4 === 0) {
          spawnParticle(11.3 + Math.random() * 3.4, 5.1, (Math.random() - 0.5) * 0.05, -0.035, '#dff8ff', 6, 34);
        }
      }

      // Roaming Critters (Slimes, Cat, Dog, Frog — follow Hero in a parade when Melody Wand is played!)
      for (let ci = 0; ci < critters.length; ci++) {
        const cr = critters[ci];
        cr.t += 0.022;
        if (cr.hop > 0) cr.hop--;
        cr.x += cr.vx; cr.y += cr.vy; cr.vx *= 0.88; cr.vy *= 0.88;
        let dx, dy;
        if (paradeTimer > 0 && !sailing) {
          const angle = (ci / critters.length) * Math.PI * 2 + tick * 0.03;
          const tx = px + Math.cos(angle) * 1.6, ty = py + Math.sin(angle) * 1.2;
          dx = (tx - cr.x) * 0.045; dy = (ty - cr.y) * 0.045;
          if (tick % 45 === ci * 7) spawnParticle(cr.x, cr.y - 0.6, 0, -0.03, '#ffb7d5', 11, 28, '♥');
        } else {
          const tx = cr.hx + Math.sin(cr.t) * 1.3, ty = cr.hy + Math.cos(cr.t * 0.8) * 0.9;
          dx = (tx - cr.x) * 0.018; dy = (ty - cr.y) * 0.018;
        }
        cr.x += dx; cr.y += dy;
        if (Math.abs(dx) > Math.abs(dy)) cr.dir = dx < 0 ? 'left' : 'right';
        else cr.dir = dy < 0 ? 'up' : 'down';
        if (Math.hypot(px - cr.x, py - cr.y) < 0.95 && cr.hop === 0) {
          cr.hop = 20; cr.vx = (cr.x - px) * 0.16; cr.vy = (cr.y - py) * 0.16;
          spawnParticle(cr.x, cr.y - 0.6, 0, -0.04, '#8ff09c', 12, 34, cr.kind === 'cat' ? '♥' : '+1 ✦');
        }
      }

      // Update particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy; p.life--;
        if (p.life <= 0) particles.splice(i, 1);
      }

      // Proximity Interaction Prompt (Doors get priority when walking up to a building!)
      let best = null, bestD = 3.0;
      const nearPierDock = sailing && Math.hypot(px - 42.8, py - (25.0 + OW_SY)) < 3.4;
      const onMoonDock = sceneId === 'sanctuary' && px >= 10.8 && px <= 14.8 && py >= 10.2 && py <= 14.4;
      if (sailing) {
        if (nearPierDock) {
          best = { label: 'Dock', run: () => interactBoat(), wx: px, wy: py - 1.45, text: '[E] Dock', mobileText: '⚓ Dock' };
        } else {
          best = { label: 'Fish', run: () => castFishing(), wx: px, wy: py - 1.45, text: '[Space] Fish', mobileText: fishState?.phase === 'bite' ? '✦ Reel In!' : '✦ Fish' };
        }
      } else {
        if (onMoonDock) {
          bestD = 0.5;
          best = { label: 'Fish', run: () => castFishing(), wx: px, wy: py - 1.45, text: fishState?.phase === 'bite' ? '[Space] Reel In!' : '[E] Fish', mobileText: fishState?.phase === 'bite' ? '✦ Reel In!' : '✦ Fish' };
        }
        for (const o of sc.objects) {
          if (o.secret && !o.revealed) continue;
          if (o.door) {
            const d = Math.hypot(px - o.door.x, py - o.door.y);
            if (d < 2.8 && d - 0.8 < bestD) { bestD = d - 0.8; best = { label: o.door.label, run: () => enterScene(o.door.target), isDoor: true }; }
          }
          if (o.interactive) {
            const d = Math.hypot(px - (o.x + o.w / 2), py - (o.y + o.h / 2));
            const rad = o.radius || 2.4;
            if (d < rad && d < bestD) { bestD = d; best = { label: o.interactive.label, run: o.interactive.run, wx: o.x + o.w / 2, wy: o.y - 0.55, text: '[E] Interact', mobileText: '✦ Interact' }; }
          }
          if (o.interact) {
            const d = Math.hypot(px - (o.x + o.w / 2), py - (o.y + o.h / 2));
            if (d < 2.4 && d < bestD) { bestD = d; best = { label: o.interact.label, run: () => o.challenge ? openChallenge(o.challenge) : showInspect(o.interact), wx: o.x + o.w / 2, wy: o.y - 0.85, text: '[E] Interact', mobileText: '✦ Interact' }; }
          }
        }
      }
      for (const n of activeNpcs) {
        const d = Math.hypot(px - n.x, py - n.y);
        if (d < 2.2 && d < bestD) {
          bestD = d;
          const ny = n.y - (n.seated ? 2.35 : (n.epicFlight ? 2.65 : (n.bark ? 2.05 : 1.55)));
          best = { label: n.name, run: () => n.challenge ? openChallenge(n.challenge) : n.run ? n.run() : showInspect(n.inspect), wx: n.x, wy: ny, text: '[E] Interact', mobileText: '✦ Interact' };
        }
      }
      const prompt = $('#proximity-prompt');
      const touchA = $('#touch-interact');
      nearAction = best ? best.run : null;
      nearPrompt = (best && !best.isDoor && best.wx !== undefined) ? { x: best.wx, y: best.wy, text: best.text, mobileText: best.mobileText || '✦ Interact' } : null;
      if (prompt) prompt.hidden = true;
      if (touchA) {
        touchA.classList.toggle('ready', Boolean(best));
        touchA.classList.toggle('bite-pulse', Boolean(fishState && fishState.phase === 'bite'));
        const modeA = nearPierDock ? 'dock' : (sailing || onMoonDock) ? 'fish' : 'default';
        if (touchA.dataset.mode !== modeA) {
          touchA.dataset.mode = modeA;
          touchA.innerHTML = modeA === 'dock'
            ? '<span aria-hidden="true">⚓</span>'
            : modeA === 'fish'
              ? '<img class="touch-pixel-icon" src="assets/na/items/rod.png" alt="Fish">'
              : '<span aria-hidden="true">✦</span>';
        }
      }
    }

    drawFrame();
    raf = requestAnimationFrame(step);
  }

  function start(initialScene = 'overworld') {
    loadScene(initialScene);
    if (!raf) raf = requestAnimationFrame(step);
  }

  function wireEvents() {
    $('#rpg-canvas')?.addEventListener('click', e => {
      if (isMobileMode()) return; // On mobile, movement uses the Virtual D-Pad + Circle Action buttons!
      const canvas = $('#rpg-canvas'), sc = SCENES[sceneId];
      if (!canvas || !sc) return;
      const rect = canvas.getBoundingClientRect();
      const ts = Math.round(T * scale);
      const wx = (e.clientX - rect.left + camX) / ts;
      const wy = (e.clientY - rect.top + camY) / ts;

      // 1. Clicked an NPC?
      for (const n of activeNpcs) {
        if (Math.hypot(wx - n.x, wy - (n.y - 0.5)) < 1.2) {
          const act = () => n.challenge ? openChallenge(n.challenge) : n.run ? n.run() : showInspect(n.inspect);
          if (Math.hypot(px - n.x, py - n.y) < 2.6) act();
          else target = { x: n.x, y: Math.min(sc.rows - 1, n.y + 1.1), onArrive: act };
          return;
        }
      }
      // 2. Clicked a building door or interactive object?
      for (const o of sc.objects) {
        if (wx >= o.x - 0.3 && wx <= o.x + o.w + 0.3 && wy >= o.y - 0.4 && wy <= o.y + o.h + 0.5) {
          if (o.door) {
            if (Math.hypot(px - o.door.x, py - o.door.y) < 2.9) enterScene(o.door.target);
            else target = { x: o.door.x, y: o.door.y + 0.3, onArrive: () => enterScene(o.door.target) };
            return;
          }
          if (o.interactive) {
            target = { x: o.x + o.w / 2, y: o.y + o.h + 0.5, onArrive: o.interactive.run };
            return;
          }
          if (o.interact) {
            const act = () => o.challenge ? openChallenge(o.challenge) : showInspect(o.interact);
            if (Math.hypot(px - (o.x + o.w / 2), py - (o.y + o.h / 2)) < 2.6) act();
            else target = { x: o.x + o.w / 2, y: o.y + o.h + 0.4, onArrive: act };
            return;
          }
        }
      }
      // 3. Clicked interior Exit Rug?
      if (sc.exit && Math.hypot(wx - sc.exit[0], wy - sc.exit[1]) < 1.6) {
        target = { x: sc.exit[0], y: sc.exit[1] - 0.3, onArrive: exitInterior };
        return;
      }
      // 4. Free-walk to clicked tile!
      target = { x: Math.max(0.8, Math.min(sc.cols - 0.8, wx)), y: Math.max(2.0, Math.min(sc.rows - 0.6, wy)) };
    });

    $('#proximity-btn')?.addEventListener('click', () => { if (nearAction) nearAction(); });
    // True multi-touch pointerdown for Mobile Circle A (Interact) & B (Use Item / Wind-Dash)!
    // Fires immediately even while the left thumb is holding & sliding the Virtual D-Pad!
    $('#touch-interact')?.addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      if (nearAction) nearAction();
      else callbacks.onToast('Walk closer to a doorway, NPC, or prop to interact!');
    });
    $('#touch-use')?.addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      useItem();
    });
    $('#hud-exit-interior')?.addEventListener('click', exitInterior);
    $('#hud-compendium-btn')?.addEventListener('click', openCompendium);

    // Collapsible Mobile Top-Right Menu Drawer (Home, Traveler, Day/Sunset/Night)
    const hudTop = $('.world-hud-top'), menuToggle = $('#hud-menu-toggle');
    menuToggle?.addEventListener('click', e => {
      e.stopPropagation();
      const open = hudTop?.classList.toggle('menu-open');
      menuToggle.setAttribute('aria-expanded', String(Boolean(open)));
    });
    $('#hud-right')?.addEventListener('click', e => {
      if (e.target.closest('button, a') && hudTop?.classList.contains('menu-open')) {
        hudTop.classList.remove('menu-open');
        menuToggle?.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('click', e => {
      if (hudTop?.classList.contains('menu-open') && !e.target.closest('.world-hud-top')) {
        hudTop.classList.remove('menu-open');
        menuToggle?.setAttribute('aria-expanded', 'false');
      }
      const tray = $('#touch-item-tray');
      if (tray && !tray.hidden && !e.target.closest('.touch-item-cluster')) {
        tray.hidden = true;
        $('#touch-tray-toggle')?.setAttribute('aria-expanded', 'false');
      }
    });

    // Expandable Mobile Item Tray Toggle
    const trayToggle = $('#touch-tray-toggle');
    trayToggle?.addEventListener('click', e => {
      e.stopPropagation();
      const tray = $('#touch-item-tray');
      if (!tray) return;
      tray.hidden = !tray.hidden;
      trayToggle.setAttribute('aria-expanded', String(!tray.hidden));
    });

    // Tactile Virtual D-Pad (supports tap AND smooth thumb-slide across directions!)
    const dpad = $('#mobile-dpad');
    if (dpad) {
      let activePtr = null;
      const setDir = d => {
        dpadDir = d;
        dpad.querySelectorAll('.dpad-btn').forEach(b => b.classList.toggle('pressed', b.dataset.dir === d));
      };
      const dirFromPoint = (clientX, clientY) => {
        const r = dpad.getBoundingClientRect();
        const dx = clientX - (r.left + r.width / 2);
        const dy = clientY - (r.top + r.height / 2);
        if (Math.hypot(dx, dy) < 10) return null;
        return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
      };
      dpad.addEventListener('pointerdown', e => {
        e.preventDefault();
        activePtr = e.pointerId;
        try { dpad.setPointerCapture(e.pointerId); } catch {}
        const btn = e.target.closest('.dpad-btn');
        setDir(btn ? btn.dataset.dir : dirFromPoint(e.clientX, e.clientY));
      });
      dpad.addEventListener('pointermove', e => {
        if (activePtr !== e.pointerId) return;
        e.preventDefault();
        setDir(dirFromPoint(e.clientX, e.clientY));
      });
      const clearDpad = e => {
        if (activePtr !== null && e.pointerId !== undefined && activePtr !== e.pointerId) return;
        activePtr = null;
        setDir(null);
      };
      dpad.addEventListener('pointerup', clearDpad);
      dpad.addEventListener('pointercancel', clearDpad);
      window.addEventListener('blur', () => { activePtr = null; setDir(null); });
    }

    window.addEventListener('keydown', e => {
      if ($('#world')?.hidden) return;
      if (e.target.closest('input,textarea,button,a') || $('dialog[open]') || !$('#journal')?.hidden) return;
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        keys.add(e.code); e.preventDefault();
      } else if (e.code === 'KeyE' && nearAction) { e.preventDefault(); nearAction(); }
      else if (e.code === 'Space') { e.preventDefault(); useItem(); }
      else if (['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].includes(e.code)) {
        const it = ITEMS[Number(e.code.slice(5)) - 1];
        if (it) toggleEquip(it.id);
      } else if (e.code === 'Escape' && sceneId !== 'overworld') { exitInterior(); }
    });
    window.addEventListener('keyup', e => keys.delete(e.code));
    window.addEventListener('blur', () => keys.clear());
  }

  let eventsWired = false;
  function ensureWired() {
    if (eventsWired) return;
    eventsWired = true;
    wireEvents();
    renderHotbar();
  }

  const API = {
    setCallbacks(cbs) { callbacks = { ...callbacks, ...cbs }; ensureWired(); },
    init(cbs) { callbacks = { ...callbacks, ...cbs }; ensureWired(); },
    start(initialScene = 'overworld') { ensureWired(); start(initialScene); },
    paintPlayer() { /* drawn live on canvas every frame */ },
    enterScene, exitInterior, openChallenge, openCompendium, openShop, useItem, addGold,
    getScene: () => sceneId,
    reset() { inventory.clear(); equippedItem = null; caughtMap.clear(); trophySet.clear(); shopOwned.clear(); skinOverride = null; wingsEquipped = false; goldCount = 0; fishCaught = 0; dragonUnlocked = false; golemDefeated = false; boatRepaired = false; sailing = false; updateStatsHud(); renderHotbar(); loadScene('overworld'); }
  };
  window.RpgEngine = API;
  window.MintvaleRPG = API;
})();
