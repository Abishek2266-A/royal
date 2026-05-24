document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initTestimonials();
  initBookingForm();
  initRoomFilters();
});

/* ==========================================================================
   NAVIGATION EFFECTS
   ========================================================================== */
function initNavigation() {
  const header = document.querySelector('header');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNavPanel = document.querySelector('.mobile-nav-panel');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  // Sticky header on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Toggle mobile menu
  if (menuToggle && mobileNavPanel) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileNavPanel.classList.contains('open');
      if (isOpen) {
        mobileNavPanel.classList.remove('open');
        menuToggle.innerHTML = '&#9776;'; // Hamburger icon
      } else {
        mobileNavPanel.classList.add('open');
        menuToggle.innerHTML = '&times;'; // Cross icon
      }
    });

    // Close panel on link click
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileNavPanel.classList.remove('open');
        menuToggle.innerHTML = '&#9776;';
      });
    });
  }
}

/* ==========================================================================
   TESTIMONIALS SLIDER
   ========================================================================== */
function initTestimonials() {
  const items = document.querySelectorAll('.testimonial-item');
  const dots = document.querySelectorAll('.testimonial-dot');
  
  if (items.length === 0) return;
  
  let currentIndex = 0;
  let slideInterval;

  function showSlide(index) {
    items.forEach(item => item.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    items[index].classList.add('active');
    dots[index].classList.add('active');
    currentIndex = index;
  }

  function nextSlide() {
    let next = (currentIndex + 1) % items.length;
    showSlide(next);
  }

  // Dot navigation click
  dots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      clearInterval(slideInterval);
      const targetIndex = parseInt(e.target.getAttribute('data-index'));
      showSlide(targetIndex);
      startAutoSlide();
    });
  });

  function startAutoSlide() {
    slideInterval = setInterval(nextSlide, 5000); // changes every 5 seconds
  }

  startAutoSlide();
}

/* ==========================================================================
   BOOKING PAGE CALCULATOR & FLOW
   ========================================================================== */
function initBookingForm() {
  const bookingForm = document.getElementById('hotel-booking-form');
  if (!bookingForm) return;

  // Form Fields
  const checkinInput = document.getElementById('checkin');
  const checkoutInput = document.getElementById('checkout');
  const roomSelect = document.getElementById('room-type');
  const guestsSelect = document.getElementById('guests');
  const extraCheckboxes = document.querySelectorAll('.extra-checkbox');

  // Summary Elements
  const summaryRoomType = document.getElementById('sum-room-type');
  const summaryNights = document.getElementById('sum-nights');
  const summaryRate = document.getElementById('sum-rate');
  const summaryRoomTotal = document.getElementById('sum-room-total');
  const summaryExtrasList = document.getElementById('sum-extras-list');
  const summaryTotal = document.getElementById('sum-total');

  // Modal elements
  const modalOverlay = document.getElementById('booking-modal-overlay');
  const modalCloseBtn = document.getElementById('modal-close-btn');

  // Parse URL Parameters
  const urlParams = new URLSearchParams(window.location.search);
  const paramRoom = urlParams.get('room');
  const paramCheckin = urlParams.get('checkin');
  const paramCheckout = urlParams.get('checkout');
  const paramGuests = urlParams.get('guests');

  if (paramRoom) roomSelect.value = paramRoom;
  if (paramCheckin) checkinInput.value = paramCheckin;
  if (paramCheckout) checkoutInput.value = paramCheckout;
  if (paramGuests) guestsSelect.value = paramGuests;

  // Set minimum date bounds (cannot select past dates)
  const today = new Date().toISOString().split('T')[0];
  checkinInput.min = today;
  
  // Update checkout min bounds when check-in changes
  checkinInput.addEventListener('change', () => {
    const checkinVal = checkinInput.value;
    if (checkinVal) {
      const minCheckout = new Date(checkinVal);
      minCheckout.setDate(minCheckout.getDate() + 1);
      checkoutInput.min = minCheckout.toISOString().split('T')[0];
      
      // If checkout is now before checkin, clear it
      if (checkoutInput.value && checkoutInput.value < checkoutInput.min) {
        checkoutInput.value = checkoutInput.min;
      }
    }
    calculateBooking();
  });

  checkoutInput.addEventListener('change', calculateBooking);
  roomSelect.addEventListener('change', calculateBooking);
  guestsSelect.addEventListener('change', calculateBooking);
  extraCheckboxes.forEach(cb => cb.addEventListener('change', calculateBooking));

  // Prices Setup
  const roomRates = {
    'deluxe': 18000,
    'executive': 32000,
    'penthouse': 75000
  };

  const roomNames = {
    'deluxe': 'Grand Deluxe Room',
    'executive': 'Executive Ocean Suite',
    'penthouse': 'Royal Penthouse Suite'
  };

  const extraPrices = {
    'spa': 8500,
    'dining': 4500,
    'transfer': 3000
  };

  function calculateBooking() {
    const checkinVal = checkinInput.value;
    const checkoutVal = checkoutInput.value;
    const roomType = roomSelect.value;
    
    if (!checkinVal || !checkoutVal || !roomType) {
      return;
    }

    const checkinDate = new Date(checkinVal);
    const checkoutDate = new Date(checkoutVal);
    
    // Calculate nights
    const diffTime = Math.abs(checkoutDate - checkinDate);
    const diffNights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffNights <= 0) {
      summaryNights.textContent = '0';
      summaryTotal.textContent = '₹0';
      return;
    }

    // Base rate calculation
    const rate = roomRates[roomType];
    const roomTotal = rate * diffNights;

    // Extras calculation
    let extrasTotal = 0;
    summaryExtrasList.innerHTML = '';
    
    extraCheckboxes.forEach(checkbox => {
      if (checkbox.checked) {
        const extraKey = checkbox.value;
        const extraPrice = extraPrices[extraKey];
        extrasTotal += extraPrice;

        const li = document.createElement('li');
        li.className = 'summary-row';
        li.style.fontSize = '0.85rem';
        li.style.color = 'var(--color-text-muted)';
        
        let labelName = checkbox.nextElementSibling.childNodes[0].textContent.trim();
        li.innerHTML = `<span>+ ${labelName}</span><span>₹${extraPrice}</span>`;
        summaryExtrasList.appendChild(li);
      }
    });

    const grandTotal = roomTotal + extrasTotal;

    // Update UI elements
    summaryRoomType.textContent = roomNames[roomType];
    summaryNights.textContent = `${diffNights} Night${diffNights > 1 ? 's' : ''}`;
    summaryRate.textContent = `₹${rate}/night`;
    summaryRoomTotal.textContent = `₹${roomTotal}`;
    summaryTotal.textContent = `₹${grandTotal}`;
  }

  // Initial call to set values if dates are pre-filled
  calculateBooking();

  // Form submission handler
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Check basic validation
    const nameVal = document.getElementById('fullname').value.trim();
    const emailVal = document.getElementById('email').value.trim();
    if (!nameVal || !emailVal || !checkinInput.value || !checkoutInput.value) {
      alert('Please fill out all required fields.');
      return;
    }

    // Populate modal values
    document.getElementById('modal-client-name').textContent = nameVal;
    document.getElementById('modal-dates').textContent = `${checkinInput.value} to ${checkoutInput.value}`;
    document.getElementById('modal-room-type').textContent = roomNames[roomSelect.value];
    document.getElementById('modal-total').textContent = summaryTotal.textContent;

    // Show modal
    modalOverlay.style.display = 'flex';
  });

  // Modal Close trigger
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', () => {
      modalOverlay.style.display = 'none';
      bookingForm.reset();
      
      // Reset summary default states
      summaryRoomType.textContent = 'Select a Room';
      summaryNights.textContent = '0 Nights';
      summaryRate.textContent = '₹0/night';
      summaryRoomTotal.textContent = '₹0';
      summaryExtrasList.innerHTML = '';
      summaryTotal.textContent = '₹0';
      
      // Redirect or scroll back
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/* ==========================================================================
   ROOMS FILTER & SORTING (ROOMS PAGE)
   ========================================================================== */
function initRoomFilters() {
  const filterTabs = document.querySelectorAll('.filter-tab');
  const roomCards = document.querySelectorAll('.room-card');
  const sortSelect = document.getElementById('sort-rooms');
  const gridContainer = document.querySelector('.room-grid');

  if (roomCards.length === 0) return;

  // Click on filters tab
  filterTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      
      // Toggle active class on tabs
      filterTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filterVal = tab.getAttribute('data-filter');

      roomCards.forEach(card => {
        const type = card.getAttribute('data-room-type');
        if (filterVal === 'all' || type === filterVal) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Sort function
  if (sortSelect && gridContainer) {
    sortSelect.addEventListener('change', () => {
      const sortVal = sortSelect.value;
      const visibleCards = Array.from(roomCards);

      visibleCards.sort((cardA, cardB) => {
        const priceA = parseInt(cardA.getAttribute('data-price'));
        const priceB = parseInt(cardB.getAttribute('data-price'));

        if (sortVal === 'price-low') {
          return priceA - priceB;
        } else if (sortVal === 'price-high') {
          return priceB - priceA;
        } else {
          // Default sorting (originally written order)
          return parseInt(cardA.getAttribute('data-index')) - parseInt(cardB.getAttribute('data-index'));
        }
      });

      // Detach and re-append in sorted order
      visibleCards.forEach(card => {
        gridContainer.appendChild(card);
      });
    });
  }
}
