'use strict';
const products = ['Breads', 'Pastries', 'Cakes'];
const storageKeys = { favorites: 'northStarFavorites', request: 'northStarRequest' };
function loadData(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function saveData(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
}
const saved = loadData(storageKeys.favorites, []);
let favorites = Array.isArray(saved) ? products.filter(item => saved.includes(item)) : [];
function renderFavorites() {
  document.querySelectorAll('[data-favorite]').forEach(button => {
    const name = button.dataset.favorite;
    const active = favorites.includes(name);
    button.textContent = (active ? 'Remove ' : 'Save ') + name;
    button.setAttribute('aria-pressed', String(active));
  });
  document.getElementById('favorite-count').textContent = favorites.length;
  document.getElementById('favorite-summary').textContent = favorites.length ? 'Saved for your next visit.' : 'No favorites yet.';
  const list = document.getElementById('favorite-list');
  list.replaceChildren(...favorites.map(name => {
    const li = document.createElement('li'); li.textContent = name; return li;
  }));
}
function toggleFavorite(name) {
  if (!products.includes(name)) return;
  favorites = favorites.includes(name) ? favorites.filter(item => item !== name) : [...favorites, name];
  const stored = saveData(storageKeys.favorites, favorites);
  renderFavorites();
  if (!stored) document.getElementById('favorite-summary').textContent = 'Favorites updated, but browser storage is unavailable.';
}
const checks = [
  { id: 'name', valid: value => value.length > 0, message: 'Please enter your full name.' },
  { id: 'email', valid: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), message: 'Please enter a valid email address.' },
  { id: 'request', valid: value => ['preorder', 'question'].includes(value), message: 'Please choose a request type.' },
  { id: 'details', valid: value => value.length >= 10, message: 'Please enter at least 10 characters.' }
];
function validateField(check) {
  const field = document.getElementById(check.id);
  const valid = check.valid(field.value.trim());
  document.getElementById(check.id + '-error').textContent = valid ? '' : check.message;
  field.setAttribute('aria-invalid', String(!valid));
  return valid;
}
function setupForm(form) {
  const request = document.getElementById('request');
  const previous = loadData(storageKeys.request, '');
  if (['preorder', 'question'].includes(previous)) request.value = previous;
  request.addEventListener('change', () => saveData(storageKeys.request, request.value));
  checks.forEach(check => {
    const field = document.getElementById(check.id);
    field.addEventListener('input', () => {
      document.getElementById('form-status').textContent = '';
      if (field.getAttribute('aria-invalid') === 'true') validateField(check);
    });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const invalid = checks.filter(check => !validateField(check));
    document.getElementById('form-status').textContent = invalid.length ? 'Please correct the highlighted fields.' : 'Your sample request passed validation. No order was sent.';
    if (invalid.length) document.getElementById(invalid[0].id).focus();
  });
}
if (document.getElementById('favorite-list')) {
  renderFavorites();
  document.querySelectorAll('[data-favorite]').forEach(button => button.addEventListener('click', () => toggleFavorite(button.dataset.favorite)));
}
const form = document.getElementById('request-form');
if (form) setupForm(form);
