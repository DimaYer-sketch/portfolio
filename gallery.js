const screens = [
  {
    "title": "Patient portal",
    "caption": "The Hebrew portal combines the patient’s upcoming visit and calendar.",
    "group": "Patient Experience",
    "src": "assets/meditor/01-PatientPortal.webp",
    "thumb": "assets/meditor/01-PatientPortal-thumb.webp"
  },
  {
    "title": "Appointment search",
    "caption": "The patient narrows the appointment search by clinic and date.",
    "group": "Patient Experience",
    "src": "assets/meditor/02-AppointmentSearch.webp",
    "thumb": "assets/meditor/02-AppointmentSearch-thumb.webp"
  },
  {
    "title": "Available slots",
    "caption": "Available times are grouped by clinician and day.",
    "group": "Patient Experience",
    "src": "assets/meditor/03-AvailableSlots.webp",
    "thumb": "assets/meditor/03-AvailableSlots-thumb.webp"
  },
  {
    "title": "Booking confirmation",
    "caption": "A separate confirmation example shows 21:00. The demonstrated booking was for 20:45.",
    "group": "Patient Experience",
    "src": "assets/meditor/04-BookingConfirmation.webp",
    "thumb": "assets/meditor/04-BookingConfirmation-thumb.webp"
  },
  {
    "title": "Upcoming appointments",
    "caption": "The booking receipt leads back to upcoming visits, including the 20:45 appointment.",
    "group": "Patient Experience",
    "src": "assets/meditor/05-MyAppointments.webp",
    "thumb": "assets/meditor/05-MyAppointments-thumb.webp"
  },
  {
    "title": "Appointment history",
    "caption": "Past visits and cancellations remain visible in patient history.",
    "group": "Patient Experience",
    "src": "assets/meditor/06-AppointmentHistory.webp",
    "thumb": "assets/meditor/06-AppointmentHistory-thumb.webp"
  },
  {
    "title": "Self-service kiosk",
    "caption": "The kiosk finds an eligible visit at the selected clinic before confirming arrival.",
    "group": "Clinic Operations",
    "src": "assets/meditor/07-SelfServiceKiosk.webp",
    "thumb": "assets/meditor/07-SelfServiceKiosk-thumb.webp"
  },
  {
    "title": "Queue ticket",
    "caption": "Check-in returns ticket 101-2 for room 101. A repeated arrival retrieves the same ticket.",
    "group": "Real-Time Queue",
    "src": "assets/meditor/08-QueueTicket.webp",
    "thumb": "assets/meditor/08-QueueTicket-thumb.webp"
  },
  {
    "title": "Doctor workspace",
    "caption": "The clinician selects a room and calls the next waiting patient.",
    "group": "Clinic Operations",
    "src": "assets/meditor/09-DoctorWorkspace.webp",
    "thumb": "assets/meditor/09-DoctorWorkspace-thumb.webp"
  },
  {
    "title": "Waiting-room display",
    "caption": "The connected display shows 101-2 in room 101. The previous call, 101-1, remains in view.",
    "group": "Real-Time Queue",
    "src": "assets/meditor/10-WaitingRoomDisplay.webp",
    "thumb": "assets/meditor/10-WaitingRoomDisplay-thumb.webp"
  },
  {
    "title": "Administration",
    "caption": "After both synthetic visits were completed, the clinic’s completed count rose from zero to two.",
    "group": "Administration & API",
    "src": "assets/meditor/11-Administration.webp",
    "thumb": "assets/meditor/11-Administration-thumb.webp"
  },
  {
    "title": "Swagger API",
    "caption": "Swagger documents the scheduling and clinic HTTP operations exposed by the local API.",
    "group": "Administration & API",
    "src": "assets/meditor/13-Swagger.webp",
    "thumb": "assets/meditor/13-Swagger-thumb.webp"
  }
];
const byId = id => document.getElementById(id);
const viewer = byId('viewer');
const opener = byId('open-photo');
const previewImage = opener.querySelector('img');
const largeImage = byId('large');
const imagePane = byId('viewer-image-pane');
const originalSize = byId('original');
const thumbnails = [...document.querySelectorAll('.thumbs [data-index]')];
let index = 9;

function setOriginalSize(active) {
  originalSize.setAttribute('aria-pressed', String(active));
  imagePane.classList.toggle('original-size', active);
  if (active) {
    imagePane.tabIndex = 0;
    // The clinical screens read from right to left. Swagger starts on the left.
    imagePane.scrollLeft = index === screens.length - 1 ? 0 : imagePane.scrollWidth;
    imagePane.focus({preventScroll: true});
  } else {
    imagePane.removeAttribute('tabindex');
    imagePane.scrollLeft = 0;
  }
  imagePane.scrollTop = 0;
}

function selectScreen(value) {
  index = (value + screens.length) % screens.length;
  const screen = screens[index];
  const fullCaption = `${index + 1} / ${screens.length} · ${screen.title} — ${screen.caption}`;

  previewImage.src = screen.src;
  previewImage.alt = screen.caption;
  opener.setAttribute('aria-label', `View full size: ${screen.title}`);
  byId('caption').textContent = fullCaption;
  thumbnails.forEach(button => {
    if (Number(button.dataset.index) === index) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
  if (viewer.open) {
    largeImage.src = screen.src;
    largeImage.alt = screen.caption;
    byId('viewer-caption').textContent = fullCaption;
    setOriginalSize(false);
  }
}

function openScreen(button, selectedIndex) {
  // Native dialog closure restores this exact trigger before the next keystroke.
  button.focus({preventScroll: true});
  viewer.showModal();
  selectScreen(selectedIndex);
}

function onHorizontalArrow(control, step) {
  control.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target === imagePane && imagePane.classList.contains('original-size')) return;
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });
}

thumbnails.forEach(button => {
  const screenIndex = Number(button.dataset.index);
  button.addEventListener('focus', () => selectScreen(screenIndex));
  button.addEventListener('click', () => openScreen(button, screenIndex));
  onHorizontalArrow(button, direction => {
    // The thematic groups use a different DOM order from the clinic workflow.
    const nextIndex = (screenIndex + direction + screens.length) % screens.length;
    thumbnails.find(item => Number(item.dataset.index) === nextIndex).focus();
  });
});
opener.addEventListener('click', () => openScreen(opener, index));
originalSize.addEventListener('click', () => setOriginalSize(!imagePane.classList.contains('original-size')));
byId('close').addEventListener('click', () => viewer.close());

for (const control of ['preview-prev', 'prev']) {
  byId(control).addEventListener('click', () => selectScreen(index - 1));
}
for (const control of ['preview-next', 'next']) {
  byId(control).addEventListener('click', () => selectScreen(index + 1));
}
for (const control of [opener, byId('preview-prev'), byId('preview-next'), viewer]) {
  onHorizontalArrow(control, direction => selectScreen(index + direction));
}

function enableSwipe(surface) {
  let start;
  surface.addEventListener('touchstart', event => {
    start = null;
    if (event.touches.length !== 1 || window.visualViewport?.scale > 1 ||
        (surface === imagePane && imagePane.classList.contains('original-size'))) return;
    const touch = event.touches[0];
    start = {x: touch.clientX, y: touch.clientY};
  }, {passive: true});
  surface.addEventListener('touchcancel', () => { start = null; }, {passive: true});
  surface.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (event.cancelable) event.preventDefault();
      selectScreen(index + (dx < 0 ? 1 : -1));
    }
  }, {passive: false});
}
enableSwipe(opener);
enableSwipe(imagePane);
selectScreen(index);
