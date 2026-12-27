# poke-dex

Pokédex đen trắng để bé tập đọc tiếng Anh, làm cho Kyocera KY-01L (e-paper 480×600).
HTML tĩnh, không cần JavaScript (trừ `test.html`). Repo không chứa ảnh: trang load ảnh từ PokeAPI/sprites.

## Đưa lên GitHub Pages
1. Tạo repo public tên `poke-dex`, đẩy toàn bộ thư mục này lên nhánh `main`.
2. Vào Settings > Pages > Deploy from a branch, chọn `main` và `/docs`, bấm Save.
3. Mở `https://<username>.github.io/poke-dex/test.html` trên KY-01L trước.

## Đọc khi không có mạng
Bật Wi-Fi, mở trang chủ, bấm Find > Save offline > Save all, chờ đến khi hiện "Saved". Chỉ trang `offline.html` cần JavaScript.

## Sửa hoặc thêm Pokémon
1. Thêm một mục vào `data/pokemon.json` với `id`, `name`, `story` (danh sách các câu).
2. `node add-facts.js` để tự điền hệ, chiều cao, cân nặng (cần mạng).
3. `node build.js` để tạo lại `docs/`. Đừng sửa tay trong `docs/`, vì nó bị xóa và tạo lại mỗi lần build.

Cần Node 18 trở lên, không cần cài thêm gói nào. Giao diện nằm ở `src/style.css`.

## Lưu ý
Unofficial fan project, made only to help children practise reading English. Non-commercial.

Pokémon and Pokémon character names are trademarks of Nintendo. Pokémon names and images © Nintendo, Creatures Inc. and GAME FREAK inc. This project is not affiliated with or endorsed by these companies or The Pokémon Company. Data and images come from [PokeAPI](https://pokeapi.co/).
