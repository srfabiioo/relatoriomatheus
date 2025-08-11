document.addEventListener('DOMContentLoaded', function () {
    // --- SEU TOKEN DE ACESSO AQUI ---
    const ACCESS_TOKEN = 'EAAKWTtBOQOYBPI7m7xl3lmuHK1ZAJ76ZCYyCJG47lR2m8aiiqDG9NNSv5dGhKOswgG9hDzgdrVrjIAp6aPmppec3zwWdx3s0lTr2hVrlZAEqT6BURST1iPBjPdp07muZBqsboif7QqwuJlo0iWXOzHcyZCS7lcH22vX05pZBHZA34dParGzsVqvy4aFZADv3L9a56EP2ZCMZBKjIVLbD8oR0C4';
    // ---------------------------------

    // --- LISTA DE CONTAS COM NOMES PERSONALIZADOS ---
    // Para usar nomes personalizados, preencha esta lista com objetos contendo 'id' e 'name'.
    // Ex: { id: 'act_12345', name: 'Cliente X - Conta Principal' }
    // Se a lista estiver vazia, o sistema buscará todas as contas via API e usará os nomes padrão.
    const CUSTOM_ACCOUNTS = [
        { id: 'act_446394498451251', name: 'Mateus Felipe' },
        { id: 'act_666367496341271', name: 'Juan <3' },
        { id: 'act_1578044006917023', name: 'Daniel Macedo' },
        { id: 'act_1068271091586327', name: 'Antiga Allyson e Fabio Felipe' },
        { id: 'act_1168930030853330', name: 'Allyson' },
        { id: 'act_547571824468620', name: 'Fabio Felipe' },
    ];
    // ---------------------------------

    const elements = {
        adAccountSelect: document.getElementById('adAccountSelect'),
        searchInput: document.getElementById('searchInput'),
        statusSelect: document.getElementById('statusSelect'),
        startDateInput: document.getElementById('startDate'),
        endDateInput: document.getElementById('endDate'),
        fetchDataBtn: document.getElementById('fetchDataBtn'),
        showChartsBtn: document.getElementById('showChartsBtn'),
        notification: document.getElementById('notification'),
        loading: document.getElementById('loading'),
        campaignsTableBody: document.getElementById('campaignsTableBody'),
        campaignsTableFooter: document.getElementById('campaignsTableFooter'),
        chartsSection: document.getElementById('chartsSection'),
    };

    let allCampaigns = [];
    let charts = {};

    function init() {
        if (!ACCESS_TOKEN) {
            showNotification('Token de acesso não configurado no script.js.', 'error');
            return;
        }
        setupEventListeners();
        setDefaultDates();
        fetchAdAccounts();
    }

    function setupEventListeners() {
        elements.adAccountSelect.addEventListener('change', fetchData); // Atualiza ao trocar de conta
        elements.fetchDataBtn.addEventListener('click', fetchData);
        elements.showChartsBtn.addEventListener('click', toggleCharts);
        elements.searchInput.addEventListener('input', applyFilters);
        elements.statusSelect.addEventListener('change', applyFilters);
        // Adiciona um listener de eventos no corpo da tabela para lidar com os cliques nos botões de toggle
        elements.campaignsTableBody.addEventListener('click', handleCampaignToggle);

    }

    function setDefaultDates() {
        const today = new Date();
        const todayString = today.toISOString().split('T')[0];
        elements.startDateInput.value = todayString;
        elements.endDateInput.value = todayString;
    }

    async function fetchAdAccounts() {
        showLoading(true);
        elements.adAccountSelect.innerHTML = ''; // Limpa as opções

        try {
            if (CUSTOM_ACCOUNTS.length > 0) {
                // Modo 1: Usa a lista personalizada
                populateAdAccounts(CUSTOM_ACCOUNTS);
            } else {
                // Modo 2: Busca todas as contas da API
                const response = await fetch(`https://graph.facebook.com/v19.0/me/adaccounts?fields=name,id&limit=500&access_token=${ACCESS_TOKEN}`);
                const data = await response.json();
                if (data.error) throw new Error(data.error.message);
                
                const apiAccounts = data.data || [];
                elements.adAccountSelect.innerHTML = '<option value="all">Todas as Contas</option>';
                populateAdAccounts(apiAccounts);
            }
            
            fetchData(); // Carrega os dados da primeira conta (ou "todas") por padrão
        } catch (error) {
            handleError(error);
        } finally {
            showLoading(false);
        }
    }

    function populateAdAccounts(accounts) {
        if (!accounts || accounts.length === 0) {
            showNotification('Nenhuma conta de anúncio foi encontrada ou configurada.', 'error');
            return;
        }
        
        accounts.forEach(account => {
            const option = document.createElement('option');
            option.value = account.id;
            option.textContent = account.name; // Usará o nome da API ou o nome personalizado
            elements.adAccountSelect.appendChild(option);
        });
    }

    async function fetchData() {
        const accountId = elements.adAccountSelect.value;

        if (!accountId) {
            // Se não há conta selecionada (pode acontecer no modo restrito sem contas válidas)
            // A notificação de erro já foi mostrada em fetchAdAccounts.
            // Apenas limpamos a tabela para não mostrar dados antigos.
            renderTable([]); 
            updateTableFooter([]);
            return;
        }

        const startDate = elements.startDateInput.value;
        const endDate = elements.endDateInput.value;

        if (!startDate || !endDate) {
            showNotification('Por favor, selecione as datas de início e fim.', 'error');
            return;
        }

        showLoading(true);

        try {
            const fields = 'name,status,objective,insights.time_range({\'since\':\'' + startDate + '\',\'until\':\'' + endDate + '\'}){spend,impressions,reach,cpm,ctr,cpc,clicks,purchase_roas,actions}';
            let url;

            if (accountId === 'all') {
                // "Todas as Contas" só é possível se não estiver usando a lista personalizada
                if (CUSTOM_ACCOUNTS.length > 0) {
                     throw new Error("A opção 'Todas as Contas' não é suportada com a lista de contas personalizadas.");
                }

                const accountsResponse = await fetch(`https://graph.facebook.com/v19.0/me/adaccounts?fields=id&limit=500&access_token=${ACCESS_TOKEN}`);
                const accountsData = await accountsResponse.json();
                if (accountsData.error) throw new Error(accountsData.error.message);
                
                const batch = accountsData.data.map(acc => ({
                    method: 'GET',
                    relative_url: `${acc.id}/campaigns?limit=500&fields=${fields}`
                }));

                const response = await fetch(`https://graph.facebook.com`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ access_token: ACCESS_TOKEN, batch: JSON.stringify(batch) })
                });
                const batchData = await response.json();
                 if (batchData.error) throw new Error(batchData.error.message);
                allCampaigns = batchData.flatMap(res => res.code === 200 ? JSON.parse(res.body).data : []);

            } else {
                url = `https://graph.facebook.com/v19.0/${accountId}/campaigns?limit=500&fields=${fields}&access_token=${ACCESS_TOKEN}`;
                const response = await fetch(url);
                const data = await response.json();
                if (data.error) throw new Error(data.error.message);
                allCampaigns = data.data;
            }

            applyFilters();

        } catch (error) {
            handleError(error);
        } finally {
            showLoading(false);
        }
    }

    function applyFilters() {
        const searchTerm = elements.searchInput.value.toLowerCase();
        const selectedStatus = elements.statusSelect.value;

        const filteredCampaigns = allCampaigns.filter(campaign => {
            const insights = campaign.insights?.data[0];
            const spend = parseFloat(insights?.spend || 0);

            // Condição base: Mostrar se teve gasto (> R$0.01) OU se está ativa.
            const isVisibleByDefault = spend > 0.01 || campaign.status === 'ACTIVE';

            if (!isVisibleByDefault) {
                return false; // Esconde se não atender à condição base
            }

            // Se passar pela condição base, aplicamos os filtros da interface
            const nameMatch = campaign.name.toLowerCase().includes(searchTerm);
            const statusMatch = selectedStatus === 'all' || campaign.status === selectedStatus;

            return nameMatch && statusMatch;
        });

        renderTable(filteredCampaigns);
        updateTableFooter(filteredCampaigns);
        if (elements.chartsSection.style.display === 'block') {
            updateCharts(filteredCampaigns);
        }
    }

    function renderTable(campaigns) {
        elements.campaignsTableBody.innerHTML = '';

        const footer = elements.campaignsTableFooter;
        if (campaigns.length === 0) {
            elements.campaignsTableBody.innerHTML = '<tr><td colspan="8" style="text-align:center; padding: 20px;">Nenhuma campanha encontrada.</td></tr>';
            footer.style.display = 'none';
            return;
        }
        
        footer.style.display = 'table-footer-group';

        campaigns.sort((a,b) => (b.insights?.data[0]?.spend || 0) - (a.insights?.data[0]?.spend || 0));

        campaigns.forEach(campaign => {
            const insights = campaign.insights?.data[0] || {};
            const spend = parseFloat(insights.spend || 0);
            
            const conversationAction = insights.actions?.find(a => a.action_type === 'onsite_conversion.messaging_conversation_started_7d');
            const conversations = parseInt(conversationAction?.value || 0);
            const costPerConversation = conversations > 0 ? spend / conversations : 0;
            
            const roasAction = insights.purchase_roas?.find(r => r.action_type === 'purchase');
            const roas = parseFloat(roasAction?.value || 0);

            const row = document.createElement('tr');
            const canBeToggled = campaign.status === 'ACTIVE' || campaign.status === 'PAUSED';

            row.innerHTML = `
                <td>${campaign.name}</td>
                <td class="status-cell"><span class="status-${campaign.status.toLowerCase()}">${campaign.status}</span></td>
                <td>${conversations.toLocaleString('pt-BR')}</td>
                <td>${spend.toFixed(2)}</td>
                <td>${parseInt(insights.impressions || 0).toLocaleString()}</td>
                <td>${parseInt(insights.reach || 0).toLocaleString()}</td>
                <td>${parseFloat(insights.cpm || 0).toFixed(2)}</td>
                <td class="${getCostPerConversationClass(costPerConversation)}">${costPerConversation > 0 ? `✓ ${costPerConversation.toFixed(2)}` : '—'}</td>
                <td>${roas.toFixed(2)}</td>
                <td>
                    <label class="toggle-switch">
                        <input type="checkbox" data-campaign-id="${campaign.id}" ${campaign.status === 'ACTIVE' ? 'checked' : ''} ${!canBeToggled ? 'disabled' : ''}>
                        <span class="toggle-slider"></span>
                    </label>
                </td>
            `;
            elements.campaignsTableBody.appendChild(row);
        });
    }

    function getCostPerConversationClass(cost) {
        if (cost === 0) return '';
        if (cost <= 3.00) return 'cpc-good';
        if (cost <= 5.00) return 'cpc-warning';
        return 'cpc-bad';
    }
    
    function updateTableFooter(campaigns) {
        if (campaigns.length === 0) {
            elements.campaignsTableFooter.style.display = 'none';
            return;
        }

        let totalSpend = 0;
        let totalReach = 0;
        let totalImpressions = 0;
        let totalConversations = 0;
        let totalRoasValue = 0;
        let campaignsWithRoas = 0;

        campaigns.forEach(campaign => {
            const insights = campaign.insights?.data[0] || {};
            totalSpend += parseFloat(insights.spend || 0);
            totalReach += parseInt(insights.reach || 0);
            totalImpressions += parseInt(insights.impressions || 0);

            const conversationAction = insights.actions?.find(a => a.action_type === 'onsite_conversion.messaging_conversation_started_7d');
            totalConversations += parseInt(conversationAction?.value || 0);
            
            const roasAction = insights.purchase_roas?.find(r => r.action_type === 'purchase');
            const roas = parseFloat(roasAction?.value || 0);
            if (roas > 0) {
                totalRoasValue += roas;
                campaignsWithRoas++;
            }
        });

        const avgCpm = totalImpressions > 0 ? (totalSpend / totalImpressions) * 1000 : 0;
        const avgCostPerConv = totalConversations > 0 ? totalSpend / totalConversations : 0;
        const avgRoas = campaignsWithRoas > 0 ? totalRoasValue / campaignsWithRoas : 0;

        document.getElementById('footerTotalSpend').textContent = `R$ ${totalSpend.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        document.getElementById('footerTotalImpressions').textContent = totalImpressions.toLocaleString('pt-BR');
        document.getElementById('footerTotalReach').textContent = totalReach.toLocaleString('pt-BR');
        document.getElementById('footerAvgCpm').textContent = `R$ ${avgCpm.toFixed(2)}`;
        document.getElementById('footerAvgCostPerConv').textContent = `R$ ${avgCostPerConv.toFixed(2)}`;
        document.getElementById('footerAvgRoas').textContent = avgRoas.toFixed(2);
        document.getElementById('footerTotalConversations').textContent = totalConversations.toLocaleString('pt-BR');
        
        elements.campaignsTableFooter.style.display = 'table-footer-group';
    }

    async function handleCampaignToggle(event) {
        if (event.target.type === 'checkbox' && event.target.dataset.campaignId) {
            const checkbox = event.target;
            const campaignId = checkbox.dataset.campaignId;
            const newStatus = checkbox.checked ? 'ACTIVE' : 'PAUSED';
            
            // Desativa o checkbox temporariamente para evitar cliques duplos
            checkbox.disabled = true;

            try {
                await toggleCampaignStatus(campaignId, newStatus);
                // Atualiza a interface (opcional, fetchData() fará isso)
                 showNotification(`Campanha ${newStatus === 'ACTIVE' ? 'ativada' : 'pausada'} com sucesso!`, 'success');
                 // Encontra a campanha e atualiza seu status localmente para refletir a mudança imediatamente
                const campaign = allCampaigns.find(c => c.id === campaignId);
                if (campaign) {
                    campaign.status = newStatus;
                    applyFilters(); // Re-renderiza a tabela com o novo status
                } else {
                    fetchData(); // Se não encontrar, apenas recarrega tudo
                }

            } catch (error) {
                showNotification(`Erro ao alterar status: ${error.message}`, 'error');
                // Reverte o checkbox em caso de erro
                checkbox.checked = !checkbox.checked;
            } finally {
                // Reativa o checkbox após a operação
                checkbox.disabled = false;
            }
        }
    }

    async function toggleCampaignStatus(campaignId, newStatus) {
        const url = `https://graph.facebook.com/v19.0/${campaignId}`;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `status=${newStatus}&access_token=${ACCESS_TOKEN}`
        });

        const data = await response.json();
        if (data.error) {
            // Se o erro for de permissão, dá uma dica mais útil
            if (data.error.code === 200 || data.error.type === 'OAuthException') {
                 throw new Error("Permissão 'ads_management' necessária. Verifique seu token de acesso.");
            }
            throw new Error(data.error.message);
        }
        return data;
    }


    function toggleCharts() {
        const isVisible = elements.chartsSection.style.display === 'block';
        elements.chartsSection.style.display = isVisible ? 'none' : 'block';
        elements.showChartsBtn.textContent = isVisible ? 'Mostrar Gráficos' : 'Ocultar Gráficos';
        if (!isVisible) {
            applyFilters(); // Atualiza os gráficos com os filtros atuais
        }
    }

    function updateCharts(campaigns) {
        const activeCampaigns = campaigns.filter(c => c.insights?.data[0]?.spend > 0);

        // Limpa gráficos antigos
        Object.values(charts).forEach(chart => chart.destroy());

        // 1. Gasto por Campanha (Pizza)
        const spendData = activeCampaigns
            .map(c => ({ label: c.name, value: parseFloat(c.insights.data[0].spend || 0) }))
            .sort((a, b) => b.value - a.value);

        const top5Spend = spendData.slice(0, 5);
        const otherSpend = spendData.slice(5).reduce((acc, cur) => acc + cur.value, 0);
        if (otherSpend > 0) {
            top5Spend.push({ label: 'Outras', value: otherSpend });
        }
        charts.spend = createChart('chartSpend', 'pie', top5Spend, 'Gasto por Campanha');

        // 2. Distribuição por Status (Rosca)
        const statusCounts = campaigns.reduce((acc, c) => {
            acc[c.status] = (acc[c.status] || 0) + 1;
            return acc;
        }, {});
        const statusData = Object.keys(statusCounts).map(status => ({
            label: status,
            value: statusCounts[status]
        }));
        charts.status = createChart('chartStatus', 'doughnut', statusData, 'Distribuição por Status');

        // 3. Top 5 Campanhas por CPM (Barras Horizontais)
        const cpmData = activeCampaigns
            .map(c => ({ label: c.name, value: parseFloat(c.insights.data[0].cpm || 0) }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 5);
        charts.cpm = createChart('chartCpm', 'bar', cpmData, 'CPM', true);
        
        // 4. Top 5 Custo por Conversa (Barras Horizontais)
        const costPerConvData = activeCampaigns
             .map(c => {
                const insights = c.insights?.data[0] || {};
                const spend = parseFloat(insights.spend || 0);
                const conversationAction = insights.actions?.find(a => a.action_type === 'onsite_conversion.messaging_conversation_started_7d');
                const conversations = parseInt(conversationAction?.value || 0);
                const value = conversations > 0 ? spend / conversations : 0;
                return { label: c.name, value };
            })
            .filter(c => c.value > 0)
            .sort((a, b) => b.value - a.value)
            .slice(0, 5);
        charts.costPerConv = createChart('chartCostPerConv', 'bar', costPerConvData, 'Custo por Conversa', true);
    }

    function createChart(canvasId, type, data, label, isHorizontal = false) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        const chartLabels = data.map(d => d.label);
        const chartValues = data.map(d => d.value);

        const isPieOrDoughnut = type === 'pie' || type === 'doughnut';
        
        const chartColors = isPieOrDoughnut ? 
            data.map(() => `rgba(${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, 0.7)`) :
            'rgba(24, 119, 242, 0.6)';

        return new Chart(ctx, {
            type: type,
            data: {
                labels: chartLabels,
                datasets: [{
                    label: label,
                    data: chartValues,
                    backgroundColor: chartColors,
                    borderColor: isPieOrDoughnut ? '#fff' : 'rgba(24, 119, 242, 1)',
                    borderWidth: isPieOrDoughnut ? 2 : 1,
                }]
            },
            options: {
                indexAxis: isHorizontal ? 'y' : 'x',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: isPieOrDoughnut,
                        position: 'top',
                    },
                    tooltip: {
                        callbacks: {
                            title: (tooltipItems) => tooltipItems[0].label,
                            label: (context) => {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                label += context.formattedValue;
                                if (isPieOrDoughnut) {
                                    const total = context.chart.getDatasetMeta(0).total;
                                    const percentage = ((context.raw / total) * 100).toFixed(2);
                                    label += ` (${percentage}%)`;
                                }
                                return label;
                            }
                        }
                    }
                },
                scales: isPieOrDoughnut ? {} : {
                     x: { ticks: { beginAtZero: true } },
                     y: { ticks: { beginAtZero: true } }
                }
            }
        });
    }

    function showLoading(show) {
        if (show) {
            elements.loading.style.display = 'none'; // Oculta o texto "Carregando..."
            elements.campaignsTableBody.innerHTML = ''; // Limpa a tabela
            for (let i = 0; i < 10; i++) {
                const row = document.createElement('tr');
                row.className = 'skeleton-row';
                row.innerHTML = `
                    <td><div class="skeleton-item"></div></td>
                    <td><div class="skeleton-item"></div></td>
                    <td><div class="skeleton-item"></div></td>
                    <td><div class="skeleton-item"></div></td>
                    <td><div class="skeleton-item"></div></td>
                    <td><div class="skeleton-item"></div></td>
                    <td><div class="skeleton-item"></div></td>
                    <td><div class="skeleton-item"></div></td>
                    <td><div class="skeleton-item"></div></td>
                    <td><div class="skeleton-item"></div></td>
                `;
                elements.campaignsTableBody.appendChild(row);
            }
        } else {
            // A tabela será limpa e preenchida em renderTable, então não precisamos fazer nada aqui
        }
    }
    
    function showNotification(message, type) {
        elements.notification.className = type;
        elements.notification.textContent = message;
        elements.notification.style.display = 'block';
        setTimeout(() => {
            elements.notification.style.display = 'none';
        }, 5000);
    }
    
    function handleError(error) {
        showLoading(false);
        console.error('Erro detalhado:', error);
        let userMessage = `Erro: ${error.message}`;
        if (error.message.includes('batch')) {
            userMessage = 'Ocorreu um erro ao buscar os dados de múltiplas contas. Tente selecionar uma conta individual.';
        }
        showNotification(userMessage, 'error');
    }

    init();
}); 