// Read the visitor's choice before the landing page, tour or standalone model starts.
try {
  if (localStorage.getItem('cocoon-motion') === 'reduced') {
    document.documentElement.setAttribute('data-reduced-motion', '');
  }
} catch { /* Private browsing may block storage. */ }
