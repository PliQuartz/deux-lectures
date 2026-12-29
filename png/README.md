# PNG · Le pixel du milieu / The middle pixel

[Français](#fr) · [English](#en)

## Pixels

| PNG | 1 | 2 | 3 |
| --- | --- | --- | --- |
| [N](N.png) | `04 00` | `03 FF` | `05 05` |
| [S](S.png) | `03 FF` | `04 00` | `05 05` |

## FR

**Quel profil atteint au moins 1 024 au centre ?** [N, S](#pixels), les deux ou aucun ? Ce capteur fictif donne trois gris sur 16 bits. Lisez chaque paire hexadécimale décompressée comme `256 × premier octet + second octet` (`FF` vaut 255).

Le raccourci `arrondi(gris / 257) × 257` restitue la référence de droite (1 285). Change-t-il votre sélection ? En RGBA 16 bits par composante, à 8 octets du début, lisez-vous `data[4]` ou `data[8]` ?

## EN

**Which scan measures at least 1,024 in the middle?** [N, S](#pixels), both or neither? This simulated sensor records three 16-bit gray levels. Read each hex pair from the decompressed row as `256 × first byte + second byte` (`FF` is 255).

The shortcut `round(gray / 257) × 257` recovers the rightmost reference (1,285). Does it change your selection? At byte offset 8 in a 16-bit-per-channel RGBA view, do you read `data[4]` or `data[8]`?

## Essai · Try it

Notez vos choix. / Write down your choices.

Node.js 24 · `pngjs@7.0.0` déjà disponible / already available · depuis ce dossier / from this folder

```sh
node essai.cjs
```

<details>
<summary>Vérifier ses choix · Check your answers</summary>

**S** · `PNG.sync.read(buffer, { skipRescale: true })`

| PNG | `Buffer` (8 bits) | × 257 | `Uint16Array` (16 bits) |
| --- | --- | --- | --- |
| N | 4 4 5 | 1028 1028 1285 | 1024 **1023** 1285 |
| S | 4 4 5 | 1028 1028 1285 | 1023 **1024** 1285 |

**FR** · `depth` reste à 16. Par défaut, pngjs divise les gris par 257 et arrondit. Les deux centres donnent 4. Multiplier par 257 fait alors accepter N à tort.

**EN** · `depth` stays at 16. By default pngjs divides by 257 and rounds. Both middle pixels give 4. Scaling back to 1,028 wrongly accepts N.

| RGBA | Indices R · R indices | Octets · Byte offsets |
| --- | --- | --- |
| 8 bits · 12 octets / bytes | 0, **4**, 8 | 0, **4**, 8 |
| 16 bits · 24 octets / bytes | 0, **4**, 8 | 0, **8**, 16 |

**FR** · Quatre éléments par pixel. `data[4]` donne le deuxième gris, `data[8]` le troisième. Comptez `indice × data.BYTES_PER_ELEMENT` octets depuis le début de la vue. Le test relit ces octets dans l’ordre de la machine. Sur une machine petit-boutiste, le centre de S s’écrit `00 04` en mémoire.

**EN** · Four elements per pixel. `data[4]` gives the second gray level, `data[8]` the third. Count `index × data.BYTES_PER_ELEMENT` bytes from the start of the view. The test reads them back in native order. On little-endian machines S has `00 04` in memory at the center.

**[T](T.png) · Limite / Limit** — T reprend S avec 1 024 transparent (`tRNS`). Même avec l’option, le centre donne RGBA (0, 0, 0, 0). On exclut cette mesure. / T repeats S with 1,024 marked transparent (`tRNS`). Even with the option the center gives RGBA (0, 0, 0, 0). We exclude this sample.

[PNG · W3C](https://www.w3.org/TR/png-3/) · [pngjs · #186](https://github.com/pngjs/pngjs/pull/186) · [Node.js · byteOffset](https://nodejs.org/api/buffer.html#bufbyteoffset)

</details>

[Le test](essai.cjs) vérifie chaque ligne sans pngjs avant les deux lectures. Hors ligne, sans écriture. / [The test](essai.cjs) verifies each row independently of pngjs before both reads. Offline, no file writes.

PliQuartz · Données fictives / Synthetic data
