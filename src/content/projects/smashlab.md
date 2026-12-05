---
title: SmashLab
tagline: math modelling + fullstack
description: A browser-based tool that measures badminton smash speed from an ordinary phone video, using a drag model for shuttlecock flight.
year: '2025–2026'
featured: true
order: 10
stack:
  - JavaScript
  - Spring Boot
  - Java
  - SQLite
  - PostgreSQL
# Rendered beside the title on the project page, in order.
links:
  - { label: 'try it', href: 'https://yuepeicheng.github.io/SmashLab/' }
  - { label: 'github', href: 'https://github.com/yuepeicheng/SmashLab' }
  - {
      label: 'research paper',
      href: 'https://github.com/yuepeicheng/SmashLab/blob/main/Modeling-of-Badminton-Smashes-Yue.pdf',
    }
---

Measure your badminton smash speed from an ordinary phone video. No speed gun, no
high-speed camera.

## how it works

A shuttlecock loses speed fast, so fitting a parabola gives a badly wrong answer.
Assuming horizontal velocity decays exponentially with distance and integrating
gives:

```text
v₀ = (e^(kₓ · x) − 1) / (kₓ · t · cos θ)
```

- `x` — distance travelled, from the court reference
- `t` — time from contact to landing, from the video slider
- `θ` — launch angle below horizontal, from the angle tool
- `kₓ` — drag constant, 0.203 m⁻¹

Derived in
[my own research paper](https://github.com/yuepeicheng/SmashLab/blob/main/Modeling-of-Badminton-Smashes-Yue.pdf).
Constants and their sources are in
[CONSTANTS.md](https://github.com/yuepeicheng/SmashLab/blob/main/CONSTANTS.md).

## features

- Frame-by-frame video timing, with the clip's frame rate detected automatically
  — timing a 120 fps slow-motion clip as 30 fps would make every result wrong by
  4×
- Angle measurement on a frozen frame
- Court reference for estimating distance
- Progression chart and a leaderboard
- Works without an account; results save locally and transfer when you sign in

## accuracy

Not yet validated against a known-speed reference, so there is no accuracy figure
to quote. Error in `t` dominates: a 0.01 s error in a 0.5 s flight is roughly 10%
in the result.

## stack

Plain HTML, CSS and JavaScript with no build step, served from GitHub Pages. A
Spring Boot 3.2 / Java 17 API on Render, using JdbcTemplate rather than JPA.
SQLite locally, PostgreSQL on Neon in production.

<!--
  INTERACTIVE SIMULATION — insertion point.

  A small trajectory simulator would fit here: adjust launch speed and angle, see
  the modelled flight path, compare it against a measured one.

  To add it:
    1. `npm i @astrojs/mdx` and add the integration in astro.config.mjs.
    2. Rename this file to .md -> .mdx and widen the glob pattern in
       src/content.config.ts to '**/*.{md,mdx}'. No schema or route change.
    3. Build the simulator as a self-contained component and mount it here with
       `client:visible`, so the JavaScript only loads for readers who scroll to
       it and the rest of the site stays static.

  Keeping it a comment for now means the page ships with no placeholder widget
  and no unused JavaScript.
-->
