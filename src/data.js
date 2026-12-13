// Konten statis. Pengalaman, foto, dan CV bisa diubah dari /admin;
// nilai di sini hanya dipakai kalau dashboard belum pernah disimpan.

export const PROFILE = {
  name: 'M. Reksa Maulidan',
  short: 'Reksa',
  email: null,
  roles: ['IT Support', 'Network Operations', 'Web Developer'],
}

export const DEFAULT_EXPERIENCE = [
  {
    id: 'pld',
    role: 'NOC Staff',
    company: 'PT. Pangkalan Lintas Data',
    period: 'Feb 2026 — May 2026',
    current: false,
    points: [
      'Monitored network traffic.',
      'Configured devices for customer deployment.',
      'Handled customer complaints and analysed network-related issues.',
      'Performed maintenance and troubleshooting for customers.',
    ],
  },
  {
    id: 'specia',
    role: 'IT Staff',
    company: 'Specia Gaming Hall',
    period: 'Nov 2025 — Feb 2026',
    current: false,
    points: [
      'Provided IT support for attendance systems, CCTV, and printers.',
      'Managed network infrastructure to keep internet connectivity stable.',
      'Maintained the POS and billing websites.',
    ],
  },
]

export const PROJECTS = [
  {
    title: 'E-Learning Information System',
    status: null,
    summary: 'Online learning platform for course material, exams, teachers, students, and results.',
    detail:
      'A web-based e-learning system for digital classrooms: material management, online exams, role-based users, and teacher and student records.',
    stack: ['Next.js', 'TypeScript', 'Prisma'],
    features: ['Authentication', 'Course material', 'Online exams', 'Teacher management', 'Student management'],
    github: 'https://github.com/Reksa776/e-leaning',
  },
  {
    title: 'Medical Checkup Information System',
    status: 'In development',
    summary: 'Patients, MCU bookings, exam packages, lab results, and doctor review in one place.',
    detail:
      'Handles the admin side of medical checkups: patient records, booking, entering lab results, file uploads, and doctor approval of results.',
    stack: ['Laravel', 'MySQL', 'Tailwind CSS'],
    features: ['Patient records', 'MCU booking', 'Exam packages', 'Lab result input', 'Doctor review'],
    github: null,
  },
  {
    title: 'WhatsApp Gateway',
    status: null,
    summary: 'Automated WhatsApp messaging on a Node.js backend with persistent sessions.',
    detail:
      'Sends automatic messages, manages device connections, stores WhatsApp sessions, and exposes an API so other systems can integrate.',
    stack: ['Node.js', 'Express', 'Baileys'],
    features: ['QR pairing', 'Auto reply', 'Send message API', 'Session management', 'Multi device'],
    github: 'https://github.com/Reksa776/sistem-informasi-whatsapp-gateway',
  },
  {
    title: 'Inventory Information System',
    status: null,
    summary: 'Stock in, stock out, categories, and reports for a small warehouse.',
    detail:
      'A web app for recording and managing stock: items, categories, incoming and outgoing transactions, and inventory reports.',
    stack: ['PHP', 'MySQL', 'Bootstrap'],
    features: ['Item management', 'Categories', 'Stock in', 'Stock out', 'Inventory reports'],
    github: 'https://github.com/Reksa776/inventory-barang',
  },
]

export const STACK = [
  { group: 'Network', items: ['MikroTik', 'Ruijie', 'UniFi Ubiquiti', 'Cisco', 'Linux'] },
  { group: 'Backend', items: ['Node.js', 'Express', 'Laravel', 'PHP'] },
  { group: 'Frontend', items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'] },
  { group: 'Data', items: ['MySQL', 'MongoDB', 'Prisma', 'Firebase'] },
]

export const CERTS = [
  { year: '2024', name: '2nd Place, IT Network System Administrator', issuer: 'Dinas Pendidikan' },
  { year: '2024', name: 'MikroTik Fundamentals', issuer: 'ID Networker' },
  { year: '2023', name: 'Cisco Fundamentals', issuer: 'ID Networker' },
  { year: '2023', name: 'Computer Networking Fundamentals', issuer: 'ID Networker' },
  { year: '2023', name: 'Linux Fundamentals', issuer: 'ID Networker' },
  { year: '2022', name: 'MikroTik Olympiad', issuer: 'Citraweb' },
  { year: '2022', name: 'Back-End Development with JavaScript', issuer: 'Dicoding' },
  { year: '2022', name: 'AI Fundamentals', issuer: 'Dicoding' },
  { year: '2022', name: 'Cloud and Gen AI on AWS', issuer: 'Dicoding' },
]

export const PRINCIPLES = [
  'Stable systems are invisible. That is the goal.',
  'Fix the cause, then write down what happened.',
  'Learn the next tool before it is needed.',
]

export const SOCIALS = [
  { name: 'LinkedIn', handle: 'm-reksa', href: 'https://www.linkedin.com/in/m-reksa-a07ab1314/' },
  { name: 'GitHub', handle: 'Reksa776', href: 'https://github.com/reksa776' },
  { name: 'Instagram', handle: '@_rexzz15', href: 'https://www.instagram.com/_rexzz15' },
  { name: 'YouTube', handle: '@Reksa776', href: 'https://www.youtube.com/@Reksa776' },
  { name: 'TikTok', handle: '@m.reksa', href: 'https://www.tiktok.com/@m.reksa' },
]
