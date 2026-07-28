/**
 * CodeVerse Academy — script.js
 * Phase 1: Foundation & Landing Page
 *
 * Modules:
 *  Storage      — LocalStorage read/write for player profile
 *  Navigation   — Page transitions
 *  CharCreation — Character creation modal logic
 *  App          — Bootstrap
 */

'use strict';

/* ============================================================
   STORAGE MODULE
   ============================================================ */

const Storage = (() => {
  const PLAYER_KEY = 'codeverse_player';

  /** @param {object} profile */
  function savePlayer(profile) {
    try {
      localStorage.setItem(PLAYER_KEY, JSON.stringify(profile));
    } catch (e) {
      console.warn('CodeVerse: could not save player profile.', e);
    }
  }

  /** @returns {object|null} */
  function loadPlayer() {
    try {
      const raw = localStorage.getItem(PLAYER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  /** Remove all saved progress */
  function clearPlayer() {
    localStorage.removeItem(PLAYER_KEY);
  }

  return { savePlayer, loadPlayer, clearPlayer };
})();

/* ============================================================
   NAVIGATION MODULE
   ============================================================ */

const Navigation = (() => {
  /**
   * Navigate to a path with a dark fade-out transition.
   * @param {string} path
   */
  function goTo(path) {
    const overlay = document.querySelector('.page-transition');
    if (overlay) {
      overlay.classList.add('fade-out');
      setTimeout(() => { window.location.href = path; }, 550);
    } else {
      window.location.href = path;
    }
  }

  return { goTo };
})();

/* ============================================================
   CHARACTER CREATION MODULE
   ============================================================ */

const CharCreation = (() => {
  let selectedAvatar = null;

  /* ── helpers ── */

  function getEl(id) { return document.getElementById(id); }

  function showError(elId, inputEl) {
    getEl(elId)?.classList.add('visible');
    inputEl?.classList.add('error');
  }

  function clearError(elId, inputEl) {
    getEl(elId)?.classList.remove('visible');
    inputEl?.classList.remove('error');
  }

  /* ── modal open / close ── */

  function openModal() {
    const modal = getEl('charModal');
    if (!modal) return;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    // Focus name input after transition
    setTimeout(() => getEl('playerName')?.focus(), 50);
  }

  function closeModal() {
    const modal = getEl('charModal');
    if (!modal) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  /* ── avatar selection ── */

  function selectAvatar(card, allCards) {
    allCards.forEach(c => {
      c.classList.remove('selected');
      c.setAttribute('aria-checked', 'false');
    });
    card.classList.add('selected');
    card.setAttribute('aria-checked', 'true');
    selectedAvatar = card.dataset.avatar;
    clearError('avatarError', null);
  }

  /* ── validation ── */

  function validate() {
    const nameInput = getEl('playerName');
    const name = nameInput?.value.trim() ?? '';
    let valid = true;

    if (!name) {
      showError('nameError', nameInput);
      valid = false;
    }

    if (!selectedAvatar) {
      getEl('avatarError')?.classList.add('visible');
      valid = false;
    }

    return valid;
  }

  /* ── submit ── */

  function submit() {
    if (!validate()) return;

    const name = getEl('playerName').value.trim();

    /** @type {PlayerProfile} */
    const player = {
      name,
      avatar:           selectedAvatar,
      xp:               0,
      rank:             'Initiate',
      currentKingdom:   null,
      currentLesson:    null,
      completedLessons: [],
      badges:           [],
      achievements:     [],
      settings: {
        music:        true,
        sfx:          true,
        animations:   true,
        highContrast: false
      },
      createdAt: new Date().toISOString()
    };

    Storage.savePlayer(player);
    Navigation.goTo('pages/academy.html');
  }

  /* ── public init ── */

  function init() {
    const modal       = getEl('charModal');
    const beginBtn    = getEl('beginBtn');
    const closeBtn    = getEl('closeModal');
    const startBtn    = getEl('startAdventure');
    const nameInput   = getEl('playerName');
    const avatarCards = document.querySelectorAll('.avatar-card');

    if (!modal || !beginBtn) return;

    // Open
    beginBtn.addEventListener('click', openModal);

    // Close — button, backdrop click, Escape key
    closeBtn?.addEventListener('click', closeModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });

    // Avatar cards — mouse + keyboard
    avatarCards.forEach(card => {
      card.addEventListener('click', () => selectAvatar(card, avatarCards));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectAvatar(card, avatarCards);
        }
      });
    });

    // Clear name error on input
    nameInput?.addEventListener('input', () => clearError('nameError', nameInput));

    // Submit
    startBtn?.addEventListener('click', submit);
  }

  return { init, openModal };
})();

/* ============================================================
   APP BOOTSTRAP
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* Inject page-transition overlay */
  const overlay = document.createElement('div');
  overlay.className = 'page-transition';
  document.body.appendChild(overlay);

  /* Fade the page in on load */
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.6s ease';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.body.style.opacity = '1';
  }));

  /* Check for returning player */
  const existingPlayer  = Storage.loadPlayer();
  const continueLink    = document.getElementById('continueLink');
  const returningLine   = document.getElementById('returningLine');

  if (existingPlayer) {
    // Show "Continue as [Name]" link
    if (continueLink) {
      continueLink.textContent = `Continue as ${existingPlayer.name}`;
    }
    if (returningLine) returningLine.style.display = 'block';

    // Returning players go straight to the academy
    continueLink?.addEventListener('click', e => {
      e.preventDefault();
      Navigation.goTo('pages/academy.html');
    });
  } else {
    // Hide returning-player row for new visitors
    if (returningLine) returningLine.style.display = 'none';
  }

  /* Boot character creation */
  CharCreation.init();
});
