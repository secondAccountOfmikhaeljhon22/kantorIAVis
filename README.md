# KantorAI — frontend visual

Antarmuka 3D untuk melihat proses kerja AI sebagai kantor berhirarki. Frontend saja; seluruh animasi digerakkan event JSON.

## Menjalankan
```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # hasil di dist/index.html (satu berkas)
```

## Alur
Lobby -> klik komputer di meja depan -> personalisasi (workspace, lalu organisasi) -> kantor.

## Menyambungkan backend
Isi `.env` dengan `VITE_KANTOR_API=https://alamat-api/events`, lalu jalankan ulang.
Frontend meminta `GET {url}?after={idEventTerakhir}` setiap 2 detik dan menerima:

```json
{ "events": [ { "id": "101", "type": "task.assigned", "data": { "id": "t1", "agentId": "s-0-0", "title": "Buat halaman beranda" } } ] }
```

| type | data wajib | yang terlihat |
|---|---|---|
| `workspace.created` | name, owner (opsional: accent) | papan nama kantor |
| `division.created` | id, name (opsional: color) | area divisi |
| `agent.joined` | id, name, role, level (`direktur`/`manajer`/`staf`); divisionId bila bukan direktur; opsional reportsTo | agen masuk lewat pintu ke mejanya, garis hirarki |
| `agent.status` | agentId, status (`diam`/`bekerja`/`berpikir`/`melapor`/`istirahat`) | pose dan tujuan jalan |
| `agent.message` | agentId, text | balon ucapan |
| `task.assigned` | id, agentId, title (opsional: from) | berkas terbang dari atasan, agen mengetik |
| `task.progress` | taskId, progress 0-100 | persentase di label |
| `task.completed` | taskId | agen berjalan melapor ke atasan (kirim `agent.status: diam` agar kembali) |
| `workspace.reset` | - | kantor dikosongkan |

Batas tata letak saat ini: 1 direktur, 4 divisi, 1 manajer dan 4 staf per divisi.
Event yang tidak valid ditolak dan tercatat di tab Aktivitas tanpa mengubah kantor.

Data workspace disimpan di localStorage. Belum ada autentikasi maupun AI sungguhan.

## Struktur
- `src/data/` tipe, reducer event (`events.ts`), store, sambungan API, templat
- `src/scene/` lobby, kantor, karakter, kamera
- `src/ui/` halaman personalisasi dan panel

## Status
Tampilan dikunci pada 14 Desember 2026 (pratinjau versi 3: latar dinding kantor).
