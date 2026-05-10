const domainInput = document.getElementById('domain');
const limitInput = document.getElementById('limit');
const addBtn = document.getElementById('addBtn');
const rulesList = document.getElementById('rulesList');
const globalLimitInput = document.getElementById('globalLimit');

// 1. Function to draw the list on the screen
function renderRules() {
    chrome.storage.local.get(['rules', 'globalLimit'], (data) => {
        const rules = data.rules || {};
        globalLimitInput.value = data.globalLimit || 5;

        // Clear existing list
        rulesList.innerHTML = '';

        // Convert rules object to a list
        const entries = Object.entries(rules);

        if (entries.length === 0) {
            rulesList.innerHTML = '<p style="color:#999; font-size:12px;">No custom rules set.</p>';
            return;
        }

        entries.forEach(([domain, limit]) => {
            const row = document.createElement('div');
            row.className = 'rule-item';
            row.innerHTML = `
        <span><strong>${domain}</strong>: ${limit} tabs</span>
        <button class="delete-btn" data-domain="${domain}">Remove</button>
      `;
            rulesList.appendChild(row);
        });
    });
}

// 2. Add Rule Logic
addBtn.addEventListener('click', () => {
    const rawDomain = domainInput.value.trim().toLowerCase();
    const limit = parseInt(limitInput.value);

    if (rawDomain) {
        // Simple cleanup: remove http:// or https:// if user pasted a full URL
        const domain = rawDomain.replace(/^(?:https?:\/\/)?(?:www\.)?/i, "").split('/')[0];

        chrome.storage.local.get(['rules'], (data) => {
            const rules = data.rules || {};
            rules[domain] = limit;
            chrome.storage.local.set({ rules }, () => {
                domainInput.value = ''; // clear input
                renderRules(); // refresh list
            });
        });
    }
});

// 3. Global Limit Change
globalLimitInput.addEventListener('change', () => {
    chrome.storage.local.set({ globalLimit: parseInt(globalLimitInput.value) });
});

// 4. Delete Logic (using delegation)
rulesList.addEventListener('click', (e) => {
    if (e.target.classList.contains('delete-btn')) {
        const domainToDelete = e.target.getAttribute('data-domain');
        chrome.storage.local.get(['rules'], (data) => {
            const rules = data.rules || {};
            delete rules[domainToDelete];
            chrome.storage.local.set({ rules }, () => {
                renderRules(); // refresh list
            });
        });
    }
});

// 5. Run on startup
document.addEventListener('DOMContentLoaded', renderRules);