# Breathe — Guided Breathing

A calm, installable breathing app with sound guidance. Pick a technique, set the pace and length, and follow the glowing orb and the sound cues.

## Techniques
| Technique | Pattern (default) | Good for |
|---|---|---|
| **Box Breathing** | In 4 · Hold 4 · Out 4 · Hold 4 | Stress, focus |
| **4-7-8** | In 4 · Hold 7 · Out 8, 4 rounds | Winding down for sleep |
| **Belly (Diaphragmatic)** | In 4 · Out 6 | Everyday stress, deep breathing |
| **Pursed-Lip** | In 2 · Out 4+ | Shortness of breath, slowing fast breathing |
| **Alternate Nostril** (Nadi Shodhana / Anulom Vilom) | Left in · Right out · Right in · Left out | Calm focus |
| **Humming Bee** (Bhramari) | In 4 · Hum 8 | Quieting the mind |
| **Resonant** | 4.5–7 breaths/min (default 5.5) | Steadying heart rhythm, HRV |

Every pattern is adjustable (count length, inhale/exhale, pace), and session length is set in minutes (or rounds for 4-7-8).

## Sound & guidance
All sound is generated in the browser (Web Audio), so there are no audio files and it works offline.
- **Bell cues:** rising two-note bell = breathe in, falling bell = breathe out, soft single ping = hold.
- **Voice guide:** spoken "Breathe in / Hold / Breathe out" (uses the device's speech voices).
- **Breath sound:** soft airflow that swells on the inhale and fades on the exhale. For Humming Bee it's a low hum to hum along with. For Alternate Nostril it pans to the left or right side.
- **Count ticks**, **vibration** (phones), **background** (soft drone, ocean, rain) and **volume**.

During a session: the orb grows as you breathe in and shrinks as you breathe out, the ring shows the current phase, and Box Breathing has a dot tracing the square. Press **Space** to pause and **Esc** to end. The screen stays awake while a session runs.

Sessions are saved in the browser (day streak, minutes today and all time, and an optional "how do you feel" rating).

## Run locally
```bash
cd Breathing_app
python3 -m http.server 8080
# open http://localhost:8080
```
Opening `index.html` directly works too (offline install needs http/https). Deploy anywhere that serves static files, for example GitHub Pages.

> Breathe gently. If you feel dizzy or uncomfortable, stop and breathe normally. This app does not replace medical care.
