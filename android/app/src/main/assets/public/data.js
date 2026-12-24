/* APEX 32 — Solo Leveling Player System & Athlete Data (Zero Build, 100% Offline) */

window.APEX_DATA = {
  DEFAULT_PROFILE: {
    name: 'Athlete',
    age: 16,
    heightCm: 190.5,
    weightKg: 85,
    experience: '6 months gym',
    goal: 'Athletic Guard / Explosive',
    dietPref: 'Indian Ovo-Veg (₹100–₹130/day)',
    country: 'Global',
    sex: 'Male',
    units: 'metric',
    currency: '$',
    goalCals: 2850,
    goalProtein: 160,
    goalCarbs: 340,
    goalFat: 80,
    goalFiber: 30,
    goalWaterL: 3.5,
    studyTargetMin: 330,
    shortsTargetMin: 120,
    gamingCapMin: 60,
    chatCapMin: 15
  },

  ATHLETE_PROFILE: {
    age: 16,
    heightCm: 190.5,
    weightKg: 85,
    goalCals: 2850,
    goalProtein: 160,
    goalCarbs: 340,
    goalFat: 80,
    goalFiber: 30,
    goalWaterL: 3.5,
    studyTargetMin: 330,
    shortsTargetMin: 120,
    gamingCapMin: 60,
    chatCapMin: 15
  },

  HUNTER_RANKS: [
    { minLv: 1, title: 'E-Rank', color: '#9aa0ad' },
    { minLv: 10, title: 'D-Rank', color: '#4cc9f0' },
    { minLv: 22, title: 'C-Rank', color: '#00f5d4' },
    { minLv: 38, title: 'B-Rank', color: '#c6ff00' },
    { minLv: 55, title: 'A-Rank', color: '#ffb703' },
    { minLv: 75, title: 'S-Rank National Level', color: '#ff3b5c' },
    { minLv: 92, title: 'Shadow Monarch', color: '#b388ff' }
  ],

  RPE_GUIDE: [
    { rpe: '6', desc: '4+ reps left · Maximum bar speed & explosive warmup intent.' },
    { rpe: '7', desc: '3 reps left · Crisp speed; ideal for speed-strength & technical compounds.' },
    { rpe: '8', desc: '2 reps left · Hypertrophy & strength sweet spot; controlled grind.' },
    { rpe: '9', desc: '1 rep left · Very hard effort; use sparingly on top sets.' },
    { rpe: '10', desc: '0 reps left · Absolute max / true failure (avoid on patellar-sensitive lifts).' },
    { rpe: 'CAM', desc: 'Velocity-Based RPE: App tracks concentric speed (m/s proxy) & suggests RPE 7–10 as reps slow near failure.' }
  ],

  DAILY_SCHEDULE: [],

  ISOMETRIC_CYCLE: [
    {
      weekMod: 1,
      name: 'Overcoming Isometrics',
      badge: 'OVERCOME',
      desc: 'Push/pull 100% effort against pins or immovable load (Trap-Bar mid-thigh pull 2×3s, Fixed-Bar Push 2×3s). Max neural recruitment.'
    },
    {
      weekMod: 2,
      name: 'Explosive Isometrics',
      badge: 'EXPLOSIVE',
      desc: 'Rapid concentric 2s ballistic pushes into fixed resistance (Mid-Thigh Pull 3×2s, Wall/Bar Push 3×2s). Builds early RFD.'
    },
    {
      weekMod: 3,
      name: 'Yielding Isometrics',
      badge: 'YIELDING',
      desc: 'Heavy loaded split-squat hold 2×20s & push-up bottom hold 2×20s. Bulletproofs joints & patellar tendon.'
    },
    {
      weekMod: 4,
      name: 'Quasi-Isometrics',
      badge: 'QUASI-ISO',
      desc: 'Ultra-slow 15s descent squat (2×3) & slow eccentric push-up (2×5). Extreme tendon stiffness & control.'
    },
    {
      weekMod: 0,
      name: 'Deload + Max Isometric Test',
      badge: 'DELOAD',
      desc: 'Working sets reduced ~40%. High-impact jumps swapped to Max Isometric Test (1×3s). Re-test vertical & sleep deep.'
    }
  ],

  TENDON_SWAPS: [
    { name: 'Spanish Squat Iso Hold', rx: '3 × 30s', sets: 3, type: 'timed', cue: 'Vertical shins, strap/wall support, drive heels hard to reduce patellar pain.' },
    { name: 'Wall Sit Iso Hold', rx: '3 × 45s', sets: 3, type: 'timed', cue: '90° knees, press lower back into wall, breathe calmly.' },
    { name: 'Slow-Eccentric Heel-Elevated Split Squat', rx: '3 × 6 @ 4s down', sets: 3, type: 'weighted', cue: 'Elevate front heel slightly; slow 4-second descent builds tendon capacity.' },
    { name: 'Terminal Knee Extensions (Cable/Band)', rx: '3 × 15', sets: 3, type: 'weighted', cue: 'Lock quad cleanly at top; painless blood-flow pump for patellar tendon.' },
    { name: 'Single-Leg Glute Bridge Iso', rx: '3 × 30s/side', sets: 3, type: 'timed', cue: 'Keep hips level, drive through heel, unload front of knee.' }
  ],

  NON_NEGOTIABLES: [],

  PHASE1_BOARD_PLAN: {
    Mon: {
      title: 'Board Mode A — Home Strength & Iso (Day 1/3)',
      subtitle: '25–30 min · Home · Zero gym travel',
      exercises: [
        { id: 'p1_mon_spanish', name: 'Spanish Squat / Wall-Sit Iso Hold', rx: '3 × 35s', sets: 3, rest: 60, type: 'timed', cue: 'Keep shins vertical, drive heels into floor for patellar tendon load.', category: 'iso' },
        { id: 'p1_mon_pushup', name: 'Tempo Push-ups (3s down, explode)', rx: '3 × 10–12', sets: 3, rest: 75, type: 'bodyweight', cue: 'Full scapular protraction at top, tight glutes.', category: 'hypertrophy' },
        { id: 'p1_mon_split', name: 'Bodyweight Bulgarian Split Squat', rx: '3 × 10/leg', sets: 3, rest: 60, type: 'bodyweight', cue: 'Rear foot on chair, control knee tracking.', category: 'hypertrophy' },
        { id: 'p1_mon_rkc', name: 'RKC Plank + Hollow Body Hold', rx: '3 × 30s', sets: 3, rest: 0, type: 'timed', cue: 'NO REST — transition straight into Hollow Hold.', category: 'superset' },
        { id: 'p1_mon_angels', name: 'Wall Angels + Chin Tucks', rx: '2 × 12', sets: 2, rest: 45, type: 'warmup', cue: 'Glue lower back & head to wall; reverse desk posture.', category: 'prehab' }
      ]
    },
    Tue: {
      title: 'Desk Posture, Mobility & Active Recovery',
      subtitle: '12–15 min · Spine reset & circulation',
      exercises: [
        { id: 'p1_tue_angels', name: 'Wall Angels', rx: '3 × 12', sets: 3, rest: 30, type: 'warmup', cue: 'Slow vertical slides, lower back flat against wall.', category: 'prehab' },
        { id: 'p1_tue_chins', name: 'Chin Tucks (3s hold)', rx: '3 × 15', sets: 3, rest: 30, type: 'warmup', cue: 'Lengthen back of neck; reverse forward-head desk posture.', category: 'prehab' },
        { id: 'p1_tue_hip', name: 'Couch Stretch / Hip Flexor Openers', rx: '2 × 45s/side', sets: 2, rest: 30, type: 'timed', cue: 'Squeeze rear glute, stay tall through torso.', category: 'prehab' },
        { id: 'p1_tue_walk', name: 'Brisk Walk / Easy Rebound Dribbling', rx: '15–20 min', sets: 1, rest: 0, type: 'timed', cue: 'Low stress blood flow between Board study blocks.', category: 'prehab' }
      ]
    },
    Wed: {
      title: 'Board Mode B — Posterior Chain & Core (Day 2/3)',
      subtitle: '25–30 min · Home · Tendon armor + bracing',
      exercises: [
        { id: 'p1_wed_sliso', name: 'Single-Leg Glute Bridge Iso Hold', rx: '3 × 30s/leg', sets: 3, rest: 45, type: 'timed', cue: 'Drive through heel, level hips, feel hamstring & glute lock.', category: 'iso' },
        { id: 'p1_wed_pike', name: 'Decline / Pike Push-ups', rx: '3 × 8–10', sets: 3, rest: 75, type: 'bodyweight', cue: 'Control descent to build shoulder stability & V-taper.', category: 'hypertrophy' },
        { id: 'p1_wed_calf', name: 'Single-Leg Standing Calf Raise (Slow)', rx: '3 × 12/leg', sets: 3, rest: 45, type: 'bodyweight', cue: '2s stretch pause at bottom, drive cleanly through big toe.', category: 'hypertrophy' },
        { id: 'p1_wed_side', name: 'Side Plank Hip Dips', rx: '3 × 10/side', sets: 3, rest: 0, type: 'bodyweight', cue: 'NO REST — transition straight into Dead Bug.', category: 'superset' },
        { id: 'p1_wed_deadbug', name: 'Slow Dead Bug (Anti-Extension)', rx: '3 × 8/side', sets: 3, rest: 60, type: 'bodyweight', cue: 'Keep lumbar spine glued flat to floor throughout.', category: 'hypertrophy' }
      ]
    },
    Thu: {
      title: 'Desk Posture, Mobility & Active Recovery',
      subtitle: '12–15 min · Eyes, neck, thoracic & ankles',
      exercises: [
        { id: 'p1_thu_thoracic', name: 'Open-Book Thoracic Rotations', rx: '2 × 10/side', sets: 2, rest: 30, type: 'warmup', cue: 'Keep knees stacked; open chest smoothly toward floor.', category: 'prehab' },
        { id: 'p1_thu_tib', name: 'Wall Tibialis Raises', rx: '3 × 15', sets: 3, rest: 45, type: 'bodyweight', cue: 'Full dorsiflexion burn to protect shins & patellar tendon.', category: 'prehab' },
        { id: 'p1_thu_band', name: 'Scapular Pull-Aparts / Prone Y-T-W', rx: '2 × 12', sets: 2, rest: 30, type: 'warmup', cue: 'Counter rounded shoulders from long desk sessions.', category: 'prehab' },
        { id: 'p1_thu_walk', name: 'Light Walk + 20-20-20 Eye Reset', rx: '15 min', sets: 1, rest: 0, type: 'timed', cue: 'Focus on distant objects outdoors; decompress mentally.', category: 'prehab' }
      ]
    },
    Fri: {
      title: 'Board Mode C — Athletic Control & Iso (Day 3/3)',
      subtitle: '25–30 min · Home · Unilateral power prep',
      exercises: [
        { id: 'p1_fri_wall', name: 'Single-Leg Wall-Sit Iso Hold', rx: '3 × 25s/leg', sets: 3, rest: 60, type: 'timed', cue: 'Maintain level pelvis; calm nasal breathing under load.', category: 'iso' },
        { id: 'p1_fri_step', name: 'Slow-Eccentric Step-Down / Reverse Lunge', rx: '3 × 8/leg', sets: 3, rest: 60, type: 'bodyweight', cue: '3s lowering phase; knee tracks cleanly over middle toes.', category: 'hypertrophy' },
        { id: 'p1_fri_diamond', name: 'Diamond / Close-Grip Push-ups', rx: '3 × 10–12', sets: 3, rest: 75, type: 'bodyweight', cue: 'Lock elbows tight to ribs; strong core line.', category: 'hypertrophy' },
        { id: 'p1_fri_hollow', name: 'Hollow Body Rock + Plank', rx: '3 × 30s', sets: 3, rest: 60, type: 'timed', cue: 'Tight pelvic tuck; build transferable trunk stiffness.', category: 'hypertrophy' },
        { id: 'p1_fri_ankle', name: 'Knee-to-Wall Ankle Mobilizations', rx: '2 × 12/side', sets: 2, rest: 30, type: 'warmup', cue: 'Keep heel pinned down; restore jump landing mechanics.', category: 'prehab' }
      ]
    },
    Sat: {
      title: 'Desk Posture, Mobility & Active Recovery',
      subtitle: '15–20 min · Decompress & shoot around (optional)',
      exercises: [
        { id: 'p1_sat_flow', name: 'World\'s Greatest Stretch', rx: '2 × 6/side', sets: 2, rest: 30, type: 'warmup', cue: 'Hit hips, hamstrings, calves & thoracic spine in one flow.', category: 'prehab' },
        { id: 'p1_sat_chins', name: 'Wall Angels + Chin Tucks', rx: '2 × 12', sets: 2, rest: 30, type: 'warmup', cue: 'Reset posture after Saturday mock papers.', category: 'prehab' },
        { id: 'p1_sat_shoot', name: 'Easy Form Shooting / Walk', rx: '20 min', sets: 1, rest: 0, type: 'timed', cue: 'Zero max-effort jumping. Pure rhythm & stress relief.', category: 'prehab' }
      ]
    },
    Sun: {
      title: 'Desk Posture, Mobility & Full Recovery',
      subtitle: '10–15 min · Recharge for next week',
      exercises: [
        { id: 'p1_sun_breath', name: '90/90 Diaphragmatic Breathing', rx: '3 min', sets: 1, rest: 0, type: 'timed', cue: '4s inhale, 6s exhale to drop cortisol & aid deep sleep.', category: 'prehab' },
        { id: 'p1_sun_stretch', name: 'Hamstring, Quad & Chest Doorway Stretch', rx: '2 × 45s/side', sets: 2, rest: 0, type: 'timed', cue: 'Easy, pain-free range only. Prepare body for Monday.', category: 'prehab' },
        { id: 'p1_sun_walk', name: 'Easy Recovery Walk', rx: '15–20 min', sets: 1, rest: 0, type: 'timed', cue: 'No phone, daylight exposure, sleep by cutoff.', category: 'prehab' }
      ]
    }
  },

  WEEKLY_WORKOUT_PLAN: {
    Mon: {
      title: 'Lower A — Max Force & 1-Foot Jump',
      subtitle: '60–90 min · Flexible Schedule · Trap Bar, BB, DBs, Bench, Cable ONLY',
      exercises: [
        { id: 'mon_warm', name: 'Warmup: Tibialis, Hip Flexor & Pogo Prep', rx: '8 min', sets: 1, rest: 0, type: 'warmup', cue: 'Light ankle bounce & glute activation before max CNS output.', category: 'prehab' },
        { id: 'mon_iso_pair', name: 'Trap-Bar Mid-Thigh Pull (Iso)', rx: '2 × 3s', sets: 2, rest: 180, type: 'timed', cue: 'Pull immovable pins at 100% intent. Full CNS & ATP recovery—DO NOT rush.', category: 'cns', isIso: true, isoSlot: 'lower' },
        { id: 'mon_approach', name: 'Approach Max 1-Foot Jumps (Contrast A)', rx: '3 × 2', sets: 3, rest: 180, type: 'bodyweight', cue: 'Maximum height, touch rim/backboard. Full CNS & ATP recovery—DO NOT rush.', category: 'cns', isJump: true },
        { id: 'trap_bar_dl', name: 'Trap-Bar Deadlift (High Handles)', rx: '3 × 4', sets: 3, rest: 150, type: 'weighted', cue: 'Brace hard, push floor away explosively. Stop 1 rep shy of grind.', category: 'heavy', rankKey: 'trapBar' },
        { id: 'bulgarian_ss', name: 'Bulgarian Split Squat (DB)', rx: '3 × 6/leg', sets: 3, rest: 120, type: 'weighted', cue: 'Slight forward lean, drive hard through front mid-foot.', category: 'heavy', rankKey: 'bss' },
        { id: 'mon_rdl', name: 'DB Romanian Deadlift', rx: '2 × 8', sets: 2, rest: 75, type: 'weighted', cue: 'Hinge hips back, feel hamstring stretch, snap glutes.', category: 'hypertrophy' },
        { id: 'mon_calf', name: 'Standing Calf Raise', rx: '3 × 10', sets: 3, rest: 60, type: 'weighted', cue: '2s pause at bottom stretch, drive through big toe.', category: 'hypertrophy' },
        { id: 'mon_soleus', name: 'Bent-Knee Soleus Raise', rx: '2 × 12', sets: 2, rest: 60, type: 'weighted', cue: 'Keystone for ankle stiffness & knee protection.', category: 'hypertrophy' },
        { id: 'mon_tib', name: 'Tibialis Raise (Wall)', rx: '2 × 15', sets: 2, rest: 45, type: 'bodyweight', cue: 'Full dorsiflexion burn; guards shins & patellar tendon.', category: 'prehab' },
        { id: 'mon_pallof', name: 'Cable Pallof Press', rx: '2 × 12/side', sets: 2, rest: 60, type: 'weighted', cue: 'Resist rotation with stacked ribs and squeezed glutes.', category: 'hypertrophy' }
      ]
    },
    Tue: {
      title: 'Upper A — Giannis V-Taper & Explosive Push',
      subtitle: '60–90 min · Flexible Schedule · Heavy horizontal push + weighted pull',
      exercises: [
        { id: 'tue_exp_push', name: 'Explosive Push-ups (Clap / Max Speed)', rx: '3 × 5', sets: 3, rest: 120, type: 'bodyweight', cue: 'Fastest possible press off floor. Stop if speed drops.', category: 'cns' },
        { id: 'bench_press', name: 'Barbell Bench Press', rx: '3 × 6', sets: 3, rest: 150, type: 'weighted', cue: 'Tuck elbows ~45°, retract scapula, drive bar explosively.', category: 'heavy', rankKey: 'bench' },
        { id: 'pullups', name: 'Strict / Weighted Pull-ups', rx: '3 × 5–8', sets: 3, rest: 120, type: 'bodyweight', allowBeltKg: true, cue: 'Optional +kg belt weight. Log total reps & RPE.', category: 'heavy', rankKey: 'pullups' },
        { id: 'tue_row', name: 'Seated Cable Row', rx: '3 × 10', sets: 3, rest: 75, type: 'weighted', cue: 'Pause 1s at sternum, stretch lats cleanly.', category: 'hypertrophy' },
        { id: 'db_ohp', name: 'DB Shoulder Press', rx: '2 × 8', sets: 2, rest: 90, type: 'weighted', cue: 'No lower-back arch; press smoothly overhead.', category: 'hypertrophy', rankKey: 'ohp' },
        { id: 'tue_lat', name: 'DB Lateral Raises', rx: '2 × 15', sets: 2, rest: 60, type: 'weighted', cue: 'Lead with elbows slightly forward in scapular plane.', category: 'hypertrophy' },
        { id: 'tue_curl', name: 'DB Biceps Curls', rx: '2 × 12', sets: 2, rest: 60, type: 'weighted', cue: 'No swinging; full stretch at bottom.', category: 'hypertrophy' },
        { id: 'tue_push', name: 'Cable Rope Pushdowns', rx: '2 × 12', sets: 2, rest: 60, type: 'weighted', cue: 'Flare rope apart at lockout.', category: 'hypertrophy' },
        { id: 'tue_core', name: 'Dragon Flag Negatives / Hanging Leg Raises', rx: '3 × 6', sets: 3, rest: 75, type: 'bodyweight', cue: 'Control 4s descent without breaking hip line.', category: 'hypertrophy' }
      ]
    },
    Wed: {
      title: 'Recovery + Home Core & Posture',
      subtitle: 'Active recovery + Light Court Shooting',
      exercises: [
        { id: 'wed_angels', name: 'Wall Angels', rx: '3 × 12', sets: 3, rest: 45, type: 'warmup', cue: 'Slow vertical slides, lower back flat.', category: 'prehab' },
        { id: 'wed_chins', name: 'Chin Tucks', rx: '3 × 15 (3s hold)', sets: 3, rest: 30, type: 'warmup', cue: 'Make a double chin—lengthen back of neck.', category: 'prehab' },
        { id: 'wed_rkc', name: 'RKC Plank', rx: '3 × 25s', sets: 3, rest: 0, type: 'timed', cue: 'NO REST — transition straight into Side Plank Hip Dips.', category: 'superset' },
        { id: 'wed_side', name: 'Side Plank Hip Dips', rx: '3 × 10/side', sets: 3, rest: 0, type: 'bodyweight', cue: 'NO REST — transition straight into Hollow Body Hold.', category: 'superset' },
        { id: 'wed_hollow', name: 'Hollow Body Hold', rx: '3 × 30s', sets: 3, rest: 60, type: 'timed', cue: 'Glue lumbar spine to floor. Recover after circuit.', category: 'hypertrophy' }
      ]
    },
    Thu: {
      title: 'Lower B — Speed, 2-Foot Power & Immovable Base',
      subtitle: '60–90 min · Flexible Schedule · Sprint mechanics + vertical explosiveness',
      exercises: [
        { id: 'thu_sprint', name: '10m / 20m Max Sprints', rx: '4×10m, 2×20m', sets: 6, rest: 180, type: 'timed', cue: 'Log seconds or distance. Full CNS & ATP recovery—DO NOT rush.', category: 'cns' },
        { id: 'thu_iso_b', name: 'Fixed-Bar / Wall Push (Iso)', rx: '2 × 3s', sets: 2, rest: 180, type: 'timed', cue: 'Maximum instantaneous force into fixed bar (Contrast B).', category: 'cns', isIso: true, isoSlot: 'upper' },
        { id: 'thu_broad', name: 'Standing Broad Jump (Contrast B)', rx: '3 × 2', sets: 3, rest: 180, type: 'bodyweight', cue: 'Violent hip snap, stick soft athletic landing. No plyo boxes.', category: 'cns', isJump: true },
        { id: 'thu_2ft', name: 'Two-Foot Vertical Jumps', rx: '3 × 2', sets: 3, rest: 180, type: 'bodyweight', cue: 'Penultimate step + block foot. Full CNS & ATP recovery.', category: 'cns', isJump: true },
        { id: 'thu_tbj', name: 'Light Trap-Bar Jumps (~20–30% BW)', rx: '2 × 3', sets: 2, rest: 150, type: 'weighted', cue: 'Keep bar in hands, land soft—NO bumper drop.', category: 'cns', isJump: true },
        { id: 'thu_ffe', name: 'Front-Foot Elevated Split Squat', rx: '3 × 6/leg', sets: 3, rest: 120, type: 'weighted', cue: 'Deep quad/glute range for immovable guard base.', category: 'heavy' },
        { id: 'thu_brdl', name: 'Barbell RDL', rx: '2 × 6', sets: 2, rest: 120, type: 'weighted', cue: 'Keep bar dragged along thighs, neutral spine.', category: 'heavy' },
        { id: 'thu_scalf', name: 'Seated Calf Raise (DBs on knees)', rx: '3 × 12', sets: 3, rest: 60, type: 'weighted', cue: 'Slow lowering, hard peak squeeze.', category: 'hypertrophy' },
        { id: 'thu_copen', name: 'Copenhagen Adductor Plank', rx: '2 × 20s/side', sets: 2, rest: 60, type: 'timed', cue: 'Protects groin during lateral closeouts & crossovers.', category: 'prehab' }
      ]
    },
    Fri: {
      title: 'Active Recovery + Guard Court Skills',
      subtitle: 'Tendon loading + agility + Shooting Tracker below',
      exercises: [
        { id: 'fri_spanish', name: 'Spanish Squat Isometric Hold', rx: '3 × 30s', sets: 3, rest: 60, type: 'timed', cue: 'Gold-standard patellar tendon analgesic & stiffness builder.', category: 'iso', isIso: true },
        { id: 'fri_agil', name: 'Court First-Step & Decel Cuts', rx: '4 × 15s', sets: 4, rest: 90, type: 'court', cue: 'Drop hips on 2-foot jump stops; stay low on ball of foot.', category: 'prehab' },
        { id: 'fri_shoot', name: 'Structured Shooting Session', rx: '5 zones', sets: 1, rest: 0, type: 'court', cue: 'Log every make/attempt in the Shooting Tracker card below.', category: 'prehab' }
      ]
    },
    Sat: {
      title: 'Upper B — Hypertrophy, Rear Delts & Reactive Core',
      subtitle: '60–90 min · Flexible Schedule · V-taper width, shoulders & core circuit',
      exercises: [
        { id: 'sat_plyo', name: 'Plyo Push-ups', rx: '3 × 4', sets: 3, rest: 120, type: 'bodyweight', cue: 'Crisp upper-body pop, soft elbow catch.', category: 'cns' },
        { id: 'sat_inc', name: 'Incline DB Press', rx: '3 × 8', sets: 3, rest: 120, type: 'weighted', cue: '30° bench angle for upper-chest shelf.', category: 'heavy' },
        { id: 'sat_pulld', name: 'Wide-Grip Lat Pulldown', rx: '3 × 10', sets: 3, rest: 75, type: 'weighted', cue: 'Drive elbows down to pockets for Giannis wing span.', category: 'hypertrophy' },
        { id: 'sat_row', name: 'One-Arm DB Row', rx: '3 × 10/side', sets: 3, rest: 75, type: 'weighted', cue: 'Full protraction stretch, pull toward hip.', category: 'hypertrophy' },
        { id: 'sat_lat', name: 'DB Lateral Raises', rx: '3 × 15', sets: 3, rest: 60, type: 'weighted', cue: 'Controlled tempo, zero trap shrug.', category: 'hypertrophy' },
        { id: 'sat_face', name: 'Cable Face Pulls', rx: '2 × 15', sets: 2, rest: 60, type: 'weighted', cue: 'External rotate hands back behind ears.', category: 'hypertrophy' },
        { id: 'sat_ham', name: 'DB Hammer Curls', rx: '2 × 12', sets: 2, rest: 60, type: 'weighted', cue: 'Neutral grip for brachialis & forearm grip.', category: 'hypertrophy' },
        { id: 'sat_oht', name: 'Overhead Cable Triceps Ext', rx: '2 × 12', sets: 2, rest: 60, type: 'weighted', cue: 'Long-head stretch behind head.', category: 'hypertrophy' },
        { id: 'sat_circ', name: 'Ab Wheel / Rev Crunch / Russian Twist', rx: '3 rounds', sets: 3, rest: 0, type: 'bodyweight', cue: 'NO REST — transition immediately between all 3 core moves.', category: 'superset' }
      ]
    },
    Sun: {
      title: 'Complete Rest & Recovery',
      subtitle: 'Sleep, hydration, light walk & meal prep for Monday',
      exercises: [
        { id: 'sun_rest', name: 'Full CNS & Tissue Recovery', rx: 'All Day', sets: 1, rest: 0, type: 'warmup', cue: 'Light 15-min walk + foam roll/stretch optional. Prep Monday soya/eggs.', category: 'prehab' }
      ]
    }
  },

  SHOOTING_ZONES: [
    { id: 'paint', label: 'Paint / High-Glass' },
    { id: 'mid', label: 'Mid-Range Pull-Ups' },
    { id: 'c3', label: 'Corner 3s' },
    { id: 'w3', label: 'Wing 3s' },
    { id: 't3', label: 'Top of Key 3s' },
    { id: 'ft', label: 'Free Throws' }
  ],

  HOOPS_DRILLS: [
    {
      id: 'drill_100_makes',
      title: '100-Make Game-Speed Shooting',
      category: 'Shooting',
      target: 100,
      unit: 'makes',
      xp: 80,
      duration: '25–35 min',
      description: 'Build automatic game-speed mechanics across every high-value scoring zone.',
      steps: [
        { label: 'Form & Paint Finishes', zone: 'paint', target: 20 },
        { label: 'Mid-Range Pull-Ups (Elbow/Wing)', zone: 'mid', target: 25 },
        { label: 'Corner 3s (L + R)', zone: 'c3', target: 20 },
        { label: 'Wing & Top 3s', zone: 'w3', target: 20 },
        { label: 'Free Throws (Fatigued)', zone: 'ft', target: 15 }
      ]
    },
    {
      id: 'drill_5spot_3pt',
      title: '5-Spot 3PT Relocation',
      category: 'Shooting',
      target: 25,
      unit: 'makes',
      xp: 50,
      duration: '12–18 min',
      description: 'Sprint-relocate to each spot, hop or 1-2 into shot, hold follow-through.',
      steps: [
        { label: 'Left Corner 3', zone: 'c3', target: 5 },
        { label: 'Left Wing 3', zone: 'w3', target: 5 },
        { label: 'Top of Key 3', zone: 't3', target: 5 },
        { label: 'Right Wing 3', zone: 'w3', target: 5 },
        { label: 'Right Corner 3', zone: 'c3', target: 5 }
      ]
    },
    {
      id: 'drill_2drib_pullup',
      title: '2-Dribble Pull-Up Series',
      category: 'Shot Creation',
      target: 30,
      unit: 'makes',
      xp: 55,
      duration: '15 min',
      description: 'Attack closeouts downhill with 2 violent dribbles into balanced vertical rise.',
      steps: [
        { label: 'Right Elbow Pull-Up', zone: 'mid', target: 10 },
        { label: 'Left Elbow Pull-Up', zone: 'mid', target: 10 },
        { label: 'Wing Step-Back / Drift', zone: 'w3', target: 10 }
      ]
    },
    {
      id: 'drill_tight_handles',
      title: 'Tight Handle Combos',
      category: 'Handles',
      target: 120,
      unit: 'reps',
      xp: 45,
      duration: '10–12 min',
      description: 'Eyes up! Tracked live by the 4-Move AI Dribble Classifier.',
      steps: [
        { label: 'Low Pound Dribbles (L + R)', dribbleKey: 'pound', target: 40 },
        { label: 'Hard Front Crossovers', dribbleKey: 'crossover', target: 30 },
        { label: 'Between-the-Legs Splits', dribbleKey: 'between', target: 25 },
        { label: 'Behind-the-Back Snaps', dribbleKey: 'behind', target: 25 }
      ]
    }
  ],

  STRENGTH_TIERS: [
    {
      key: 'trapBar',
      name: 'Trap-Bar Deadlift',
      unit: 'kg (1RM)',
      tiers: [
        { label: 'Foundation', kg: 0 },
        { label: 'Developing', kg: 110 },
        { label: 'Guard-Athletic', kg: 145 },
        { label: 'D1-Ready', kg: 180 },
        { label: 'Giannis-Tier', kg: 215 }
      ]
    },
    {
      key: 'bench',
      name: 'Barbell Bench Press',
      unit: 'kg (1RM)',
      tiers: [
        { label: 'Foundation', kg: 0 },
        { label: 'Developing', kg: 65 },
        { label: 'Guard-Athletic', kg: 85 },
        { label: 'D1-Ready', kg: 105 },
        { label: 'Giannis-Tier', kg: 125 }
      ]
    },
    {
      key: 'pullups',
      name: 'Weighted Pull-up (Total)',
      unit: 'kg (BW+load)',
      tiers: [
        { label: 'Foundation', kg: 0 },
        { label: 'Developing', kg: 85 },
        { label: 'Guard-Athletic', kg: 100 },
        { label: 'D1-Ready', kg: 115 },
        { label: 'Giannis-Tier', kg: 132 }
      ]
    },
    {
      key: 'bss',
      name: 'Bulgarian Split Squat',
      unit: 'kg total DBs',
      tiers: [
        { label: 'Foundation', kg: 0 },
        { label: 'Developing', kg: 24 },
        { label: 'Guard-Athletic', kg: 44 },
        { label: 'D1-Ready', kg: 64 },
        { label: 'Giannis-Tier', kg: 82 }
      ]
    },
    {
      key: 'ohp',
      name: 'DB Shoulder Press',
      unit: 'kg total DBs',
      tiers: [
        { label: 'Foundation', kg: 0 },
        { label: 'Developing', kg: 30 },
        { label: 'Guard-Athletic', kg: 44 },
        { label: 'D1-Ready', kg: 58 },
        { label: 'Giannis-Tier', kg: 72 }
      ]
    }
  ],

  EXAM_PRESETS: {
    'Class 12 Boards': ['Physics', 'Mathematics', 'Chemistry', 'English / Revision'],
    'JEE': ['Physics (Mechanics/EM)', 'Mathematics (Calculus/Alg)', 'Chemistry (Org/Inorg/Phys)', 'Mock / PYQs'],
    'NEET': ['Biology (Botany/Zoology)', 'Physics', 'Chemistry', 'NCERT Revision'],
    'SAT': ['Math (No Calc / Calc)', 'Evidence-Based Reading', 'Writing & Language', 'Practice Test'],
    'NDA': ['Mathematics', 'GAT English', 'GAT Science & GK', 'Mock / Current Affairs'],
    'CUET': ['Domain Subject 1', 'Domain Subject 2', 'General Test', 'English Language'],
    'Custom Exam': ['Core Subject A', 'Core Subject B', 'Weak Topic Drill', 'Active Recall']
  },

  /* 100+ Built-In Offline Staples — values per 100g/ml with optional piece/scoop/bowl unit */
  INDIAN_FOOD_PACK: [
    // Exact priority requested foods
    { id: 'tempeh', name: 'Tempeh', cals: 192, p: 19, c: 9, f: 11, fib: 0, na: 9, defaultG: 100, costPer100: 45 },
    { id: 'seitan', name: 'Seitan / Wheat Gluten', cals: 370, p: 75, c: 14, f: 1.9, fib: 0, na: 29, defaultG: 100, costPer100: 65 },
    { id: 'amul_hp_paneer', name: 'Amul High-Protein Paneer (25g P)', cals: 210, p: 25, c: 3.5, f: 11, fib: 0, na: 25, defaultG: 100, costPer100: 55 },
    { id: 'amul_hp_lassi', name: 'Amul High-Protein Lassi (15g P)', cals: 110, p: 15, c: 8, f: 1.5, fib: 0, na: 45, defaultG: 200, unitName: 'pack', unitG: 200, defaultUnits: 1, costPer100: 25 },
    { id: 'amul_hp_buttermilk', name: 'Amul High-Protein Buttermilk (15g P)', cals: 90, p: 15, c: 5, f: 1.0, fib: 0, na: 120, defaultG: 200, unitName: 'pack', unitG: 200, defaultUnits: 1, costPer100: 20 },
    { id: 'hung_curd', name: 'Low-Fat Hung Curd / Greek Dahi', cals: 90, p: 12, c: 4, f: 3, fib: 0, na: 40, defaultG: 100, costPer100: 35 },
    { id: 'moong_chana_salad', name: 'Sprouted Moong + Chana Salad', cals: 145, p: 9, c: 24, f: 1.5, fib: 7, na: 15, defaultG: 150, costPer100: 12 },
    { id: 'soya_granules', name: 'Soya Granules (Dry)', cals: 345, p: 52, c: 33, f: 0.5, fib: 13, na: 20, defaultG: 50, costPer100: 15 },
    { id: 'makhana_peanut_mix', name: 'Roasted Makhana + Peanut Mix', cals: 480, p: 18, c: 45, f: 26, fib: 11, na: 10, defaultG: 50, costPer100: 45 },
    { id: 'masala_bhurji_3egg', name: '3-Egg Masala Bhurji', cals: 260, p: 19, c: 5, f: 18, fib: 1.2, na: 380, defaultG: 200, unitName: 'plate', unitG: 200, defaultUnits: 1, costPer100: 25 },
    { id: 'chicken_keema', name: 'Boiled Chicken Keema', cals: 150, p: 24, c: 0, f: 6, fib: 0, na: 80, defaultG: 150, costPer100: 35 },
    { id: 'tuna_sardines', name: 'Tuna / Sardines (Canned in water)', cals: 110, p: 24, c: 0, f: 1.5, fib: 0, na: 350, defaultG: 100, costPer100: 95 },
    { id: 'horse_gram', name: 'Horse Gram (Kulthi Dal)', cals: 321, p: 22, c: 57, f: 0.5, fib: 5, na: 12, defaultG: 100, costPer100: 15 },
    { id: 'edamame', name: 'Edamame (Boiled)', cals: 121, p: 11, c: 9, f: 5, fib: 5, na: 6, defaultG: 100, costPer100: 85 },
    { id: 'whey_toned_shake', name: 'Whey + Toned Milk Shake', cals: 245, p: 28, c: 15, f: 6, fib: 0, na: 150, defaultG: 300, unitName: 'shake', unitG: 300, defaultUnits: 1, costPer100: 35 },
    { id: 'boiled_egg', name: 'Boiled Whole Egg', cals: 156, p: 12.6, c: 1.2, f: 10.6, fib: 0, na: 124, defaultG: 50, unitName: 'piece', unitG: 50, defaultUnits: 4, costPer100: 14, budgetPack: true },
    { id: 'egg_white', name: 'Egg White (Boiled)', cals: 51.5, p: 10.9, c: 0.6, f: 0.3, fib: 0, na: 166, defaultG: 33, unitName: 'piece', unitG: 33, defaultUnits: 4, costPer100: 12 },
    { id: 'yogabar_plant', name: 'Yogabar Unflavoured Plant Protein', cals: 400, p: 78.6, c: 8.9, f: 5.4, fib: 3.6, na: 220, defaultG: 28, unitName: 'scoop', unitG: 28, defaultUnits: 1, costPer100: 165 },
    { id: 'dahi', name: 'Homemade Dahi / Curd', cals: 68, p: 3.5, c: 4.5, f: 4.0, fib: 0, na: 46, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 6, budgetPack: true },
    { id: 'soya', name: 'Dry Soya Chunks', cals: 345, p: 52, c: 33, f: 0.5, fib: 13, na: 20, defaultG: 100, costPer100: 14, budgetPack: true },
    { id: 'soya_boiled', name: 'Boiled Soya Chunks (Drained)', cals: 115, p: 17.5, c: 11, f: 0.2, fib: 4.3, na: 10, defaultG: 200, costPer100: 5 },
    { id: 'milk_toned', name: 'Toned Milk', cals: 58, p: 3.1, c: 4.8, f: 3.0, fib: 0, na: 44, defaultG: 250, unitName: 'glass', unitG: 250, defaultUnits: 1, costPer100: 6, budgetPack: true },
    { id: 'milk_full', name: 'Full Cream Milk', cals: 68, p: 3.3, c: 4.9, f: 3.9, fib: 0, na: 45, defaultG: 250, unitName: 'glass', unitG: 250, defaultUnits: 1, costPer100: 7 },
    { id: 'milk_skim', name: 'Skimmed Milk', cals: 34, p: 3.4, c: 5.0, f: 0.1, fib: 0, na: 42, defaultG: 250, unitName: 'glass', unitG: 250, defaultUnits: 1, costPer100: 7 },
    { id: 'oats', name: 'Rolled Oats (Dry)', cals: 389, p: 16.9, c: 66.3, f: 6.9, fib: 10.6, na: 2, defaultG: 80, costPer100: 18, budgetPack: true },
    { id: 'masala_oats', name: 'Masala Oats (Dry)', cals: 360, p: 11, c: 64, f: 7, fib: 8, na: 650, defaultG: 50, costPer100: 28 },
    { id: 'roti', name: 'Whole Wheat Roti', cals: 297, p: 10.5, c: 56, f: 3.2, fib: 9, na: 180, defaultG: 40, unitName: 'roti', unitG: 40, defaultUnits: 4, costPer100: 5, budgetPack: true },
    { id: 'paratha_plain', name: 'Plain Wheat Paratha', cals: 325, p: 7.5, c: 48, f: 11, fib: 6, na: 220, defaultG: 80, unitName: 'piece', unitG: 80, defaultUnits: 2, costPer100: 10 },
    { id: 'paratha_aloo', name: 'Aloo Paratha', cals: 260, p: 6.0, c: 40, f: 8.5, fib: 4.5, na: 310, defaultG: 120, unitName: 'piece', unitG: 120, defaultUnits: 2, costPer100: 12 },
    { id: 'paratha_paneer', name: 'Paneer Paratha', cals: 295, p: 11.5, c: 36, f: 11.5, fib: 4, na: 300, defaultG: 130, unitName: 'piece', unitG: 130, defaultUnits: 2, costPer100: 22 },
    { id: 'bhakri', name: 'Jowar / Bajra Bhakri', cals: 270, p: 7.2, c: 54, f: 2.8, fib: 8, na: 120, defaultG: 60, unitName: 'piece', unitG: 60, defaultUnits: 2, costPer100: 7 },
    { id: 'rice_cooked', name: 'Cooked White Rice', cals: 130, p: 2.7, c: 28, f: 0.3, fib: 0.4, na: 1, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 4, budgetPack: true },
    { id: 'rice_brown', name: 'Cooked Brown Rice', cals: 112, p: 2.6, c: 23.5, f: 0.9, fib: 1.8, na: 5, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 6 },
    { id: 'jeera_rice', name: 'Jeera Rice', cals: 155, p: 2.8, c: 27, f: 3.8, fib: 0.8, na: 220, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 6 },
    { id: 'pulao', name: 'Veg Pulao', cals: 150, p: 3.5, c: 26, f: 3.5, fib: 2.2, na: 260, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 8 },
    { id: 'dal_cooked', name: 'Cooked Dal (Toor/Moong)', cals: 116, p: 7.5, c: 19, f: 1.2, fib: 5.5, na: 210, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 6, budgetPack: true },
    { id: 'dal_makhani', name: 'Dal Makhani', cals: 155, p: 6.2, c: 18, f: 6.5, fib: 4.5, na: 310, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 14 },
    { id: 'masoor_dal', name: 'Masoor Dal (Cooked)', cals: 118, p: 8.8, c: 20, f: 0.8, fib: 6.0, na: 180, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 6 },
    { id: 'chana_dal', name: 'Chana Dal (Cooked)', cals: 142, p: 8.9, c: 23, f: 1.9, fib: 6.5, na: 190, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 7 },
    { id: 'sambar', name: 'Sambar', cals: 75, p: 3.5, c: 11, f: 1.8, fib: 3.2, na: 290, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 6 },
    { id: 'rajma', name: 'Rajma Curry (Cooked)', cals: 127, p: 8.7, c: 22.8, f: 0.5, fib: 6.4, na: 220, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 8 },
    { id: 'chole', name: 'Chole / Chickpeas (Cooked)', cals: 164, p: 8.9, c: 27.4, f: 2.6, fib: 7.6, na: 240, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 9 },
    { id: 'kala_chana', name: 'Kala Chana (Boiled)', cals: 160, p: 9.2, c: 27, f: 2.4, fib: 8.0, na: 120, defaultG: 150, costPer100: 7 },
    { id: 'lobia', name: 'Lobia / Black-Eyed Peas', cals: 116, p: 7.7, c: 20.8, f: 0.5, fib: 6.5, na: 150, defaultG: 150, costPer100: 7 },
    { id: 'moong_sprouts', name: 'Moong Sprouts', cals: 105, p: 8, c: 18, f: 0.5, fib: 5, na: 12, defaultG: 100, costPer100: 8 },
    { id: 'paneer', name: 'Paneer (Homemade/Fresh)', cals: 265, p: 18.3, c: 3.4, f: 20.8, fib: 0, na: 22, defaultG: 100, costPer100: 42 },
    { id: 'paneer_lf', name: 'Low-Fat Paneer', cals: 180, p: 22, c: 4, f: 8, fib: 0, na: 25, defaultG: 100, costPer100: 45 },
    { id: 'tofu', name: 'Firm Tofu', cals: 144, p: 17, c: 3, f: 8, fib: 2, na: 14, defaultG: 100, costPer100: 28 },
    { id: 'chicken', name: 'Chicken Breast (Cooked)', cals: 165, p: 31, c: 0, f: 3.6, fib: 0, na: 74, defaultG: 150, costPer100: 36 },
    { id: 'chicken_thigh', name: 'Chicken Thigh (Cooked)', cals: 209, p: 26, c: 0, f: 10.9, fib: 0, na: 84, defaultG: 150, costPer100: 28 },
    { id: 'chicken_curry', name: 'Home Chicken Curry', cals: 155, p: 18, c: 5, f: 7, fib: 1, na: 310, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 24 },
    { id: 'fish', name: 'Rohu / Tilapia Fish (Cooked)', cals: 128, p: 24, c: 0, f: 2.7, fib: 0, na: 60, defaultG: 150, costPer100: 32 },
    { id: 'egg_omelette', name: '2-Egg Masala Omelette', cals: 185, p: 11.8, c: 2.2, f: 14.5, fib: 0.4, na: 260, defaultG: 115, unitName: 'piece', unitG: 115, defaultUnits: 1, costPer100: 16 },
    { id: 'egg_bhurji', name: 'Egg Bhurji', cals: 170, p: 11.5, c: 3.5, f: 12.2, fib: 0.8, na: 280, defaultG: 150, costPer100: 16 },
    { id: 'whey', name: 'Whey Protein Isolate/Concentrate', cals: 400, p: 80, c: 6, f: 5, fib: 0, na: 180, defaultG: 30, unitName: 'scoop', unitG: 30, defaultUnits: 1, costPer100: 190 },
    { id: 'casein', name: 'Casein Protein Powder', cals: 375, p: 78, c: 8, f: 3, fib: 0, na: 200, defaultG: 30, unitName: 'scoop', unitG: 30, defaultUnits: 1, costPer100: 210 },
    { id: 'creatine', name: 'Creatine Monohydrate', cals: 0, p: 0, c: 0, f: 0, fib: 0, na: 0, defaultG: 5, unitName: 'scoop', unitG: 5, defaultUnits: 1, costPer100: 180 },
    { id: 'chana_roasted', name: 'Roasted Chana', cals: 369, p: 22, c: 58, f: 5.3, fib: 12, na: 30, defaultG: 50, costPer100: 14, budgetPack: true },
    { id: 'sattu_drink', name: 'Chana Sattu Powder', cals: 406, p: 25, c: 61, f: 6.5, fib: 10, na: 15, defaultG: 50, unitName: 'scoop', unitG: 30, defaultUnits: 2, costPer100: 16 },
    { id: 'peanuts', name: 'Roasted Peanuts', cals: 585, p: 24, c: 21, f: 49, fib: 8, na: 18, defaultG: 30, costPer100: 20, budgetPack: true },
    { id: 'peanut_butter', name: 'Natural Peanut Butter', cals: 588, p: 25, c: 20, f: 50, fib: 8, na: 20, defaultG: 16, unitName: 'tbsp', unitG: 16, defaultUnits: 2, costPer100: 38 },
    { id: 'almonds', name: 'Almonds (Badam)', cals: 579, p: 21, c: 22, f: 50, fib: 12.5, na: 1, defaultG: 15, costPer100: 85 },
    { id: 'walnuts', name: 'Walnuts (Akhrot)', cals: 654, p: 15, c: 14, f: 65, fib: 6.7, na: 2, defaultG: 15, costPer100: 110 },
    { id: 'cashews', name: 'Cashews (Kaju)', cals: 553, p: 18, c: 30, f: 44, fib: 3.3, na: 12, defaultG: 15, costPer100: 95 },
    { id: 'chia_seeds', name: 'Chia Seeds', cals: 486, p: 16.5, c: 42, f: 30.7, fib: 34, na: 16, defaultG: 15, costPer100: 60 },
    { id: 'flax_seeds', name: 'Flax Seeds (Alsi)', cals: 534, p: 18.3, c: 29, f: 42, fib: 27, na: 30, defaultG: 15, costPer100: 30 },
    { id: 'pumpkin_seeds', name: 'Pumpkin Seeds', cals: 559, p: 30, c: 10.7, f: 49, fib: 6, na: 7, defaultG: 20, costPer100: 75 },
    { id: 'makhana', name: 'Roasted Makhana (Fox Nuts)', cals: 347, p: 9.7, c: 76.9, f: 0.1, fib: 14.5, na: 5, defaultG: 30, costPer100: 95 },
    { id: 'banana', name: 'Banana', cals: 89, p: 1.1, c: 22.8, f: 0.3, fib: 2.6, na: 1, defaultG: 110, unitName: 'piece', unitG: 110, defaultUnits: 2, costPer100: 5, budgetPack: true },
    { id: 'apple', name: 'Apple', cals: 52, p: 0.3, c: 13.8, f: 0.2, fib: 2.4, na: 1, defaultG: 150, unitName: 'piece', unitG: 150, defaultUnits: 1, costPer100: 14 },
    { id: 'guava', name: 'Guava (Amrood)', cals: 68, p: 2.6, c: 14.3, f: 1.0, fib: 5.4, na: 2, defaultG: 150, unitName: 'piece', unitG: 150, defaultUnits: 1, costPer100: 8 },
    { id: 'orange', name: 'Orange / Mosambi', cals: 47, p: 0.9, c: 11.8, f: 0.1, fib: 2.4, na: 0, defaultG: 130, unitName: 'piece', unitG: 130, defaultUnits: 1, costPer100: 8 },
    { id: 'papaya', name: 'Papaya', cals: 43, p: 0.5, c: 10.8, f: 0.3, fib: 1.7, na: 8, defaultG: 150, costPer100: 5 },
    { id: 'mango', name: 'Mango', cals: 60, p: 0.8, c: 15, f: 0.4, fib: 1.6, na: 1, defaultG: 150, costPer100: 12 },
    { id: 'watermelon', name: 'Watermelon', cals: 30, p: 0.6, c: 7.5, f: 0.2, fib: 0.4, na: 1, defaultG: 200, costPer100: 4 },
    { id: 'pomegranate', name: 'Pomegranate (Anar)', cals: 83, p: 1.7, c: 18.7, f: 1.2, fib: 4, na: 3, defaultG: 100, costPer100: 18 },
    { id: 'dates', name: 'Dates (Khajoor)', cals: 277, p: 1.8, c: 75, f: 0.2, fib: 6.7, na: 1, defaultG: 20, unitName: 'piece', unitG: 10, defaultUnits: 3, costPer100: 40 },
    { id: 'poha', name: 'Cooked Poha', cals: 130, p: 2.8, c: 25, f: 2.2, fib: 2, na: 210, defaultG: 180, unitName: 'bowl', unitG: 180, defaultUnits: 1, costPer100: 5 },
    { id: 'upma', name: 'Suji Upma', cals: 145, p: 3.8, c: 24, f: 3.8, fib: 2.0, na: 230, defaultG: 180, unitName: 'bowl', unitG: 180, defaultUnits: 1, costPer100: 5 },
    { id: 'idli', name: 'Idli (Steamed)', cals: 130, p: 4.5, c: 27, f: 0.5, fib: 1.5, na: 160, defaultG: 50, unitName: 'piece', unitG: 50, defaultUnits: 3, costPer100: 6 },
    { id: 'dosa', name: 'Plain Dosa', cals: 168, p: 4.2, c: 29, f: 3.7, fib: 1.5, na: 220, defaultG: 100, unitName: 'piece', unitG: 100, defaultUnits: 2, costPer100: 7 },
    { id: 'masala_dosa', name: 'Masala Dosa', cals: 185, p: 3.9, c: 28, f: 6.2, fib: 2.4, na: 290, defaultG: 180, unitName: 'piece', unitG: 180, defaultUnits: 1, costPer100: 10 },
    { id: 'uttapam', name: 'Veg Uttapam', cals: 160, p: 4.5, c: 27, f: 3.5, fib: 2.5, na: 250, defaultG: 140, unitName: 'piece', unitG: 140, defaultUnits: 2, costPer100: 9 },
    { id: 'besan_chilla', name: 'Besan Chilla', cals: 195, p: 11, c: 27, f: 4.8, fib: 5.5, na: 260, defaultG: 80, unitName: 'piece', unitG: 80, defaultUnits: 2, costPer100: 8 },
    { id: 'moong_chilla', name: 'Moong Dal Chilla', cals: 180, p: 12.5, c: 26, f: 2.8, fib: 5.2, na: 240, defaultG: 85, unitName: 'piece', unitG: 85, defaultUnits: 2, costPer100: 9 },
    { id: 'daliya', name: 'Wheat Daliya (Cooked)', cals: 108, p: 3.2, c: 22, f: 0.7, fib: 3.8, na: 120, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 4 },
    { id: 'khichdi', name: 'Moong Dal Khichdi', cals: 125, p: 4.8, c: 22, f: 1.8, fib: 2.5, na: 190, defaultG: 250, unitName: 'bowl', unitG: 250, defaultUnits: 1, costPer100: 5 },
    { id: 'sabzi', name: 'Mixed Veg Sabzi (Home)', cals: 85, p: 2.8, c: 11, f: 3.5, fib: 4.0, na: 280, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 8, budgetPack: true },
    { id: 'palak_paneer', name: 'Palak Paneer', cals: 150, p: 9.2, c: 6.5, f: 10.2, fib: 2.8, na: 290, defaultG: 200, unitName: 'bowl', unitG: 200, defaultUnits: 1, costPer100: 18 },
    { id: 'bhindi', name: 'Bhindi Masala', cals: 92, p: 2.5, c: 10, f: 4.8, fib: 3.8, na: 250, defaultG: 150, costPer100: 9 },
    { id: 'aloo_gobi', name: 'Aloo Gobi', cals: 98, p: 2.4, c: 14, f: 3.8, fib: 3.2, na: 260, defaultG: 150, costPer100: 6 },
    { id: 'spinach', name: 'Palak / Spinach (Cooked)', cals: 41, p: 3, c: 4, f: 1.5, fib: 2.5, na: 120, defaultG: 100, costPer100: 6 },
    { id: 'broccoli', name: 'Steamed Broccoli', cals: 35, p: 2.4, c: 7.2, f: 0.4, fib: 3.3, na: 41, defaultG: 100, costPer100: 12 },
    { id: 'cucumber', name: 'Cucumber / Salad', cals: 15, p: 0.7, c: 3.6, f: 0.1, fib: 0.5, na: 2, defaultG: 150, costPer100: 4 },
    { id: 'tomato', name: 'Tomato', cals: 18, p: 0.9, c: 3.9, f: 0.2, fib: 1.2, na: 5, defaultG: 100, costPer100: 4 },
    { id: 'carrot', name: 'Carrot (Gajar)', cals: 41, p: 0.9, c: 9.6, f: 0.2, fib: 2.8, na: 69, defaultG: 100, costPer100: 5 },
    { id: 'beetroot', name: 'Beetroot (Chukandar)', cals: 43, p: 1.6, c: 9.6, f: 0.2, fib: 2.8, na: 78, defaultG: 100, costPer100: 5 },
    { id: 'sweet_potato', name: 'Boiled Sweet Potato', cals: 86, p: 1.6, c: 20, f: 0.1, fib: 3, na: 55, defaultG: 200, costPer100: 6 },
    { id: 'potato', name: 'Boiled Potato', cals: 87, p: 1.9, c: 20, f: 0.1, fib: 1.8, na: 5, defaultG: 200, costPer100: 3 },
    { id: 'sweet_corn', name: 'Boiled Sweet Corn', cals: 96, p: 3.4, c: 21, f: 1.5, fib: 2.4, na: 15, defaultG: 100, costPer100: 10 },
    { id: 'peas', name: 'Green Peas (Matar)', cals: 81, p: 5.4, c: 14.5, f: 0.4, fib: 5.7, na: 5, defaultG: 100, costPer100: 9 },
    { id: 'ghee', name: 'Desi Ghee', cals: 900, p: 0, c: 0, f: 100, fib: 0, na: 0, defaultG: 5, unitName: 'tsp', unitG: 5, defaultUnits: 2, costPer100: 75 },
    { id: 'butter', name: 'Butter', cals: 717, p: 0.9, c: 0.1, f: 81, fib: 0, na: 643, defaultG: 10, unitName: 'tbsp', unitG: 10, defaultUnits: 1, costPer100: 55 },
    { id: 'olive_oil', name: 'Olive / Mustard Oil', cals: 884, p: 0, c: 0, f: 100, fib: 0, na: 0, defaultG: 10, unitName: 'tbsp', unitG: 14, defaultUnits: 1, costPer100: 45 },
    { id: 'coconut_water', name: 'Coconut Water', cals: 19, p: 0.7, c: 3.7, f: 0.2, fib: 1.1, na: 105, defaultG: 250, unitName: 'glass', unitG: 250, defaultUnits: 1, costPer100: 16 },
    { id: 'chaas', name: 'Buttermilk (Chaas)', cals: 40, p: 3.1, c: 4.8, f: 0.9, fib: 0, na: 120, defaultG: 250, unitName: 'glass', unitG: 250, defaultUnits: 1, costPer100: 3 },
    { id: 'lassi_sweet', name: 'Sweet Lassi', cals: 105, p: 3.2, c: 16, f: 3.1, fib: 0, na: 42, defaultG: 250, unitName: 'glass', unitG: 250, defaultUnits: 1, costPer100: 8 },
    { id: 'greek_yogurt', name: 'Greek Yogurt (Plain)', cals: 97, p: 9.0, c: 3.6, f: 5.0, fib: 0, na: 36, defaultG: 100, costPer100: 35 },
    { id: 'brown_bread', name: 'Whole Wheat Bread', cals: 247, p: 12, c: 41, f: 3.4, fib: 7, na: 400, defaultG: 30, unitName: 'slice', unitG: 30, defaultUnits: 2, costPer100: 12 },
    { id: 'white_bread', name: 'White Bread', cals: 265, p: 9, c: 49, f: 3.2, fib: 2.7, na: 490, defaultG: 28, unitName: 'slice', unitG: 28, defaultUnits: 2, costPer100: 8 },
    { id: 'jaggery', name: 'Jaggery (Gur)', cals: 383, p: 0.4, c: 98, f: 0.1, fib: 0, na: 20, defaultG: 15, costPer100: 8 },
    { id: 'honey', name: 'Raw Honey', cals: 304, p: 0.3, c: 82.4, f: 0, fib: 0.2, na: 4, defaultG: 15, unitName: 'tbsp', unitG: 20, defaultUnits: 1, costPer100: 45 },
    { id: 'dark_choc', name: 'Dark Chocolate (70%)', cals: 598, p: 7.8, c: 46, f: 42.6, fib: 10.9, na: 20, defaultG: 20, costPer100: 90 },
    { id: 'coffee_black', name: 'Black Coffee (No Sugar)', cals: 2, p: 0.1, c: 0, f: 0, fib: 0, na: 2, defaultG: 200, unitName: 'cup', unitG: 200, defaultUnits: 1, costPer100: 2 },
    { id: 'chai', name: 'Milk Chai (Light Sugar)', cals: 52, p: 1.6, c: 7.5, f: 1.7, fib: 0, na: 22, defaultG: 150, unitName: 'cup', unitG: 150, defaultUnits: 1, costPer100: 5 },
    { id: 'murmura', name: 'Murmura / Puffed Rice', cals: 402, p: 7, c: 89, f: 0.5, fib: 2, na: 25, defaultG: 30, costPer100: 8 },
    { id: 'quinoa', name: 'Cooked Quinoa', cals: 120, p: 4.4, c: 21.3, f: 1.9, fib: 2.8, na: 7, defaultG: 180, unitName: 'bowl', unitG: 180, defaultUnits: 1, costPer100: 22 },
    { id: 'pav_bhaji', name: 'Pav Bhaji (Home)', cals: 165, p: 4.2, c: 24, f: 6.0, fib: 3.5, na: 360, defaultG: 250, costPer100: 14 },
    { id: 'chole_bhature', name: 'Chole Bhature (Street)', cals: 280, p: 7.2, c: 34, f: 12.8, fib: 4.0, na: 420, defaultG: 250, costPer100: 20 },
    { id: 'samosa', name: 'Samosa (1 piece)', cals: 308, p: 5.0, c: 32, f: 18, fib: 3.0, na: 390, defaultG: 85, unitName: 'piece', unitG: 85, defaultUnits: 1, costPer100: 18 },
    { id: 'maggi', name: 'Instant Noodles (Dry)', cals: 427, p: 8.5, c: 63.5, f: 15.7, fib: 2.8, na: 1200, defaultG: 70, unitName: 'pack', unitG: 70, defaultUnits: 1, costPer100: 20 },
    // 60+ Universal MyFitnessPal Staples
    { id: 'ww_pasta', name: 'Whole Wheat Pasta (Cooked)', cals: 124, p: 5.3, c: 26.5, f: 0.5, fib: 4.5, na: 3, defaultG: 180 },
    { id: 'white_pasta', name: 'White Pasta (Cooked)', cals: 158, p: 5.8, c: 30.9, f: 0.9, fib: 1.8, na: 1, defaultG: 180 },
    { id: 'bagel', name: 'Plain Bagel', cals: 257, p: 10, c: 50, f: 1.6, fib: 2.3, na: 430, defaultG: 95, unitName: 'piece', unitG: 95, defaultUnits: 1 },
    { id: 'tortilla', name: 'Tortilla / Wrap (Whole Wheat)', cals: 280, p: 8, c: 48, f: 6, fib: 4, na: 520, defaultG: 60, unitName: 'wrap', unitG: 60, defaultUnits: 1 },
    { id: 'scrambled_eggs', name: 'Scrambled Eggs', cals: 149, p: 10, c: 1.6, f: 11, fib: 0, na: 145, defaultG: 120 },
    { id: 'fried_egg', name: 'Fried Egg', cals: 196, p: 13.6, c: 0.8, f: 14.8, fib: 0, na: 207, defaultG: 46, unitName: 'piece', unitG: 46, defaultUnits: 2 },
    { id: 'egg_salad', name: 'Egg Salad', cals: 220, p: 9, c: 2, f: 19, fib: 0.3, na: 310, defaultG: 100 },
    { id: 'grilled_salmon', name: 'Grilled Salmon', cals: 206, p: 22, c: 0, f: 12.4, fib: 0, na: 59, defaultG: 150 },
    { id: 'prawns', name: 'Prawns / Shrimp (Cooked)', cals: 99, p: 24, c: 0.2, f: 0.3, fib: 0, na: 111, defaultG: 150 },
    { id: 'turkey_breast', name: 'Turkey Breast (Cooked)', cals: 135, p: 30, c: 0, f: 1, fib: 0, na: 95, defaultG: 150 },
    { id: 'lean_beef', name: 'Lean Ground Beef (90/10)', cals: 217, p: 26, c: 0, f: 12, fib: 0, na: 66, defaultG: 150 },
    { id: 'mutton_curry', name: 'Mutton Curry', cals: 210, p: 19, c: 5, f: 13, fib: 1, na: 340, defaultG: 200 },
    { id: 'cottage_cheese', name: 'Cottage Cheese (Low Fat)', cals: 82, p: 11, c: 4.3, f: 2.3, fib: 0, na: 364, defaultG: 150 },
    { id: 'cheddar_cheese', name: 'Cheddar Cheese', cals: 403, p: 25, c: 1.3, f: 33, fib: 0, na: 621, defaultG: 30 },
    { id: 'mozzarella', name: 'Mozzarella Cheese', cals: 280, p: 28, c: 3.1, f: 17, fib: 0, na: 627, defaultG: 30 },
    { id: 'soy_milk', name: 'Soy Milk (Unsweetened)', cals: 33, p: 3.3, c: 1.2, f: 1.8, fib: 0.6, na: 38, defaultG: 250, unitName: 'glass', unitG: 250, defaultUnits: 1 },
    { id: 'almond_milk', name: 'Almond Milk (Unsweetened)', cals: 15, p: 0.6, c: 0.3, f: 1.2, fib: 0.2, na: 65, defaultG: 250, unitName: 'glass', unitG: 250, defaultUnits: 1 },
    { id: 'oat_milk', name: 'Oat Milk', cals: 48, p: 1, c: 7, f: 1.5, fib: 0.8, na: 40, defaultG: 250, unitName: 'glass', unitG: 250, defaultUnits: 1 },
    { id: 'protein_bar', name: 'Protein Bar (Standard)', cals: 360, p: 33, c: 38, f: 10, fib: 8, na: 280, defaultG: 60, unitName: 'bar', unitG: 60, defaultUnits: 1 },
    { id: 'granola', name: 'Granola', cals: 471, p: 10, c: 64, f: 20, fib: 7, na: 24, defaultG: 50 },
    { id: 'cornflakes', name: 'Cornflakes', cals: 357, p: 7.5, c: 84, f: 0.4, fib: 3, na: 720, defaultG: 40 },
    { id: 'muesli', name: 'Muesli (Unsweetened)', cals: 365, p: 10, c: 66, f: 6, fib: 8, na: 45, defaultG: 60 },
    { id: 'pb_sandwich', name: 'Peanut Butter Sandwich', cals: 325, p: 12, c: 36, f: 15, fib: 4.5, na: 320, defaultG: 90, unitName: 'sandwich', unitG: 90, defaultUnits: 1 },
    { id: 'hummus', name: 'Hummus', cals: 166, p: 7.9, c: 14.3, f: 9.6, fib: 6, na: 379, defaultG: 50 },
    { id: 'avocado', name: 'Avocado', cals: 160, p: 2, c: 8.5, f: 14.7, fib: 6.7, na: 7, defaultG: 100 },
    { id: 'mixed_berries', name: 'Mixed Berries', cals: 45, p: 0.9, c: 11, f: 0.3, fib: 3.5, na: 1, defaultG: 100 },
    { id: 'grapes', name: 'Grapes', cals: 69, p: 0.7, c: 18.1, f: 0.2, fib: 0.9, na: 2, defaultG: 100 },
    { id: 'pineapple', name: 'Pineapple', cals: 50, p: 0.5, c: 13.1, f: 0.1, fib: 1.4, na: 1, defaultG: 150 },
    { id: 'mango_shake', name: 'Mango Shake', cals: 95, p: 2.8, c: 16, f: 2.3, fib: 0.8, na: 38, defaultG: 300, unitName: 'glass', unitG: 300, defaultUnits: 1 },
    { id: 'cold_coffee', name: 'Cold Coffee', cals: 80, p: 2.5, c: 12, f: 2.5, fib: 0, na: 45, defaultG: 300, unitName: 'glass', unitG: 300, defaultUnits: 1 },
    { id: 'ors_electrolytes', name: 'Electrolytes / ORS Drink', cals: 20, p: 0, c: 5, f: 0, fib: 0, na: 220, defaultG: 250, unitName: 'glass', unitG: 250, defaultUnits: 1 },
    { id: 'trail_mix', name: 'Trail Mix', cals: 462, p: 13, c: 44, f: 29, fib: 5, na: 180, defaultG: 40 },
    { id: 'chicken_wrap', name: 'Grilled Chicken Wrap', cals: 215, p: 18, c: 22, f: 6, fib: 2.5, na: 420, defaultG: 180, unitName: 'wrap', unitG: 180, defaultUnits: 1 },
    { id: 'tuna_sandwich', name: 'Tuna Sandwich', cals: 230, p: 17, c: 25, f: 6.5, fib: 2.2, na: 480, defaultG: 150, unitName: 'sandwich', unitG: 150, defaultUnits: 1 },
    { id: 'egg_muffin', name: 'Egg & Cheese Muffin', cals: 245, p: 14, c: 22, f: 11, fib: 1.5, na: 510, defaultG: 130, unitName: 'piece', unitG: 130, defaultUnits: 1 },
    { id: 'french_toast', name: 'French Toast', cals: 229, p: 7.7, c: 25, f: 11, fib: 1.3, na: 320, defaultG: 100 },
    { id: 'pancakes', name: 'Pancakes (Plain)', cals: 227, p: 6.4, c: 28, f: 9.7, fib: 1.2, na: 439, defaultG: 100 },
    { id: 'waffles', name: 'Waffles', cals: 291, p: 7.9, c: 33, f: 14, fib: 1.7, na: 511, defaultG: 75, unitName: 'piece', unitG: 75, defaultUnits: 1 },
    { id: 'hash_browns', name: 'Hash Browns', cals: 265, p: 3, c: 32, f: 14, fib: 3, na: 460, defaultG: 100 },
    { id: 'roasted_turkey', name: 'Roasted Turkey Slices', cals: 104, p: 20, c: 2, f: 1.7, fib: 0, na: 680, defaultG: 60 },
    { id: 'steak_sirloin', name: 'Sirloin Steak (Grilled)', cals: 207, p: 27, c: 0, f: 10, fib: 0, na: 55, defaultG: 170 },
    { id: 'pork_chop', name: 'Pork Chop (Lean, Cooked)', cals: 196, p: 26, c: 0, f: 9.5, fib: 0, na: 62, defaultG: 150 },
    { id: 'grilled_chicken_salad', name: 'Grilled Chicken Salad', cals: 115, p: 14, c: 5, f: 4.5, fib: 2, na: 290, defaultG: 250 },
    { id: 'caesar_salad', name: 'Caesar Salad', cals: 185, p: 6, c: 8, f: 14, fib: 1.5, na: 440, defaultG: 200 },
    { id: 'burrito_bowl', name: 'Chicken Burrito Bowl', cals: 165, p: 13, c: 18, f: 4.5, fib: 3.2, na: 360, defaultG: 350 },
    { id: 'sushi_roll', name: 'Sushi Roll (Salmon/Rice)', cals: 145, p: 6, c: 24, f: 2.5, fib: 1, na: 380, defaultG: 150 },
    { id: 'ramen', name: 'Ramen Noodles (Cooked)', cals: 138, p: 4.5, c: 22, f: 3.5, fib: 1.2, na: 680, defaultG: 300 },
    { id: 'fried_rice', name: 'Egg Fried Rice', cals: 168, p: 5.5, c: 25, f: 5, fib: 1.2, na: 420, defaultG: 200 },
    { id: 'pizza_slice', name: 'Cheese Pizza Slice', cals: 266, p: 11, c: 33, f: 10, fib: 2.3, na: 598, defaultG: 107, unitName: 'slice', unitG: 107, defaultUnits: 1 },
    { id: 'burger_patty', name: 'Grilled Chicken Burger', cals: 215, p: 16, c: 22, f: 7, fib: 1.5, na: 460, defaultG: 160, unitName: 'burger', unitG: 160, defaultUnits: 1 },
    { id: 'mac_cheese', name: 'Mac & Cheese', cals: 164, p: 7, c: 19, f: 6.5, fib: 1, na: 430, defaultG: 200 },
    { id: 'mashed_potatoes', name: 'Mashed Potatoes', cals: 113, p: 2, c: 17, f: 4.2, fib: 1.5, na: 280, defaultG: 150 },
    { id: 'baked_beans', name: 'Baked Beans', cals: 105, p: 5.5, c: 19, f: 0.5, fib: 5, na: 380, defaultG: 150 },
    { id: 'lentil_soup', name: 'Lentil Soup', cals: 82, p: 5, c: 13, f: 1, fib: 4, na: 290, defaultG: 250 },
    { id: 'tomato_soup', name: 'Tomato Soup', cals: 45, p: 1, c: 8, f: 1, fib: 1.2, na: 310, defaultG: 250 },
    { id: 'protein_shake_rtd', name: 'Protein Shake (RTD)', cals: 65, p: 10, c: 2.5, f: 1.2, fib: 0.5, na: 120, defaultG: 300, unitName: 'bottle', unitG: 300, defaultUnits: 1 },
    { id: 'rice_cakes', name: 'Rice Cakes (Plain)', cals: 387, p: 8, c: 81, f: 2.8, fib: 4, na: 30, defaultG: 18, unitName: 'cake', unitG: 9, defaultUnits: 2 },
    { id: 'popcorn', name: 'Air-Popped Popcorn', cals: 387, p: 13, c: 78, f: 4.5, fib: 14.5, na: 8, defaultG: 30 },
    { id: 'pretzels', name: 'Pretzels', cals: 380, p: 10, c: 80, f: 3, fib: 3, na: 1240, defaultG: 30 },
    { id: 'green_tea', name: 'Green Tea (Unsweetened)', cals: 1, p: 0, c: 0, f: 0, fib: 0, na: 1, defaultG: 240, unitName: 'cup', unitG: 240, defaultUnits: 1 },
    { id: 'smoothie_berry', name: 'Berry Protein Smoothie', cals: 95, p: 9, c: 12, f: 1, fib: 2.5, na: 45, defaultG: 300, unitName: 'glass', unitG: 300, defaultUnits: 1 }
  ],

  LOOKMAXX_ITEMS: [
    { id: 'lm_posture', label: 'Posture & Chin-Tuck Reset', meta: '+PER', stat: 'PER', xp: 15 },
    { id: 'lm_oral', label: 'AM/PM Oral Hygiene', meta: '+PER', stat: 'PER', xp: 15 },
    { id: 'lm_scalp', label: 'Gentle Scalp Care', meta: '2–3×/wk', stat: 'PER', xp: 10 },
    { id: 'lm_cleanse', label: 'Cleanser + Moisturizer', meta: 'Skin', stat: 'PER', xp: 10 },
    { id: 'lm_spf', label: 'Broad-Spectrum SPF 50', meta: 'UV Guard', stat: 'PER', xp: 10 },
    { id: 'lm_lip', label: 'Lip Care & Nasal Breathing', meta: 'Daily', stat: 'PER', xp: 10 }
  ],

  ACHIEVEMENTS: [
    // Level & Rank
    { id: 'lv5_awakened', title: 'Awakened Hunter', desc: 'Reach Level 5', tier: 'Bronze', icon: '⚡', xp: 50, stat: 'STR', metric: 'level', target: 5 },
    { id: 'lv22_crank', title: 'C-Rank Guard', desc: 'Reach Level 22', tier: 'Silver', icon: '🛡️', xp: 120, stat: 'AGI', metric: 'level', target: 22 },
    { id: 'lv75_srank', title: 'S-Rank National Level', desc: 'Reach Level 75', tier: 'Gold', icon: '🔥', xp: 300, stat: 'STR', metric: 'level', target: 75 },
    { id: 'lv92_monarch', title: 'Shadow Monarch', desc: 'Reach Level 92', tier: 'Shadow Monarch', icon: '👑', xp: 500, stat: 'PER', metric: 'level', target: 92 },
    // Consistency Streaks
    { id: 'streak_3', title: '3-Day Spark', desc: 'Complete 3 days in a row', tier: 'Bronze', icon: '✨', xp: 40, stat: 'PER', metric: 'streak', target: 3 },
    { id: 'streak_7', title: '7-Day Iron Will', desc: 'Complete a 7-day streak', tier: 'Silver', icon: '⚔️', xp: 100, stat: 'PER', metric: 'streak', target: 7 },
    { id: 'streak_30', title: '30-Day Unbreakable', desc: 'Complete a 30-day streak', tier: 'Gold', icon: '💎', xp: 250, stat: 'PER', metric: 'streak', target: 30 },
    { id: 'streak_100', title: '100-Day Lock-In', desc: 'Complete a 100-day streak', tier: 'Shadow Monarch', icon: '🌑', xp: 600, stat: 'PER', metric: 'streak', target: 100 },
    // Nutrition & Protein
    { id: 'prot_160', title: '160g Protein Hit', desc: 'Hit 160g protein (1st time)', tier: 'Bronze', icon: '🥚', xp: 45, stat: 'VIT', metric: 'proteinToday', target: 160 },
    { id: 'prot_streak_7', title: '7-Day Protein Streak', desc: 'Hit 160g protein 7 days', tier: 'Silver', icon: '💪', xp: 140, stat: 'VIT', metric: 'proteinStreak', target: 7 },
    { id: 'budget_chef', title: 'Budget Chef', desc: 'Load the ₹120 Protein Pack', tier: 'Bronze', icon: '🥘', xp: 35, stat: 'VIT', metric: 'budgetPacks', target: 1 },
    { id: 'hydro_king', title: 'Hydration King', desc: 'Hit 3.5L water for 7 days', tier: 'Gold', icon: '💧', xp: 150, stat: 'VIT', metric: 'waterStreak', target: 7 },
    // Vertical Jump & Speed
    { id: 'vert_65', title: '65cm Rim Grazer', desc: 'Log 65cm+ vertical jump', tier: 'Bronze', icon: '🏀', xp: 60, stat: 'AGI', metric: 'peakJump', target: 65 },
    { id: 'vert_75', title: '75cm Above The Rim', desc: 'Log 75cm+ vertical jump', tier: 'Silver', icon: '🚀', xp: 150, stat: 'AGI', metric: 'peakJump', target: 75 },
    { id: 'vert_82', title: '82cm NBA Guard Target', desc: 'Log 82cm+ vertical jump', tier: 'Gold', icon: '🦅', xp: 320, stat: 'AGI', metric: 'peakJump', target: 82 },
    { id: 'dash_sub12', title: 'Sub-12.0s 100m Dash', desc: 'Run 100m under 12.00s', tier: 'Shadow Monarch', icon: '⚡', xp: 400, stat: 'AGI', metric: 'sub12Dash', target: 1 },
    // Court & Study
    { id: 'makes_100', title: '100 Makes Club', desc: 'Make 100 tracked shots', tier: 'Silver', icon: '🎯', xp: 120, stat: 'AGI', metric: 'totalMakes', target: 100 },
    { id: 'sniper_3pt', title: '50% 3PT Sniper', desc: '50%+ on 10+ 3PT attempts', tier: 'Gold', icon: '🔫', xp: 200, stat: 'AGI', metric: 'sniper3pt', target: 1 },
    { id: 'study_55', title: '5.5h Deep Study Master', desc: 'Log 330m+ focused study', tier: 'Silver', icon: '📚', xp: 130, stat: 'INT', metric: 'studyMinsToday', target: 330 },
    { id: 'cam_clip_1', title: 'Film Room Ready', desc: 'Record 1 HUD camera clip', tier: 'Bronze', icon: '🎥', xp: 50, stat: 'INT', metric: 'recordedClips', target: 1 }
  ]
};
