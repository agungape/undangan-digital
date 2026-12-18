import { InvitationData, RsvpWish } from '../types/invitation';

export const DEFAULT_INVITATION_DATA: InvitationData = {
  appearance: {
    themeId: 'ivory',
    headingStyle: 'script',
    transitionStyle: 'book-turn',
    adminPin: '',
    showFooterAdminLink: true,
  },
  features: {
    showNameMeanings: true,
    showCountdown: true,
    showRundown: false,
    showMapEmbed: true,
    showQrLocation: true,
    showDoa: true,
    showGallery: true,
    showRsvp: true,
    enableOrnaments: true,
    enablePetals: false,
  },
  baby: {
    nickname: 'Aisyah',
    fullName: 'Aisyah Zahra Al-Fatih',
    nameMeanings: [
      {
        word: 'Aisyah',
        arabic: 'عَائِشَة',
        meaning: 'Perempuan yang penuh kehidupan, cerdas, lembut hati, dan selalu diberkahi kebaikan.',
      },
      {
        word: 'Zahra',
        arabic: 'زَهْرَاء',
        meaning: 'Bunga yang indah berseri, bercahaya, serta membawa keharuman bagi sekitarnya.',
      },
      {
        word: 'Al-Fatih',
        arabic: 'الْفَاتِح',
        meaning: 'Pembuka pintu-pintu keberkahan, rahmat, dan kesuksesan bagi keluarga.',
      },
    ],
    childOrder: 'Putri Pertama',
    photoUrl: '/images/baby-girl-illustration.jpg',
  },
  parents: {
    fatherName: 'Muhammad Rizky Pratama, S.T.',
    motherName: 'Nadia Putri Azzahra, S.Psi.',
    familyNote:
      'Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri Tasyakuran Aqiqah buah hati tercinta kami.',
  },
  event: {
    title: 'Tasyakuran Aqiqah',
    subtitle: 'Walimatul Aqiqah & Pemberian Nama',
    dateISO: '2027-01-10T09:00:00+07:00',
    endTimeLabel: '13:00',
    dateDisplay: 'Minggu, 10 Januari 2027',
    hijriDateDisplay: '1 Sya’ban 1448 H',
    timeDisplay: '09.00 – 13.00 WIB',
    venueName: 'Pendopo Rumah Keluarga Al-Fatih',
    address: 'Jl. Kemang Timur No. 48, Bangka, Mampang Prapatan',
    city: 'Jakarta Selatan 12730',
    mapsUrl: 'https://maps.google.com/?q=Kemang+Timur+Jakarta+Selatan',
    mapsEmbedQuery: 'Kemang+Timur+Jakarta+Selatan',
    dressCode: 'Nuansa Pastel / Putih / Cream',
    rundown: [
      {
        id: 'r1',
        time: '09.00 – 09.30',
        title: 'Kedatangan Tamu & Pembukaan',
        description: 'Penyambutan tamu undangan, pembukaan acara, dan pembacaan ayat suci Al-Qur’an.',
      },
      {
        id: 'r2',
        time: '09.30 – 10.30',
        title: 'Pembacaan Sholawat & Pemotongan Rambut',
        description: 'Pembacaan Maulid Barzanji, doa bersama, dan prosesi pemotongan rambut si kecil.',
      },
      {
        id: 'r3',
        time: '10.30 – 11.00',
        title: 'Doa Tasyakuran Aqiqah',
        description: 'Pemanjatan doa keberkahan usia, kesehatan, dan keshalihan untuk buah hati tercinta.',
      },
      {
        id: 'r4',
        time: '11.00 – 13.00',
        title: 'Ramah Tamah & Santap Siang',
        description: 'Silaturahmi keluarga besar dan hidangan tasyakuran aqiqah bersama tamu undangan.',
      },
    ],
  },
  gift: {
    enabled: true,
    introText:
      'Doa tulus serta kehadiran Anda merupakan anugerah terindah bagi putri kami. Apabila berkenan mengirimkan tanda kasih, dapat melalui tautan berikut:',
    accounts: [
      {
        id: 'acc-1',
        bankName: 'Bank Syariah Indonesia (BSI)',
        accountNumber: '7148290315',
        accountHolder: 'Nadia Putri Azzahra',
        type: 'bank',
      },
      {
        id: 'acc-2',
        bankName: 'Bank Central Asia (BCA)',
        accountNumber: '5290381742',
        accountHolder: 'Muhammad Rizky Pratama',
        type: 'bank',
      },
    ],
    shippingAddress:
      'Jl. Kemang Timur No. 48, RT 04/RW 03, Kel. Bangka, Kec. Mampang Prapatan, Jakarta Selatan 12730',
    shippingRecipient: 'Ibu Nadia Putri (0812-9876-5432)',
    whatsappConfirmNumber: '6281298765432',
  },
  gallery: [
    {
      id: 'g1',
      imageUrl: '/images/baby-girl-illustration.jpg',
      caption: 'Kelahiran yang Penuh Syukur — Selamat Datang Buah Hati Tercinta',
      dateLabel: '19 Des 2026',
    },
    {
      id: 'g2',
      imageUrl: '/images/aqiqah-moment-hands.svg',
      caption: 'Genggaman Hangat Pertama Bersama Ayah dan Bunda',
      dateLabel: 'Momen Pertama',
    },
    {
      id: 'g3',
      imageUrl: '/images/aqiqah-moment-cradle.svg',
      caption: 'Ayunan Suci Berhiaskan Mawar Putih & Doa Keberkahan',
      dateLabel: 'Walimatul Aqiqah',
    },
    {
      id: 'g4',
      imageUrl: '/images/aqiqah-moment-keepsake.svg',
      caption: 'Kenangan Manis Langkah Awal Menuju Anak Sholeh/Shalihah',
      dateLabel: 'Harapan Keluarga',
    },
  ],
  music: {
    enabled: true,
    sourceType: 'preset',
    presetId: 'sholawat',
    title: 'Lullaby Sholawat Lembut',
    customAudioUrl: '',
    uploadedFileName: '',
  },
  shareTemplate: {
    defaultGuestName: 'Tamu Undangan Tercinta',
    guestListText: 'Bapak Ahmad Fauzi & Keluarga\nIbu Ratna Sari\nSahabat Kampus & Pasangan',
    sessionLabel: '',
    whatsappMessage: `_Assalamu'alaikum Warahmatullahi Wabarakatuh._

Yth. *[NAMA_TAMU]*

Dengan penuh rasa syukur atas kelahiran buah hati tercinta kami, *[NAMA_BAYI]*, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara Tasyakuran Aqiqah yang InsyaAllah akan dilaksanakan pada:

▪ *Hari / Tanggal :* [TANGGAL_ACARA]
▪ *Pukul / Waktu :* [WAKTU_ACARA]
▪ *Lokasi Acara :* [LOKASI_ACARA]

Detail undangan lengkap & konfirmasi kehadiran dapat diakses melalui tautan berikut:
[LINK_UNDANGAN]

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta turut mendoakan keberkahan untuk buah hati kami.

_Wassalamu'alaikum Warahmatullahi Wabarakatuh._

Hormat kami,
*[NAMA_ORTU]*`,
  },
};

export const DEFAULT_WISHES: RsvpWish[] = [
  {
    id: 'w1',
    name: 'Ustadz H. Sulaiman & Keluarga',
    relation: 'Keluarga Besar',
    attendance: 'hadir',
    guestCount: 2,
    message:
      'Barakallahu laka fil mauhubi laka, wasyakartal wahib. Semoga buah hati tumbuh menjadi anak sholeh/shalihah dan penyejuk hati orang tua.',
    createdAt: '2026-12-16T08:30:00+07:00',
  },
  {
    id: 'w2',
    name: 'dr. Amira Salsabila',
    relation: 'Sahabat Bunda',
    attendance: 'hadir',
    guestCount: 2,
    message:
      'MasyaAllah sehat selalu ya sayang, semoga tumbuh ceria, cerdas, dan selalu dalam lindungan Allah SWT.',
    createdAt: '2026-12-16T14:15:00+07:00',
  },
];
