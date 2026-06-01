document.addEventListener('DOMContentLoaded', () => {

    // ── Auth Navbar ──────────────────────────────────────────────
    const navAuth = document.getElementById('nav-auth');

    function renderNavAuth() {
        const raw = localStorage.getItem('bs_user');
        const user = raw ? JSON.parse(raw) : null;

        if (user) {
            // Logged-in state: avatar + name + dropdown
            const initials = user.name
                ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
                : '??';

            navAuth.innerHTML = `
                <div class="user-menu" id="user-menu">
                    <button class="user-avatar-btn" id="user-avatar-btn" aria-haspopup="true" aria-expanded="false">
                        <span class="user-avatar">${initials}</span>
                        <span class="user-name">${user.name.split(' ')[0]}</span>
                        <i class="fas fa-chevron-down user-chevron"></i>
                    </button>
                    <div class="user-dropdown" id="user-dropdown" role="menu">
                        <div class="user-dropdown-header">
                            <strong>${user.name}</strong>
                            <small>${user.email}</small>
                        </div>
                        <hr class="dropdown-divider">
                        <button class="dropdown-item" id="sign-out-btn" role="menuitem">
                            <i class="fas fa-sign-out-alt"></i> Sign Out
                        </button>
                    </div>
                </div>`;

            // Toggle dropdown
            const avatarBtn = document.getElementById('user-avatar-btn');
            const dropdown  = document.getElementById('user-dropdown');

            avatarBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const open = dropdown.classList.toggle('open');
                avatarBtn.setAttribute('aria-expanded', open);
            });

            // Close on outside click
            document.addEventListener('click', () => {
                dropdown.classList.remove('open');
                avatarBtn.setAttribute('aria-expanded', 'false');
            });

            // Sign Out
            document.getElementById('sign-out-btn').addEventListener('click', () => {
                localStorage.removeItem('bs_user');
                renderNavAuth();
                // Brief visual feedback
                showToast('👋 You have been signed out.');
            });

        } else {
            // Logged-out state
            navAuth.innerHTML = `
                <a href="menu/login.html" class="btn-text" id="nav-signin-btn">Sign In</a>
                <a href="menu/login.html?tab=signup" class="btn-primary" id="nav-signup-btn">Sign Up</a>`;
        }
    }

    renderNavAuth();

    // ── Hamburger / Mobile Nav ──────────────────────────────────────
    const hamburgerBtn  = document.getElementById('hamburger-btn');
    const mobileNav     = document.getElementById('mobile-nav');
    const mobileNavAuth = document.getElementById('mobile-nav-auth');

    function syncMobileNavAuth() {
        if (!mobileNavAuth) return;
        const raw  = localStorage.getItem('bs_user');
        const user = raw ? JSON.parse(raw) : null;
        if (user) {
            mobileNavAuth.innerHTML = `
                <a href="#" id="mobile-signout-btn" style="font-size:18px; color:#f07070;">Sign Out</a>`;
            document.getElementById('mobile-signout-btn').addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('bs_user');
                renderNavAuth();
                syncMobileNavAuth();
                closeMobileNav();
                showToast(' You have been signed out.');
            });
        } else {
            mobileNavAuth.innerHTML = `
                <a href="menu/login.html" style="font-size:18px;">Sign In</a>
                <a href="menu/login.html?tab=signup" class="btn-primary" style="font-size:15px;">Sign Up Free</a>`;
        }
    }
    syncMobileNavAuth();

    function openMobileNav() {
        mobileNav.style.display = 'flex';
        // Force reflow so the transition plays
        void mobileNav.offsetWidth;
        mobileNav.classList.add('open');
        hamburgerBtn.classList.add('open');
        hamburgerBtn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function closeMobileNav() {
        mobileNav.classList.remove('open');
        hamburgerBtn.classList.remove('open');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        // Hide after transition to avoid the element blocking clicks
        setTimeout(() => {
            if (!mobileNav.classList.contains('open')) {
                mobileNav.style.display = 'none';
            }
        }, 380);
    }

    if (hamburgerBtn && mobileNav) {
        // Initialise hidden
        mobileNav.style.display = 'none';

        hamburgerBtn.addEventListener('click', () => {
            if (mobileNav.classList.contains('open')) {
                closeMobileNav();
            } else {
                openMobileNav();
            }
        });

        // Close when a link is clicked
        mobileNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => closeMobileNav());
        });

        // Close on Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
                closeMobileNav();
            }
        });
    }

    // ── Sign-Up Required Modal 
    const signupModal   = document.getElementById('signup-modal');
    const modalCloseBtn = document.getElementById('signup-modal-close');

    function openSignupModal() {
        signupModal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }
    function closeSignupModal() {
        signupModal.classList.remove('open');
        document.body.style.overflow = '';
    }

    // Close on backdrop click
    signupModal.addEventListener('click', (e) => {
        if (e.target === signupModal) closeSignupModal();
    });
    // Close on X button
    modalCloseBtn.addEventListener('click', closeSignupModal);
    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && signupModal.classList.contains('open')) closeSignupModal();
    });

    // ── Product Detail Modal ─────────────────────────────────────────
    const productModal    = document.getElementById('product-modal');
    const productModalImg = document.getElementById('product-modal-img');
    const productModalName  = document.getElementById('product-modal-name');
    const productModalDesc  = document.getElementById('product-modal-desc');
    const productModalPrice = document.getElementById('product-modal-price');
    const productModalOrder = document.getElementById('product-modal-order');
    const productModalClose = document.getElementById('product-modal-close');

    let currentProduct = { name: '', price: 0 };

    function openProductModal(data) {
        currentProduct = { name: data.name, price: parseFloat(data.price) };
        productModalImg.src  = data.img;
        productModalImg.alt  = data.name;
        productModalName.textContent  = data.name;
        productModalDesc.textContent  = data.desc;
        productModalPrice.textContent = '$' + parseFloat(data.price).toFixed(2);
        productModal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeProductModal() {
        productModal.classList.remove('open');
        document.body.style.overflow = '';
    }

    // Click any product card (but NOT the Order Now button) → open modal
    document.addEventListener('click', (e) => {
        // Don't open modal if they clicked the Order Now button
        if (e.target.closest('.order-now-btn')) return;

        const card = e.target.closest('.product-preview');
        if (!card) return;

        openProductModal({
            img:   card.dataset.img,
            name:  card.dataset.name,
            desc:  card.dataset.desc,
            price: card.dataset.price
        });
    });

    // Close modal
    if (productModalClose) {
        productModalClose.addEventListener('click', closeProductModal);
    }
    if (productModal) {
        productModal.addEventListener('click', (e) => {
            if (e.target === productModal) closeProductModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && productModal.classList.contains('open')) closeProductModal();
        });
    }

    // "Add to Cart" inside the modal
    if (productModalOrder) {
        productModalOrder.addEventListener('click', () => {
            const user = localStorage.getItem('bs_user');
            if (!user) {
                closeProductModal();
                openSignupModal();
                return;
            }
            const name  = currentProduct.name;
            const price = currentProduct.price;
            const existing = cart.find(i => i.name === name);
            if (existing) {
                existing.qty++;
            } else {
                cart.push({ name, price, qty: 1 });
            }
            saveCart();
            renderCart();
            closeProductModal();
            // showToast(`🛒 ${name} added to cart!`);
            cartBadge.classList.remove('bounce');
            void cartBadge.offsetWidth;
            cartBadge.classList.add('bounce');
        });
    }

    // ── Shopping Cart 
    let cart = JSON.parse(localStorage.getItem('bs_cart') || '[]');

    const cartIconBtn  = document.getElementById('cart-icon-btn');
    const cartBadge    = document.getElementById('cart-badge');
    const cartSidebar  = document.getElementById('cart-sidebar');
    const cartOverlay  = document.getElementById('cart-overlay');
    const cartCloseBtn = document.getElementById('cart-close-btn');
    const cartItemsEl  = document.getElementById('cart-items');
    const cartEmptyEl  = document.getElementById('cart-empty');
    const cartFooterEl = document.getElementById('cart-footer');
    const cartSubtotal = document.getElementById('cart-subtotal');
    const cartTotal    = document.getElementById('cart-total');
    const cartClearBtn = document.getElementById('cart-clear-btn');
    const cartCheckout = document.getElementById('cart-checkout-btn');

    function saveCart() {
        localStorage.setItem('bs_cart', JSON.stringify(cart));
    }

    function updateBadge() {
        const count = cart.reduce((sum, i) => sum + i.qty, 0);
        cartBadge.textContent = count;
        cartBadge.classList.toggle('has-items', count > 0);
    }

    function calcTotal() {
        return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    }

    function renderCart() {
        cartItemsEl.innerHTML = '';
        const hasItems = cart.length > 0;
        cartEmptyEl.style.display  = hasItems ? 'none'  : 'flex';
        cartFooterEl.style.display = hasItems ? 'block' : 'none';

        cart.forEach((item, idx) => {
            const row = document.createElement('div');
            row.className = 'cart-item';
            row.innerHTML = `
                <div class="cart-item-info">
                    <span class="cart-item-name">${item.name}</span>
                    <span class="cart-item-unit-price">$${item.price.toFixed(2)} each</span>
                </div>
                <div class="cart-item-controls">
                    <button class="cart-qty-btn" data-idx="${idx}" data-action="decrease">&#8722;</button>
                    <span class="cart-qty">${item.qty}</span>
                    <button class="cart-qty-btn" data-idx="${idx}" data-action="increase">&#43;</button>
                    <span class="cart-item-subtotal">$${(item.price * item.qty).toFixed(2)}</span>
                    <button class="cart-remove-btn" data-idx="${idx}" aria-label="Remove item">
                        <i class="fas fa-times"></i>
                    </button>
                </div>`;
            cartItemsEl.appendChild(row);
        });

        const total = calcTotal();
        cartSubtotal.textContent = '$' + total.toFixed(2);
        cartTotal.textContent    = '$' + total.toFixed(2);
        updateBadge();
    }

    function openCart() {
        cartSidebar.classList.add('open');
        cartOverlay.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeCart() {
        cartSidebar.classList.remove('open');
        cartOverlay.classList.remove('open');
        document.body.style.overflow = '';
    }

    cartIconBtn.addEventListener('click', openCart);
    cartCloseBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    cartItemsEl.addEventListener('click', (e) => {
        const qtyBtn    = e.target.closest('.cart-qty-btn');
        const removeBtn = e.target.closest('.cart-remove-btn');

        if (qtyBtn) {
            const idx    = parseInt(qtyBtn.dataset.idx);
            const action = qtyBtn.dataset.action;
            if (action === 'increase') {
                cart[idx].qty++;
            } else {
                cart[idx].qty--;
                if (cart[idx].qty <= 0) cart.splice(idx, 1);
            }
            saveCart();
            renderCart();
        }

        if (removeBtn) {
            const idx = parseInt(removeBtn.dataset.idx);
            cart.splice(idx, 1);
            saveCart();
            renderCart();
        }
    });

    cartClearBtn.addEventListener('click', () => {
        cart = [];
        saveCart();
        renderCart();
        showToast('🗑️ Cart cleared!');
    });

    cartCheckout.addEventListener('click', () => {
        const user = localStorage.getItem('bs_user');
        if (!user) {
            closeCart();
            openSignupModal();
        } else {
            if (cart.length === 0) {
                showToast('⚠️ Your cart is empty!');
                return;
            }
            closeCart();
            openPaymentModal();
        }
    });

    // ── Checkout / Payment Flow ──────────────────────────────────
    function openPaymentModal() {
        Swal.fire({
            title: 'Select Payment',
            text: `Total amount: $${calcTotal().toFixed(2)}. How would you like to pay?`,
            icon: 'question',
            showCancelButton: true,
            showDenyButton: true,
            confirmButtonText: '<i class="fas fa-money-bill-wave"></i> Pay by Cash',
            confirmButtonColor: '#E6B97E',
            denyButtonText: '<i class="fas fa-qrcode"></i> Pay by QR Code',
            denyButtonColor: '#2B1B12',
            cancelButtonText: 'Cancel'
        }).then((result) => {
            if (result.isConfirmed) {
                completeOrder('Cash');
            } else if (result.isDenied) {
                proceedPayment('qr');
            }
        });
    }

    window.proceedPayment = function(method) {
        if (method === 'qr') {
            Swal.fire({
                title: 'Scan to Pay',
                html: `
                    <p style="font-size:16px;">Total due: <strong style="color:var(--accent-color); font-size:18px;">$${calcTotal().toFixed(2)}</strong></p>
                    <div style="background:#fff; padding:20px; display:inline-block; border-radius:12px; margin:20px 0; border: 1px solid #F0E6D2;">
                        <img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=G+One+Coffee+Payment+$${calcTotal().toFixed(2)}" alt="QR Code" style="display: block;">
                    </div>
                    <p style="font-size:13px; color:var(--text-light);">Please scan the QR code with your banking app.</p>
                `,
                confirmButtonText: 'I Have Paid',
                confirmButtonColor: '#E6B97E'
            }).then((result) => {
                if (result.isConfirmed) {
                    completeOrder('QR Code');
                }
            });
        }
    }

    window.completeOrder = function(method) {

        Swal.fire({
            title: 'Payment Successful!',
            text: 'Your order was placed via ' + method + '. Thank you!',
            icon: 'success',
            confirmButtonColor: '#E6B97E',
            confirmButtonText: 'Awesome!'
        });
        cart = [];
        saveCart();
        renderCart();
    }

    // Intercept every "Order Now" button
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.order-now-btn');
        if (!btn) return;
        const user = localStorage.getItem('bs_user');
        if (!user) {
            openSignupModal();
        } else {
            const name  = btn.dataset.item  || 'Item';
            const price = parseFloat(btn.dataset.price) || 0;
            const existing = cart.find(i => i.name === name);
            if (existing) {
                existing.qty++;
            } else {
                cart.push({ name, price, qty: 1 });
            }
            saveCart();
            renderCart();
            // showToast(` ${name} added to cart!`);
            // Animate badge
            cartBadge.classList.remove('bounce');
            void cartBadge.offsetWidth;
            cartBadge.classList.add('bounce');
        }
    });

    // Init from storage
    renderCart();

    // ── Toast notification with SweetAlert2
    function showToast(msg) {
        let marginRight = 20;
        const cartIcon = document.getElementById('cart-icon-btn');
        if (cartIcon) {
            const rect = cartIcon.getBoundingClientRect();
            // Calculate distance from right side of screen to vertically center the toast under the cart icon
            marginRight = window.innerWidth - rect.right - 160 + (rect.width / 2);
            if (marginRight < 20) marginRight = 20;
        }

        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: msg,
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            background: '#2B1B12',
            color: '#f5e6c8',
            iconColor: '#E6B97E',
            customClass: {
                container: 'toast-under-cart'
            },
            didOpen: (toast) => {
                toast.style.marginRight = `${marginRight}px`;
            }
        });
    }

    // ── Smooth scrolling 
    document.addEventListener('click', (e) => {
        const link = e.target.closest('.nav-links a, .btn-primary[href^="#"]');
        if (!link) return;
        const targetId = link.getAttribute('href');
        if (targetId && targetId.startsWith('#')) {
            e.preventDefault();
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                window.scrollTo({ top: targetEl.offsetTop - 80, behavior: 'smooth' });
            }
        }
    });

    // ── Scroll animation for header 
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.backgroundColor = 'rgba(43, 27, 18, 0.95)';
            header.style.padding = '10px 0';
            header.style.position = 'fixed';
            header.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        } else {
            header.style.backgroundColor = 'transparent';
            header.style.padding = '20px 0';
            header.style.position = 'absolute';
            header.style.boxShadow = 'none';
        }
    });

    // ── Subscribe form ───────────────────────────────────────────
    const subscribeForm = document.querySelector('.subscribe-form');
    if (subscribeForm) {
        subscribeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = subscribeForm.querySelector('input[type="email"]');
            if (emailInput.value) {
                showToast(` Subscribed with ${emailInput.value}!`);
                emailInput.value = '';
            }
        });
    }

    //  Menu card hover 
    const menuCards = document.querySelectorAll('.menu-card');
    menuCards.forEach(card => {
        card.addEventListener('mouseenter', () => { card.style.borderColor = '#E6B97E'; });
        card.addEventListener('mouseleave', () => { card.style.borderColor = '#F0E6D2'; });
    });

    // Highlights & Attractions Slider
    const haSlide = document.getElementById('haSlide');
    const haPrev  = document.getElementById('haPrev');
    const haNext  = document.getElementById('haNext');

    if (haSlide && haPrev && haNext) {
        const items = Array.from(haSlide.querySelectorAll('.ha-item'));
        let activeIndex = 0;
        let autoPlayInterval;

        function setActive(index) {
            // Clamp: wrap around
            activeIndex = (index + items.length) % items.length;

            items.forEach((item, i) => {
                if (i < activeIndex) {
                    // Cards before active 
                    item.classList.remove('active');
                    item.classList.add('ha-hidden');
                } else if (i === activeIndex) {
                    // Active card 
                    item.classList.add('active');
                    item.classList.remove('ha-hidden');
                } else {
                    // Cards after active 
                    item.classList.remove('active', 'ha-hidden');
                }
            });
        }

        function resetAutoPlay() {
            clearInterval(autoPlayInterval);
            autoPlayInterval = setInterval(() => {
                setActive(activeIndex + 1);
            }, 5000);
        }

        haNext.addEventListener('click', () => { 
            setActive(activeIndex + 1); 
            resetAutoPlay(); 
        });
        
        haPrev.addEventListener('click', () => { 
            setActive(activeIndex - 1); 
            resetAutoPlay(); 
        });

        // Click a thumbnail to jump to it
        items.forEach((item, i) => {
            item.addEventListener('click', () => {
                if (i !== activeIndex) {
                    setActive(i);
                    resetAutoPlay();
                }
            });
        });

        // Initialise
        setActive(0);
        resetAutoPlay();
         // Start the 5-second interval
    }

    // Scroll Reveal Animations 
    const revealElements = document.querySelectorAll('.scroll-reveal');
    if (revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target); 
                }
            });
        }, {
            root: null,
            rootMargin: '0px',
            threshold: 0.15
        });

        revealElements.forEach(el => revealObserver.observe(el));
    }
});
