const supabaseUrl = 'https://umtvtezdmkipeltqjerx.supabase.co'
const supabaseKey = 'sb_publishable_zkeUXmXyIlrl-YcSs3XYmg_o9cDXbKh'
const { createClient } = supabase
const supabase = createClient(supabaseUrl, supabaseKey)

// Muat data saat halaman siap
document.addEventListener('DOMContentLoaded', function() {
  loadSalesData();
});

// Muat daftar sales
async function loadSalesData() {
  const { data, error } = await supabase
    .from('sales')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    console.error('Error:', error);
    return;
  }

  const listEl = document.getElementById('sales-list');
  const totalSalesEl = document.getElementById('total-sales');
  const totalTokoEl = document.getElementById('total-toko');
  
  if (data) {
    totalSalesEl.textContent = data.length;
    
    // Hitung jumlah toko unik
    const tokoSet = new Set(data.map(item => item.toko));
    totalTokoEl.textContent = tokoSet.size;
    
    // Tampilkan daftar
    if (data.length === 0) {
      listEl.innerHTML = '<p style="padding:16px;color:#888;text-align:center;">Belum ada data sales</p>';
      return;
    }
    
    listEl.innerHTML = data.map(item => `
      <div class="sales-row" data-id="${item.id}">
        <div class="sales-info">
          <strong>${item.nama || '-'}</strong><br>
          <span>${item.toko || '-'}</span>
        </div>
        <div class="sales-actions">
          <span class="status-badge ${item.status === 'Aktif' ? 'aktif' : 'nonaktif'}">${item.status || '-'}</span>
          <button class="btn-delete" data-id="${item.id}" title="Hapus">🗑️</button>
        </div>
      </div>
    `).join('');
    
    // Tambah event hapus
    document.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', async function() {
        const id = this.getAttribute('data-id');
        if (confirm('Yakin ingin menghapus data ini?')) {
          await deleteSales(id);
        }
      });
    });
  }
}

// Tambah data sales
document.getElementById('sales-form').addEventListener('submit', async function(e) {
  e.preventDefault();
  
  const nama = document.getElementById('input-nama').value;
  const toko = document.getElementById('input-toko').value;
  const status = document.getElementById('input-status').value;
  const editId = document.getElementById('edit-id').value;
  
  if (!nama || !toko) {
    alert('Harap isi nama dan toko!');
    return;
  }

  let result;
  if (editId) {
    // Update
    result = await supabase
      .from('sales')
      .update({ nama, toko, status })
      .eq('id', editId)
      .select();
    document.getElementById('edit-id').value = '';
    document.getElementById('btn-save').textContent = 'Tambah Sales';
    document.getElementById('form-title').textContent = 'Tambah Sales';
  } else {
    // Insert
    result = await supabase
      .from('sales')
      .insert([{ nama, toko, status }])
      .select();
  }

  const { error } = result;
  
  if (error) {
    alert('Gagal menyimpan: ' + error.message);
  } else {
    alert('Data berhasil disimpan! ✅');
    document.getElementById('sales-form').reset();
    loadSalesData();
  }
});

// Hapus data
async function deleteSales(id) {
  const { error } = await supabase
    .from('sales')
    .delete()
    .eq('id', id);
  
  if (error) {
    alert('Gagal menghapus: ' + error.message);
  } else {
    alert('Data berhasil dihapus! ✅');
    loadSalesData();
  }
}

// Navigasi Tab
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', function(e) {
    e.preventDefault();
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    this.classList.add('active');
    const pageId = this.getAttribute('data-page');
    if(pageId){
      document.getElementById(pageId).classList.add('active');
    }
  });
});
