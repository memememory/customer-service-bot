const translation = {
    knowledge: 'Basis data',
    externalTag: 'Eksternal',
    externalAPI: 'API eksternal',
    externalAPIPanelTitle: 'API basis data eksternal',
    externalKnowledgeId: 'ID basis data eksternal',
    externalKnowledgeName: 'Nama basis data eksternal',
    externalKnowledgeDescription: 'Deskripsi basis data',
    externalKnowledgeIdPlaceholder: 'Masukkan ID basis data eksternal',
    externalKnowledgeNamePlaceholder: 'Masukkan nama basis data eksternal',
    externalKnowledgeDescriptionPlaceholder: 'Deskripsi basis data (opsional)',
    learnHowToWriteGoodKnowledgeDescription: 'Pelajari cara menulis deskripsi basis data yang baik',
    externalAPIPanelDescription:
        'API basis data eksternal digunakan untuk terhubung ke basis data di luar Dify dan mengambil pengetahuan dari basis data tersebut.',
    externalAPIPanelDocumentation: 'Pelajari cara membuat API basis data eksternal',
    documentCount: ' Dokumen',
    wordCount: ' Ribu aksara',
    appCount: ' Aplikasi terhubung',
    createDataset: 'Buat basis data',
    noExternalKnowledge: 'Tidak ada API basis data eksternal, klik di sini untuk membuat',
    createExternalAPI: 'Tambahkan API basis data eksternal',
    createNewExternalAPI: 'Buat API basis data eksternal baru',
    editExternalAPIFormTitle: 'Edit API basis data eksternal',
    editExternalAPITooltipTitle: 'basis data eksternal terhubung',
    editExternalAPIConfirmWarningContent: {
        front: 'API basis data eksternal terhubung ke',
        end: 'basis data eksternal, perubahan ini akan diterapkan pada semua basis data eksternal ini. Apakah Anda yakin untuk menyimpan perubahan ini?',
    },
    editExternalAPIFormWarning: {
        front: 'API basis data eksternal terhubung ke',
        end: 'basis data eksternal',
    },
    deleteExternalAPIConfirmWarningContent: {
        title: {
            front: 'Hapus',
            end: '？',
        },
        content: {
            front: 'API basis data eksternal terhubung ke',
            end: 'basis data eksternal. Menghapus API ini akan membuat semua basis data eksternal ini tidak berfungsi. Apakah Anda yakin untuk menghapus API ini?',
        },
        noConnectionContent: 'Apakah Anda yakin untuk menghapus API ini?',
    },
    connectDatasetIntro: {
        title: 'Bagaimana cara terhubung ke basis data eksternal',
        content: {
            front: 'Untuk terhubung ke basis data eksternal, Anda perlu terlebih dahulu membuat API basis data eksternal. Silakan membaca dan merujuk',
            link: 'pelajari cara membuat API basis data eksternal',
            end: '。 Kemudian temukan ID basis data eksternal yang sesuai dan isi di form di sebelah kiri. Jika semua informasi benar, klik tombol terhubung dan akan secara otomatis dialihkan ke tes pencarian di basis data. ',
        },
        learnMore: 'Pelajari lebih lanjut',
    },
    connectHelper: {
        helper1: 'Dengan menggunakan API dan ID basis data eksternal, Anda dapat terhubung ke basis data eksternal. Saat ini,',
        helper2: 'hanya mendukung fungsi pencarian',
        helper3: '。 Kami sangat menyarankan Anda untuk membaca dokumentasi bantuan sebelum menggunakan fitur ini',
        helper4: 'pelajari cara menggunakan fungsi pencarian',
        helper5: '。',
    },
    connectDataset: 'Terhubung ke basis data eksternal',
    createDatasetIntro: 'Impor teks data Anda sendiri atau tulis data secara real-time melalui Webhook untuk meningkatkan konteks LLM.',
    deleteDatasetConfirmTitle: 'Hapus basis data?',
    deleteDatasetConfirmContent:
        'Menghapus basis data tidak dapat dibatalkan. Pengguna tidak akan dapat mengakses basis data Anda lagi, dan semua konfigurasi prompt dan log akan dihapus secara permanen.',
    datasetUsedByApp: 'Beberapa aplikasi menggunakan basis data ini.',
    datasetDeleted: 'Basis data telah dihapus',
    datasetDeleteFailed: 'Penghapusan basis data gagal',
    selectExternalKnowledgeAPI: {
        placeholder: 'Pilih API basis data eksternal',
    },
    didYouKnow: 'Anda tahu?',
    intro1: 'Basis data dapat diintegrasikan ke dalam aplikasi Dify',
    intro2: 'Sebagai konteks',
    intro3: ',',
    intro4: 'Atau dapat',
    intro5: 'Membuat',
    intro6: 'Sebagai ChatGPT plugin terpisah',
    unavailable: 'Tidak tersedia',
    unavailableTip: 'Karena model embedding tidak tersedia, perlu mengonfigurasi model embedding default',
    datasets: 'Basis data',
    datasetsApi: 'API',
    externalKnowledgeForm: {
        connect: 'Terhubung',
        cancel: 'Batal',
    },
    externalAPIForm: {
        name: 'Nama',
        endpoint: 'Titik akhir API',
        apiKey: 'Kunci API',
        save: 'Simpan',
        cancel: 'Batal',
        edit: 'Edit',
        encrypted: {
            front: 'Token API anda akan digunakan',
            end: 'Sulitkan dan simpan.',
        },
    },
    retrieval: {
        semantic_search: {
            title: 'Pencarian semantik',
            description: 'Menggunakan pembangkitan representasi query dan pencarian teks bagian yang paling mirip dengan representasi vektor query',
        },
        full_text_search: {
            title: 'Pencarian teks',
            description:
                'Mengindeks semua kata dalam dokumen, sehingga memungkinkan pengguna untuk menelusuri kata apa pun, dan mengembalikan teks bagian yang mengandung kata tersebut',
        },
        hybrid_search: {
            title: 'Pencarian campuran',
            description:
                'Menggunakan pencarian teks dan pencarian semantik secara bersamaan, dan menerapkan langkah pengurutan ulang, dari dua hasil pencarian yang cocok dengan pertanyaan pengguna, pengguna dapat memilih untuk menyetel bobot atau mengonfigurasi model pengurutan ulang.',
            recommend: 'Rekomendasi',
        },
        invertedIndex: {
            title: 'Indeks terbalik',
            description:
                'Indeks terbalik adalah struktur untuk efisien pencarian. Dikelompokkan berdasarkan istilah, setiap istilah menunjuk ke dokumen atau halaman yang mengandungnya',
        },
        change: 'Ubah',
        changeRetrievalMethod: 'Ubah metode pencarian',
    },
    docsFailedNotice: 'Dokumen tidak dapat diindeks',
    retry: 'Ulangi',
    indexingTechnique: {
        high_quality: 'Kualitas tinggi',
        economy: 'Ekonomi',
    },
    indexingMethod: {
        semantic_search: 'Pencarian vektor',
        full_text_search: 'Pencarian teks',
        hybrid_search: 'Pencarian campuran',
        invertedIndex: 'Indeks terbalik',
    },
    defaultRetrievalTip: 'Secara default, menggunakan pengambilan ganda. Mengambil pengetahuan dari beberapa basis data dan kemudian mengurutkannya.',
    mixtureHighQualityAndEconomicTip: 'Menggunakan basis data kualitas tinggi dan ekonomi membutuhkan konfigurasi model pengurutan ulang.',
    inconsistentEmbeddingModelTip: 'Ketika model embedding yang dipilih tidak konsisten, perlu mengonfigurasi model pengurutan ulang.',
    mixtureInternalAndExternalTip: 'Menggunakan basis data internal dan eksternal membutuhkan konfigurasi model pengurutan ulang.',
    allExternalTip:
        'Hanya menggunakan basis data eksternal, pengguna dapat memilih untuk tidak mengaktifkan model pengurutan ulang. Jika tidak diaktifkan, teks bagian yang diambil akan disortir berdasarkan skor. Ketika strategi pencarian basis data yang berbeda tidak konsisten, hasilnya dapat tidak akurat.',
    retrievalSettings: 'Pengaturan pengambilan',
    rerankSettings: 'Pengaturan pengurutan ulang',
    weightedScore: {
        title: 'Pengaturan bobot',
        description:
            'Dengan mengatur bobot yang ditetapkan, strategi pengurutan ulang menentukan apakah prioritas dilakukan untuk mencocokkan semantik atau mencocokkan kata kunci.',
        semanticFirst: 'Mencocokkan semantik',
        keywordFirst: 'Mencocokkan kata kunci',
        customized: 'Custom',
        semantic: 'Semantik',
        keyword: 'Kata kunci',
    },
    nTo1RetrievalLegacy:
        'Mulai 1 September 2024, kami tidak akan menyediakan fitur ini lagi. Kami menyarankan menggunakan pengambilan ganda untuk mendapatkan hasil pencarian yang lebih baik.',
    nTo1RetrievalLegacyLink: 'Pelajari lebih lanjut',
    nTo1RetrievalLegacyLinkText: 'Mulai 1 September 2024, kami tidak akan menyediakan fitur ini lagi.',
};

export default translation;
