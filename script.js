(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressBar = document.querySelector('.reading-progress span');
  const navLinks = [...document.querySelectorAll('.progress-link')];
  const projects = [...document.querySelectorAll('[data-project]')];
  const projectCount = document.getElementById('project-count');
  const projectCurrent = document.getElementById('project-current');
  const steps = [...document.querySelectorAll('[data-step]')];
  const menuToggle = document.querySelector('.menu-toggle');
  const topNav = document.querySelector('.top-nav');
  let scrollQueued = false;

  // Intro, project headings and closing elements reveal as they enter the viewport.
  const generalReveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
    generalReveals.forEach(item => revealObserver.observe(item));
  } else {
    generalReveals.forEach(item => item.classList.add('is-visible'));
  }

  // Project imagery fades in gently as it enters the viewport.
  const projectFrames = document.querySelectorAll('.visual-frame');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('image-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    projectFrames.forEach(frame => imageObserver.observe(frame));
  } else {
    projectFrames.forEach(frame => frame.classList.add('image-visible'));
  }

  // Tool marks enter softly as each project's tool strip approaches the viewport.
  const toolStrips = document.querySelectorAll('.project-tools');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const toolsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -5% 0px' });
    toolStrips.forEach(strip => toolsObserver.observe(strip));
  } else {
    toolStrips.forEach(strip => strip.classList.add('is-visible'));
  }

  // One step per project takes focus as its center approaches the reading line.
  // Previous steps recede; upcoming steps remain quiet until the reader reaches them.
  const updateActiveSteps = () => {
    const readingLine = window.innerHeight * 0.49;
    document.querySelectorAll('[data-project]').forEach(project => {
      const projectSteps = [...project.querySelectorAll('[data-step]')];
      if (!projectSteps.length) return;
      let activeIndex = 0;
      let nearestDistance = Infinity;
      projectSteps.forEach((step, index) => {
        const rect = step.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const distance = Math.abs(center - readingLine);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          activeIndex = index;
        }
      });
      projectSteps.forEach((step, index) => {
        const state = index === activeIndex ? 'active' : index < activeIndex ? 'past' : 'future';
        step.dataset.stepState = reducedMotion ? 'active' : state;
        if (index === activeIndex) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
      });
    });
  };

  const updatePageState = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progressBar) progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;

    const marker = window.innerHeight * 0.42;
    let activeProject = projects[0];
    projects.forEach(project => {
      if (project.getBoundingClientRect().top <= marker) activeProject = project;
    });
    navLinks.forEach(link => {
      const active = activeProject && link.dataset.section === activeProject.id;
      link.classList.toggle('active', Boolean(active));
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (activeProject) {
      const index = projects.indexOf(activeProject) + 1;
      const title = activeProject.querySelector('.project-heading h2')?.textContent?.trim() || '';
      if (projectCount) projectCount.textContent = `${String(index).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`;
      if (projectCurrent) projectCurrent.textContent = title;
    }

    updateActiveSteps();
    scrollQueued = false;
  };

  const requestPageUpdate = () => {
    if (!scrollQueued) {
      window.requestAnimationFrame(updatePageState);
      scrollQueued = true;
    }
  };
  window.addEventListener('scroll', requestPageUpdate, { passive: true });
  window.addEventListener('resize', requestPageUpdate, { passive: true });
  window.addEventListener('load', requestPageUpdate, { once: true });
  updatePageState();

  // Mobile navigation remains keyboard accessible and closes after selection.
  if (menuToggle && topNav) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') !== 'true';
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      topNav.classList.toggle('open', open);
    });
    topNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      topNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
    }));
  }

  // Keep a graceful fallback if an image path is unavailable in a local preview.
  document.querySelectorAll('.visual-frame img').forEach(img => {
    img.addEventListener('error', () => {
      img.hidden = true;
      const fallback = img.nextElementSibling;
      if (fallback && fallback.classList.contains('image-fallback')) fallback.style.display = 'flex';
    }, { once: true });
  });
})();
