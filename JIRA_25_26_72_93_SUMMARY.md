## 📝 Summary
Fixed the Statistics and Exercise Log experience so weekly exercise data loads correctly, the summary counter shows the right active days and minutes, and calendar tiles shade by exercise count using named intensity constants. Also added authenticated API helpers so Statistics uses the logged-in user context consistently.

**Jira Ticket:** 25, 26, 72, 93

---

## 🚀 Type of Change
- [x] 🐞 Bug fix (non-breaking change which fixes an issue)
- [ ] ✨ New feature (non-breaking change which adds functionality)
- [ ] 🛠️ Refactor (code improvement without functional changes)
- [ ] 💥 Breaking change (fix or feature that would cause existing functionality to change)
- [ ] 📖 Documentation update

---

## 🧪 How Has This Been Tested?
- [x] **Unit Tests:** activity-tracking test suite passed, 67/67 tests.
- [x] **Manual Testing:** Verified in the browser that Statistics now shows the correct weekly totals and the selected day details.
- [x] **Edge Cases:** Checked fallback behavior when backend week summary is unavailable and confirmed the calendar still renders using local exercise data.

---

## 📸 Visuals (if applicable)
Not applicable.

---

## 🏁 Checklist
- [x] My code follows the style guidelines of this project.
- [x] I have self-reviewed my own code.
- [x] I have commented my code, particularly in hard-to-understand areas.
- [x] My changes generate no new warnings or linting errors.
- [x] I have updated the documentation accordingly.
