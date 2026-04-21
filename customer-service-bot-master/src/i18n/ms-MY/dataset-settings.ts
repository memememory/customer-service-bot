const translation = {
    title: 'Pengaturan basis data',
    desc: 'Di sini, Anda dapat mengubah properti dan pengaturan pemanggilan basis data ini',
    form: {
        name: 'Nama basis data',
        namePlaceholder: 'Masukkan nama basis data',
        nameError: 'Nama tidak boleh kosong',
        desc: 'Deskripsi basis data',
        descInfo:
            'Tulis deskripsi yang jelas untuk menjelaskan isi basis data. Ketika memilih basis data untuk pencocokan, deskripsi ini akan digunakan sebagai dasar pencocokan.',
        descPlaceholder: 'Tulis deskripsi basis data (opsional)',
        descWrite: 'Pelajari cara menulis deskripsi basis data yang lebih baik.',
        permissions: 'Izin tampil',
        permissionsOnlyMe: 'Hanya saya',
        permissionsAllMember: 'Semua anggota tim',
        permissionsInvitedMembers: 'Beberapa anggota tim',
        me: '（Anda）',
        indexMethod: 'Mode indeks',
        indexMethodHighQuality: 'Kualitas tinggi',
        indexMethodHighQualityTip:
            'Memanggil model Embedding untuk memproses, untuk memberikan akurasi yang lebih tinggi saat pengguna melakukan query.',
        indexMethodEconomy: 'Ekonomi',
        indexMethodEconomyTip: 'Menggunakan mesin vektor offline dan metode indeks kata kunci, mengurangi akurasi tetapi tidak membutuhkan token',
        embeddingModel: 'Model Embedding',
        embeddingModelTip: 'Ubah model Embedding, silakan ke',
        embeddingModelTipLink: 'Pengaturan',
        retrievalSetting: {
            title: 'Pengaturan pencarian',
            learnMore: 'Pelajari lebih lanjut',
            description: 'Tentang metode pencarian.',
            longDescription: 'Tentang metode pencarian, Anda dapat mengubah pengaturan ini kapan saja di pengaturan basis data.',
        },
        externalKnowledgeAPI: 'API basis data eksternal',
        externalKnowledgeID: 'ID basis data eksternal',
        save: 'Simpan',
        retrievalSettings: 'Pengaturan pencarian',
    },
};

export default translation;
