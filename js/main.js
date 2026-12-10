document.addEventListener('DOMContentLoaded', function() {

  // Facebook tracking on book-now clicks
  document.querySelectorAll('.book-now').forEach(function(el) {
    el.addEventListener('click', function() {
      if (typeof fbq === 'function') {
        fbq('track', 'Lead');
      }
    });
  });

  // Mobile hamburger menu toggle
  var dropdown = document.querySelector('.mobile.dropdown');
  var mobileHeaderBottom = document.querySelector('.mobile.header-bottom');
  var hamburger = document.getElementById('hamburger');

  if (dropdown) dropdown.style.display = 'none';

  if (hamburger) {
    hamburger.addEventListener('click', function() {
      var isActive = this.classList.contains('active');
      if (mobileHeaderBottom) {
        mobileHeaderBottom.style.display = isActive ? 'none' : 'block';
      }
      if (dropdown) {
        dropdown.style.display = isActive ? 'none' : 'block';
      }
      this.classList.toggle('active');
    });
  }

  window.addEventListener('resize', function() {
    if (window.innerWidth > 768) {
      if (dropdown) dropdown.style.display = 'none';
      if (mobileHeaderBottom) mobileHeaderBottom.style.display = 'none';
      if (hamburger) hamburger.classList.remove('active');
    } else {
      if (mobileHeaderBottom) mobileHeaderBottom.style.display = 'block';
    }
  });

  // Doctor staff member expansion (doctors page)
  var staffInfo = document.getElementById('staff-info');
  if (staffInfo) {
    staffInfo.style.display = 'none';
    staffInfo.querySelectorAll('.staff-entire').forEach(function(el) {
      el.style.display = 'none';
    });
    document.querySelectorAll('.staff-content-mobile').forEach(function(el) {
      el.style.display = 'none';
    });

    document.querySelectorAll('.staff-member').forEach(function(member) {
      member.addEventListener('click', function() {
        var dataType = this.getAttribute('data-type');
        var selectedMember = null;
        staffInfo.querySelectorAll('.staff-entire').forEach(function(el) {
          if (el.getAttribute('data-type') === dataType) {
            selectedMember = el;
          }
        });

        if (window.innerWidth > 992) {
          if (this.classList.contains('selector')) {
            if (selectedMember) selectedMember.style.display = 'none';
            staffInfo.style.display = 'none';
            this.classList.remove('selector');
          } else {
            staffInfo.querySelectorAll('.staff-entire').forEach(function(el) {
              el.style.display = 'none';
            });
            if (selectedMember) selectedMember.style.display = 'block';
            staffInfo.style.display = 'block';
            document.querySelectorAll('.staff-member').forEach(function(m) {
              m.classList.remove('selector');
            });
            this.classList.add('selector');
          }
          staffInfo.scrollIntoView({ behavior: 'smooth' });
        }

        if (window.innerWidth <= 992) {
          var mobileContent = this.querySelector('.staff-content-mobile');
          if (this.classList.contains('selector')) {
            if (mobileContent) mobileContent.style.display = 'none';
            this.classList.remove('selector');
          } else {
            if (mobileContent) mobileContent.style.display = 'block';
            document.querySelectorAll('.staff-member').forEach(function(m) {
              m.classList.remove('selector');
            });
            this.classList.add('selector');
          }
        }
      });
    });
  }

  // Sticky sidebar (doctors page and others with sidebar)
  var sidebar = document.querySelector('.sidebar');
  if (sidebar) {
    var updateSidebar = function() {
      // Measure where the sidebar naturally sits right now, so it stays put after a resize or zoom
      sidebar.style.position = '';
      sidebar.style.top = '';
      sidebar.style.left = '';
      sidebar.style.width = '';
      if (window.innerWidth <= 992) return;
      var rect = sidebar.getBoundingClientRect();
      // Only pin it if it fits on screen, and never let it slide past the end of the page content
      if (window.scrollY > rect.top + window.scrollY - 20 && sidebar.offsetHeight + 40 < window.innerHeight) {
        sidebar.style.width = sidebar.offsetWidth + 'px';
        sidebar.style.left = rect.left + 'px';
        sidebar.style.top = '20px';
        sidebar.style.position = 'fixed';
        var content = sidebar.parentElement;
        var overflow = sidebar.getBoundingClientRect().bottom - content.getBoundingClientRect().bottom;
        if (overflow > 0) sidebar.style.top = (20 - overflow) + 'px';
      }
    };
    window.addEventListener('scroll', updateSidebar);
    window.addEventListener('resize', updateSidebar);
    updateSidebar();
  }

  // Services/FAQ accordion toggle
  document.querySelectorAll('.services-row').forEach(function(row) {
    row.querySelectorAll('p').forEach(function(p) { p.style.display = 'none'; });
    row.addEventListener('click', function(e) {
      // Only the question toggles the answer, so answer text can be selected, copied and its links clicked
      if (e.target.closest('span')) return;
      var sel = window.getSelection ? window.getSelection().toString() : '';
      if (sel) return;
      this.querySelectorAll('p').forEach(function(p) {
        p.style.display = p.style.display === 'none' ? 'block' : 'none';
      });
      var arrow = this.querySelector('img');
      if (arrow) {
        if (arrow.classList.contains('active')) {
          arrow.style.transform = 'rotate(0deg)';
          arrow.classList.remove('active');
        } else {
          arrow.style.transform = 'rotate(90deg)';
          arrow.classList.add('active');
        }
      }
    });
  });

  // Open a dropdown when a link points to it (e.g. #vasectomy)
  function openRowFromHash() {
    var row = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if (!row || !row.classList.contains('services-row')) return;
    row.querySelectorAll('p').forEach(function(p) { p.style.display = 'block'; });
    var arrow = row.querySelector('img');
    if (arrow && !arrow.classList.contains('active')) {
      arrow.style.transform = 'rotate(90deg)';
      arrow.classList.add('active');
    }
    row.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  openRowFromHash();
  window.addEventListener('hashchange', openRowFromHash);

  // Doctors page: filter cards by service (?filter=skin or ?filter=skin,new-patients)
  // More than one filter can be on at once; a doctor must match all of them.
  var filterBar = document.querySelector('.doctor-filters');
  if (filterBar) {
    var buttons = filterBar.querySelectorAll('button[data-filter]');
    var cards = document.querySelectorAll('.staff-grid .staff-member');
    var countEl = filterBar.querySelector('.doctor-filters-count');
    var noteEls = filterBar.querySelectorAll('.doctor-filters-note');
    var selected = [];
    function applyFilters(names) {
      var valid = [];
      buttons.forEach(function(b) {
        var f = b.getAttribute('data-filter');
        if (f !== 'all' && names.indexOf(f) !== -1) valid.push(f);
      });
      selected = valid;
      var shown = 0;
      cards.forEach(function(card) {
        var tags = (card.getAttribute('data-services') || '').split(' ');
        var match = selected.every(function(f) { return tags.indexOf(f) !== -1; });
        card.style.display = match ? '' : 'none';
        if (match) shown++;
        if (!match) card.classList.remove('selector');
      });
      // Close any open doctor panel so it doesn't belong to a hidden card
      if (selected.length && staffInfo) {
        staffInfo.style.display = 'none';
        staffInfo.querySelectorAll('.staff-entire').forEach(function(el) { el.style.display = 'none'; });
        cards.forEach(function(c) { c.classList.remove('selector'); });
      }
      buttons.forEach(function(b) {
        var f = b.getAttribute('data-filter');
        var on = f === 'all' ? selected.length === 0 : selected.indexOf(f) !== -1;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var empty = selected.length > 0 && shown === 0;
      if (countEl) countEl.textContent = !selected.length ? '' : (!empty
        ? 'Showing ' + shown + ' doctor' + (shown === 1 ? '' : 's')
        : selected.length > 1
          ? 'None of our doctors at this clinic match all of these. Try fewer filters, or call (02) 6109 0000 and we can help.'
          : 'None of our doctors at this clinic currently offer this. Please call (02) 6109 0000 to book at one of our other YourGP clinics.');
      if (countEl) countEl.classList.toggle('is-empty', empty);
      noteEls.forEach(function(n) { n.hidden = selected.indexOf(n.getAttribute('data-for')) === -1; });
      if (window.history && history.replaceState) {
        var url = selected.length ? location.pathname + '?filter=' + selected.join(',') : location.pathname;
        history.replaceState(null, '', url);
      }
    }
    buttons.forEach(function(b) {
      b.addEventListener('click', function() {
        var f = this.getAttribute('data-filter');
        if (f === 'all') return applyFilters([]);
        var next = selected.slice();
        var i = next.indexOf(f);
        if (i === -1) next.push(f); else next.splice(i, 1);
        applyFilters(next);
      });
    });
    var params = new URLSearchParams(location.search);
    if (params.get('filter')) applyFilters(params.get('filter').split(','));
  }

});

/* Doctors page: make every doctor card the same height as the tallest one */
(function() {
  function equalizeCards() {
    var grid = document.querySelector('.staff-grid');
    if (!grid) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.staff-member'));
    if (!cards.length) return;
    var tops = cards.map(function(c) { return c.querySelector('.top-content'); });
    var saved = cards.map(function(c) { return c.style.display; });
    cards.forEach(function(c) { c.style.display = ''; });
    tops.forEach(function(t) { if (t) t.style.minHeight = ''; });
    var multiColumn = cards[0].offsetWidth < grid.offsetWidth * 0.6;
    var max = 0;
    if (multiColumn) tops.forEach(function(t) { if (t) max = Math.max(max, t.offsetHeight); });
    cards.forEach(function(c, i) { c.style.display = saved[i]; });
    if (multiColumn) tops.forEach(function(t) { if (t) t.style.minHeight = max + 'px'; });
  }
  document.addEventListener('DOMContentLoaded', equalizeCards);
  window.addEventListener('load', equalizeCards);
  var timer;
  window.addEventListener('resize', function() { clearTimeout(timer); timer = setTimeout(equalizeCards, 150); });
})();
