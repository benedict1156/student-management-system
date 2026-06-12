const db = require("../../database/db");

const studentResolver = {
  Query: {
    students: async () => {
      const [rows] = await db.query("SELECT * FROM students");
      return rows;
    },

    student: async (_, { id }) => {
      const [rows] = await db.query("SELECT * FROM students WHERE id = ?", [id]);
      return rows[0] || null;
    },
  },

  Mutation: {
    addStudent: async (_, { nama, jurusan, semester }) => {
      const [result] = await db.query(
        "INSERT INTO students (nama, jurusan, semester) VALUES (?, ?, ?)",
        [nama, jurusan, semester]
      );
      const [rows] = await db.query("SELECT * FROM students WHERE id = ?", [result.insertId]);
      return rows[0];
    },

    updateStudent: async (_, { id, nama, jurusan, semester }) => {
      const [existing] = await db.query("SELECT * FROM students WHERE id = ?", [id]);
      if (!existing[0]) throw new Error(`Student dengan ID ${id} tidak ditemukan`);

      const updatedNama = nama ?? existing[0].nama;
      const updatedJurusan = jurusan ?? existing[0].jurusan;
      const updatedSemester = semester ?? existing[0].semester;

      await db.query(
        "UPDATE students SET nama = ?, jurusan = ?, semester = ? WHERE id = ?",
        [updatedNama, updatedJurusan, updatedSemester, id]
      );

      const [rows] = await db.query("SELECT * FROM students WHERE id = ?", [id]);
      return rows[0];
    },

    deleteStudent: async (_, { id }) => {
      const [existing] = await db.query("SELECT * FROM students WHERE id = ?", [id]);
      if (!existing[0]) throw new Error(`Student dengan ID ${id} tidak ditemukan`);

      await db.query("DELETE FROM students WHERE id = ?", [id]);
      return `Student dengan ID ${id} berhasil dihapus`;
    },
  },
};

module.exports = studentResolver;