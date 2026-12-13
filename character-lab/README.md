# Fahd Character Lab

This folder is an isolated character-development workspace on the `character-lab` branch. It does not change the published game.

## Current character brief

- Fahd is a 17-year-old Saudi young man from Al-Qassim.
- Temperament: usually quiet; playful and spontaneous with people he trusts; likes games and values friendships; finds it difficult to express feelings and often goes quiet instead of confronting.
- The exact face, hairstyle, skin tone, body proportions, and outfit are **not approved yet**. Do not invent them as final design decisions.

## Technical direction

- Three.js runtime.
- The human appearance must come from a proper rigged humanoid GLB/GLTF asset, not primitive box/capsule geometry.
- The model should include a humanoid skeleton, facial morph targets (ideally ARKit-compatible), and animation clips.
- Recommended animation clip names: `Idle`, `Breathing`, `Walk`, `Turn`, `Sit`, `Phone`, `GameController`, `Listen`, `Talk`, `Nervous`.
- Place the approved model at `character-lab/assets/fahd.glb`.

## Runtime

`fahd.js` loads the GLB, enables shadows, prepares animation actions, supports head gaze, facial expressions, and simple mouth movement.

The character is not considered complete until the actual GLB model is added and tested in a browser. This folder is deliberately separate from the Pages release branch.
