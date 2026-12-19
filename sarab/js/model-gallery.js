(function () {
  var gallery = document.getElementById('heroModelGallery');
  if (!gallery) return;

  var config = window.ARAB_MODEL_GALLERY || { models: [] };
  var models = (config.models || []).slice(0, 6);
  var circles = Array.from(gallery.querySelectorAll('.model-orbit'));
  var mainImage = document.getElementById('heroModelImage');
  var placeholder = document.getElementById('heroModelPlaceholder');
  var loaded = new Array(models.length).fill(false);
  var transitioned = new Array(models.length).fill(false);
  var activeTimer = 0;
  var returnTimer = 0;
  var loopTimer = 0;
  var selected = -1;
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function showMain(index) {
    var model = models[index];
    if (!model) return;
    transitioned[index] = true;
    if (placeholder) {
      placeholder.querySelector('small').textContent = model.label || ('Model photo ' + String(index + 1).padStart(2, '0'));
      placeholder.hidden = loaded[index];
    }
    if (!model.src || !loaded[index]) {
      mainImage.hidden = true;
      return;
    }
    mainImage.classList.add('is-changing');
    mainImage.src = model.src;
    mainImage.hidden = false;
    requestAnimationFrame(function () { mainImage.classList.remove('is-changing'); });
  }

  function activate(index) {
    if (!models.length) return;
    selected = (index + models.length) % models.length;
    window.clearTimeout(activeTimer);
    window.clearTimeout(returnTimer);
    if (reducedMotion.matches) {
      circles.forEach(function (circle) {
        circle.classList.remove('is-active', 'is-selected');
        circle.setAttribute('aria-pressed', 'false');
      });
      showMain(selected);
      return;
    }
    circles.forEach(function (circle, i) {
      circle.classList.toggle('is-active', i === selected);
      circle.classList.remove('is-selected');
      circle.setAttribute('aria-pressed', i === selected ? 'true' : 'false');
    });
    activeTimer = window.setTimeout(function () { showMain(selected); }, 650);
    returnTimer = window.setTimeout(function () {
      if (selected === index) {
        circles[index].classList.remove('is-active');
        circles[index].classList.add('is-selected');
      }
    }, 1500);
  }

  circles.forEach(function (circle, index) {
    var model = models[index];
    var thumb = circle.querySelector('img');
    if (!model) { circle.hidden = true; return; }
    circle.setAttribute('aria-label', 'Show ' + (model.label || ('fashion look ' + (index + 1))));
    circle.addEventListener('click', function () {
      activate(index);
      window.clearTimeout(loopTimer);
      if (!reducedMotion.matches) loopTimer = window.setTimeout(function () { activate((selected + 1) % models.length); scheduleNext(); }, 3200);
    });
    if (model.src) {
      var preload = new Image();
      preload.onload = function () {
        loaded[index] = true;
        thumb.src = model.src;
        thumb.hidden = false;
        circle.classList.add('has-image');
        if (selected === index && transitioned[index]) showMain(index);
      };
      preload.onerror = function () { loaded[index] = false; };
      preload.src = model.src;
    }
  });

  function scheduleNext() {
    window.clearTimeout(loopTimer);
    if (reducedMotion.matches || models.length < 2) return;
    loopTimer = window.setTimeout(function () {
      activate((selected + 1) % models.length);
      scheduleNext();
    }, 3200);
  }

  if (models.length) {
    var opening = models.findIndex(function (model) { return model.src; });
    if (config.central) {
      var openingImage = new Image();
      openingImage.onload = function () {
        mainImage.src = config.central;
        mainImage.hidden = false;
        placeholder.hidden = true;
      };
      openingImage.src = config.central;
    }
    if (reducedMotion.matches) {
      selected = opening >= 0 ? opening : 0;
      showMain(selected);
    } else {
      activate(0);
      scheduleNext();
    }
  }

  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', function () {
    window.clearTimeout(activeTimer);
    window.clearTimeout(loopTimer);
    window.clearTimeout(returnTimer);
    if (!reducedMotion.matches && models.length > 1) { activate((selected + 1) % models.length); scheduleNext(); }
    if (reducedMotion.matches && selected >= 0) {
      circles.forEach(function (circle) { circle.classList.remove('is-active'); });
      showMain(selected);
    }
  });
}());
