(() => {
  const phone = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)
    || (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches
      && Math.min(screen.width, screen.height) < 900);
  const params = new URLSearchParams(location.search);
  if (!phone || ['landscapeFrame', 'show', 'shot', 'wildlifePreview'].some(key => params.has(key))) return;

  const landscape = new URL('landscape.html', location.href);
  landscape.search = location.search;
  landscape.hash = location.hash;
  location.replace(landscape);
})();
