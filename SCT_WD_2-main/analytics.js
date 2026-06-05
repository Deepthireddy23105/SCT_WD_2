// ChronoX AI - Analytics Dashboard logic
class Analytics {
    constructor() {
        this.chart = null;
        this.initChart();
    }

    initChart() {
        const ctx = document.getElementById('productivityChart');
        if (!ctx) return;

        const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, 'rgba(0, 255, 255, 0.3)');
        gradient.addColorStop(1, 'rgba(0, 255, 255, 0)');

        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Focus Hours',
                    data: [2.5, 3.8, 1.2, 5.0, 4.2, 2.0, 3.5],
                    borderColor: '#00ffff',
                    backgroundColor: gradient,
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#00ffff',
                    pointBorderColor: '#fff',
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: { color: '#94a3b8' }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#94a3b8' }
                    }
                }
            }
        });
    }

    updateStats(sessionDuration) {
        // Logic to update dashboard numbers
        const hours = (sessionDuration / (1000 * 60 * 60)).toFixed(1);
        const avgFocusEl = document.getElementById('avgFocus');
        if(avgFocusEl) avgFocusEl.textContent = `${(sessionDuration / 60000).toFixed(0)}m`;
        
        // Mock update chart with new data
        if(this.chart) {
            this.chart.data.datasets[0].data[6] += parseFloat(hours);
            this.chart.update();
        }
    }
}

window.analytics = new Analytics();
