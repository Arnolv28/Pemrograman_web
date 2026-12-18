// ======================================
// 1. DATA BUKU (SESUAI GAMBAR UPLOAD)
// ======================================

const buku = [
  {
    id: 1,
    nama: "Seni Mengatasi Kegagalan",
    penulis: "Pratiwi A.",
    kategori: "Pengembangan Diri",
    harga: 85000,
    gambar: "img/buku0.jpg",
  },
  {
    id: 2,
    nama: "Seporsi Mie Ayam Sebelum Mati",
    penulis: "Brian Khrisna",
    kategori: "Fiksi",
    harga: 95000,
    gambar: "img/buku1.jpg",
  },
  {
    id: 3,
    nama: "Laut Bercerita",
    penulis: "Leila S. Chudori",
    kategori: "Novel",
    harga: 115000,
    gambar: "img/buku2.jpg",
  },
  {
    id: 4,
    nama: "Berani Tidak Disukai",
    penulis: "Ichiro Kishimi & Fumitake Koga",
    kategori: "Pengembangan Diri",
    harga: 98000,
    gambar: "img/buku3.jpg",
  },
  {
    id: 5,
    nama: "Sang Pemimpi",
    penulis: "Andrea Hirata",
    kategori: "Novel",
    harga: 89000,
    gambar: "img/buku4.jpg",
  },
];

// ======================================
// 2. FORMAT RUPIAH & TOAST
// ======================================

function rupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(angka);
}

let toastTimer = null;

function tampilkanToast(pesan) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = pesan;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

// ======================================
// 3. LOCAL STORAGE: KERANJANG
// ======================================

function ambilKeranjang() {
  return JSON.parse(localStorage.getItem("keranjangBuku")) || [];
}

function simpanKeranjang(data) {
  localStorage.setItem("keranjangBuku", JSON.stringify(data));
  updateJumlahKeranjang();
}

function updateJumlahKeranjang() {
  const jumlah = ambilKeranjang().reduce((total, item) => total + item.qty, 0);
  document.querySelectorAll(".jumlahKeranjang").forEach((el) => {
    el.textContent = jumlah;
  });
}

// ======================================
// 4. LOCAL STORAGE: AUTENTIKASI LOGIN
// ======================================

const KUNCI_USERS = "bookspaceUsers";
const KUNCI_SESSION = "bookspaceUserAktif";

function ambilDaftarUser() {
  const tersimpan = JSON.parse(localStorage.getItem(KUNCI_USERS));
  if (tersimpan && tersimpan.length > 0) return tersimpan;

  // Akun demo bawaan agar bisa langsung dicoba
  const defaultUsers = [
    {
      nama: "Pengguna Demo",
      email: "user@bookspace.id",
      password: "123456",
    },
  ];
  localStorage.setItem(KUNCI_USERS, JSON.stringify(defaultUsers));
  return defaultUsers;
}

function ambilUserAktif() {
  return JSON.parse(localStorage.getItem(KUNCI_SESSION)) || null;
}

function simpanUserAktif(user) {
  if (user) {
    localStorage.setItem(KUNCI_SESSION, JSON.stringify(user));
  } else {
    localStorage.removeItem(KUNCI_SESSION);
  }
  renderNavAuth();
}

function renderNavAuth() {
  const area = document.getElementById("navAuth");
  if (!area) return;

  const user = ambilUserAktif();
  if (user) {
    const namaDepan = user.nama.split(" ")[0];
    area.innerHTML = `
      <a href="login.html" class="nav-user">Halo, ${namaDepan}</a>
      <button type="button" class="btn-nav-logout" id="btnLogoutNav">Keluar</button>
    `;
    const btnOut = document.getElementById("btnLogoutNav");
    if (btnOut) {
      btnOut.addEventListener("click", () => {
        simpanUserAktif(null);
        tampilkanToast("Anda telah keluar dari akun.");
        if (document.getElementById("authSection")) {
          renderHalamanLogin();
        }
      });
    }
  } else {
    const aktif = window.location.pathname.endsWith("login.html") ? "active" : "";
    area.innerHTML = `<a href="login.html" class="btn-nav-login ${aktif}">Masuk</a>`;
  }
}

// ======================================
// 5. KARTU & DAFTAR BUKU
// ======================================

function kartuBuku(item) {
  return `
    <div class="product-card">
      <div class="product-image-wrap">
        <img src="${item.gambar}" alt="${item.nama}">
      </div>
      <div class="product-body">
        <p class="category">${item.kategori}</p>
        <h3>${item.nama}</h3>
        <p class="author">${item.penulis}</p>
        <p class="price">${rupiah(item.harga)}</p>
        <button type="button" class="btn tambahBuku" data-id="${item.id}">
          Tambah ke Keranjang
        </button>
      </div>
    </div>
  `;
}

function tampilkanBuku(selector, data) {
  const target = document.querySelector(selector);
  if (!target) return;

  if (data.length === 0) {
    target.innerHTML = `
      <div class="empty" style="grid-column: 1 / -1;">
        <p>Buku yang kamu cari tidak ditemukan.</p>
      </div>
    `;
  } else {
    target.innerHTML = data.map(kartuBuku).join("");
  }

  const info = document.getElementById("jumlahHasil");
  if (info && selector === "#daftarBuku") {
    info.textContent = `Menampilkan ${data.length} dari ${buku.length} buku.`;
  }
}

function tambahBuku(id) {
  const keranjang = ambilKeranjang();
  const bukuDipilih = buku.find((item) => item.id === id);
  if (!bukuDipilih) return;

  const sudahAda = keranjang.find((item) => item.id === id);
  if (sudahAda) {
    sudahAda.qty += 1;
  } else {
    keranjang.push({ ...bukuDipilih, qty: 1 });
  }

  simpanKeranjang(keranjang);
  tampilkanToast(`"${bukuDipilih.nama}" ditambahkan ke keranjang!`);
}

// ======================================
// 6. KERANJANG & PEMBAYARAN
// ======================================

function tampilkanKeranjang() {
  const target = document.getElementById("isiKeranjang");
  if (!target) return;

  const keranjang = ambilKeranjang();
  if (keranjang.length === 0) {
    target.innerHTML = `
      <div class="empty">
        <p>Keranjang pembelian masih kosong.</p>
        <a href="buku.html" class="btn btn-secondary">Jelajahi Daftar Buku</a>
      </div>
    `;
    hitungPembayaran();
    return;
  }

  target.innerHTML = keranjang
    .map(
      (item) => `
      <div class="cart-item" data-id="${item.id}">
        <img src="${item.gambar}" alt="${item.nama}" class="cart-thumb">
        <div class="cart-info">
          <strong>${item.nama}</strong>
          <span class="cart-author">${item.penulis || ""}</span>
          <span class="cart-price">${rupiah(item.harga)}</span>
        </div>
        <input
          type="number"
          class="jumlahBuku"
          min="1"
          value="${item.qty}"
          aria-label="Jumlah ${item.nama}">
        <button type="button" class="remove hapusBuku">Hapus</button>
      </div>
    `
    )
    .join("");

  hitungPembayaran();
}

function hitungPembayaran() {
  const totalEl = document.getElementById("totalTransaksi");
  const diskonEl = document.getElementById("nilaiDiskon");
  const bayarEl = document.getElementById("totalBayar");
  if (!totalEl || !diskonEl || !bayarEl) return;

  const total = ambilKeranjang().reduce(
    (sum, item) => sum + item.harga * item.qty,
    0
  );
  const diskon = total >= 250000 ? total * 0.1 : 0;
  const totalBayar = total - diskon;

  totalEl.textContent = rupiah(total);
  diskonEl.textContent = rupiah(diskon);
  bayarEl.textContent = rupiah(totalBayar);
}

function setPesan(idEl, teks, tipe) {
  const el = document.getElementById(idEl);
  if (!el) return;
  el.textContent = teks;
  el.className = `alert show ${tipe === "success" ? "alert-success" : "alert-error"}`;
}

// ======================================
// 7. HALAMAN LOGIN & REGISTER
// ======================================

function renderHalamanLogin() {
  const authForms = document.getElementById("authForms");
  const profileView = document.getElementById("profileView");
  if (!authForms || !profileView) return;

  const user = ambilUserAktif();
  if (user) {
    authForms.style.display = "none";
    profileView.style.display = "block";

    const inisial = user.nama.trim().charAt(0).toUpperCase();
    document.getElementById("profileAvatar").textContent = inisial;
    document.getElementById("profileNama").textContent = user.nama;
    document.getElementById("profileEmail").textContent = user.email;
  } else {
    authForms.style.display = "block";
    profileView.style.display = "none";
  }
}

// ======================================
// 8. INISIALISASI EVENT
// ======================================

document.addEventListener("DOMContentLoaded", () => {
  updateJumlahKeranjang();
  renderNavAuth();

  // Beranda: tampilkan 3 buku unggulan
  if (document.querySelector("#bukuUnggulan")) {
    tampilkanBuku("#bukuUnggulan", buku.slice(0, 3));
  }

  // Katalog: tampilkan semua 5 buku
  if (document.querySelector("#daftarBuku")) {
    tampilkanBuku("#daftarBuku", buku);
  }

  // Keranjang: tampilkan isi + isi otomatis nama pembeli jika login
  if (document.querySelector("#isiKeranjang")) {
    tampilkanKeranjang();
    const user = ambilUserAktif();
    const namaInput = document.getElementById("namaPembeli");
    if (user && namaInput && !namaInput.value) {
      namaInput.value = user.nama;
    }
  }

  // Event delegasi tombol tambah, ubah qty, dan hapus
  document.addEventListener("click", (e) => {
    const btnTambah = e.target.closest(".tambahBuku");
    if (btnTambah) {
      tambahBuku(Number(btnTambah.dataset.id));
      return;
    }

    const btnHapus = e.target.closest(".hapusBuku");
    if (btnHapus) {
      const id = Number(btnHapus.closest(".cart-item").dataset.id);
      const baru = ambilKeranjang().filter((item) => item.id !== id);
      simpanKeranjang(baru);
      tampilkanKeranjang();
      tampilkanToast("Buku dihapus dari keranjang.");
    }
  });

  document.addEventListener("change", (e) => {
    if (!e.target.classList.contains("jumlahBuku")) return;

    const id = Number(e.target.closest(".cart-item").dataset.id);
    const jumlah = Number(e.target.value);

    if (jumlah <= 0 || !Number.isInteger(jumlah)) {
      tampilkanToast("Jumlah pembelian harus berupa angka minimal 1.");
      tampilkanKeranjang();
      return;
    }

    const baru = ambilKeranjang().map((item) =>
      item.id === id ? { ...item, qty: jumlah } : item
    );
    simpanKeranjang(baru);
    tampilkanKeranjang();
  });

  // Pencarian dan filter kategori (case-insensitive)
  const cariInput = document.getElementById("cariBuku");
  const filterSelect = document.getElementById("filterKategori");

  if (cariInput && filterSelect) {
    const jalankanFilter = () => {
      const kata = cariInput.value.trim().toLowerCase();
      const kategori = filterSelect.value.toLowerCase();

      const hasil = buku.filter((item) => {
        const cocokTeks =
          item.nama.toLowerCase().includes(kata) ||
          item.penulis.toLowerCase().includes(kata) ||
          item.kategori.toLowerCase().includes(kata);
        const cocokKategori =
          kategori === "semua" || item.kategori.toLowerCase() === kategori;
        return cocokTeks && cocokKategori;
      });

      tampilkanBuku("#daftarBuku", hasil);
    };

    cariInput.addEventListener("input", jalankanFilter);
    filterSelect.addEventListener("change", jalankanFilter);
  }

  // Kosongkan keranjang
  const btnKosong = document.getElementById("kosongkanKeranjang");
  if (btnKosong) {
    btnKosong.addEventListener("click", () => {
      simpanKeranjang([]);
      tampilkanKeranjang();
      setPesan("pesanPembelian", "Keranjang berhasil dikosongkan.", "success");
    });
  }

  // Proses pesanan
  const btnProses = document.getElementById("prosesPesanan");
  if (btnProses) {
    btnProses.addEventListener("click", () => {
      const nama = document.getElementById("namaPembeli").value.trim();
      const keranjang = ambilKeranjang();

      if (!nama) {
        setPesan("pesanPembelian", "Nama pembeli wajib diisi!", "error");
      } else if (keranjang.length === 0) {
        setPesan("pesanPembelian", "Keranjang masih kosong!", "error");
      } else {
        hitungPembayaran();
        const totalTeks = document.getElementById("totalBayar").textContent;
        setPesan(
          "pesanPembelian",
          `Terima kasih ${nama}, pesanan sebesar ${totalTeks} berhasil diproses!`,
          "success"
        );
        simpanKeranjang([]);
        tampilkanKeranjang();
      }
    });
  }

  // Formulir kontak di halaman Tentang
  const formKontak = document.getElementById("formKontak");
  if (formKontak) {
    formKontak.addEventListener("submit", (e) => {
      e.preventDefault();
      const nama = document.getElementById("kontakNama").value.trim();
      const email = document.getElementById("kontakEmail").value.trim();
      const pesan = document.getElementById("kontakPesan").value.trim();

      if (!nama || !email || !pesan) {
        setPesan("pesanKontak", "Mohon lengkapi semua kolom pesan.", "error");
        return;
      }
      setPesan(
        "pesanKontak",
        `Terima kasih ${nama}, pesan kamu sudah kami terima.`,
        "success"
      );
      formKontak.reset();
    });
  }

  // Halaman Login / Register
  if (document.getElementById("authSection")) {
    renderHalamanLogin();

    const tabs = document.querySelectorAll(".auth-tab");
    const forms = document.querySelectorAll(".auth-form");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => t.classList.remove("active"));
        forms.forEach((f) => f.classList.remove("active"));
        tab.classList.add("active");
        const target = document.getElementById(tab.dataset.target);
        if (target) target.classList.add("active");
        const alertEl = document.getElementById("pesanAuth");
        if (alertEl) alertEl.className = "alert";
      });
    });

    const formLogin = document.getElementById("formLogin");
    formLogin.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("loginEmail").value.trim().toLowerCase();
      const password = document.getElementById("loginPassword").value;

      const user = ambilDaftarUser().find(
        (u) => u.email.toLowerCase() === email && u.password === password
      );

      if (!user) {
        setPesan("pesanAuth", "Email atau kata sandi tidak sesuai.", "error");
        return;
      }

      simpanUserAktif({ nama: user.nama, email: user.email });
      setPesan("pesanAuth", `Selamat datang kembali, ${user.nama}!`, "success");
      tampilkanToast(`Berhasil masuk sebagai ${user.nama}.`);
      renderHalamanLogin();
      formLogin.reset();
    });

    const formRegister = document.getElementById("formRegister");
    formRegister.addEventListener("submit", (e) => {
      e.preventDefault();
      const nama = document.getElementById("regNama").value.trim();
      const email = document.getElementById("regEmail").value.trim().toLowerCase();
      const password = document.getElementById("regPassword").value;

      if (password.length < 6) {
        setPesan("pesanAuth", "Kata sandi minimal 6 karakter.", "error");
        return;
      }

      const users = ambilDaftarUser();
      if (users.some((u) => u.email.toLowerCase() === email)) {
        setPesan("pesanAuth", "Email ini sudah terdaftar. Silakan masuk.", "error");
        return;
      }

      users.push({ nama, email, password });
      localStorage.setItem(KUNCI_USERS, JSON.stringify(users));
      simpanUserAktif({ nama, email });
      tampilkanToast("Akun berhasil dibuat & otomatis masuk!");
      renderHalamanLogin();
      formRegister.reset();
    });

    const btnLogoutProfile = document.getElementById("btnLogoutProfile");
    if (btnLogoutProfile) {
      btnLogoutProfile.addEventListener("click", () => {
        simpanUserAktif(null);
        renderHalamanLogin();
        setPesan("pesanAuth", "Kamu telah berhasil keluar.", "success");
      });
    }
  }
});
