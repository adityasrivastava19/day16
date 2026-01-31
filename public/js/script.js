document.addEventListener('DOMContentLoaded', () => {

    // Check if we are on the index page (form)
    const submitBtn = document.getElementById('submit-btn');
    if (submitBtn) {
        submitBtn.addEventListener('click', submitComplaint);
    }

    // Check if we are on the status page
    const checkStatusBtn = document.getElementById('check-status-btn');
    if (checkStatusBtn) {
        checkStatusBtn.addEventListener('click', checkComplaintStatus);
    }
});

async function submitComplaint() {
    const name = document.getElementById('name').value;
    const studentId = document.getElementById('s-id').value;
    const type = document.getElementById('cmp').value;
    const description = document.getElementById('desc').value;

    if (!name || !studentId || !description) {
        alert('Please fill in all fields.');
        return;
    }

    const complaintData = {
        name,
        studentId,
        type,
        description
    };

    try {
        const response = await fetch('/submit-complaint', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(complaintData)
        });

        if (response.ok) {
            alert('Complaint submitted successfully!');
            // Clear form
            document.getElementById('name').value = '';
            document.getElementById('s-id').value = '';
            document.getElementById('desc').value = '';
        } else {
            alert('Failed to submit complaint.');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred. Please try again.');
    }
}



async function checkComplaintStatus() {
    const studentId = document.getElementById('check-sid').value;
    const resultDiv = document.getElementById('status-result');

    if (!studentId) {
        alert('Please enter Student ID');
        return;
    }

    try {
        const response = await fetch(`/api/status/${studentId}`);
        const complaints = await response.json();

        resultDiv.style.display = 'block';
        resultDiv.innerHTML = '';

        if (complaints.length === 0) {
            resultDiv.innerHTML = '<p style="text-align:center; color: #e53e3e;">No complaints found for this ID.</p>';
            return;
        }

        const list = document.createElement('div');
        list.style.maxHeight = '200px';
        list.style.overflowY = 'auto';

        complaints.forEach(c => {
            const item = document.createElement('div');
            item.style.borderBottom = '1px solid #eee';
            item.style.padding = '10px 0';

            const statusColor = c.status === 'Resolved' ? 'green' : (c.status === 'Pending' ? '#d69e2e' : 'red');

            item.innerHTML = `
                <p style="font-weight:bold; margin-bottom:5px;">${c.type} <span style="font-size:0.8em; color:gray;">(${c.date})</span></p>
                <p style="font-size:0.9em;">${c.description}</p>
                <p style="font-weight:bold; color: ${statusColor}; margin-top:5px;">Status: ${c.status || 'Pending'}</p>
            `;
            list.appendChild(item);
        });

        resultDiv.appendChild(list);

    } catch (error) {
        console.error('Error fetching status:', error);
        alert('Error fetching status.');
    }
}

async function loadComplaints() {
    const tableBody = document.querySelector('#complaints-table tbody');
    if (!tableBody) return; // Not on admin page

    // Make updateStatus globally available
    window.updateStatus = async (id, newStatus) => {
        try {
            const response = await fetch('/api/update-status', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status: newStatus })
            });
            if (response.ok) {
                // Refresh table
                loadComplaints();
            } else {
                alert('Failed to update status');
            }
        } catch (error) {
            console.error('Error updating status', error);
        }
    };

    try {
        const response = await fetch('/api/complaints');
        const complaints = await response.json();

        tableBody.innerHTML = ''; // Clear loading state

        if (complaints.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = `<td colspan="6" class="empty-msg">No complaints found.</td>`;
            tableBody.appendChild(row);
            return;
        }

        complaints.forEach(c => {
            const row = document.createElement('tr');
            const status = c.status || 'Pending';
            row.innerHTML = `
                <td>${c.date || '-'}</td>
                <td>${c.studentId}</td>
                <td>${c.name}</td>
                <td>${c.type}</td>
                <td>${c.description}</td>
                <td>
                    <select onchange="updateStatus('${c.id}', this.value)" style="padding:5px; font-size:0.9em;">
                        <option value="Pending" ${status === 'Pending' ? 'selected' : ''}>Pending</option>
                        <option value="In Progress" ${status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                        <option value="Resolved" ${status === 'Resolved' ? 'selected' : ''}>Resolved</option>
                        <option value="Rejected" ${status === 'Rejected' ? 'selected' : ''}>Rejected</option>
                    </select>
                </td>
            `;
            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error('Error loading complaints:', error);
        tableBody.innerHTML = `<tr><td colspan="5" class="empty-msg">Error loading data.</td></tr>`;
    }
}
