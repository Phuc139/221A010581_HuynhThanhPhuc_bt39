const STORAGE_KEY = 'cliniccare_appointments';
const STATUSES = ['Chờ xác nhận', 'Đã xác nhận', 'Đã hủy'];

const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const tableBody = document.getElementById('appointmentTableBody');
const emptyMessage = document.getElementById('emptyMessage');

function getAppointments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveAppointments(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function getStatusBadgeClass(status) {
  if (status === 'Đã xác nhận') return 'badge badge-confirmed';
  if (status === 'Đã hủy') return 'badge badge-cancelled';
  return 'badge badge-pending';
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getFilteredAndSortedList() {
  const keyword = searchInput.value.trim().toLowerCase();
  const sortOrder = sortSelect.value;

  const filtered = getAppointments().filter((item) => {
    if (!keyword) return true;
    const matchId = (item.id || '').toLowerCase().includes(keyword);
    const matchPhone = (item.phone || '').toLowerCase().includes(keyword);
    return matchId || matchPhone;
  });

  filtered.sort((a, b) => {
    const dateA = new Date(`${a.date}T00:00:00`).getTime();
    const dateB = new Date(`${b.date}T00:00:00`).getTime();
    return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
  });

  return filtered;
}

function renderTable() {
  const list = getFilteredAndSortedList();
  tableBody.innerHTML = '';

  if (list.length === 0) {
    emptyMessage.textContent = 'Không tìm thấy lịch hẹn nào phù hợp.';
    return;
  }

  emptyMessage.textContent = '';

  list.forEach((item) => {
    const tr = document.createElement('tr');

    const optionsHtml = STATUSES.map(
      (st) =>
        `<option value="${escapeHtml(st)}" ${item.status === st ? 'selected' : ''}>${escapeHtml(st)}</option>`
    ).join('');

    tr.innerHTML = `
      <td><strong>${escapeHtml(item.id)}</strong></td>
      <td>${escapeHtml(item.fullName)}</td>
      <td>${escapeHtml(item.phone)}</td>
      <td>${escapeHtml(item.department)}</td>
      <td>${escapeHtml(item.date)} — ${escapeHtml(item.timeSlot)}</td>
      <td><span class="${getStatusBadgeClass(item.status)}">${escapeHtml(item.status)}</span></td>
      <td>
        <select class="status-select" data-id="${escapeHtml(item.id)}">
          ${optionsHtml}
        </select>
      </td>
    `;

    tableBody.appendChild(tr);
  });
}

// Thay đổi trạng thái trực tiếp trên dòng và lưu lại localStorage
tableBody.addEventListener('change', (e) => {
  const select = e.target.closest('.status-select');
  if (!select) return;

  const targetId = select.dataset.id;
  const newStatus = select.value;

  const allAppointments = getAppointments();
  const updated = allAppointments.map((item) =>
    item.id === targetId ? { ...item, status: newStatus } : item
  );

  saveAppointments(updated);
  renderTable();
});

searchInput.addEventListener('input', renderTable);
sortSelect.addEventListener('change', renderTable);

// Render lần đầu khi mở trang
renderTable();
