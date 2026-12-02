/* ==========================================================================
   MUMBAI TURF LEAGUE (MTL) - GALLERY SCRIPTS (gallery.js)
   Renders filterable photo grid, lightbox modal viewer, video highlights
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  renderGalleryItems('All');
  initGalleryFilters();
});

window.addEventListener('mtl-store-synced', () => {
  renderGalleryItems('All');
});

function renderGalleryItems(filterCategory = 'All') {
  const container = document.getElementById('gallery-grid-container');
  if (!container) return;

  const gallery = window.mtlStore.getGallery();
  let filtered = gallery;
  if (filterCategory !== 'All') {
    filtered = gallery.filter(g => g.category.toLowerCase() === filterCategory.toLowerCase());
  }

  if (filtered.length === 0) {
    container.innerHTML = `<div class="col-12 text-center text-muted py-5">No media found for category "${filterCategory}".</div>`;
    return;
  }

  container.innerHTML = filtered.map(item => {
    const isVideo = item.category === 'Videos' || item.videoUrl;
    return `
      <div class="col-12 col-md-6 col-lg-4 mb-4">
        <div class="gallery-grid-item" onclick="${isVideo ? `openVideoModal('${item.videoUrl}', '${item.title}')` : `openLightboxModal('${item.imageUrl}', '${item.title}')`}">
          <img src="${item.imageUrl}" alt="${item.title}" class="img-fluid" />
          <div class="gallery-overlay">
            <span class="badge-mtl ${isVideo ? 'badge-featured' : 'badge-open'} mb-2">${item.category}</span>
            <h4 class="text-white h6 mb-0">${item.title}</h4>
            <span class="text-success small mt-1"><i class="bi ${isVideo ? 'bi-play-circle-fill' : 'bi-eye-fill'} me-1"></i>${isVideo ? 'Watch Video' : 'View Image'}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function initGalleryFilters() {
  const filterBtns = document.querySelectorAll('.gallery-filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('active', 'btn-mtl-primary'));
      filterBtns.forEach(b => b.classList.add('btn-mtl-outline'));
      e.target.classList.remove('btn-mtl-outline');
      e.target.classList.add('active', 'btn-mtl-primary');

      const cat = e.target.getAttribute('data-category');
      renderGalleryItems(cat);
    });
  });
}

window.openLightboxModal = function(imgSrc, title) {
  const modalImg = document.getElementById('lightboxModalImg');
  const modalTitle = document.getElementById('lightboxModalTitle');
  if (modalImg) modalImg.src = imgSrc;
  if (modalTitle) modalTitle.textContent = title;

  const bsModal = new bootstrap.Modal(document.getElementById('lightboxModal'));
  bsModal.show();
};

window.openVideoModal = function(videoUrl, title) {
  const container = document.getElementById('videoModalContainer');
  const modalTitle = document.getElementById('lightboxModalTitle');
  if (modalTitle) modalTitle.textContent = title;
  
  if (container) {
    container.innerHTML = `<iframe width="100%" height="400" src="${videoUrl}" title="${title}" frameborder="0" allowfullscreen></iframe>`;
  }

  const bsModal = new bootstrap.Modal(document.getElementById('lightboxModal'));
  bsModal.show();
};
