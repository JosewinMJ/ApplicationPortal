/* ============================================================
   questions.js — Token-authenticated, with search + filter
   ============================================================ */

const questionsList = document.getElementById('questions-list');
let questionsData = [];

function authH() {
    return { 'x-admin-token': sessionStorage.getItem('adminToken') || '' };
}

async function fetchQuestions() {
    try {
        const res = await fetch('../api/get_questions.php', { headers: authH() });
        if (res.status === 401) { window.location.replace('../user dashboard/user-login.html'); return; }
        const all = await res.json();
        questionsData = all;
        applyFilter();
    } catch (err) {
        console.error('Error fetching questions:', err);
        if (questionsList) questionsList.innerHTML = '<p class="empty-msg">Error loading questions.</p>';
    }
}

function applyFilter() {
    const filter = document.getElementById('q-filter')?.value || 'pending';
    const search = (document.getElementById('q-search')?.value || '').toLowerCase();

    let list = questionsData;
    if (filter === 'pending') list = list.filter(q => (q.status || '').toLowerCase() !== 'answered');
    if (filter === 'answered') list = list.filter(q => (q.status || '').toLowerCase() === 'answered');
    if (search) list = list.filter(q =>
        (q.name || '').toLowerCase().includes(search) ||
        (q.email || '').toLowerCase().includes(search) ||
        (q.message || '').toLowerCase().includes(search)
    );

    renderQuestions(list);
}

function formatDate(dateString) {
    if (!dateString) return 'Unknown Date';
    const d = new Date(dateString);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}

function renderQuestions(questions) {
    if (!questionsList) return;

    if (!questions.length) {
        questionsList.innerHTML = '<p class="empty-msg">No questions match this filter.</p>';
        return;
    }

    questionsList.innerHTML = questions.map(q => {
        const hasAnswer = q.answer && q.answer.trim().length > 0;
        const statusCls = (q.status || 'pending').toLowerCase();
        return `
        <div class="question-card" data-id="${q.id}">
            <div class="question-meta">
                <div class="user-info">
                    <div class="user-avatar">${(q.name || 'A')[0].toUpperCase()}</div>
                    <div class="user-details">
                        <h4>${q.name || 'Anonymous'}</h4>
                        <span>${q.email || 'No email'} &bull; ${formatDate(q.asked_at || q.ASKED_AT)}</span>
                    </div>
                </div>
                <span class="question-status ${statusCls}">${q.status || 'Pending'}</span>
            </div>
            <p class="question-text">${q.message || ''}</p>
        ${hasAnswer ? `<div class="existing-answer"><strong>Current answer:</strong> ${q.answer}</div>` : ''}
            <div class="question-actions">
                <button class="action-button secondary question-answer-btn" data-id="${q.id}">
                ${hasAnswer ? 'Edit Answer' : 'Answer'}
                </button>
            </div>
            <div class="question-answer-block hidden" data-id="answer-block-${q.id}">
                <label>Admin Reply</label>
                <textarea class="question-answer" data-id="${q.id}" placeholder="Write your reply here...">${q.answer || ''}</textarea>
                <button class="action-button primary question-save" data-id="${q.id}">
                    ${hasAnswer ? 'Update Answer' : 'Send Answer'}
                </button>
            </div>
        </div>`;
    }).join('');

    attachHandlers();
}

function attachHandlers() {
    questionsList.querySelectorAll('.question-answer-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const block = questionsList.querySelector(`[data-id="answer-block-${btn.dataset.id}"]`);
            if (block) block.classList.toggle('hidden');
        });
    });

    questionsList.querySelectorAll('.question-save').forEach(btn => {
        btn.addEventListener('click', async () => {
            const id = Number(btn.dataset.id);
            const textarea = questionsList.querySelector(`.question-answer[data-id="${id}"]`);
            if (!textarea) return;
            const answer = textarea.value.trim();
            const q = questionsData.find(item => Number(item.id) === id);
            if (!q) return;

            btn.textContent = 'Saving…';
            btn.disabled = true;

            try {
                await fetch('../api/update_question.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', ...authH() },
                    body: JSON.stringify({ id: q.id, answer, status: answer ? 'Answered' : 'Pending' })
                });
                await fetchQuestions();
            } catch (err) {
                console.error('Failed to update question:', err);
                btn.textContent = 'Error — try again';
            } finally {
                btn.disabled = false;
            }
        });
    });
}

// Search & filter bindings
document.getElementById('q-filter')?.addEventListener('change', applyFilter);
document.getElementById('q-search')?.addEventListener('input', applyFilter);

fetchQuestions();
