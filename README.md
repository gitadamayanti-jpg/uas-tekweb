&#x20;BeasiswaHub



Portal Informasi dan Rekomendasi Beasiswa bagi Mahasiswa Universitas Pendidikan Ganesha



BeasiswaHub merupakan platform yang dirancang untuk membantu mahasiswa Universitas Pendidikan Ganesha memperoleh informasi beasiswa secara terpusat, melakukan pencarian beasiswa, serta mendapatkan rekomendasi berdasarkan kriteria tertentu.



&#x20;Teknologi yang Digunakan



&#x20;Backend

\- Laravel 12

\- Laravel Sanctum

\- MySQL

\- REST API



&#x20;Frontend

\- React

\- Vite

\- Tailwind CSS v4

\- React Router

\- Axios

\- TanStack React Query

\- React Hot Toast



&#x20;Struktur Project



text

beasiswahub/

├── backend/

│   ├── app/

│   ├── config/

│   ├── database/

│   ├── routes/

│   ├── tests/

│   ├── .env.example

│   └── artisan

│

├── frontend/

│   ├── public/

│   ├── src/

│   ├── .env.example

│   └── package.json

│

├── .gitignore

└── README.md





&#x20;Persyaratan Instalasi



Pastikan perangkat sudah memiliki:

\- PHP 8.2 atau lebih baru

\- Composer

\- Node.js dan npm

\- MySQL

\- Git



&#x20;Cara Menjalankan Project



&#x20;1. Clone Repository



bash

git clone https://github.com/gitadamayanti-jpg/uas-tekweb.git

cd uas-tekweb/beasiswahub





&#x20;2. Instalasi Backend



Masuk ke folder backend:



bash

cd backend

composer install





Salin file konfigurasi:



Windows CMD:

cmd

copy .env.example .env





PowerShell:

powershell

Copy-Item .env.example .env





Buat application key:



bash

php artisan key:generate





&#x20;3. Konfigurasi Database



Buat database MySQL dengan nama:



text

beasiswahub





Sesuaikan konfigurasi database pada file backend/.env:



env

DB\_CONNECTION=mysql

DB\_HOST=127.0.0.1

DB\_PORT=3306

DB\_DATABASE=beasiswahub

DB\_USERNAME=root

DB\_PASSWORD=





Jalankan migrasi:



bash

php artisan migrate





&#x20;4. Menjalankan Backend



Dari folder backend:



bash

php artisan serve





Backend berjalan pada:



text

http://127.0.0.1:8000





&#x20;5. Instalasi Frontend



Buka terminal baru, kemudian masuk ke folder frontend:



bash

cd frontend

npm install





Salin konfigurasi frontend:



Windows CMD:

cmd

copy .env.example .env





PowerShell:

powershell

Copy-Item .env.example .env





Konfigurasi alamat API pada frontend/.env:



env

VITE\_API\_URL=http://127.0.0.1:8000/api





&#x20;6. Menjalankan Frontend



bash

npm run dev





Frontend berjalan pada:



text

http://localhost:5173





&#x20;Catatan Pengembangan



\- Backend dan frontend berada dalam satu repository.

\- Setiap anggota tim menggunakan database MySQL lokal masing-masing.

\- File .env tidak diunggah ke repository.

\- File .env.example digunakan sebagai template konfigurasi.

\- Perubahan kode dikerjakan melalui repository GitHub bersama.

\- Setiap anggota tim perlu menjalankan migrasi setelah melakukan clone atau menerima perubahan database terbaru.



&#x20;Repository



GitHub: https://github.com/gitadamayanti-jpg/uas-tekweb

