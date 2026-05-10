chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        try {
            const url = new URL(tab.url);
            const hostname = url.hostname;
            if (!hostname) return;

            chrome.storage.local.get(['rules', 'globalLimit'], (data) => {
                const rules = data.rules || {};

                // Check if there is a specific rule for this domain
                // Or if a parent domain has a rule (e.g., 'mail.google.com' matching 'google.com')
                let limit = data.globalLimit || 5;
                for (const [ruleDomain, ruleLimit] of Object.entries(rules)) {
                    if (hostname === ruleDomain || hostname.endsWith('.' + ruleDomain)) {
                        limit = ruleLimit;
                        break;
                    }
                }

                chrome.tabs.query({}, (allTabs) => {
                    const domainTabs = allTabs.filter(t => {
                        try {
                            const tHost = new URL(t.url).hostname;
                            return tHost === hostname || tHost.endsWith('.' + hostname);
                        } catch (e) { return false; }
                    });

                    if (domainTabs.length > limit) {
                        chrome.tabs.remove(tabId);
                    }
                });
            });
        } catch (e) {
            console.error("Error processing tab limit:", e);
        }
    }
});