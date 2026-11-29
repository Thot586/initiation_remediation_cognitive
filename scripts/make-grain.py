"""Produit le grain de papier (src/assets/grain.png), intégré à la feuille de style par la construction.

Une petite tuile de points gris neutres, d'opacité très faible et aléatoire (0 à 9 %, environ 3 % en moyenne) :
la même tuile fonce à peine le papier clair et éclaircit à peine l'ardoise du thème sombre (grain de craie).
Une image fixe coûte bien moins cher à peindre qu'un filtre SVG de turbulence, partout (Safari et rendu logiciel
compris). L'opacité ne prend que quelques valeurs : le PNG reste petit. La graine est fixe : le fichier ne change
que si ce script change.

Usage (Pillow requis) : python3 scripts/make-grain.py, puis npm run build
"""
import os
import random

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TARGET = os.path.join(ROOT, "src", "assets", "grain.png")
SIZE = 96
LEVELS = (0, 0, 0, 0, 10, 16, 24)  # alpha sur 255 : surtout transparent, quelques points

rng = random.Random(1729)
tile = Image.new("LA", (SIZE, SIZE))
tile.putdata([(128, rng.choice(LEVELS)) for _ in range(SIZE * SIZE)])
tile.save(TARGET, optimize=True)
print(f"{TARGET}: {os.path.getsize(TARGET)} o")
