document.addEventListener('DOMContentLoaded', function() {
    // Inisialisasi variabel
    const taskInput = document.getElementById('taskInput');
    const deadlineInput = document.getElementById('deadlineInput');
    const addBtn = document.getElementById('addBtn');
    const taskList = document.getElementById('taskList');
    const notification = document.getElementById('notification');
    const emptyState = document.getElementById('emptyState');
    
    // Load tasks dari localStorage saat halaman dibuka
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    
    // Tampilkan semua tugas yang ada
    renderTasks();
    
    // Set deadline minimum ke waktu sekarang
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    deadlineInput.min = now.toISOString().slice(0, 16);
    
    // Event listener untuk tombol tambah
    addBtn.addEventListener('click', addTask);
    
    // Event listener untuk menekan Enter di input
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    
    // Cek deadline setiap menit
    setInterval(checkDeadlines, 60000);
    
    // Cek deadline saat halaman dimuat
    checkDeadlines();
    
    // Utility untuk membuat elemen dengan atribut
    function createElement(tag, attributes = {}, textContent = '') {
        const element = document.createElement(tag);
        Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
        if (textContent) element.textContent = textContent;
        return element;
    }

    // Utility untuk menampilkan notifikasi
    function showNotification(message, type) {
        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.style.display = 'block';
        setTimeout(() => (notification.style.display = 'none'), 3000);
    }

    // Utility untuk memformat tanggal
    function formatDate(dateString) {
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        };
        return new Date(dateString).toLocaleDateString('id-ID', options);
    }

    // Fungsi untuk menambah tugas baru
    function addTask() {
        const taskText = taskInput.value.trim();
        const deadline = deadlineInput.value;
        
        // Validasi input
        if (taskText === '') {
            showNotification('Isi tugasnya dulu!', 'error');
            return;
        }
        
        if (deadline === '') {
            showNotification('Pilih deadline tugas!', 'error');
            return;
        }
        
        // Buat objek tugas baru
        const newTask = {
            id: Date.now(),
            text: taskText,
            deadline: deadline,
            completed: false,
            notified: false
        };
        
        // Tambahkan ke array tasks
        tasks.push(newTask);
        
        // Simpan ke localStorage
        saveTasks();
        
        // Tampilkan kembali daftar tugas
        renderTasks();
        
        // Kosongkan input
        taskInput.value = '';
        deadlineInput.value = '';
        
        // Tampilkan notifikasi sukses
        showNotification('Tugas berhasil ditambahkan!', 'success');
    }
    
    // Fungsi untuk menampilkan semua tugas
    function renderTasks() {
        // Kosongkan daftar tugas
        taskList.innerHTML = '';
        emptyState.style.display = tasks.length === 0 ? 'block' : 'none';

        // Tampilkan setiap tugas
        tasks.forEach(task => {
            const li = createElement('li', { 'data-id': task.id });
            const deadlineDate = new Date(task.deadline);
            const now = new Date();

            if (deadlineDate < now) li.classList.add('overdue');
            else if ((deadlineDate - now) / (1000 * 60 * 60) <= 24) li.classList.add('upcoming');

            const taskHeader = createElement('div', { class: 'task-header' });
            const taskText = createElement('div', { class: 'task-text' }, task.text);
            const taskDeadline = createElement('div', { class: 'task-deadline' }, `Deadline: ${formatDate(task.deadline)}`);
            const taskActions = createElement('div', { class: 'task-actions' });

            const editBtn = createElement('button', { class: 'edit-btn' }, 'Edit');
            editBtn.addEventListener('click', () => editTask(task.id));

            const deleteBtn = createElement('button', { class: 'delete-btn' }, 'Hapus');
            deleteBtn.addEventListener('click', () => deleteTask(task.id));

            taskActions.append(editBtn, deleteBtn);
            taskHeader.appendChild(taskText);
            li.append(taskHeader, taskDeadline, taskActions);
            taskList.appendChild(li);
        });
    }
    
    // Fungsi untuk mengedit tugas
    function editTask(id) {
        const li = document.querySelector(`li[data-id="${id}"]`);
        const taskText = li.querySelector('.task-text');
        const taskDeadline = li.querySelector('.task-deadline');
        const taskActions = li.querySelector('.task-actions');
        
        // Sembunyikan elemen asli
        taskText.style.display = 'none';
        taskDeadline.style.display = 'none';
        taskActions.style.display = 'none';
        
        // Cari tugas di array
        const task = tasks.find(t => t.id === id);
        
        // Buat input untuk edit teks
        const editInput = document.createElement('input');
        editInput.className = 'edit-input';
        editInput.type = 'text';
        editInput.value = task.text;
        
        // Buat input untuk edit deadline
        const editDeadline = document.createElement('input');
        editDeadline.className = 'deadline-input';
        editDeadline.type = 'datetime-local';
        editDeadline.value = task.deadline;
        
        // Set minimum deadline ke waktu sekarang
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        editDeadline.min = now.toISOString().slice(0, 16);
        
        // Buat tombol simpan dan batal
        const saveBtn = document.createElement('button');
        saveBtn.className = 'save-btn';
        saveBtn.textContent = 'Simpan';
        
        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'cancel-btn';
        cancelBtn.textContent = 'Batal';
        
        // Buat container untuk edit controls
        const editControls = document.createElement('div');
        editControls.style.display = 'flex';
        editControls.style.flexDirection = 'column';
        editControls.style.gap = '10px';
        editControls.appendChild(editInput);
        editControls.appendChild(editDeadline);
        
        const buttonContainer = document.createElement('div');
        buttonContainer.style.display = 'flex';
        buttonContainer.style.gap = '5px';
        buttonContainer.style.justifyContent = 'flex-end';
        buttonContainer.appendChild(saveBtn);
        buttonContainer.appendChild(cancelBtn);
        
        editControls.appendChild(buttonContainer);
        
        // Tambahkan ke li
        li.appendChild(editControls);
        
        // Fokus ke input
        editInput.focus();
        editInput.select();
        
        // Event listener untuk tombol simpan
        saveBtn.addEventListener('click', function() {
            const newText = editInput.value.trim();
            const newDeadline = editDeadline.value;
            
            if (newText === '') {
                showNotification('Tugas tidak boleh kosong!', 'error');
                return;
            }
            
            if (newDeadline === '') {
                showNotification('Deadline tidak boleh kosong!', 'error');
                return;
            }
            
            // Update tugas di array
            const taskIndex = tasks.findIndex(task => task.id === id);
            if (taskIndex !== -1) {
                tasks[taskIndex].text = newText;
                tasks[taskIndex].deadline = newDeadline;
                tasks[taskIndex].notified = false; // Reset notifikasi
                saveTasks();
                renderTasks();
                showNotification('Tugas berhasil diperbarui!', 'success');
            }
        });
        
        // Event listener untuk tombol batal
        cancelBtn.addEventListener('click', function() {
            // Tampilkan kembali elemen asli
            taskText.style.display = 'block';
            taskDeadline.style.display = 'block';
            taskActions.style.display = 'flex';
            
            // Hapus edit controls
            li.removeChild(editControls);
        });
        
        // Event listener untuk menekan Enter di input
        editInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                saveBtn.click();
            }
        });
    }
    
    // Fungsi untuk menghapus tugas
    function deleteTask(id) {
        // Hapus tugas dari array
        tasks = tasks.filter(task => task.id !== id);
        
        // Simpan ke localStorage
        saveTasks();
        
        // Tampilkan kembali daftar tugas
        renderTasks();
        
        // Tampilkan notifikasi
        showNotification('Tugas berhasil dihapus!', 'success');
    }
    
    // Fungsi untuk menyimpan tasks ke localStorage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    
    // Fungsi untuk mengecek deadline
    function checkDeadlines() {
        const now = new Date();
        
        tasks.forEach(task => {
            const deadlineDate = new Date(task.deadline);
            const timeDiff = deadlineDate - now;
            const hoursDiff = timeDiff / (1000 * 60 * 60);
            
            // Cek jika deadline sudah lewat
            if (deadlineDate < now && !task.notified) {
                showNotification(`Tugas "${task.text}" sudah melewati deadline!`, 'error');
                task.notified = true;
                saveTasks();
            } 
            // Cek jika deadline kurang dari 1 jam
            else if (hoursDiff <= 1 && hoursDiff > 0 && !task.notified) {
                showNotification(`Tugas "${task.text}" akan deadline dalam 1 jam!`, 'warning');
                task.notified = true;
                saveTasks();
            }
            // Cek jika deadline kurang dari 24 jam
            else if (hoursDiff <= 24 && hoursDiff > 1 && !task.notified) {
                showNotification(`Tugas "${task.text}" akan deadline dalam ${Math.floor(hoursDiff)} jam!`, 'warning');
                task.notified = true;
                saveTasks();
            }
        });
        
        // Render ulang tugas untuk memperbarui tampilan
        renderTasks();
    }
});