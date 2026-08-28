  // ==================== STORAGE ====================
  function getBookmarks() {
    var bookmarks = GM_getValue(STORAGE_KEY, []);
    var migrated = false;
    bookmarks.forEach(function (b) {
      if (b.catboxUrls && !b.telegramUrls) {
        b.telegramUrls = b.catboxUrls;
        delete b.catboxUrls;
        migrated = true;
      }
    });
    if (migrated) {
      setTimeout(function () {
        return saveBookmarks(bookmarks);
      }, 100);
    }
    return bookmarks;
  }
  function saveBookmarks(bookmarks) {
    GM_setValue(STORAGE_KEY, bookmarks);
  }
  function getTags() {
    return GM_getValue(TAGS_KEY, []);
  }
  function saveTags(tags) {
    GM_setValue(TAGS_KEY, tags);
  }
  function getSettings() {
    var saved = GM_getValue(SETTINGS_KEY, {});
    // Deep merge para objetos aninhados como shortcuts
    return _objectSpread(_objectSpread(_objectSpread({}, DEFAULT_SETTINGS), saved), {}, {
      shortcuts: _objectSpread(_objectSpread({}, DEFAULT_SETTINGS.shortcuts), saved.shortcuts || {})
    });
  }
  function saveSetting(key, value) {
    var settings = getSettings();
    settings[key] = value;
    GM_setValue(SETTINGS_KEY, settings);
  }
  function getAutotagRules() {
    return GM_getValue(AUTOTAG_RULES_KEY, []);
  }
  function saveAutotagRules(rules) {
    GM_setValue(AUTOTAG_RULES_KEY, normalizeAutotagRules(rules));
  }
  function normalizeAutotagUsername(username) {
    var trimmedUsername = (username || '').trim().replace(/^@+/, '');
    if (!trimmedUsername) return '';
    return '@' + trimmedUsername;
  }
  function getAutotagUsernameKey(username) {
    var normalizedUsername = normalizeAutotagUsername(username);
    if (!normalizedUsername) return '';
    return normalizedUsername.toLowerCase();
  }
  function normalizeAutotagRule(rule) {
    if (!rule || !rule.username || !rule.tag) return null;
    var username = normalizeAutotagUsername(rule.username);
    var tag = String(rule.tag).trim();
    if (!username || !tag) return null;
    return {
      username: username,
      tag: tag
    };
  }
  function normalizeAutotagRules(rules) {
    var normalizedRules = [];
    var usernameByKey = {};
    if (!rules || !rules.length) return normalizedRules;
    for (var i = 0; i < rules.length; i++) {
      var normalizedRule = normalizeAutotagRule(rules[i]);
      if (!normalizedRule) continue;
      var usernameKey = getAutotagUsernameKey(normalizedRule.username);
      if (!usernameKey) continue;
      var canonicalUsername = usernameByKey[usernameKey];
      if (!canonicalUsername) {
        canonicalUsername = normalizedRule.username;
        usernameByKey[usernameKey] = canonicalUsername;
      }
      var isDuplicate = false;
      for (var j = 0; j < normalizedRules.length; j++) {
        var existingRule = normalizedRules[j];
        var existingUsernameKey = getAutotagUsernameKey(existingRule.username);
        if (existingUsernameKey === usernameKey && existingRule.tag === normalizedRule.tag) {
          isDuplicate = true;
          break;
        }
      }
      if (isDuplicate) continue;
      normalizedRules.push({
        username: canonicalUsername,
        tag: normalizedRule.tag
      });
    }
    return normalizedRules;
  }
  function getNormalizedAutotagRules() {
    return normalizeAutotagRules(getAutotagRules());
  }
  function getAutotagTagsForUsername(username) {
    var usernameKey = getAutotagUsernameKey(username);
    if (!usernameKey) return [];
    var tags = [];
    getNormalizedAutotagRules().forEach(function (rule) {
      if (getAutotagUsernameKey(rule.username) !== usernameKey) return;
      if (tags.includes(rule.tag)) return;
      tags.push(rule.tag);
    });
    return tags;
  }
  function upsertAutotagRulesForUsername(previousUsername, nextUsername, tags) {
    var formattedNextUsername = normalizeAutotagUsername(nextUsername);
    var formattedPreviousUsername = normalizeAutotagUsername(previousUsername);
    var nextUsernameKey = getAutotagUsernameKey(formattedNextUsername);
    var previousUsernameKey = getAutotagUsernameKey(formattedPreviousUsername);
    var cleanTags = [];
    tags.forEach(function (tag) {
      var cleanTag = String(tag || '').trim();
      if (!cleanTag || cleanTags.includes(cleanTag)) return;
      cleanTags.push(cleanTag);
    });
    if (!formattedNextUsername || cleanTags.length === 0) return {
      saved: false,
      count: 0,
      username: formattedNextUsername
    };
    var normalizedRules = getNormalizedAutotagRules();
    var isRenamingToAnotherUsername = previousUsernameKey && previousUsernameKey !== nextUsernameKey;
    var nextUsernameAlreadyExists = false;
    for (var i = 0; i < normalizedRules.length; i++) {
      if (getAutotagUsernameKey(normalizedRules[i].username) !== nextUsernameKey) continue;
      nextUsernameAlreadyExists = true;
      break;
    }
    if (isRenamingToAnotherUsername && nextUsernameAlreadyExists) {
      return {
        saved: false,
        count: 0,
        username: formattedNextUsername,
        conflict: true
      };
    }
    var rules = normalizedRules.filter(function (rule) {
      var ruleUsernameKey = getAutotagUsernameKey(rule.username);
      return ruleUsernameKey !== previousUsernameKey && ruleUsernameKey !== nextUsernameKey;
    });
    cleanTags.forEach(function (tag) {
      rules.push({
        username: formattedNextUsername,
        tag: tag
      });
    });
    saveAutotagRules(rules);
    return {
      saved: true,
      count: cleanTags.length,
      username: formattedNextUsername
    };
  }
  function getTelegramRoutes() {
    return GM_getValue(TELEGRAM_ROUTES_KEY, []);
  }
  function saveTelegramRoutes(routes) {
    GM_setValue(TELEGRAM_ROUTES_KEY, routes);
  }

