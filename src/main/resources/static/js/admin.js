const API_URL = '/api/admin/users';
const ROLES_URL = '/api/admin/roles';
const CURRENT_USER_URL = '/api/admin/current';

document.addEventListener('DOMContentLoaded', () => {
    fillHeader();
    fillAllUsersTable();
    fillRolesSelect('newRoles');
});

async function fillHeader() {
    const response = await fetch(CURRENT_USER_URL);
    if (response.ok) {
        const user = await response.json();
        document.getElementById('headerEmail').innerText = user.email;
        document.getElementById('headerRoles').innerText =
            user.roles.map(r => r.name.replace('ROLE_', '')).join(' ');
    }
}

async function fillAllUsersTable() {
    const tableBody = document.getElementById('allUsersTableBody');
    const response = await fetch(API_URL);
    const users = await response.json();

    let tableHTML = '';
    users.forEach(user => {
        tableHTML += `
        <tr>
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.lastName}</td>
            <td>${user.age}</td>
            <td>${user.email}</td>
            <td>${user.roles.map(r => r.name.replace('ROLE_', '')).join(' ')}</td>
            <td><button class="btn btn-info btn-sm text-white" onclick="showEditModal(${user.id})">Edit</button></td>
            <td><button class="btn btn-danger btn-sm" onclick="showDeleteModal(${user.id})">Delete</button></td>
        </tr>`;
    });
    tableBody.innerHTML = tableHTML;
}

// СОЗДАНИЕ ПОЛЬЗОВАТЕЛЯ
document.getElementById('newUserForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;

    const newUser = {
        name: document.getElementById('newName').value,
        lastName: document.getElementById('newLastName').value,
        age: parseInt(document.getElementById('newAge').value),
        email: document.getElementById('newEmail').value,
        password: document.getElementById('newPassword').value,
        roles: getSelectedRoles(document.getElementById('newRoles'))
    };

    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(newUser)
    });

    if (response.ok) {
        form.reset();
        clearErrors(form);
        fillAllUsersTable();
        document.getElementById('table-tab').click();
    } else if (response.status === 400) {
        const errors = await response.json();
        displayErrors(form, errors);
    }
});

// МОДАЛКА РЕДАКТИРОВАНИЯ
async function showEditModal(id) {
    const response = await fetch(`${API_URL}/${id}`);
    const user = await response.json();

    const form = document.getElementById('editForm');
    clearErrors(form);

    document.getElementById('editId').value = user.id;
    document.getElementById('editName').value = user.name;
    document.getElementById('editLastName').value = user.lastName;
    document.getElementById('editAge').value = user.age;
    document.getElementById('editEmail').value = user.email;
    document.getElementById('editPassword').value = '';

    await fillRolesSelect('editRoles', user.roles);

    const modal = new bootstrap.Modal(document.getElementById('editModal'));
    modal.show();
}

// ОТПРАВКА РЕДАКТИРОВАНИЯ
document.getElementById('editForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;

    const updatedUser = {
        id: parseInt(document.getElementById('editId').value),
        name: document.getElementById('editName').value,
        lastName: document.getElementById('editLastName').value,
        age: parseInt(document.getElementById('editAge').value),
        email: document.getElementById('editEmail').value,
        password: document.getElementById('editPassword').value,
        roles: getSelectedRoles(document.getElementById('editRoles'))
    };

    const response = await fetch(API_URL, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(updatedUser)
    });

    if (response.ok) {
        bootstrap.Modal.getInstance(document.getElementById('editModal')).hide();
        fillAllUsersTable();
    } else if (response.status === 400) {
        const errors = await response.json();
        displayErrors(form, errors);
    }
});

// УДАЛЕНИЕ
async function showDeleteModal(id) {
    const response = await fetch(`${API_URL}/${id}`);
    const user = await response.json();

    document.getElementById('delId').value = user.id;
    document.getElementById('delName').value = user.name;
    document.getElementById('delLastName').value = user.lastName;
    document.getElementById('delAge').value = user.age;
    document.getElementById('delEmail').value = user.email;
    await fillRolesSelect('delRoles', user.roles, true);

    new bootstrap.Modal(document.getElementById('deleteModal')).show();
}

document.getElementById('deleteForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('delId').value;
    const response = await fetch(`${API_URL}/${id}`, {method: 'DELETE'});

    if (response.ok) {
        bootstrap.Modal.getInstance(document.getElementById('deleteModal')).hide();
        fillAllUsersTable();
    }
});

// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
async function fillRolesSelect(selectId, selectedRoles = [], isDisabled = false) {
    const select = document.getElementById(selectId);
    const response = await fetch(ROLES_URL);
    const roles = await response.json();

    select.innerHTML = '';
    roles.forEach(role => {
        const option = document.createElement('option');
        option.value = role.id;
        option.text = role.name.replace('ROLE_', '');
        if (selectedRoles.some(r => r.id == role.id || r.name == role.name)) {
            option.selected = true;
        }
        select.appendChild(option);
    });
}

function getSelectedRoles(selectElement) {
    return Array.from(selectElement.selectedOptions).map(opt => ({
        id: parseInt(opt.value),
        name: 'ROLE_' + opt.text
    }));
}

function displayErrors(form, errors) {
    clearErrors(form);
    console.log("Ошибки от сервера:", errors); // Проверь это в консоли (F12)

    Object.keys(errors).forEach(fieldName => {
        // Ищем инпут по атрибуту name
        const input = form.querySelector(`[name="${fieldName}"]`);

        if (input) {
            input.classList.add('is-invalid');

            // Создаем элемент для текста ошибки
            const errorDiv = document.createElement('div');
            errorDiv.className = 'invalid-feedback';
            errorDiv.style.display = 'block'; // Принудительно показываем
            errorDiv.innerText = errors[fieldName];

            // Вставляем сразу после инпута
            input.insertAdjacentElement('afterend', errorDiv);
        }
    });
}

function clearErrors(form) {
    form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
    form.querySelectorAll('.invalid-feedback').forEach(el => el.remove());
}