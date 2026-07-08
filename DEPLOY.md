# Deploya Gabond — GitHub + Render

Spelet behöver en publik server så att spelare kan ansluta över internet. Render hostar appen gratis (med begränsningar), GitHub lagrar koden.

## Steg 1: Installera Git (engångs)

Git kräver **Xcode Command Line Tools** på Mac. Kör i Terminal:

```bash
xcode-select --install
```

Följ dialogrutan. När det är klart:

```bash
git --version
```

## Steg 2: Skapa GitHub-repo

1. Gå till [github.com/new](https://github.com/new)
2. Rep namn: **gabond** (eller valfritt)
3. Välj **Public** (krävs för gratis Render om du inte har betalplan)
4. **Skapa inte** README — projektet har redan en
5. Klicka **Create repository**

Koppla och pusha från Terminal:

```bash
cd ~/Projects/gabond
git init
git add .
git commit -m "Gabond — online kortspel med Socket.io"
git branch -M main
git remote add origin https://github.com/DITT-ANVÄNDARNAMN/gabond.git
git push -u origin main
```

Byt ut `DITT-ANVÄNDARNAMN` mot ditt GitHub-användarnamn.

> GitHub kan be om inloggning. Enklast: skapa en [Personal Access Token](https://github.com/settings/tokens) och använd den som lösenord vid push.

## Steg 3: Deploya på Render

1. Gå till [render.com](https://render.com) och skapa konto (logga in med GitHub)
2. Klicka **New +** → **Blueprint**
3. Anslut ditt **gabond**-repo från GitHub
4. Render läser `render.yaml` automatiskt och skapar tjänsten
5. Klicka **Apply** och vänta på deploy (2–5 min)

När deployen är klar får du en URL, t.ex.:

```
https://gabond.onrender.com
```

Dela den länken med dina vänner — fungerar på telefon och dator.

## Steg 4: Uppdatera efter ändringar

```bash
git add .
git commit -m "Beskrivning av ändringen"
git push
```

Render deployar om automatiskt vid varje push till `main`.

---

## Manuell Render-setup (utan Blueprint)

Om du föredrar att skapa tjänsten manuellt:

| Fält | Värde |
|------|-------|
| **Type** | Web Service |
| **Repository** | ditt gabond-repo |
| **Runtime** | Node |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `npm start` |
| **Environment** | `NODE_ENV` = `production` |

## Gratis Render — tänk på detta

- Tjänsten **sover** efter ~15 min utan trafik. Första besökaren väntar ~30 sek medan den startar.
- **WebSocket** (Socket.io) fungerar på Render free tier.
- För alltid-på: uppgradera till betald plan (~$7/mån).

## Felsökning

| Problem | Lösning |
|---------|---------|
| Deploy failar på build | Kolla Render-loggar; kör `npm run build` lokalt |
| Kan inte ansluta | Vänta tills health check är grön; prova ladda om |
| Socket.io kopplar inte | Se till att du öppnar Render-URL:en, inte localhost |
| Git push nekas | Kontrollera token/rättigheter till repot |

## Lokal produktionstest

Innan du pushar kan du testa produktionsläge lokalt:

```bash
npm run build
NODE_ENV=production npm start
```

Öppna http://localhost:3001 — samma beteende som på Render.
