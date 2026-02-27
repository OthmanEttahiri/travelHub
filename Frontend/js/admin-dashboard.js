let companiesData = [];
let offersData = [];
let currentCompanyPage = 1;
let currentOfferPage = 1;
let companySearchTerm = '';
let offerTypeFilter = '';
let offerSearchTerm = '';

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadDashboardStats();
    loadCompanies();
    loadOffers();
});


function checkAuth() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (!token || user.role !== 'admin') {
        showError('No token provided. Authentication required.', 'Error');
        setTimeout(() => {
            window.location.href = '/';
        }, 3000);
        return;
    }

    if (user.email) {
        const emailElement = document.getElementById('account-user-email');
        if (emailElement) {
            emailElement.textContent = user.email;
        }
    }
}

async function loadDashboardStats() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/admin/dashboard/stats`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.success) {
            const stats = data.data.overview;
            
            document.getElementById('stat-users').textContent = stats.totalUsers.toLocaleString();
            document.getElementById('stat-companies').textContent = stats.totalCompanies.toLocaleString();
            document.getElementById('stat-offers').textContent = stats.totalOffers.toLocaleString();
            document.getElementById('stat-reservations').textContent = stats.totalReservations.toLocaleString();
            document.getElementById('stat-recent-reservations').textContent = `${stats.recentReservations} Last 30 days`;
            document.getElementById('stat-revenue').textContent = `$${stats.totalRevenue.toFixed(2)}`;
            const offersByType = data.data.offersByType || [];
            const flightOffers = offersByType.find(o => o.company_type === 'flight')?.count || 0;
            const busOffers = offersByType.find(o => o.company_type === 'bus')?.count || 0;
            document.getElementById('stat-flight-offers').textContent = flightOffers.toLocaleString();
            document.getElementById('stat-bus-offers').textContent = busOffers.toLocaleString();
        }
    } catch (error) {
        showToast('Failed to load dashboard statistics', 'error');
    }
}

async function loadCompanies(page = 1) {
    try {
        currentCompanyPage = page;
        const token = localStorage.getItem('token');
        const response = await fetch(
            `${API_URL}/admin/companies?page=${page}&limit=10&search=${companySearchTerm}`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (data.success) {
            companiesData = data.data.companies;
            renderCompaniesTable();
            renderCompaniesPagination(data.data.pagination);
        }
    } catch (error) {
        showToast('Failed to load companies', 'error');
    }
}

function renderCompaniesTable() {
    const tbody = document.getElementById('companies-tbody');
    
    if (companiesData.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 2rem; color: #6b7280;">
                    No companies found
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = companiesData.map(company => `
        <tr>
            <td>#${company.id}</td>
            <td><strong>${company.company}</strong></td>
            <td>${company.email}</td>
            <td>
                <span class="type-badge ${company.company_type}">
                    ${company.company_type}
                </span>
            </td>
            <td>${company.totalOffers}</td>
            <td>${company.totalMembers}</td>
            <td>${new Date(company.createdAt).toLocaleDateString()}</td>
        </tr>
    `).join('');
}

function renderCompaniesPagination(pagination) {
    const container = document.getElementById('companies-pagination');
    const { page, totalPages, total } = pagination;

    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }

    let paginationHTML = `
        <button onclick="loadCompanies(${page - 1})" ${page === 1 ? 'disabled' : ''}>
            Previous
        </button>
    `;

    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= page - 2 && i <= page + 2)) {
            paginationHTML += `
                <button onclick="loadCompanies(${i})" class="${i === page ? 'active' : ''}">
                    ${i}
                </button>
            `;
        } else if (i === page - 3 || i === page + 3) {
            paginationHTML += `<span class="pagination-info">...</span>`;
        }
    }

    paginationHTML += `
        <button onclick="loadCompanies(${page + 1})" ${page === totalPages ? 'disabled' : ''}>
            Next
        </button>
        <span class="pagination-info">Total: ${total}</span>
    `;

    container.innerHTML = paginationHTML;
}

async function loadOffers(page = 1) {
    try {
        currentOfferPage = page;
        const token = localStorage.getItem('token');
        
        let url = `${API_URL}/admin/offers?page=${page}&limit=20`;
        if (offerTypeFilter) url += `&company_type=${offerTypeFilter}`;
        if (offerSearchTerm) url += `&search=${offerSearchTerm}`;

        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.success) {
            offersData = data.data.offers;
            renderOffersTable();
            renderOffersPagination(data.data.pagination);
        }
    } catch (error) {
        showToast('Failed to load offers', 'error');
    }
}

function renderOffersTable() {
    const tbody = document.getElementById('offers-tbody');
    
    if (offersData.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="10" style="text-align: center; padding: 2rem; color: #6b7280;">
                    No offers found
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = offersData.map(offer => `
        <tr>
            <td>#${offer.id}</td>
            <td><strong>${offer.departure} → ${offer.arrival}</strong></td>
            <td>${offer.company_name}</td>
            <td>
                <span class="type-badge ${offer.company_type}">
                    ${offer.company_type}
                </span>
            </td>
            <td>${new Date(offer.date).toLocaleDateString()}</td>
            <td><strong>$${offer.price}</strong></td>
            <td>${offer.total_seats}</td>
            <td>${offer.bookedSeats}</td>
            <td><strong style="color: #059669;">$${offer.revenue.toFixed(2)}</strong></td>
        </tr>
    `).join('');
}

function renderOffersPagination(pagination) {
    const container = document.getElementById('offers-pagination');
    const { page, totalPages, total } = pagination;

    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }

    let paginationHTML = `
        <button onclick="loadOffers(${page - 1})" ${page === 1 ? 'disabled' : ''}>
            Previous
        </button>
    `;

    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= page - 2 && i <= page + 2)) {
            paginationHTML += `
                <button onclick="loadOffers(${i})" class="${i === page ? 'active' : ''}">
                    ${i}
                </button>
            `;
        } else if (i === page - 3 || i === page + 3) {
            paginationHTML += `<span class="pagination-info">...</span>`;
        }
    }

    paginationHTML += `
        <button onclick="loadOffers(${page + 1})" ${page === totalPages ? 'disabled' : ''}>
            Next
        </button>
        <span class="pagination-info">Total: ${total}</span>
    `;

    container.innerHTML = paginationHTML;
}

function filterCompanies() {
    companySearchTerm = document.getElementById('company-search').value.trim();
    loadCompanies(1);
}

function filterOffers() {
    offerTypeFilter = document.getElementById('offer-type-filter').value;
    offerSearchTerm = document.getElementById('offer-search').value.trim();
    loadOffers(1);
}

async function toggleCompanyStatus(companyId) {
    if (!confirm('Are you sure you want to toggle this company status?')) {
        return;
    }

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/admin/companies/${companyId}/toggle-status`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();

        if (data.success) {
            showToast(data.message, 'success');
            loadCompanies(currentCompanyPage);
        } else {
            showToast(data.message || 'Failed to toggle company status', 'error');
        }
    } catch (error) {
        showToast('Failed to toggle company status', 'error');
    }
}

function openAccountModal() {
    document.getElementById('account-modal').classList.add('active');
}

function closeAccountModal() {
    document.getElementById('account-modal').classList.remove('active');
}

function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    showToast('Logged out successfully', 'success');
    setTimeout(() => {
        window.location.href = '/';
    }, 1000);
}