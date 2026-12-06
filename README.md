# Horology Commutator

A 2D steampunk pocketwatch arcade game built with **HTML5**, **CSS3**, **Vanilla JavaScript**, and the **HTML5 Canvas API**.

Flip the escapement-pallet brush contacts inside an antique pocketwatch mechanism to sustain direct current (DC) flow across four escalating clockwork levels while adapting to 90-degree clockwise gravity shifts and dodging slipping mainspring coils.

---

## Project Structure

```text
horology-commutator/
├── index.html              # Launcher redirecting to html/index.html
├── README.md
├── html/
│   └── index.html          # Main game page, menus, HUD, and overlays
├── css/
│   └── style.css           # Steampunk styling, responsive layout, HUD panels
├── js/
│   ├── levels.js           # Configuration & gear layouts for Levels 1–4
│   ├── mechanics.js        # Commutator rotor, brush flipping, DC circuit, gravity, coils
│   ├── collision.js        # Mainspring coil vs brush arm collision detection
│   ├── controls.js         # Mouse & keyboard input with key-repeat guard
│   ├── renderer.js         # Procedural Canvas rendering, animations, particles
│   ├── ui.js               # Screen navigation, HUD updates, Web Audio SFX
│   ├── game.js             # Core game state machine & win/lose logic
│   └── main.js             # requestAnimationFrame bootstrapper
└── assets/
    └── sounds/
```

---

## How to Run Locally

No build tools, frameworks, or servers are required:

1. **Direct Browser Open:** Double-click `index.html` (or `html/index.html`) to open it in any modern browser.
2. **VS Code Live Server:** Open the `horology-commutator` folder in VS Code, right-click `index.html` or `html/index.html`, and choose **Open with Live Server**.

---

## Controls

| Input | Action |
| --- | --- |
| **Left Click** (on watch) | Flip brush contacts |
| **Spacebar** | Flip brush contacts |
| **P** | Pause / Resume |
| **R** | Restart current level |
| **Escape** | Pause during gameplay / Return to Main Menu |

---

## Gameplay & 4 Levels

### Core Mechanics
- **Two-Node Commutator:** The central split-ring rotor spins continuously. Flip the brush contacts to keep the positive (`+`) and negative (`-`) circuits aligned so the electric-blue DC flow remains **ACTIVE**.
- **3-Second Disconnect Limit:** If the circuit remains **DISCONNECTED** for more than **3.0 seconds**, power fails and the run ends.
- **Gravity Rotation (Every 5 Flips):** Every 5th player flip rotates gravity **90° clockwise**: `DOWN → LEFT → UP → RIGHT → DOWN`. The action counter resets after every shift.
- **Mainspring Coils (Levels 2–4):** Red/orange spiral coils telegraph their paths before slipping across the dial. Flip the brushes at the right moment so the pallet arms dodge incoming coils.

### Level Progression
1. **Level 1 – Apprentice Escapement (60s):** Single rotor, gentle rotation, 2 gears, no mainspring coils. Unlocks Level 2.
2. **Level 2 – Brass Gearworks (60s):** Interlocking 4-gear train, balance wheel, faster rotor, 1 slipping mainspring coil. Unlocks Level 3.
3. **Level 3 – Chrono Tension (75s):** 6-gear mechanism, faster spin, 2 gravity-drifting mainspring coils. Unlocks Level 4.
4. **Level 4 – Grand Finale Commutator (90s):** 8-gear timepiece interior, high-speed rotor, 3 weaving mainspring coils. Completing Level 4 triggers **Final Victory**.

---

## Development Roadmap

Built incrementally across **25 phases and 25 Git commits** using clean modular JavaScript and Source Control.
