// user/queue.js (example loading & empty state handling)
document.addEventListener('DOMContentLoaded', () => {
  const loadingSpinner = document.getElementById('loading-spinner');
  const queueTable = document.getElementById('queue-table');
  const emptyMessage = document.getElementById('empty-message');
  const tbody = document.getElementById('queue-table-body');

  // Simulate fetch
  setTimeout(() => {
    loadingSpinner.classList.add('hidden');
    // Mock data
    const data = []; // empty to test empty state, or fill with objects for data

    if (data.length === 0) {
      emptyMessage.classList.remove('hidden');
      queueTable.classList.add('hidden');
    } else {
      emptyMessage.classList.add('hidden');
      queueTable.classList.remove('hidden');
      tbody.innerHTML = '';
      data.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="py-4 px-6">${item.currentTicket}</td>
          <td class="py-4 px-6 text-amber-500 font-semibold">${item.userTicket}</td>
          <td class="py-4 px-6">${item.peopleAhead}</td>
        `;
        tbody.appendChild(tr);
      });
    }
  }, 1500);
});
