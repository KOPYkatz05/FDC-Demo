document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('#appointment-form');
  const steps = Array.from(document.querySelectorAll('.form-step'));
  const previousButton = document.querySelector('#previous-step');
  const nextButton = document.querySelector('#next-step');
  const submitButton = form.querySelector('button[type="submit"]');
  const progress = document.querySelector('#appointment-progress');
  const status = document.querySelector('#step-status');
  const summary = document.querySelector('#request-summary');
  const confirmation = document.querySelector('#request-confirmation');
  let currentStep = 0;

  function updateStep() {
    steps.forEach((step, index) => {
      const isCurrent = index === currentStep;
      step.hidden = !isCurrent;
      step.setAttribute('aria-hidden', String(!isCurrent));
    });

    progress.value = currentStep + 1;
    status.textContent = `Step ${currentStep + 1} of ${steps.length}`;
    previousButton.disabled = currentStep === 0;
    nextButton.hidden = currentStep === steps.length - 1;

    if (currentStep === steps.length - 1) {
      buildSummary();
      submitButton.disabled = !form.checkValidity();
    }

    const firstField = steps[currentStep].querySelector('input, select, textarea');
    if (firstField) {
      firstField.focus({ preventScroll: true });
    }
  }

  function validateCurrentStep() {
    const step = steps[currentStep];
    const fields = Array.from(step.querySelectorAll('input, select, textarea'));
    const invalidField = fields.find((field) => !field.checkValidity());

    if (invalidField) {
      invalidField.reportValidity();
      return false;
    }

    return true;
  }

  function getSelectedText(selector, fallback = 'Not selected') {
    const field = document.querySelector(selector);
    return field?.selectedOptions[0]?.textContent || fallback;
  }

  function getPatientType() {
    const selected = document.querySelector('input[name="patient_type"]:checked');
    return selected?.value === 'new' ? 'First-time patient' : 'Returning patient';
  }

  function getPreferredDays() {
    const selectedDays = Array.from(
      document.querySelectorAll('input[name="preferred_days"]:checked'),
    ).map((day) => day.value.charAt(0).toUpperCase() + day.value.slice(1));

    return selectedDays.length ? selectedDays.join(', ') : 'Any weekday';
  }

  function addSummaryRow(label, value) {
    const row = document.createElement('div');
    row.className = 'summary-row';

    const labelElement = document.createElement('span');
    labelElement.className = 'summary-label';
    labelElement.textContent = label;

    const valueElement = document.createElement('span');
    valueElement.textContent = value;

    row.append(labelElement, valueElement);
    summary.append(row);
  }

  function buildSummary() {
    summary.replaceChildren();
    addSummaryRow('Patient type', getPatientType());
    addSummaryRow('Visit reason', getSelectedText('#visit-reason'));
    addSummaryRow('Preferred days', getPreferredDays());
    addSummaryRow('Preferred time', getSelectedText('#preferred-time'));
    addSummaryRow('Name', document.querySelector('#full-name').value);
    addSummaryRow('Phone', document.querySelector('#phone').value);
    addSummaryRow('Email', document.querySelector('#email').value || 'Not provided');
    addSummaryRow('Best callback time', getSelectedText('#callback-time'));
  }

  nextButton.addEventListener('click', () => {
    if (currentStep < steps.length - 1 && validateCurrentStep()) {
      currentStep += 1;
      updateStep();
    }
  });

  previousButton.addEventListener('click', () => {
    if (currentStep > 0) {
      currentStep -= 1;
      updateStep();
    }
  });

  form.addEventListener('input', () => {
    if (currentStep === steps.length - 1) {
      buildSummary();
      submitButton.disabled = !form.checkValidity();
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    form.hidden = true;
    document.querySelector('.step-controls').hidden = true;
    progress.hidden = true;
    status.hidden = true;
    confirmation.hidden = false;
    confirmation.focus();
  });

  updateStep();
});
