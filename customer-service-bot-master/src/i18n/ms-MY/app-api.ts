const translation = {
    apiServer: 'Pelayan API',
    apiKey: 'Kunci API',
    status: 'Status',
    disabled: 'Dilumpuhkan',
    ok: 'Dalam Perkhidmatan',
    copy: 'Salin',
    copied: 'Disalin',
    regenerate: 'Jana Semula',
    play: 'Main',
    pause: 'Jeda',
    playing: 'Sedang Bermain',
    loading: 'Memuatkan',
    merMaid: {
        rerender: 'Lukis Semula',
    },
    never: 'Tidak Pernah',
    apiKeyModal: {
        apiSecretKey: 'Kunci rahsia API',
        apiSecretKeyTips:
            'Untuk mencegah penyalahgunaan API, lindungi Kunci API anda. Elakkan menggunakannya sebagai teks biasa dalam kod hadapan. :)',
        createNewSecretKey: 'Cipta kunci rahsia baharu',
        secretKey: 'Kunci Rahsia',
        created: 'DICIPTA',
        lastUsed: 'TERAKHIR DIGUNAKAN',
        generateTips: 'Simpan kunci ini di tempat yang selamat dan mudah diakses.',
    },
    actionMsg: {
        deleteConfirmTitle: 'Padamkan kunci rahsia ini?',
        deleteConfirmTips: 'Tindakan ini tidak boleh dibatalkan.',
        ok: 'OK',
    },
    completionMode: {
        title: 'API Aplikasi Pelengkapan',
        info: 'Untuk penjanaan teks berkualiti tinggi, seperti artikel, ringkasan, dan terjemahan, gunakan API completion-messages dengan input pengguna. Penjanaan teks bergantung pada parameter model dan templat prompt yang ditetapkan dalam Kejuruteraan Prompt Dify.',
        createCompletionApi: 'Cipta Mesej Pelengkapan',
        createCompletionApiTip: 'Cipta Mesej Pelengkapan untuk menyokong mod soal jawab.',
        inputsTips:
            '(Pilihan) Sediakan medan input pengguna sebagai pasangan kunci-nilai, sesuai dengan pembolehubah dalam Prompt Eng. Kunci adalah nama pembolehubah, Nilai adalah nilai parameter. Jika jenis medan adalah Pilihan, Nilai yang dihantar mesti salah satu daripada pilihan yang telah ditetapkan.',
        queryTips: 'Kandungan teks input pengguna.',
        blocking: 'Jenis menghalang, menunggu pelaksanaan selesai dan mengembalikan hasil. (Permintaan mungkin terganggu jika prosesnya panjang)',
        streaming: 'pengembalian streaming. Pelaksanaan pengembalian streaming berdasarkan SSE (Server-Sent Events).',
        messageFeedbackApi: 'Maklum balas mesej (suka)',
        messageFeedbackApiTip:
            'Nilai mesej yang diterima bagi pihak pengguna akhir dengan suka atau tidak suka. Data ini boleh dilihat di halaman Log & Anotasi dan digunakan untuk penalaan model masa depan.',
        messageIDTip: 'ID Mesej',
        ratingTip: 'suka atau tidak suka, null adalah batal',
        parametersApi: 'Dapatkan maklumat parameter aplikasi',
        parametersApiTip:
            'Dapatkan parameter Input yang dikonfigurasi, termasuk nama pembolehubah, nama medan, jenis, dan nilai lalai. Biasanya digunakan untuk memaparkan medan ini dalam borang atau mengisi nilai lalai selepas klien dimuat.',
    },
    chatMode: {
        title: 'API Aplikasi Perbualan',
        info: 'Untuk aplikasi perbualan serba guna menggunakan format S&J, panggil API chat-messages untuk memulakan dialog. Kekalkan perbualan berterusan dengan menghantar conversation_id yang dikembalikan. Parameter respons dan templat bergantung pada tetapan Kejuruteraan Prompt Dify.',
        createChatApi: 'Cipta mesej perbualan',
        createChatApiTip: 'Cipta mesej perbualan baharu atau teruskan dialog sedia ada.',
        inputsTips:
            '(Pilihan) Sediakan medan input pengguna sebagai pasangan kunci-nilai, sesuai dengan pembolehubah dalam Prompt Eng. Kunci adalah nama pembolehubah, Nilai adalah nilai parameter. Jika jenis medan adalah Pilihan, Nilai yang dihantar mesti salah satu daripada pilihan yang telah ditetapkan.',
        queryTips: 'Kandungan input/soalan pengguna',
        blocking: 'Jenis menghalang, menunggu pelaksanaan selesai dan mengembalikan hasil. (Permintaan mungkin terganggu jika prosesnya panjang)',
        streaming: 'pengembalian streaming. Pelaksanaan pengembalian streaming berdasarkan SSE (Server-Sent Events).',
        conversationIdTip:
            '(Pilihan) ID Perbualan: biarkan kosong untuk perbualan pertama kali; hantar conversation_id dari konteks untuk meneruskan dialog.',
        messageFeedbackApi: 'Maklum balas pengguna terminal mesej, suka',
        messageFeedbackApiTip:
            'Nilai mesej yang diterima bagi pihak pengguna akhir dengan suka atau tidak suka. Data ini boleh dilihat di halaman Log & Anotasi dan digunakan untuk penalaan model masa depan.',
        messageIDTip: 'ID Mesej',
        ratingTip: 'suka atau tidak suka, null adalah batal',
        chatMsgHistoryApi: 'Dapatkan mesej sejarah perbualan',
        chatMsgHistoryApiTip: 'Halaman pertama mengembalikan `limit` bar terkini, yang dalam susunan terbalik.',
        chatMsgHistoryConversationIdTip: 'ID Perbualan',
        chatMsgHistoryFirstId: 'ID rekod perbualan pertama pada halaman semasa. Lalai tiada.',
        chatMsgHistoryLimit: 'Berapa banyak perbualan yang dikembalikan dalam satu permintaan',
        conversationsListApi: 'Dapatkan senarai perbualan',
        conversationsListApiTip: 'Mendapatkan senarai sesi pengguna semasa. Secara lalai, 20 sesi terakhir dikembalikan.',
        conversationsListFirstIdTip: 'ID rekod terakhir pada halaman semasa, lalai tiada.',
        conversationsListLimitTip: 'Berapa banyak perbualan yang dikembalikan dalam satu permintaan',
        conversationRenamingApi: 'Penamaan semula perbualan',
        conversationRenamingApiTip: 'Namakan semula perbualan; nama dipaparkan dalam antara muka klien berbilang sesi.',
        conversationRenamingNameTip: 'Nama baharu',
        parametersApi: 'Dapatkan maklumat parameter aplikasi',
        parametersApiTip:
            'Dapatkan parameter Input yang dikonfigurasi, termasuk nama pembolehubah, nama medan, jenis, dan nilai lalai. Biasanya digunakan untuk memaparkan medan ini dalam borang atau mengisi nilai lalai selepas klien dimuat.',
    },
    develop: {
        requestBody: 'Badan Permintaan',
        pathParams: 'Parameter Laluan',
        query: 'Pertanyaan',
    },
};

export default translation;
