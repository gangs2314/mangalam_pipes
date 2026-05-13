// Wait for DOM to be fully loaded before running any scripts
document.addEventListener('DOMContentLoaded', () => {
    
    // grab all the DOM elements we'll need
    const progressBar = document.getElementById('progressBar');
    const stickyHeader = document.getElementById('stickyHeader');
    const mainNav = document.getElementById('mainNav');
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    const mainImageContainer = document.getElementById('mainImageContainer');
    const mainImage = document.getElementById('mainImage');
    const zoomLens = document.getElementById('zoomLens');
    const zoomPreview = document.getElementById('zoomPreview');
    const zoomPreviewImg = document.getElementById('zoomPreviewImg');
    const galleryPrev = document.getElementById('galleryPrev');
    const galleryNext = document.getElementById('galleryNext');
    const imageCounter = document.getElementById('imageCounter');
    const thumbnailStrip = document.getElementById('thumbnailStrip');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');
    const revealElements = document.querySelectorAll('[data-reveal]');
    const contactForm = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');

    // Image gallery data (unsplash placeholders - replace with actual product images)
    const galleryImages = [
        { src: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&h=600&fit=crop', highRes: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1600&h=1200&fit=crop', alt: 'Workers installing HDPE pipes' },
        { src: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&h=600&fit=crop', highRes: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1600&h=1200&fit=crop', alt: 'Construction site with HDPE pipes' },
        { src: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&h=600&fit=crop', highRes: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=1600&h=1200&fit=crop', alt: 'Industrial manufacturing facility' },
        { src: 'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=800&h=600&fit=crop', highRes: 'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=1600&h=1200&fit=crop', alt: 'Factory production line' },
        { src: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=800&h=600&fit=crop', highRes: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=1600&h=1200&fit=crop', alt: 'Infrastructure project' },
        { src: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&h=600&fit=crop', highRes: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1600&h=1200&fit=crop', alt: 'Pipe installation detail' }
    ];

    let currentImageIndex = 0;
    let lastScrollY = window.scrollY;  // for sticky header direction detection

    // 1. Progress bar: updates width based on scroll percentage
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = (scrollTop / docHeight) * 100;
        progressBar.style.width = scrollPercent + '%';
    }, { passive: true });

    // 2. Sticky header logic: show/hide based on scroll direction and position
    function handleStickyHeader() {
        const currentScrollY = window.scrollY;
        const scrollDelta = currentScrollY - lastScrollY;
        const isScrollingDown = scrollDelta > 0;
        const heroHeight = window.innerHeight;

        if (currentScrollY > heroHeight * 0.8) {
            if (isScrollingDown && scrollDelta > 3) {
                // user scrolled down past hero - show sticky header
                stickyHeader.classList.add('visible');
                stickyHeader.classList.remove('hidden-up');
                stickyHeader.setAttribute('aria-hidden', 'false');
                mainNav.classList.add('pushed');
            } else if (!isScrollingDown && scrollDelta < -3) {
                // user scrolled up - hide sticky header
                stickyHeader.classList.remove('visible');
                stickyHeader.classList.add('hidden-up');
                stickyHeader.setAttribute('aria-hidden', 'true');
                mainNav.classList.remove('pushed');
            }
        } else {
            // still in hero section - keep hidden
            stickyHeader.classList.remove('visible', 'hidden-up');
            stickyHeader.setAttribute('aria-hidden', 'true');
            mainNav.classList.remove('pushed');
        }

        lastScrollY = currentScrollY;
    }

    // throttle scroll events using requestAnimationFrame for performance
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                handleStickyHeader();
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    // 3. Mobile menu toggle (hamburger)
    menuToggle.addEventListener('click', () => {
        const isExpanded = navLinks.classList.toggle('active');
        menuToggle.classList.toggle('active');
        menuToggle.setAttribute('aria-expanded', isExpanded);
        
        // handle dropdowns inside mobile menu
        const dropdowns = navLinks.querySelectorAll('.dropdown');
        dropdowns.forEach(drop => {
            const link = drop.querySelector('a');
            link.addEventListener('click', (e) => {
                if (window.innerWidth <= 768) {
                    e.preventDefault();
                    drop.classList.toggle('active');
                    const expanded = drop.classList.contains('active');
                    link.setAttribute('aria-expanded', expanded);
                }
            });
        });
    });

    // Close mobile menu after clicking a link (except dropdown triggers)
    navLinks.querySelectorAll('a:not([aria-haspopup])').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            menuToggle.classList.remove('active');
            menuToggle.setAttribute('aria-expanded', 'false');
        });
    });

    // 4. Image gallery functions (update main image, thumbnails)
    function updateMainImage(index) {
        currentImageIndex = index;
        const img = galleryImages[index];
        
        // fade out / scale effect for smooth transition
        mainImage.style.opacity = '0';
        mainImage.style.transform = 'scale(1.05)';
        
        setTimeout(() => {
            mainImage.src = img.src;
            mainImage.alt = img.alt;
            mainImage.setAttribute('data-high-res', img.highRes);
            zoomPreviewImg.src = img.highRes;
            mainImage.style.opacity = '1';
            mainImage.style.transform = 'scale(1)';
            imageCounter.textContent = `${index + 1} / ${galleryImages.length}`;
        }, 200);

        // update active thumbnail
        thumbnailStrip.querySelectorAll('.thumb').forEach((thumb, i) => {
            thumb.classList.toggle('active', i === index);
        });
    }

    // previous / next buttons
    galleryPrev.addEventListener('click', () => {
        if (currentImageIndex > 0) updateMainImage(currentImageIndex - 1);
    });

    galleryNext.addEventListener('click', () => {
        if (currentImageIndex < galleryImages.length - 1) updateMainImage(currentImageIndex + 1);
    });

    // thumbnail click handler
    thumbnailStrip.querySelectorAll('.thumb').forEach(thumb => {
        thumb.addEventListener('click', () => {
            const index = parseInt(thumb.dataset.index);
            updateMainImage(index);
        });
    });

    // 5. Zoom effect on main image (desktop)
    mainImageContainer.addEventListener('mousemove', (e) => {
        const rect = mainImageContainer.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // move the lens overlay
        zoomLens.style.left = `${x}px`;
        zoomLens.style.top = `${y}px`;

        const xPercent = (x / rect.width) * 100;
        const yPercent = (y / rect.height) * 100;

        // set zoom origin for the preview image
        zoomPreviewImg.style.transformOrigin = `${xPercent}% ${yPercent}%`;
    });

    mainImageContainer.addEventListener('mouseenter', () => {
        zoomPreviewImg.style.transform = 'scale(2)';
        zoomLens.style.opacity = '1';   // ensure lens is visible
    });

    mainImageContainer.addEventListener('mouseleave', () => {
        zoomPreviewImg.style.transform = 'scale(1.5)';
        zoomPreviewImg.style.transformOrigin = 'center center';
        zoomLens.style.opacity = '0';
    });

    // 6. Touch swipe support for mobile gallery
    let touchStartX = 0;
    mainImageContainer.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    mainImageContainer.addEventListener('touchend', (e) => {
        const touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
            if (diff > 0 && currentImageIndex < galleryImages.length - 1) {
                updateMainImage(currentImageIndex + 1);
            } else if (diff < 0 && currentImageIndex > 0) {
                updateMainImage(currentImageIndex - 1);
            }
        }
    }, { passive: true });

    // 7. Manufacturing process tabs (show/hide panels)
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;
            
            // deactivate all buttons and panels
            tabBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
            
            tabPanels.forEach(panel => {
                panel.classList.remove('active');
                panel.hidden = true;
            });
            // activate the selected panel
            const activePanel = document.getElementById(`tab-${tabId}`);
            activePanel.classList.add('active');
            activePanel.hidden = false;
        });
    });

    // 8. Scroll reveal animation (triggers when elements come into view)
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target); // only trigger once
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -60px 0px'  // slight offset for better UX
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // 9. Contact form validation and submission simulation
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;
        
        // check all required fields
        const inputs = contactForm.querySelectorAll('input[required]');
        inputs.forEach(input => {
            const group = input.closest('.form-group');
            if (!input.value.trim()) {
                isValid = false;
                group.classList.add('error');
            } else {
                group.classList.remove('error');
            }
        });

        // email format validation
        const email = contactForm.querySelector('input[type="email"]');
        if (email && email.value && (!email.value.includes('@') || !email.value.includes('.'))) {
            isValid = false;
            email.closest('.form-group').classList.add('error');
        }

        if (isValid) {
            // simulate form submission (loading state, then success)
            submitBtn.classList.add('btn-loading');
            submitBtn.disabled = true;
            
            setTimeout(() => {
                submitBtn.classList.remove('btn-loading');
                submitBtn.disabled = false;
                const btnText = submitBtn.querySelector('.btn-text');
                btnText.textContent = 'Quote Requested ✓';
                submitBtn.style.background = 'linear-gradient(135deg, #10b981, #34d399)';
                
                // reset after 3 seconds
                setTimeout(() => {
                    btnText.textContent = 'Request Custom Quote';
                    submitBtn.style.background = '';
                    contactForm.reset();
                }, 3000);
            }, 2000);
        }
    });

    // clear validation error on input
    contactForm.querySelectorAll('input').forEach(input => {
        input.addEventListener('input', () => {
            input.closest('.form-group').classList.remove('error');
        });
    });

    // 10. Keyboard navigation for gallery (left/right arrows)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' && currentImageIndex > 0) {
            updateMainImage(currentImageIndex - 1);
        } else if (e.key === 'ArrowRight' && currentImageIndex < galleryImages.length - 1) {
            updateMainImage(currentImageIndex + 1);
        }
    });

    // 11. Smooth scroll with offset for fixed header
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const target = document.querySelector(targetId);
            if (!target) return;

            // adjust offset based on whether sticky header is active
            const headerOffset = mainNav.classList.contains('pushed') ? 140 : 90;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        });
    });

    // 12. Resize handler: close mobile menu when resizing to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            if (window.innerWidth > 1024) {
                navLinks.classList.remove('active');
                menuToggle.classList.remove('active');
            }
        }, 200);
    });

    // console greeting (just for fun)
    console.log('%c Mangalam HDPE Pipes ', 'background: linear-gradient(135deg,#1a1f4b,#e85d04); color: white; padding: 6px 12px; border-radius: 6px; font-weight: 700;', 'Launch-ready build initialized');
});