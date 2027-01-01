const plans = [
  { name: 'Starter', price: 100, features: ['One-page website or design project', 'Mobile-responsive where applicable', 'Basic branding assistance', 'Contact section where applicable', 'Basic SEO for websites', 'One revision round', 'Standard email communication'] },
  { name: 'Intermediate', price: 499, features: ['Multi-section or multi-page website', 'Custom visual design', 'Mobile and tablet optimization', 'Branding and graphic support', 'Contact forms and integrations', 'Basic SEO optimization', 'Selected workflow automation', 'Up to two revision rounds', 'Priority communication'] },
  { name: 'Expert', price: 1499, features: ['Custom website or application', 'Advanced UI/UX design', 'Advanced integrations and automation', 'Custom business workflows', 'Advanced SEO foundations', 'Performance optimization', 'Custom functionality', 'Dedicated project planning', 'Priority support', 'Three revision rounds'] }
];

const $ = id => document.getElementById(id);
const num = value => Math.max(0, parseFloat(value) || 0);
const cents = value => Math.round(value * 100) / 100;
const money = value => value.toLocaleString('en-CA', { style: 'currency', currency: 'CAD' });
const today = new Date().toLocaleDateString('en-CA');
const quoteNumber = 'JD-' + today.replaceAll('-', '') + '-' + String(Date.now()).slice(-4);

// textContent keeps typed text from being treated as HTML
function el(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function addItem() {
  const row = el('div', '');
  row.className = 'item';
  for (const [label, type, value] of [['Description', 'text', ''], ['Quantity', 'number', '1'], ['Unit price', 'number', '']]) {
    const input = el('input', '');
    input.type = type;
    input.value = value;
    input.min = 0;
    input.step = 'any';
    input.setAttribute('aria-label', label);
    row.append(input);
  }
  const remove = el('button', 'Remove');
  remove.type = 'button';
  remove.onclick = () => { row.remove(); update(); };
  row.append(remove);
  $('items').append(row);
  update();
}

function update() {
  const plan = plans[$('plan').value];
  const lines = [[plan.name + ' plan', 1, num($('price').value)]];
  for (const row of $('items').children) {
    const [label, qty, price] = row.querySelectorAll('input');
    lines.push([label.value || 'Item', num(qty.value), num(price.value)]);
  }

  let subtotal = 0;
  $('rows').replaceChildren(...lines.map(([label, qty, price]) => {
    const amount = cents(qty * price);
    subtotal = cents(subtotal + amount);
    const tr = el('tr', '');
    tr.append(el('td', label), el('td', qty), el('td', money(amount)));
    return tr;
  }));

  const discount = Math.min(num($('discount').value), subtotal);
  const tax = $('hst').checked ? cents((subtotal - discount) * 0.13) : 0;
  const totals = [el('p', 'Subtotal ' + money(subtotal))];
  if (discount) totals.push(el('p', 'Discount -' + money(discount)));
  if ($('hst').checked) totals.push(el('p', 'HST (13%) ' + money(tax)));
  totals.push(el('p', 'Total ' + money(cents(subtotal - discount + tax)) + ' CAD'));
  $('totals').replaceChildren(...totals);

  $('meta').textContent = `Quote ${quoteNumber}, dated ${today}, valid for ${$('days').value} days`;
  $('qClient').textContent = $('client').value || 'Client name';
  $('qProject').textContent = $('project').value;
  $('qNotes').textContent = $('notes').value;
  $('planTitle').textContent = plan.name + ' plan includes';
  $('features').replaceChildren(...plan.features.map(f => el('li', f)));
}

plans.forEach((p, i) => $('plan').add(new Option(`${p.name} (from $${p.price.toLocaleString('en-CA')})`, i)));
$('plan').value = 1;
$('price').value = plans[1].price;
$('plan').addEventListener('change', () => { $('price').value = plans[$('plan').value].price; update(); });
$('form').addEventListener('input', update);
$('form').addEventListener('submit', e => e.preventDefault());
$('add').addEventListener('click', addItem);
$('print').addEventListener('click', () => window.print());
update();
