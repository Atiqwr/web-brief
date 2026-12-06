
const steps = [...document.querySelectorAll('.step')];
let current = 0;
const prev = document.getElementById('prev');
const next = document.getElementById('next');
const bar = document.getElementById('bar');
const stepText = document.getElementById('stepText');
const stepDescription = document.getElementById('stepDescription');
const brief = document.getElementById('brief');
const themeToggle = document.getElementById('themeToggle');
emailjs.init({
  publicKey: 'T7XAoMbk8lsu__BLb',
});
const EMAILJS_SERVICE_ID = 'service_egri7t8';
const EMAILJS_TEMPLATE_ID = 'template_fmidjzy';

const savedTheme = localStorage.getItem('brief-theme');
const initialTheme = savedTheme === 'dark' ? 'dark' : 'light';

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;

  const isDark = theme === 'dark';

  themeToggle.textContent = isDark
    ? '☀️ Светлая тема'
    : '🌙 Тёмная тема';

  themeToggle.setAttribute('aria-pressed', String(isDark));
}

applyTheme(initialTheme);

themeToggle.addEventListener('click', () => {
  const nextTheme =
    document.documentElement.dataset.theme === 'dark'
      ? 'light'
      : 'dark';

  applyTheme(nextTheme);
  localStorage.setItem('brief-theme', nextTheme);
});

brief.addEventListener('submit', (event) => {
  event.preventDefault();
});

function update() {
  steps.forEach((step, index) => step.classList.toggle('hidden', index !== current));
  prev.disabled = current === 0;
  next.textContent = current === steps.length - 1 ? 'Завершить и сформировать сводку' : 'Далее';
  bar.style.width = ((current + 1) / steps.length * 100) + '%';
  const stepNames = [
  'Контактные данные',
  'Компания и задачи сайта',
  'Структура и материалы',
  'Дизайн и внешний вид',
  'Функции сайта',
  'Технические вопросы и бюджет'
];

stepText.textContent = `Шаг ${current + 1} из ${steps.length} — ${stepNames[current]}`;
  const stepDescriptions = [
  'Укажите контактное лицо, название компании и email для связи.',
  'Расскажите о компании, её аудитории и задачах будущего сайта.',
  'Определим структуру сайта, количество страниц и необходимые материалы.',
  'Опишите предпочтения по стилю, цветам и визуальному оформлению.',
  'Выберите функции и возможности, которые понадобятся посетителям сайта.',
  'Уточним технические условия, сроки и ориентировочный бюджет проекта.'
];

stepDescription.textContent = stepDescriptions[current];
}

function addOtherAnswerFields() {
  document.querySelectorAll('select').forEach((select, index) => {
    const hasOtherOption = [...select.options].some(option => option.text.trim() === 'Другое');
    if (!hasOtherOption || !select.id) return;

    // The first two questions already have dedicated "Другое" fields.
    const hasExistingOtherField = [...document.querySelectorAll('[data-show-when]')].some(block =>
      block.dataset.showWhen === select.id &&
      block.dataset.values.split('|').includes('Другое')
    );
    if (hasExistingOtherField) return;

    const fieldId = `${select.id}Other`;
    if (document.getElementById(fieldId)) return;

    const block = document.createElement('div');
    block.className = 'conditional hidden';
    block.dataset.showWhen = select.id;
    block.dataset.values = 'Другое';

    const label = document.createElement('label');
    label.className = 'q';
    label.htmlFor = fieldId;
    label.textContent = 'Укажите свой вариант';

    const textarea = document.createElement('textarea');
    textarea.id = fieldId;
    textarea.name = `${select.name} — свой вариант`;
    textarea.placeholder = 'Напишите свой вариант ответа';
    textarea.required = true;

    block.append(label, textarea);
    select.insertAdjacentElement('afterend', block);
  });
}

function updateConditionalFields() {
  const conditionalBlocks = [...document.querySelectorAll('[data-show-when]')];

  // Проверяем не только условие самого блока, но и все родительские
  // условные блоки. Если родитель скрыт, вложенное поле тоже скрыто
  // и его элементы остаются отключёнными.
  function isConditionVisible(block) {
    const control = document.getElementById(block.dataset.showWhen);
    const allowedValues = block.dataset.values.split('|');
    const ownConditionIsMet = control && allowedValues.includes(control.value);

    const parentBlock = block.parentElement.closest('[data-show-when]');
    return Boolean(
      ownConditionIsMet &&
      (!parentBlock || isConditionVisible(parentBlock))
    );
  }

  conditionalBlocks.forEach(block => {
    const visible = isConditionVisible(block);
    block.classList.toggle('hidden', !visible);

    block.querySelectorAll('input, select, textarea').forEach(field => {
      field.disabled = !visible;
    });
  });
}

function validateStep(stepIndex) {
  const requiredFields = [...steps[stepIndex].querySelectorAll('[required]')];

  for (const field of requiredFields) {
    if (field.disabled) continue;

    if (!field.checkValidity()) {
      field.classList.add('field-invalid');
      field.reportValidity();
      field.focus();
      return false;
    }

    field.classList.remove('field-invalid');
  }

  return true;
}

addOtherAnswerFields();
brief.addEventListener('input', (event) => {
  const field = event.target;

  if (field.matches('input, select, textarea') && field.checkValidity()) {
    field.classList.remove('field-invalid');
  }
});

brief.addEventListener('change', (event) => {
  const field = event.target;

  if (field.matches('input, select, textarea') && field.checkValidity()) {
    field.classList.remove('field-invalid');
  }
});

document.querySelectorAll('select').forEach(select => {
  select.addEventListener('change', updateConditionalFields);
});
updateConditionalFields();
update();

prev.addEventListener('click', () => {
  if (current > 0) {
    current--;
    update();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

next.addEventListener('click', () => {
  if (!validateStep(current)) return;

  if (current < steps.length - 1) {
    current++;
    update();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const formData = new FormData(document.getElementById('brief'));
  const grouped = {};
  for (const [key, value] of formData.entries()) {
    if (String(value).trim() !== '') grouped[key] = value;
  }

  let output = 'БРИФ НА РАЗРАБОТКУ САЙТА\n';
  output += '========================\n\n';
  for (const [key, value] of Object.entries(grouped)) {
    output += `${key}:\n${value}\n\n`;
  }

  document.getElementById('summary').textContent = output;
  document.getElementById('result').classList.remove('hidden');
  next.classList.add('hidden');
  prev.classList.add('hidden');
  bar.style.width = '100%';
  stepText.textContent = 'Готово';
  document.getElementById('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

document.getElementById('editAnswers').addEventListener('click', () => {
  document.getElementById('result').classList.add('hidden');
  next.classList.remove('hidden');
  prev.classList.remove('hidden');
  current = 1;
  update();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});



const sendBrief = document.getElementById('sendBrief');
const sendStatus = document.getElementById('sendStatus');

sendBrief.addEventListener('click', async () => {
  const recaptchaResponse = grecaptcha.getResponse();

  if (!recaptchaResponse) {
    sendStatus.textContent =
      'Пожалуйста, подтвердите, что вы не робот.';
    return;
  }

  sendBrief.disabled = true;
  sendStatus.textContent = 'Отправляем бриф...';

  const templateParams = {
    contact: document.getElementById('contact').value,
    reply_to: document.getElementById('email').value,
    brief: document.getElementById('summary').textContent,
    'g-recaptcha-response': recaptchaResponse
  };

  try {
    await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      templateParams
    );

    sendStatus.textContent = 'Бриф успешно отправлен!';
    sendBrief.textContent = 'Бриф отправлен';
  } catch (error) {
    sendStatus.textContent =
      'Не удалось отправить бриф. Попробуйте ещё раз.';

    grecaptcha.reset();
    sendBrief.disabled = false;
  }
});
