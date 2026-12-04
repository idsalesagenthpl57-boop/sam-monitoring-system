// ===== KONFIGURASI — isi nanti setelah siap Supabase =====
const SUPABASE_URL = "https://umtvtezdmklpeltqjerx.supabase.co";
const SUPABASE_KEY = "sb_publishable_zkeUXmXyIlrl-YcSs3XYmg_o9cDXbKh";
// =========================================================

const { createClient } = supabase;
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

let salesChart, storeChart;

document.addEventListener('DOMContentLoaded', () => {
    initCharts();
    loadSalesData();
    document.getElementById('input-date').valueAsDate = new Date();
    document.getElementById('sales-form').addEventListener('submit', saveSales);
});

function initCharts() {
    const ctxSales = document.getElementById('sales-chart').getContext('2d');
    const ctxStore = document.getElementById('store-chart').getContext('2d');

    salesChart = new Chart(ctxSales, {
        type: 'line',
        data: { labels: [], datasets: [{ label: 'Penjualan Harian', data: [], borderColor: '#3498db', backgroundColor: 'rgba(52,152,219,0.1)', fill: true, tension: 0.3 }] },
        options: { responsive: true, maintainAspectRatio: false }
    });

    storeChart = new Chart(ctxStore, {
        type: 'bar',
        data: { labels: [], datasets: [{ label: 'Total Penjualan', data: [], backgroundColor: '#27ae60' }] },
        options: { responsive: true, maintainAspectRatio: false }
    });
}

async function saveSales(e) {
    e.preventDefault();
    const date = document.getElementById('input-date').value;
    const store = document.getElementById('input-store').value.trim();
    const product = document.getElementById('input-product').value.trim();
    const qty = parseInt(document.getElementById('input-qty').value);
    const price = parseInt(document.getElementById('input-price').value);
    const total = qty * price;

    const { error } = await supabase.from('sales').insert([
        { date, store, product, quantity: qty, price, total }
    ]);

    if (error) alert('Gagal menyimpan: ' + error.message);
    else {
        e.target.reset();
        document.getElementById('input-date').valueAsDate = new Date();
        loadSalesData();
    }
}

async function loadSalesData() {
    const { data, error } = await supabase
        .from('sales')
        .select('*')
        .order('date', { ascending: false });

    if (error) {
        document.getElementById('sales-body').innerHTML = `<tr><td colspan="6" class="text-center">Error: ${error.message}</td></tr>`;
        return;
    }

    renderTable(data);
    updateCards(data);
    updateCharts(data);
}

function renderTable(data) {
    const tbody = document.getElementById('sales-body');
    if (!data.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">Belum ada data penjualan</td></tr>';
        return;
    }
    
    tbody.innerHTML = data.map(item => `
        <tr>
            <td>${item.date}</td>
            <td>${item.store}</td>
            <td>${item.product}</td>
            <td>${item.quantity}</td>
            <td>Rp ${item.total?.toLocaleString('id-ID') || 0}</td>
            <td><button class="btn-delete" onclick="deleteItem(${item.id})">Hapus</button></td>
        </tr>
    `).join('');
}

function updateCards(data) {
    const totalSales = data.reduce((sum, i) => sum + (i.total || 0), 0);
    const totalQty = data.reduce((sum, i) => sum + (i.quantity || 0), 0);
    const uniqueStores = [...new Set(data.map(i => i.store))].length;

    document.getElementById('total-sales').textContent = formatRupiah(totalSales);
    document.getElementById('total-transactions').textContent = data.length;
    document.getElementById('total-products').textContent = totalQty;
    document.getElementById('active-stores').textContent = uniqueStores;
}

function updateCharts(data) {
    const dailyMap = {};
    data.forEach(item => {
        if (!dailyMap[item.date]) dailyMap[item.date] = 0;
        dailyMap[item.date] += item.total || 0;
    });
    const sortedDates = Object.keys(dailyMap).sort();
    
    salesChart.data.labels = sortedDates;
    salesChart.data.datasets[0].data = sortedDates.map(d => dailyMap[d]);
    salesChart.update();

    const storeMap = {};
    data.forEach(item => {
        if (!storeMap[item.store]) storeMap[item.store] = 0;
        storeMap[item.store] += item.total || 0;
    });
    
    storeChart.data.labels = Object.keys(storeMap);
    storeChart.data.datasets[0].data = Object.values(storeMap);
    storeChart.update();
}

async function deleteItem(id) {
    if (!confirm('Yakin ingin menghapus data ini?')) return;
    const { error } = await supabase.from('sales').delete().eq('id', id);
    if (error) alert('Gagal menghapus: ' + error.message);
    else loadSalesData();
}

function formatRupiah(angka) {
    return 'Rp ' + angka.toLocaleString('id-ID');
}
