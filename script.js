/**
 * EduTech JavaScript Core Logic
 * Handles interactive UI components:
 * - Hamburger Mobile Menu
 * - Intersection Observer for Section Reveal & Active Navigation link
 * - Dynamic Attendance Progress Bar Animations
 * - Real-time Materi Searching & Category Filtering
 * - Interactive Modals for Materi Reading
 */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. MOBILE NAVIGATION HAMBURGER MENU
    // ==========================================
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const navMenu = document.getElementById('nav-menu');
    const mobileOverlay = document.getElementById('mobile-overlay');
    const navLinks = document.querySelectorAll('.nav-link');

    // Toggle Mobile Navigation Menu
    function toggleMobileMenu() {
        hamburgerBtn.classList.toggle('active');
        navMenu.classList.toggle('active');
        mobileOverlay.classList.toggle('active');
        
        // Prevent body scrolling when menu is active
        if (navMenu.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }

    // Event Listeners for Mobile Menu
    hamburgerBtn.addEventListener('click', toggleMobileMenu);
    mobileOverlay.addEventListener('click', toggleMobileMenu);

    // Close Mobile Menu on Link Click
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            // Check if mobile menu is open
            if (navMenu.classList.contains('active')) {
                toggleMobileMenu();
            }
        });
    });


    // ==========================================
    // 2. INTERSECTION OBSERVER FOR FADE-IN REVEAL
    // ==========================================
    const revealSections = document.querySelectorAll('.section-reveal');

    const revealOptions = {
        threshold: 0.15, // Trigger when 15% of section is visible
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Stop observing after animation triggers
            }
        });
    }, revealOptions);

    revealSections.forEach(section => {
        revealObserver.observe(section);
    });


    // ==========================================
    // 3. INTERSECTION OBSERVER FOR ACTIVE NAVBAR LINKS (SCROLL SPY)
    // ==========================================
    const sections = document.querySelectorAll('section[id]');
    
    const navObserverOptions = {
        threshold: 0.4, // Trigger when 40% of section is in view
        rootMargin: "-80px 0px -20% 0px" // Account for fixed 80px navbar height
    };

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                
                // Remove active class from all links
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, navObserverOptions);

    sections.forEach(section => {
        navObserver.observe(section);
    });


    // ==========================================
    // 4. ATTENDANCE PROGRESS BAR ANIMATIONS
    // ==========================================
    const absenSection = document.getElementById('absen');
    const linearProgressBars = document.querySelectorAll('.progress-bar');
    const circularProgress = document.getElementById('attendance-circular');
    const percentText = document.getElementById('attendance-percent-text');

    let attendanceAnimated = false;

    // Function to run circular progress counter
    function animateCircularProgress(targetPercent) {
        let currentPercent = 0;
        const duration = 1200; // 1.2 seconds total duration
        const stepTime = Math.max(Math.floor(duration / targetPercent), 10);
        
        const timer = setInterval(() => {
            currentPercent++;
            
            // Render percentage text
            percentText.textContent = `${currentPercent}%`;
            
            // Set conic gradient background for circular progress
            // 3.6 degrees per percent (360deg / 100%)
            const degrees = currentPercent * 3.6;
            circularProgress.style.background = `conic-gradient(var(--primary) ${degrees}deg, var(--border-color) ${degrees}deg)`;
            
            if (currentPercent >= targetPercent) {
                clearInterval(timer);
            }
        }, stepTime);
    }

    // Function to run linear progress bars
    function animateLinearProgress() {
        linearProgressBars.forEach(bar => {
            const targetWidth = bar.getAttribute('data-progress');
            bar.style.width = `${targetWidth}%`;
        });
    }

    // Observer to trigger attendance charts when Section Absen is scrolled into view
    const attendanceObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !attendanceAnimated) {
                attendanceAnimated = true;
                
                // Animate horizontal progress bars
                animateLinearProgress();
                
                // Animate circular progress bar
                const targetPercent = parseInt(circularProgress.getAttribute('data-percent'), 10) || 92;
                animateCircularProgress(targetPercent);
                
                // Unobserve since we only want to animate once
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    if (absenSection) {
        attendanceObserver.observe(absenSection);
    }


    // ==========================================
    // 5. REAL-TIME SEARCH & CATEGORY FILTERING FOR MATERI
    // ==========================================
    const searchInput = document.getElementById('search-materi');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const materialCards = document.querySelectorAll('.material-card');
    const materialsGrid = document.getElementById('materials-grid');
    const noResultsMessage = document.getElementById('no-results-message');
    const searchQueryText = document.getElementById('search-query-text');

    let currentFilter = 'all';
    let currentSearchQuery = '';

    // Function to filter material cards dynamically
    function filterMaterials() {
        let matchCount = 0;
        
        materialCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');
            const cardTitle = card.getAttribute('data-title') || '';
            const cardSubject = card.getAttribute('data-subject') || '';
            
            // Match category
            const matchesCategory = currentFilter === 'all' || cardCategory === currentFilter;
            
            // Match search query
            const matchesSearch = cardTitle.toLowerCase().includes(currentSearchQuery) || 
                                  cardSubject.toLowerCase().includes(currentSearchQuery);
            
            if (matchesCategory && matchesSearch) {
                card.style.display = 'flex';
                // Add a micro-animation for reveal
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
                matchCount++;
            } else {
                card.style.display = 'none';
                card.style.opacity = '0';
                card.style.transform = 'scale(0.95)';
            }
        });

        // Toggle "No Results" message
        if (matchCount === 0) {
            materialsGrid.style.display = 'none';
            noResultsMessage.style.display = 'block';
            searchQueryText.textContent = searchInput.value;
        } else {
            materialsGrid.style.display = 'grid';
            noResultsMessage.style.display = 'none';
        }
    }

    // Search input listener
    searchInput.addEventListener('input', (e) => {
        currentSearchQuery = e.target.value.toLowerCase().trim();
        
        // Show/hide clear button
        if (currentSearchQuery.length > 0) {
            clearSearchBtn.style.display = 'block';
        } else {
            clearSearchBtn.style.display = 'none';
        }
        
        filterMaterials();
    });

    // Clear search button listener
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        currentSearchQuery = '';
        clearSearchBtn.style.display = 'none';
        searchInput.focus();
        filterMaterials();
    });

    // Category filter button listener
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state in buttons UI
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            currentFilter = btn.getAttribute('data-filter');
            filterMaterials();
        });
    });


    // ==========================================
    // 6. INTERACTIVE MODALS FOR READING MATERI
    // ==========================================
    const modal = document.getElementById('material-modal');
    const closeOverlayBtn = document.getElementById('close-modal-btn');
    const closeFooterBtn = document.getElementById('close-modal-footer-btn');
    const readButtons = document.querySelectorAll('.btn-read');

    // Material Database for Modal Content (Simulating fetch)
    const materialsData = {
        'html-css': {
            title: 'Pengenalan HTML & CSS Dasar',
            subject: 'Pemrograman Web',
            icon: 'fa-solid fa-code',
            badgeClass: 'bg-emerald-light text-emerald',
            readTime: '10',
            content: `
                <p>HTML (HyperText Markup Language) adalah fondasi dasar dari setiap halaman web yang Anda kunjungi di internet. Bahasa markup ini memberi tahu browser web bagaimana memformat dan menyusun dokumen dengan elemen-element struktural seperti paragraf, judul, gambar, dan tautan.</p>
                
                <h4>Struktur Dasar Dokumen HTML5</h4>
                <p>Setiap berkas HTML modern harus memiliki struktur dasar minimum untuk dibaca oleh browser secara optimal:</p>
                <ul>
                    <li><strong>&lt;!DOCTYPE html&gt;</strong>: Deklarasi wajib yang menandakan bahwa dokumen menggunakan standar HTML5 terbaru.</li>
                    <li><strong>&lt;html&gt;</strong>: Elemen root pembungkus seluruh konten dokumen.</li>
                    <li><strong>&lt;head&gt;</strong>: Berisi informasi meta, judul tab browser, stylesheet CSS, dan konfigurasi skrip JavaScript.</li>
                    <li><strong>&lt;body&gt;</strong>: Berisi semua konten visual yang akan dilihat oleh pengguna di layar (teks, gambar, tombol).</li>
                </ul>

                <h4>Cascading Style Sheets (CSS)</h4>
                <p>Jika HTML adalah kerangka tulang suatu web, maka CSS adalah kulit dan pakaian yang memperindahnya. CSS berfungsi mengendalikan tata letak, warna latar belakang, tipografi font, spasi antar elemen, efek hover, hingga animasi visual.</p>
                <p>Ada 3 metode menghubungkan CSS ke berkas HTML Anda:</p>
                <ul>
                    <li><strong>Inline CSS</strong>: Ditulis langsung pada tag HTML menggunakan atribut style. (Kurang disarankan untuk proyek skala menengah-besar).</li>
                    <li><strong>Internal CSS</strong>: Ditulis di dalam blok tag &lt;style&gt; di dalam tag &lt;head&gt;.</li>
                    <li><strong>External CSS</strong>: Cara terbaik, yaitu menulis kode CSS pada berkas terpisah `.css` kemudian dihubungkan via tag &lt;link rel="stylesheet" href="style.css"&gt; di bagian head.</li>
                </ul>

                <h4>Praktik Terbaik Web Developer</h4>
                <p>Dalam mengembangkan website, selalu pisahkan struktur (HTML), tampilan gaya (CSS), dan perilaku interaksi (JavaScript) di file terpisah agar kode tetap rapi, mudah didebug, dan memiliki performa pemuatan yang cepat.</p>
            `
        },
        'hukum-newton': {
            title: 'Hukum Newton & Dinamika Gerak',
            subject: 'Fisika',
            icon: 'fa-solid fa-atom',
            badgeClass: 'bg-purple-light text-purple',
            readTime: '15',
            content: `
                <p>Dinamika gerak merupakan salah satu cabang ilmu Fisika Mekanika yang secara mendalam mempelajari tentang penyebab terjadinya gerak pada suatu benda. Penyebab tersebut dinamakan <strong>Gaya</strong>. Ilmuwan legendaris Sir Isaac Newton merumuskan hukum-hukum fundamental yang memprediksi gerak mekanis benda secara akurat dalam kehidupan sehari-hari.</p>
                
                <h4>Hukum I Newton (Inersia / Kelembaman)</h4>
                <p>Hukum ini menyatakan bahwa: <em>"Sebuah benda akan tetap diam atau bergerak lurus beraturan dengan kecepatan konstan, kecuali jika ada gaya luar yang mempengaruhinya untuk mengubah keadaannya."</em></p>
                <p>Dalam matematika dinotasikan sebagai:</p>
                <p style="background-color: var(--bg-main); padding: 12px; border-radius: var(--radius-sm); text-align: center; font-weight: 600; margin: 15px 0;">
                    &Sigma; F = 0
                </p>
                <p>Contoh kehidupan sehari-hari: Tubuh kita akan terdorong ke depan saat mobil yang sedang melaju kencang tiba-tiba direm mendadak karena tubuh berusaha mempertahankan gerak maju.</p>

                <h4>Hukum II Newton (Percepatan)</h4>
                <p>Menjelaskan bahwa percepatan yang dialami sebuah benda berbanding lurus dengan jumlah gaya bersih yang bekerja padanya, dan berbanding terbalik dengan massa benda tersebut. Kecepatan benda bertambah sejalan dengan besarnya dorongan gaya luar.</p>
                <p>Dinyatakan dalam persamaan:</p>
                <p style="background-color: var(--bg-main); padding: 12px; border-radius: var(--radius-sm); text-align: center; font-weight: 600; margin: 15px 0;">
                    &Sigma; F = m &times; a
                </p>
                <p>Di mana F = Gaya (Newton), m = massa benda (kg), dan a = percepatan benda (m/s&sup2;).</p>

                <h4>Hukum III Newton (Aksi - Reaksi)</h4>
                <p>Menjelaskan bahwa gaya selalu terjadi berpasangan. Bunyinya: <em>"Untuk setiap aksi, selalu ada reaksi yang sama besar dan berlawanan arah."</em></p>
                <p>Persamaannya:</p>
                <p style="background-color: var(--bg-main); padding: 12px; border-radius: var(--radius-sm); text-align: center; font-weight: 600; margin: 15px 0;">
                    F<sub>aksi</sub> = -F<sub>reaksi</sub>
                </p>
                <p>Contoh: Saat kita mendayung perahu ke arah belakang (aksi), air mendorong dayung dan perahu kita ke arah depan (reaksi).</p>
            `
        },
        'rumus-abc': {
            title: 'Metode Rumus ABC Persamaan Kuadrat',
            subject: 'Matematika',
            icon: 'fa-solid fa-calculator',
            badgeClass: 'bg-blue-light text-blue',
            readTime: '12',
            content: `
                <p>Persamaan kuadrat adalah suatu persamaan polinomial satu variabel yang memiliki pangkat tertinggi bernilai dua. Bentuk dasar persamaan kuadrat secara aljabar dituliskan sebagai:</p>
                <p style="background-color: var(--bg-main); padding: 12px; border-radius: var(--radius-sm); text-align: center; font-weight: 600; margin: 15px 0;">
                    ax&sup2; + bx + c = 0 &nbsp;&nbsp;(dengan a &ne; 0)
                </p>
                <p>Untuk menemukan nilai x (disebut akar-akar persamaan) yang membuat persamaan tersebut bernilai benar, terdapat beberapa metode seperti pemfaktoran, melengkapkan kuadrat sempurna, dan Rumus Kuadratis atau <strong>Rumus ABC</strong>.</p>
                
                <h4>Formula Rumus ABC</h4>
                <p>Rumus ABC merupakan metode paling andal karena dapat memecahkan semua jenis persamaan kuadrat, bahkan ketika persamaan tersebut sulit untuk difaktorkan secara langsung.</p>
                <p style="background-color: var(--bg-main); padding: 15px; border-radius: var(--radius-sm); text-align: center; font-size: 1.15rem; font-weight: 700; color: var(--primary); margin: 15px 0; border: 1px dashed var(--primary);">
                    x<sub>1,2</sub> = [ -b &plusmn; &radic;(b&sup2; - 4ac) ] &nbsp;/&nbsp; 2a
                </p>

                <h4>Konsep Diskriminan (D)</h4>
                <p>Bagian di dalam akar, yaitu <strong>D = b&sup2; - 4ac</strong> disebut sebagai nilai Diskriminan. Nilai diskriminan ini menentukan jenis akar kuadrat yang dihasilkan:</p>
                <ul>
                    <li><strong>Jika D &gt; 0</strong>: Persamaan kuadrat memiliki dua akar real yang berbeda dan nyata.</li>
                    <li><strong>Jika D = 0</strong>: Persamaan kuadrat memiliki satu akar real (akar kembar/sama).</li>
                    <li><strong>Jika D &lt; 0</strong>: Persamaan tidak memiliki akar real melainkan akar imajiner (kompleks).</li>
                </ul>

                <h4>Contoh Soal Cepat</h4>
                <p>Selesaikan x&sup2; - 5x + 6 = 0. Diketahui a=1, b=-5, c=6.</p>
                <p>D = (-5)&sup2; - 4(1)(6) = 25 - 24 = 1. Karena D &gt; 0, terdapat dua akar real.</p>
                <p>x<sub>1,2</sub> = [ -(-5) &plusmn; &radic;1 ] / 2(1) = (5 &plusmn; 1) / 2.</p>
                <p>x<sub>1</sub> = (5+1)/2 = 3 &nbsp;dan&nbsp; x<sub>2</sub> = (5-1)/2 = 2. Akar-akarnya adalah {2, 3}.</p>
            `
        },
        'english-tenses': {
            title: 'Grammar: Tenses & Struktur Kalimat',
            subject: 'Bahasa Inggris',
            icon: 'fa-solid fa-language',
            badgeClass: 'bg-amber-light text-amber',
            readTime: '8',
            content: `
                <p>Dalam tata bahasa Inggris, tenses adalah aturan bentuk kata kerja yang digunakan untuk memperjelas kapan sebuah aksi dilakukan, apakah di masa kini (present), masa lampau (past), atau masa mendatang (future). Menguasai tenses adalah dasar utama menulis (writing) dan berbicara (speaking) bahasa Inggris yang benar secara akademis.</p>
                
                <h4>1. Simple Present Tense</h4>
                <p>Digunakan untuk menyatakan kebenaran umum (fakta sains), rutinitas, atau kebiasaan sehari-hari.</p>
                <p><strong>Rumus:</strong> Subject + Verb 1 (s/es untuk he/she/it)</p>
                <p><strong>Contoh kalimat:</strong> <em>"Water boils at 100 degrees Celsius."</em> atau <em>"He codes websites every day."</em></p>

                <h4>2. Simple Past Tense</h4>
                <p>Digunakan untuk menerangkan aksi atau kejadian yang dimulai dan berakhir pada waktu tertentu di masa lalu.</p>
                <p><strong>Rumus:</strong> Subject + Verb 2 (regular/irregular verbs) atau Subject + was/were + Adjective/Noun</p>
                <p><strong>Contoh kalimat:</strong> <em>"Newton discovered gravity in 1687."</em> atau <em>"We submitted the school homework yesterday."</em></p>

                <h4>3. Simple Future Tense</h4>
                <p>Digunakan untuk menerangkan suatu peristiwa yang akan terjadi di masa yang akan datang.</p>
                <p><strong>Rumus:</strong> Subject + Will + Verb 1</p>
                <p><strong>Contoh kalimat:</strong> <em>"Students will study biology next Thursday."</em> atau <em>"I will learn to build responsive web layouts tomorrow."</em></p>

                <h4>Kunci Mempelajari Tenses</h4>
                <p>Perhatikan keterangan waktu (*adverb of time*). Kata seperti *always, usually* menandakan Present; kata *yesterday, last year* menandakan Past; sedangkan *tomorrow, next week* menandakan Future.</p>
            `
        },
        'struktur-sel': {
            title: 'Struktur Sel Hewan & Tumbuhan',
            subject: 'Biologi',
            icon: 'fa-solid fa-dna',
            badgeClass: 'bg-teal-light text-teal',
            readTime: '14',
            content: `
                <p>Sel merupakan unit struktural dan fungsional terkecil penyusun semua makhluk hidup. Berdasarkan ada tidaknya membran inti sel, sel terbagi menjadi prokariotik dan eukariotik. Makhluk hidup bersel banyak seperti hewan dan tumbuhan dikelompokkan ke dalam eukariotik karena memiliki inti sel terlindungi membran.</p>
                
                <h4>Organel Utama Penyusun Sel</h4>
                <ul>
                    <li><strong>Membran Sel</strong>: Lapisan pelindung terluar yang bersifat semi-permeabel, berfungsi menyeleksi zat keluar masuk sel.</li>
                    <li><strong>Nukleus (Inti Sel)</strong>: Otak organisasi sel. Di dalamnya terdapat kromosom pembawa informasi genetik (DNA) yang mengatur metabolisme sel.</li>
                    <li><strong>Sitoplasma</strong>: Cairan kental pengisi rongga sel tempat organel terapung dan reaksi biokimia berlangsung.</li>
                    <li><strong>Mitokondria</strong>: Pembangkit energi sel yang mengubah sari makanan menjadi energi siap pakai ATP melalui respirasi sel.</li>
                    <li><strong>Ribosom</strong>: Butiran halus tempat berlangsungnya sintesis protein.</li>
                </ul>

                <h4>Perbedaan Esensial Sel Hewan dan Tumbuhan</h4>
                <p>Meskipun memiliki beberapa organel yang sama, sel hewan dan sel tumbuhan memiliki perbedaan mendasar karena cara hidup yang berbeda:</p>
                <ul>
                    <li><strong>Dinding Sel</strong>: Sel tumbuhan memiliki dinding sel kaku terbuat dari selulosa di luar membran sel, membuat sel tumbuhan kuat dan statis. Sel hewan tidak memilikinya, sehingga sel hewan elastis dan fleksibel.</li>
                    <li><strong>Kloroplas (Plastida)</strong>: Sel tumbuhan memilikinya untuk melakukan fotosintesis (membuat makanan sendiri dari cahaya matahari). Sel hewan tidak memiliki kloroplas (bersifat heterotrof).</li>
                    <li><strong>Vakuola</strong>: Sel tumbuhan memiliki vakuola tunggal yang berukuran sangat besar sebagai penyimpan cadangan makanan. Sel hewan memiliki vakuola kecil atau tidak ada sama sekali.</li>
                    <li><strong>Sentrosom & Lisosom</strong>: Sel hewan memilikinya untuk pembelahan sel dan pencernaan makanan eksternal, sedangkan tumbuhan umumnya tidak memilikinya secara aktif.</li>
                </ul>
            `
        },
        'reaksi-redoks': {
            title: 'Konsep Dasar Reaksi Redoks',
            subject: 'Kimia',
            icon: 'fa-solid fa-flask',
            badgeClass: 'bg-rose-light text-rose',
            readTime: '11',
            content: `
                <p>Reaksi Reduksi-Oksidasi (Redoks) adalah jenis reaksi kimia yang dicirikan oleh adanya transfer elektron dari satu spesi kimia ke spesi kimia lainnya. Reaksi ini mendasari berbagai fenomena alam dan industri seperti pembuatan baterai lithium-ion, penyepuhan logam (electroplating), hingga metabolisme pernapasan kita.</p>
                
                <h4>Tiga Perkembangan Konsep Reaksi Redoks</h4>
                <p>Secara historis, pemahaman redoks berkembang melalui tiga sudut pandang:</p>
                
                <h4>1. Konsep Pengikatan Oksigen</h4>
                <ul>
                    <li><strong>Oksidasi</strong>: Peristiwa pengikatan oksigen oleh suatu zat. Contoh: Karat besi (Fe + O₂ &rarr; Fe₂O₃).</li>
                    <li><strong>Reduksi</strong>: Peristiwa pelepasan oksigen oleh suatu zat. Contoh: Reduksi bijih besi menjadi besi murni.</li>
                </ul>

                <h4>2. Konsep Transfer Elektron</h4>
                <ul>
                    <li><strong>Oksidasi</strong>: Peristiwa pelepasan elektron dari suatu spesi kimia. (Mengalami kenaikan muatan positif).</li>
                    <li><strong>Reduksi</strong>: Peristiwa penyerapan/penerimaan elektron oleh suatu spesi kimia. (Mengalami penurunan muatan positif).</li>
                </ul>

                <h4>3. Konsep Perubahan Bilangan Oksidasi (Biloks)</h4>
                <ul>
                    <li><strong>Oksidasi</strong>: Peristiwa kenaikan bilangan oksidasi dari suatu unsur.</li>
                    <li><strong>Reduksi</strong>: Peristiwa penurunan bilangan oksidasi dari suatu unsur.</li>
                </ul>

                <h4>Oksidator dan Reduktor</h4>
                <p>Dalam suatu reaksi redoks terpadu:</p>
                <ul>
                    <li><strong>Reduktor (Pereduksi)</strong>: Zat yang melepaskan elektron atau menaikkan biloksnya. Zat ini menyebabkan zat lain tereduksi, sementara dirinya sendiri teroksidasi.</li>
                    <li><strong>Oksidator (Pengoksidasi)</strong>: Zat yang menerima elektron atau menurunkan biloksnya. Zat ini menyebabkan zat lain teroksidasi, sementara dirinya sendiri tereduksi.</li>
                </ul>
            `
        }
    };

    // Open Modal
    function openModal(materialId) {
        const material = materialsData[materialId];
        if (!material) return;

        // Populate Modal Fields
        const subjectIcon = document.getElementById('modal-subject-icon');
        const subjectText = document.getElementById('modal-subject-text');
        const badge = document.getElementById('modal-badge');
        
        // Reset classes
        badge.className = 'modal-badge ' + material.badgeClass;
        subjectIcon.innerHTML = `<i class="${material.icon}"></i>`;
        subjectText.textContent = material.subject;
        
        document.getElementById('modal-title').textContent = material.title;
        document.getElementById('modal-read-time').textContent = material.readTime;
        document.getElementById('modal-text').innerHTML = material.content;

        // Display Modal
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock background scrolling
    }

    // Close Modal
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = ''; // Restore background scrolling
    }

    // Modal Event Listeners
    readButtons.forEach(button => {
        button.addEventListener('click', () => {
            const materialId = button.getAttribute('data-id');
            openModal(materialId);
        });
    });

    closeOverlayBtn.addEventListener('click', closeModal);
    closeFooterBtn.addEventListener('click', closeModal);
    
    // Close modal when clicking outside of modal-content
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Close modal on Escape key press
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

});
