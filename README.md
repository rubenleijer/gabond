# Gabond

Digital version av kortspelet **Gabond** — 104 kort (2 kompletta lekar), 3–8 spelare **online**. En spelare per enhet (telefon, surfplatta eller dator).

## Kom igång

### 1. Installera Node.js

Du behöver Node.js (version 18 eller senare).

### 2. Installera och starta

```bash
cd ~/Projects/gabond
npm install
npm run dev
```

Öppna **http://localhost:5173** på varje spelares enhet (samma WiFi/nätverk för lokalt test).

Detta startar både:
- **Klient** (Vite) på port 5173
- **Server** (Socket.io) på port 3001

### 3. Spela online

1. En spelare **skapar rum** och får en rumkod (t.ex. `ABCDE`)
2. Dela koden med vännerna
3. Alla **går med** med sitt namn och rumkoden
4. Värden **startar** när minst 3 spelare är med
5. Varje spelare ser bara **sina egna kort** på sin enhet

### 4. Produktion

```bash
npm run build
npm start
```

Servern kör på port 3001 och serverar både API och det byggda spelet.

För att spela **över internet** behöver appen deployas. Se **[DEPLOY.md](./DEPLOY.md)** för steg-för-steg med GitHub och Render.

## Spelregler (kortfattat)

- **5 kort** delas ut till varje spelare i början av varje runda.
- Matcha **färg eller valör** mot översta kortet i högen.
- **Specialkort:** Kung (byter håll), 3 (skip), 8 (byt färg), 2 (+2, staplas)
- **Gabond** — summan på handen = översta kortets värde → lägg alla kort
- **Straffkort:** 1 kort vid misstag
- **Svårighetsgrader:** Enkel 4 s, Medel 3 s, Svår 2 s per drag
- Först till **500 poäng** förlorar

## Teknik

- React 19 + TypeScript + Vite
- Express + Socket.io (realtime multiplayer)
- Mobilvänligt gränssnitt

## Projektstruktur

```
src/           React-klient
server/        Socket.io-server och rumshantering
src/game/      Delad spelmotor (regler, kortlek)
```
