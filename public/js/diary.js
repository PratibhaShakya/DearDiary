
// ==========================================
// DIARY.JS — Original formatting preserved + all missing functions added
// ==========================================

// DIARY DATE & GREETING
function updateJournalDate() {
    const dateEl = document.getElementById('journalDate');
    const greetingEl = document.getElementById('journalGreeting');
    if (!dateEl || !greetingEl) return;

    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    dateEl.textContent = dateStr;

    const greetings = ["What's in your heart today?", "Welcome to your safe space", "Your thoughts matter"];
    greetingEl.textContent = greetings[Math.floor(Math.random() * greetings.length)];
}

// TAB SWITCHING
function switchDiaryTab(tab) {
    const writeTab = document.getElementById('writeTab');
    const viewTab = document.getElementById('viewTab');
    const compileTab = document.getElementById('compileTab');
    const buttons = document.querySelectorAll('.tab-btn');

    buttons.forEach(btn => btn.classList.remove('active'));

    writeTab.style.display = 'none';
    viewTab.style.display = 'none';
    if (compileTab) compileTab.style.display = 'none';

    if (tab === 'write') {
        writeTab.style.display = 'block';
        document.getElementById('tabWrite').classList.add('active');
        updateJournalDate();
    } else if (tab === 'view') {
        viewTab.style.display = 'block';
        document.getElementById('tabView').classList.add('active');
        loadDiaryEntries();
    } else if (tab === 'compile') {
        if (compileTab) compileTab.style.display = 'block';
        document.getElementById('tabCompile').classList.add('active');
        loadSavedDiaries(); // Always refresh list
        // Pre-load entries if needed
        if (!window.currentEntries || window.currentEntries.length === 0) {
            loadDiaryEntries().then(() => {
                showToast('Entries loaded for your diary collection', 'success');
            });
        }
    }
}

// ==========================================
// FORMATTING — Original working code preserved exactly
// ==========================================

function changeFont() {
    const select = document.getElementById('fontSelect');
    const editor = document.getElementById('diaryEditor');
    const fonts = {
        dancing: "'Dancing Script', cursive",
        caveat: "'Caveat', cursive",
        indie: "'Indie Flower', cursive",
        shadows: "'Shadows Into Light', cursive"
    };
    editor.style.fontFamily = fonts[select.value];
    appState.formatting.font = select.value;
}

function changeFontSize() {
    const slider = document.getElementById('sizeSlider');
    const size = slider.value;
    document.getElementById('sizeDisplay').textContent = size + 'px';
    appState.formatting.size = parseInt(size);

    // Apply to selection
    const editor = document.getElementById('diaryEditor');
    editor.focus();
    document.execCommand('fontSize', false, '7'); // Use command first

    // Then override with custom size
    const fontElements = editor.querySelectorAll('font[size="7"]');
    fontElements.forEach(el => {
        el.removeAttribute('size');
        el.style.fontSize = size + 'px';
    });
}

function changeFontWeight() {
    const slider = document.getElementById('weightSlider');
    const editor = document.getElementById('diaryEditor');
    const weight = slider.value;
    editor.style.fontWeight = weight;
    appState.formatting.weight = parseInt(weight);
}

function changeTextColor() {
    const color = document.getElementById('colorInput').value;
    document.execCommand('foreColor', false, color);
    appState.formatting.color = color;
}

function toggleFormat(type) {
    const editor = document.getElementById('diaryEditor');
    editor.focus();

    const commands = {
        bold: 'bold',
        italic: 'italic',
        underline: 'underline'
    };

    document.execCommand(commands[type], false, null);

    // Toggle button visual state
    const btn = document.getElementById(`${type}Btn`);
    const isActive = document.queryCommandState(commands[type]);

    if (isActive) {
        btn.classList.add('active');
    } else {
        btn.classList.remove('active');
    }
}

function toggleHighlight() {
    const editor = document.getElementById('diaryEditor');
    editor.focus();

    const btn = document.getElementById('highlightBtn');
    const selection = window.getSelection();

    if (!selection.rangeCount) return;

    if (btn.classList.contains('active')) {
        // Remove highlight
        document.execCommand('removeFormat', false, null);
        btn.classList.remove('active');
    } else {
        // Add highlight
        const range = selection.getRangeAt(0);
        const span = document.createElement('span');
        span.style.backgroundColor = '#ffeb3b';
        span.style.padding = '2px 4px';
        span.style.borderRadius = '3px';

        try {
            range.surroundContents(span);
            btn.classList.add('active');
        } catch (e) {
            // Fallback to execCommand
            document.execCommand('hiliteColor', false, '#ffeb3b');
            btn.classList.add('active');
        }
    }
}

// ==========================================
// IMAGE UPLOAD & COMPRESSION
// ==========================================

async function compressImage(base64Str, maxWidth = 800, maxHeight = 800) {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = base64Str;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;

            if (width > height) {
                if (width > maxWidth) {
                    height *= maxWidth / width;
                    width = maxWidth;
                }
            } else {
                if (height > maxHeight) {
                    width *= maxHeight / height;
                    height = maxHeight;
                }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', 0.7));
        };
    });
}

function handleImageUpload(e) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const editor = document.getElementById('diaryEditor');

    Array.from(files).forEach(function (file) {
        if (!file.type.startsWith('image/')) {
            showToast('Please select an image file', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = async function (event) {
            const compressedBase64 = await compressImage(event.target.result);

            const img = document.createElement('img');
            img.src = compressedBase64;
            img.style.maxWidth = '100%';
            img.style.borderRadius = '8px';
            img.style.margin = '10px 0';
            img.style.display = 'block';

            // Insert at cursor position or append
            insertAtCursor(img, editor);

            showToast('Image added and compressed', 'success');
        };
        reader.readAsDataURL(file);
    });

    // Reset input so same file can be re-selected
    e.target.value = '';
}

function insertAtCursor(node, editor) {
    editor.focus();
    const selection = window.getSelection();
    if (selection.rangeCount > 0 && editor.contains(selection.getRangeAt(0).commonAncestorContainer)) {
        const range = selection.getRangeAt(0);
        range.deleteContents();
        range.insertNode(node);

        // Move cursor after the inserted node
        const newRange = document.createRange();
        newRange.setStartAfter(node);
        newRange.collapse(true);
        selection.removeAllRanges();
        selection.addRange(newRange);

        // Save this new range for subsequent insertions (like emojis)
        savedRange = newRange.cloneRange();
    } else {
        editor.appendChild(node);
    }
}

// ==========================================
// EMOJI PICKER
// ==========================================

// emojiData is defined in app.js

var emojiPickerOpen = false;
var savedRange = null;

// Track cursor position precisely
document.addEventListener('selectionchange', function () {
    var editor = document.getElementById('diaryEditor');
    if (document.activeElement === editor) {
        var sel = window.getSelection();
        if (sel.rangeCount > 0) {
            savedRange = sel.getRangeAt(0).cloneRange();
        }
    }
});

function toggleEmojiPicker() {
    var picker = document.getElementById('emojiPicker');
    if (!picker) return;

    emojiPickerOpen = !emojiPickerOpen;
    picker.style.display = emojiPickerOpen ? 'block' : 'none';

    if (emojiPickerOpen) {
        // Default to smileys category
        var grid = document.getElementById('emojiGrid');
        if (grid && window.emojiData) {
            grid.innerHTML = window.emojiData.smileys.map(function (emoji) {
                return '<span class="emoji-item" onclick="insertEmoji(\'' + emoji + '\')">' + emoji + '</span>';
            }).join('');
        }
    }
}

function showEmojiCategory(category) {
    const grid = document.getElementById('emojiGrid');
    if (!grid || !window.emojiData || !window.emojiData[category]) return;

    // Update active category button
    const buttons = document.querySelectorAll('.emoji-category-btn');
    buttons.forEach(function (btn) { btn.classList.remove('active'); });

    // Find the button that was clicked (based on the emoji it contains)
    const categoryIcons = { smileys: '😊', nature: '🌸', objects: '⚡', symbols: '❤️' };
    buttons.forEach(btn => {
        if (btn.innerText === categoryIcons[category]) btn.classList.add('active');
    });

    grid.innerHTML = window.emojiData[category].map(function (emoji) {
        return `<span class="emoji-item" onclick="insertEmoji('${emoji}')">${emoji}</span>`;
    }).join('');
}

function insertEmoji(emoji) {
    var editor = document.getElementById('diaryEditor');
    editor.focus();

    // Restore selection if we have it within the editor
    var sel = window.getSelection();
    if (savedRange && editor.contains(savedRange.commonAncestorContainer)) {
        sel.removeAllRanges();
        sel.addRange(savedRange);
    }

    // Insert emoji
    document.execCommand('insertText', false, emoji);

    // Update saved range after insertion
    if (sel.rangeCount > 0) {
        savedRange = sel.getRangeAt(0).cloneRange();
    }
}

// Close emoji picker when clicking outside
document.addEventListener('click', function (e) {
    var picker = document.getElementById('emojiPicker');
    var container = document.querySelector('.emoji-picker-container');
    if (picker && container && !container.contains(e.target) && emojiPickerOpen) {
        emojiPickerOpen = false;
        picker.style.display = 'none';
    }
});

// IMAGE RESIZING & ALIGNMENT
// ==========================================
document.addEventListener('click', function (e) {
    if (e.target.tagName === 'IMG' && document.getElementById('diaryEditor').contains(e.target)) {
        showImageResizer(e.target);
    } else if (!e.target.closest('#imageResizerControl')) {
        hideImageResizer();
    }
});

function showImageResizer(img) {
    hideImageResizer(); // Clear existing

    var resizer = document.createElement('div');
    resizer.id = 'imageResizerControl';
    resizer.style.cssText = 'position: absolute; background: white; padding: 12px; border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,0.2); z-index: 1000; display: flex; flex-direction: column; gap: 12px; border: 1px solid var(--mauve, #c9a0dc); min-width: 200px;';

    // Position near the image
    var rect = img.getBoundingClientRect();
    resizer.style.top = (window.scrollY + rect.bottom + 10) + 'px';
    resizer.style.left = (window.scrollX + rect.left) + 'px';

    // Size Slider
    var sliderContainer = document.createElement('div');
    sliderContainer.style.cssText = 'display: flex; align-items: center; gap: 10px; width: 100%;';

    var label = document.createElement('span');
    label.innerText = 'Size:';
    label.style.cssText = 'font-weight: 600; font-size: 0.85rem;';

    var slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '10';
    slider.max = '100';
    var parentWidth = img.parentElement.offsetWidth;
    var currentWidth = (img.offsetWidth / parentWidth) * 100;
    slider.value = currentWidth || 50;
    slider.style.flex = '1';

    slider.oninput = function () {
        img.style.width = this.value + '%';
        img.style.maxWidth = '100%';
    };

    sliderContainer.appendChild(label);
    sliderContainer.appendChild(slider);

    // Alignment Buttons
    var alignContainer = document.createElement('div');
    alignContainer.style.cssText = 'display: flex; gap: 8px; justify-content: center; border-top: 1px solid #eee; pt: 8px; margin-top: 4px; padding-top: 8px;';

    const alignments = [
        { icon: '⬅️', val: 'left' },
        { icon: '↔️', val: 'center' },
        { icon: '➡️', val: 'right' }
    ];

    alignments.forEach(align => {
        var btn = document.createElement('button');
        btn.innerText = align.icon;
        btn.style.cssText = 'border: 1px solid #ddd; background: #fff; padding: 5px 10px; border-radius: 6px; cursor: pointer; font-size: 1rem;';
        btn.onclick = function () {
            if (align.val === 'center') {
                img.style.display = 'block';
                img.style.marginLeft = 'auto';
                img.style.marginRight = 'auto';
            } else if (align.val === 'left') {
                img.style.display = 'block';
                img.style.marginLeft = '0';
                img.style.marginRight = 'auto';
            } else {
                img.style.display = 'block';
                img.style.marginLeft = 'auto';
                img.style.marginRight = '0';
            }
        };
        alignContainer.appendChild(btn);
    });

    var deleteBtn = document.createElement('button');
    deleteBtn.innerText = '🗑️';
    deleteBtn.style.cssText = 'background: #fff; border: 1px solid #ffcfcf; border-radius: 6px; cursor: pointer; font-size: 1rem; padding: 5px 10px; margin-left: auto;';
    deleteBtn.onclick = function () {
        img.remove();
        hideImageResizer();
    };
    alignContainer.appendChild(deleteBtn);

    resizer.appendChild(sliderContainer);
    resizer.appendChild(alignContainer);
    document.body.appendChild(resizer);

    resizer.addEventListener('mousedown', function (e) { e.stopPropagation(); });
}

function hideImageResizer() {
    var existing = document.getElementById('imageResizerControl');
    if (existing) existing.remove();
}

// ==========================================
// SAVE / LOAD / CLEAR DIARY ENTRIES
// ==========================================

async function saveDiaryEntry() {
    if (!appState.currentUser) {
        var modal = document.getElementById('loginPromptModal');
        if (modal) {
            modal.classList.add('show');
        } else {
            showToast('Please log in to save your progress', 'error');
        }
        return;
    }

    var editor = document.getElementById('diaryEditor');
    var content = editor.innerHTML.trim();

    if (!content || content === '<br>' || content === '<div><br></div>') {
        showToast('Please write something before saving', 'error');
        return;
    }

    var editingId = editor.dataset.editingId;

    try {
        if (editingId) {
            await api.updateEntry(editingId, content, null);
            showToast('Entry updated successfully', 'success');

            delete editor.dataset.editingId;
            var saveBtn = document.querySelector('.diary-actions .btn');
            if (saveBtn) saveBtn.textContent = 'Save Entry';
        } else {
            await api.createEntry(content, null);
            showToast('New entry saved to your journal', 'success');
        }

        loadDiaryEntries();

        // Clear editor without the "Editor cleared" alert during save
        editor.innerHTML = '';
        delete editor.dataset.editingId;
        var saveBtn = document.querySelector('.diary-actions .btn');
        if (saveBtn) saveBtn.textContent = 'Save Entry';

    } catch (e) {
        console.error('Save error:', e);
        showToast('Failed to save entry', 'error');
    }
}

async function loadDiaryEntries() {
    if (!appState.currentUser) {
        var viewTab = document.getElementById('viewTab');
        if (viewTab) {
            viewTab.innerHTML = '<div style="text-align: center; padding: 3rem;">' +
                '<p style="font-family: \'Playfair Display\', serif; font-size: 1.3rem; color: var(--brown, #4a2f2f);">Please log in to view your journal</p>' +
                '<button class="btn" onclick="window.location.href=\'auth.html\'" style="margin-top: 1rem;">Log In</button>' +
                '</div>';
        }
        return;
    }

    let entries = [];
    try {
        entries = await api.getEntries();
        window.currentEntries = entries;
    } catch (e) {
        console.error('Failed to load entries', e);
        showToast('Unable to fetch entries', 'error');
        return;
    }

    var viewTab = document.getElementById('viewTab');
    if (!viewTab) return;

    if (entries.length === 0) {
        viewTab.innerHTML = '<div style="text-align: center; padding: 3rem; background: white; border-radius: 25px; border: 2px dashed var(--mauve, #c9a0dc);">' +
            '<p style="font-family: \'Playfair Display\', serif; font-size: 1.3rem; color: var(--brown, #4a2f2f); margin-bottom: 0.5rem;">No entries yet</p>' +
            '<p style="color: var(--text-dark, #333); opacity: 0.7;">Write your first entry to begin your journey.</p>' +
            '</div>';
        return;
    }

    var html = '<div class="entries-search" style="margin-bottom: 1rem;">' +
        '<input type="text" id="entrySearchInput" placeholder="Search by date, keyword, or emotion..." ' +
        'oninput="filterEntries(this.value)" ' +
        'style="width: 100%; padding: 10px 16px; border: 2px solid var(--mauve, #c9a0dc); border-radius: 15px; font-family: \'Raleway\', sans-serif; font-size: 1rem; outline: none; background: white;">' +
        '</div>' +
        '<div id="entriesList">';

    entries.forEach(function (entry) {
        html += renderEntryCard(entry);
    });

    html += '</div>';
    viewTab.innerHTML = html;
}

function renderEntryCard(entry) {
    var tempDiv = document.createElement('div');
    tempDiv.innerHTML = entry.content;
    var previewText = tempDiv.textContent || tempDiv.innerText || '';
    var preview = previewText.substring(0, 150) + (previewText.length > 150 ? '...' : '');

    var editedBadge = entry.lastEdited
        ? '<span style="font-size: 0.75rem; opacity: 0.6; margin-left: 8px; display:inline-flex; align-items:center; gap:4px;">' +
          '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg> updated</span>'
        : '';
        
    var tagsHtml = '';
    if (entry.emotionTags && entry.emotionTags.length > 0) {
        tagsHtml = '<div style="margin-top: 10px; display: flex; gap: 8px; flex-wrap: wrap;">' +
            entry.emotionTags.map(function(tag) { 
                return '<span style="background: rgba(201, 160, 220, 0.2); color: var(--brown, #4a2f2f); padding: 4px 10px; border-radius: 12px; font-size: 0.75rem; font-family: \'Raleway\', sans-serif; border: 1px solid rgba(201, 160, 220, 0.4);">#' + escapeHtml(tag) + '</span>'; 
            }).join('') +
            '</div>';
    }

    return '<div class="entry-card" id="entry-' + entry.id + '" style="background: white; border-radius: 20px; padding: 1.5rem; margin-bottom: 1rem; box-shadow: 0 2px 10px rgba(0,0,0,0.05); border-left: 4px solid var(--mauve, #c9a0dc); transition: transform 0.2s, box-shadow 0.2s;">' +
        '<div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">' +
        '<div style="font-family: \'Playfair Display\', serif; font-size: 0.95rem; color: var(--brown, #4a2f2f); font-weight: 600;">' +
        entry.dateFormatted + editedBadge +
        '</div>' +
        '<div style="display: flex; gap: 6px;">' +
        '<button onclick="editEntry(\'' + entry.id + '\')" title="Edit" style="background: none; border: 1px solid var(--mauve, #c9a0dc); border-radius: 8px; padding: 4px 10px; cursor: pointer; font-size: 0.85rem; display:flex; align-items:center; gap:4px;">' +
        '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg> Edit</button>' +
        '<button onclick="confirmDeleteEntry(\'' + entry.id + '\')" title="Delete" style="background: none; border: 1px solid #e57373; border-radius: 8px; padding: 4px 10px; cursor: pointer; font-size: 0.85rem; color: #e57373; display:flex; align-items:center; justify-content:center;">' +
        '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg></button>' +
        '</div></div>' +
        '<div style="font-family: \'Dancing Script\', cursive; font-size: 1.1rem; color: var(--text-dark, #333); line-height: 1.6; cursor: pointer;" onclick="expandEntry(\'' + entry.id + '\')">' +
        preview +
        '</div>' + tagsHtml + '</div>';
}

function filterEntries(searchText) {
    if (!appState.currentUser) return;

    var entries = window.currentEntries || [];
    var entriesList = document.getElementById('entriesList');

    if (!entriesList) return;

    var query = searchText.toLowerCase().trim();

    if (!query) {
        var html = '';
        entries.forEach(function (entry) { html += renderEntryCard(entry); });
        entriesList.innerHTML = html;
        return;
    }

    var filtered = entries.filter(function (entry) {
        var tempDiv = document.createElement('div');
        tempDiv.innerHTML = entry.content;
        var text = (tempDiv.textContent || '').toLowerCase();
        var date = (entry.dateFormatted || '').toLowerCase();
        var tags = (entry.emotionTags || []).join(' ').toLowerCase();
        return text.indexOf(query) !== -1 || date.indexOf(query) !== -1 || tags.indexOf(query) !== -1;
    });

    if (filtered.length === 0) {
        entriesList.innerHTML = '<div style="text-align: center; padding: 2rem; opacity: 0.6;"><p>No matches for "' + escapeHtml(searchText) + '"</p></div>';
    } else {
        var html = '';
        filtered.forEach(function (entry) { html += renderEntryCard(entry); });
        entriesList.innerHTML = html;
    }
}

function expandEntry(entryId) {
    if (!appState.currentUser) return;

    var entries = window.currentEntries || [];
    var entry = entries.find(function (e) { return e.id == entryId; });

    if (!entry) return;

    var existingModal = document.getElementById('entryModal');
    if (existingModal) existingModal.remove();

    var modal = document.createElement('div');
    modal.id = 'entryModal';
    modal.className = 'modal show';
    modal.style.cssText = 'display: flex;';

    modal.innerHTML = '<div class="modal-content" style="max-width: 700px; padding: 2.5rem;">' +
        '<button onclick="document.getElementById(\'entryModal\').remove()" style="position: absolute; top: 15px; right: 20px; background: none; border: none; font-size: 1.5rem; cursor: pointer; color: #999;">✕</button>' +
        '<div style="font-family: \'Playfair Display\', serif; font-size: 1.1rem; color: var(--brown, #4a2f2f); margin-bottom: 1rem; font-weight: 600;">' + entry.dateFormatted + '</div>' +
        '<div style="font-family: \'Dancing Script\', cursive; font-size: 1.2rem; line-height: 1.8; color: #333;">' + entry.content + '</div>' +
        '</div>';

    modal.addEventListener('click', function (e) {
        if (e.target === modal) modal.remove();
    });

    document.body.appendChild(modal);
}

function clearDiaryEditor() {
    var editor = document.getElementById('diaryEditor');
    if (editor) {
        if (editor.innerHTML.trim() !== '') {
            editor.innerHTML = '';
            delete editor.dataset.editingId;
            var saveBtn = document.querySelector('.diary-actions .btn');
            if (saveBtn) saveBtn.textContent = 'Save Entry';
            showToast('Journal editor cleared', 'info');
        }
    }
}

function editEntry(entryId) {
    if (!appState.currentUser) return;

    var entries = window.currentEntries || [];
    var entry = entries.find(function (e) { return e.id == entryId; });

    if (!entry) {
        showToast('Entry not found', 'error');
        return;
    }

    switchDiaryTab('write');

    var editor = document.getElementById('diaryEditor');
    editor.innerHTML = entry.content;
    editor.dataset.editingId = entryId;

    var saveBtn = document.querySelector('.diary-actions .btn');
    if (saveBtn) saveBtn.textContent = 'Update Entry';

    editor.scrollIntoView({ behavior: 'smooth', block: 'center' });
    editor.focus();
}

function confirmDeleteEntry(entryId) {
    var existingModal = document.getElementById('confirmDeleteModal');
    if (existingModal) existingModal.remove();

    var modal = document.createElement('div');
    modal.id = 'confirmDeleteModal';
    modal.className = 'modal show';
    modal.style.cssText = 'display: flex;';

    modal.innerHTML = '<div class="modal-content" style="max-width: 400px; text-align: center;">' +
        '<div style="font-size: 3rem; margin-bottom: 0.5rem;">🗑️</div>' +
        '<h3 style="font-family: \'Playfair Display\', serif; color: var(--brown, #4a2f2f); margin-bottom: 0.5rem;">Delete Entry?</h3>' +
        '<p style="color: #666; margin-bottom: 1.5rem; font-size: 0.95rem;">This action cannot be undone.</p>' +
        '<div style="display: flex; gap: 10px; justify-content: center;">' +
        '<button onclick="document.getElementById(\'confirmDeleteModal\').remove()" class="btn-secondary btn">Cancel</button>' +
        '<button onclick="deleteEntry(\'' + entryId + '\'); document.getElementById(\'confirmDeleteModal\').remove();" class="btn" style="background: #e57373;">Delete</button>' +
        '</div></div>';

    modal.addEventListener('click', function (e) {
        if (e.target === modal) modal.remove();
    });

    document.body.appendChild(modal);
}

async function deleteEntry(entryId) {
    try {
        const success = await api.deleteEntry(entryId);
        if (success) {
            showToast('Entry deleted successfully', 'success');

            // If we're currently editing this entry, clear the editor
            var editor = document.getElementById('diaryEditor');
            if (editor && editor.dataset.editingId === entryId) {
                editor.innerHTML = '';
                delete editor.dataset.editingId;
                var saveBtn = document.querySelector('.diary-actions .btn');
                if (saveBtn) saveBtn.textContent = 'Save Entry';
            }

            // Reload the list
            loadDiaryEntries();
        } else {
            showToast('Failed to delete entry', 'error');
        }
    } catch (e) {
        console.error('Delete error:', e);
        showToast('An error occurred while deleting', 'error');
    }
}

// INIT
window.addEventListener('DOMContentLoaded', () => {
    const imageInput = document.getElementById('imageInput');
    if (imageInput) {
        imageInput.addEventListener('change', handleImageUpload);
    }
    updateJournalDate();
});

// ==========================================
// BOOK READER
// ==========================================
let bookPageIndex = 0;   // index of first entry shown (left page)
let bookEntries = [];    // entries currently loaded in reader

function openBookCover() {
    const cover = document.getElementById('bookCover');
    if (!cover) return;

    // Flip the cover open
    cover.style.transform = 'rotateY(-180deg)';
    cover.style.transition = 'transform 0.8s ease';

    setTimeout(() => {
        cover.style.display = 'none';
        // Use compiled entries if available, otherwise all entries
        bookEntries = [...(window.compiledDiaryEntries || window.currentEntries || [])];
        bookPageIndex = 0;

        if (bookEntries.length === 0) {
            document.getElementById('leftPageContent').innerHTML =
                '<div style="text-align:center;padding:2rem;opacity:0.6;"><p>No entries to show.</p></div>';
            document.getElementById('rightPageContent').innerHTML = '';
        } else {
            renderBookPages();
        }

        document.getElementById('bookControls').style.display = 'flex';
    }, 500);
}

function renderBookPages() {
    const left = document.getElementById('leftPageContent');
    const right = document.getElementById('rightPageContent');
    const leftNum = document.getElementById('leftPageNumber');
    const rightNum = document.getElementById('rightPageNumber');
    const indicator = document.getElementById('pageIndicator');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    // Add animation class
    const pages = document.querySelectorAll('.book-page');
    pages.forEach(p => p.classList.add('page-turning'));

    setTimeout(() => {
        const leftEntry = bookEntries[bookPageIndex];
        const rightEntry = bookEntries[bookPageIndex + 1];
        const totalPages = bookEntries.length;

        // Left page
        if (leftEntry) {
            left.innerHTML = renderBookPage(leftEntry);
            leftNum.textContent = bookPageIndex + 1;
        } else {
            left.innerHTML = '';
            leftNum.textContent = '';
        }

        // Right page
        if (rightEntry) {
            right.innerHTML = renderBookPage(rightEntry);
            rightNum.textContent = bookPageIndex + 2;
        } else {
            right.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;opacity:0.3;font-family:\'Playfair Display\',serif;font-size:1.2rem;font-style:italic;">The End</div>';
            rightNum.textContent = '';
        }

        // Navigation state
        if (indicator) indicator.textContent = `${bookPageIndex + 1}–${Math.min(bookPageIndex + 2, totalPages)} of ${totalPages}`;
        if (prevBtn) prevBtn.disabled = bookPageIndex === 0;
        if (nextBtn) nextBtn.disabled = bookPageIndex + 2 >= totalPages;

        // Remove animation class
        pages.forEach(p => p.classList.remove('page-turning'));
    }, 150);
}

function renderBookPage(entry) {
    const tagsHtml = (entry.emotionTags && entry.emotionTags.length > 0)
        ? '<div style="margin-top:1rem;display:flex;gap:6px;flex-wrap:wrap;">' +
          entry.emotionTags.map(t =>
            `<span style="background:rgba(212,192,184,0.3);padding:3px 8px;border-radius:10px;font-size:0.7rem;font-family:'Raleway',sans-serif;">#${escapeHtml(t)}</span>`
          ).join('') + '</div>'
        : '';

    return `
        <div style="padding:0.5rem;">
            <div style="font-family:'Dancing Script',cursive;font-size:1rem;color:#5c3d3d;margin-bottom:0.8rem;padding-bottom:0.5rem;border-bottom:1px solid rgba(212,192,184,0.5);">
                ${entry.dateFormatted || ''}
            </div>
            <div style="font-family:'Dancing Script',cursive;font-size:1.05rem;line-height:1.8;color:#4a2f2f;overflow-x:hidden;max-height:380px;">
                ${entry.content || ''}
            </div>
            ${tagsHtml}
        </div>`;
}

function previousPage() {
    if (bookPageIndex > 0) {
        bookPageIndex -= 2;
        if (bookPageIndex < 0) bookPageIndex = 0;
        renderBookPages();
    }
}

function nextPage() {
    if (bookPageIndex + 2 < bookEntries.length) {
        bookPageIndex += 2;
        renderBookPages();
    }
}

function closeDiaryReader() {
    const reader = document.getElementById('diaryReader');
    if (reader) reader.classList.remove('show');
    // Reset cover for next time
    const cover = document.getElementById('bookCover');
    if (cover) {
        cover.style.display = 'block';
        cover.style.transform = '';
        cover.style.transition = '';
    }
    document.getElementById('bookControls').style.display = 'none';
    // Clear compiled entries so next open uses fresh data
    window.compiledDiaryEntries = null;
}


// ==========================================
// DIARY COMPILER
// ==========================================
function getCompiledEntries() {
    const startVal = document.getElementById('compileStartDate').value;
    const endVal = document.getElementById('compileEndDate').value;
    
    // Ensure we have entries
    const entries = window.currentEntries || [];
    if (!entries.length) { 
        showToast('Fetching your entries, please wait a moment...', 'info'); 
        loadDiaryEntries().then(() => {
            showToast('Entries ready! Try previewing again.', 'success');
        });
        return null; 
    }

    const startStr = startVal; // YYYY-MM-DD
    const endStr = endVal;     // YYYY-MM-DD

    const filtered = entries.filter(entry => {
        const dateStr = entry.date || entry.dateFormatted;
        if (!dateStr) return false;
        
        // Extract YYYY-MM-DD from the entry date
        let entryDateStr = '';
        if (dateStr.includes('T')) {
            entryDateStr = dateStr.split('T')[0];
        } else {
            // Try parsing if it's a formatted string
            try {
                const d = new Date(dateStr);
                entryDateStr = d.toISOString().split('T')[0];
            } catch(e) { return false; }
        }

        if (startStr && entryDateStr < startStr) return false;
        if (endStr && entryDateStr > endStr) return false;
        return true;
    });
    return filtered;
}

function previewDiaryCompile() {
    const filtered = getCompiledEntries();
    if (!filtered) return;
    const preview = document.getElementById('compilePreview');
    preview.style.display = 'block';
    if (filtered.length === 0) {
        preview.innerHTML = '<p style="text-align:center;opacity:0.6;">No entries found in this date range.</p>';
    } else {
        preview.innerHTML = `<p style="font-family:\'Playfair Display\',serif;color:var(--brown);margin-bottom:0.5rem;">Found <strong>${filtered.length}</strong> entries:</p>` +
            filtered.map(e => `<div style="padding:6px 12px;border-left:3px solid var(--mauve);margin-bottom:6px;font-size:0.9rem;">${e.dateFormatted}</div>`).join('');
    }
}

async function compileDiary() {
    const filtered = getCompiledEntries();
    if (!filtered) return;
    if (filtered.length === 0) { showToast('No entries found in this date range.', 'error'); return; }

    const name = document.getElementById('diaryName').value.trim() || 'My Diary';
    const color = document.getElementById('diaryCoverColor').value || '#5c3d3d';
    const startDate = document.getElementById('compileStartDate').value;
    const endDate = document.getElementById('compileEndDate').value;

    try {
        // Save to database
        const savedDiary = await api.createDiary({
            name,
            startDate,
            endDate,
            color
        });

        if (savedDiary) {
            showToast('Diary collection saved successfully!', 'success');
            loadSavedDiaries(); // Refresh list
            
            // Now open the reader with the filtered entries
            openSavedDiary(savedDiary, filtered);
        }
    } catch (err) {
        showToast('Failed to save diary: ' + err.message, 'error');
    }
}

async function loadSavedDiaries() {
    const diariesList = document.getElementById('diariesList');
    if (!diariesList) return;

    try {
        const diaries = await api.getDiaries();
        if (diaries.length === 0) {
            diariesList.innerHTML = '<p style="grid-column: 1/-1; text-align: center; opacity: 0.5;">No saved collections found.</p>';
            return;
        }

        diariesList.innerHTML = diaries.map(diary => renderDiaryCard(diary)).join('');
    } catch (err) {
        console.error('Failed to load diaries:', err);
    }
}

function renderDiaryCard(diary) {
    const startStr = new Date(diary.startDate).toLocaleDateString();
    const endStr = new Date(diary.endDate).toLocaleDateString();
    
    return `
        <div class="diary-card" style="background: white; border-radius: 20px; padding: 1.5rem; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border-left: 6px solid ${diary.color}; position: relative; overflow: hidden; transition: transform 0.3s ease;">
            <div style="font-family: 'Playfair Display', serif; font-size: 1.2rem; color: var(--brown); margin-bottom: 0.5rem;">${escapeHtml(diary.name)}</div>
            <div style="font-size: 0.85rem; opacity: 0.7; margin-bottom: 1rem;">${startStr} — ${endStr}</div>
            <div style="display: flex; gap: 0.8rem;">
                <button class="btn-secondary btn" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="openSavedDiaryById('${diary._id}')">📖 Open</button>
                <button class="btn" style="padding: 0.4rem 0.8rem; font-size: 0.8rem; background: #e57373;" onclick="deleteSavedDiary('${diary._id}')">🗑️ Delete</button>
            </div>
            <div style="position: absolute; right: -10px; bottom: -10px; font-size: 4rem; opacity: 0.05; transform: rotate(-15deg);">📚</div>
        </div>
    `;
}

async function deleteSavedDiary(id) {
    if (!confirm('Are you sure you want to delete this collection?')) return;

    try {
        const ok = await api.deleteDiary(id);
        if (ok) {
            showToast('Collection deleted', 'success');
            loadSavedDiaries();
        }
    } catch (err) {
        showToast('Error: ' + err.message, 'error');
    }
}

async function openSavedDiaryById(id) {
    try {
        const diaries = await api.getDiaries();
        const diary = diaries.find(d => d._id === id);
        if (!diary) return;

        // Ensure we have currentEntries loaded to filter from
        if (!window.currentEntries || window.currentEntries.length === 0) {
            await loadDiaryEntries();
        }

        const entries = window.currentEntries || [];
        const startStr = diary.startDate ? diary.startDate.split('T')[0] : '';
        const endStr = diary.endDate ? diary.endDate.split('T')[0] : '';

        const filtered = entries.filter(e => {
            const dateStr = e.date || e.dateFormatted;
            if (!dateStr) return false;
            
            let entryDateStr = '';
            if (dateStr.includes('T')) {
                entryDateStr = dateStr.split('T')[0];
            } else {
                try {
                    const d = new Date(dateStr);
                    entryDateStr = d.toISOString().split('T')[0];
                } catch(err) { return false; }
            }

            if (startStr && entryDateStr < startStr) return false;
            if (endStr && entryDateStr > endStr) return false;
            return true;
        });

        if (filtered.length === 0) {
            showToast('No entries found for this date range anymore.', 'error');
            return;
        }

        openSavedDiary(diary, filtered);
    } catch (err) {
        showToast('Error opening diary: ' + err.message, 'error');
    }
}

function openSavedDiary(diary, filteredEntries) {
    // Apply styling to reader
    const color = diary.color || '#5c3d3d';
    const coverFront = document.getElementById('bookCoverFront');
    if (coverFront) {
        coverFront.style.background = `linear-gradient(135deg, ${color}, ${darkenColor(color)})`;
    }
    const spine = document.querySelector('.book-spine');
    if (spine) spine.style.background = darkenColor(color);

    document.getElementById('coverTitle').textContent = diary.name;
    document.getElementById('spineTitle').textContent = diary.name;

    const dates = filteredEntries.map(e => e.dateFormatted);
    document.getElementById('coverInfo').textContent = `${filteredEntries.length} ${filteredEntries.length === 1 ? 'entry' : 'entries'}`;
    if (dates.length > 0) {
        document.getElementById('coverDates').textContent = `${dates[dates.length - 1]} – ${dates[0]}`;
    }

    // Reset cover for a fresh flip
    const coverEl = document.getElementById('bookCover');
    if (coverEl) {
        coverEl.style.display = 'block';
        coverEl.style.transform = 'rotateY(0deg)';
        coverEl.style.transition = 'none';
    }
    const bookControls = document.getElementById('bookControls');
    if (bookControls) bookControls.style.display = 'none';

    // Store entries
    window.compiledDiaryEntries = filteredEntries;
    bookPageIndex = 0;

    const reader = document.getElementById('diaryReader');
    if (reader) {
        reader.classList.add('show');
        // Automatically trigger cover flip
        setTimeout(() => {
            openBookCover();
        }, 300); // Shorter delay for better responsiveness
    }
}


function darkenColor(hex) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.max(0, (num >> 16) - 30);
    const g = Math.max(0, ((num >> 8) & 0xff) - 30);
    const b = Math.max(0, (num & 0xff) - 30);
    return `#${[r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')}`;
}

// ==========================================
// VOICE TYPING (Web Speech API)
// ==========================================
let recognition = null;
let voiceTypingActive = false;

function toggleVoiceTyping() {
    const btn = document.getElementById('voiceTypingBtn');
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        showToast('Voice typing is not supported in this browser. Try Chrome or Edge.', 'error');
        return;
    }

    if (voiceTypingActive) {
        // Stop
        if (recognition) recognition.stop();
        voiceTypingActive = false;
        btn.classList.remove('voice-active');
        btn.textContent = '🎙️ Dictate';
        showToast('Voice typing stopped', 'info');
        return;
    }

    // Start
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        voiceTypingActive = true;
        btn.classList.add('voice-active');
        btn.textContent = '🔴 Listening...';
        showToast('Listening... speak now!', 'success');
    };

    recognition.onresult = (event) => {
        const editor = document.getElementById('diaryEditor');
        editor.focus();
        const transcript = Array.from(event.results)
            .slice(event.resultIndex)
            .map(r => r[0].transcript)
            .join('');
        document.execCommand('insertText', false, transcript + ' ');
    };

    recognition.onerror = (e) => {
        showToast('Voice error: ' + e.error, 'error');
        voiceTypingActive = false;
        btn.classList.remove('voice-active');
        btn.textContent = '🎙️ Dictate';
    };

    recognition.onend = () => {
        if (voiceTypingActive) {
            recognition.start(); // keep listening
        } else {
            btn.classList.remove('voice-active');
            btn.textContent = '🎙️ Dictate';
        }
    };

    recognition.start();
}

// ==========================================
// VOICE / VIDEO RECORDER
// ==========================================
let mediaRecorder = null;
let recordedChunks = [];
let recordedBlob = null;
let recorderType = 'audio'; // 'audio' or 'video'
let recorderStream = null;
let recorderTimerInterval = null;
let recorderSeconds = 0;

function openRecorder(type) {
    recorderType = type;
    recordedChunks = [];
    recordedBlob = null;
    recorderSeconds = 0;

    const modal = document.getElementById('recorderModal');
    const title = document.getElementById('recorderTitle');
    const preview = document.getElementById('recorderPreview');
    const dot = document.getElementById('recorderDot');
    const statusText = document.getElementById('recorderStatusText');
    const timer = document.getElementById('recorderTimer');
    const startBtn = document.getElementById('recordStartBtn');
    const stopBtn = document.getElementById('recordStopBtn');
    const insertBtn = document.getElementById('recordInsertBtn');

    title.textContent = type === 'video' ? '🎥 Record Video Note' : '🎤 Record Voice Note';
    preview.style.display = type === 'video' ? 'block' : 'none';
    dot.style.display = 'none';
    statusText.textContent = 'Ready to record';
    timer.textContent = '0:00';
    startBtn.style.display = 'inline-block';
    stopBtn.style.display = 'none';
    insertBtn.style.display = 'none';

    modal.style.display = 'flex';
}

function closeRecorder() {
    if (recorderStream) {
        recorderStream.getTracks().forEach(t => t.stop());
        recorderStream = null;
    }
    if (recorderTimerInterval) clearInterval(recorderTimerInterval);
    document.getElementById('recorderModal').style.display = 'none';
    document.getElementById('recorderPreview').srcObject = null;
}

async function startRecording() {
    try {
        const constraints = recorderType === 'video'
            ? { audio: true, video: true }
            : { audio: true };

        recorderStream = await navigator.mediaDevices.getUserMedia(constraints);

        if (recorderType === 'video') {
            const preview = document.getElementById('recorderPreview');
            preview.srcObject = recorderStream;
        }

        recordedChunks = [];
        mediaRecorder = new MediaRecorder(recorderStream);
        mediaRecorder.ondataavailable = e => { if (e.data.size > 0) recordedChunks.push(e.data); };
        mediaRecorder.onstop = () => {
            const mimeType = recorderType === 'video' ? 'video/webm' : 'audio/webm';
            recordedBlob = new Blob(recordedChunks, { type: mimeType });
            document.getElementById('recorderStatusText').textContent = 'Recording complete! Ready to insert.';
            document.getElementById('recordInsertBtn').style.display = 'inline-block';
        };

        mediaRecorder.start();
        recorderSeconds = 0;
        const maxSeconds = recorderType === 'video' ? 30 : 120; // 30s for video, 120s for voice

        recorderTimerInterval = setInterval(() => {
            recorderSeconds++;
            const m = Math.floor(recorderSeconds / 60);
            const s = recorderSeconds % 60;
            document.getElementById('recorderTimer').textContent = `${m}:${s.toString().padStart(2, '0')}`;
            
            if (recorderSeconds >= maxSeconds) {
                showToast(`Reached ${maxSeconds}s time limit. Recording stopped.`, 'info');
                stopRecording();
            }
        }, 1000);

        document.getElementById('recorderDot').style.display = 'inline-block';
        document.getElementById('recorderStatusText').textContent = 'Recording...';
        document.getElementById('recordStartBtn').style.display = 'none';
        document.getElementById('recordStopBtn').style.display = 'inline-block';

    } catch (err) {
        showToast('Could not access microphone/camera: ' + err.message, 'error');
    }
}

function stopRecording() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
    }
    if (recorderStream) {
        recorderStream.getTracks().forEach(t => t.stop());
    }
    if (recorderTimerInterval) clearInterval(recorderTimerInterval);
    document.getElementById('recorderDot').style.display = 'none';
    document.getElementById('recordStopBtn').style.display = 'none';
}

function insertAtCursor(node, editor) {
    let sel, range;
    if (window.getSelection) {
        sel = window.getSelection();
        if (sel.getRangeAt && sel.rangeCount) {
            range = sel.getRangeAt(0);
            range.deleteContents();
            range.insertNode(node);
        }
    }
}

function insertAtAfter(referenceNode, newNode) {
    referenceNode.parentNode.insertBefore(newNode, referenceNode.nextSibling);
}

function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

async function insertRecording() {
    if (!recordedBlob) return;

    const statusText = document.getElementById('recorderStatusText');
    const insertBtn = document.getElementById('recordInsertBtn');
    
    if (statusText) statusText.textContent = 'Processing media... please wait';
    if (insertBtn) insertBtn.disabled = true;

    try {
        const base64Data = await blobToBase64(recordedBlob);
        const editor = document.getElementById('diaryEditor');
        editor.focus();

        const wrapper = document.createElement('div');
    wrapper.contentEditable = 'false'; // prevent editing inside
    wrapper.style.cssText = 'background:rgba(212,192,184,0.12);border:1px solid rgba(212,192,184,0.6);border-radius:16px;padding:8px 12px;margin:5px 8px;display:inline-block;vertical-align:middle;user-select:none;max-width:90%;';

    if (recorderType === 'audio') {
        // ---- Spotify-style waveform audio player ----
        const numBars = 30; // Fewer bars for compactness
        const bars = Array.from({length: numBars}, () => {
            const h = 6 + Math.random() * 20;
            return `<div style="width:2px;height:${h}px;background:var(--brown);border-radius:1px;opacity:0.7;flex-shrink:0;"></div>`;
        }).join('');

        const audioEl = document.createElement('audio');
        audioEl.src = base64Data;
        audioEl.style.display = 'none';
        const audioId = 'vnote-' + Date.now();
        audioEl.id = audioId;

        wrapper.innerHTML = `
          <div style="display:flex;align-items:center;gap:8px;min-width:180px;">
            <button onclick="(function(e){
              var a=document.getElementById('${audioId}');
              if(a.paused){a.play();e.innerHTML='⏸';}else{a.pause();e.innerHTML='▶';}
            })(this)" style="background:var(--brown);color:white;border:none;border-radius:50%;width:28px;height:28px;font-size:0.8rem;cursor:pointer;flex-shrink:0;display:flex;align-items:center;justify-content:center;">▶</button>
            <div style="display:flex;align-items:center;gap:2px;height:30px;overflow:hidden;flex:1;">${bars}</div>
            <span style="font-size:0.7rem;color:var(--brown);opacity:0.7;white-space:nowrap;">${Math.floor(recorderSeconds/60)}:${String(recorderSeconds%60).padStart(2,'0')}</span>
          </div>`;
        wrapper.appendChild(audioEl);

        // Animate bars on play
        audioEl.onplay = () => {
            wrapper.querySelectorAll('div > div').forEach(bar => {
                bar.style.animation = `barBounce ${0.3 + Math.random() * 0.4}s ease-in-out infinite alternate`;
            });
        };
        audioEl.onpause = audioEl.onended = () => {
            wrapper.querySelectorAll('div > div').forEach(bar => {
                bar.style.animation = '';
            });
        };

    } else {
        // ---- Resizable Video Note ----
        const videoEl = document.createElement('video');
        videoEl.src = base64Data;
        videoEl.controls = true;
        videoEl.style.cssText = 'width:240px;border-radius:10px;display:block;cursor:se-resize;';
        videoEl.className = 'resizable-video-note';

        const label = document.createElement('div');
        label.style.cssText = 'font-size:0.7rem;opacity:0.55;margin-bottom:4px;font-family:Raleway,sans-serif;';
        label.textContent = '🎥 Video Note';

        // Resize handle
        const handle = document.createElement('div');
        handle.style.cssText = 'width:12px;height:12px;background:var(--brown);border-radius:3px;cursor:se-resize;margin-left:auto;margin-top:2px;opacity:0.4;';
        handle.title = 'Drag corner';

        let startX, startW;
        handle.addEventListener('mousedown', (e) => {
            e.preventDefault();
            startX = e.clientX;
            startW = videoEl.offsetWidth;
            const onMove = (ev) => { videoEl.style.width = Math.max(80, startW + ev.clientX - startX) + 'px'; };
            const onUp = () => { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp); };
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
        });

        wrapper.appendChild(label);
        wrapper.appendChild(videoEl);
        wrapper.appendChild(handle);
    }

    // Insert wrapper
    insertAtCursor(wrapper, editor);

    // Add a space after so user can type beside it
    const space = document.createTextNode('\u00A0');
    insertAtAfter(wrapper, space);

    // Move cursor after the space
    const range = document.createRange();
    const sel = window.getSelection();
    range.setStartAfter(space);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);

    showToast(`${recorderType === 'video' ? 'Video' : 'Voice'} note inserted!`, 'success');
    closeRecorder();
    } catch (err) {
        showToast('Processing error: ' + err.message, 'error');
        if (insertBtn) insertBtn.disabled = false;
        if (statusText) statusText.textContent = 'Ready to insert';
    }
}

// Attach functions to window for global access
window.updateJournalDate = updateJournalDate;
window.switchDiaryTab = switchDiaryTab;
window.changeFont = changeFont;
window.changeFontSize = changeFontSize;
window.changeTextColor = changeTextColor;
window.toggleFormat = toggleFormat;
window.toggleHighlight = toggleHighlight;
window.handleImageUpload = handleImageUpload;
window.toggleEmojiPicker = toggleEmojiPicker;
window.showEmojiCategory = showEmojiCategory;
window.insertEmoji = insertEmoji;
window.saveDiaryEntry = saveDiaryEntry;
window.loadDiaryEntries = loadDiaryEntries;
window.clearDiaryEditor = clearDiaryEditor;
window.editEntry = editEntry;
window.confirmDeleteEntry = confirmDeleteEntry;
window.deleteEntry = deleteEntry;
window.expandEntry = expandEntry;
window.filterEntries = filterEntries;
window.closeDiaryReader = closeDiaryReader;
// Book Reader
window.openBookCover = openBookCover;
window.previousPage = previousPage;
window.nextPage = nextPage;
// New features
window.previewDiaryCompile = previewDiaryCompile;
window.compileDiary = compileDiary;
window.toggleVoiceTyping = toggleVoiceTyping;
window.openRecorder = openRecorder;
window.closeRecorder = closeRecorder;
window.startRecording = startRecording;
window.stopRecording = stopRecording;
window.insertRecording = insertRecording;
// Persistence
window.loadSavedDiaries = loadSavedDiaries;
window.deleteSavedDiary = deleteSavedDiary;
window.openSavedDiaryById = openSavedDiaryById;



