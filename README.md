# Tenzies Dice Game

A polished Tenzies dice game built with React and Vite, optimized for fast deployment on Vercel.

## Features

- Responsive, modern UI with a premium game-card layout
- Dice hold mechanics with clear visual states
- Roll counter and locally saved best score
- Audio toggle and win celebration animation
- Production-ready Vite build with clean ESLint checks

## Tech Stack

- React 19
- Vite 7
- ESLint

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

The production output is generated in `dist/`.

## Deploy on Vercel

Import this repository into Vercel and use these settings if Vercel asks for them manually:

- Build Command: `npm run build`
- Output Directory: `dist`

## Project Structure

```text
src/
  App.jsx
  Die.jsx
  index.css
  main.jsx
public/
  logo.png
  music.mp3
```
