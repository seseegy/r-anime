import React from 'react';
import { useAppContext } from '@/contexts/AppContext';
import './AboutPage.css';

const AboutPage: React.FC = () => {
  const { state } = useAppContext();

  const features = [
    {
      icon: '🏴‍☠️',
      title: 'Koleksi Lengkap',
      description: 'Lebih dari 1000+ episode One Piece dalam kualitas terbaik',
    },
    {
      icon: '📱',
      title: 'Mobile Friendly',
      description: 'Pengalaman streaming yang optimal di semua perangkat',
    },
    {
      icon: '🚀',
      title: 'Loading Cepat',
      description: 'Teknologi modern untuk streaming tanpa buffering',
    },
    {
      icon: '🔍',
      title: 'Pencarian Canggih',
      description: 'Temukan episode favorit dengan mudah dan cepat',
    },
    {
      icon: '💬',
      title: 'Feedback System',
      description: 'Bantu kami meningkatkan kualitas dengan feedback Anda',
    },
    {
      icon: '🌙',
      title: 'Dark Mode',
      description: 'Mode gelap yang nyaman untuk mata di malam hari',
    },
  ];

  const stats = [
    {
      number: '1000+',
      label: 'Total Episode',
      color: 'var(--primary-color)',
    },
    {
      number: '24/7',
      label: 'Akses Streaming',
      color: '#10b981',
    },
    {
      number: '100%',
      label: 'Gratis',
      color: '#f59e0b',
    },
    {
      number: '⚡',
      label: 'Kecepatan Tinggi',
      color: '#8b5cf6',
    },
  ];

  const teamMembers = [
    {
      name: 'Developer Team',
      role: 'Full Stack Development',
      description: 'Mengembangkan dan memelihara platform streaming terbaik',
      avatar: '👨‍💻',
    },
    {
      name: 'Quality Team',
      role: 'Video Quality Control',
      description: 'Memastikan setiap episode memiliki kualitas video terbaik',
      avatar: '🎬',
    },
    {
      name: 'Community Team',
      role: 'Community Management',
      description: 'Mengelola feedback dan komunikasi dengan pengguna',
      avatar: '🤝',
    },
  ];

  const faqItems = [
    {
      question: 'Apakah R-Anime gratis?',
      answer: 'Ya, R-Anime 100% gratis. Kami tidak memungut biaya apapun untuk menonton episode One Piece.',
    },
    {
      question: 'Bagaimana cara melaporkan episode yang bermasalah?',
      answer: 'Anda dapat menggunakan tombol feedback yang tersedia di setiap episode untuk melaporkan masalah video.',
    },
    {
      question: 'Apakah saya perlu mendaftar untuk menonton?',
      answer: 'Tidak, Anda dapat langsung menonton tanpa perlu mendaftar atau membuat akun.',
    },
    {
      question: 'Bagaimana cara mencari episode tertentu?',
      answer: 'Gunakan fitur pencarian di bagian atas halaman. Anda dapat mencari berdasarkan nomor episode, nama arc, atau karakter.',
    },
    {
      question: 'Apakah ada aplikasi mobile?',
      answer: 'Website kami sudah mobile-friendly dan dapat diinstall sebagai PWA (Progressive Web App) di perangkat mobile Anda.',
    },
  ];

  return (
    <div className="about-page">
      {/* Hero Section */}
      <section className="about-hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-icon">🏴‍☠️</div>
            <h1 className="hero-title">Tentang R-Anime</h1>
            <p className="hero-subtitle">
              Platform streaming One Piece terbaik di Indonesia dengan koleksi lengkap dan kualitas terbaik
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="about-stats">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-card">
                <div className="stat-number" style={{ color: stat.color }}>
                  {stat.number}
                </div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="about-mission">
        <div className="container">
          <div className="mission-content">
            <div className="mission-text">
              <h2>Misi Kami</h2>
              <p>
                R-Anime hadir untuk memberikan pengalaman streaming One Piece terbaik bagi para fans di Indonesia.
                Kami berkomitmen menyediakan akses mudah, cepat, dan gratis untuk menikmati petualangan Monkey D. Luffy
                dan kru Topi Jerami dalam kualitas video terbaik.
              </p>
              <p>
                Dengan teknologi modern dan antarmuka yang user-friendly, kami memastikan setiap episode dapat
                dinikmati dengan lancar di berbagai perangkat, kapan saja dan di mana saja.
              </p>
            </div>
            <div className="mission-image">
              <div className="mission-icon">⛵</div>
              <div className="mission-caption">
                "Menjadi Raja Bajak Laut... itu mimpi yang tak akan pernah berakhir!"
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="about-features">
        <div className="container">
          <h2 className="section-title">Fitur Unggulan</h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="about-team">
        <div className="container">
          <h2 className="section-title">Tim Kami</h2>
          <div className="team-grid">
            {teamMembers.map((member, index) => (
              <div key={index} className="team-card">
                <div className="team-avatar">{member.avatar}</div>
                <div className="team-info">
                  <h3 className="team-name">{member.name}</h3>
                  <p className="team-role">{member.role}</p>
                  <p className="team-description">{member.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Section */}
      <section className="about-technology">
        <div className="container">
          <div className="tech-content">
            <div className="tech-text">
              <h2>Teknologi Terdepan</h2>
              <p>
                R-Anime dibangun menggunakan teknologi web modern untuk memberikan pengalaman streaming terbaik:
              </p>
              <ul className="tech-list">
                <li>
                  <span className="tech-icon">⚛️</span>
                  <strong>React 18</strong> - Framework modern untuk antarmuka yang responsif
                </li>
                <li>
                  <span className="tech-icon">🎯</span>
                  <strong>TypeScript</strong> - Pengembangan yang aman dan terstruktur
                </li>
                <li>
                  <span className="tech-icon">📱</span>
                  <strong>PWA</strong> - Dapat diinstall dan berfungsi offline
                </li>
                <li>
                  <span className="tech-icon">⚡</span>
                  <strong>Vite</strong> - Build tool super cepat
                </li>
                <li>
                  <span className="tech-icon">🎨</span>
                  <strong>CSS Modern</strong> - Design sistem yang konsisten
                </li>
              </ul>
            </div>
            <div className="tech-visual">
              <div className="tech-stack">
                <div className="tech-layer">Frontend</div>
                <div className="tech-layer">Streaming</div>
                <div className="tech-layer">Caching</div>
                <div className="tech-layer">CDN</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="about-faq">
        <div className="container">
          <h2 className="section-title">Pertanyaan Umum (FAQ)</h2>
          <div className="faq-list">
            {faqItems.map((item, index) => (
              <details key={index} className="faq-item">
                <summary className="faq-question">
                  <span>{item.question}</span>
                  <span className="faq-icon">❓</span>
                </summary>
                <div className="faq-answer">
                  <p>{item.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="about-contact">
        <div className="container">
          <div className="contact-content">
            <h2>Hubungi Kami</h2>
            <p>
              Punya feedback, saran, atau menemukan masalah? Jangan ragu untuk menghubungi kami!
            </p>

            <div className="contact-methods">
              <div className="contact-method">
                <span className="contact-icon">📧</span>
                <div className="contact-info">
                  <h4>Email</h4>
                  <p>support@r-anime.com</p>
                </div>
              </div>

              <div className="contact-method">
                <span className="contact-icon">💬</span>
                <div className="contact-info">
                  <h4>Feedback</h4>
                  <p>Gunakan form feedback di setiap episode</p>
                </div>
              </div>

              <div className="contact-method">
                <span className="contact-icon">🐛</span>
                <div className="contact-info">
                  <h4>Bug Report</h4>
                  <p>Laporkan masalah teknis melalui email</p>
                </div>
              </div>
            </div>

            <div className="contact-cta">
              <p>
                <strong>Response Time:</strong> Kami berusaha merespon setiap pertanyaan dalam 24 jam.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="about-cta">
        <div className="container">
          <div className="cta-content">
            <h2>Siap Memulai Petualangan?</h2>
            <p>
              Bergabunglah dengan ribuan fans One Piece lainnya dan nikmati streaming berkualitas tinggi
            </p>
            <div className="cta-actions">
              <a href="/" className="btn btn-primary btn-lg">
                <span>🏴‍☠️</span>
                Mulai Nonton Sekarang
              </a>
              <a href="/search" className="btn btn-secondary btn-lg">
                <span>🔍</span>
                Jelajahi Episode
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;