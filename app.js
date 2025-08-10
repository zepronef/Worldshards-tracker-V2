/**
 * WorldShards Farm Tracker - Main Application Logic
 * Single-page application with integrated map size comparison
 */

class WorldShardsTracker {
    constructor() {
        this.sessions = [];
        this.currentLanguage = 'fr';
        this.mapSizeChart = null;
        this.translations = {
            fr: {
                title: "WorldShards Farm Tracker",
                addSession: "Ajouter une session",
                playerName: "Nom du joueur",
                mapSize: "Taille de la map",
                luck: "Luck",
                charges: "Charges utilisées",
                tokens: "Tokens obtenus",
                submit: "Ajouter",
                statistics: "Statistiques",
                sessionHistory: "Historique des sessions",
                export: "Exporter CSV",
                allPlayers: "Tous les joueurs",
                totalSessions: "Total sessions",
                totalCharges: "Total charges",
                totalTokens: "Total tokens",
                averageLuck: "Luck moyenne",
                averageTokensPerCharge: "Tokens par charge",
                minLuck: "Luck min",
                maxLuck: "Luck max",
                date: "Date",
                actions: "Actions",
                delete: "Supprimer",
                confirmDelete: "Êtes-vous sûr de vouloir supprimer cette session ?",
                language: "Langue",
                mapSizeComparison: "Comparaison par Taille",
                sessionAdded: "Session ajoutée avec succès !",
                sessionDeleted: "Session supprimée !",
                exportSuccess: "Données exportées avec succès !",
                formError: "Veuillez remplir tous les champs requis",
                noSessions: "Aucune session enregistrée",
                selectMapSize: "Sélectionner...",
                tokensAverage: "Tokens moyens",
                mapSizePetite: "Petite",
                mapSizeMoyenne: "Moyenne",
                mapSizeGrande: "Grande",
                mapSizeTresGrande: "Très Grande"
            },
            en: {
                title: "WorldShards Farm Tracker",
                addSession: "Add Session",
                playerName: "Player Name",
                mapSize: "Map Size",
                luck: "Luck",
                charges: "Charges Used",
                tokens: "Tokens Obtained",
                submit: "Add",
                statistics: "Statistics",
                sessionHistory: "Session History",
                export: "Export CSV",
                allPlayers: "All Players",
                totalSessions: "Total Sessions",
                totalCharges: "Total Charges",
                totalTokens: "Total Tokens",
                averageLuck: "Average Luck",
                averageTokensPerCharge: "Tokens per Charge",
                minLuck: "Min Luck",
                maxLuck: "Max Luck",
                date: "Date",
                actions: "Actions",
                delete: "Delete",
                confirmDelete: "Are you sure you want to delete this session?",
                language: "Language",
                mapSizeComparison: "Map Size Comparison",
                sessionAdded: "Session added successfully!",
                sessionDeleted: "Session deleted!",
                exportSuccess: "Data exported successfully!",
                formError: "Please fill in all required fields",
                noSessions: "No sessions recorded",
                selectMapSize: "Select...",
                tokensAverage: "Average Tokens",
                mapSizePetite: "Small",
                mapSizeMoyenne: "Medium",
                mapSizeGrande: "Large",
                mapSizeTresGrande: "Very Large"
            }
        };

        this.mapSizeRarities = {
            'Petite': '#9ca3af',      // Common - Gray
            'Moyenne': '#10b981',     // Uncommon - Green  
            'Grande': '#3b82f6',      // Rare - Blue
            'Très Grande': '#8b5cf6'  // Epic - Purple
        };

        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.initializeLanguage();
        this.updateUI();
        // Delay chart initialization to ensure DOM is ready
        setTimeout(() => {
            this.initializeMapSizeChart();
        }, 100);
    }

    // Data Management
    loadData() {
        try {
            const stored = localStorage.getItem('worldshards_sessions');
            this.sessions = stored ? JSON.parse(stored) : [];
            
            const language = localStorage.getItem('worldshards_language');
            this.currentLanguage = language || 'fr';
        } catch (error) {
            console.error('Error loading data:', error);
            this.sessions = [];
        }
    }

    saveData() {
        try {
            localStorage.setItem('worldshards_sessions', JSON.stringify(this.sessions));
            localStorage.setItem('worldshards_language', this.currentLanguage);
        } catch (error) {
            console.error('Error saving data:', error);
        }
    }

    // Event Listeners Setup
    setupEventListeners() {
        // Language selector
        const languageSelector = document.getElementById('languageSelector');
        if (languageSelector) {
            languageSelector.addEventListener('change', (e) => {
                this.switchLanguage(e.target.value);
            });
        }

        // Session form
        const sessionForm = document.getElementById('sessionForm');
        if (sessionForm) {
            sessionForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addSession();
            });
        }

        // Player filter
        const playerFilter = document.getElementById('playerFilter');
        if (playerFilter) {
            playerFilter.addEventListener('change', () => {
                this.updateUI();
            });
        }

        // Export button
        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportToCSV();
            });
        }

        // Form input validation
        const inputs = document.querySelectorAll('#sessionForm input, #sessionForm select');
        inputs.forEach(input => {
            input.addEventListener('input', () => this.validateForm());
            input.addEventListener('blur', () => this.validateForm());
        });
    }

    // Language Management
    initializeLanguage() {
        const languageSelector = document.getElementById('languageSelector');
        if (languageSelector) {
            languageSelector.value = this.currentLanguage;
        }
        this.updateLanguage();
        this.updateMapSizeOptions();
    }

    switchLanguage(language) {
        this.currentLanguage = language;
        this.saveData();
        this.updateLanguage();
        this.updateMapSizeOptions();
        this.updateUI();
        if (this.mapSizeChart) {
            this.updateMapSizeChart();
        }
    }

    updateLanguage() {
        document.querySelectorAll('[data-lang]').forEach(element => {
            const key = element.getAttribute('data-lang');
            if (this.translations[this.currentLanguage][key]) {
                if (element.tagName === 'INPUT' && element.type !== 'submit') {
                    element.placeholder = this.translations[this.currentLanguage][key];
                } else {
                    element.textContent = this.translations[this.currentLanguage][key];
                }
            }
        });
    }

    updateMapSizeOptions() {
        const mapSizeSelect = document.getElementById('mapSize');
        if (mapSizeSelect) {
            const currentValue = mapSizeSelect.value;
            
            mapSizeSelect.innerHTML = `
                <option value="">${this.translations[this.currentLanguage].selectMapSize}</option>
                <option value="Petite">${this.translations[this.currentLanguage].mapSizePetite}</option>
                <option value="Moyenne">${this.translations[this.currentLanguage].mapSizeMoyenne}</option>
                <option value="Grande">${this.translations[this.currentLanguage].mapSizeGrande}</option>
                <option value="Très Grande">${this.translations[this.currentLanguage].mapSizeTresGrande}</option>
            `;
            
            // Restore the previous value if it exists
            if (currentValue) {
                mapSizeSelect.value = currentValue;
            }
        }
    }

    // Session Management
    addSession() {
        const playerName = document.getElementById('playerName')?.value?.trim();
        const mapSize = document.getElementById('mapSize')?.value;
        const luck = document.getElementById('luck')?.value;
        const charges = document.getElementById('charges')?.value;
        const tokens = document.getElementById('tokens')?.value;

        // Enhanced validation
        if (!playerName || !mapSize || !luck || !charges || tokens === '') {
            this.showMessage(this.translations[this.currentLanguage].formError, 'error');
            return;
        }

        const luckNum = parseInt(luck);
        const chargesNum = parseInt(charges);
        const tokensNum = parseInt(tokens);

        if (isNaN(luckNum) || isNaN(chargesNum) || isNaN(tokensNum) || 
            luckNum < 10 || chargesNum < 1 || tokensNum < 0) {
            this.showMessage(this.translations[this.currentLanguage].formError, 'error');
            return;
        }

        const session = {
            id: Date.now() + Math.random(), // Ensure unique ID
            player: playerName,
            mapSize: mapSize,
            luck: luckNum,
            charges: chargesNum,
            tokens: tokensNum,
            timestamp: new Date().toISOString()
        };

        this.sessions.push(session);
        this.saveData();
        this.updateUI();
        
        // Clear form
        document.getElementById('sessionForm').reset();
        
        this.showMessage(this.translations[this.currentLanguage].sessionAdded, 'success');
    }

    deleteSession(id) {
        if (confirm(this.translations[this.currentLanguage].confirmDelete)) {
            this.sessions = this.sessions.filter(session => session.id !== id);
            this.saveData();
            this.updateUI();
            this.showMessage(this.translations[this.currentLanguage].sessionDeleted, 'info');
        }
    }

    // UI Updates
    updateUI() {
        this.updatePlayerFilter();
        this.updatePlayerDatalist();
        this.updateStatistics();
        this.updateSessionsTable();
        if (this.mapSizeChart) {
            this.updateMapSizeChart();
        }
    }

    updatePlayerFilter() {
        const filter = document.getElementById('playerFilter');
        if (!filter) return;
        
        const currentValue = filter.value;
        const players = [...new Set(this.sessions.map(s => s.player))];
        
        filter.innerHTML = `<option value="">${this.translations[this.currentLanguage].allPlayers}</option>`;
        players.forEach(player => {
            const option = document.createElement('option');
            option.value = player;
            option.textContent = player;
            filter.appendChild(option);
        });
        
        filter.value = currentValue;
    }

    updatePlayerDatalist() {
        const datalist = document.getElementById('playerList');
        if (!datalist) return;
        
        const players = [...new Set(this.sessions.map(s => s.player))];
        
        datalist.innerHTML = '';
        players.forEach(player => {
            const option = document.createElement('option');
            option.value = player;
            datalist.appendChild(option);
        });
    }

    getFilteredSessions() {
        const playerFilter = document.getElementById('playerFilter');
        const filterValue = playerFilter ? playerFilter.value : '';
        return filterValue ? 
            this.sessions.filter(s => s.player === filterValue) : 
            this.sessions;
    }

    updateStatistics() {
        const sessions = this.getFilteredSessions();
        
        const elements = {
            totalSessions: document.getElementById('totalSessions'),
            totalCharges: document.getElementById('totalCharges'),
            totalTokens: document.getElementById('totalTokens'),
            averageLuck: document.getElementById('averageLuck'),
            tokensPerCharge: document.getElementById('tokensPerCharge'),
            luckRange: document.getElementById('luckRange')
        };

        if (sessions.length === 0) {
            elements.totalSessions && (elements.totalSessions.textContent = '0');
            elements.totalCharges && (elements.totalCharges.textContent = '0');
            elements.totalTokens && (elements.totalTokens.textContent = '0');
            elements.averageLuck && (elements.averageLuck.textContent = '0');
            elements.tokensPerCharge && (elements.tokensPerCharge.textContent = '0.00');
            elements.luckRange && (elements.luckRange.textContent = '0 - 0');
            return;
        }

        const totalSessions = sessions.length;
        const totalCharges = sessions.reduce((sum, s) => sum + s.charges, 0);
        const totalTokens = sessions.reduce((sum, s) => sum + s.tokens, 0);
        const averageLuck = Math.round(sessions.reduce((sum, s) => sum + s.luck, 0) / sessions.length);
        const tokensPerCharge = totalCharges > 0 ? (totalTokens / totalCharges).toFixed(2) : '0.00';
        const luckValues = sessions.map(s => s.luck);
        const minLuck = Math.min(...luckValues);
        const maxLuck = Math.max(...luckValues);

        elements.totalSessions && (elements.totalSessions.textContent = totalSessions.toLocaleString());
        elements.totalCharges && (elements.totalCharges.textContent = totalCharges.toLocaleString());
        elements.totalTokens && (elements.totalTokens.textContent = totalTokens.toLocaleString());
        elements.averageLuck && (elements.averageLuck.textContent = averageLuck.toLocaleString());
        elements.tokensPerCharge && (elements.tokensPerCharge.textContent = tokensPerCharge);
        elements.luckRange && (elements.luckRange.textContent = `${minLuck.toLocaleString()} - ${maxLuck.toLocaleString()}`);
    }

    updateSessionsTable() {
        const tbody = document.getElementById('sessionsTableBody');
        if (!tbody) return;
        
        const sessions = this.getFilteredSessions().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        tbody.innerHTML = '';

        if (sessions.length === 0) {
            const row = tbody.insertRow();
            const cell = row.insertCell();
            cell.colSpan = 7;
            cell.textContent = this.translations[this.currentLanguage].noSessions;
            cell.style.textAlign = 'center';
            cell.style.fontStyle = 'italic';
            cell.style.padding = '2rem';
            cell.style.color = 'var(--gaming-text-muted)';
            return;
        }

        sessions.forEach(session => {
            const row = tbody.insertRow();
            const date = new Date(session.timestamp);
            
            row.insertCell().textContent = date.toLocaleString(this.currentLanguage === 'fr' ? 'fr-FR' : 'en-US');
            row.insertCell().textContent = session.player;
            
            // Add rarity color to map size
            const mapSizeCell = row.insertCell();
            const translatedMapSize = this.getTranslatedMapSize(session.mapSize);
            mapSizeCell.textContent = translatedMapSize;
            mapSizeCell.style.color = this.mapSizeRarities[session.mapSize] || 'var(--gaming-text-primary)';
            mapSizeCell.style.fontWeight = 'var(--font-weight-semibold)';
            
            row.insertCell().textContent = session.luck.toLocaleString();
            row.insertCell().textContent = session.charges;
            row.insertCell().textContent = session.tokens;
            
            const actionsCell = row.insertCell();
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = this.translations[this.currentLanguage].delete;
            deleteBtn.className = 'btn-delete';
            deleteBtn.onclick = () => this.deleteSession(session.id);
            actionsCell.appendChild(deleteBtn);
        });
    }

    getTranslatedMapSize(mapSize) {
        const sizeMapping = {
            'Petite': this.currentLanguage === 'fr' ? 'Petite' : 'Small',
            'Moyenne': this.currentLanguage === 'fr' ? 'Moyenne' : 'Medium',
            'Grande': this.currentLanguage === 'fr' ? 'Grande' : 'Large',
            'Très Grande': this.currentLanguage === 'fr' ? 'Très Grande' : 'Very Large'
        };
        return sizeMapping[mapSize] || mapSize;
    }

    // Map Size Comparison Chart
    initializeMapSizeChart() {
        try {
            this.createMapSizeComparisonChart();
            this.updateMapSizeChart();
        } catch (error) {
            console.error('Error initializing map size chart:', error);
        }
    }

    createMapSizeComparisonChart() {
        const ctx = document.getElementById('mapSizeComparisonChart');
        if (!ctx) return;
        
        this.mapSizeChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: this.getChartLabels(),
                datasets: [{
                    label: this.translations[this.currentLanguage].tokensAverage,
                    data: [0, 0, 0, 0],
                    backgroundColor: [
                        this.mapSizeRarities['Petite'],
                        this.mapSizeRarities['Moyenne'],
                        this.mapSizeRarities['Grande'],
                        this.mapSizeRarities['Très Grande']
                    ],
                    borderColor: [
                        this.mapSizeRarities['Petite'],
                        this.mapSizeRarities['Moyenne'],
                        this.mapSizeRarities['Grande'],
                        this.mapSizeRarities['Très Grande']
                    ],
                    borderWidth: 2,
                    borderRadius: 8,
                    borderSkipped: false,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 20, 25, 0.9)',
                        titleColor: '#f8fafc',
                        bodyColor: '#cbd5e1',
                        borderColor: 'rgba(14, 165, 233, 0.5)',
                        borderWidth: 1,
                        cornerRadius: 8,
                        displayColors: false,
                        callbacks: {
                            title: function(context) {
                                return context[0].label;
                            },
                            label: function(context) {
                                const avgText = this.currentLanguage === 'fr' ? 'tokens en moyenne' : 'average tokens';
                                return `${context.parsed.y.toFixed(1)} ${avgText}`;
                            }.bind(this)
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: 'rgba(148, 163, 184, 0.1)',
                            drawBorder: false
                        },
                        ticks: {
                            color: '#cbd5e1',
                            font: {
                                weight: 'bold'
                            }
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(148, 163, 184, 0.1)',
                            drawBorder: false
                        },
                        ticks: {
                            color: '#cbd5e1',
                            callback: function(value) {
                                return value.toFixed(0);
                            }
                        }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeOutQuart'
                }
            }
        });
    }

    getChartLabels() {
        return [
            this.translations[this.currentLanguage].mapSizePetite,
            this.translations[this.currentLanguage].mapSizeMoyenne,
            this.translations[this.currentLanguage].mapSizeGrande,
            this.translations[this.currentLanguage].mapSizeTresGrande
        ];
    }

    updateMapSizeChart() {
        const sessions = this.getFilteredSessions();
        if (!this.mapSizeChart) return;

        const mapSizes = ['Petite', 'Moyenne', 'Grande', 'Très Grande'];
        const averages = mapSizes.map(size => {
            const sizeSessions = sessions.filter(s => s.mapSize === size);
            return sizeSessions.length > 0 ? 
                sizeSessions.reduce((sum, s) => sum + s.tokens, 0) / sizeSessions.length : 0;
        });

        this.mapSizeChart.data.labels = this.getChartLabels();
        this.mapSizeChart.data.datasets[0].data = averages;
        this.mapSizeChart.data.datasets[0].label = this.translations[this.currentLanguage].tokensAverage;
        this.mapSizeChart.update('active');
    }

    // Utility Functions
    validateForm() {
        const form = document.getElementById('sessionForm');
        if (!form) return true;
        
        const inputs = form.querySelectorAll('input[required], select[required]');
        let isValid = true;

        inputs.forEach(input => {
            if (!input.value.trim()) {
                isValid = false;
                input.style.borderColor = '#dc2626';
                input.style.boxShadow = '0 0 10px rgba(220, 38, 38, 0.3)';
            } else {
                input.style.borderColor = 'var(--gaming-border)';
                input.style.boxShadow = 'none';
            }
        });

        return isValid;
    }

    showMessage(text, type = 'info') {
        const container = document.getElementById('messageContainer');
        if (!container) return;
        
        const message = document.createElement('div');
        message.className = `message ${type}`;
        message.textContent = text;

        container.appendChild(message);

        setTimeout(() => {
            if (message.parentNode) {
                message.style.animation = 'slideOutRight 0.3s ease-in forwards';
                setTimeout(() => {
                    if (message.parentNode) {
                        message.parentNode.removeChild(message);
                    }
                }, 300);
            }
        }, 4000);
    }

    exportToCSV() {
        const sessions = this.getFilteredSessions();
        if (sessions.length === 0) {
            this.showMessage('Aucune donnée à exporter', 'error');
            return;
        }

        const headers = [
            this.translations[this.currentLanguage].date,
            this.translations[this.currentLanguage].playerName,
            this.translations[this.currentLanguage].mapSize,
            this.translations[this.currentLanguage].luck,
            this.translations[this.currentLanguage].charges,
            this.translations[this.currentLanguage].tokens,
            'Efficacité'
        ];

        const csvContent = [
            headers.join(','),
            ...sessions.map(session => {
                const date = new Date(session.timestamp);
                const efficiency = session.charges > 0 ? (session.tokens / session.charges).toFixed(2) : '0';
                const translatedMapSize = this.getTranslatedMapSize(session.mapSize);
                return [
                    `"${date.toLocaleString()}"`,
                    `"${session.player}"`,
                    `"${translatedMapSize}"`,
                    session.luck,
                    session.charges,
                    session.tokens,
                    efficiency
                ].join(',');
            })
        ].join('\n');

        // Add BOM for proper UTF-8 encoding
        const BOM = '\uFEFF';
        const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `worldshards_sessions_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        this.showMessage(this.translations[this.currentLanguage].exportSuccess, 'success');
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.tracker = new WorldShardsTracker();
});