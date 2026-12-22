# Suku Kata Ria: server lawan dalam talian

Folder ini mengandungi permainan penuh dan server bilik lawan untuk Cloudflare Workers.

## Cara pasang

1. Pasang Node.js, kemudian buka terminal dalam folder ini.
2. Log masuk: `npx wrangler login`
3. Hantar: `npx wrangler deploy`
4. Wrangler memaparkan alamat permainan. Sesiapa yang membuka alamat itu boleh mencipta atau masuk bilik.

Untuk alamat sendiri, buka Worker `suku-kata-ria` dalam papan pemuka Cloudflare dan tambah Custom Domain, contohnya `sukukata.ktlabs.my`.

## Cara bilik berfungsi

- Kod 5 angka, 2 hingga 6 pemain, 8 perkataan setiap pusingan.
- Bilik dipadam apabila tuan bilik keluar, semua pemain keluar, atau selepas 2 jam.
- Server tidak menerima nama pemain. Setiap pemain diberi nama haiwan, dan kemajuan dipegang semasa bilik masih hidup sahaja.
- Kemajuan disemak satu perkataan pada satu masa, tetapi masa tamat dihantar oleh telefon pemain.

## Untuk aplikasi Android

Tukar `window.SERVER=location.origin` dalam `public/index.html` kepada alamat server penuh, contohnya `window.SERVER='https://sukukata.ktlabs.my'`.

## Had versi ini

Skor dan papan skor pada versi server disimpan dalam peranti sahaja.
