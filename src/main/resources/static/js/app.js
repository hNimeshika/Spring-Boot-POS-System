const content = document.querySelector('#pageContent');
const heading = document.querySelector('#pageHeading');
const message = document.querySelector('#message');
let customers = [], items = [], orders = [], orderRows = [];

async function api(path, options = {}) {
  const response = await fetch('/api' + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const raw = await response.text();
  let data = {};
  try { data = raw ? JSON.parse(raw) : {}; } catch (_) {}
  if (!response.ok) {
    const detail = data.details ? Object.values(data.details).join(', ') : (data.message || data.error);
    throw new Error(detail || 'Request failed. Please check the server.');
  }
  return data;
}
const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => Number(n || 0).toFixed(2);
const code = (prefix, id) => prefix + String(id).padStart(3, '0');
const dateText = value => value ? new Date(value).toLocaleDateString() : new Date().toLocaleDateString();

document.querySelectorAll('[data-page]').forEach(button => {
  button.addEventListener('click', event => {
    event.preventDefault();
    openPage(button.dataset.page);
  });
});

function setActive(page) {
  document.querySelectorAll('.nav-link').forEach(b => b.classList.toggle('active', b.dataset.page === page));
}
async function openPage(page) {
  const labels = {dashboard:'Dashboard', customers:'Customer Management', items:'Item Management', orders:'Place New Order'};
  heading.textContent = labels[page] || 'Dashboard';
  message.textContent = '';
  setActive(page);
  content.innerHTML = '<p class="loading">Loading...</p>';
  try {
    if (page === 'dashboard') await dashboardPage();
    if (page === 'customers') await customerPage();
    if (page === 'items') await itemPage();
    if (page === 'orders') await orderPage();
  } catch (error) {
    content.innerHTML = `<div class="notice">${esc(error.message)}</div>`;
  }
}
function showMessage(text, isError = false) {
  message.textContent = text;
  message.className = isError ? 'error-message' : 'success-message';
}
function table(headers, rows, empty) {
  return `<div class="table-wrap"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead>
  <tbody>${rows || `<tr><td colspan="${headers.length}" class="empty">${empty}</td></tr>`}</tbody></table></div>`;
}
async function loadAll() {
  [customers, items, orders] = await Promise.all([api('/customers'), api('/items'), api('/orders')]);
}
async function dashboardPage() {
  await loadAll();

  const sales = orders.reduce((sum, o) => sum + Number(o.total), 0);
  const lowStockItems = items.filter(i => Number(i.stock) <= 5);
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  content.innerHTML = `
    <div class="welcome">
      <div>
        <h2>Welcome back, Admin!</h2>
        <p>Here is what's happening in your store today.</p>
      </div>
      <span class="welcome-icon">ϟ</span>
    </div>

    <div class="stats">
      <article class="stat-card">
        <span>Total Customers</span>
        <strong>${customers.length}</strong>
        <small>Registered customers</small>
      </article>
      <article class="stat-card">
        <span>Total Items</span>
        <strong>${items.length}</strong>
        <small>Products in inventory</small>
      </article>
      <article class="stat-card">
        <span>Total Orders</span>
        <strong>${orders.length}</strong>
        <small>Recorded sales</small>
      </article>
      <article class="stat-card">
        <span>Total Sales</span>
        <strong>Rs. ${money(sales)}</strong>
        <small>All-time sales</small>
      </article>
    </div>

    <div class="panel quick-panel">
      <div class="panel-title"><span>QUICK ACCESS</span></div>
      <div class="quick-actions">
        <button class="quick-card" data-go="customers">
          <b>♟</b><strong>Customers</strong>
          <small>Register and view customers</small>
        </button>
        <button class="quick-card" data-go="items">
          <b>▣</b><strong>Items</strong>
          <small>Manage inventory and prices</small>
        </button>
        <button class="quick-card" data-go="orders">
          <b>🛒</b><strong>Orders</strong>
          <small>Create a new sale</small>
        </button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-title"><span>LOW STOCK ALERT</span></div>
      ${table(
        ['ITEM ID', 'ITEM NAME', 'AVAILABLE QTY', 'STATUS'],
        lowStockItems.map(i => `
          <tr>
            <td>${code('I', i.id)}</td>
            <td>${esc(i.name)}</td>
            <td>${i.stock}</td>
            <td><span class="low-stock">Low Stock</span></td>
          </tr>
        `).join(''),
        'All items have sufficient stock.'
      )}
    </div>

    <div class="panel">
      <div class="panel-title">
        <span>RECENT ORDERS</span>
        <button class="text-btn" data-go="orders">View all →</button>
      </div>
      ${table(
        ['ORDER ID', 'CUSTOMER', 'ITEM', 'DATE', 'TOTAL'],
        recentOrders.map(o => `
          <tr>
            <td>${code('O', o.id)}</td>
            <td>${esc(o.customer.name)}</td>
            <td>${esc(o.item.name)}</td>
            <td>${dateText(o.createdAt)}</td>
            <td>Rs. ${money(o.total)}</td>
          </tr>
        `).join(''),
        'No orders recorded yet.'
      )}
    </div>
  `;

  content.querySelectorAll('[data-go]').forEach(b =>
    b.addEventListener('click', () => openPage(b.dataset.go))
  );
}
// CUSTOMER MANAGEMENT
async function customerPage() {
  customers = await api('/customers');

  content.innerHTML = `
    <div class="page-intro">
      <h2>Customer Management</h2>
      <p>View and manage your client database</p>
    </div>

    <div class="split-layout">
      <section class="panel form-panel">
        <div class="panel-title">
          <span>♟ &nbsp; REGISTRATION</span>
        </div>

        <form id="customerForm" class="stack-form">
          <label>Customer ID
            <input value="Auto generated" disabled>
          </label>

          <label>Full Name
            <input name="name" required placeholder="Add Customer Name">
          </label>

          <label>Address
            <input name="address" required placeholder="Add Customer Address">
          </label>

          <button class="btn-primary">Add New</button>
          <button type="reset" class="btn-muted">Clear Fields</button>
        </form>
      </section>

      <section class="panel database-panel">
        <div class="panel-title">
          <span>▤ &nbsp; CUSTOMER DATABASE</span>
        </div>

        ${table(
          ['ID', 'FULL NAME', 'ADDRESS'],
          customers.map(c => `
            <tr>
              <td>${code('C', c.id)}</td>
              <td>${esc(c.name)}</td>
              <td>${esc(c.address)}</td>
            </tr>
          `).join(''),
          'No customers added yet.'
        )}
      </section>
    </div>
  `;

  document.querySelector('#customerForm')
    .addEventListener('submit', async e => {
      e.preventDefault();

      const d = new FormData(e.currentTarget);

      try {
        await api('/customers', {
          method: 'POST',
          body: JSON.stringify({
            name: d.get('name').trim(),
            address: d.get('address').trim()
          })
        });

        showMessage('Customer added successfully.');
        await customerPage();

      } catch (err) {
        showMessage(err.message, true);
      }
    });
}


// ITEM MANAGEMENT
async function itemPage() {
  items = await api('/items');

  content.innerHTML = `
    <div class="page-intro">
      <h2>Item Management</h2>
      <p>Dashboard / Inventory Control</p>
    </div>

    <div class="split-layout item-layout">
      <section class="panel form-panel">
        <div class="panel-title">
          <span>▣ &nbsp; ITEM DETAILS</span>
        </div>

        <form id="itemForm" class="stack-form">
          <input type="hidden" name="id">

          <label>Item ID
            <input id="itemCode" value="Auto generated" disabled>
          </label>

          <label>Item Name
            <input name="name" required placeholder="Add Item Name">
          </label>

          <label>Quantity
            <input name="stock" type="number"
              min="0" step="1" required placeholder="Add Quantity">
          </label>

          <label>Unit Price (LKR)
            <input name="price" type="number"
              min="0.01" step="0.01" required placeholder="0.00">
          </label>

          <button class="btn-primary" id="saveItem">Add Item</button>

          <div class="button-row">
            <button type="button" class="btn-light"
              id="updateItem" disabled>Update</button>

            <button type="button" class="btn-danger"
              id="deleteItem" disabled>Delete</button>
          </div>

          <button type="reset" class="btn-muted"
            id="clearItem">Clear Fields</button>
        </form>
      </section>

      <section class="panel database-panel">
        <div class="panel-title">
          <span>▤ &nbsp; STOCK OVERVIEW</span>
        </div>

        ${table(
          ['ID', 'ITEM NAME', 'QTY', 'UNIT PRICE'],
          items.map(i => `
            <tr class="selectable" data-item="${i.id}">
              <td>${code('I', i.id)}</td>
              <td>${esc(i.name)}</td>
              <td>${i.stock}</td>
              <td>${money(i.price)}</td>
            </tr>
          `).join(''),
          'No items added yet.'
        )}

        <p class="hint">
          Select an item row to update or delete it.
        </p>
      </section>
    </div>
  `;

  const form = document.querySelector('#itemForm');
  const update = document.querySelector('#updateItem');
  const del = document.querySelector('#deleteItem');
  const save = document.querySelector('#saveItem');

  content.querySelectorAll('[data-item]').forEach(row =>
    row.addEventListener('click', () => {
      const item = items.find(
        x => x.id === Number(row.dataset.item)
      );

      if (!item) return;

      form.elements.id.value = item.id;
      document.querySelector('#itemCode').value =
        code('I', item.id);

      form.elements.name.value = item.name;
      form.elements.stock.value = item.stock;
      form.elements.price.value = item.price;

      save.textContent = 'Save Changes';
      update.disabled = false;
      del.disabled = false;

      content.querySelectorAll('[data-item]').forEach(r =>
        r.classList.toggle('chosen', r === row)
      );
    })
  );

  form.addEventListener('submit', async e => {
    e.preventDefault();

    const d = new FormData(form);
    const id = d.get('id');

    const body = JSON.stringify({
      name: d.get('name').trim(),
      stock: Number(d.get('stock')),
      price: Number(d.get('price'))
    });

    try {
      await api(id ? `/items/${id}` : '/items', {
        method: id ? 'PUT' : 'POST',
        body
      });

      showMessage(
        id ? 'Item updated successfully.' : 'Item added successfully.'
      );

      await itemPage();

    } catch (err) {
      showMessage(err.message, true);
    }
  });

  update.addEventListener('click', () => form.requestSubmit());

  del.addEventListener('click', async () => {
    const id = Number(form.elements.id.value);

    if (!id || !confirm('Delete this item?')) return;

    try {
      await api(`/items/${id}`, {
        method: 'DELETE'
      });

      showMessage('Item deleted.');
      await itemPage();

    } catch (err) {
      showMessage(
        'Could not delete this item. It may be used in an existing order.',
        true
      );
    }
  });

  document.querySelector('#clearItem')
    .addEventListener('click', () => {
      setTimeout(() => {
        document.querySelector('#itemCode').value =
          'Auto generated';

        save.textContent = 'Add Item';
        update.disabled = true;
        del.disabled = true;
      }, 0);
    });
}
// ORDER MANAGEMENT
async function orderPage() {
  await loadAll();
  orderRows = [];

  content.innerHTML = `
    <div class="page-intro">
      <h2>Place New Order</h2>
      <p>Transaction Entry</p>
    </div>

    <div class="order-layout">
      <div class="order-left">

        <section class="panel">
          <div class="panel-title">
            <span>♟ &nbsp; STEP 1: SELECT CUSTOMER</span>
          </div>

          <select id="orderCustomer" class="wide-select">
            <option value="">Select Customer</option>
            ${customers.map(c => `
              <option value="${c.id}">
                ${code('C', c.id)} - ${esc(c.name)}
              </option>
            `).join('')}
          </select>
        </section>

        <section class="panel">
          <div class="panel-title">
            <span>🛒 &nbsp; STEP 2: ADD ITEMS</span>
          </div>

          <div class="order-table-head">
            <span>ITEM</span>
            <span>PRICE</span>
            <span>QTY</span>
            <span>SUB TOTAL</span>
            <span>ACTION</span>
          </div>

          <div id="orderRows"></div>

          <div class="button-row">
            <button class="btn-muted compact" id="addRow">
              ＋ Add Row
            </button>
            <button class="btn-outline-danger" id="clearRows">
              ▤ Clear All
            </button>
          </div>
        </section>

        <section class="panel recent-panel">
          <div class="panel-title">
            <span>◴ &nbsp; RECENT ORDERS</span>
          </div>

          ${table(
            ['ORDER ID', 'CUSTOMER ID', 'DATE', 'TOTAL'],
            orders.slice(0, 8).map(o => `
              <tr>
                <td>${code('O', o.id)}</td>
                <td>${code('C', o.customer.id)}</td>
                <td>${dateText(o.createdAt)}</td>
                <td>${money(o.total)}</td>
              </tr>
            `).join(''),
            'No recent orders.'
          )}
        </section>
      </div>

      <aside class="panel summary-panel">
        <div class="panel-title">
          <span>▣ &nbsp; ORDER SUMMARY</span>
        </div>

        <div class="summary-line">
          <span>Order ID</span>
          <strong>Auto</strong>
        </div>

        <label class="date-label">
          Date
          <input type="date" id="orderDate"
            value="${new Date().toISOString().slice(0, 10)}">
        </label>

        <hr>

        <span class="net-label">Net Total</span>
        <strong class="net-total" id="netTotal">Rs. 0.00</strong>

        <button class="btn-primary confirm-btn" id="confirmOrder">
          Confirm & Place Order
        </button>
      </aside>
    </div>
  `;

  const renderRows = () => {
    document.querySelector('#orderRows').innerHTML =
      orderRows.map((row, index) => `
        <div class="order-row" data-row="${index}">

          <select class="row-item" data-index="${index}">
            <option value="">Select item</option>
            ${items.filter(i => i.stock > 0).map(i => `
              <option value="${i.id}"
                ${row.itemId === i.id ? 'selected' : ''}>
                ${esc(i.name)}
              </option>
            `).join('')}
          </select>

          <span class="row-price">
            Rs. ${money(items.find(i =>
              i.id === row.itemId)?.price || 0)}
          </span>

          <input class="row-qty" data-index="${index}"
            type="number" min="1" value="${row.quantity || 1}">

          <strong class="row-subtotal">
            Rs. ${money(rowTotal(row))}
          </strong>

          <button class="remove-row"
            data-index="${index}" type="button">×</button>
        </div>
      `).join('');

    document.querySelector('#netTotal').textContent =
      'Rs. ' + money(
        orderRows.reduce((s, r) => s + rowTotal(r), 0)
      );

    document.querySelectorAll('.row-item').forEach(el =>
      el.addEventListener('change', () => {
        const r = orderRows[Number(el.dataset.index)];
        r.itemId = Number(el.value) || null;
        renderRows();
      })
    );

    document.querySelectorAll('.row-qty').forEach(el =>
      el.addEventListener('input', () => {
        orderRows[Number(el.dataset.index)].quantity =
          Math.max(1, Number(el.value) || 1);
        renderRows();
      })
    );

    document.querySelectorAll('.remove-row').forEach(el =>
      el.addEventListener('click', () => {
        orderRows.splice(Number(el.dataset.index), 1);
        renderRows();
      })
    );
  };

  function rowTotal(row) {
    const it = items.find(i => i.id === row.itemId);
    return it ? Number(it.price) * Number(row.quantity) : 0;
  }

  document.querySelector('#addRow').addEventListener('click', () => {
    orderRows.push({ itemId: null, quantity: 1 });
    renderRows();
  });

  document.querySelector('#clearRows').addEventListener('click', () => {
    orderRows = [];
    renderRows();
  });

  document.querySelector('#confirmOrder').addEventListener('click', async () => {
    const customerId = Number(
      document.querySelector('#orderCustomer').value
    );

    if (!customerId) {
      showMessage('Please select a customer.', true);
      return;
    }

    if (!orderRows.length || orderRows.some(r => !r.itemId)) {
      showMessage('Please add at least one item.', true);
      return;
    }

    for (const row of orderRows) {
      const it = items.find(i => i.id === row.itemId);

      if (!it || row.quantity > it.stock) {
        showMessage(
          'Check item quantities. Some items may not have enough stock.',
          true
        );
        return;
      }
    }

    try {
      for (const row of orderRows) {
        await api('/orders', {
          method: 'POST',
          body: JSON.stringify({
            customerId,
            itemId: row.itemId,
            quantity: row.quantity
          })
        });
      }

      showMessage('Order placed successfully. Stock has been updated.');
      await orderPage();

    } catch (err) {
      showMessage(err.message, true);
      await orderPage();
    }
  });

  if (items.some(i => i.stock > 0)) {
    orderRows.push({ itemId: null, quantity: 1 });
    renderRows();
  }
}

// START APPLICATION
openPage('dashboard');