(function () {
  var gallery = document.getElementById('heroModelGallery');
  if (!gallery) return;

  var config = window.ARAB_MODEL_GALLERY || {};
  var models = Array.isArray(config.models) ? config.models.slice(0, 6) : [];
  var circles = Array.from(gallery.querySelectorAll('.model-orbit'));
  var placeholder = document.getElementById('heroModelPlaceholder');
  var frontImage = document.getElementById('heroModelImage');
  var backImage = document.getElementById('heroModelImageNext');
  var imageCache = new Map();
  var activeIndex = -1;
  var nextIndex = 0;
  var cycleTimer = 0;
  var crossfadeTimer = 0;
  var orbitDuration = Math.max(12000, Number(config.orbitDurationMs) || 36000);
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function preload(source) {
    if (!source) return Promise.reject(new Error('No image source configured.'));
    if (!imageCache.has(source)) {
      imageCache.set(source, new Promise(function (resolve, reject) {
        var image = new Image();
        image.onload = function () { resolve(image); };
        image.onerror = function () { reject(new Error('Image failed to load: ' + source)); };
        image.src = source;
      }));
    }
    return imageCache.get(source);
  }

  function setActive(index) {
    if (activeIndex >= 0 && circles[activeIndex]) circles[activeIndex].classList.remove('is-active');
    activeIndex = index;
    if (circles[activeIndex]) circles[activeIndex].classList.add('is-active');
  }

  function showFallback(label) {
    placeholder.querySelector('small').textContent = label || 'Featured fashion look';
    placeholder.hidden = false;
    frontImage.hidden = true;
    backImage.hidden = true;
  }

  function showInitial() {
    var opening = config.central || {};
    placeholder.querySelector('small').textContent = opening.label || 'Featured fashion look';
    preload(opening.src).then(function (loadedImage) {
      frontImage.src = loadedImage.src;
      frontImage.alt = opening.label || 'Featured Arab Boutique fashion look';
      frontImage.hidden = false;
      frontImage.classList.add('is-current');
      placeholder.hidden = true;
    }).catch(function () {
      showFallback(opening.label);
    });
  }

  function transitionTo(index) {
    var model = models[index];
    if (!model) return;
    preload(model.src).then(function (loadedImage) {
      window.clearTimeout(crossfadeTimer);
      backImage.src = loadedImage.src;
      backImage.alt = model.label || 'Featured Arab Boutique fashion look';
      backImage.hidden = false;
      backImage.removeAttribute('aria-hidden');
      backImage.classList.remove('is-current');
      void backImage.offsetWidth;
      backImage.classList.add('is-current');
      frontImage.classList.remove('is-current');
      frontImage.setAttribute('aria-hidden', 'true');
      placeholder.hidden = true;

      crossfadeTimer = window.setTimeout(function () {
        frontImage.hidden = true;
        frontImage.classList.remove('is-current');
        var previous = frontImage;
        frontImage = backImage;
        backImage = previous;
      }, reducedMotion.matches ? 0 : 850);
    }).catch(function () {
      if (circles[index]) circles[index].classList.add('image-unavailable');
      // Keep the current central photo visible if a later photo cannot load.
    });
  }

  circles.forEach(function (circle, index) {
    var model = models[index];
    var image = circle.querySelector('img');
    var label = circle.querySelector('span');
    if (!model) {
      circle.hidden = true;
      return;
    }
    label.textContent = String(index + 1).padStart(2, '0');
    preload(model.src).then(function (loadedImage) {
      image.src = loadedImage.src;
      image.hidden = false;
      label.hidden = true;
    }).catch(function () {
      circle.classList.add('image-unavailable');
      label.hidden = false;
      label.textContent = String(index + 1).padStart(2, '0');
    });
  });

  function finishOrbit() {
    if (reducedMotion.matches || !models.length) return;
    setActive(nextIndex);
    transitionTo(nextIndex);
    nextIndex = (nextIndex + 1) % models.length;
    cycleTimer = window.setTimeout(finishOrbit, orbitDuration);
  }

  showInitial();
  if (models.length && !reducedMotion.matches) {
    setActive(0);
    cycleTimer = window.setTimeout(finishOrbit, orbitDuration);
  }

  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener('change', function () {
      window.clearTimeout(cycleTimer);
      if (reducedMotion.matches) setActive(-1);
      else if (models.length) {
        cycleTimer = window.setTimeout(finishOrbit, orbitDuration);
      }
    });
  }
}());
