// Hero Slider
const heroSlider = () => {
  const slides = document.querySelectorAll('.hero-slider .slide');
  const prevBtn = document.querySelector('.slider-controls .prev');
  const nextBtn = document.querySelector('.slider-controls .next');
  let currentSlide = 0;
  
  const showSlide = (index) => {
    slides.forEach(slide => slide.classList.remove('active'));
    slides[index].classList.add('active');
  };
  
  prevBtn.addEventListener('click', () => {
    currentSlide = (currentSlide - 1 + slides.length) % slides.length;
    showSlide(currentSlide);
  });
  
  nextBtn.addEventListener('click', () => {
    currentSlide = (currentSlide + 1) % slides.length;
    showSlide(currentSlide);
  });
  
  // Auto slide change every 6 seconds
  setInterval(() => {
    currentSlide = (currentSlide + 1) % slides.length;
    showSlide(currentSlide);
  }, 6000);
};

// Load featured destinations from Firebase
const loadFeaturedDestinations = async () => {
  try {
    const snapshot = await db.collection('tours')
      .where('featured', '==', true)
      .limit(6)
      .get();
    
    const destinationsGrid = document.querySelector('.destination-grid');
    destinationsGrid.innerHTML = '';
    
    snapshot.forEach(doc => {
      const tour = doc.data();
      const destinationCard = `
        <div class="destination-card" data-id="${doc.id}">
          <div class="card-image" style="background-image: url('${tour.image}')"></div>
          <div class="card-content">
            <h3>${tour.title}</h3>
            <div class="location">
              <i class="fas fa-map-marker-alt"></i>
              <span>${tour.location}</span>
            </div>
            <div class="card-meta">
              <span class="price">From ₹${tour.price}</span>
              <span class="duration">${tour.duration} Days</span>
            </div>
            <a href="package-details.html?id=${doc.id}" class="btn">View Tour</a>
          </div>
        </div>
      `;
      destinationsGrid.innerHTML += destinationCard;
    });
  } catch (error) {
    console.error("Error loading featured destinations: ", error);
  }
};

// Initialize mobile menu
const initMobileMenu = () => {
  const menuBtn = document.querySelector('.mobile-menu');
  const navLinks = document.querySelector('.nav-links');
  
  menuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });
};

// Initialize the page
document.addEventListener('DOMContentLoaded', () => {
  heroSlider();
  loadFeaturedDestinations();
  initMobileMenu();
});

// mobile
 document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');
    const closeBtn = document.getElementById('close-btn');
    
    hamburger.addEventListener('click', function() {
      navLinks.classList.add('show');
    });
    
    closeBtn.addEventListener('click', function() {
      navLinks.classList.remove('show');
    });
  });