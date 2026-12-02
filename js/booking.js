const STORAGE_KEY = 'cliniccare_appointments';

const form = document.getElementById('bookingForm');
const fullNameInput = document.getElementById('fullName');
const phoneInput = document.getElementById('phone');
const emailInput = document.getElementById('email');
const departmentSelect = document.getElementById('department');
const dateInput = document.getElementById('date');
const timeSlotSelect = document.getElementById('timeSlot');
const symptomsTextarea = document.getElementById('symptoms');

const modal = document.getElementById('successModal');
const generatedCodeEl = document.getElementById('generatedCode');
const modalSummaryEl = document.getElementById('modalSummary');
const closeModalBtn = document.getElementById('closeModalBtn');

// Lấy ngày hôm nay theo giờ địa phương định dạng YYYY-MM-DD
function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Chặn ngày quá khứ trên input date
const todayStr = getTodayString();
dateInput.min = todayStr;

function setError(elementId, message) {
  const el = document.getElementById(elementId);
  if (el) el.textContent = message;
}

function clearAllErrors() {
  [
    'fullNameError',
    'phoneError',
    'emailError',
    'departmentError',
    'dateError',
    'timeSlotError',
    'symptomsError',
  ].forEach((id) => setError(id, ''));
}

// Tạo mã lịch hẹn: CC-[Mã ngẫu nhiên 4 chữ số]-[NgàyThángNăm]
function generateBookingCode(dateValue) {
  const random4 = Math.floor(1000 + Math.random() * 9000);
  const [yyyy, mm, dd] = dateValue.split('-');
  return `CC-${random4}-${dd}${mm}${yyyy}`;
}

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

function validateForm() {
  clearAllErrors();
  let isValid = true;

  const fullName = fullNameInput.value.trim();
  const phone = phoneInput.value.trim();
  const email = emailInput.value.trim();
  const department = departmentSelect.value;
  const dateVal = dateInput.value;
  const timeSlot = timeSlotSelect.value;
  const symptoms = symptomsTextarea.value.trim();

  // Regex số điện thoại Việt Nam: 10 chữ số, bắt đầu bằng 0
  const vnPhoneRegex = /^0\d{9}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!fullName) {
    setError('fullNameError', 'Vui lòng nhập họ tên bệnh nhân.');
    isValid = false;
  }

  if (!phone) {
    setError('phoneError', 'Vui lòng nhập số điện thoại.');
    isValid = false;
  } else if (!vnPhoneRegex.test(phone)) {
    setError('phoneError', 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.');
    isValid = false;
  }

  if (email && !emailRegex.test(email)) {
    setError('emailError', 'Định dạng email không hợp lệ.');
    isValid = false;
  }

  if (!department) {
    setError('departmentError', 'Vui lòng chọn khoa khám.');
    isValid = false;
  }

  if (!dateVal) {
    setError('dateError', 'Vui lòng chọn ngày khám.');
    isValid = false;
  } else if (dateVal < getTodayString()) {
    setError('dateError', 'Không được chọn ngày trong quá khứ.');
    isValid = false;
  }

  if (!timeSlot) {
    setError('timeSlotError', 'Vui lòng chọn khung giờ khám.');
    isValid = false;
  }

  if (!symptoms) {
    setError('symptomsError', 'Vui lòng mô tả triệu chứng bệnh.');
    isValid = false;
  }

  return {
    isValid,
    data: { fullName, phone, email, department, date: dateVal, timeSlot, symptoms },
  };
}

function openModal(appointment) {
  generatedCodeEl.textContent = appointment.id;
  modalSummaryEl.textContent = `${appointment.fullName} • Khoa ${appointment.department} • ${appointment.date} (${appointment.timeSlot})`;
  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const { isValid, data } = validateForm();
  if (!isValid) return;

  const code = generateBookingCode(data.date);
  const newAppointment = {
    id: code,
    ...data,
    status: 'Chờ xác nhận',
    createdAt: new Date().toISOString(),
  };

  const list = getAppointments();
  list.push(newAppointment);
  saveAppointments(list);

  form.reset();
  dateInput.min = getTodayString();
  openModal(newAppointment);
});

closeModalBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});