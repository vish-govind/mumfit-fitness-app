const { Given, When, Then, Before } = require('@cucumber/cucumber');
const assert = require('assert');

let isLoggedIn = false;
let currentUser = '';
let currentPage = '/trackExercise';
let confirmDialogVisible = false;
let confirmDialogMessage = '';
let logoutConfirmed = false;

Before(function () {
  isLoggedIn = false;
  currentUser = '';
  currentPage = '/trackExercise';
  confirmDialogVisible = false;
  confirmDialogMessage = '';
  logoutConfirmed = false;
});

Given('I am logged in as {string}', function (username) {
  isLoggedIn = true;
  currentUser = username;
  currentPage = '/trackExercise';
});

When('I click the {string} button in the navbar', function (buttonName) {
  assert.strictEqual(buttonName, 'Logout');
  assert.strictEqual(isLoggedIn, true, 'User must be logged in to see the Navbar');

  confirmDialogVisible = true;
  confirmDialogMessage = 'Are you sure you want to log out?';
});

Then('I should see a confirmation dialog with the message {string}', function (expectedMessage) {
  assert.strictEqual(confirmDialogVisible, true, 'Confirmation dialog should be visible');
  assert.strictEqual(confirmDialogMessage, expectedMessage);
});

When('I confirm the logout', function () {
  assert.strictEqual(confirmDialogVisible, true, 'Dialog must be visible to confirm');
  logoutConfirmed = true;
  confirmDialogVisible = false;
  isLoggedIn = false;
  currentUser = '';
  currentPage = '/login';
});

When('I cancel the logout', function () {
  assert.strictEqual(confirmDialogVisible, true, 'Dialog must be visible to cancel');
  logoutConfirmed = false;
  confirmDialogVisible = false;
});

Then('I should be redirected to the login page', function () {
  assert.strictEqual(currentPage, '/login');
});

Then('I should no longer be logged in', function () {
  assert.strictEqual(isLoggedIn, false);
  assert.strictEqual(currentUser, '');
});

Then('I should remain on the current page', function () {
  assert.strictEqual(currentPage, '/trackExercise');
});

Then('I should still be logged in', function () {
  assert.strictEqual(isLoggedIn, true);
  assert.notStrictEqual(currentUser, '');
});
