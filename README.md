# HomeForm

**A home workout app that builds your training plan for you.**
No gym, no account, no ads. Just open it and train.

👉 **Open the app: https://deichel-pixel.github.io/homeform/**

> The app is available in German, English and Spanish (switch in the profile).

## Features

- **Personal plan:** a few questions and a short fitness test set your level, goal, training days and workout length (5–60 min).
- **164 animated exercises:** every exercise is shown as a 3D figure you can rotate, with technique tips and the target muscles highlighted.
- **Uses what you have:** bodyweight, dumbbells (fixed or adjustable), pull-up bar, resistance bands, a box or a chair. For dumbbells the app works out the weight per exercise, including plate loading for adjustable ones.
- **Varied workouts:** warm-up, main part and cool-down. The main part rotates through five formats (split sets, circuit, many blocks, there-and-back, time pyramid), and warm-up and stretching are picked to match the day.
- **Flexible:** pick a different duration before you start, swap any exercise with one tap (tap again for the next alternative), or block days on which you can't train.
- **Adapts to you:** rate each workout as too easy or too hard and the app adjusts pace, weights and exercise difficulty. The fitness test is repeated every 4 weeks.
- **Workout player:** big animation, timer, countdown beeps (volume adjustable), vibration, and the screen stays on. Your music keeps playing.
- **Progress:** calendar, achievements, weekly goal, streak and your test results over time. An interrupted workout can be continued for up to 2 hours.
- **Your own workouts:** pick exercises, rounds and time, and run them as a circuit.
- **Quiet training:** leave out all jumping, always or just for today.
- **Exercise library:** filter by phase, equipment and muscle group.

## Install on your phone

HomeForm is a web app (PWA) and works offline once it is installed.

- **iPhone (Safari):** open the link → Share button → *Add to Home Screen*.
- **Android (Chrome):** open the link → menu ⋮ → *Install app* / *Add to Home screen*.

## Privacy

All data (profile, test results, workouts) stays **only on your device** in the browser's local storage. Nothing is sent to a server. You can save a backup file in your profile and load it again later.

## Tech

- Plain HTML, CSS and JavaScript (ES modules), with no framework and no build step
- Canvas 3D figures with inverse kinematics, rotation, SVG equipment and a close-up grip view for dumbbell exercises
- Service worker for offline use, hosted on GitHub Pages

## Disclaimer

HomeForm is not medical advice. If you have pain, injuries or health conditions, talk to a doctor before you start training. You exercise at your own risk.

## License

Copyright © 2026 deichel-pixel. **All rights reserved.**
You may view the code and use the hosted app for personal training. Copying, modifying or redistributing it is not permitted. See [LICENSE](LICENSE).
