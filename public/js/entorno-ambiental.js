document.addEventListener('DOMContentLoaded', () => {
  const videoButtons = document.querySelectorAll('[data-video-src]');

  videoButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const container = button.closest('[data-video-container]');

      if (!container || container.dataset.loaded === 'true') {
        return;
      }

      const video = document.createElement('video');
      const source = document.createElement('source');

      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.setAttribute('aria-label', button.dataset.videoLabel || 'Registro audiovisual de Munchique');

      source.src = button.dataset.videoSrc;
      source.type = 'video/mp4';
      video.append(source);

      container.dataset.loaded = 'true';
      container.replaceChildren(video);
      video.load();
      video.play().catch(() => {
        // Algunos navegadores exigen una segunda interacción para iniciar el video.
      });
    }, { once: true });
  });
});
