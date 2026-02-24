const CURRENT_USER_URL = '/api/admin/current';

document.addEventListener('DOMContentLoaded', () => {
    fillUserData();
});

async function fillUserData() {
    try {
        const response = await fetch(CURRENT_USER_URL);

        if (!response.ok) {
            throw new Error('Ошибка при получении данных пользователя');
        }

        const user = await response.json();

        document.getElementById('headerEmail').innerText = user.email;
        document.getElementById('headerRoles').innerText =
            user.roles.map(r => r.name.replace('ROLE_', '')).join(' ');

        const tableBody = document.getElementById('userTableBody');
        tableBody.innerHTML = `
            <tr>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.lastName}</td>
                <td>${user.age}</td>
                <td>${user.email}</td>
                <td>${user.roles.map(r => r.name.replace('ROLE_', '')).join(' ')}</td>
            </tr>`;

    } catch (error) {
        console.error(error);
    }
}