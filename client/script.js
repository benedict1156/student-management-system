const API_URL = "http://localhost:4000/graphql";

async function graphqlRequest(query, variables = {}) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const data = await response.json();
  if (data.errors) throw new Error(data.errors[0].message);
  return data.data;
}

// ── Tampilkan semua mahasiswa ──────────────────────────
async function loadStudents() {
  const query = `
    query {
      students {
        id
        nama
        jurusan
        semester
      }
    }
  `;

  try {
    const data = await graphqlRequest(query);
    renderTable(data.students);
  } catch (err) {
    console.error("Gagal memuat data:", err);
  }
}

function renderTable(students) {
  const tbody = document.getElementById("student-list");
  tbody.innerHTML = "";

  if (students.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center">Tidak ada data</td></tr>`;
    return;
  }

  students.forEach((s) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${s.id}</td>
      <td>${s.nama}</td>
      <td>${s.jurusan}</td>
      <td>${s.semester}</td>
      <td>
        <button class="btn-edit" onclick="openEditModal(${s.id}, '${s.nama}', '${s.jurusan}', ${s.semester})">✏️ Edit</button>
        <button class="btn-delete" onclick="deleteStudent(${s.id})">🗑️ Hapus</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ── Tambah mahasiswa ───────────────────────────────────
document.getElementById("form-add").addEventListener("submit", async (e) => {
  e.preventDefault();

  const nama = document.getElementById("nama").value.trim();
  const jurusan = document.getElementById("jurusan").value.trim();
  const semester = parseInt(document.getElementById("semester").value);

  const mutation = `
    mutation AddStudent($nama: String!, $jurusan: String!, $semester: Int!) {
      addStudent(nama: $nama, jurusan: $jurusan, semester: $semester) {
        id
        nama
        jurusan
        semester
      }
    }
  `;

  try {
    await graphqlRequest(mutation, { nama, jurusan, semester });
    showMessage("message", " Mahasiswa berhasil ditambahkan!");
    e.target.reset();
    loadStudents();
  } catch (err) {
    showMessage("message", " Gagal menambahkan: " + err.message, true);
  }
});

// ── Buka Modal Edit ────────────────────────────────────
function openEditModal(id, nama, jurusan, semester) {
  document.getElementById("edit-id").value = id;
  document.getElementById("edit-nama").value = nama;
  document.getElementById("edit-jurusan").value = jurusan;
  document.getElementById("edit-semester").value = semester;

  document.getElementById("modal-overlay").style.display = "flex";
}

// ── Tutup Modal ────────────────────────────────────────
function closeModal() {
  document.getElementById("modal-overlay").style.display = "none";
  document.getElementById("message-edit").textContent = "";
}

// Tutup modal kalau klik di luar area modal
document.getElementById("modal-overlay").addEventListener("click", function (e) {
  if (e.target === this) closeModal();
});

// ── Simpan Update Mahasiswa ────────────────────────────
document.getElementById("form-edit").addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("edit-id").value;
  const nama = document.getElementById("edit-nama").value.trim();
  const jurusan = document.getElementById("edit-jurusan").value.trim();
  const semester = parseInt(document.getElementById("edit-semester").value);

  const mutation = `
    mutation UpdateStudent($id: ID!, $nama: String, $jurusan: String, $semester: Int) {
      updateStudent(id: $id, nama: $nama, jurusan: $jurusan, semester: $semester) {
        id
        nama
        jurusan
        semester
      }
    }
  `;

  try {
    await graphqlRequest(mutation, { id: String(id), nama, jurusan, semester });
    showMessage("message-edit", " Data berhasil diupdate!");
    setTimeout(() => {
      closeModal();
      loadStudents();
    }, 1000);
  } catch (err) {
    showMessage("message-edit", " Gagal update: " + err.message, true);
  }
});

// ── Hapus mahasiswa ────────────────────────────────────
async function deleteStudent(id) {
  if (!confirm("Yakin ingin menghapus mahasiswa ini?")) return;

  const mutation = `
    mutation DeleteStudent($id: ID!) {
      deleteStudent(id: $id)
    }
  `;

  try {
    const data = await graphqlRequest(mutation, { id: String(id) });
    showMessage("message", data.deleteStudent);
    loadStudents();
  } catch (err) {
    showMessage("message", " Gagal menghapus: " + err.message, true);
  }
}

// ── Helper ─────────────────────────────────────────────
function showMessage(elementId, msg, isError = false) {
  const el = document.getElementById(elementId);
  el.textContent = msg;
  el.style.color = isError ? "red" : "green";
  setTimeout(() => (el.textContent = ""), 3000);
}

// Load saat halaman dibuka
loadStudents();