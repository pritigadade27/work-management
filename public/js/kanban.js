// Kanban Task Board Logic
$(document).ready(function() {
    // Initial fetch if needed, but EJS handles first load
    // setInterval(refreshBoard, 10000); // Optional: poll every 10s
});

/**
 * Renders a single task card matching the EJS partial design
 */
function createTaskCardHTML(t) {
    const isPending = t.status == 0;
    const isReview = t.status == 1;
    const isDone = t.status == 2;
    
    const borderColor = isPending ? '#fce7f3' : (isReview ? '#fef3c7' : '#d1fae5');
    const badgeBg = isPending ? '#fff1f2' : (isReview ? '#fffbeb' : '#ecfdf5');
    const badgeText = isPending ? '#be185d' : (isReview ? '#b45309' : '#065f46');
    const badgeBorder = isPending ? '#fce7f3' : (isReview ? '#fde68a' : '#6EE7B7');
    const dotColor = isPending ? '#FBCFE8' : (isReview ? '#fcd34d' : '#6EE7B7');
    const statusLabel = isPending ? 'Pending' : (isReview ? 'Review' : '✓ Done');
    const formattedDate = t.date ? new Date(t.date).toLocaleDateString('en-IN', {day:'numeric',month:'short'}) : 'No date';

    return `
        <div class="task-card" data-id="${t._id}" style="background:#fff;border-radius:18px;border:1px solid ${borderColor};padding:18px;box-shadow:0 2px 12px rgba(0,0,0,0.03);transition:all 0.2s;cursor:pointer; opacity: ${isDone ? '0.9' : '1'}"
            onclick="window.location.assign('/rest/viewtask/${t._id}')"
            onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 6px 20px rgba(0,0,0,0.08)'"
            onmouseout="this.style.transform='translateY(0)';this.style.boxShadow='0 2px 12px rgba(0,0,0,0.03)'">
            
            <div style="display:flex;align-items:start;justify-content:space-between;gap:8px;margin-bottom:10px;">
                <p style="font-size:14px;font-weight:700;color:#374151;margin:0;line-height:1.4; ${isDone ? 'text-decoration:line-through;opacity:0.6;' : ''}">
                    ${t.task}
                </p>
                <span style="flex-shrink:0;width:8px;height:8px;background:${dotColor};border-radius:50%;margin-top:6px;"></span>
            </div>
            
            <p style="font-size:12px;color:#6b7280;margin:0 0 12px;line-height:1.5;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;">
                ${t.message || ''}
            </p>
            
            <div style="display:flex;align-items:center;justify-content:space-between;">
                <div style="display:flex;align-items:center;gap:5px;font-size:11px;color:${dotColor};font-weight:600;">
                    <i data-lucide="calendar" style="width:12px;height:12px;"></i>
                    ${formattedDate}
                </div>
                <div style="display:flex;align-items:center;gap:4px;font-size:11px;color:${badgeText};background:${badgeBg};padding:3px 10px;border-radius:100px;font-weight:700;border:1px solid ${badgeBorder};">
                    ${statusLabel}
                </div>
            </div>
        </div>
    `;
}

/**
 * Fetches latest tasks from API and updates the DOM
 */
function refreshBoard() {
    $.get('/rest/tasks', function(res) {
        if (res.status === 1) {
            const { pending, inReview, completed, all } = res.data;
            
            // Update counts in header
            $('#total-count').text(all.length);
            $('#pending-count').text(`${pending.length} pending`);
            $('#review-count').text(`${inReview.length} in review`);
            $('#completed-count').text(`${completed.length} done`);

            // Update column badges
            $('#col-pending-badge').text(pending.length);
            $('#col-review-badge').text(inReview.length);
            $('#col-completed-badge').text(completed.length);

            // Empty state handling
            if (all.length === 0) {
                $('#kanban-empty').show();
                $('#kanban-board').hide();
            } else {
                $('#kanban-empty').hide();
                $('#kanban-board').css('display', 'grid');
            }

            // Rebuild columns
            renderColumn('#col-pending', pending);
            renderColumn('#col-review', inReview);
            renderColumn('#col-completed', completed);

            // Re-init lucide icons for new cards
            lucide.createIcons();
        }
    });
}

function renderColumn(selector, tasks) {
    const container = $(selector);
    container.empty();
    if (tasks.length === 0) {
        const type = selector.split('-')[1];
        const label = type === 'pending' ? 'All clear! ✨' : (type === 'review' ? 'Nothing here yet 🕐' : 'Keep going! 💪');
        const dashColor = type === 'pending' ? '#fce7f3' : (type === 'review' ? '#fef3c7' : '#d1fae5');
        const textColor = type === 'pending' ? '#f9a8d4' : (type === 'review' ? '#fcd34d' : '#6EE7B7');
        
        container.append(`
            <div style="text-align:center;padding:28px;background:#fff;border-radius:18px;border:1.5px dashed ${dashColor};">
                <p style="font-size:12px;color:${textColor};font-weight:600;">${label}</p>
            </div>
        `);
    } else {
        tasks.forEach(t => {
            container.append(createTaskCardHTML(t));
        });
    }
}

// Handle Modal Form Submission
$("#quick-add-form").on("submit", function(e) {
    e.preventDefault();
    const $form = $(this);
    const $btn = $form.find('button[type="submit"]');
    const empid = $form.find('[name="empid"]').val();
    const data = $form.serialize();

    $btn.prop('disabled', true).text('Assigning...');

    $.post(`/rest/${empid}/addtask`, data, function(res) {
        if (res.status === 1) {
            if (typeof showToast === 'function') {
                showToast("Success", "Task assigned successfully!", "success");
            }
            $form[0].reset();
            if (typeof closeAddTaskModal === 'function') {
                closeAddTaskModal();
            }
            refreshBoard(); // Refresh everything instantly!
        } else {
            const msg = res.message || "Failed to assign task.";
            if (typeof showToast === 'function') {
                showToast("Error", msg, "error");
            }
        }
    }).fail(function(xhr) {
        const errorMsg = xhr.responseJSON ? xhr.responseJSON.message : "Network or server error.";
        if (typeof showToast === 'function') {
            showToast("Error", errorMsg, "error");
        }
    }).always(() => {
        $btn.prop('disabled', false).text('Create Task');
    });
});
