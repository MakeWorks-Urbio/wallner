"""Kontrola obsahu obou verzí webu (CS i DE). Spuštění: python3 tests/check.py"""
import re, sys
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent.parent
STRANKY = ["index", "o-mne", "diskografie", "fan-shop", "foto-video", "nove-album", "impressum", "datenschutz"]
VERZE = {"v1 cs": ROOT, "v1 de": ROOT / "de", "v2 cs": ROOT / "v2", "v2 de": ROOT / "v2/de"}

# co z původního webu musí být na které stránce
OBSAH = {
    "index": ["ver-srdci-svemu.mp3", "dM6K-M7xOkM", "iYzjIIlK6hk", "2zivA2TwS0Sp7vB337XYZ4", "3A24218dktAFLT6tv3QRw0", "hands-heart.jpg", "misc-f56c.png", "petra-wallner-pada-snih", 'id="kontakt"'],
    "o-mne": ["o-mne-bg.jpg", "o-mne-1.jpg", "o-mne-2.jpg", "petra-studio.jpg"],
    "diskografie": ["ver-srdci-svemu.mp3", "podzim.mp4", "dM6K-M7xOkM", "iYzjIIlK6hk", "46ULseagRKsTCov4YMrJoY", "6uhZTbA685qw51pZCVqPMs", "1CiHG6GUhY8T9MdoNEyZA7", "39FRiuw3GKbx03XNn1eitS", "artist/3hSNwswN0DSqYY1YiXmbQ2", "album-to-jsem-ja.jpg", "album-ver-srdci-svemu.jpg", "single-laska-se-vyplati.jpg"],
    "fan-shop": ["shop-1.jpg", "shop-2.png"] + [f"shop-{i}.jpg" for i in range(3, 11)] + ["logo-pw-fine-designs.svg"],
    "foto-video": ["foto-1.jpg", "foto-2.jpg", "foto-3.jpg", "petra-studio.jpg", "petra-video.jpg", "petra-song.jpg", "dM6K-M7xOkM", "0pJWRkC58MA"],
    "nove-album": ["album-ver-srdci-svemu.jpg", "album-slide-2.png", "album-slide-3.jpg", "190"],
}
TEXTY = {
    "cs": {"index": ["Touhu silnou", "Děkuji za odeslání"], "o-mne": ["nejbláznivější", "životní poselství", "Vaše Petra"], "fan-shop": ["550,- Kč", "350,- Kč", "Děkujeme za objednávku!"]},
    "de": {"index": ["Meine Sehnsucht", "Alle Rechte vorbehalten"], "o-mne": ["verrückteste", "Lebensbotschaft", "Ihre Petra"], "fan-shop": ["25,- Euro", "18,- Euro", "Vielen Dank für Ihre Bestellung!"]},
}

# opravené chyby a neplatné texty, které se nesmějí vrátit
NESMI = ["Wix", "Google Analytics", "Privacy Shield", "Preiss", "weiss", "lhre", "leh nehrne", "handgesegneten"]

chyby = []
for verze, slozka in VERZE.items():
    for s in STRANKY:
        soubor = slozka / f"{s}.html"
        html = soubor.read_text(encoding="utf8")
        text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html.replace("&nbsp;", " ")))
        for co in OBSAH.get(s, []):
            if co not in html:
                chyby.append(f"{verze}/{s}: chybí {co}")
        for co in TEXTY[verze[-2:]].get(s, []):
            if co not in text:
                chyby.append(f"{verze}/{s}: chybí text „{co}“")
        if "<use " in html:  # ikony z externího SVG se při otevření z disku nezobrazí
            chyby.append(f"{verze}/{s}: ikona přes <use>, vložit přímo")
        for co in NESMI:
            if co in text:
                chyby.append(f"{verze}/{s}: nesmí obsahovat „{co}“")
        for odkaz in re.findall(r'(?:href|src|poster)="([^"]+)"', html):
            if re.match(r"https?:|mailto:|data:", odkaz):
                continue
            cesta, _, kotva = odkaz.partition("#")
            cil = (slozka / unquote(cesta)) if cesta else soubor
            if not cil.exists():
                chyby.append(f"{verze}/{s}: neexistuje {odkaz}")
            elif kotva and cil.suffix in (".html", ".svg") and f'id="{kotva}"' not in cil.read_text(encoding="utf8"):
                chyby.append(f"{verze}/{s}: neexistuje kotva {odkaz}")

print("\n".join(chyby) or f"OK – {len(VERZE) * len(STRANKY)} stránek v pořádku")
sys.exit(bool(chyby))
