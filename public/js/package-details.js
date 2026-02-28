// Load package details from URL ID
const loadPackageDetails = async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const packageId = urlParams.get('id');
  
  if (!packageId) {
    window.location.href = 'destinations.html';
    return;
  }
  
  try {
    const doc = await db.collection('tours').doc(packageId).get();
    
    if (!doc.exists) {
      window.location.href = 'destinations.html';
      return;
    }
    
    const packageData = doc.data();
    
    // Set basic info
    document.getElementById('package-title').textContent = packageData.title;
    document.getElementById('package-location').textContent = packageData.location;
    document.getElementById('package-duration').textContent = `${packageData.duration} Days`;
    document.getElementById('package-rating').textContent = packageData.rating;
    document.getElementById('package-description').textContent = packageData.description;
    document.getElementById('package-price').textContent = `₹${packageData.price}`;
    
    // Set main image
    const mainImage = document.getElementById('main-package-image');
    mainImage.src = packageData.image;
    mainImage.alt = packageData.title;
    
    // Set gallery thumbnails
    const thumbnailGrid = document.querySelector('.thumbnail-grid');
    thumbnailGrid.innerHTML = '';
    
    if (packageData.gallery && packageData.gallery.length > 0) {
      packageData.gallery.forEach((img, index) => {
        const thumbnail = document.createElement('div');
        thumbnail.className = 'thumbnail';
        thumbnail.innerHTML = `<img src="${img}" alt="Gallery ${index + 1}">`;
        thumbnail.addEventListener('click', () => {
          mainImage.src = img;
        });
        thumbnailGrid.appendChild(thumbnail);
      });
    }
    
    // Set itinerary
    const itineraryContainer = document.getElementById('package-itinerary');
    itineraryContainer.innerHTML = '';
    
    if (packageData.itinerary && packageData.itinerary.length > 0) {
      packageData.itinerary.forEach((day, index) => {
        const dayElement = document.createElement('div');
        dayElement.className = 'itinerary-day';
        dayElement.innerHTML = `
          <h3>Day ${index + 1}: ${day.title}</h3>
          <p>${day.description}</p>
        `;
        itineraryContainer.appendChild(dayElement);
      });
    }
    
    // Set inclusions/exclusions
    const inclusionsList = document.getElementById('inclusions-list');
    const exclusionsList = document.getElementById('exclusions-list');
    
    inclusionsList.innerHTML = '';
    exclusionsList.innerHTML = '';
    
    if (packageData.inclusions && packageData.inclusions.length > 0) {
      packageData.inclusions.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        inclusionsList.appendChild(li);
      });
    }
    
    if (packageData.exclusions && packageData.exclusions.length > 0) {
      packageData.exclusions.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        exclusionsList.appendChild(li);
      });
    }
    
    // Set package types
    const packageTypesContainer = document.getElementById('package-types');
    packageTypesContainer.innerHTML = '';
    
    const types = [
      { name: 'Family Package', icon: 'fas fa-users' },
      { name: 'Couple Package', icon: 'fas fa-heart' },
      { name: 'Group Tour', icon: 'fas fa-user-friends' },
      { name: 'Solo Backpacker', icon: 'fas fa-hiking' }
    ];
    
    types.forEach(type => {
      const typeElement = document.createElement('div');
      typeElement.className = 'type';
      typeElement.innerHTML = `
        <i class="${type.icon}"></i>
        <span>${type.name}</span>
      `;
      typeElement.addEventListener('click', () => {
        document.querySelectorAll('.type').forEach(t => t.classList.remove('active'));
        typeElement.classList.add('active');
        document.getElementById('package-type').value = type.name;
      });
      packageTypesContainer.appendChild(typeElement);
    });
    
    // Set hidden fields for booking
    document.getElementById('package-id').value = packageId;
    
    // Initialize booking modal
    initBookingModal();
    
  } catch (error) {
    console.error("Error loading package details: ", error);
    window.location.href = 'destinations.html';
  }
};

// Initialize booking modal
const initBookingModal = () => {
  const modal = document.querySelector('.booking-modal');
  const bookNowBtn = document.querySelector('.book-now-btn');
  const closeModal = document.querySelector('.close-modal');
  const bookingForm = document.getElementById('booking-form');
  
  bookNowBtn.addEventListener('click', () => {
    modal.style.display = 'flex';
  });
  
  closeModal.addEventListener('click', () => {
    modal.style.display = 'none';
  });
  
  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  });
  
  bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const userId = auth.currentUser?.uid;
    const packageId = document.getElementById('package-id').value;
    const packageType = document.getElementById('package-type').value;
    const name = document.getElementById('booking-name').value;
    const email = document.getElementById('booking-email').value;
    const phone = document.getElementById('booking-phone').value;
    const date = document.getElementById('booking-date').value;
    const persons = document.getElementById('booking-persons').value;
    const notes = document.getElementById('booking-notes').value;
    
    try {
      // Get package price
      const packageDoc = await db.collection('tours').doc(packageId).get();
      const packageData = packageDoc.data();
      const totalAmount = packageData.price * persons;
      
      // Create booking
      await db.collection('bookings').add({
        userId: userId || null,
        packageId,
        packageTitle: packageData.title,
        packageType,
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
        travelDate: date,
        numberOfPersons: persons,
        specialRequirements: notes,
        totalAmount,
        bookingDate: new Date(),
        status: 'confirmed'
      });
      
      alert('Booking confirmed successfully!');
      modal.style.display = 'none';
      bookingForm.reset();
      
    } catch (error) {
      console.error("Error creating booking: ", error);
      alert('There was an error processing your booking. Please try again.');
    }
  });
};

// Initialize the page
document.addEventListener('DOMContentLoaded', loadPackageDetails);